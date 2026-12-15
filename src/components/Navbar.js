/**
 * ShopSphere - Navigation Bar Component
 * Modern header with global product search, live cart counter, user authentication dropdown, and category menu.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const userDropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    if (location.pathname === '/products') {
      navigate('/products');
    }
  };

  const categories = [
    { name: 'All Products', path: '/products' },
    { name: 'Electronics', path: '/products?category=electronics' },
    { name: 'Fashion', path: '/products?category=fashion-apparel' },
    { name: 'Home & Kitchen', path: '/products?category=home-kitchen' },
    { name: 'Beauty & Grooming', path: '/products?category=beauty-personal-care' },
    { name: 'Sports & Fitness', path: '/products?category=sports-fitness' },
    { name: 'Books', path: '/products?category=books-stationery' }
  ];

  return (
    <header className="site-header">
      {/* Top Promotion Notice Bar */}
      <div className="top-notice-bar">
        <div className="top-notice-inner">
          <span>✨ <strong>Free Standard Delivery</strong> on all orders over ₹50</span>
          <span className="notice-separator">•</span>
          <span>🛡️ <strong>Cash on Delivery (COD)</strong> exclusively supported</span>
          <span className="notice-separator">•</span>
          <span>📞 Support: 1-800-SHOPSPHERE</span>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="main-navbar">
        <div className="navbar-container">
          {/* Mobile Hamburger Button */}
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            <span className="hamburger-bar"></span>
            <span className="hamburger-bar"></span>
            <span className="hamburger-bar"></span>
          </button>

          {/* Brand Logo */}
          <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
            <div className="logo-sphere-icon">
              <span className="sphere-ring"></span>
            </div>
            <span className="logo-text">
              Shop<span className="logo-highlight">Sphere</span>
            </span>
          </Link>

          {/* Global Search Bar */}
          <form onSubmit={handleSearchSubmit} className="global-search-form">
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search products, brands, categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
            <button type="submit" className="search-submit-btn">
              Search
            </button>
          </form>

          {/* Right Action Icons */}
          <div className="nav-actions">
            {/* User Account Menu */}
            {isAuthenticated ? (
              <div className="user-dropdown-container" ref={userDropdownRef}>
                <button
                  type="button"
                  className="user-menu-trigger"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-expanded={userMenuOpen}
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="user-avatar-img" />
                  ) : (
                    <div className="user-avatar-placeholder">
                      {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}
                  <span className="user-name-label">{user.name.split(' ')[0]}</span>
                  <span className="dropdown-caret">▾</span>
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-user-header">
                      <strong>{user.name}</strong>
                      <span className="dropdown-email">{user.email}</span>
                      {isAdmin && <span className="dropdown-role-badge">Admin</span>}
                    </div>
                    <hr className="dropdown-divider" />
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="dropdown-item admin-link"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        📊 Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/my-orders"
                      className="dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      📦 My Orders
                    </Link>
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      👤 Account Profile
                    </Link>
                    <hr className="dropdown-divider" />
                    <button
                      type="button"
                      className="dropdown-item logout-btn"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                    >
                      🚪 Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="auth-buttons-group">
                <Link to="/login" className="btn-nav-login">
                  Sign In
                </Link>
                <Link to="/register" className="btn-nav-register">
                  Register
                </Link>
              </div>
            )}

            {/* Shopping Cart Button */}
            <Link to="/cart" className="nav-cart-btn" aria-label="Shopping Cart">
              <div className="cart-icon-wrapper">
                <svg
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
              </div>
              <span className="cart-label">Cart</span>
            </Link>
          </div>
        </div>

        {/* Secondary Category Navigation Bar */}
        <div className={`categories-subnav ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="categories-container">
            {categories.map((cat, idx) => (
              <Link
                key={idx}
                to={cat.path}
                className="category-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
