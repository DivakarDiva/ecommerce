/**
 * ShopSphere - Footer Component
 * Professional multi-column footer with customer policies, category links, trust badges, and newsletter subscription.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const Footer = () => {
  const [email, setEmail] = useState('');
  const { success } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      success('Thank you for subscribing to ShopSphere insider alerts!');
      setEmail('');
    }
  };

  return (
    <footer className="site-footer">
      {/* Trust Badges Banner */}
      <div className="footer-trust-banner">
        <div className="trust-grid">
          <div className="trust-item">
            <span className="trust-icon">💵</span>
            <div className="trust-text">
              <h4>Cash on Delivery (COD)</h4>
              <p>Pay physically when your order arrives</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">🚚</span>
            <div className="trust-text">
              <h4>Free Shipping Over ₹50</h4>
              <p>Direct doorstep delivery nationwide</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">🔄</span>
            <div className="trust-text">
              <h4>Easy Order Cancellation</h4>
              <p>Cancel pending orders anytime with one click</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">🔒</span>
            <div className="trust-text">
              <h4>100% Authentic Products</h4>
              <p>Direct sourcing from authorized brands</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="footer-main">
        <div className="footer-columns-container">
          {/* Brand & About */}
          <div className="footer-col brand-col">
            <div className="footer-brand">
              <span className="logo-text">
                Shop<span className="logo-highlight">Sphere</span>
              </span>
            </div>
            <p className="brand-description">
              ShopSphere is your premier commercial shopping destination. Bringing you premium electronics, designer apparel, modern homeware, and lifestyle essentials with authentic Cash on Delivery assurance.
            </p>
            <div className="payment-badge-pill">
              <span className="badge-dot"></span>
              <strong>Payment Accepted: Cash on Delivery (COD) Only</strong>
            </div>
          </div>

          {/* Categories */}
          <div className="footer-col">
            <h4 className="footer-heading">Top Categories</h4>
            <ul className="footer-links">
              <li><Link to="/products?category=electronics">Electronics & Tech</Link></li>
              <li><Link to="/products?category=fashion-apparel">Fashion & Apparel</Link></li>
              <li><Link to="/products?category=home-kitchen">Home & Kitchen</Link></li>
              <li><Link to="/products?category=beauty-personal-care">Beauty & Grooming</Link></li>
              <li><Link to="/products?category=sports-fitness">Sports & Fitness</Link></li>
              <li><Link to="/products?category=books-stationery">Books & Stationery</Link></li>
            </ul>
          </div>

          {/* Quick Account Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Customer Account</h4>
            <ul className="footer-links">
              <li><Link to="/my-orders">My Orders & Tracking</Link></li>
              <li><Link to="/cart">View Shopping Cart</Link></li>
              <li><Link to="/profile">Account Settings</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Create New Account</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-col newsletter-col">
            <h4 className="footer-heading">Stay Connected</h4>
            <p className="newsletter-subtitle">
              Subscribe to receive weekly curated drops, flash sales, and new brand launches.
            </p>
            <form onSubmit={handleSubscribe} className="newsletter-form">
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="newsletter-input"
              />
              <button type="submit" className="newsletter-btn">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <p>© {new Date().getFullYear()} ShopSphere Inc. All rights reserved.</p>
          <div className="footer-bottom-links">
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Service</span>
            <span>•</span>
            <span>COD Delivery Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
