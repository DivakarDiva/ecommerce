/**
 * ShopSphere - Cart Service
 */

import api from './api';

export const cartService = {
  // Get active cart for authenticated user
  async getCart() {
    const response = await api.get('/cart');
    return response.data;
  },

  // Add item
  async addToCart(productId, quantity = 1) {
    const response = await api.post('/cart/items', { productId, quantity });
    return response.data;
  },

  // Update item quantity
  async updateQuantity(productId, quantity) {
    const response = await api.put(`/cart/items/${productId}`, { quantity });
    return response.data;
  },

  // Remove item
  async removeFromCart(productId) {
    const response = await api.delete(`/cart/items/${productId}`);
    return response.data;
  },

  // Clear entire cart
  async clearCart() {
    const response = await api.delete('/cart');
    return response.data;
  },

  // Synchronize local guest cart items upon login
  async syncCart(items) {
    const response = await api.post('/cart/sync', { items });
    return response.data;
  }
};
