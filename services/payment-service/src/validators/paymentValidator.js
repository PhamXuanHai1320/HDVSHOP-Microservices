const { z } = require("zod");

const createPaymentSchema = z.object({
    order_id: z.number().int().positive("Order ID must be a positive integer"),
    user_id: z.number().int().positive("User ID must be a positive integer"),
    method: z.string().min(1, "Payment method is required"),
    provider: z.string().default("VIETQR"),
    total_amount: z.number().positive("Total amount must be greater than 0"),
    bank_bin: z.string().optional(),
    bank_account: z.string().optional(),
    account_name: z.string().optional(),
    customer_email: z.string().email().optional(),
    expired_at: z.string().datetime().optional(),
});

const updatePaymentSchema = z.object({
    status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "FAILED", "REFUNDED"]),
    transaction_id: z.string().optional(),
    qr_image_url: z.string().optional(),
    qr_content: z.string().optional(),
    paid_at: z.string().datetime().optional(),
    fail_reason: z.string().optional(),
});

const webhookEventSchema = z.object({
    provider_event_id: z.string().min(1, "Provider event ID is required"),
    provider: z.string().min(1, "Provider is required"),
    payload: z.record(z.any()),
    signature: z.string().optional(),
});

module.exports = {
    createPaymentSchema,
    updatePaymentSchema,
    webhookEventSchema,
};
