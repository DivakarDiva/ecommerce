/**
 * ShopSphere - Shopping Cart Page
 * Full item management (quantity +/-/remove), free shipping tracker, pricing summary, and COD checkout jump.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';

const CartPage = () => {
  const { items, summary, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleProceedCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (!items || items.length === 0) {
    return (
      <div className="cart-empty-page">
        <div className="empty-cart-card">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Shopping Cart is Empty</h2>
          <p>Explore thousands of premium products with Cash on Delivery protection.</p>
          <Link to="/products" className="btn btn-primary btn-large">
            Start Shopping Now
          </Link>
        </div>
      </div>
    );
  }

  const freeDeliveryThreshold = 50;
  const amountNeededForFreeShipping = Math.max(0, freeDeliveryThreshold - summary.subtotal);
  const freeShippingProgress = Math.min(100, (summary.subtotal / freeDeliveryThreshold) * 100);

  return (
    <div className="cart-page">
      <div className="cart-container">
        <h1 className="page-heading">
          Shopping Cart <span className="cart-items-count">({summary.totalItemsCount || items.length} item{summary.totalItemsCount === 1 ? '' : 's'})</span>
        </h1>

        {/* Free Shipping Progress Bar */}
        <div className="shipping-progress-card">
          <div className="progress-text-row">
            {amountNeededForFreeShipping > 0 ? (
              <span>
                Add <strong>{formatINR(amountNeededForFreeShipping)}</strong> more to qualify for <strong>FREE Doorstep Delivery</strong>!
              </span>
            ) : (
              <span className="free-shipping-unlocked">
                🎉 Congratulations! You have unlocked <strong>FREE Doorstep Delivery</strong>!
              </span>
            )}
          </div>
          <div className="progress-bar-track">
            <div
              className="progress-bar-fill"
              style={{ width: `${freeShippingProgress}%` }}
            ></div>
          </div>
        </div>

        <div className="cart-layout">
          {/* Left: Cart Items List */}
          <div className="cart-items-list">
            <div className="cart-table-header">
              <span className="th-product">Product</span>
              <span className="th-price">Price</span>
              <span className="th-quantity">Quantity</span>
              <span className="th-total">Total</span>
            </div>

            {items.map((item) => (
              <div key={item.cartItemId || item.productId} className="cart-item-row">
                {/* Product Col */}
                <div className="cart-product-col">
                  <Link to={`/products/${item.slug || item.productId}`}>
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80'}
                      alt={item.name}
                      className="cart-item-img"
                    />
                  </Link>
                  <div className="cart-item-info">
                    {item.brand && <span className="cart-item-brand">{item.brand}</span>}
                    <Link to={`/products/${item.slug || item.productId}`} className="cart-item-name">
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      className="btn-remove-item"
                      onClick={() => removeFromCart(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Unit Price Col */}
                <div className="cart-price-col">
                  <span className="mobile-col-label">Price:</span>
                  <span className="col-val">{formatINR(item.price)}</span>
                </div>

                {/* Quantity Col */}
                <div className="cart-qty-col">
                  <span className="mobile-col-label">Quantity:</span>
                  <div className="cart-qty-buttons">
                    <button
                      type="button"
                      className="btn-cart-qty"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="cart-qty-val">{item.quantity}</span>
                    <button
                      type="button"
                      className="btn-cart-qty"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.stockQuantity && item.quantity >= item.stockQuantity}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Line Total Col */}
                <div className="cart-total-col">
                  <span className="mobile-col-label">Total:</span>
                  <span className="col-val font-semibold">
                    {formatINR(parseFloat(item.price) * item.quantity)}
                  </span>
                </div>
              </div>
            ))}

            <div className="cart-actions-bar">
              <Link to="/products" className="btn-continue-shopping">
                ← Continue Shopping
              </Link>
              <button type="button" className="btn-clear-cart" onClick={clearCart}>
                Clear Entire Cart
              </button>
            </div>
          </div>

          {/* Right: Order Summary Card */}
          <div className="cart-summary-sidebar">
            <div className="summary-card">
              <h2 className="summary-title">Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal ({summary.totalItemsCount || items.length} items)</span>
                <span>{formatINR(summary.subtotal)}</span>
              </div>

              {summary.discountSavings > 0 && (
                <div className="summary-row text-green">
                  <span>Discount Savings</span>
                  <span>-{formatINR(summary.discountSavings)}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Estimated Delivery</span>
                <span>
                  {summary.deliveryCharge === 0 ? (
                    <strong className="text-green">FREE</strong>
                  ) : (
                    formatINR(summary.deliveryCharge)
                  )}
                </span>
              </div>

              <hr className="summary-divider" />

              <div className="summary-row total-row">
                <span>Final Payable Amount</span>
                <span className="total-amount">{formatINR(summary.totalAmount)}</span>
              </div>

              {/* COD Payment Highlight */}
              <div className="cod-info-box">
                <span className="cod-icon">💵</span>
                <div>
                  <strong>Payment: Cash on Delivery (COD)</strong>
                  <p>Pay cash when your parcel is delivered. No online cards or UPI required.</p>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-large btn-checkout-jump"
                onClick={handleProceedCheckout}
              >
                Proceed to COD Checkout →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
