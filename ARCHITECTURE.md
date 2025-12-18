# ARCHITECTURE.md

# Enterprise Hello World – Architecture Overview

## 1. Objective

Design a production-ready, enterprise-grade Hello World system using:

* Single monorepo
* Backend: Node.js (Express)
* Frontend: Vite + React
* Database: PostgreSQL
* Runtime: Docker only (no local installations)
* Editor: VS Code

Supports hot reload in development and immutable, predictable behavior in production.

---

## 2. High-Level Architecture

Three-tier architecture:

* Frontend (React)
* Backend (Express API)
* Database (PostgreSQL)

### Flow:

1. Browser loads frontend
2. Frontend calls backend API
3. Backend queries database
4. Backend returns JSON
5. Frontend renders result

All communication follows service boundaries, no direct DB access from frontend.

---

## 3. Repository Structure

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
├── docker-compose.yml
├── docker-compose.override.yml
├── .env.example
└── README.md
```

---

## 4. Environment Strategy

* `docker-compose.yml`: production-aligned, immutable containers
* `docker-compose.override.yml`: dev-only, hot reload enabled
* Separate dev and prod environment variables with `.env` files

---

## 5. Development vs Production Behavior

### Development

* Frontend: Vite dev server, hot reload
* Backend: Express with watcher, auto-restart on changes
* Database: persistent Docker volume
* API accessible at host machine via mapped port
* Logs visible in console

### Production

* Frontend: pre-built static assets served by Nginx
* Backend: plain Node.js process, stateless
* Database: persistent volume, secured credentials
* API accessible at host machine via mapped port
* Console logs captured by Docker

---

## 6. Backend Design

* Validate all required environment variables on startup
* Endpoints:

  * `GET /health`: DB connectivity check (`SELECT 1`)
  * `GET /api/hello`: returns app name and latest greeting from DB
* Services handle business logic, routes handle HTTP contract
* Logs via console only

---

## 7. Database Model

* Table `greetings`: id, message, created_at
* Queries: connectivity check, latest greeting
* Initialization via `init.sql` executed at container startup

---

## 8. Frontend Design

* Render UI and call backend API
* API base URL configured via environment variable
* Components are purely UI, services handle API logic
* Dev mode uses Vite server, prod uses Nginx static serving

---

## 9. Environment Variables

### Backend

`NODE_ENV, BACKEND_PORT, APP_NAME, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD`

### Frontend

`VITE_API_BASE_URL`

### Database

`POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD`

All required variables must be validated on startup.

---

## 10. Logging

* Console logs only, captured by Docker
* No logging library dependencies

---

## 11. Coverage Checklist

* Dev: Docker-only, hot reload, deterministic startup ✅
* Prod: immutable containers, stateless backend, Nginx for frontend ✅
* Architecture: separation of concerns, 12-factor compliance, environment parity ✅

---

## 12. Out of Scope

* Authentication/authorization, TLS, CI/CD, centralized logging stack, Kubernetes, secrets manager

---