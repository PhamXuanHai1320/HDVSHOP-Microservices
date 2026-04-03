const { z } = require('zod');

const ProductCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().optional().default(''),
  import_price: z.number().positive('Import price must be positive'),
  export_price: z.number().positive('Export price must be positive'),
  quantity: z.number().int().nonnegative('Quantity must be non-negative').default(0),
  color: z.string().optional().default(''),
  category_id: z.number().int().optional(),
  brand_id: z.number().int().optional(),
  image_url: z.string().optional().default(''),
  series: z.string().optional().default(''),
  weight: z.string().optional().default(''),
});

const ProductUpdateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  import_price: z.number().positive().optional(),
  export_price: z.number().positive().optional(),
  quantity: z.number().int().nonnegative().optional(),
  color: z.string().optional(),
  category_id: z.number().int().optional(),
  brand_id: z.number().int().optional(),
  image_url: z.string().optional(),
  series: z.string().optional(),
  weight: z.string().optional(),
});

const validateProductCreate = (data) => {
  return ProductCreateSchema.parse(data);
};

const validateProductUpdate = (data) => {
  return ProductUpdateSchema.parse(data);
};

module.exports = {
  validateProductCreate,
  validateProductUpdate,
};
