/**
 * ShopSphere - Loading Skeleton Component
 * Provides clean shimmer animations during asynchronous data fetches.
 */

import React from 'react';

export const ProductCardSkeleton = () => (
  <div className="skeleton-card">
    <div className="skeleton-box skeleton-image"></div>
    <div className="skeleton-content">
      <div className="skeleton-box skeleton-badge"></div>
      <div className="skeleton-box skeleton-title"></div>
      <div className="skeleton-box skeleton-rating"></div>
      <div className="skeleton-box skeleton-price"></div>
      <div className="skeleton-box skeleton-button"></div>
    </div>
  </div>
);

export const ProductListSkeleton = ({ count = 8 }) => (
  <div className="products-grid">
    {Array.from({ length: count }).map((_, idx) => (
      <ProductCardSkeleton key={idx} />
    ))}
  </div>
);

export const TableRowSkeleton = ({ columns = 5 }) => (
  <tr>
    {Array.from({ length: columns }).map((_, idx) => (
      <td key={idx}>
        <div className="skeleton-box skeleton-text"></div>
      </td>
    ))}
  </tr>
);

export default ProductCardSkeleton;
