/**
 * ShopSphere - Google OAuth 2.0 Callback Page
 * Handles browser redirect after Google authorization, sets JWT token, and navigates into application.
 */

import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const GoogleCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { success, error } = useToast();

  useEffect(() => {
    const token = searchParams.get('token');
    const authError = searchParams.get('error');

    if (token) {
      localStorage.setItem('shopsphere_token', token);
      refreshUser().then(() => {
        success('Successfully authenticated with Google!');
        navigate('/', { replace: true });
      });
    } else {
      error(authError || 'Google authentication failed or was cancelled.');
      navigate('/login', { replace: true });
    }
  }, [searchParams, refreshUser, navigate, success, error]);

  return (
    <div className="oauth-callback-loading">
      <div className="spinner"></div>
      <h2>Finalizing Google Authentication...</h2>
      <p>Securely synchronizing your session with ShopSphere.</p>
    </div>
  );
};

export default GoogleCallbackPage;
