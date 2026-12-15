# Twig Board

A local-first personal Jira ticket dashboard that wraps Atlassian's `twg` CLI to aggregate tickets across all boards, projects, sprints, and releases into one unified browser UI.

## Screenshots

### Focus Queue
Your prioritized ticket list split into actionable sections — In Progress / Blocked, Up Next, and Backlog.

![Focus Queue](docs/images/focus-queue.png)

### Watching View
Tickets you reported or are watching, grouped by assignee.

![Watching View](docs/images/watching-view.png)

### Filter Ribbon
Quick-access filter pills for User, Assignee, Project, Release, Sprint, Priority, and Status.

![Filter Ribbon](docs/images/filter-ribbon.png)

## Prerequisites

- **Python 3.12+** with [`uv`](https://docs.astral.sh/uv/) installed
- **Node.js 20+** with `npm`
- **`twg` CLI** installed and authenticated (`twg auth profile list` should show a valid profile)

## Quick Start

```bash
# One-command dev setup (macOS / Linux)
make dev

# Or on Windows (PowerShell)
.\scripts\dev.ps1
```

This will:
1. Install backend Python dependencies via `uv sync`
2. Install frontend Node dependencies via `npm install`
3. Start the FastAPI backend on `http://localhost:8000`
4. Start the Vite dev server on `http://localhost:5173` (proxies `/api` to backend)

## Project Structure

```
TwigBoard/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI route handlers
│   │   ├── models/       # SQLModel / Pydantic schemas
│   │   ├── services/     # twg CLI runner, sync logic
│   │   ├── config.py     # Settings & env config
│   │   └── main.py       # FastAPI application entry
│   ├── data/             # SQLite database (gitignored)
│   ├── tests/            # pytest tests (mock twg)
│   └── pyproject.toml
├── frontend/
│   ├── src/              # React 19 + TypeScript source
│   ├── package.json
│   └── vite.config.ts
├── scripts/              # Dev helper scripts
├── Makefile
└── README.md
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `TWG_SITE` | _(auto)_ | Atlassian cloud site (e.g. `mycompany.atlassian.net`) |
| `TWG_PROFILE` | _(default)_ | `twg` CLI profile name |
| `DATABASE_URL` | `sqlite:///backend/data/twg_dashboard.db` | SQLite path |
| `BACKEND_PORT` | `8000` | FastAPI server port |

## Commands

```bash
make dev          # Start both backend & frontend in dev mode
make backend      # Start only the backend
make frontend     # Start only the frontend
make test         # Run backend tests
make build        # Build frontend for production
make sync         # Trigger a manual twg sync via API
```

## How It Works

1. **Sync**: Twig Board calls `twg jira workitem query` with targeted JQL queries to fetch your assigned, watched, and recently completed tickets.
2. **Cache**: Results are normalized and stored in a local SQLite database for instant access.
3. **Display**: The React dashboard offers multiple views — Focus Queue, Kanban Board, By Release, By Project, Watching, and Standup — with real-time filtering.
4. **Transition**: Quick status transitions are executed via `twg jira workitem transition` directly from the UI.

All data stays local. No Jira OAuth or API tokens needed — just the authenticated `twg` CLI.
