from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import select, col
from sqlmodel.ext.asyncio.session import AsyncSession

from app.database import get_session
from app.models.ticket import Ticket, TicketRead, SyncMeta
from app.services.twg_runner import is_twg_installed, check_auth, run_twg
from app.services.twg_sync import sync_all
from app.config import settings

router = APIRouter(prefix="/api")


# --- Health ---

@router.get("/health")
async def health(session: AsyncSession = Depends(get_session)):
    twg_installed = is_twg_installed()
    auth_ok = False
    auth_message = ""

    if twg_installed and not settings.twg_mock:
        result = await check_auth()
        auth_ok = result.ok
        auth_message = "" if result.ok else result.error
    elif settings.twg_mock:
        auth_ok = True
        auth_message = "mock mode"

    meta = await session.get(SyncMeta, 1)
    return {
        "twg_installed": twg_installed or settings.twg_mock,
        "auth_ok": auth_ok,
        "auth_message": auth_message,
        "last_sync_at": meta.last_sync_at if meta else None,
        "ticket_count": meta.ticket_count if meta else 0,
        "twg_site": settings.twg_site or "(auto)",
        "mock_mode": settings.twg_mock,
    }


# --- Sync ---

@router.post("/sync")
async def sync(
    user: Optional[str] = Query(None, description="Jira user (email/displayName/accountId). Omit for currentUser()."),
    session: AsyncSession = Depends(get_session),
):
    stats = await sync_all(session, user=user)
    return stats


# --- Tickets ---

@router.get("/tickets", response_model=list[TicketRead])
async def list_tickets(
    bucket: Optional[str] = Query(None),
    project: Optional[str] = Query(None),
    release: Optional[str] = Query(None),
    sprint: Optional[str] = Query(None),
    status_category: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    unscheduled_only: bool = Query(False),
    assignee: Optional[str] = Query(None),
    synced_for: Optional[str] = Query(None),
    session: AsyncSession = Depends(get_session),
):
    stmt = select(Ticket)

    if synced_for:
        stmt = stmt.where(Ticket.synced_for == synced_for)
    if assignee:
        stmt = stmt.where(Ticket.assignee == assignee)
    if bucket:
        stmt = stmt.where(Ticket.bucket == bucket)
    if project:
        stmt = stmt.where(Ticket.project_key == project)
    if release:
        stmt = stmt.where(col(Ticket.fix_versions_json).contains(f'"{release}"'))
    if sprint:
        stmt = stmt.where(Ticket.sprint_name == sprint)
    if status_category:
        stmt = stmt.where(Ticket.status_category == status_category)
    if priority:
        stmt = stmt.where(Ticket.priority == priority)
    if search:
        pattern = f"%{search}%"
        stmt = stmt.where(
            col(Ticket.summary).ilike(pattern) | col(Ticket.key).ilike(pattern)
        )
    if unscheduled_only:
        stmt = stmt.where(
            (Ticket.fix_versions_json == "[]") & (Ticket.sprint_name == "")
        )

    stmt = stmt.order_by(col(Ticket.updated_at).desc())
    results = (await session.exec(stmt)).all()
    return [TicketRead.from_ticket(t) for t in results]


# --- Filters ---

@router.get("/filters")
async def get_filters(session: AsyncSession = Depends(get_session)):
    projects_q = await session.exec(
        select(Ticket.project_key, Ticket.project_name).distinct()
    )
    projects = [{"key": r[0], "name": r[1]} for r in projects_q.all()]

    sprints_q = await session.exec(
        select(Ticket.sprint_name, Ticket.sprint_state)
        .where(Ticket.sprint_name != "")
        .distinct()
    )
    sprints = [{"name": r[0], "state": r[1]} for r in sprints_q.all()]

    statuses_q = await session.exec(select(Ticket.status).distinct())
    statuses = [r for r in statuses_q.all()]

    priorities_q = await session.exec(select(Ticket.priority).distinct())
    priorities = [r for r in priorities_q.all()]

    # Distinct assignees
    assignees_q = await session.exec(
        select(Ticket.assignee).where(Ticket.assignee != "").distinct()
    )
    users = sorted(assignees_q.all())

    # Distinct synced_for identities (users we've synced data for)
    synced_for_q = await session.exec(select(Ticket.synced_for).distinct())
    synced_for_users = sorted(synced_for_q.all())

    # Extract unique release names from JSON
    all_tickets = (await session.exec(select(Ticket.fix_versions_json))).all()
    release_set: set[str] = set()
    for fv_json in all_tickets:
        try:
            import json
            for name in json.loads(fv_json):
                if name:
                    release_set.add(name)
        except Exception:
            pass
    releases = sorted(release_set)

    return {
        "projects": projects,
        "releases": releases,
        "sprints": sprints,
        "statuses": statuses,
        "priorities": priorities,
        "users": users,
        "synced_for_users": synced_for_users,
    }


# --- Transition ---

@router.post("/tickets/{key}/transition")
async def transition_ticket(
    key: str,
    target_status: str = Query(...),
    session: AsyncSession = Depends(get_session),
):
    result = await session.exec(select(Ticket).where(Ticket.key == key))
    ticket = result.first()
    if not ticket:
        raise HTTPException(404, f"Ticket {key} not found in local cache")

    if settings.twg_mock:
        ticket.status = target_status
        ticket.status_category = (
            "Done" if target_status.lower() in ("done", "closed", "resolved")
            else "In Progress" if target_status.lower() in ("in progress", "in review")
            else "To Do"
        )
        session.add(ticket)
        await session.commit()
        return {"ok": True, "key": key, "new_status": target_status}

    result = await run_twg(
        "jira", "workitem", "transition",
        "--id", key,
        "--transition-id", target_status,
    )
    if not result.ok:
        raise HTTPException(502, f"twg transition failed: {result.error}")

    ticket.status = target_status
    ticket.status_category = (
        "Done" if target_status.lower() in ("done", "closed", "resolved")
        else "In Progress" if target_status.lower() in ("in progress", "in review")
        else "To Do"
    )
    session.add(ticket)
    await session.commit()

    return {"ok": True, "key": key, "new_status": target_status}
