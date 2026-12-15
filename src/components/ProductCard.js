/**
 * ShopSphere - Premium Product Card Component
 * Highlights discount badges, stock status, ratings, brand, and fast add-to-cart action.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  if (!product) return null;

  // Primary image
  let imageUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
  if (Array.isArray(product.images) && product.images.length > 0) {
    imageUrl = product.images[0];
  } else if (typeof product.images === 'string') {
    try {
      const parsed = JSON.parse(product.images);
      imageUrl = Array.isArray(parsed) ? parsed[0] : parsed;
    } catch {
      imageUrl = product.images;
    }
  }

  const isOutOfStock = product.stock_quantity !== undefined && product.stock_quantity <= 0;
  const discount = parseFloat(product.discount_percentage) || 0;
  const sellingPrice = parseFloat(product.selling_price) || 0;
  const originalPrice = parseFloat(product.original_price) || 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    setAdding(true);
    await addToCart(product, 1);
    setAdding(false);
  };

  return (
    <div className={`product-card ${isOutOfStock ? 'card-out-of-stock' : ''}`}>
      <Link to={`/products/${product.slug || product.id}`} className="product-card-link">
        {/* Badges Overlay */}
        <div className="product-badges">
          {discount > 0 && <span className="badge badge-discount">{Math.round(discount)}% OFF</span>}
          {product.is_bestseller === 1 && <span className="badge badge-bestseller">Bestseller</span>}
          {product.is_trending === 1 && !product.is_bestseller && (
            <span className="badge badge-trending">Trending</span>
          )}
        </div>

        {/* Product Image */}
        <div className="product-image-container">
          <img
            src={imageUrl}
            alt={product.name}
            className="product-thumbnail"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
            }}
          />
        </div>

        {/* Product Meta */}
        <div className="product-info">
          <div className="product-brand-row">
            <span className="product-brand">{product.brand_name || 'ShopSphere'}</span>
            <span className={`product-stock-tag ${isOutOfStock ? 'stock-empty' : 'stock-available'}`}>
              {isOutOfStock ? 'Out of Stock' : 'In Stock'}
            </span>
          </div>

          <h3 className="product-title" title={product.name}>
            {product.name}
          </h3>

          <div className="product-rating-row">
            <StarRating rating={product.rating} count={product.review_count} size="sm" />
          </div>

          <div className="product-pricing">
            <span className="selling-price">{formatINR(sellingPrice)}</span>
            {discount > 0 && originalPrice > sellingPrice && (
              <span className="original-price">{formatINR(originalPrice)}</span>
            )}
          </div>
        </div>
      </Link>

      {/* Action Footer */}
      <div className="product-card-footer">
        <button
          type="button"
          className={`btn-add-cart ${isOutOfStock ? 'btn-disabled' : ''}`}
          onClick={handleAdd}
          disabled={isOutOfStock || adding}
        >
          {isOutOfStock ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
