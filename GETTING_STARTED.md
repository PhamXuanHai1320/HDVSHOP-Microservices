# Getting Started — Starter Template Guide

> This file explains how to use this project setup.
> After completing setup, project documentation lives in [`README.md`](README.md).

---

## Prerequisites

- [Docker Desktop](https://docs.docker.com/get-docker/) (includes Docker Compose)
- [Git](https://git-scm.com/)
- Node.js 20 (optional, if you run services locally outside Docker)
- An AI coding tool (recommended): [GitHub Copilot](https://github.com/features/copilot), [Cursor](https://cursor.sh), or [Claude Code](https://docs.anthropic.com/en/docs/claude-code)

---

## Quick Start

```bash
# 1. Clone your repository
# Example:
git clone <your-repository-url>
cd mid-project-416392272

# 2. Initialize environment
bash scripts/init.sh
# Or manually:
cp .env.example .env

# 3. Build and run all services
docker compose up --build

# 4. Verify services are running
curl http://localhost:8080/health   # Gateway
curl http://localhost:5001/health   # User Service
curl http://localhost:5002/health   # Product Service
curl http://localhost:5003/health   # Order Service
curl http://localhost:5004/health   # Payment Service
curl http://localhost:5005/health   # Notification Service
# Frontend UI:
# http://localhost:3000
```

### Using Make (optional)

```bash
make help      # Show all available commands
make init      # Initialize project
make up        # Build and start all services
make down      # Stop all services
make logs      # View logs
make clean     # Remove everything
```

---

## Project Structure

```
mid-project-416392272/
├── README.md                       # Project overview
├── GETTING_STARTED.md              # This file
├── .env.example                    # Environment variable template
├── docker-compose.yml              # Multi-container orchestration
├── Makefile                        # Common development commands
│
├── docs/                           # Documentation
│   ├── analysis-and-design.md
│   ├── architecture.md
│   ├── api-specs/
│   │   ├── gateway.yaml
│   │   ├── notification-service.yaml
│   │   ├── order-service.yaml
│   │   ├── payment-service.yaml
│   │   ├── product-service.yaml
│   │   └── user-service.yaml
│   └── asset/
│
├── frontend/                       # Frontend application
│   ├── Dockerfile
│   ├── readme.md
│   └── src/
│
├── gateway/                        # API Gateway
│   ├── Dockerfile
│   ├── readme.md
│   └── src/
│
├── services/                       # Backend microservices
│   ├── user-service/
│   │   ├── Dockerfile
│   │   ├── readme.md
│   │   └── src/
│   ├── product-service/
│   │   ├── Dockerfile
│   │   ├── readme.md
│   │   └── src/
│   ├── order-service/
│   │   ├── Dockerfile
│   │   ├── readme.md
│   │   └── src/
│   ├── payment-service/
│   │   ├── Dockerfile
│   │   ├── readme.md
│   │   └── src/
│   └── notification-service/
│       ├── Dockerfile
│       ├── readme.md
│       └── src/
│
├── scripts/                        # Utility scripts
│   └── init.sh
│
└── .ai/                            # AI-assisted development assets
```

---

## Recommended Workflow

### Phase 1: Analysis & Design

- [ ] Read and understand current requirements and existing services
- [ ] Define your business flow and boundaries
- [ ] Complete analysis in [`docs/analysis-and-design.md`](docs/analysis-and-design.md)

### Phase 2: Architecture & API Design

- [ ] Complete architecture decisions in [`docs/architecture.md`](docs/architecture.md)
- [ ] Keep API contracts updated in [`docs/api-specs/`](docs/api-specs/)

### Phase 3: Implementation

- [ ] Implement/extend endpoints in user, product, order, payment, and notification services
- [ ] Keep `GET /health` working in gateway and services
- [ ] Configure gateway routing for `/api/users/*`, `/api/products/*`, `/api/orders/*`, `/api/carts/*`, and `/api/payments/*`
- [ ] Build and refine frontend flows

### Phase 4: Documentation & Finalization

- [ ] Verify `docker compose up --build` works end-to-end
- [ ] Update [`README.md`](README.md) with final project details
- [ ] Update each service `readme.md`

---

## Submission Checklist

> Use this checklist before submitting your assignment.

- [ ] `README.md` updated with team info and service descriptions
- [ ] All services start with `docker compose up --build`
- [ ] Every service has a working `GET /health` endpoint
- [ ] [`docs/analysis-and-design.md`](docs/analysis-and-design.md) completed
- [ ] [`docs/architecture.md`](docs/architecture.md) completed
- [ ] OpenAPI specs in `docs/api-specs/` match implementation
- [ ] Each service has its own `readme.md`
- [ ] Code is clean, organized, and follows chosen language conventions

---

## AI-Assisted Development (Vibe Coding)

This repo is pre-configured for AI-powered development:

| Tool           | Config File                       |
| -------------- | --------------------------------- |
| GitHub Copilot | `.github/copilot-instructions.md` |
| Cursor         | `.cursorrules`                    |
| Claude Code    | `CLAUDE.md`                       |

All config files point to [`.ai/AGENTS.md`](.ai/AGENTS.md) as the single source of truth.
Prompt templates: [`.ai/prompts/`](.ai/prompts/).

> Full guide: [`.ai/vibe-coding-guide.md`](.ai/vibe-coding-guide.md)

---

## Git Workflow

```
main
 └── feature/user-service
 └── feature/product-service
 └── feature/order-service
 └── feature/payment-service
 └── feature/notification-service
 └── feature/gateway-routing
 └── feature/frontend-ui
```

1. Create a branch: `git checkout -b feature/<description>`
2. Commit often with meaningful messages
3. Push and open a Pull Request to `main`
4. Review as a team, then merge

---

## Development Guidelines

- **Health checks**: Every service MUST expose `GET /health` → `{"status": "ok"}`
- **Environment**: Use `.env` for configuration, never hardcode secrets
- **Networking**: Services communicate via Docker Compose DNS (use service names, not `localhost`)
- **API specs**: Keep OpenAPI specs in sync with implementation
- **Git**: Use branches, meaningful commit messages, commit often

---

## Template Author

This starter template was created by **Hung Dang**.

- Email: hungdn@ptit.edu.vn
- GitHub: [hungdn1701](https://github.com/hungdn1701)

Good luck!
