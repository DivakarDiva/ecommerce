/**
 * ShopSphere - 404 Not Found Page
 */

import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <h1 className="not-found-code">404</h1>
        <h2>Page Not Found</h2>
        <p>The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.</p>
        <div className="not-found-actions">
          <Link to="/" className="btn btn-primary btn-large">
            Return to Homepage
          </Link>
          <Link to="/products" className="btn btn-secondary btn-large">
            Browse All Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
