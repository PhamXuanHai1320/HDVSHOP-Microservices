# API Gateway

## Overview

The API Gateway is the single entry point for backend APIs and forwards requests to internal services.

## Implemented Features

- Reverse proxy using `http-proxy-middleware`
- JWT authentication via Bearer token
- Header forwarding to upstream services:
  - `x-user-id`
  - `x-user-role`
- Global rate limit: 200 requests per 15 minutes
- Request logging with `morgan` in non-production environments
- Centralized error responses for `401`, `404`, `500`, and upstream `ECONNREFUSED`

## Routes

- `GET /health` -> `{"status": "ok"}`
- `/api/users/*` -> proxied to `http://user-service:5001`

Gateway auth policy for `/api/users/*`:

- Public: `/login`, `/register`
- Protected: `/me`, `/addresses`, `/addresses/:id`
- Admin: `/all`

## Environment Variables

- `GATEWAY_PORT` (default `8080`)
- `JWT_SECRET` (required for token verification)
- `USER_SERVICE_URL` (default `http://user-service:5001`)

## Run in Docker

```bash
docker compose up --build gateway
```

Gateway listens on port `8080` inside container and maps to host via `GATEWAY_PORT`.
