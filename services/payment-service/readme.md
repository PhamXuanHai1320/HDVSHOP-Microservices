# Payment Service

## Overview

This service is responsible for payment processing and payment gateway integration.

- Business domain: payment creation, payment confirmation/cancellation, VNPay payment flow, and payment callbacks.
- Owned data: payments and payment webhook events in PostgreSQL.
- Exposed operations: health check, user-facing payment endpoints, VNPay callback endpoints, and internal order event endpoints.

## Tech Stack

| Component     | Choice                                                      |
| ------------- | ----------------------------------------------------------- |
| Language      | Node.js 20                                                  |
| Framework     | Express 4                                                   |
| Database      | PostgreSQL                                                  |
| Key Libraries | pg, axios, zod, qs                                          |
| Testing       | Jest, Supertest                                             |

## Getting Started

### Prerequisites

- Docker Desktop
- Git
- Node.js 20 (only required for standalone local run)

### Quick Start

```bash
# From project root
docker compose up --build payment-service
```

Verify the service is running:

```bash
curl http://localhost:5004/health
```

Expected response:

```json
{ "status": "ok" }
```

### Local Development

```bash
# Run standalone (without Docker)
cd services/payment-service
npm install
npm run dev
```

### Run Tests

```bash
cd services/payment-service
npm test
```

## API Endpoints

| Method | Endpoint                           | Description                                      |
| ------ | ---------------------------------- | ------------------------------------------------ |
| GET    | /health                            | Health check                                     |
| GET    | /api/payments                      | List current user payments                       |
| GET    | /api/payments/{id}                 | Get payment by id                                |
| GET    | /api/payments/order/{orderId}      | List payments by order id                        |
| POST   | /api/payments/order/{orderId}/retry| Retry VNPay payment for an order                 |
| POST   | /api/payments/vnpay                | Generate VNPay payment URL                       |
| POST   | /api/payments/cash                 | Create cash payment                              |
| POST   | /api/payments/{id}/confirm         | Confirm payment                                  |
| POST   | /api/payments/{id}/cancel          | Cancel payment                                   |
| GET    | /api/payments/vnpay-return         | VNPay return callback                            |
| GET    | /api/payments/vnpay-ipn            | VNPay IPN callback                               |
| POST   | /api/events/order-created          | Handle order-created event (internal)            |
| POST   | /api/events/order-cancelled        | Handle order-cancelled event (internal)          |

Full API specification: [docs/api-specs/payment-service.yaml](../../docs/api-specs/payment-service.yaml)

## Authentication Context

This service reads gateway-forwarded headers and uses them as request identity context:

- `x-user-id`
- `x-user-role`
- `x-user-email`

It also protects internal event routes with a shared secret.

## Environment Variables

| Variable                 | Description                                 | Default                                                |
| ------------------------ | ------------------------------------------- | ------------------------------------------------------ |
| PORT                     | Service port                                | 5004                                                   |
| PAYMENT_DB_HOST          | Database hostname                           | payment-db                                             |
| PAYMENT_DB_PORT          | Database port                               | 5432                                                   |
| PAYMENT_DB_NAME          | Database name                               | paymentdb                                              |
| PAYMENT_DB_USER          | Database username                           | admin                                                  |
| PAYMENT_DB_PASSWORD      | Database password                           | changeme                                               |
| VNPAY_PAYMENT_URL        | VNPay payment endpoint                      | https://sandbox.vnpayment.vn/paymentv2/vpcpay.html    |
| VNPAY_RETURN_URL         | VNPay return callback URL                   | http://localhost:5004/api/payments/vnpay-return       |
| FRONTEND_RETURN_URL      | Frontend payment result URL                 | http://localhost:3000                                  |
| VNPAY_TMN_CODE           | VNPay terminal code                         | -                                                      |
| VNPAY_HASH_SECRET        | VNPay hash secret                           | -                                                      |
| VNPAY_VERSION            | VNPay API version                           | 2.1.0                                                  |
| VNPAY_COMMAND            | VNPay command                               | pay                                                    |
| VNPAY_CURR_CODE          | VNPay currency code                         | VND                                                    |
| VNPAY_LOCALE             | VNPay locale                                | vn                                                     |
| VNPAY_ORDER_TYPE         | VNPay order type                            | other                                                  |
| VNPAY_IP_ADDR_FALLBACK   | Fallback client IP for VNPay                | 127.0.0.1                                              |
| INTERNAL_EVENT_SECRET    | Secret for incoming internal events         | order_internal_secret_dev                              |
| ORDER_SERVICE_URL        | Order service base URL                      | http://order-service:5003                              |
| ORDER_INTERNAL_SECRET    | Secret for calling order internal endpoints | order_internal_secret_dev                              |
| NOTIFICATION_SERVICE_URL | Notification service base URL               | http://notification-service:3004                       |

## Docker

```bash
# From the repository root
docker compose up --build payment-service
```

The service listens on port `5004` and is reachable by other services via `http://payment-service:5004` on the Compose network.

## Gateway Access

Expose this service through the gateway route:

- External path: `/api/payments/*`
- Internal target: `http://payment-service:5004/api/payments/*`

Internal event endpoints are intended for service-to-service communication.

## Database

The service uses PostgreSQL. Schema and seed setup are initialized from [init.sql](init.sql).

To initialize the database manually:

```bash
psql -U admin -d paymentdb -f services/payment-service/init.sql
```

## OpenAPI

Specification file:

- [docs/api-specs/payment-service.yaml](../../docs/api-specs/payment-service.yaml)