# User Service

## Overview

`user-service` manages user records and exposes a REST API for user CRUD operations.

## Tech Stack

- Node.js 20
- Express 4
- PostgreSQL (via `pg`)
- Zod validation
- Jest + Supertest tests

## Endpoints

- `GET /health` -> service health check
- `GET /users` -> list users
- `GET /users/:id` -> get one user
- `POST /users` -> create user
- `PUT /users/:id` -> update user
- `DELETE /users/:id` -> delete user

## Authentication Context

This service reads the following headers and attaches them to `req.user` in middleware:

- `x-user-id`
- `x-user-role`

The middleware does not enforce authorization by itself; it only standardizes request context.

## Environment Variables

The service uses variables from `.env`:

- `PORT` (defaults to `5001`)
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

## Local Development

```bash
cd services/user-service
npm install
npm run dev
```

## Run Tests

```bash
cd services/user-service
npm test
```

## Docker

```bash
# from repository root
docker compose up --build user-service
```

Inside Docker, the service listens on port `5001`.

## Gateway Access

Expose this service via gateway route:

- external: `/api/users/*`
- internal target: `http://user-service:5001/*`

## OpenAPI

Specification file:

- `docs/api-specs/user-service.yaml`
