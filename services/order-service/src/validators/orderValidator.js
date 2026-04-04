const { z } = require("zod");

const createOrderSchema = z.object({
    user_id: z.number().int().positive("User ID must be a positive integer"),
    final_amount: z.number().positive("Final amount must be greater than 0"),
    payment_method_id: z.number().int().positive("Payment method ID must be a positive integer"),
    shipping_address_id: z.number().int().positive("Shipping address ID must be a positive integer"),
    status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]).default("PENDING"),
    items: z.array(
        z.object({
            product_id: z.number().int().positive("Product ID must be positive"),
            quantity: z.number().int().positive("Quantity must be positive"),
            unit_price: z.number().positive("Unit price must be positive"),
            product_name: z.string().min(1, "Product name is required"),
            total_price: z.number().positive("Total price must be positive")
        })
    ).min(1, "At least one item is required")
});

const updateOrderSchema = z.object({
    status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
    final_amount: z.number().positive().optional()
});

const createCartItemSchema = z.object({
    product_id: z.number().int().positive("Product ID must be positive"),
    quantity: z.number().int().positive("Quantity must be positive"),
    unit_price: z.number().positive("Unit price must be positive")
});

const updateCartItemSchema = z.object({
    quantity: z.number().int().positive("Quantity must be positive")
});

module.exports = {
    createOrderSchema,
    updateOrderSchema,
    createCartItemSchema,
    updateCartItemSchema
};
