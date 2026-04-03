const pool = require('../utils/db');

const HOLD_EVENT = 'HOLD';      // Giữ stock khi order tạo
const LOCK_EVENT = 'LOCK';      // Confirm order (locked thực sự)
const RELEASE_EVENT = 'RELEASE'; // Trả lại stock khi cancel


/**
 * Ghi nhận event inventory để tránh duplicate
 */
const recordInventoryEvent = async (client, orderId, eventType) => {
  const result = await client.query(
    `INSERT INTO inventory (order_id, event_type, created_at)
     VALUES ($1, $2, CURRENT_TIMESTAMP)
     ON CONFLICT (order_id, event_type) DO NOTHING
     RETURNING id`,
    [orderId, eventType]
  );

  return result.rowCount > 0;
};

/**
 * holdProduct - Giữ stock từ order (HOLD state)
 * Dùng khi order vừa tạo - giảm quantity
 */
const holdProduct = async (orderId, items) => {
  const client = await pool.connect();

  try {
    await initProductSchema();

    if (!Number.isInteger(orderId) || orderId <= 0 || !Array.isArray(items) || items.length === 0) {
      throw new Error('order_id and non-empty items are required');
    }

    await client.query('BEGIN');

    // Record HOLD event (idempotent)
    const shouldProcess = await recordInventoryEvent(client, orderId, HOLD_EVENT);
    if (!shouldProcess) {
      await client.query('COMMIT');
      return {
        success: true,
        message: 'Inventory already held (duplicate)',
        data: { order_id: orderId, held_items: 0, duplicate: true },
      };
    }

    // Giảm quantity cho mỗi product
    let heldCount = 0;
    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        throw new Error('Invalid product_id or quantity in items');
      }

      const updated = await client.query(
        `UPDATE products
         SET quantity = quantity - $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND quantity >= $1
         RETURNING id, name, quantity`,
        [quantity, productId]
      );

      if (updated.rows.length === 0) {
        throw new Error(`Insufficient stock or product not found: product_id=${productId}`);
      }

      heldCount++;
    }

    await client.query('COMMIT');

    return {
      success: true,
      message: 'Products held successfully',
      data: { order_id: orderId, held_items: heldCount },
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * lockProduct - Confirm lock stock (LOCK state)
 * Dùng khi payment thanh toán thành công - confirm giữ lại
 */
const lockProduct = async (orderId, items) => {
  const client = await pool.connect();

  try {
    await initProductSchema();

    if (!Number.isInteger(orderId) || orderId <= 0 || !Array.isArray(items) || items.length === 0) {
      throw new Error('order_id and non-empty items are required');
    }

    await client.query('BEGIN');

    // Kiểm tra HOLD đã được apply
    const holdApplied = await client.query(
      'SELECT id FROM inventory WHERE order_id = $1 AND event_type = $2 LIMIT 1',
      [orderId, HOLD_EVENT]
    );

    if (holdApplied.rowCount === 0) {
      await client.query('COMMIT');
      throw new Error('Cannot lock: products not held first');
    }

    // Record LOCK event (idempotent)
    const shouldProcess = await recordInventoryEvent(client, orderId, LOCK_EVENT);
    if (!shouldProcess) {
      await client.query('COMMIT');
      return {
        success: true,
        message: 'Inventory already locked (duplicate)',
        data: { order_id: orderId, locked_items: 0, duplicate: true },
      };
    }

    // Quantity đã giảm từ HOLD, chỉ cần mark as LOCKED trong event table
    await client.query('COMMIT');

    return {
      success: true,
      message: 'Products locked successfully',
      data: { order_id: orderId, locked_items: items.length },
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * releaseProduct - Trả lại stock khi order bị cancel
 * Dùng khi order hủy hoặc payment fail - tăng lại quantity
 */
const releaseProduct = async (orderId, items) => {
  const client = await pool.connect();

  try {
    await initProductSchema();

    if (!Number.isInteger(orderId) || orderId <= 0 || !Array.isArray(items) || items.length === 0) {
      throw new Error('order_id and non-empty items are required');
    }

    await client.query('BEGIN');

    // Kiểm tra HOLD đã được apply
    const holdApplied = await client.query(
      'SELECT id FROM inventory WHERE order_id = $1 AND event_type = $2 LIMIT 1',
      [orderId, HOLD_EVENT]
    );

    if (holdApplied.rowCount === 0) {
      await client.query('COMMIT');
      return {
        success: true,
        message: 'Inventory release skipped because nothing was held',
        data: { order_id: orderId, released_items: 0, skipped: true },
      };
    }

    // Record RELEASE event (idempotent)
    const shouldProcess = await recordInventoryEvent(client, orderId, RELEASE_EVENT);
    if (!shouldProcess) {
      await client.query('COMMIT');
      return {
        success: true,
        message: 'Inventory already released (duplicate)',
        data: { order_id: orderId, released_items: 0, duplicate: true },
      };
    }

    // Tăng lại quantity cho mỗi product
    let releasedCount = 0;
    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        throw new Error('Invalid product_id or quantity in items');
      }

      const updated = await client.query(
        `UPDATE products
         SET quantity = quantity + $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id, name, quantity`,
        [quantity, productId]
      );

      if (updated.rows.length === 0) {
        throw new Error(`Product not found for release: product_id=${productId}`);
      }

      releasedCount++;
    }

    await client.query('COMMIT');

    return {
      success: true,
      message: 'Products released successfully',
      data: { order_id: orderId, released_items: releasedCount },
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  initProductSchema,
  holdProduct,
  lockProduct,
  releaseProduct,
};
