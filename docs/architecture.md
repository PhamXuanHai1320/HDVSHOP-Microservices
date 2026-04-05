# System Architecture

> This document is completed **after** [Analysis and Design](analysis-and-design.md).
> Based on the Service Candidates and Non-Functional Requirements identified there, select appropriate architecture patterns and design the deployment architecture.

**References:**

1. _Service-Oriented Architecture: Analysis and Design for Services and Microservices_ — Thomas Erl (2nd Edition)
2. _Microservices Patterns: With Examples in Java_ — Chris Richardson
3. _Bài tập — Phát triển phần mềm hướng dịch vụ_ — Hung Dang (available in Vietnamese)

---

## 1. Pattern Selection

Select patterns based on business/technical justifications from your analysis.

| Pattern                      | Selected? | Business/Technical Justification                                                                  |
| ---------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| API Gateway                  | ✅ Yes    | Single entry point for frontend; centralizes JWT verification, rate limiting, and request routing |
| Database per Service         | ✅ Yes    | Each service owns its data; allows independent scaling and schema evolution                       |
| Shared Database              | ❌ No     | Violates microservice autonomy principle                                                          |
| Saga                         | ❌ No     | Current scope does not require cross-service distributed transactions                             |
| Event-driven / Message Queue | ✅ Partial| Internal event-style HTTP endpoints are used between services; broker is not introduced yet       |
| CQRS                         | ❌ No     | Not needed for current read/write patterns                                                        |
| Circuit Breaker              | ❌ No     | Not implemented in current version; could be added for resilience                                 |
| Service Registry / Discovery | ✅ Yes    | Docker Compose DNS provides automatic service discovery by service names                          |

> Reference: _Microservices Patterns_ — Chris Richardson, chapters on decomposition, data management, and communication patterns.

---

## 2. System Components

| Component                | Responsibility                                        | Tech Stack                                | Port (Host→Container) |
| ------------------------ | ----------------------------------------------------- | ----------------------------------------- | --------------------- |
| **Frontend**             | Client UI                                              | React + Vite + CSS                        | 3000                  |
| **Gateway**              | Routing, JWT verification, rate limiting               | Node.js + Express + http-proxy-middleware | 8080                  |
| **User Service**         | User auth, profile, shipping addresses                 | Node.js + Express + PostgreSQL            | 5001                  |
| **Product Service**      | Product catalog and inventory operations               | Node.js + Express + PostgreSQL            | 5002                  |
| **Order Service**        | Cart and order lifecycle management                    | Node.js + Express + PostgreSQL            | 5003                  |
| **Payment Service**      | Payment processing, VNPay integration, payment events  | Node.js + Express + PostgreSQL            | 5004                  |
| **Notification Service** | Email log management and payment-success notifications | Node.js + Express + PostgreSQL            | 5005                  |
| **User Database**        | User and address data persistence                      | PostgreSQL 16                             | 5433→5432             |
| **Product Database**     | Product and inventory data persistence                 | PostgreSQL 16                             | 5434→5432             |
| **Order Database**       | Cart and order data persistence                        | PostgreSQL 16                             | 5435→5432             |
| **Payment Database**     | Payment and webhook event persistence                  | PostgreSQL 16                             | 5436→5432             |
| **Notification Database**| Email log persistence                                  | PostgreSQL 16                             | 5437→5432             |

**Port Mapping Explanation:**

- Service ports (3000, 8080, 5001, 5002, 5003, 5004, 5005) are direct container ports
- Database ports: **5433/5434/5435/5436/5437** (host) map to **5432** (container) for each service database
- Within Docker Compose network, services connect using DNS names (e.g., `user-db:5432`)

---

## 3. Communication

### Inter-service Communication Matrix

| From → To                | User Service             | Product Service          | Order Service            | Payment Service          | Notification Service     | Gateway                  |
| ------------------------ | ------------------------ | ------------------------ | ------------------------ | ------------------------ | ------------------------ | ------------------------ |
| **Frontend**             | —                        | —                        | —                        | —                        | —                        | ✅ HTTP (3000→8080)      |
| **Gateway**              | ✅ HTTP (8080→5001)      | ✅ HTTP (8080→5002)      | ✅ HTTP (8080→5003)      | ✅ HTTP (8080→5004)      | —                        | —                        |
| **Order Service**        | ✅ HTTP (address checks) | ✅ HTTP (product checks) | —                        | ✅ HTTP (payment sync)   | —                        | —                        |
| **Payment Service**      | —                        | —                        | ✅ HTTP (internal update)| —                        | ✅ HTTP (event notify)   | —                        |
| **Notification Service** | ✅ HTTP (user context)   | —                        | ✅ HTTP (order context)  | ✅ HTTP (payment context)| —                        | —                        |

**Notes:**

- Services communicate via **Docker Compose DNS names** (e.g., `http://user-service:5001`, `postgresql://user-db:5432`)
- Each service has its own PostgreSQL database running on container port 5432
- Host port mappings (5433→5432, 5434→5432, 5435→5432, 5436→5432, 5437→5432) are for host access only
- Gateway injects authentication context headers: `x-user-id`, `x-user-role`, `x-user-email`
- Notification Service is internal-only in this version and is not exposed as public `/api/notifications` routes through Gateway
- All services implement `GET /health` endpoint

---

## 4. Architecture Diagram

```mermaid
graph LR
    U[User] --> FE[Frontend<br/>3000]
    FE --> GW[API Gateway<br/>8080]
    GW --> US[User Service<br/>5001]
    GW --> PS[Product Service<br/>5002]
  GW --> OS[Order Service<br/>5003]
  GW --> PMS[Payment Service<br/>5004]
  PMS --> NS[Notification Service<br/>5005]
  US --> UDB[(User DB<br/>Container 5432<br/>Host 5433)]
  PS --> PDB[(Product DB<br/>Container 5432<br/>Host 5434)]
  OS --> ODB[(Order DB<br/>Container 5432<br/>Host 5435)]
  PMS --> PMDB[(Payment DB<br/>Container 5432<br/>Host 5436)]
  NS --> NDB[(Notification DB<br/>Container 5432<br/>Host 5437)]
```

---

## 5. Deployment

- All services containerized with Docker
- Orchestrated via Docker Compose
- Single command: `docker compose up --build`
- Database initialization scripts mounted from:
  - `services/user-service/init.sql`
  - `services/product-service/init.sql`
  - `services/order-service/init.sql`
  - `services/payment-service/init.sql`
  - `services/notification-service/init.sql`
- Environment configuration via `.env` file
- Health checks available at `GET /health` for each service
