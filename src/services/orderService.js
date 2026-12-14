/**
 * ShopSphere - Order Service (Cash on Delivery Only)
 */

import api from './api';

export const orderService = {
  // Place Cash on Delivery order
  async createOrder(orderData) {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  // Get current user's order history
  async getMyOrders(params = {}) {
    const response = await api.get('/orders/my-orders', { params });
    return response.data;
  },

  // Get order details & tracking
  async getOrderDetails(identifier) {
    const response = await api.get(`/orders/${identifier}`);
    return response.data;
  },

  // Cancel order (with stock restoration on backend)
  async cancelOrder(id) {
    const response = await api.post(`/orders/${id}/cancel`);
    return response.data;
  }
};
