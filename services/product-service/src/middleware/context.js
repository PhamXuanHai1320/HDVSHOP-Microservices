// Middleware to extract user context from headers
const contextMiddleware = (req, res, next) => {
  req.user = {
    id: req.headers['x-product-id'] || null,
    role: req.headers['x-product-role'] || null,
  };
  next();
};

module.exports = contextMiddleware;
