#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

echo "==> Installing backend dependencies..."
cd "$ROOT_DIR/backend" && uv sync

echo "==> Installing frontend dependencies..."
cd "$ROOT_DIR/frontend" && npm install

echo "==> Starting backend (port 8000) and frontend (port 5173)..."

# Start backend in background
cd "$ROOT_DIR/backend" && uv run uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!

# Start frontend in foreground
cd "$ROOT_DIR/frontend" && npm run dev &
FRONTEND_PID=$!

cleanup() {
    echo ""
    echo "==> Shutting down..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
}
trap cleanup EXIT INT TERM

wait
