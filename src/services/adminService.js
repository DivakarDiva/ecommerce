/**
 * ShopSphere - Admin Service
 */

import api from './api';

export const adminService = {
  // Dashboard metrics
  async getDashboard() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // Products CRUD
  async getProducts(params = {}) {
    const response = await api.get('/admin/products', { params });
    return response.data;
  },

  async createProduct(productData) {
    const response = await api.post('/admin/products', productData);
    return response.data;
  },

  async updateProduct(id, productData) {
    const response = await api.put(`/admin/products/${id}`, productData);
    return response.data;
  },

  async deleteProduct(id) {
    const response = await api.delete(`/admin/products/${id}`);
    return response.data;
  },

  // Orders Management
  async getOrders(params = {}) {
    const response = await api.get('/admin/orders', { params });
    return response.data;
  },

  async updateOrderStatus(id, status) {
    const response = await api.put(`/admin/orders/${id}/status`, { status });
    return response.data;
  },

  // Users Management
  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  async updateUserStatus(id, status) {
    const response = await api.put(`/admin/users/${id}/status`, { status });
    return response.data;
  }
};
