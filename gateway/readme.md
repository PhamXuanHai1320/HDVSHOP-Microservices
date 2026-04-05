# API Gateway

## Overview

The API Gateway serves as the single entry point for all client requests. It routes incoming requests to the appropriate backend microservice.

## Responsibilities

- **Request routing**: Forward requests to user, product, order, and payment services
- **Load balancing**: Not implemented in current version (single upstream target per route)
- **Authentication**: Validate JWT for protected `/api/users/*`, `/api/orders/*`, `/api/carts/*`, and `/api/payments/*` routes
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
| `/api/orders/*`    | Order Service   | `http://order-service:5003/api/orders/*`  |
| `/api/carts/*`     | Order Service   | `http://order-service:5003/api/carts/*`   |
| `/api/payments/*`  | Payment Service | `http://payment-service:5004/api/payments/*` |

## Running

```bash
# From project root
docker compose up gateway --build
```

## Configuration

The gateway uses Docker Compose networking. Services are accessible by their
service names defined in `docker-compose.yml` (e.g., `user-service`, `product-service`, `order-service`, `payment-service`, `notification-service`).

Main environment variables:

- `GATEWAY_PORT` (default: `8080`)
- `JWT_SECRET`
- `USER_SERVICE_URL` (default: `http://user-service:5001`)
- `PRODUCT_SERVICE_URL` (default: `http://product-service:5002`)
- `ORDER_SERVICE_URL` (default: `http://order-service:5003`)
- `PAYMENT_SERVICE_URL` (default: `http://payment-service:5004`)
- `NOTIFICATION_SERVICE_URL` (default: `http://notification-service:5005`, reserved for notification proxy/integration)

## Notes

- Use service names (not `localhost`) for upstream URLs inside Docker
- The gateway exposes port `8080` to the host
- Health check endpoint: `GET /health` -> `{"status": "ok"}`
- Route `/api/payments/vnpay-return` and `/api/payments/vnpay-ipn` are public callbacks; other payment routes require authentication
