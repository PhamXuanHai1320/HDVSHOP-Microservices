# System Architecture

## 1. Overview

This project implements a microservices backend for user account flows using:

- `gateway` as the single public API entry point.
- `user-service` for user authentication and shipping addresses.
- `db` (PostgreSQL) for user-service persistent storage.

Current focus of this repository is gateway + user-service behavior.

## 2. Architecture Style

- Microservices architecture
- API Gateway pattern
- Database-per-service (user-service owns its PostgreSQL schema)
- Synchronous REST communication over Docker Compose network

## 3. System Components

| Component    | Responsibility                           | Tech Stack             | Port |
| ------------ | ---------------------------------------- | ---------------------- | ---- |
| Frontend     | User interface (placeholder static app)  | Nginx static           | 3000 |
| Gateway      | Routing, JWT verification, rate limiting | Node.js + Express      | 8080 |
| User Service | User auth, profile, addresses            | Node.js + Express + pg | 5001 |
| Database     | User data persistence                    | PostgreSQL 16          | 5432 |

## 4. Communication Pattern

- Frontend -> Gateway (HTTP)
- Gateway -> User Service (HTTP)
- User Service -> PostgreSQL (SQL)
- Service discovery uses Docker Compose DNS names:
  - `http://user-service:5001`
  - `db:5432`

## 5. Data Flow

Typical authenticated flow:

1. Client logs in via `POST /api/users/login` on gateway.
2. Gateway forwards to user-service.
3. User-service validates credentials and returns JWT.
4. Client calls private endpoints with `Authorization: Bearer <token>`.
5. Gateway verifies token and injects `x-user-id`, `x-user-role`, `x-user-email` headers.
6. User-service authorizes request and accesses PostgreSQL.

## 6. Architecture Diagram

```mermaid
graph LR
        U[Client] --> FE[Frontend :3000]
        FE --> GW[API Gateway :8080]
        U --> GW
        GW --> US[User Service :5001]
        US --> DB[(PostgreSQL :5432)]
```

## 7. Deployment

- Containers are orchestrated with Docker Compose.
- Startup command: `docker compose up --build`.
- Database initialization script is mounted from `services/user-service/init.sql`.

## 8. Fault Handling Notes

- Gateway returns `502` for upstream connection errors (`ECONNREFUSED`).
- Gateway has global rate limiting (`200 requests / 15 minutes`).
- User-service uses centralized error responses.
