const { z } = require("zod");

const userBodySchema = z.object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email(),
    age: z.number().int().min(0).max(150)
});

const userUpdateBodySchema = userBodySchema.partial().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field must be provided"
);

const idParamSchema = z.object({
    id: z.string().regex(/^[0-9]+$/, "id must be a numeric string")
});

module.exports = {
    userBodySchema,
    userUpdateBodySchema,
    idParamSchema
};
