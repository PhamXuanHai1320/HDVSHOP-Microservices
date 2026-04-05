# HDVSHOP Microservices

[![Stars](https://img.shields.io/github/stars/hungdn1701/microservices-assignment-starter?style=social)](https://github.com/hungdn1701/microservices-assignment-starter/stargazers)
[![Forks](https://img.shields.io/github/forks/hungdn1701/microservices-assignment-starter?style=social)](https://github.com/hungdn1701/microservices-assignment-starter/network/members)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> Microservices system for an online badminton store, including user, product, order, payment, and notification domains with API gateway routing and a frontend client.

> **New to this repo?** See [`GETTING_STARTED.md`](GETTING_STARTED.md) for setup instructions and workflow guide.

---

## Team Members

| Name             | Student ID | Role      | Contribution                    |
| ---------------- | ---------- | --------- | ------------------------------- |
| Nguyễn Văn Huy   | B22DCCN392 | Developer | User service, Gateway, frontend |
| Nguyễn Tuấn Hưng | B22DCCN416 | Developer | Order service, Payment service, Notification service, frontend |
| Phạm Xuân Hải    | B22DCCN272 | Developer | Product service, frontend       |

---

## Business Process

This project automates the core flow of an online sports shop:

- Users register/login and manage profile and shipping addresses
- Customers browse product catalog and product details
- Customers manage carts, checkout, and view orders
- Customers create and complete payment flows (including VNPay)
- System stores and processes payment-related notification logs
- Frontend sends requests through a single API Gateway
- Gateway routes traffic to user, product, order, and payment services
- Each backend service owns its own PostgreSQL database

---

## Architecture

```mermaid
graph LR
    U[User] --> FE[Frontend :3000]
    FE --> GW[API Gateway :8080]
    GW --> US[User Service :5001]
    GW --> PS[Product Service :5002]
    GW --> OS[Order Service :5003]
    GW --> PMS[Payment Service :5004]
    PMS --> NS[Notification Service :5005]
    US --> UDB[(User Database)]
    PS --> PDB[(Product Database)]
    OS --> ODB[(Order Database)]
    PMS --> PMDB[(Payment Database)]
    NS --> NDB[(Notification Database)]
```

| Component           | Responsibility                                          | Tech Stack                                | Port |
| ------------------- | ------------------------------------------------------- | ----------------------------------------- | ---- |
| **Frontend**        | UI for auth, product browsing, cart, checkout, and order/payment tracking | React + Vite + CSS            | 3000 |
| **Gateway**         | Single entry point, routing, auth checks, rate limiting | Node.js + Express + http-proxy-middleware | 8080 |
| **User Service**    | Authentication, profile, shipping addresses             | Node.js + Express + PostgreSQL            | 5001 |
| **Product Service** | Product catalog and inventory endpoints                 | Node.js + Express + PostgreSQL            | 5002 |
| **Order Service**   | Cart operations and order lifecycle                     | Node.js + Express + PostgreSQL            | 5003 |
| **Payment Service** | Payment processing and VNPay integration                | Node.js + Express + PostgreSQL            | 5004 |
| **Notification Service** | Email log and payment-success notification handling | Node.js + Express + PostgreSQL        | 5005 |

> Full documentation: [`docs/architecture.md`](docs/architecture.md) · [`docs/analysis-and-design.md`](docs/analysis-and-design.md)

---

## Getting Started

```bash
# Clone and initialize
git clone <your-repo-url>
cd <your-project-folder>
cp .env.example .env

# Build and run
docker compose up --build
```

### Verify

```bash
curl http://localhost:8080/health   # Gateway
curl http://localhost:5001/health   # User Service
curl http://localhost:5002/health   # Product Service
curl http://localhost:5003/health   # Order Service
curl http://localhost:5004/health   # Payment Service
curl http://localhost:5005/health   # Notification Service
```

---

## API Documentation

- [Gateway — OpenAPI Spec](docs/api-specs/gateway.yaml)
- [User Service — OpenAPI Spec](docs/api-specs/user-service.yaml)
- [Product Service — OpenAPI Spec](docs/api-specs/product-service.yaml)
- [Order Service — OpenAPI Spec](docs/api-specs/order-service.yaml)
- [Payment Service — OpenAPI Spec](docs/api-specs/payment-service.yaml)
- [Notification Service — OpenAPI Spec](docs/api-specs/notification-service.yaml)

---

## License

This project uses the [MIT License](LICENSE).

> Template by [Hung Dang](https://github.com/hungdn1701) · [Template guide](GETTING_STARTED.md)
