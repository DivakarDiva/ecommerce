/**
 * ShopSphere - Product Service
 */

import api from './api';

export const productService = {
  // Query products with server-side filters, search, sort, and pagination
  async getProducts(params = {}) {
    const cleanParams = {};
    Object.keys(params).forEach((key) => {
      const val = params[key];
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        cleanParams[key] = val;
      }
    });

    const response = await api.get('/products', { params: cleanParams });
    return response.data;
  },

  // Get single product by ID or Slug
  async getProduct(identifier) {
    const response = await api.get(`/products/${identifier}`);
    return response.data;
  },

  // Get curated collections (featured, trending, bestSellers, newArrivals)
  async getCuratedCollections() {
    const response = await api.get('/products/collections/curated');
    return response.data;
  },

  // Get related products
  async getRelatedProducts(id) {
    const response = await api.get(`/products/${id}/related`);
    return response.data;
  },

  // Get all active categories with product count
  async getCategories() {
    const response = await api.get('/products/meta/categories');
    return response.data;
  },

  // Get all active brands with product count
  async getBrands() {
    const response = await api.get('/products/meta/brands');
    return response.data;
  },

  // Submit product review
  async submitReview(reviewData) {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  }
};
