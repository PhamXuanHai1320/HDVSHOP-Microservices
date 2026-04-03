const productRepository = require('../repositories/productRepository');
const {
  validateProductCreate,
  validateProductUpdate,
} = require('../validators/product');

class ProductService {
  async getAllProducts() {
    return productRepository.findAll();
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }
    return product;
  }

  async createProduct(data) {
    const validated = validateProductCreate(data);
    return productRepository.create(validated);
  }

  async updateProduct(id, data) {
    const validated = validateProductUpdate(data);
    return productRepository.update(id, validated);
  }

  async deleteProduct(id) {
    return productRepository.delete(id);
  }
}

module.exports = new ProductService();
