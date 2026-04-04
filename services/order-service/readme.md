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
- `POST /api/orders/checkout` → create order from current user's cart
- `GET /api/orders` → list current user's orders
- `GET /api/orders/:id` → get order by ID
- `POST /api/orders/:id/cancel` → cancel pending order

### Cart Endpoints
- `GET /api/carts/:userId` → get user's cart with items
- `POST /api/carts/items` → add item to cart
- `PATCH /api/carts/:itemId` → update cart item quantity (set/delta/action)
- `PATCH /api/carts/:itemId/increase` → increase item quantity by 1
- `PATCH /api/carts/:itemId/decrease` → decrease item quantity by 1
- `DELETE /api/carts/:itemId` → remove cart item
- `DELETE /api/carts/:userId/clear` → clear entire cart

### Internal Endpoints
- `PATCH /api/internal/orders/:id/payment-status` → update payment status from payment-service
- `GET /api/internal/orders/:id` → fetch order data for internal services

### Authentication Notes
- Order-service does not verify JWT directly.
- User identity is provided by API Gateway via headers: `x-user-id`, `x-user-role`, `x-user-email`.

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

### Checkout

```bash
curl -X POST http://localhost:5003/api/orders/checkout \
  -H "x-user-id: 1" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "shipping_address_id": 1,
    "payment_method": "QR"
  }'
```

### Add Item to Cart

```bash
curl -X POST http://localhost:5003/api/carts/items \
  -H "x-user-id: 1" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "product_id": 1,
    "quantity": 2
  }'
```

### Update Cart Item Quantity

```bash
curl -X PATCH http://localhost:5003/api/carts/5 \
  -H "x-user-id: 1" \
  -H "Content-Type: application/json" \
  -d '{"action": "increase"}'
```

### Cancel Order

```bash
curl -X POST http://localhost:5003/api/orders/1/cancel \
  -H "x-user-id: 1"
```

### Legacy Payload Reference (for init/debug only)

```json
{
    "user_id": 1,
    "final_amount": 250.00,
    "payment_method_id": 1,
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
}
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

