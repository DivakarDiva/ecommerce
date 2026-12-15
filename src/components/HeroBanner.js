/**
 * ShopSphere - Hero Banner Component
 * Modern commercial hero banner with value propositions and direct catalogue jump links.
 */

import React from 'react';
import { Link } from 'react-router-dom';

const HeroBanner = () => {
  return (
    <div className="hero-banner">
      <div className="hero-content">
        <div className="hero-badge">
          <span className="badge-pulse"></span>
          NEW SEASON COLLECTION 2026
        </div>
        <h1 className="hero-title">
          Elevate Your Everyday Lifestyle with <span className="text-gradient">ShopSphere</span>
        </h1>
        <p className="hero-subtitle">
          Discover handpicked premium electronics, runway fashion, smart kitchen appliances,
          and wellness essentials. Shop with verified <strong>Cash on Delivery (COD)</strong> and enjoy fast door-step shipping.
        </p>

        <div className="hero-cta-group">
          <Link to="/products" className="btn btn-primary btn-large">
            Explore All Products
          </Link>
          <Link to="/products?sort=discount" className="btn btn-secondary btn-large">
            Biggest Discounts %
          </Link>
        </div>

        {/* Feature Pills */}
        <div className="hero-features-row">
          <div className="feature-pill">
            <span className="feature-icon">📦</span>
            <div>
              <strong>Cash on Delivery</strong>
              <span>Pay securely at your doorstep</span>
            </div>
          </div>
          <div className="feature-pill">
            <span className="feature-icon">⚡</span>
            <div>
              <strong>Fast Dispatch</strong>
              <span>Free delivery on orders over ₹50</span>
            </div>
          </div>
          <div className="feature-pill">
            <span className="feature-icon">🛡️</span>
            <div>
              <strong>100% Authentic</strong>
              <span>Direct from certified brands</span>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-image-card">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
            alt="ShopSphere Lifestyle"
            className="hero-main-img"
          />
          <div className="floating-stat-card card-top">
            <span className="stat-icon">★</span>
            <div>
              <span className="stat-val">4.9 / 5.0</span>
              <span className="stat-desc">Top Rated Products</span>
            </div>
          </div>
          <div className="floating-stat-card card-bottom">
            <span className="stat-icon">💵</span>
            <div>
              <span className="stat-val">COD Verified</span>
              <span className="stat-desc">Zero online risk</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;
