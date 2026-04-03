const express = require('express');
const productController = require('../controllers/productController');
const inventoryController = require('../controllers/inventoryController');

const router = express.Router();

// Product CRUD endpoints
router.get('/', productController.getAll);
router.get('/:id', productController.getById);
router.post('/', productController.create);
router.put('/:id', productController.update);
router.delete('/:id', productController.delete);

// Inventory management endpoints (internal use only, requires x-internal-secret header)
router.post('/inventory/hold', inventoryController.holdProductsForOrder);
router.post('/inventory/lock', inventoryController.lockProductsForOrder);
router.post('/inventory/release', inventoryController.releaseProductsForOrder);

module.exports = router;
