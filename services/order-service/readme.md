# Order Service

## Overview

`order-service` handles order and shopping cart management, including order creation, order status tracking, and cart operations.

## Tech Stack

- Node.js 20
- Express 4
- PostgreSQL (via `pg`)
- Zod for input validation
- Jest + Supertest for testing

## Endpoints

### Health Check
- `GET /health` → service health check

### Order Endpoints
- `GET /api/orders` → list all orders (with pagination)
- `POST /api/orders` → create new order
- `GET /api/orders/:id` → get order by ID
- `PATCH /api/orders/:id` → update order status
- `DELETE /api/orders/:id` → delete order
- `GET /api/orders/user/:userId` → get all orders for a user

### Cart Endpoints
- `GET /api/carts/:userId` → get user's cart with items
- `GET /api/carts/:userId/summary` → get cart summary (totals)
- `POST /api/carts/:userId/items` → add item to cart
- `PATCH /api/carts/:userId/items/:itemId` → update cart item quantity
- `DELETE /api/carts/:userId/items/:itemId` → remove item from cart
- `DELETE /api/carts/:userId` → clear entire cart

## Environment Variables

Required environment variables in `.env`:

```
DB_HOST=db
DB_PORT=5432
DB_NAME=mydb
DB_USER=admin
DB_PASSWORD=changeme
PORT=5003
NODE_ENV=production
```

## Setup & Installation

### Local Development

```bash
# Install dependencies
npm install

# Run in development mode (with hot reload)
npm run dev

# Run tests
npm run test

# Run in production mode
npm start
```

### Docker

Build and run with Docker Compose:

```bash
docker compose up --build
```

The service will be available at `http://localhost:5003` and through the API Gateway at `http://localhost:8080/api/orders` and `http://localhost:8080/api/carts`.

## Database Schema

The service uses PostgreSQL with the following tables:

### carts
- `id` (INT, PRIMARY KEY)
- `user_id` (INT, NOT NULL)
- `created_at` (TIMESTAMP)

### cart_items
- `id` (INT, PRIMARY KEY)
- `cart_id` (INT, FOREIGN KEY → carts.id)
- `product_id` (INT, NOT NULL)
- `quantity` (INT, NOT NULL)
- `unit_price` (DECIMAL)
- `created_at` (TIMESTAMP)

### orders
- `id` (INT, PRIMARY KEY)
- `user_id` (INT, NOT NULL)
- `final_amount` (DECIMAL)
- `payment_method_id` (INT, NOT NULL)
- `status` (VARCHAR, DEFAULT 'PENDING')
- `shipping_address_id` (INT, NOT NULL)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### order_items
- `id` (INT, PRIMARY KEY)
- `order_id` (INT, FOREIGN KEY → orders.id)
- `product_id` (INT, NOT NULL)
- `quantity` (INT, NOT NULL)
- `unit_price` (DECIMAL)
- `product_name` (VARCHAR)
- `total_price` (DECIMAL)
- `created_at` (TIMESTAMP)

## API Examples

### Create Order

```bash
curl -X POST http://localhost:5003/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "final_amount": 250.00,
    "payment_method_id": 1,
    "shipping_address_id": 1,
    "status": "PENDING",
    "items": [
      {
        "product_id": 1,
        "quantity": 2,
        "unit_price": 100.00,
        "product_name": "Widget A",
        "total_price": 200.00
      },
      {
        "product_id": 2,
        "quantity": 1,
        "unit_price": 50.00,
        "product_name": "Widget B",
        "total_price": 50.00
      }
    ]
  }'
```

### Get User's Cart

```bash
curl http://localhost:5003/api/carts/1
```

### Add Item to Cart

```bash
curl -X POST http://localhost:5003/api/carts/1/items \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": 1,
    "quantity": 2,
    "unit_price": 100.00
  }'
```

### Update Cart Item Quantity

```bash
curl -X PATCH http://localhost:5003/api/carts/1/items/5 \
  -H "Content-Type: application/json" \
  -d '{"quantity": 3}'
```

### Get Cart Summary

```bash
curl http://localhost:5003/api/carts/1/summary
# Response: {"item_count": 3, "total_quantity": 5, "total_amount": 500.00}
```

### Update Order Status

```bash
curl -X PATCH http://localhost:5003/api/orders/1 \
  -H "Content-Type: application/json" \
  -d '{"status": "CONFIRMED"}'
```

### List Orders (with pagination)

```bash
curl "http://localhost:5003/api/orders?limit=10&offset=0"
```

## Architecture Notes

- **Microservice Pattern**: Service focuses on order and cart management
- **Input Validation**: All inputs validated with Zod before processing
- **Error Handling**: Comprehensive error handling for database and validation errors
- **Database Connections**: Connection pooling via pg Pool for better performance
- **Stateless**: Service is stateless and can be scaled horizontally

## Testing

Run the test suite:

```bash
npm test
```

Tests cover:
- Health check endpoint
- Input validation for order and cart operations
- Order status updates
- Error handling for non-existent resources
- Pagination support

## Inter-Service Communication

This service communicates with other services via the API Gateway:

- **With User Service**: Validate user_id, shipping addresses
- **With Product Service**: Validate product_id and pricing

The service names are resolved via Docker Compose DNS:
- `http://user-service:5001`
- `http://product-service:5002`

## Service Health

The `/health` endpoint is used by the API Gateway and Docker Compose to monitor service availability:

```bash
curl http://localhost:5003/health
# Response: {"status": "ok"}
```

