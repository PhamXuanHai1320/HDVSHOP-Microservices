# Analysis and Design — Business Process Automation Solution

> **Goal**: Analyze a specific business process and design a service-oriented automation solution (SOA/Microservices).
> Scope: 4-6 week assignment - focus on **one business process**, not an entire system.

**References:**

1. _Service-Oriented Architecture: Analysis and Design for Services and Microservices_ - Thomas Erl (2nd Edition)
2. _Microservices Patterns: With Examples in Java_ - Chris Richardson
3. _Bai tap - Phat trien phan mem huong dich vu_ - Hung Dang (available in Vietnamese)

---

## Part 1 — Analysis Preparation

### 1.1 Business Process Definition

Describe or diagram the high-level Business Process to be automated.

- **Domain**: E-commerce (badminton/sports shop)
- **Business Process**: User account/authentication, product browsing, cart/order lifecycle, payment processing, and notification logging
- **Actors**: Guest, Authenticated User, Admin
- **Scope**: Frontend -> Gateway -> User/Product/Order/Payment services, plus internal Notification service integration, each with separate databases

**Process Diagram:**

Reference diagram file in [docs/asset](asset):

- Suggested file: `docs/asset/business-process-flow.png`

### 1.2 Existing Automation Systems

List existing systems, databases, or legacy logic related to this process.

| System Name               | Type              | Current Role                           | Interaction Method   |
| ------------------------- | ----------------- | -------------------------------------- | -------------------- |
| Frontend (React)              | Web client        | User-facing UI and checkout flow                 | HTTP via API Gateway |
| API Gateway (Express)         | Integration layer | Routing, JWT check, rate limiting                | REST proxy           |
| User Service (Express)        | Microservice      | User auth, profile, addresses                    | REST + PostgreSQL    |
| Product Service (Express)     | Microservice      | Product catalog and inventory                    | REST + PostgreSQL    |
| Order Service (Express)       | Microservice      | Cart and order lifecycle                         | REST + PostgreSQL    |
| Payment Service (Express)     | Microservice      | Payment processing and VNPay integration         | REST + PostgreSQL    |
| Notification Service (Express)| Microservice      | Email log and payment-success notification flow  | REST + PostgreSQL    |

### 1.3 Non-Functional Requirements

Non-functional requirements serve as input for identifying Utility Service and Microservice Candidates in step 2.7.

| Requirement  | Description                                                                               |
| ------------ | ----------------------------------------------------------------------------------------- |
| Performance  | Gateway should handle burst traffic and protect services with rate limiting (`200/15min`) |
| Security     | JWT-based auth for protected routes; role-based access for admin endpoints                |
| Scalability  | Services are independently deployable and can be scaled per service in Docker/K8s         |
| Availability | Each service exposes `GET /health`; gateway returns standardized upstream errors          |

---

## Part 2 — REST/Microservices Modeling

### 2.1 Decompose Business Process & 2.2 Filter Unsuitable Actions

Decompose the process from 1.1 into granular actions. Mark actions unsuitable for service encapsulation.

| #   | Action                              | Actor              | Description                                              | Suitable? |
| --- | ----------------------------------- | ------------------ | -------------------------------------------------------- | --------- |
| 1   | Register account                    | Guest              | Submit name/email/password                               | ✅        |
| 2   | Login                               | Guest              | Validate credentials and issue JWT                       | ✅        |
| 3   | View own profile                    | Authenticated User | Read current user profile                                | ✅        |
| 4   | Add shipping address                | Authenticated User | Create delivery address                                  | ✅        |
| 5   | List shipping addresses             | Authenticated User | Read owned addresses                                     | ✅        |
| 6   | View one shipping address           | Authenticated User | Read address by id (owned only)                          | ✅        |
| 7   | Browse products                     | Authenticated User | Query product list/details                               | ✅        |
| 8   | Manage cart                         | Authenticated User | Add/update/remove cart items                             | ✅        |
| 9   | Checkout order                      | Authenticated User | Create order from cart with shipping/payment method      | ✅        |
| 10  | View/cancel own orders              | Authenticated User | Read order history/detail and cancel pending orders      | ✅        |
| 11  | Create/confirm payment              | Authenticated User | Create QR/CASH payment and confirm payment               | ✅        |
| 12  | Process payment callback            | Payment Provider   | VNPay return/IPN updates payment status                  | ✅        |
| 13  | Log/send payment success notification | Internal Service | Record email logs and send payment success email         | ✅        |
| 14  | View all users                      | Admin              | Read user list for administration                        | ✅        |
| 15  | Approve suspicious account manually | Admin              | Human decision workflow outside current app              | ❌        |

> Actions marked ❌: manual-only, require human judgment, or cannot be encapsulated as a service.

### 2.3 Entity Service Candidates

Identify business entities and group reusable (agnostic) actions into Entity Service Candidates.

| Entity          | Service Candidate   | Agnostic Actions                                             |
| --------------- | ------------------- | ------------------------------------------------------------ |
| User            | User Service        | register, login, get profile, list users                    |
| ShippingAddress | User Service        | add address, list addresses, get address by id              |
| Product         | Product Service     | list products, get product detail, CRUD product             |
| Inventory       | Product Service     | hold/lock/release stock                                     |
| Cart            | Order Service       | get cart, add/update/remove/clear cart items                |
| Order           | Order Service       | checkout, list orders, get order detail, cancel order       |
| Payment         | Payment Service     | create QR/CASH payment, retry, confirm, cancel, callbacks   |
| NotificationLog | Notification Service| create/list/update/delete email log, pending metrics         |

### 2.4 Task Service Candidate

Group process-specific (non-agnostic) actions into a Task Service Candidate.

| Non-agnostic Action                                                            | Task Service Candidate |
| ------------------------------------------------------------------------------ | ---------------------- |
| Authenticate and attach identity headers to downstream requests                | API Gateway            |
| Route `/api/users/*`, `/api/products/*`, `/api/inventory/*`, `/api/orders/*`, `/api/carts/*`, and `/api/payments/*` to proper services | API Gateway |
| Coordinate order-created/order-cancelled/payment-success internal events       | Order/Payment/Notification services |

### 2.5 Identify Resources

Map entities/processes to REST URI Resources.

| Entity / Process     | Resource URI                |
| -------------------- | --------------------------- |
| Service health       | `/health`                   |
| User register        | `/api/users/register`       |
| User login           | `/api/users/login`          |
| Current user profile | `/api/users/me`             |
| User list (admin)    | `/api/users/all`            |
| Shipping addresses   | `/api/users/addresses`      |
| One shipping address | `/api/users/addresses/{id}` |
| Products             | `/api/products`             |
| One product          | `/api/products/{id}`        |
| Inventory            | `/api/inventory`            |
| Cart                 | `/api/carts`                |
| Orders               | `/api/orders`               |
| Payments             | `/api/payments`             |
| Notifications        | `/api/notifications`        |

### 2.6 Associate Capabilities with Resources and Methods

| Service Candidate | Capability           | Resource                    | HTTP Method  |
| ----------------- | -------------------- | --------------------------- | ------------ |
| User Service      | Register             | `/api/users/register`       | POST         |
| User Service      | Login                | `/api/users/login`          | POST         |
| User Service      | Get profile          | `/api/users/me`             | GET          |
| User Service      | List users           | `/api/users/all`            | GET          |
| User Service      | Add address          | `/api/users/addresses`      | POST         |
| User Service      | List addresses       | `/api/users/addresses`      | GET          |
| User Service      | Get address by id    | `/api/users/addresses/{id}` | GET          |
| Product Service   | List products        | `/api/products`             | GET          |
| Product Service   | Get product by id    | `/api/products/{id}`        | GET          |
| Product Service   | Create product       | `/api/products`             | POST         |
| Product Service   | Update product       | `/api/products/{id}`        | PUT          |
| Product Service   | Delete product       | `/api/products/{id}`        | DELETE       |
| Product Service   | Inventory operations | `/api/inventory/*`          | GET/POST/PUT |
| Order Service     | Cart operations      | `/api/carts/*`              | GET/POST/PATCH/DELETE |
| Order Service     | Order operations     | `/api/orders/*`             | GET/POST/PATCH |
| Payment Service   | Payment operations   | `/api/payments/*`           | GET/POST |
| Notification Service | Email log operations | `/api/notifications/*`    | GET/POST/PATCH/DELETE |

### 2.7 Utility Service & Microservice Candidates

Based on Non-Functional Requirements (1.3) and Processing Requirements, identify cross-cutting utility logic or logic requiring high autonomy/performance.

| Candidate       | Type (Utility / Microservice) | Justification                                                        |
| --------------- | ----------------------------- | -------------------------------------------------------------------- |
| API Gateway     | Utility                       | Centralized routing, auth, rate limiting, and cross-cutting concerns |
| User Service    | Microservice                  | Owns user/auth/address data with independent lifecycle               |
| Product Service | Microservice                  | Owns product/inventory logic and data independently                  |
| Order Service   | Microservice                  | Owns cart/order logic and state transitions                          |
| Payment Service | Microservice                  | Owns payment lifecycle and external payment integration              |
| Notification Service | Microservice             | Owns notification logs and event-driven notification workflows       |

### 2.8 Service Composition Candidates

Interaction diagram showing how Service Candidates collaborate to fulfill the business process.

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant UserService
    participant ProductService
    participant OrderService
    participant PaymentService

    Client->>Gateway: POST /api/users/login
    Gateway->>UserService: Forward login request
    UserService-->>Gateway: JWT + user data
    Gateway-->>Client: Login response

    Client->>Gateway: GET /api/products
    Gateway->>ProductService: Forward product query
    ProductService-->>Gateway: Product list
    Gateway-->>Client: Product list response

    Client->>Gateway: POST /api/orders/checkout
    Gateway->>OrderService: Forward checkout request
    OrderService-->>Gateway: Created order
    Gateway-->>Client: Checkout response

    Client->>Gateway: POST /api/payments/vnpay
    Gateway->>PaymentService: Forward payment request
    PaymentService-->>Gateway: Payment URL
    Gateway-->>Client: Payment response
```

---

## Part 3 — Service-Oriented Design

### 3.1 Uniform Contract Design

Service Contract specification for each service. Full OpenAPI specs:

- [Gateway OpenAPI](api-specs/gateway.yaml)
- [User Service OpenAPI](api-specs/user-service.yaml)
- [Product Service OpenAPI](api-specs/product-service.yaml)
- [Order Service OpenAPI](api-specs/order-service.yaml)
- [Payment Service OpenAPI](api-specs/payment-service.yaml)
- [Notification Service OpenAPI](api-specs/notification-service.yaml)

**User Service:**

| Endpoint                    | Method | Media Type         | Response Codes             |
| --------------------------- | ------ | ------------------ | -------------------------- |
| `/api/users/register`       | POST   | `application/json` | `201`, `400`               |
| `/api/users/login`          | POST   | `application/json` | `200`, `401`               |
| `/api/users/me`             | GET    | `application/json` | `200`, `401`, `404`        |
| `/api/users/all`            | GET    | `application/json` | `200`, `401`, `403`        |
| `/api/users/addresses`      | POST   | `application/json` | `201`, `400`, `401`        |
| `/api/users/addresses`      | GET    | `application/json` | `200`, `401`               |
| `/api/users/addresses/{id}` | GET    | `application/json` | `200`, `400`, `401`, `404` |

**Product Service:**

| Endpoint         | Method | Media Type         | Response Codes      |
| ---------------- | ------ | ------------------ | ------------------- |
| `/products`      | GET    | `application/json` | `200`               |
| `/products/{id}` | GET    | `application/json` | `200`, `404`        |
| `/products`      | POST   | `application/json` | `201`, `400`        |
| `/products/{id}` | PUT    | `application/json` | `200`, `400`, `404` |
| `/products/{id}` | DELETE | `application/json` | `200`, `404`        |

**Order Service:**

| Endpoint                                | Method | Media Type         | Response Codes                    |
| --------------------------------------- | ------ | ------------------ | --------------------------------- |
| `/api/orders/checkout`                  | POST   | `application/json` | `201`, `400`, `401`, `403`, `409` |
| `/api/orders`                           | GET    | `application/json` | `200`, `401`                      |
| `/api/orders/{id}`                      | GET    | `application/json` | `200`, `400`, `401`, `403`, `404` |
| `/api/orders/{id}/cancel`               | POST   | `application/json` | `200`, `400`, `401`, `403`, `404`, `409` |
| `/api/carts/*`                          | GET/POST/PATCH/DELETE | `application/json` | `200`, `201`, `400`, `401`, `403`, `404` |
| `/api/internal/orders/{id}/payment-status` | PATCH | `application/json` | `200`, `400`, `401`, `404`, `409` |

**Payment Service:**

| Endpoint                                | Method | Media Type         | Response Codes                    |
| --------------------------------------- | ------ | ------------------ | --------------------------------- |
| `/api/payments`                         | GET    | `application/json` | `200`, `401`                      |
| `/api/payments/{id}`                    | GET    | `application/json` | `200`, `401`, `404`               |
| `/api/payments/vnpay`                   | POST   | `application/json` | `201`, `400`, `401`, `403`        |
| `/api/payments/cash`                    | POST   | `application/json` | `201`, `400`, `401`, `403`        |
| `/api/payments/vnpay-return`            | GET    | query params       | `302`                             |
| `/api/payments/vnpay-ipn`               | GET    | query params       | `200`, `400`, `401`, `404`, `500` |
| `/api/events/order-created`             | POST   | `application/json` | `201`, `400`, `401`               |
| `/api/events/order-cancelled`           | POST   | `application/json` | `200`, `400`, `401`               |

**Notification Service:**

| Endpoint                                | Method | Media Type         | Response Codes                    |
| --------------------------------------- | ------ | ------------------ | --------------------------------- |
| `/api/notifications`                    | GET/POST | `application/json` | `200`, `201`, `400`, `500`        |
| `/api/notifications/{id}`               | GET/PATCH/DELETE | `application/json` | `200`, `204`, `400`, `404`, `500` |
| `/api/notifications/events/payment-success` | POST | `application/json` | `201`, `400`, `500`               |

### 3.2 Service Logic Design

Internal processing flow for each service.

**User Service:**

```mermaid
flowchart TD
    A[Receive Request] --> B{Validate input/token}
    B -->|Valid| C[(User DB query or update)]
    B -->|Invalid| D[Return 4xx Error]
    C --> E[Return JSON response]
```

**Product Service:**

```mermaid
flowchart TD
    A[Receive Request] --> B{Validate payload}
    B -->|Valid| C[(Product DB query or update)]
    B -->|Invalid| D[Return 4xx Error]
    C --> E[Return JSON response]
```

**Order/Payment/Notification (Cross-service flow):**

```mermaid
flowchart TD
    A[Checkout request] --> B[Order Service creates order]
    B --> C[Payment Service creates payment]
    C --> D{Payment success?}
    D -->|Yes| E[Payment Service updates order status]
    E --> F[Notification Service logs/sends email]
    D -->|No| G[Order remains pending or cancelled]
```
