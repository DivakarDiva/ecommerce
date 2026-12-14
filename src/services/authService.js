/**
 * ShopSphere - Auth Service
 */

import api from './api';

export const authService = {
  // Traditional Registration
  async register(data) {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  // Traditional Login
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Google OAuth 2.0 Login / Verify Token
  async googleLogin(payload) {
    const response = await api.post('/auth/google', payload);
    return response.data;
  },

  // Get Google Auth Consent Screen URL
  async getGoogleAuthUrl() {
    const response = await api.get('/auth/google/url');
    return response.data;
  },

  // Get current user profile
  async getMe() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Update profile
  async updateProfile(profileData) {
    const response = await api.put('/auth/profile', profileData);
    return response.data;
  },

  // Manage addresses
  async getAddresses() {
    const response = await api.get('/auth/addresses');
    return response.data;
  },

  async addAddress(addressData) {
    const response = await api.post('/auth/addresses', addressData);
    return response.data;
  },

  async updateAddress(id, addressData) {
    const response = await api.put(`/auth/addresses/${id}`, addressData);
    return response.data;
  },

  async deleteAddress(id) {
    const response = await api.delete(`/auth/addresses/${id}`);
    return response.data;
  }
};
