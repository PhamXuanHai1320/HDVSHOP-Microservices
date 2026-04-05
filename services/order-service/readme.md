# Order Service

## Overview

This service is responsible for order lifecycle and shopping cart domain features.

- Business domain: cart management, checkout, order tracking, order cancellation, and internal payment status updates.
- Owned data: carts, cart items, orders, and order items in PostgreSQL.
- Exposed operations: health check, cart CRUD-like operations, order checkout/list/detail/cancel, and internal order endpoints for cross-service communication.

## Tech Stack

| Component     | Choice                           |
| ------------- | -------------------------------- |
| Language      | Node.js 20                       |
| Framework     | Express 4                        |
| Database      | PostgreSQL                       |
| Key Libraries | pg, axios, zod                   |
| Testing       | Jest, Supertest                  |

## Getting Started

### Prerequisites

- Docker Desktop
- Git
- Node.js 20 (only required for standalone local run)

### Quick Start

```bash
# From project root
docker compose up --build order-service
```

Verify the service is running:

```bash
curl http://localhost:5003/health
```

Expected response:

```json
{ "status": "ok" }
```

### Local Development

```bash
# Run standalone (without Docker)
cd services/order-service
npm install
npm run dev
```

### Run Tests

```bash
cd services/order-service
npm test
```

## API Endpoints

| Method | Endpoint                               | Description                                    |
| ------ | -------------------------------------- | ---------------------------------------------- |
| GET    | /health                                | Health check                                   |
| POST   | /api/orders/checkout                   | Checkout current user cart and create order    |
| GET    | /api/orders                            | List current user orders                       |
| GET    | /api/orders/{id}                       | Get current user order by id                   |
| POST   | /api/orders/{id}/cancel                | Cancel a pending order                         |
| GET    | /api/carts/{userId}                    | Get cart by user id                            |
| POST   | /api/carts/items                       | Add item to cart                               |
| PATCH  | /api/carts/{itemId}                    | Update cart item quantity                      |
| PATCH  | /api/carts/{itemId}/increase           | Increase cart item quantity by 1               |
| PATCH  | /api/carts/{itemId}/decrease           | Decrease cart item quantity by 1               |
| DELETE | /api/carts/{itemId}                    | Remove an item from cart                       |
| DELETE | /api/carts/{userId}/clear              | Clear all cart items for user                  |
| PATCH  | /api/internal/orders/{id}/payment-status | Update order payment status (internal)       |
| GET    | /api/internal/orders/{id}              | Get order detail for internal services         |

Full API specification: [docs/api-specs/order-service.yaml](../../docs/api-specs/order-service.yaml)

## Authentication Context

This service reads gateway-forwarded headers and stores them in request context middleware:

- `x-user-id`
- `x-user-role`
- `x-user-email`

These headers are used to identify the current user. Authorization is enforced by route middleware.

## Environment Variables

| Variable                           | Description                                  | Default                     |
| ---------------------------------- | -------------------------------------------- | --------------------------- |
| PORT                               | Service port                                 | 5003                        |
| ORDER_DB_HOST                      | Database hostname                            | order-db                    |
| ORDER_DB_PORT                      | Database port                                | 5432                        |
| ORDER_DB_NAME                      | Database name                                | orderdb                     |
| ORDER_DB_USER                      | Database username                            | admin                       |
| ORDER_DB_PASSWORD                  | Database password                            | changeme                    |
| PRODUCT_SERVICE_URL                | Product service base URL                     | http://product-service:5002 |
| PAYMENT_SERVICE_URL                | Payment service base URL                     | http://payment-service:5004 |
| ORDER_AUTO_CANCEL_MINUTES          | Minutes before pending orders are auto-cancelled | 2                      |
| ORDER_AUTO_CANCEL_INTERVAL_SECONDS | Auto-cancel job interval in seconds          | 60                          |
| ORDER_INTERNAL_SECRET              | Secret for internal order endpoints          | order_internal_secret_dev   |

## Docker

```bash
# From the repository root
docker compose up --build order-service
```

The service listens on port `5003` and is reachable by other services via `http://order-service:5003` on the Compose network.

## Gateway Access

Expose this service through the gateway routes:

- External path: `/api/orders/*`
- Internal target: `http://order-service:5003/api/orders/*`
- External path: `/api/carts/*`
- Internal target: `http://order-service:5003/api/carts/*`

## Database

The service uses PostgreSQL. Schema and seed setup are initialized from [init.sql](init.sql).

To initialize the database manually:

```bash
psql -U admin -d orderdb -f services/order-service/init.sql
```

## OpenAPI

Specification file:

- [docs/api-specs/order-service.yaml](../../docs/api-specs/order-service.yaml)