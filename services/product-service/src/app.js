const express = require('express');
const cors = require('cors');
const contextMiddleware = require('./middleware/context');
const errorHandler = require('./middleware/errorHandler');
const productController = require('./controllers/productController');
const productRoutes = require('./routes/products');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(contextMiddleware);

// Routes
app.get('/health', productController.health.bind(productController));
app.use('/products', productRoutes);

// Error handling
app.use(errorHandler);

module.exports = app;
