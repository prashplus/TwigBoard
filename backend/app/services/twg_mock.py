"""Mock/fixture data for testing without a live Jira connection."""
from __future__ import annotations

from datetime import datetime, timedelta

MOCK_ISSUES: list[dict] = [
    {
        "key": "PROJ-101",
        "fields": {
            "project": {"key": "PROJ", "name": "Project Alpha"},
            "summary": "Implement user authentication flow",
            "issuetype": {"name": "Story"},
            "status": {"name": "In Progress", "statusCategory": {"name": "In Progress"}},
            "priority": {"name": "High"},
            "assignee": {"displayName": "Current User"},
            "reporter": {"displayName": "Product Manager"},
            "fixVersions": [{"name": "v2.1.0"}],
            "sprint": {"name": "Sprint 42", "state": "active"},
            "duedate": (datetime.now() + timedelta(days=5)).strftime("%Y-%m-%d"),
            "updated": datetime.now().isoformat(),
        },
    },
    {
        "key": "PROJ-102",
        "fields": {
            "project": {"key": "PROJ", "name": "Project Alpha"},
            "summary": "Fix database connection pooling issue",
            "issuetype": {"name": "Bug"},
            "status": {"name": "To Do", "statusCategory": {"name": "To Do"}},
            "priority": {"name": "Critical"},
            "assignee": {"displayName": "Current User"},
            "reporter": {"displayName": "Current User"},
            "fixVersions": [{"name": "v2.1.0"}],
            "sprint": {"name": "Sprint 42", "state": "active"},
            "duedate": (datetime.now() + timedelta(days=2)).strftime("%Y-%m-%d"),
            "updated": datetime.now().isoformat(),
        },
    },
    {
        "key": "INFRA-50",
        "fields": {
            "project": {"key": "INFRA", "name": "Infrastructure"},
            "summary": "Upgrade Kubernetes cluster to 1.29",
            "issuetype": {"name": "Task"},
            "status": {"name": "In Progress", "statusCategory": {"name": "In Progress"}},
            "priority": {"name": "Medium"},
            "assignee": {"displayName": "Current User"},
            "reporter": {"displayName": "Team Lead"},
            "fixVersions": [],
            "sprint": {"name": "Sprint 42", "state": "active"},
            "duedate": None,
            "updated": (datetime.now() - timedelta(hours=3)).isoformat(),
        },
    },
    {
        "key": "PROJ-80",
        "fields": {
            "project": {"key": "PROJ", "name": "Project Alpha"},
            "summary": "Design system color tokens update",
            "issuetype": {"name": "Story"},
            "status": {"name": "Backlog", "statusCategory": {"name": "To Do"}},
            "priority": {"name": "Low"},
            "assignee": {"displayName": "Current User"},
            "reporter": {"displayName": "Designer"},
            "fixVersions": [{"name": "v2.2.0"}],
            "sprint": None,
            "duedate": None,
            "updated": (datetime.now() - timedelta(days=2)).isoformat(),
        },
    },
    {
        "key": "PLAT-200",
        "fields": {
            "project": {"key": "PLAT", "name": "Platform"},
            "summary": "API rate limiting middleware",
            "issuetype": {"name": "Story"},
            "status": {"name": "In Review", "statusCategory": {"name": "In Progress"}},
            "priority": {"name": "High"},
            "assignee": {"displayName": "Other Dev"},
            "reporter": {"displayName": "Current User"},
            "fixVersions": [{"name": "v3.0.0"}],
            "sprint": {"name": "Sprint 42", "state": "active"},
            "duedate": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
            "updated": (datetime.now() - timedelta(hours=1)).isoformat(),
        },
    },
    {
        "key": "INFRA-48",
        "fields": {
            "project": {"key": "INFRA", "name": "Infrastructure"},
            "summary": "Terraform state migration to S3 backend",
            "issuetype": {"name": "Task"},
            "status": {"name": "Waiting", "statusCategory": {"name": "In Progress"}},
            "priority": {"name": "Medium"},
            "assignee": {"displayName": "DevOps Engineer"},
            "reporter": {"displayName": "Current User"},
            "fixVersions": [{"name": "v2.1.0"}],
            "sprint": {"name": "Sprint 41", "state": "closed"},
            "duedate": None,
            "updated": (datetime.now() - timedelta(days=1)).isoformat(),
        },
    },
    {
        "key": "PROJ-99",
        "fields": {
            "project": {"key": "PROJ", "name": "Project Alpha"},
            "summary": "Add CSV export to reporting module",
            "issuetype": {"name": "Story"},
            "status": {"name": "Done", "statusCategory": {"name": "Done"}},
            "priority": {"name": "Medium"},
            "assignee": {"displayName": "Current User"},
            "reporter": {"displayName": "Product Manager"},
            "fixVersions": [{"name": "v2.0.1"}],
            "sprint": {"name": "Sprint 41", "state": "closed"},
            "duedate": None,
            "updated": (datetime.now() - timedelta(days=1)).isoformat(),
        },
    },
    {
        "key": "PROJ-98",
        "fields": {
            "project": {"key": "PROJ", "name": "Project Alpha"},
            "summary": "Fix timezone handling in scheduler",
            "issuetype": {"name": "Bug"},
            "status": {"name": "Done", "statusCategory": {"name": "Done"}},
            "priority": {"name": "High"},
            "assignee": {"displayName": "Current User"},
            "reporter": {"displayName": "QA Engineer"},
            "fixVersions": [{"name": "v2.0.1"}],
            "sprint": {"name": "Sprint 41", "state": "closed"},
            "duedate": None,
            "updated": (datetime.now() - timedelta(days=3)).isoformat(),
        },
    },
    {
        "key": "PLAT-195",
        "fields": {
            "project": {"key": "PLAT", "name": "Platform"},
            "summary": "Implement WebSocket connection manager",
            "issuetype": {"name": "Story"},
            "status": {"name": "Done", "statusCategory": {"name": "Done"}},
            "priority": {"name": "Medium"},
            "assignee": {"displayName": "Current User"},
            "reporter": {"displayName": "Tech Lead"},
            "fixVersions": [{"name": "v3.0.0"}],
            "sprint": {"name": "Sprint 41", "state": "closed"},
            "duedate": None,
            "updated": (datetime.now() - timedelta(days=5)).isoformat(),
        },
    },
]


def get_mock_assigned() -> list[dict]:
    return [i for i in MOCK_ISSUES if i["fields"]["assignee"]["displayName"] == "Current User"
            and i["fields"]["status"]["statusCategory"]["name"] != "Done"]


def get_mock_watching() -> list[dict]:
    return [i for i in MOCK_ISSUES if i["fields"]["assignee"]["displayName"] != "Current User"
            and i["fields"]["status"]["statusCategory"]["name"] != "Done"]


def get_mock_recent_done() -> list[dict]:
    return [i for i in MOCK_ISSUES if i["fields"]["assignee"]["displayName"] == "Current User"
            and i["fields"]["status"]["statusCategory"]["name"] == "Done"]
