# User Service

## Overview

`user-service` handles user authentication, profile lookup, and shipping address management.

## Tech Stack

- Node.js 20
- Express 4
- PostgreSQL (via `pg`)
- bcryptjs + jsonwebtoken
- nodemailer (optional for email integration)
- Jest + Supertest tests

## Endpoints

- `GET /health` -> service health check
- `POST /api/users/register` -> register new account
- `POST /api/users/login` -> login and get JWT
- `GET /api/users/me` -> current user profile (requires gateway auth headers)
- `GET /api/users/all` -> users list (admin)
- `POST /api/users/addresses` -> create address
- `GET /api/users/addresses` -> list my addresses
- `GET /api/users/addresses/:id` -> get one address

## Authentication Context

This service reads the following headers and attaches them to `req.user` in middleware:

- `x-user-id`
- `x-user-role`
- `x-user-email`

The middleware does not enforce authorization by itself; it only standardizes request context.

## Environment Variables

The service uses variables from `.env`:

- `PORT` (defaults to `5001`; mapped from `USER_SERVICE_PORT` in compose)
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `FRONTEND_URL`
- `SMTP_*` or `EMAIL_USER`/`EMAIL_PASSWORD` (optional)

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
