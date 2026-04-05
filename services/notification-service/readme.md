# Notification Service

## Overview

This service is responsible for notification and email log domain features.

- Business domain: email log creation/tracking, delivery status updates, and payment-success email handling.
- Owned data: email logs in PostgreSQL.
- Exposed operations: health check, notification CRUD-like endpoints, pending metrics, and payment-success event handling.

## Tech Stack

| Component     | Choice                           |
| ------------- | -------------------------------- |
| Language      | Node.js 20                       |
| Framework     | Express 4                        |
| Database      | PostgreSQL                       |
| Key Libraries | pg, axios, zod, nodemailer       |
| Testing       | Jest, Supertest                  |

## Getting Started

### Prerequisites

- Docker Desktop
- Git
- Node.js 20 (only required for standalone local run)

### Quick Start

```bash
# From project root
docker compose up --build notification-service
```

Verify the service is running:

```bash
curl http://localhost:5005/health
```

Expected response:

```json
{ "status": "ok" }
```

### Local Development

```bash
# Run standalone (without Docker)
cd services/notification-service
npm install
npm run dev
```

### Run Tests

```bash
cd services/notification-service
npm test
```

## API Endpoints

| Method | Endpoint                                   | Description                                    |
| ------ | ------------------------------------------ | ---------------------------------------------- |
| GET    | /health                                    | Health check                                   |
| POST   | /api/notifications                         | Create email log                               |
| GET    | /api/notifications                         | List email logs with pagination                |
| GET    | /api/notifications/emails                  | List email logs (legacy endpoint)              |
| GET    | /api/notifications/count/pending           | Get pending email count                        |
| POST   | /api/notifications/actions/mark-all-sent   | Mark all pending emails as sent                |
| GET    | /api/notifications/email/{email}           | List email logs by recipient email             |
| POST   | /api/notifications/events/payment-success  | Handle payment-success event                   |
| GET    | /api/notifications/{id}                    | Get email log by id                            |
| PATCH  | /api/notifications/{id}                    | Update email log status                        |
| DELETE | /api/notifications/{id}                    | Delete email log                               |

Full API specification: [docs/api-specs/notification-service.yaml](../../docs/api-specs/notification-service.yaml)

## Authentication Context

This service can receive requests from:

- Internal service-to-service calls (for example payment-success events).
- Internal payment success event producers.

Internal event handling uses a shared secret for service-to-service protection.

## Environment Variables

| Variable                | Description                                | Default                           |
| ----------------------- | ------------------------------------------ | --------------------------------- |
| PORT                    | Service port                               | 5005                              |
| NOTIFICATION_DB_HOST    | Database hostname                          | notification-db                   |
| NOTIFICATION_DB_PORT    | Database port                              | 5432                              |
| NOTIFICATION_DB_NAME    | Database name                              | notificationdb                    |
| NOTIFICATION_DB_USER    | Database username                          | admin                             |
| NOTIFICATION_DB_PASSWORD | Database password                         | changeme                          |
| ORDER_SERVICE_URL       | Order service base URL                     | http://order-service:5003         |
| PAYMENT_SERVICE_URL     | Payment service base URL                   | http://payment-service:5004       |
| USER_SERVICE_URL        | User service base URL                      | http://user-service:5001          |
| EMAIL_USER              | SMTP sender email                          | -                                 |
| EMAIL_PASSWORD          | SMTP sender password or app password       | -                                 |
| INTERNAL_EVENT_SECRET   | Secret for internal event endpoints        | order_internal_secret_dev         |

## Docker

```bash
# From the repository root
docker compose up --build notification-service
```

The service listens on port `5005` and is reachable by other services via `http://notification-service:5005` on the Compose network.

## Gateway Access

This service is currently used mainly for internal service-to-service flows.

No public gateway route to notification endpoints is configured in the current gateway implementation.

## Database

The service uses PostgreSQL. Schema and seed setup are initialized from [init.sql](init.sql).

To initialize the database manually:

```bash
psql -U admin -d notificationdb -f services/notification-service/init.sql
```

## OpenAPI

Specification file:

- [docs/api-specs/notification-service.yaml](../../docs/api-specs/notification-service.yaml)