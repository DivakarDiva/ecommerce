/**
 * ShopSphere - Login Page
 * Traditional email/password authentication & Google OAuth 2.0 Sign-In.
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Check where user came from
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch {
      // Error is caught & alerted by AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCustomer = () => {
    setEmail('alex.customer@example.com');
    setPassword('User@12345');
  };

  const fillDemoAdmin = () => {
    setEmail('admin@shopsphere.com');
    setPassword('Admin@12345');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            Shop<span className="logo-highlight">Sphere</span>
          </Link>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your ShopSphere account</p>
        </div>

        {/* 1. Compulsory Google OAuth 2.0 Sign-In */}
        <div className="google-auth-section">
          <GoogleSignInButton
            text="Continue with Google"
            onSuccessRedirect={() => navigate(from, { replace: true })}
          />
        </div>

        <div className="auth-divider">
          <span>or sign in with email</span>
        </div>

        {/* 2. Traditional Email & Password Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="form-control"
            />
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>
            </div>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="form-control"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block btn-large"
            disabled={submitting}
          >
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Credentials Quick Test Assistant */}
        <div className="demo-credentials-box">
          <span className="demo-title">Quick Test Credentials:</span>
          <div className="demo-buttons-row">
            <button type="button" className="btn-demo-fill" onClick={fillDemoCustomer}>
              👤 Demo Customer
            </button>
            <button type="button" className="btn-demo-fill" onClick={fillDemoAdmin}>
              🛡️ Demo Admin
            </button>
          </div>
        </div>

        <div className="auth-footer">
          <p>
            Don't have an account yet?{' '}
            <Link to="/register" className="auth-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
