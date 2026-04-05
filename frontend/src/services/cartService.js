/**
 * cartService.js - Service để quản lý giỏ hàng
 * 
 * Gọi qua API Gateway:
 * Frontend → API Gateway (8080) → Order Service (5003)
 */

import api from '../lib/api';

/**
 * Lấy giỏ hàng của user hiện tại
 * GET /api/carts/{userId}
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Cart object
 */
export const getCart = async (userId) => {
  try {
    const response = await api.get(`/api/carts/${userId}`);
    return response.data?.data || response.data;
  } catch (error) {
    console.error('❌ Lỗi lấy giỏ hàng:', error);
    throw new Error(`Không thể tải giỏ hàng: ${error.message}`);
  }
};

/**
 * Thêm sản phẩm vào giỏ
 * POST /api/carts/items
 * 
 * @param {number} productId - Product ID
 * @param {number} quantity - Số lượng (user_id từ JWT token)
 * @returns {Promise<Object>} Cart item object
 */
export const addToCart = async (productId, quantity) => {
  try {
    const response = await api.post('/api/carts/items', {
      product_id: productId,
      quantity: quantity || 1
    });
    return response.data?.data || response.data;
  } catch (error) {
    console.error('❌ Lỗi thêm vào giỏ:', error);
    throw new Error(error.response?.data?.error || `Không thể thêm vào giỏ: ${error.message}`);
  }
};

/**
 * Cập nhật số lượng item trong giỏ (3 cách)
 * PATCH /api/carts/{itemId}
 * 
 * @param {number} itemId - Cart item ID
 * @param {Object} updateData - { quantity: 5 } hoặc { action: 'increase'/'decrease' } hoặc { delta: 1/-1 }
 * @returns {Promise<Object>} Updated cart item
 */
export const updateCartItem = async (itemId, updateData) => {
  try {
    const response = await api.patch(`/api/carts/${itemId}`, updateData);
    return response.data?.data || response.data;
  } catch (error) {
    console.error('❌ Lỗi cập nhật giỏ:', error);
    throw new Error(`Không thể cập nhật giỏ: ${error.message}`);
  }
};

/**
 * Xóa item khỏi giỏ (bằng cách set quantity = 0)
 * PATCH /api/carts/{itemId}
 * 
 * @param {number} itemId - Cart item ID
 * @returns {Promise<Object>} Response
 */
export const removeFromCart = async (itemId) => {
  try {
    const response = await api.patch(`/api/carts/${itemId}`, { quantity: 0 });
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi xóa khỏi giỏ:', error);
    throw new Error(`Không thể xóa khỏi giỏ: ${error.message}`);
  }
};

/**
 * Clear toàn bộ giỏ hàng
 * DELETE /api/carts/{userId}/clear
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Response
 */
export const clearCart = async (userId) => {
  try {
    const response = await api.delete(`/api/carts/${userId}/clear`);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi clear giỏ:', error);
    throw new Error(`Không thể xóa giỏ: ${error.message}`);
  }
};

export default {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};
