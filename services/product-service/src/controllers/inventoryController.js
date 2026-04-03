const inventoryService = require('../services/inventoryService');

class InventoryController {
  /**
   * POST /api/products/inventory/hold
   * Giữ stock khi order tạo
   */
  async holdProductsForOrder(req, res) {
    try {
      // Kiểm tra internal secret
      const internalSecret = req.headers['x-internal-secret'];
      const expectedSecret = process.env.ORDER_INTERNAL_SECRET || 'order_internal_secret_dev';

      if (!internalSecret || internalSecret !== expectedSecret) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized internal request',
        });
      }

      const { order_id, items } = req.body || {};

      const result = await inventoryService.holdProduct(order_id, items);
      const statusCode = result.duplicate ? 200 : 201;

      return res.status(statusCode).json(result);
    } catch (error) {
      console.error('Error holding products:', error);
      return res.status(409).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * POST /api/products/inventory/lock
   * Confirm lock stock khi payment thành công
   */
  async lockProductsForOrder(req, res) {
    try {
      // Kiểm tra internal secret
      const internalSecret = req.headers['x-internal-secret'];
      const expectedSecret = process.env.ORDER_INTERNAL_SECRET || 'order_internal_secret_dev';

      if (!internalSecret || internalSecret !== expectedSecret) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized internal request',
        });
      }

      const { order_id, items } = req.body || {};

      const result = await inventoryService.lockProduct(order_id, items);
      const statusCode = result.duplicate ? 200 : 201;

      return res.status(statusCode).json(result);
    } catch (error) {
      console.error('Error locking products:', error);
      return res.status(409).json({
        success: false,
        error: error.message,
      });
    }
  }

  /**
   * POST /api/products/inventory/release
   * Trả lại stock khi order bị cancel hoặc payment fail
   */
  async releaseProductsForOrder(req, res) {
    try {
      // Kiểm tra internal secret
      const internalSecret = req.headers['x-internal-secret'];
      const expectedSecret = process.env.ORDER_INTERNAL_SECRET || 'order_internal_secret_dev';

      if (!internalSecret || internalSecret !== expectedSecret) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized internal request',
        });
      }

      const { order_id, items } = req.body || {};

      const result = await inventoryService.releaseProduct(order_id, items);
      const statusCode = result.duplicate || result.skipped ? 200 : 201;

      return res.status(statusCode).json(result);
    } catch (error) {
      console.error('Error releasing products:', error);
      return res.status(409).json({
        success: false,
        error: error.message,
      });
    }
  }
}

module.exports = new InventoryController();

module.exports = new InventoryController();

module.exports = new InventoryController();
