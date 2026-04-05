# Product Service

## Overview

`product-service` manages product catalog with brands and categories using REST API. It provides CRUD operations for products with database relationships to brands and categories tables.

## Tech Stack

- Node.js 20
- Express 4
- PostgreSQL (via `pg`)
- Zod validation
- Jest + Supertest tests

## Endpoints

### Health

- `GET /health` -> service health check

### Products

- `GET /products` -> list all products
- `GET /products/:id` -> get one product
- `POST /products` -> create product
- `PUT /products/:id` -> update product
- `DELETE /products/:id` -> delete product

## Database Schema

### Products Table

- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR 255, NOT NULL)
- `description` (TEXT)
- `import_price` (DECIMAL 10,2, NOT NULL)
- `export_price` (DECIMAL 10,2, NOT NULL)
- `quantity` (INTEGER, DEFAULT 0)
- `color` (VARCHAR 100)
- `category_id` (FK to categories)
- `brand_id` (FK to brands)
- `image_url` (VARCHAR 255)
- `series` (VARCHAR 255)
- `weight` (VARCHAR 255)
- `created_at`, `updated_at` (TIMESTAMP)

### Brands Table (Reference only)

- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR 255, NOT NULL)
- `description` (TEXT)
- `created_at` (TIMESTAMP)

### Categories Table (Reference only)

- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR 255, NOT NULL)
- `description` (TEXT)
- `created_at` (TIMESTAMP)

**Note:** Brands and Categories are pre-defined in the database. Products reference them using `brand_id` and `category_id` foreign keys. To manage brands and categories, use a separate admin service or database client.

## Authentication Context

This service reads the following headers and attaches them to `req.user` in middleware:

- `x-product-id`
- `x-product-role`

The middleware does not enforce authorization by itself; it only standardizes request context.

## Environment Variables

Inside Docker, this service receives DB connection settings from `docker-compose.yml` via `PRODUCT_DB_*` variables in `.env`.

The service runtime variables are:

- `PORT` (defaults to `5002`)
- `PRODUCT_DB_HOST`
- `PRODUCT_DB_PORT`
- `PRODUCT_DB_NAME`
- `PRODUCT_DB_USER`
- `PRODUCT_DB_PASSWORD`

Current compose mapping:

- `PRODUCT_DB_HOST=${PRODUCT_DB_HOST:-product-db}`
- `PRODUCT_DB_PORT=5432`
- `PRODUCT_DB_NAME=${PRODUCT_DB_NAME:-productdb}`
- `PRODUCT_DB_USER=${PRODUCT_DB_USER:-admin}`
- `PRODUCT_DB_PASSWORD=${PRODUCT_DB_PASSWORD:-changeme}`

## Local Development

```bash
cd services/product-service
npm install
npm run dev
```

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
- internal target: `http://product-service:5002/products/*`
- external: `/api/inventory/*`
- internal target: `http://product-service:5002/inventory/*` (as currently configured in gateway)

## OpenAPI

Specification file:

- `docs/api-specs/product-service.yaml`

## Example Requests

### Create a Product

```bash
curl -X POST http://localhost:5002/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MacBook Pro",
    "description": "Laptop",
    "import_price": 700,
    "export_price": 999.99,
    "quantity": 50,
    "color": "Space Gray",
    "category_id": 1,
    "brand_id": 1,
    "series": "2024",
    "weight": "1.5kg"
  }'
```

### Get Product with Relations

```bash
curl http://localhost:5002/products/1
```

Response includes `category_name` and `brand_name` from joins:

```json
{
  "id": 1,
  "name": "MacBook Pro",
  "category_id": 1,
  "category_name": "Electronics",
  "brand_id": 1,
  "brand_name": "Apple",
  "import_price": 700,
  "export_price": 999.99,
  "quantity": 50,
  "color": "Space Gray",
  "series": "2024",
  "weight": "1.5kg"
}
```

### List All Products

```bash
curl http://localhost:5002/products
```

### Update a Product

```bash
curl -X PUT http://localhost:5002/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 45,
    "export_price": 1099.99
  }'
```

### Delete a Product

```bash
curl -X DELETE http://localhost:5002/products/1
```
