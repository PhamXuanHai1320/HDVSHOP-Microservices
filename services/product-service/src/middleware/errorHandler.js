const { ZodError } = require('zod');

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation error',
      details: err.errors,
    });
  }

  if (err.message === 'Product not found') {
    return res.status(404).json({
      error: err.message,
    });
  }

  res.status(500).json({
    error: 'Internal server error',
  });
};

module.exports = errorHandler;
