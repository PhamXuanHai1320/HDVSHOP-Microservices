# Product Service

## Overview

This service is responsible for product catalog domain features.

- Business domain: product catalog management, inventory management, and product information.
- Owned data: products, brands, and categories in PostgreSQL.
- Exposed operations: health check, product CRUD operations, and inventory management (hold, lock, release) endpoints used by the order flow.

## Tech Stack

| Component     | Choice                                  |
| ------------- | --------------------------------------- |
| Language      | Node.js 20                              |
| Framework     | Express 4                               |
| Database      | PostgreSQL                              |
| Key Libraries | pg, Zod validation                      |
| Testing       | Jest, Supertest                         |

## Getting Started

### Prerequisites

- Docker Desktop
- Git
- Node.js 20 (only required for standalone local run)

### Quick Start

```bash
# From project root
docker compose up --build product-service
```

Verify the service is running:

```bash
curl http://localhost:5002/health
```

Expected response:

```json
{ "status": "ok" }
```

### Local Development

```bash
# Run standalone (without Docker)
cd services/product-service
npm install
npm run dev
```

### Run Tests

```bash
cd services/product-service
npm test
```

## API Endpoints

| Method | Endpoint                  | Description                      |
| ------ | ------------------------- | -------------------------------- |
| GET    | /health                   | Health check                     |
| GET    | /products                 | List all products                |
| POST   | /products                 | Create product                   |
| GET    | /products/{id}            | Get product by id                |
| PUT    | /products/{id}            | Update product                   |
| DELETE | /products/{id}            | Delete product                   |
| POST   | /inventory/hold           | Hold products for order          |
| POST   | /inventory/lock           | Lock products after payment      |
| POST   | /inventory/release        | Release locked products          |

Full API specification: [docs/api-specs/product-service.yaml](../../docs/api-specs/product-service.yaml)

## Authentication Context

This service reads gateway-forwarded headers and stores them in request context middleware:

- `x-product-id`
- `x-product-role`

These headers are used to identify the current user. Authorization is enforced separately by route middleware.

## Environment Variables

| Variable           | Description                 | Default    |
| ------------------ | --------------------------- | ---------- |
| PORT               | Service port                | 5002       |
| PRODUCT_DB_HOST    | Database hostname           | product-db |
| PRODUCT_DB_PORT    | Database port               | 5432       |
| PRODUCT_DB_NAME    | Database name               | productdb  |
| PRODUCT_DB_USER    | Database username           | admin      |
| PRODUCT_DB_PASSWORD| Database password           | changeme   |

## Docker

```bash
# From the repository root
docker compose up --build product-service
```

The service listens on port `5002` and is reachable by other services via `http://product-service:5002` on the Compose network.

## Gateway Access

Expose this service through the gateway route:

- External path: `/api/products/*`
- Internal target: `http://product-service:5002/*`

## Database

The service uses PostgreSQL. Schema and seed setup are initialized from [init.sql](init.sql).

To initialize the database manually:

```bash
psql -U admin -d productdb -f services/product-service/init.sql
```

## OpenAPI

Specification file:

- [docs/api-specs/product-service.yaml](../../docs/api-specs/product-service.yaml)

## Run Tests

```bash
cd services/product-service
npm test
```

## Database

The service uses PostgreSQL. Database schema is initialized via `init.sql`.

To initialize manually:

```bash
psql -U admin -d productdb -f services/product-service/init.sql
```

## Docker

```bash
# from repository root
docker compose up --build product-service
```

Inside Docker, the service listens on port `5002`.

## Gateway Access

Expose this service via gateway routes:

- external: `/api/products/*`
- internal target: `http://product-service:5002/*`

## OpenAPI

Specification file:

- `docs/api-specs/product-service.yaml`