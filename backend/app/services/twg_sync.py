"""Sync service: fetches tickets from twg CLI and upserts into SQLite."""
from __future__ import annotations

import json
import time
from datetime import datetime, timezone
from typing import Any

from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from app.config import settings
from app.models.ticket import Ticket, SyncMeta
from app.services.twg_runner import run_twg
from app.services.twg_mock import get_mock_assigned, get_mock_watching, get_mock_recent_done

USER_PLACEHOLDER = "currentUser()"

# Extra REST fields to request via --fields so fixVersions/duedate come back
QUERY_FIELDS = "summary,status,issuetype,priority,assignee,reporter,project,fixVersions,duedate,updated,labels"


def _jql_for_user(user: str | None) -> tuple[str, str, str]:
    """Return (assigned_jql, watching_jql, recent_done_jql) for a target user."""
    u = USER_PLACEHOLDER if not user else f'"{user}"'
    assigned = (
        f"assignee = {u} AND statusCategory != Done "
        "ORDER BY priority DESC, updated DESC"
    )
    watching = (
        f"(reporter = {u} OR watcher = {u}) "
        f"AND assignee != {u} AND statusCategory != Done "
        "ORDER BY updated DESC"
    )
    recent_done = (
        f"assignee = {u} AND statusCategory = Done "
        "AND updated >= -7d ORDER BY updated DESC"
    )
    return assigned, watching, recent_done


def _normalize_issue(raw: dict, bucket: str, synced_for: str = "currentUser") -> Ticket:
    """Convert a twg Jira issue (v2 flat or REST --fields shape) into our Ticket model.

    twg v2 query responses come in two shapes:
      - Default (no --fields): flat top-level keys like issueType, url, etc.
      - With --fields: REST-style flat keys like issuetype, fixVersions, etc.
    Both put fields at the top level (no "fields" wrapper).  We also handle the
    legacy Jira REST shape where everything is under raw["fields"] for the mock
    data used in tests.
    """
    # Support legacy {"fields": {...}} shape (mock data) or flat twg v2 shape
    fields = raw.get("fields", raw)

    key = raw.get("key", "")

    project = fields.get("project", {}) or {}
    project_key = project.get("key", key.split("-")[0] if "-" in key else "")
    project_name = project.get("name", project_key)

    status_obj = fields.get("status", {}) or {}
    status_cat_obj = status_obj.get("statusCategory", {}) or {}

    priority_obj = fields.get("priority", {}) or {}
    assignee_obj = fields.get("assignee", {}) or {}
    reporter_obj = fields.get("reporter", {}) or {}

    fix_versions_raw = fields.get("fixVersions", []) or []
    fix_versions = [v.get("name", "") for v in fix_versions_raw if v.get("name")]

    # Sprint is not available via standard Jira REST fields in this instance;
    # keep the field for future use but default gracefully.
    sprint_obj = fields.get("sprint", None)
    sprint_name = ""
    sprint_state = "none"
    if sprint_obj and isinstance(sprint_obj, dict):
        sprint_name = sprint_obj.get("name", "")
        sprint_state = sprint_obj.get("state", "none")

    # twg v2 returns "url" directly; fall back to constructing it
    browse_url = fields.get("url", "") or raw.get("url", "")

    # issueType (camelCase in default query) vs issuetype (lowercase in --fields / get)
    issuetype_obj = fields.get("issueType") or fields.get("issuetype") or {}
    if isinstance(issuetype_obj, dict):
        issue_type_name = issuetype_obj.get("name", "")
    else:
        issue_type_name = ""

    return Ticket(
        key=key,
        project_key=project_key,
        project_name=project_name,
        summary=fields.get("summary", raw.get("summary", "")),
        issue_type=issue_type_name,
        status=status_obj.get("name", ""),
        status_category=status_cat_obj.get("name", ""),
        priority=priority_obj.get("name", ""),
        assignee=assignee_obj.get("displayName", ""),
        reporter=reporter_obj.get("displayName", ""),
        fix_versions_json=json.dumps(fix_versions),
        sprint_name=sprint_name,
        sprint_state=sprint_state,
        due_date=fields.get("duedate"),
        updated_at=fields.get("updated"),
        browse_url=browse_url,
        bucket=bucket,
        synced_for=synced_for,
    )


def _extract_issues(data: Any) -> list[dict]:
    """Extract the issues list from a twg v2 response envelope.

    twg wraps results as: {"apiVersion":"v2", "data":{"issues":[...]}}
    The runner parses the whole JSON, so result.data is that full dict.
    """
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        # v2 envelope: data.data.issues
        inner = data.get("data", data)
        if isinstance(inner, dict):
            issues = inner.get("issues", [])
            if isinstance(issues, list):
                return issues
        # Maybe data itself is the list
        issues = data.get("issues", [])
        if isinstance(issues, list):
            return issues
    return []


async def _fetch_bucket(jql: str, bucket: str, synced_for: str = "currentUser") -> tuple[list[Ticket], str | None]:
    """Query twg for a JQL bucket. Returns (tickets, error_or_none)."""
    if settings.twg_mock:
        mock_map = {
            "assigned": get_mock_assigned,
            "watching": get_mock_watching,
            "recent_done": get_mock_recent_done,
        }
        raw_issues = mock_map.get(bucket, lambda: [])()
        return [_normalize_issue(i, bucket, synced_for) for i in raw_issues], None

    result = await run_twg(
        "jira", "workitem", "query",
        "--jql", jql,
        "--fields", QUERY_FIELDS,
    )
    if not result.ok:
        return [], result.error

    issues = _extract_issues(result.data)
    return [_normalize_issue(i, bucket, synced_for) for i in issues], None


async def sync_all(session: AsyncSession, user: str | None = None) -> dict:
    """Run all JQL queries, upsert tickets, and return sync stats.

    Args:
        user: Optional Jira user identifier (email, displayName, or accountId).
              When set, queries target that user instead of currentUser().
    """
    start = time.monotonic()
    errors: list[str] = []
    synced_for = user or "currentUser"

    jql_assigned, jql_watching, jql_recent_done = _jql_for_user(user)

    all_tickets: list[Ticket] = []
    for jql, bucket in [
        (jql_assigned, "assigned"),
        (jql_watching, "watching"),
        (jql_recent_done, "recent_done"),
    ]:
        tickets, err = await _fetch_bucket(jql, bucket, synced_for)
        if err:
            errors.append(f"{bucket}: {err}")
        all_tickets.extend(tickets)

    # Collect keys we just fetched
    new_keys = {t.key for t in all_tickets}

    # Load existing keys *for this synced_for user only* so we don't clobber other users' data
    existing_rows = (await session.exec(
        select(Ticket.key).where(Ticket.synced_for == synced_for)
    )).all()
    existing_keys = set(existing_rows)

    added = 0
    updated = 0
    for ticket in all_tickets:
        existing_result = await session.exec(
            select(Ticket).where(Ticket.key == ticket.key, Ticket.synced_for == synced_for)
        )
        existing = existing_result.first()
        if existing:
            for field_name in Ticket.model_fields:
                if field_name == "id":
                    continue
                setattr(existing, field_name, getattr(ticket, field_name))
            session.add(existing)
            updated += 1
        else:
            session.add(ticket)
            added += 1

    # Remove tickets that are no longer returned (scoped to this synced_for user)
    removed_keys = existing_keys - new_keys
    removed = 0
    for key in removed_keys:
        old_result = await session.exec(
            select(Ticket).where(Ticket.key == key, Ticket.synced_for == synced_for)
        )
        old = old_result.first()
        if old:
            await session.delete(old)
            removed += 1

    # Update sync meta
    meta = await session.get(SyncMeta, 1)
    if not meta:
        meta = SyncMeta(id=1)
    meta.last_sync_at = datetime.now(timezone.utc).isoformat()
    meta.ticket_count = len(all_tickets)
    session.add(meta)

    await session.commit()

    duration_ms = int((time.monotonic() - start) * 1000)
    return {
        "added": added,
        "updated": updated,
        "removed": removed,
        "total": len(all_tickets),
        "duration_ms": duration_ms,
        "errors": errors,
    }
