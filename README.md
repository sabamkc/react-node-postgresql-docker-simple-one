# Enterprise Hello World

A production-minded, Docker-only monorepo demo: Express backend (Node 20 LTS), Vite + React frontend, and PostgreSQL (Postgres 16). This repository contains a complete implementation with hot reload in development and immutable production builds.

---

## Quick links
- **Architecture overview**: [ARCHITECTURE.md](ARCHITECTURE.md)
- **Full implementation plan**: [enterprise-hello-world-plan.md](enterprise-hello-world-plan.md)
- **Task checklist**: [DEV_GUIDE.md](DEV_GUIDE.md)
- **Developer onboarding**: [DEV_ONBOARDING.md](DEV_ONBOARDING.md)

---

## Quick Start (Development)

### Prerequisites
- Docker Desktop (latest stable)
- macOS, Linux, or Windows with WSL2

### Run development environment

```bash
# 1. Copy environment file and configure
cp .env.example .env
# Edit .env if needed (defaults work out of the box)

# 2. Start development stack with hot reload
docker compose up --build

# 3. Access services
- Frontend (Vite dev): http://localhost:5173
- Backend API: http://localhost:3000
- Health check: http://localhost:3000/health
- API endpoint: http://localhost:3000/api/hello
```

**Development features:**
- ✅ Frontend hot reload (Vite dev server on port 5173)
- ✅ Backend hot reload (nodemon on port 3000)
- ✅ Database auto-initialization with seed data
- ✅ Live logs visible in terminal

---

## Quick Start (Production)

### Run production-like environment

```bash
# 1. Copy and configure environment
cp .env.example .env

# 2. Start production stack (immutable containers, no source mounts)
docker compose -f docker-compose.yml up --build

# 3. Access services
- Frontend (Nginx): http://localhost:8080
- Backend API: http://localhost:3000
```

**Production features:**
- ✅ Multi-stage builds for optimized images
- ✅ No source code mounts (immutable)
- ✅ Nginx serving pre-built frontend
- ✅ Health checks for all services
- ✅ Graceful shutdown handling

---

## Environment Variables

See `.env.example` for all configuration options. Key variables:

```
NODE_ENV=development              # or 'production'
BACKEND_PORT=3000
APP_NAME=Enterprise Hello World
DB_HOST=postgres
DB_NAME=enterprise_hello_world
DB_USER=postgres
DB_PASSWORD=postgres              # Change in production!
VITE_API_BASE_URL=http://localhost:3000
```

---

## Architecture

```
root/
├── apps/
│   ├── backend/                  # Express API (Node.js)
│   │   ├── src/
│   │   │   ├── routes/           # HTTP endpoints
│   │   │   ├── services/         # Business logic
│   │   │   ├── db/               # Database connection
│   │   │   ├── config/           # Environment validation
│   │   │   ├── app.js            # Express app
│   │   │   └── server.js         # Entry point
│   │   ├── Dockerfile            # Production image
│   │   ├── Dockerfile.dev        # Development image
│   │   └── package.json
│   │
│   └── frontend/                 # React + Vite
│       ├── src/
│       │   ├── components/       # React components
│       │   ├── services/         # API client
│       │   ├── App.jsx
│       │   └── main.jsx
│       ├── public/
│       ├── Dockerfile            # Production multi-stage
│       ├── Dockerfile.dev        # Development
│       ├── nginx.conf            # Nginx config
│       ├── vite.config.js
│       └── package.json
│
├── database/
│   └── init.sql                  # Schema + seed data
│
├── docker-compose.yml            # Production compose
├── docker-compose.override.yml   # Development overrides
├── .env.example
└── README.md
```

### Three-tier architecture

1. **Frontend (React + Vite)**
   - Dev: Hot module reload on port 5173
   - Prod: Pre-built static assets served by Nginx on port 8080

2. **Backend (Express)**
   - Health endpoint: `GET /health` - DB connectivity check
   - API endpoint: `GET /api/hello` - Latest greeting from DB
   - Retry logic: Exponential backoff for DB connections
   - Auto-validation: Fails fast if env vars missing

3. **Database (PostgreSQL)**
   - Auto-initialized with greetings table
   - Persistent Docker volume
   - Seed data included

---

## Common Tasks

### View logs
```bash
docker compose logs -f backend    # Backend logs
docker compose logs -f frontend   # Frontend logs
docker compose logs -f postgres   # Database logs
docker compose logs               # All services
```

### Reset database
```bash
docker compose down -v            # Remove volumes
docker compose up --build         # Re-initialize
```

### Build images only
```bash
docker compose build
docker compose -f docker-compose.yml build
```

### Run production-like build locally
```bash
docker compose -f docker-compose.yml up --build
# Frontend: http://localhost:8080
# Backend:  http://localhost:3000
```

---

## Key Technologies

| Component | Technology | Version |
|-----------|-----------|---------|
| Runtime | Node.js Alpine | 20 LTS |
| Backend | Express.js | 4.18 |
| Frontend | React + Vite | 18 + 5 |
| Database | PostgreSQL Alpine | 16 |
| Container | Docker + Docker Compose | Latest |

---

## Port Mappings

| Service | Dev Port | Prod Port | Internal Port |
|---------|----------|-----------|---------------|
| Frontend (Vite) | 5173 | - | 5173 |
| Frontend (Nginx) | - | 8080 | 80 |
| Backend | 3000 | 3000 | 3000 |
| Database | 5432 | 5432 | 5432 |

---

## Testing Endpoints

### Health check
```bash
curl http://localhost:3000/health
# Response: {"status":"ok","db":true,"timestamp":"..."}
```

### Get greeting
```bash
curl http://localhost:3000/api/hello
# Response: {"appName":"Enterprise Hello World","message":"Success","greeting":{...}}
```

### Frontend (dev)
```bash
open http://localhost:5173
```

### Frontend (prod)
```bash
open http://localhost:8080
```

---

## Troubleshooting

### "Database connection refused"
- Ensure PostgreSQL container is healthy: `docker compose ps`
- Check logs: `docker compose logs postgres`
- May take 10-15 seconds for DB to initialize

### "Address already in use"
- Ports 3000, 5173, 5432, or 8080 are in use
- Find and kill processes: `lsof -i :3000` then `kill -9 PID`
- Or change port mappings in `.env` or `docker-compose.yml`

### "npm install failed" in Docker
- This is expected behavior (we use `npm install` without lock files)
- The Dockerfile handles this automatically
- If build hangs, try: `docker system prune -a` then rebuild

### Frontend not connecting to backend
- Verify `VITE_API_BASE_URL` in `.env` matches backend URL
- Check backend is running: `curl http://localhost:3000/health`
- Check browser console for CORS or connection errors

---

## Project Decisions

✅ **Docker-only development** - No local Node/Postgres installation required  
✅ **Multi-stage Dockerfiles** - Optimized image sizes  
✅ **Hot reload** - Source mounts in dev, immutable builds in prod  
✅ **Environment validation** - Fail fast on missing config  
✅ **Database retry logic** - Exponential backoff for resilience  
✅ **Health checks** - Container orchestration friendly  
✅ **Graceful shutdown** - Clean connection cleanup  

---

## Not Included (Out of Scope)

These can be added incrementally without architectural changes:

- Authentication / Authorization
- TLS / HTTPS
- CI/CD pipelines
- Centralized logging (ELK, Datadog)
- Kubernetes deployment
- Secrets manager
- Database migrations (migrations can be added later)
- Unit / Integration tests

---

## Next Steps

1. **Read** [DEV_ONBOARDING.md](DEV_ONBOARDING.md) for detailed setup steps
2. **Explore** [ARCHITECTURE.md](ARCHITECTURE.md) for design decisions
3. **Check** [enterprise-hello-world-plan.md](enterprise-hello-world-plan.md) for the full specification
4. **Reference** [DEV_GUIDE.md](DEV_GUIDE.md) for the implementation checklist

---

## License

ISC
