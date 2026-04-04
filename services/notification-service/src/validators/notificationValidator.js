const { z } = require("zod");

const createEmailLogSchema = z.object({
    toEmail: z.string().email("Invalid email address"),
    subject: z.string().min(1, "Subject is required").max(255, "Subject must not exceed 255 characters"),
    content: z.string().min(1, "Content is required").max(5000, "Content must not exceed 5000 characters"),
});

const updateEmailLogSchema = z.object({
    status: z.enum(["PENDING", "SENT", "FAILED"], {
        errorMap: () => ({ message: "Status must be 'PENDING', 'SENT', or 'FAILED'" }),
    }).optional(),
    sentAt: z.string().datetime().optional(),
});

const validateCreateEmailLog = (data) => {
    try {
        return { valid: true, data: createEmailLogSchema.parse(data) };
    } catch (error) {
        return { valid: false, errors: error.errors.map(e => e.message).join(", ") };
    }
};

const validateUpdateEmailLog = (data) => {
    try {
        return { valid: true, data: updateEmailLogSchema.parse(data) };
    } catch (error) {
        return { valid: false, errors: error.errors.map(e => e.message).join(", ") };
    }
};

module.exports = {
    validateCreateEmailLog,
    validateUpdateEmailLog,
};
