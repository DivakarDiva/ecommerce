/**
 * ShopSphere - Authentication Context
 * Manages user authentication state, JWT storage, role verification, and login/logout methods.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('shopsphere_token') || null);
  const [loading, setLoading] = useState(true);
  const { success, error } = useToast();

  // Load user profile if token is present
  const loadUser = useCallback(async () => {
    const savedToken = localStorage.getItem('shopsphere_token');
    if (!savedToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await authService.getMe();
      if (data.success && data.user) {
        setUser(data.user);
      } else {
        localStorage.removeItem('shopsphere_token');
        setUser(null);
      }
    } catch {
      localStorage.removeItem('shopsphere_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // Handle successful authentication
  const handleAuthSuccess = (res) => {
    if (res.token) {
      localStorage.setItem('shopsphere_token', res.token);
      setToken(res.token);
    }
    if (res.user) {
      setUser(res.user);
    }
    return res;
  };

  // Traditional Login
  const login = async (email, password) => {
    try {
      const res = await authService.login({ email, password });
      handleAuthSuccess(res);
      success(`Welcome back, ${res.user.name}!`);
      return res;
    } catch (err) {
      error(err.message || 'Login failed. Please check your credentials.');
      throw err;
    }
  };

  // Traditional Register
  const register = async (userData) => {
    try {
      const res = await authService.register(userData);
      handleAuthSuccess(res);
      success('Account created successfully! Welcome to ShopSphere.');
      return res;
    } catch (err) {
      error(err.message || 'Registration failed. Please try again.');
      throw err;
    }
  };

  // Google Sign-In
  const googleLogin = async (payload) => {
    try {
      const res = await authService.googleLogin(payload);
      handleAuthSuccess(res);
      success(`Welcome, ${res.user.name}! Signed in via Google.`);
      return res;
    } catch (err) {
      error(err.message || 'Google authentication failed.');
      throw err;
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('shopsphere_token');
    setToken(null);
    setUser(null);
    success('You have been logged out.');
  };

  // Update profile
  const updateProfile = async (profileData) => {
    try {
      const res = await authService.updateProfile(profileData);
      if (res.user) {
        setUser(res.user);
      }
      success('Profile updated successfully!');
      return res;
    } catch (err) {
      error(err.message || 'Failed to update profile.');
      throw err;
    }
  };

  const isAuthenticated = Boolean(user && token);
  const isAdmin = Boolean(user && user.role === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        googleLogin,
        logout,
        updateProfile,
        refreshUser: loadUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
