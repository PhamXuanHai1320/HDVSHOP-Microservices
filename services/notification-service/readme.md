# Notification Service

A Node.js/Express microservice for managing email logs.

## Overview

The notification-service is responsible for:
- Creating and storing email logs
- Managing email delivery statuses (PENDING, SENT, FAILED)
- Retrieving email logs with pagination
- Tracking pending email counts
- Querying email logs by recipient email address

## Architecture

```
notification-service/
├── src/
│   ├── app.js                    # Express application setup
│   ├── server.js                 # Entry point
│   ├── config/
│   │   ├── env.js               # Environment variables
│   │   └── database.js          # PostgreSQL connection pool
│   ├── middleware/
│   │   └── errorHandler.js      # Error handling middleware
│   ├── routes/
│   │   ├── healthRoutes.js      # Health check endpoint
│   │   └── notificationRoutes.js # Email log CRUD routes
│   ├── controllers/
│   │   └── notificationController.js # Request handlers
│   ├── services/
│   │   └── notificationService.js   # Business logic
│   └── validators/
│       └── notificationValidator.js # Input validation
├── tests/
│   └── notificationService.test.js  # Unit tests
├── Dockerfile                   # Multi-stage Docker build
├── init.sql                     # Database schema
├── package.json                 # Dependencies
└── readme.md                    # This file
```

## Setup & Installation

### Requirements

- Node.js >= 20
- PostgreSQL (run via Docker Compose)
- npm or yarn

### Local Development

1. **Install dependencies:**
   ```bash
   cd services/notification-service
   npm install
   ```

2. **Set up environment variables** (copy from `.env.example` at project root):
   ```bash
   cp ../../.env.example .env
   # Update values as needed
   ```

3. **Start PostgreSQL** (from project root):
   ```bash
   docker compose up db -d
   ```

4. **Run migrations** (database schema is auto-initialized on container startup):
   The `init.sql` file is automatically executed when PostgreSQL starts.

5. **Start the service:**
   ```bash
   npm run dev
   ```

   Service will listen on `http://localhost:5005` (or port specified in `PORT` env var)

## Environment Variables

The service requires the following environment variables (see `.env.example`):

```env
# Service Port
PORT=5005

# Database Configuration
DB_HOST=localhost          # PostgreSQL host
DB_PORT=5432              # PostgreSQL port
DB_NAME=mydb              # Database name
DB_USER=admin             # Database user
DB_PASSWORD=changeme      # Database password

# Email Configuration (for sending payment success emails)
EMAIL_USER=your-email@gmail.com          # Gmail address
EMAIL_PASSWORD=your-app-password         # Gmail app-specific password
INTERNAL_EVENT_SECRET=order_internal_secret_dev  # Internal event secret
```

**Note:** Inside Docker Compose, use service names instead of `localhost`. For Gmail SMTP, use an app-specific password (not your regular password).

## API Endpoints

### Health Check
- **GET** `/health`
  - Returns: `{"status": "ok"}`

### Create Email Log
- **POST** `/api/notifications`
  - Creates a new email log entry
  - **Body:**
    ```json
    {
      "toEmail": "user@example.com",
      "subject": "Order Confirmation",
      "content": "Your order has been confirmed"
    }
    ```
  - **Response:** `201 Created` with email log object

### List Email Logs
- **GET** `/api/notifications?limit=50&offset=0`
  - Returns paginated list of all email logs
  - Query Parameters:
    - `limit`: Max results (default: 50, max: 100)
    - `offset`: Pagination offset (default: 0)

### Get Email Log by ID
- **GET** `/api/notifications/:id`
  - Returns specific email log by ID
  - **Response:** `200 OK` with email log object

### Get Email Logs by Recipient
- **GET** `/api/notifications/email/:email?limit=50&offset=0`
  - Returns email logs for a specific recipient
  - **Path Parameter:** `email` - recipient email address

### List Email Logs (Legacy endpoint)
- **GET** `/api/notifications/emails`
  - Returns all email logs (limited to last 100)
  - Direct query without pagination
- **GET** `/api/notifications/count/pending`
  - Returns count of emails with PENDING status
  - **Response:** `{"success": true, "data": {"pendingCount": 5}}`

### Update Email Log Status
- **PATCH** `/api/notifications/:id`
  - Updates email delivery status
  - **Body:**
    ```json
    {
      "status": "SENT",
      "sentAt": "2024-04-04T10:30:00Z"
    }
    ```
  - Valid statuses: `PENDING`, `SENT`, `FAILED`

### Delete Email Log
- **DELETE** `/api/notifications/:id`
  - Deletes an email log
  - **Response:** `204 No Content`

### Mark All as Sent
- **POST** `/api/notifications/actions/mark-all-sent`
  - Marks all PENDING emails as SENT
  - **Response:** `{"success": true, "data": {"updatedCount": 5}}`

### Handle Payment Success Event
- **POST** `/api/notifications/events/payment-success`
  - Process payment success events and send email notifications
  - **Body:**
    ```json
    {
      "user_id": 1,
      "order_id": 123,
      "payment_id": 456,
      "amount": 500000,
      "transaction_id": "txn_123456",
      "customer_email": "user@example.com"
    }
    ```
  - **Response:** `{"success": true, "message": "PAYMENT_SUCCESS event processed and email sent"}`
  - Creates email log with SENT status if email sent successfully, or FAILED if error occurs

For complete API specification, see [notification-service.yaml](../../docs/api-specs/notification-service.yaml)

## Database Schema

### email_logs Table
```sql
CREATE TABLE email_logs (
    id SERIAL PRIMARY KEY,
    to_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    content TEXT,
    status VARCHAR(50) DEFAULT 'PENDING',  -- 'PENDING', 'SENT', 'FAILED'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP
);

CREATE INDEX idx_email_logs_to_email ON email_logs(to_email);
```

**Columns:**
- `id`: Unique identifier for each email log
- `to_email`: Recipient email address
- `subject`: Email subject line
- `content`: Email body/content
- `status`: Delivery status (PENDING/SENT/FAILED)
- `created_at`: Timestamp when log was created
- `sent_at`: Timestamp when email was sent (NULL if not sent yet)

## Running Tests

### Unit Tests
```bash
npm test
```

Tests cover:
- Health check endpoint
- Email log creation with validation
- Invalid input rejection
- Email retrieval
- Status update operations
- Delete operations

## Docker Build & Deployment

### Build multi-stage Docker image:
```bash
docker build -t notification-service:latest .
```

### Run in Docker Compose (from project root):
```bash
docker compose up --build
```

The service will:
1. Use the multi-stage Dockerfile to minimize image size
2. Initialize database schema from `init.sql`
3. Listen on port 5005 (configurable via `NOTIFICATION_SERVICE_PORT` env var)
4. Be accessible at `http://notification-service:5005` within Docker network

## Integration with API Gateway

The service is accessible through the API Gateway at:
```
http://localhost:8080/api/notifications
```

## Logs

View service logs:
```bash
# From project root
docker compose logs notification-service -f
```

## Development Notes

- Input validation uses Zod schema library
- Error handling provides meaningful messages
- Database queries use parameterized statements (protection against SQL injection)
- All timestamps stored in UTC
- Supports horizontal scaling (stateless)

## Future Enhancements

- SMTP email delivery integration
- Email retry logic with backoff
- Template-based emails
- Batch email processing
- Email delivery analytics
- Webhook support for delivery notifications

## Common Issues

**Connection Refused:**
- Ensure PostgreSQL is running: `docker compose ps db`
- Check `DB_HOST` and `DB_PORT` in `.env`

**Database Errors:**
- Confirm `init.sql` was executed
- Check database credentials in `.env`
- Verify database exists: `docker compose exec db psql -U admin -d mydb -c "\dt"`

