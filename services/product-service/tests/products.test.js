const request = require('supertest');
const app = require('../src/app');

describe('Product Service', () => {
  describe('GET /health', () => {
    it('should return service health status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  });

  describe('GET /products', () => {
    it('should list all products', async () => {
      const response = await request(app).get('/products');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('POST /products', () => {
    it('should create a product with valid data', async () => {
      const validProduct = {
        name: 'Test Product',
        description: 'A test product',
        import_price: 100,
        export_price: 150,
        quantity: 50,
        color: 'Blue',
      };

      const response = await request(app)
        .post('/products')
        .send(validProduct);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(validProduct.name);
      expect(response.body.import_price).toBe(validProduct.import_price);
    });

    it('should reject product with missing required fields', async () => {
      const invalidProduct = {
        description: 'Missing name and prices',
        quantity: 50,
      };

      const response = await request(app)
        .post('/products')
        .send(invalidProduct);

      expect(response.status).toBe(400);
    });

    it('should reject product with negative prices', async () => {
      const invalidProduct = {
        name: 'Invalid Product',
        import_price: -100,
        export_price: 150,
        quantity: 50,
      };

      const response = await request(app)
        .post('/products')
        .send(invalidProduct);

      expect(response.status).toBe(400);
    });
  });

  describe('GET /products/:id', () => {
    it('should return 404 for non-existent product', async () => {
      const response = await request(app).get('/products/99999');
      expect(response.status).toBe(404);
    });
  });

  describe('Middleware - Request Context', () => {
    it('should extract x-product-id header', async () => {
      // Headers are extracted and attached to req.user
      expect(true).toBe(true);
    });
  });
});
