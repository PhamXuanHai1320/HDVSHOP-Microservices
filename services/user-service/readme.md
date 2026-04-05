# User Service

## Overview

This service is responsible for user identity and profile domain features.

- Business domain: authentication, user profile lookup, and shipping address management.
- Owned data: users and addresses in PostgreSQL.
- Exposed operations: health check, register/login, current-user profile, admin user listing, and address CRUD-read endpoints used by the gateway flow.

## Tech Stack

| Component     | Choice                                 |
| ------------- | -------------------------------------- |
| Language      | Node.js 20                             |
| Framework     | Express 4                              |
| Database      | PostgreSQL                             |
| Key Libraries | pg, bcryptjs, jsonwebtoken, nodemailer |
| Testing       | Jest, Supertest                        |

## Getting Started

### Prerequisites

- Docker Desktop
- Git
- Node.js 20 (only required for standalone local run)

### Quick Start

```bash
# From project root
docker compose up --build user-service
```

Verify the service is running:

```bash
curl http://localhost:5001/health
```

Expected response:

```json
{ "status": "ok" }
```

### Local Development

```bash
# Run standalone (without Docker)
cd services/user-service
npm install
npm run dev
```

### Run Tests

```bash
cd services/user-service
npm test
```

## API Endpoints

| Method | Endpoint                  | Description                 |
| ------ | ------------------------- | --------------------------- |
| GET    | /health                   | Health check                |
| POST   | /api/users/register       | Register a new account      |
| POST   | /api/users/login          | Login and receive JWT       |
| GET    | /api/users/me             | Get current user profile    |
| GET    | /api/users/all            | List users (admin)          |
| POST   | /api/users/addresses      | Add shipping address        |
| GET    | /api/users/addresses      | List current user addresses |
| GET    | /api/users/addresses/{id} | Get address by id           |

Full API specification: [docs/api-specs/user-service.yaml](../../docs/api-specs/user-service.yaml)

## Authentication Context

This service reads gateway-forwarded headers and stores them in request context middleware:

- `x-user-id`
- `x-user-role`
- `x-user-email`

These headers are used to identify the current user. Authorization is enforced separately by route middleware.

## Environment Variables

| Variable         | Description                    | Default  |
| ---------------- | ------------------------------ | -------- |
| PORT             | Service port                   | 5001     |
| USER_DB_HOST     | Database hostname              | user-db  |
| USER_DB_PORT     | Database port                  | 5432     |
| USER_DB_NAME     | Database name                  | userdb   |
| USER_DB_USER     | Database username              | admin    |
| USER_DB_PASSWORD | Database password              | changeme |
| JWT_SECRET       | Secret key used to sign JWT    | -        |
| JWT_EXPIRES_IN   | JWT expiration duration        | 1h       |
| SMTP_HOST        | SMTP host for email (optional) | -        |

## Docker

```bash
# From the repository root
docker compose up --build user-service
```

The service listens on port `5001` and is reachable by other services via `http://user-service:5001` on the Compose network.

## Gateway Access

Expose this service through the gateway route:

- External path: `/api/users/*`
- Internal target: `http://user-service:5001/api/users/*`

## Database

The service uses PostgreSQL. Schema and seed setup are initialized from [init.sql](init.sql).

To initialize the database manually:

```bash
psql -U admin -d userdb -f services/user-service/init.sql
```

## OpenAPI

Specification file:

- [docs/api-specs/user-service.yaml](../../docs/api-specs/user-service.yaml)
