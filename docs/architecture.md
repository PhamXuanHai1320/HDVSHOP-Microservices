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
| Event-driven / Message Queue | ❌ No     | Not required for current synchronous REST-based flows                                             |
| CQRS                         | ❌ No     | Not needed for current read/write patterns                                                        |
| Circuit Breaker              | ❌ No     | Not implemented in current version; could be added for resilience                                 |
| Service Registry / Discovery | ✅ Yes    | Docker Compose DNS provides automatic service discovery by service names                          |

> Reference: _Microservices Patterns_ — Chris Richardson, chapters on decomposition, data management, and communication patterns.

---

## 2. System Components

| Component            | Responsibility                           | Tech Stack                                | Port (Host→Container) |
| -------------------- | ---------------------------------------- | ----------------------------------------- | --------------------- |
| **Frontend**         | Login/register/home/product browsing UI  | React + Vite + CSS                        | 3000                  |
| **Gateway**          | Routing, JWT verification, rate limiting | Node.js + Express + http-proxy-middleware | 8080                  |
| **User Service**     | User auth, profile, shipping addresses   | Node.js + Express + PostgreSQL            | 5001                  |
| **Product Service**  | Product catalog and inventory operations | Node.js + Express + PostgreSQL            | 5002                  |
| **User Database**    | User and address data persistence        | PostgreSQL 16                             | 5433→5432             |
| **Product Database** | Product and inventory data persistence   | PostgreSQL 16                             | 5434→5432             |

**Port Mapping Explanation:**

- Service ports (3000, 8080, 5001, 5002) are direct container ports
- Database write ports: **5433** (host) maps to **5432** (container) for User Database
- Database write ports: **5434** (host) maps to **5432** (container) for Product Database
- Within Docker Compose network, services connect using DNS names (e.g., `user-db:5432`)

---

## 3. Communication

### Inter-service Communication Matrix

| From → To           | User Service             | Product Service          | Gateway                  | User DB          | Product DB       |
| ------------------- | ------------------------ | ------------------------ | ------------------------ | ---------------- | ---------------- |
| **Frontend**        | —                        | —                        | ✅ HTTP (port 3000→8080) | —                | —                |
| **Gateway**         | ✅ HTTP (port 8080→5001) | ✅ HTTP (port 8080→5002) | —                        | —                | —                |
| **User Service**    | —                        | —                        | —                        | ✅ SQL (via DNS) | —                |
| **Product Service** | —                        | —                        | —                        | —                | ✅ SQL (via DNS) |

**Notes:**

- Services communicate via **Docker Compose DNS names** (e.g., `http://user-service:5001`, `postgresql://user-db:5432`)
- Each service has its own PostgreSQL database running on container port 5432
- Host port mappings (5433→5432, 5434→5432) are for direct database access from host machine only
- Gateway injects authentication context headers: `x-user-id`, `x-user-role`, `x-user-email`
- All services implement `GET /health` endpoint

---

## 4. Architecture Diagram

```mermaid
graph LR
    U[User] --> FE[Frontend<br/>3000]
    FE --> GW[API Gateway<br/>8080]
    GW --> US[User Service<br/>5001]
    GW --> PS[Product Service<br/>5002]
    US --> UDB[(User DB<br/>Container 5432<br/>Host 5433)]
    PS --> PDB[(Product DB<br/>Container 5432<br/>Host 5434)]
```

---

## 5. Deployment

- All services containerized with Docker
- Orchestrated via Docker Compose
- Single command: `docker compose up --build`
- Database initialization scripts mounted from:
  - `services/user-service/init.sql`
  - `services/product-service/init.sql`
- Environment configuration via `.env` file
- Health checks available at `GET /health` for each service
