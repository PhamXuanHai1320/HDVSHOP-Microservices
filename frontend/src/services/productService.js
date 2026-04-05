/**
 * productService.js - Service để lấy dữ liệu sản phẩm
 * 
 * Gọi qua API Gateway:
 * Frontend → API Gateway (8080) → Product Service (5002)
 */

import api from '../lib/api';

/**
 * Lấy danh sách tất cả sản phẩm từ Database
 * 
 * GET /api/products (qua API Gateway)
 * 
 * @param {AbortSignal} signal - opt, để hủy request khi cần
 * @returns {Promise<Array>} Mảng sản phẩm
 */
export const getAllProducts = async (signal) => {
  try {
    const response = await api.get('/api/products', { signal });
    
    // Xử lý response - API có thể trả về {data: []} hoặc direct array []
    const data = response.data.data || response.data;
    
    if (!Array.isArray(data)) {
      console.warn('⚠️ API response không phải mảng:', data);
      return [];
    }
    
    console.log(`✅ Lấy được ${data.length} sản phẩm`);
    return data;
  } catch (error) {
    // Bỏ qua lỗi abort (khi unmount)
    if (error.name === 'AbortError' || error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
      return [];
    }
    
    console.error('❌ Lỗi lấy sản phẩm:', error);
    throw new Error(
      error.response?.status === 404
        ? 'Không tìm thấy sản phẩm'
        : `Không thể tải sản phẩm: ${error.message}`
    );
  }
};

/**
 * Lấy sản phẩm theo ID từ Database
 * 
 * GET /api/products/:id
 * 
 * @param {number} id - Product ID
 * @param {AbortSignal} signal - opt, để hủy request khi cần
 */
export const getProductById = async (id, signal) => {
  try {
    const response = await api.get(`/api/products/${id}`, { signal });
    const data = response.data.data || response.data;
    return data;
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
      return null;
    }
    
    console.error(`❌ Lỗi lấy sản phẩm ${id}:`, error);
    throw new Error(
      error.response?.status === 404
        ? 'Sản phẩm không tồn tại'
        : `Không thể tải sản phẩm: ${error.message}`
    );
  }
};

export default {
  getAllProducts,
  getProductById,
};
