/**
 * ShopSphere - Product Detail Page
 * Gallery, stock availability, pricing, quantity selection, Cash on Delivery highlights,
 * customer reviews submission, and related items.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import StarRating from '../components/StarRating';
import ProductCard from '../components/ProductCard';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';

const ProductDetailPage = () => {
  const { identifier } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { success, error, warning } = useToast();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  // Review Form State
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productService.getProduct(identifier);
      if (data.success && data.product) {
        setProduct(data.product);
        if (Array.isArray(data.product.images) && data.product.images.length > 0) {
          setSelectedImage(data.product.images[0]);
        }
        // Fetch related products
        const relData = await productService.getRelatedProducts(data.product.id);
        if (relData.success && relData.products) {
          setRelatedProducts(relData.products);
        }
      }
    } catch (err) {
      console.error('[Load Product Error]', err);
    } finally {
      setLoading(false);
    }
  }, [identifier]);

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setQuantity(1);
  }, [loadProduct]);

  if (loading) {
    return (
      <div className="product-detail-skeleton-wrap">
        <div className="spinner"></div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-not-found-container">
        <h2>Product Not Found</h2>
        <p>The product you are looking for may have been moved or is currently unavailable.</p>
        <Link to="/products" className="btn btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock_quantity <= 0;
  const originalPrice = parseFloat(product.original_price);
  const sellingPrice = parseFloat(product.selling_price);
  const discount = parseFloat(product.discount_percentage);
  const savings = Math.max(0, originalPrice - sellingPrice);

  const handleQuantityChange = (delta) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= (product.stock_quantity || 1)) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    setAddingToCart(true);
    await addToCart(product, quantity);
    setAddingToCart(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      warning('Please sign in to write a product review.');
      return;
    }

    if (!reviewComment.trim()) {
      error('Please write a review comment.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await productService.submitReview({
        productId: product.id,
        rating: reviewRating,
        title: reviewTitle.trim() || undefined,
        comment: reviewComment.trim()
      });

      if (res.success) {
        success('Review submitted successfully!');
        setReviewTitle('');
        setReviewComment('');
        loadProduct(); // Reload reviews & updated rating
      }
    } catch (err) {
      error(err.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="product-detail-page">
      <div className="detail-container">
        {/* Breadcrumb Navigation */}
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="crumb-separator">/</span>
          <Link to="/products">Products</Link>
          <span className="crumb-separator">/</span>
          {product.category_slug && (
            <>
              <Link to={`/products?category=${product.category_slug}`}>
                {product.category_name}
              </Link>
              <span className="crumb-separator">/</span>
            </>
          )}
          <span className="crumb-current">{product.name}</span>
        </nav>

        {/* Main Product Layout */}
        <div className="product-detail-layout">
          {/* Left: Image Gallery */}
          <div className="product-gallery">
            <div className="main-image-viewport">
              <img
                src={selectedImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'}
                alt={product.name}
                className="main-detail-img"
              />
              {discount > 0 && (
                <div className="detail-discount-tag">{Math.round(discount)}% OFF</div>
              )}
            </div>

            {/* Thumbnail Selectors */}
            {Array.isArray(product.images) && product.images.length > 1 && (
              <div className="thumbnail-row">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`thumb-btn ${selectedImage === img ? 'thumb-active' : ''}`}
                    onClick={() => setSelectedImage(img)}
                  >
                    <img src={img} alt={`${product.name} angle ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Buy Info */}
          <div className="product-core-info">
            <div className="product-brand-tag">
              Brand: <strong>{product.brand_name || 'ShopSphere'}</strong>
            </div>

            <h1 className="detail-title">{product.name}</h1>

            <div className="detail-rating-wrap">
              <StarRating rating={product.rating} count={product.review_count} size="md" />
            </div>

            {/* Pricing Section */}
            <div className="detail-price-box">
              <div className="price-main-row">
                <span className="price-selling">{formatINR(sellingPrice)}</span>
                {discount > 0 && originalPrice > sellingPrice && (
                  <span className="price-original">{formatINR(originalPrice)}</span>
                )}
                {discount > 0 && (
                  <span className="price-discount-pill">Save {formatINR(savings)}</span>
                )}
              </div>
              <p className="price-tax-note">Inclusive of all applicable taxes</p>
            </div>

            {/* Stock Availability */}
            <div className="stock-status-box">
              <span className={`stock-indicator ${isOutOfStock ? 'indicator-red' : 'indicator-green'}`}></span>
              <span className="stock-text">
                {isOutOfStock
                  ? 'Currently Out of Stock'
                  : `In Stock (${product.stock_quantity} unit${product.stock_quantity === 1 ? '' : 's'} available)`}
              </span>
            </div>

            {/* Short Description */}
            {product.short_description && (
              <p className="detail-short-desc">{product.short_description}</p>
            )}

            {/* Quantity Selector & Add to Cart Action */}
            <div className="purchase-controls">
              <div className="quantity-selector">
                <label className="qty-label">Quantity:</label>
                <div className="qty-buttons-group">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="btn-qty"
                  >
                    -
                  </button>
                  <span className="qty-number">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= product.stock_quantity || isOutOfStock}
                    className="btn-qty"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="action-buttons-row">
                <button
                  type="button"
                  className={`btn btn-primary btn-large btn-detail-cart ${isOutOfStock ? 'btn-disabled' : ''}`}
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || addingToCart}
                >
                  {isOutOfStock
                    ? 'Sold Out'
                    : addingToCart
                    ? 'Adding to Cart...'
                    : `Add to Cart • ${formatINR(sellingPrice * quantity)}`}
                </button>
              </div>
            </div>

            {/* Key Service Highlights */}
            <div className="delivery-highlights-card">
              <div className="highlight-item">
                <span className="highlight-icon">💵</span>
                <div>
                  <strong>Cash on Delivery (COD) Available</strong>
                  <p>Pay cash safely to the courier when received.</p>
                </div>
              </div>
              <div className="highlight-item">
                <span className="highlight-icon">🚚</span>
                <div>
                  <strong>Doorstep Courier Dispatch</strong>
                  <p>Free delivery on orders ₹50 and above.</p>
                </div>
              </div>
              <div className="highlight-item">
                <span className="highlight-icon">🛡️</span>
                <div>
                  <strong>ShopSphere Genuine Guarantee</strong>
                  <p>100% authentic product sourced from authorized brand channels.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Description Tab */}
        <section className="detail-section full-description-section">
          <h2 className="section-title">Product Description & Specifications</h2>
          <div className="description-text">
            {product.description.split('\n\n').map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Customer Reviews Section */}
        <section className="detail-section reviews-section">
          <div className="reviews-header">
            <div>
              <h2 className="section-title">Customer Reviews & Ratings</h2>
              <p className="section-subtitle">Real experiences shared by verified ShopSphere shoppers</p>
            </div>
            <div className="reviews-summary-badge">
              <span className="summary-number">{parseFloat(product.rating || 0).toFixed(1)}</span>
              <div className="summary-stars">
                <StarRating rating={product.rating} interactive={false} size="sm" />
                <span>{product.review_count} customer reviews</span>
              </div>
            </div>
          </div>

          <div className="reviews-layout">
            {/* Review Submission Form */}
            <div className="write-review-card">
              <h3>Write a Customer Review</h3>
              {isAuthenticated ? (
                <form onSubmit={handleReviewSubmit} className="review-form">
                  <div className="form-group">
                    <label>Overall Rating</label>
                    <StarRating
                      rating={reviewRating}
                      interactive={true}
                      onRatingChange={(r) => setReviewRating(r)}
                      size="lg"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="review-title">Review Headline (optional)</label>
                    <input
                      id="review-title"
                      type="text"
                      placeholder="e.g. Phenomenal audio clarity, highly recommend"
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                      className="form-control"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="review-comment">Review Description</label>
                    <textarea
                      id="review-comment"
                      rows="4"
                      placeholder="Share what you liked or disliked about this product..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      required
                      className="form-control"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submittingReview}
                  >
                    {submittingReview ? 'Submitting Review...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div className="login-to-review-box">
                  <p>Please sign in to write a customer review for this product.</p>
                  <Link to="/login" className="btn btn-secondary">
                    Sign In to Review
                  </Link>
                </div>
              )}
            </div>

            {/* Reviews List */}
            <div className="reviews-list">
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="review-item-card">
                    <div className="review-user-row">
                      <div className="reviewer-avatar">
                        {rev.user_avatar ? (
                          <img src={rev.user_avatar} alt={rev.user_name} />
                        ) : (
                          <span>{rev.user_name ? rev.user_name.charAt(0).toUpperCase() : 'U'}</span>
                        )}
                      </div>
                      <div className="reviewer-meta">
                        <span className="reviewer-name">{rev.user_name || 'Verified Customer'}</span>
                        <span className="review-date">
                          {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : ''}
                        </span>
                      </div>
                    </div>

                    <div className="review-stars-row">
                      <StarRating rating={rev.rating} size="sm" />
                      {rev.title && <strong className="review-title">{rev.title}</strong>}
                    </div>

                    <p className="review-body">{rev.comment}</p>
                  </div>
                ))
              ) : (
                <div className="no-reviews-box">
                  <p>No reviews yet for this product. Be the first to share your thoughts!</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="detail-section related-products-section">
            <h2 className="section-title">Similar Products in {product.category_name}</h2>
            <div className="products-grid">
              {relatedProducts.map((relProd) => (
                <ProductCard key={relProd.id} product={relProd} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
