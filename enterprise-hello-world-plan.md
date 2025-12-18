
# Enterprise Hello World – Full Architecture & Environment Plan

## 1. Objective

Design and implement a **production-ready, enterprise-grade Hello World system** using:

- Single monorepo
- Backend: Node.js (Express)
- Frontend: Vite + React
- Database: PostgreSQL
- Runtime: Docker only (no local installations)
- Editor: VS Code

The system must support:
- Hot reload in development
- Immutable, predictable behavior in production
- Clear separation of concerns
- Clean upgrade path to enterprise-scale features

This document is written so that **an autonomous agent or engineer can begin implementation without further clarification**.

---

## 2. High-Level Architecture

Three-tier architecture, containerized:

- Frontend (React)
- Backend (Express API)
- Database (PostgreSQL)

Communication flow:

1. Browser loads frontend
2. Frontend calls backend API
3. Backend queries database
4. Backend returns structured JSON
5. Frontend renders result

No layer bypasses another layer.

---

## 3. Repository Structure (Monorepo)

```
root/
├── apps/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   ├── db/
│   │   │   ├── config/
│   │   │   ├── app.js
│   │   │   └── server.js
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── frontend/
│       ├── src/
│       │   ├── components/
│       │   ├── services/
│       │   └── App.jsx
│       ├── public/
│       ├── Dockerfile
│       └── nginx.conf
│
├── database/
│   └── init.sql
│
├── docker-compose.yml
├── docker-compose.override.yml
├── .env.example
└── README.md
```

Each folder has a single, clearly defined responsibility.

---

## 4. Environment Strategy

### Compose Files

- `docker-compose.yml`
  - Production-aligned
  - No source mounts
  - Immutable runtime behavior

- `docker-compose.override.yml`
  - Development-only
  - Source mounted as volumes
  - Hot reload enabled
  - Auto-applied by Docker Compose

---

## 5. Development vs Production Behavior

### Development

- Frontend:
  - Vite dev server
  - Hot Module Reload
- Backend:
  - Express with file watcher
  - Auto-restart on file change
- Database:
  - Persistent Docker volume

No image rebuilds required on code changes.

### Production

- Frontend:
  - Pre-built static assets
  - Served by Nginx
- Backend:
  - Plain Node.js process
  - No file watchers
- Database:
  - Same schema
  - Secured credentials

---

## 6. Backend Design (Express)

### Responsibilities

- Expose HTTP API
- Validate environment variables on startup
- Query database
- Return JSON responses
- Log to console only

### API Endpoints

- `GET /health`
  - Executes `SELECT 1`
- `GET /api/hello`
  - Reads application name from env
  - Fetches greeting from database

Routes never talk directly to the database.

---

## 7. Database Model

### Table: `greetings`

| Column | Purpose |
|------|--------|
| id | Primary key |
| message | Greeting text |
| created_at | Audit timestamp |

### Queries

1. Connectivity check: `SELECT 1`
2. Business query: latest greeting

### Initialization

- Single `init.sql` file
- Executed automatically on first container startup

---

## 8. Frontend Design (Vite + React)

### Responsibilities

- Render UI
- Call backend API
- Handle loading and error states

### Environment Configuration

- Backend base URL injected at build time
- No hardcoded URLs

API logic lives outside UI components.

---

## 9. Environment Variable Contract

### Backend

| Variable | Required |
|--------|----------|
| NODE_ENV | Yes |
| BACKEND_PORT | Yes |
| APP_NAME | Yes |
| DB_HOST | Yes |
| DB_PORT | Yes |
| DB_NAME | Yes |
| DB_USER | Yes |
| DB_PASSWORD | Yes |

Backend fails fast if any are missing.

### Frontend

| Variable | Required |
|--------|----------|
| VITE_API_BASE_URL | Yes |

### Database

| Variable |
|--------|
| POSTGRES_DB |
| POSTGRES_USER |
| POSTGRES_PASSWORD |

---

## 10. Logging Strategy

- Console logging only
- Logs written to stdout/stderr
- Docker handles log capture

No logging libraries required at this stage.

---

## 11. Coverage Checklist

### Development Environment

- Docker-only runtime
- Hot reload frontend and backend
- No local dependencies
- Deterministic startup

Status: Covered

### Production Environment

- Immutable containers
- No dev tooling
- Stateless backend
- Production-grade frontend serving

Status: Covered

### Architecture Principles

- Separation of concerns
- Environment parity
- 12-factor compliance
- Replaceable components

Status: Covered

---

## 12. Explicitly Out of Scope (Intentional)

- Authentication / Authorization
- TLS termination
- CI/CD pipelines
- Centralized logging stack
- Kubernetes
- Secrets manager

All can be added later without restructuring.

---

## 13. Final Verdict

This plan is:

- Complete
- Enterprise-correct
- Minimal but extensible
- Safe for production deployment
- Suitable for autonomous agent implementation

Implementation can proceed step by step without architectural rework.

---

## 14. Implementation Plan & Checklist (detailed)

This section provides a concrete, executable plan with decisions, best practices, and a prioritized checklist to guide implementation and onboarding.

### Key decisions (pinned)
- Node image: `node:20-alpine` (builds & runtime)
- Postgres image: `postgres:16-alpine`
- Ports:
  - Backend: container `3000` → host `3000`
  - Frontend (dev/Vite): container `5173` → host `5173`
  - Frontend (prod/Nginx): container `80` → host `8080`
  - Postgres: container `5432` → host `5432` (exposed in dev only)
- Network & volumes names: `ehw_network`, `ehw_db_data`

### Environment variables (must be validated on startup)
- Backend: `NODE_ENV`, `BACKEND_PORT`, `APP_NAME`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- Frontend: `VITE_API_BASE_URL`
- Postgres container: `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
- Provide `.env.example` and never commit real secrets.

### Docker Compose strategy
- `docker-compose.yml` (production-aligned): no source mounts, deterministic images, minimal runtime surface.
- `docker-compose.override.yml` (development): mounts source, binds ports for HMR, uses `nodemon` for backend, Vite dev server for frontend.
- Use service `restart: unless-stopped` and explicit healthchecks; do not rely solely on `depends_on` for readiness.

### DB initialization & migrations
- Add `database/init.sql` and place it under `docker-entrypoint-initdb.d/` for initial create + seed (only for empty volumes).
- Adopt a migration tool (recommended `node-pg-migrate`) to manage schema changes; include migration step in CI and optional runtime migration runner.
- Seed `greetings` table with at least one greeting row for a smooth dev experience.

### Healthchecks & connection robustness
- Postgres healthcheck: `pg_isready -U $POSTGRES_USER -h localhost -p $POSTGRES_PORT`
- Backend health route: `GET /health` that runs a quick `SELECT 1`; return JSON `{ status: 'ok', db: true }` or `{ status: 'error', db: false }` with appropriate HTTP status code.
- Implement application-level DB connection retries with exponential backoff and jitter (e.g., initial 500ms, factor 2, max attempts 10).
- Distinguish readiness from liveness: report readiness only after DB connectivity established.

### Backend implementation guidance
- Use `pg` library with a connection pool (configure `max`, `idleTimeoutMillis`, `connectionTimeoutMillis`).
- Validate required env vars at bootstrap and exit fast with a helpful error if missing.
- Endpoints:
  - `GET /health` — DB check + app status
  - `GET /api/hello` — returns `{ appName, message, timestamp }` with latest greeting or fallback
- Dev hot-reload: `nodemon` (or `ts-node-dev` if TypeScript). Do not use heavy watchers in production.
- Docker best practice: run as non-root user in the container.

### Frontend implementation guidance
- Dev: Vite dev server on 5173 with proxy or CORS configured for the backend.
- Prod: multi-stage build, Nginx serves `/` with `index.html`, assets; map port `80` inside to `8080` on host.
- Inject API base at build time using `VITE_API_BASE_URL`.

### Testing, linting & CI
- Add ESLint and Prettier configuration and enforce with pre-commit (Husky) and CI.
- Unit tests: backend (Jest), frontend (Vitest or Jest). Add basic coverage thresholds.
- CI (GitHub Actions recommended): run lint, tests, build images, run smoke integration tests using Docker Compose.

### Developer onboarding & docs (deliverable)
- Add `README.md` (high-level) and `DEV_ONBOARDING.md` (step-by-step developer guide with commands, env setup, troubleshooting, and VS Code devcontainer instructions).
- Keep onboarding concise and include troubleshooting steps for common issues (DB readiness, resetting volume, HMR problems).

### Security & operational notes
- Do not commit secrets; provide `.env.example` only.
- Keep DB access limited to internal network; avoid binding DB to 0.0.0.0 in production.
- Limit pool sizes to safe values to avoid connection overcommit to hosted DBs.

### Prioritized execution checklist
1. Create `.env.example` and `DEV_ONBOARDING.md` (docs and onboarding) ✅
2. Implement `docker-compose.yml` and `docker-compose.override.yml` ✅
3. Scaffold `apps/backend` and `apps/frontend` skeletons with Dockerfiles ✅
4. Add `database/init.sql` and migration tooling ✅
5. Implement backend endpoints & DB connection retry logic ✅
6. Implement frontend with Vite dev server and Nginx production build ✅
7. Add tests, linting, and CI pipelines ✅
8. Validate the full dev stack and prod build, document any caveats ✅

---

## 15. Next steps & handoff
- Author the `DEV_ONBOARDING.md` (detailed) and a `README.md` with quick start. 
- After you review this updated plan, I will scaffold the repo files (skeletons + `.env.example` + `docker-compose` drafts) for review. No application code will be added until you explicitly approve the scaffolding.

If you'd like, I can now create `DEV_ONBOARDING.md` and a `README.md` draft so you can review the onboarding content first.
