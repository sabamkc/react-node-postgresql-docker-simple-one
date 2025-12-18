# Developer Onboarding for Enterprise Hello World

This document helps a new developer get the project running in development and to understand the conventions used in this repository.

## Prerequisites
- macOS (or any OS with Docker Desktop installed)
- Docker Desktop (recommend latest stable)
- VS Code (recommended) with Docker extension
- Optional: GitHub account if working with CI

## Quick Start (Development)
1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd react-node-postgresql-docker-simple-one
   ```
2. Copy the environment example and configure values:
   ```bash
   cp .env.example .env
   # Edit .env and set DB_PASSWORD and APP_NAME
   ```
3. Start the development stack (uses docker-compose.override.yml):
   ```bash
   docker compose up --build
   ```
   - Backend will be available at: http://localhost:3000
   - Frontend (Vite dev) at: http://localhost:5173

## Quick Start (Production-like locally)
1. Build and run the production stack (no source mounts):
   ```bash
   docker compose -f docker-compose.yml up --build
   ```
2. Visit the frontend at http://localhost:8080 and backend at http://localhost:3000

## Important Files & Structure
- `apps/backend/` — Express app with routes, services, db code, Dockerfile
- `apps/frontend/` — Vite + React app, multi-stage Dockerfile, Nginx config
- `database/init.sql` — initial schema and seed
- `docker-compose.yml` — production-aligned compose file
- `docker-compose.override.yml` — development compose (source mounts, HMR)
- `.env.example` — example environment variables
- `DEV_ONBOARDING.md` — this file

## Common Commands
- Build only backend image:
  ```bash
  docker compose build backend
  ```
- Show logs (follow):
  ```bash
  docker compose logs -f backend
  ```
- Run backend tests:
  ```bash
  cd apps/backend
  npm ci
  npm test
  ```
- Reset dev Postgres data:
  ```bash
  docker compose down -v
  docker compose up --build
  ```

## Environment Variables
- Copy from `.env.example` and fill values. Key vars include:
  - `NODE_ENV`, `BACKEND_PORT`, `APP_NAME`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `VITE_API_BASE_URL`

## Healthchecks & Troubleshooting
- Backend health: `GET /health` — checks DB connectivity. If `db: false`, check DB container logs and `pg_isready`.
- Common issues:
  - DB init not running: existing volume is present — remove volume to re-init, or run migrations manually.
  - HMR not working: verify `docker-compose.override.yml` mounts and Vite logs.

## Migrations
- Use `node-pg-migrate` (recommended). Apply migrations in CI and optionally at startup in a safe, idempotent way.

## Debugging & Devcontainer
- Optionally add `.devcontainer/` to provide a consistent dev environment (VS Code Remote - Containers). The devcontainer should mount the Docker socket for running compose commands and set up recommended extensions.

## Contributions & Coding Standards
- Add ESLint + Prettier configs and follow rules. Use `npm run lint` before commits.
- Add unit tests for new features. Maintain coverage and small, focused PRs.

## Support
If you hit a blocker, collect logs from services (use `docker compose logs`), check health endpoints, and open an issue with the logs and a short reproduction.

---

This onboarding doc is intentionally concise; refer to the root `README.md` for high-level overview and to `enterprise-hello-world-plan.md` for architecture details.
