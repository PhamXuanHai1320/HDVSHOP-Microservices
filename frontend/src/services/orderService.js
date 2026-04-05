/**
 * orderService.js - Service để quản lý đơn hàng
 * 
 * Gọi qua API Gateway:
 * Frontend → API Gateway (8080) → Order Service (5003)
 */

import api from '../lib/api';

/**
 * Lấy danh sách đơn hàng của user
 * GET /api/orders
 * 
 * @returns {Promise<Array>} Mảng các đơn hàng
 */
export const getOrders = async () => {
  try {
    const response = await api.get('/api/orders');
    return response.data?.data || response.data;
  } catch (error) {
    console.error('❌ Lỗi lấy đơn hàng:', error);
    throw new Error(`Không thể tải đơn hàng: ${error.message}`);
  }
};

/**
 * Lấy chi tiết một đơn hàng
 * GET /api/orders/{id}
 * 
 * @param {number} orderId - Order ID
 * @returns {Promise<Object>} Order object
 */
export const getOrderById = async (orderId) => {
  try {
    const response = await api.get(`/api/orders/${orderId}`);
    return response.data?.data || response.data;
  } catch (error) {
    console.error('❌ Lỗi lấy chi tiết đơn:', error);
    throw new Error(`Không thể tải đơn hàng: ${error.message}`);
  }
};

/**
 * Lấy thông tin địa chỉ giao hàng theo ID
 * GET /api/users/addresses/{id}
 *
 * @param {number} addressId - Shipping Address ID
 * @returns {Promise<Object|null>} Address object hoặc null
 */
export const getAddressById = async (addressId) => {
  if (!addressId) return null;

  try {
    const response = await api.get(`/api/users/addresses/${addressId}`);
    return response.data?.data || response.data || null;
  } catch (error) {
    // Không throw để UI vẫn hiển thị fallback "Địa chỉ #id" khi không tải được địa chỉ.
    console.warn('⚠️ Không thể lấy địa chỉ theo ID:', addressId, error?.message || error);
    return null;
  }
};

/**
 * Lấy toàn bộ địa chỉ của user hiện tại
 * GET /api/users/addresses
 *
 * @returns {Promise<Array>} Danh sách địa chỉ
 */
export const getMyAddresses = async () => {
  try {
    const response = await api.get('/api/users/addresses');
    const payload = response.data?.data || response.data;
    return Array.isArray(payload) ? payload : [];
  } catch (error) {
    console.warn('⚠️ Không thể lấy danh sách địa chỉ:', error?.message || error);
    return [];
  }
};

/**
 * Tạo đơn hàng (Checkout)
 * POST /api/orders/checkout
 * 
 * @param {Object} checkoutData - {
 *   shipping_address_id: number,
 *   payment_method: 'QR' | 'CASH'
 * }
 * @returns {Promise<Object>} { order, items, payment }
 */
export const checkout = async (checkoutData) => {
  try {
    const response = await api.post('/api/orders/checkout', checkoutData);
    return response.data?.data || response.data;
  } catch (error) {
    console.error('❌ Lỗi checkout:', error);
    throw new Error(error.response?.data?.error || `Không thể đặt hàng: ${error.message}`);
  }
};

/**
 * Hủy đơn hàng
 * POST /api/orders/{id}/cancel
 * 
 * @param {number} orderId - Order ID
 * @returns {Promise<Object>} Response
 */
export const cancelOrder = async (orderId) => {
  try {
    const response = await api.post(`/api/orders/${orderId}/cancel`);
    return response.data;
  } catch (error) {
    console.error('❌ Lỗi hủy đơn:', error);
    throw new Error(`Không thể hủy đơn hàng: ${error.message}`);
  }
};

/**
 * Tạo lại link thanh toán VNPay cho đơn PENDING
 * POST /api/payments/order/{orderId}/retry
 *
 * @param {number} orderId - Order ID
 * @returns {Promise<Object>} Payment object with payment_link
 */
export const retryPaymentByOrder = async (orderId) => {
  try {
    const response = await api.post(`/api/payments/order/${orderId}/retry`);
    return response.data?.data || response.data;
  } catch (error) {
    console.error('❌ Lỗi tạo lại link thanh toán:', error);
    throw new Error(error.response?.data?.error || `Không thể tạo link thanh toán: ${error.message}`);
  }
};

export default {
  getOrders,
  getOrderById,
  getAddressById,
  getMyAddresses,
  checkout,
  cancelOrder,
  retryPaymentByOrder
};
