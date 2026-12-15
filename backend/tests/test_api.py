from __future__ import annotations

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health(client: AsyncClient):
    resp = await client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["auth_ok"] is True
    assert data["mock_mode"] is True


@pytest.mark.asyncio
async def test_sync(client: AsyncClient):
    resp = await client.post("/api/sync")
    assert resp.status_code == 200
    data = resp.json()
    assert "added" in data
    assert "updated" in data
    assert "removed" in data
    assert "duration_ms" in data
    assert data["total"] > 0


@pytest.mark.asyncio
async def test_tickets_after_sync(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.get("/api/tickets")
    assert resp.status_code == 200
    tickets = resp.json()
    assert len(tickets) > 0
    assert all("key" in t for t in tickets)
    assert all("summary" in t for t in tickets)


@pytest.mark.asyncio
async def test_tickets_filter_bucket(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.get("/api/tickets", params={"bucket": "assigned"})
    assert resp.status_code == 200
    tickets = resp.json()
    assert all(t["bucket"] == "assigned" for t in tickets)


@pytest.mark.asyncio
async def test_tickets_filter_project(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.get("/api/tickets", params={"project": "PROJ"})
    assert resp.status_code == 200
    tickets = resp.json()
    assert all(t["project_key"] == "PROJ" for t in tickets)


@pytest.mark.asyncio
async def test_tickets_search(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.get("/api/tickets", params={"search": "auth"})
    assert resp.status_code == 200
    tickets = resp.json()
    assert len(tickets) >= 1
    assert any("auth" in t["summary"].lower() for t in tickets)


@pytest.mark.asyncio
async def test_filters(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.get("/api/filters")
    assert resp.status_code == 200
    data = resp.json()
    assert "projects" in data
    assert "releases" in data
    assert "sprints" in data
    assert "statuses" in data
    assert "priorities" in data
    assert "users" in data
    assert "synced_for_users" in data
    assert len(data["projects"]) > 0
    assert len(data["users"]) > 0


@pytest.mark.asyncio
async def test_transition(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.post(
        "/api/tickets/PROJ-101/transition",
        params={"target_status": "Done"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["ok"] is True
    assert data["new_status"] == "Done"


@pytest.mark.asyncio
async def test_transition_not_found(client: AsyncClient):
    resp = await client.post(
        "/api/tickets/NONEXIST-999/transition",
        params={"target_status": "Done"},
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_unscheduled_filter(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.get("/api/tickets", params={"unscheduled_only": True})
    assert resp.status_code == 200
    tickets = resp.json()
    for t in tickets:
        assert t["fix_versions"] == []
        assert t["sprint_name"] == ""


@pytest.mark.asyncio
async def test_tickets_filter_assignee(client: AsyncClient):
    await client.post("/api/sync")

    resp = await client.get("/api/tickets", params={"assignee": "Current User"})
    assert resp.status_code == 200
    tickets = resp.json()
    assert len(tickets) > 0
    assert all(t["assignee"] == "Current User" for t in tickets)


@pytest.mark.asyncio
async def test_tickets_filter_synced_for(client: AsyncClient):
    await client.post("/api/sync")

    # Default sync uses "currentUser"
    resp = await client.get("/api/tickets", params={"synced_for": "currentUser"})
    assert resp.status_code == 200
    tickets = resp.json()
    assert len(tickets) > 0
    assert all(t["synced_for"] == "currentUser" for t in tickets)

    # Non-existent user returns empty
    resp2 = await client.get("/api/tickets", params={"synced_for": "nobody"})
    assert resp2.status_code == 200
    assert resp2.json() == []


@pytest.mark.asyncio
async def test_sync_with_user_param(client: AsyncClient):
    # Sync for a specific user
    resp = await client.post("/api/sync", params={"user": "alice@example.com"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] > 0

    # Tickets are tagged with the target user
    resp2 = await client.get("/api/tickets", params={"synced_for": "alice@example.com"})
    assert resp2.status_code == 200
    tickets = resp2.json()
    assert len(tickets) > 0
    assert all(t["synced_for"] == "alice@example.com" for t in tickets)


@pytest.mark.asyncio
async def test_sync_user_does_not_clobber_default(client: AsyncClient):
    # Sync default (currentUser)
    await client.post("/api/sync")
    resp1 = await client.get("/api/tickets", params={"synced_for": "currentUser"})
    default_count = len(resp1.json())
    assert default_count > 0

    # Sync for another user
    await client.post("/api/sync", params={"user": "bob@example.com"})

    # Default user tickets are still there
    resp2 = await client.get("/api/tickets", params={"synced_for": "currentUser"})
    assert len(resp2.json()) == default_count
