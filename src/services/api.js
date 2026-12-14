/**
 * ShopSphere - Centralized Axios API Service
 * Attaches JWT token to request headers and standardizes error responses.
 */

import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 15000
});

// Request Interceptor: Attach JWT Bearer Token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('shopsphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Standardize error formatting
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected error occurred. Please try again.';

    if (error.response) {
      if (error.response.data && error.response.data.message) {
        message = error.response.data.message;
      } else if (error.response.status === 401) {
        message = 'Your session has expired. Please log in again.';
      } else if (error.response.status === 403) {
        message = 'Access forbidden. You do not have permission to perform this action.';
      } else if (error.response.status === 404) {
        message = 'The requested resource could not be found.';
      } else if (error.response.status >= 500) {
        message = 'Server encountered an error. Please try again later.';
      }
    } else if (error.request) {
      message = 'Unable to reach the server. Please verify the backend is running.';
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
