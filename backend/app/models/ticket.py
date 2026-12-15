from __future__ import annotations

import json
from datetime import datetime
from typing import Optional

from pydantic import BaseModel
from sqlmodel import SQLModel, Field


class Ticket(SQLModel, table=True):
    __tablename__ = "tickets"

    key: str = Field(primary_key=True, index=True)
    project_key: str = Field(index=True)
    project_name: str = ""
    summary: str = ""
    issue_type: str = ""
    status: str = ""
    status_category: str = Field(default="", index=True)  # To Do | In Progress | Done
    priority: str = ""
    assignee: str = ""
    reporter: str = ""
    fix_versions_json: str = "[]"  # JSON list of release names
    sprint_name: str = ""
    sprint_state: str = ""  # active | future | closed | none
    due_date: Optional[str] = None
    updated_at: Optional[str] = None
    browse_url: str = ""
    bucket: str = Field(default="assigned", index=True)  # assigned | watching | recent_done
    synced_for: str = Field(default="currentUser", index=True)  # user identity tickets were synced for

    @property
    def fix_versions(self) -> list[str]:
        try:
            return json.loads(self.fix_versions_json)
        except (json.JSONDecodeError, TypeError):
            return []

    @fix_versions.setter
    def fix_versions(self, val: list[str]) -> None:
        self.fix_versions_json = json.dumps(val)


class TicketRead(BaseModel):
    key: str
    project_key: str
    project_name: str
    summary: str
    issue_type: str
    status: str
    status_category: str
    priority: str
    assignee: str
    reporter: str
    fix_versions: list[str]
    sprint_name: str
    sprint_state: str
    due_date: Optional[str]
    updated_at: Optional[str]
    browse_url: str
    bucket: str
    synced_for: str

    @classmethod
    def from_ticket(cls, t: Ticket) -> TicketRead:
        return cls(
            key=t.key,
            project_key=t.project_key,
            project_name=t.project_name,
            summary=t.summary,
            issue_type=t.issue_type,
            status=t.status,
            status_category=t.status_category,
            priority=t.priority,
            assignee=t.assignee,
            reporter=t.reporter,
            fix_versions=t.fix_versions,
            sprint_name=t.sprint_name,
            sprint_state=t.sprint_state,
            due_date=t.due_date,
            updated_at=t.updated_at,
            browse_url=t.browse_url,
            bucket=t.bucket,
            synced_for=t.synced_for,
        )


class SyncMeta(SQLModel, table=True):
    __tablename__ = "sync_meta"

    id: int = Field(default=1, primary_key=True)
    last_sync_at: Optional[str] = None
    ticket_count: int = 0
