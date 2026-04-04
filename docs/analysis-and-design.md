# Microservices System - Analysis and Design

## 1. Problem Statement

- Domain: E-commerce account and delivery profile management.
- Core problem: Provide centralized authentication and personal shipping address management behind a gateway.
- Actors:
  - Guest user (register, login)
  - Authenticated user (view profile, manage addresses)
  - Admin user (view user list)
- Scope in this implementation:
  - API Gateway
  - User Service
  - PostgreSQL schema for users and shipping addresses

## 2. Service-Oriented Analysis

### 2.1 Business Process Decomposition

| Step | Activity         | Actor              | Description                     |
| ---- | ---------------- | ------------------ | ------------------------------- |
| 1    | Register account | Guest              | Submit name, email, password    |
| 2    | Login            | Guest              | Get JWT token                   |
| 3    | Access profile   | Authenticated user | Get own user profile            |
| 4    | Manage addresses | Authenticated user | Add/list/get shipping addresses |
| 5    | View user list   | Admin              | Query users for administration  |

### 2.2 Entity Identification

| Entity             | Main Attributes                                      | Owner Service |
| ------------------ | ---------------------------------------------------- | ------------- |
| users              | id, name, email, password, role, created_at          | user-service  |
| shipping_addresses | id, user_id, name, phone, email, address, timestamps | user-service  |

### 2.3 Candidate Services

- gateway: Security and routing boundary for backend APIs.
- user-service: User authentication, profile retrieval, address operations.

## 3. Service-Oriented Design

### 3.1 Service Inventory

| Service      | Responsibility                                | Type    |
| ------------ | --------------------------------------------- | ------- |
| gateway      | JWT verification, request routing, throttling | Utility |
| user-service | User and address business logic               | Entity  |

### 3.2 Service Capabilities

| Capability            | Method | Endpoint                  |
| --------------------- | ------ | ------------------------- |
| Register              | POST   | /api/users/register       |
| Login                 | POST   | /api/users/login          |
| Get current user      | GET    | /api/users/me             |
| Get all users (admin) | GET    | /api/users/all            |
| Add address           | POST   | /api/users/addresses      |
| List addresses        | GET    | /api/users/addresses      |
| Get address by id     | GET    | /api/users/addresses/{id} |
| Health                | GET    | /health                   |

### 3.3 Interaction Pattern

```mermaid
sequenceDiagram
        participant C as Client
        participant GW as Gateway
        participant US as User Service
        participant DB as PostgreSQL

        C->>GW: POST /api/users/login
        GW->>US: Forward request
        US->>DB: Validate credentials
        DB-->>US: User row
        US-->>GW: JWT + user payload
        GW-->>C: Login response

        C->>GW: GET /api/users/me (Bearer token)
        GW->>GW: Verify JWT and add x-user-* headers
        GW->>US: Forward request
        US->>DB: Query profile
        DB-->>US: Profile
        US-->>GW: Profile
        GW-->>C: Profile
```

### 3.4 Data Ownership Boundary

- user-service owns all write/read access to `users` and `shipping_addresses`.
- gateway does not persist domain data.

## 4. API Specifications

- [docs/api-specs/gateway.yaml](api-specs/gateway.yaml)
- [docs/api-specs/user-service.yaml](api-specs/user-service.yaml)

## 5. Data Model

`users`

- id (SERIAL, PK)
- name (VARCHAR)
- email (VARCHAR, UNIQUE)
- password (VARCHAR, hashed)
- role (VARCHAR, default `user`)
- created_at (TIMESTAMP)

`shipping_addresses`

- id (SERIAL, PK)
- user_id (FK -> users.id, ON DELETE CASCADE)
- name, phone, email, address
- created_at, updated_at

## 6. Non-Functional Requirements

| Requirement   | Current Design                                           |
| ------------- | -------------------------------------------------------- |
| Security      | JWT verification in gateway, role checks for admin route |
| Reliability   | Health endpoints, centralized error handling             |
| Performance   | Rate limiting at gateway (200 requests per 15 minutes)   |
| Deployability | Docker Compose with single command startup               |
