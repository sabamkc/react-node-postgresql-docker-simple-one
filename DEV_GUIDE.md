# DEV_GUIDE.md

# Enterprise Hello World – Task-by-Task Build Checklist

Step-by-step guide for agent-based implementation.

---

## Step 1: Environment Setup

1. Confirm Docker installation
2. Create `.env.example` with placeholders
3. Confirm Node.js (20 LTS recommended) and PostgreSQL (16 recommended) container versions

## Step 2: Database Setup

1. Place `init.sql` in `database/`
2. Define DB environment variables
3. Configure Docker volume for persistence
4. Ensure database port is exposed for backend connectivity

## Step 3: Backend Setup

1. Create folder structure: `routes`, `services`, `db`, `config`
2. Implement environment variable validation at startup
3. Implement `/health` endpoint (DB check)
4. Implement `/api/hello` endpoint (latest greeting + APP_NAME)
5. Configure console logging
6. Write Dockerfile for backend, expose correct port
7. Enable hot reload in dev via override compose

## Step 4: Frontend Setup

1. Initialize Vite + React project in `frontend/src`
2. Implement components and services
3. Configure API base URL via environment variable
4. Write Dockerfile: multi-stage build for production, Nginx for serving
5. Enable dev mode to run Vite server with hot reload

## Step 5: Docker Compose Setup

1. Create `docker-compose.yml` for production setup
2. Create `docker-compose.override.yml` for development (mount volumes, hot reload)
3. Map frontend and backend ports to host
4. Configure networks for internal service communication

## Step 6: Testing & Verification

1. Start dev environment, verify hot reload for backend and frontend
2. Start production environment, verify immutable containers
3. Test backend endpoints (`/health`, `/api/hello`)
4. Test frontend rendering and API integration
5. Confirm database connectivity

## Step 7: Documentation

1. Update README.md with setup instructions
2. Document environment variables and differences between dev and prod
3. Document port mappings and service accessibility

---

This checklist covers all critical development and production considerations and ensures an agent or engineer can build the system incrementally without missing steps.
