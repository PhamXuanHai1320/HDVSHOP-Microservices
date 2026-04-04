# Payment Service

Payment microservice for processing and managing payment transactions.

## Features

- Payment creation and management
- Payment status tracking
- Transaction history
- Database persistence using PostgreSQL
- Input validation using Zod
- RESTful API endpoints
- Health check endpoint

## Setup

### Environment Variables

Create a `.env` file in the project root:

```env
# Database Configuration
DB_HOST=db
DB_PORT=5432
DB_NAME=mydb
DB_USER=admin
DB_PASSWORD=changeme

# Service Configuration
PORT=5004
NODE_ENV=development
```

### Installation

```bash
npm install
```

### Running the Service

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

### Running Tests

```bash
npm test
```

## Docker

Build the image:
```bash
docker build -t payment-service .
```

Run the container:
```bash
docker run -p 5004:5004 --env-file .env payment-service
```

## API Endpoints

### Health Check
- `GET /health` - Service health status

### Payments
- `GET /api/payments` - List current user's payments
- `GET /api/payments/:id` - Get payment details by ID (current user)
- `GET /api/payments/order/:orderId` - Get payments by order ID (current user)
- `POST /api/payments/order/:orderId/retry` - Retry VNPay payment for order
- `POST /api/payments/vnpay` - Generate VNPay payment URL
- `POST /api/payments/cash` - Create cash payment
- `POST /api/payments/:id/confirm` - Confirm payment as paid
- `POST /api/payments/:id/cancel` - Cancel payment

### Payment Gateway Callbacks
- `GET /api/payments/vnpay-return` - VNPay return URL callback
- `GET /api/payments/vnpay-ipn` - VNPay IPN callback

### Internal Events
- `POST /api/events/order-created` - Create payment from order-service event (internal secret)
- `POST /api/events/order-cancelled` - Cancel pending payments by order event (internal secret)

### Authentication Notes
- Payment-service does not verify JWT directly.
- User context is provided by API Gateway via headers: `x-user-id`, `x-user-role`, `x-user-email`.

## Database Schema

### Payments Table
- `id` - Primary key
- `order_id` - Reference to order
- `user_id` - Reference to user
- `method` - Payment method (e.g., bank_transfer, credit_card)
- `provider` - Payment provider (default: VIETQR)
- `total_amount` - Payment amount in VND
- `status` - Payment status (PENDING, PROCESSING, COMPLETED, FAILED, REFUNDED)
- `transaction_id` - External transaction identifier
- `qr_content` - QR code content for VIETQR
- `qr_image_url` - QR code image URL
- `bank_bin` - Bank BIN code
- `bank_account` - Bank account number
- `account_name` - Account holder name
- `customer_email` - Customer email address
- `expired_at` - Payment expiration timestamp
- `paid_at` - Payment completion timestamp
- `fail_reason` - Reason for payment failure
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Payment Webhook Events Table
- `id` - Primary key
- `payment_id` - Reference to payment (foreign key)
- `provider_event_id` - Provider's event identifier (unique)
- `provider` - Payment provider name
- `payload` - Webhook payload (JSONB)
- `signature` - Webhook signature for verification
- `status` - Webhook processing status (RECEIVED, PROCESSING, PROCESSED, FAILED)
- `processed_at` - Processing completion timestamp
- `created_at` - Creation timestamp

### Indexes
- `idx_payments_order_id` - Order ID lookup
- `idx_payments_user_id` - User ID lookup
- `idx_payments_status` - Status filtering
- `idx_payments_transaction_id` - Transaction ID lookup
- `idx_payment_webhook_events_payment_id` - Payment webhook lookup
- `idx_payment_webhook_events_provider` - Provider webhook lookup

## Architecture

```
src/
├── app.js                 # Express app setup
├── server.js              # Server entry point
├── config/
│   ├── env.js             # Environment variables
│   └── database.js        # Database connection
├── middleware/
│   ├── errorHandler.js    # Error handling
│   └── validate.js        # Request validation
├── routes/
│   ├── healthRoutes.js    # Health check routes
│   └── paymentRoutes.js   # Payment endpoints
├── controllers/
│   └── paymentController.js # Payment controller
├── services/
│   └── paymentService.js  # Payment business logic
└── validators/
    └── paymentValidator.js # Input validation schemas
```

## Notes

- Service runs on port 5004 inside the container
- Communicates with other services via Docker Compose DNS
- Uses PostgreSQL for data persistence
- Follows Express best practices and RESTful conventions
- Implements comprehensive error handling and input validation
