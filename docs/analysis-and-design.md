# 📊 Microservices System — Analysis and Design

This document outlines the business logic analysis and service-oriented design for a specific business process (use case) in the microservices-based system.

**References:**

1. _Service-Oriented Architecture: Analysis and Design for Services and Microservices_ — Thomas Erl (2nd Edition)
2. _Microservices Patterns: With Examples in Java_ — Chris Richardson
3. _Bài tập — Phát triển phần mềm hướng dịch vụ_ — Hung DN (2024)

---

## 1. 🎯 Problem Statement

Describe the specific business process (use case) your system addresses:

- **Domain**: _(e.g., E-commerce, Healthcare, Education)_
- **Problem**: _(What pain point does this system solve?)_
- **Users/Actors**: _(Who interacts with the system?)_
- **Scope**: _(What is in and out of scope?)_

---

## 2. 🧩 Service-Oriented Analysis

Analyze the business process to identify key functionalities and potential microservices.

### 2.1 Business Process Decomposition

| Step | Activity               | Actor    | Description           |
| ---- | ---------------------- | -------- | --------------------- |
| 1    | _(e.g., Browse items)_ | Customer | _(describe the step)_ |
| 2    | ...                    | ...      | ...                   |

### 2.2 Entity Identification

| Entity         | Attributes            | Owned By  |
| -------------- | --------------------- | --------- |
| _(e.g., User)_ | id, name, email, role | Service A |
| ...            | ...                   | ...       |

### 2.3 Service Candidate Identification

Identify candidate services based on:

- **Business capability** decomposition
- **Domain-Driven Design** bounded contexts
- **Data ownership** boundaries

---

## 3. 🔄 Service-Oriented Design

### 3.1 Service Inventory

| Service   | Responsibility             | Type          |
| --------- | -------------------------- | ------------- |
| Service A | _(e.g., User management)_  | Entity / Task |
| Service B | _(e.g., Order processing)_ | Entity / Task |
| Gateway   | API routing & aggregation  | Utility       |

### 3.2 Service Capabilities (Interface Design)

**Service A:**
| Capability | Method | Endpoint | Input | Output |
|---------------------|--------|-----------------|--------------------|--------------------|
| List items | GET | `/items` | query params | Item[] |
| Create item | POST | `/items` | ItemCreate body | Item |

**Service B:**
| Capability | Method | Endpoint | Input | Output |
|---------------------|--------|-----------------|--------------------|--------------------|
| ... | ... | ... | ... | ... |

### 3.3 Service Interactions

Describe the collaboration patterns:

```mermaid
sequenceDiagram
    participant U as User
    participant GW as Gateway
    participant SA as Service A
    participant SB as Service B
    participant DB as Database

    U->>GW: POST /api/action
    GW->>SA: Forward request
    SA->>DB: Query/Update
    SA->>SB: Inter-service call (if needed)
    SB-->>SA: Response
    SA-->>GW: Result
    GW-->>U: Response
```

### 3.4 Data Ownership & Boundaries

| Data Entity | Owner Service | Access Pattern      |
| ----------- | ------------- | ------------------- |
| ...         | Service A     | CRUD via REST API   |
| ...         | Service B     | Read via events/API |

---

## 4. 📋 API Specifications

Complete API definitions are in:

- [`docs/api-specs/gateway.yaml`](api-specs/gateway.yaml)
- [`docs/api-specs/user-service.yaml`](api-specs/user-service.yaml)

---

## 5. 🗄️ Data Model

Describe the data model for each service:

### Service A — Data Model

```
┌─────────────────┐
│     Entity       │
├─────────────────┤
│ id: UUID         │
│ name: string     │
│ created_at: date │
└─────────────────┘
```

### Service B — Data Model

_(Add your data model here)_

---

## 6. ❗ Non-Functional Requirements

| Requirement  | Description                                 |
| ------------ | ------------------------------------------- |
| Performance  | _(e.g., < 200ms response time)_             |
| Scalability  | _(e.g., handle 1000 concurrent users)_      |
| Availability | _(e.g., 99.9% uptime)_                      |
| Security     | _(e.g., JWT auth, HTTPS, input validation)_ |

```

```
