.PHONY: dev backend frontend test build sync install

install:
	cd backend && uv sync
	cd frontend && npm install

backend:
	cd backend && uv run uvicorn app.main:app --reload --port 8000

frontend:
	cd frontend && npm run dev

dev:
	@echo "Starting Twig Board development servers..."
	cd backend && uv sync
	cd frontend && npm install
	$(MAKE) -j2 backend frontend

test:
	cd backend && uv run pytest -v

build:
	cd frontend && npm run build

sync:
	curl -s -X POST http://localhost:8000/api/sync | python3 -m json.tool
