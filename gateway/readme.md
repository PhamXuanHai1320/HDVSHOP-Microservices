# API Gateway

## Overview

The API Gateway serves as the single entry point for all client requests. It routes incoming requests to the appropriate backend microservice.

## Responsibilities

- **Request routing**: Forward requests to `user-service` and `product-service`
- **Load balancing**: Not implemented in current version (single upstream target per route)
- **Authentication**: Validate JWT for protected `/api/users/*` routes
- **Rate limiting**: Global limit `200` requests per `15` minutes
- **CORS handling**: Enabled for frontend cross-origin requests
- **Request/Response transformation**: Rewrite paths and forward auth context headers (`x-user-id`, `x-user-role`, `x-user-email`)

## Tech Stack

| Component | Choice                             |
| --------- | ---------------------------------- |
| Approach  | Express.js + http-proxy-middleware |

## Routing Table

| External Path      | Target Service  | Internal URL                              |
| ------------------ | --------------- | ----------------------------------------- |
| `/api/users/*`     | User Service    | `http://user-service:5001/api/users/*`    |
| `/api/products/*`  | Product Service | `http://product-service:5002/products/*`  |
| `/api/inventory/*` | Product Service | `http://product-service:5002/inventory/*` |

## Running

```bash
# From project root
docker compose up gateway --build
```

## Configuration

The gateway uses Docker Compose networking. Services are accessible by their
service names defined in `docker-compose.yml` (e.g., `user-service`, `product-service`).

Main environment variables:

- `GATEWAY_PORT` (default: `8080`)
- `JWT_SECRET`
- `USER_SERVICE_URL` (default: `http://user-service:5001`)
- `PRODUCT_SERVICE_URL` (default: `http://product-service:5002`)

## Notes

- Use service names (not `localhost`) for upstream URLs inside Docker
- The gateway exposes port `8080` to the host
- Health check endpoint: `GET /health` -> `{"status": "ok"}`
