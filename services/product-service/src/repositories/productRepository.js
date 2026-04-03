const pool = require('../utils/db');

class ProductRepository {
  async create(data) {
    const {
      name,
      description,
      import_price,
      export_price,
      quantity,
      color,
      category_id,
      brand_id,
      image_url,
      series,
      weight,
    } = data;
    const query = `
      INSERT INTO products (
        name, description, import_price, export_price, quantity, 
        color, category_id, brand_id, image_url, series, weight, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
      RETURNING *
    `;
    const values = [
      name,
      description,
      import_price,
      export_price,
      quantity,
      color,
      category_id,
      brand_id,
      image_url,
      series,
      weight,
    ];
    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async findAll() {
    const query = `
      SELECT p.*, c.name as category_name, b.name as brand_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN brands b ON p.brand_id = b.id
      ORDER BY p.created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  async findById(id) {
    const query = `
      SELECT p.*, c.name as category_name, b.name as brand_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN brands b ON p.brand_id = b.id
      WHERE p.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  async update(id, data) {
    const product = await this.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    const {
      name,
      description,
      import_price,
      export_price,
      quantity,
      color,
      category_id,
      brand_id,
      image_url,
      series,
      weight,
    } = data;

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(description);
    }
    if (import_price !== undefined) {
      updates.push(`import_price = $${paramIndex++}`);
      values.push(import_price);
    }
    if (export_price !== undefined) {
      updates.push(`export_price = $${paramIndex++}`);
      values.push(export_price);
    }
    if (quantity !== undefined) {
      updates.push(`quantity = $${paramIndex++}`);
      values.push(quantity);
    }
    if (color !== undefined) {
      updates.push(`color = $${paramIndex++}`);
      values.push(color);
    }
    if (category_id !== undefined) {
      updates.push(`category_id = $${paramIndex++}`);
      values.push(category_id);
    }
    if (brand_id !== undefined) {
      updates.push(`brand_id = $${paramIndex++}`);
      values.push(brand_id);
    }
    if (image_url !== undefined) {
      updates.push(`image_url = $${paramIndex++}`);
      values.push(image_url);
    }
    if (series !== undefined) {
      updates.push(`series = $${paramIndex++}`);
      values.push(series);
    }
    if (weight !== undefined) {
      updates.push(`weight = $${paramIndex++}`);
      values.push(weight);
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const query = `
      UPDATE products
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  async delete(id) {
    const product = await this.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    const query = 'DELETE FROM products WHERE id = $1';
    await pool.query(query, [id]);
    return product;
  }
}

module.exports = new ProductRepository();
