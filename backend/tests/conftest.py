from __future__ import annotations

import os
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine
from sqlmodel import SQLModel
from sqlmodel.ext.asyncio.session import AsyncSession

# Force mock mode and in-memory DB before importing app modules
os.environ["TWG_MOCK"] = "true"
os.environ["DATABASE_URL"] = "sqlite+aiosqlite://"

from app.main import app
from app.database import get_session, get_engine


_test_engine = create_async_engine("sqlite+aiosqlite://", echo=False)


async def _override_get_session():
    async with AsyncSession(_test_engine) as session:
        yield session


app.dependency_overrides[get_session] = _override_get_session


@pytest_asyncio.fixture(autouse=True)
async def setup_db():
    async with _test_engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
    yield
    async with _test_engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.drop_all)


@pytest_asyncio.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c
