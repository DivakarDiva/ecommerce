/**
 * ShopSphere - Checkout Page (CASH ON DELIVERY EXCLUSIVELY)
 * Strict Cash on Delivery (COD) flow. Zero third-party payment gateways.
 * Validates shipping address and commits transaction-safe order to MySQL.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderService } from '../services/orderService';
import { authService } from '../services/authService';
import { formatINR } from '../utils/currency';

const CheckoutPage = () => {
  const { items, summary, clearCart } = useCart();
  const { user } = useAuth();
  const { error } = useToast();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('new');

  const [formData, setFormData] = useState({
    customer_name: user?.name || '',
    customer_email: user?.email || '',
    customer_phone: user?.phone || '',
    shipping_address: '',
    city: '',
    state: '',
    pin_code: '',
    notes: '',
    save_address: true
  });

  const [placingOrder, setPlacingOrder] = useState(false);

  // Load user saved addresses
  useEffect(() => {
    async function loadAddresses() {
      try {
        const res = await authService.getAddresses();
        if (res.success && res.addresses && res.addresses.length > 0) {
          setSavedAddresses(res.addresses);
          const defaultAddr = res.addresses.find((a) => a.is_default) || res.addresses[0];
          setSelectedAddressId(String(defaultAddr.id));
          setFormData((prev) => ({
            ...prev,
            customer_name: defaultAddr.full_name,
            customer_phone: defaultAddr.phone,
            shipping_address: defaultAddr.address_line,
            city: defaultAddr.city,
            state: defaultAddr.state,
            pin_code: defaultAddr.pin_code
          }));
        }
      } catch (err) {
        console.error('[Addresses load error]', err);
      }
    }
    loadAddresses();
  }, []);

  const handleAddressSelectChange = (e) => {
    const val = e.target.value;
    setSelectedAddressId(val);

    if (val === 'new') {
      setFormData((prev) => ({
        ...prev,
        customer_name: user?.name || '',
        customer_phone: user?.phone || '',
        shipping_address: '',
        city: '',
        state: '',
        pin_code: ''
      }));
    } else {
      const addr = savedAddresses.find((a) => String(a.id) === val);
      if (addr) {
        setFormData((prev) => ({
          ...prev,
          customer_name: addr.full_name,
          customer_phone: addr.phone,
          shipping_address: addr.address_line,
          city: addr.city,
          state: addr.state,
          pin_code: addr.pin_code
        }));
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!items || items.length === 0) {
      error('Your cart is empty.');
      navigate('/cart');
      return;
    }

    if (
      !formData.customer_name ||
      !formData.customer_email ||
      !formData.customer_phone ||
      !formData.shipping_address ||
      !formData.city ||
      !formData.state ||
      !formData.pin_code
    ) {
      error('Please complete all required shipping fields.');
      return;
    }

    setPlacingOrder(true);
    try {
      // Save address if user opted in and it's a new address
      if (formData.save_address && selectedAddressId === 'new') {
        try {
          await authService.addAddress({
            full_name: formData.customer_name,
            phone: formData.customer_phone,
            address_line: formData.shipping_address,
            city: formData.city,
            state: formData.state,
            pin_code: formData.pin_code,
            is_default: savedAddresses.length === 0
          });
        } catch {
          // Continue placing order even if address save fails
        }
      }

      // Place order via backend (Cash on Delivery)
      const res = await orderService.createOrder({
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        shipping_address: formData.shipping_address,
        city: formData.city,
        state: formData.state,
        pin_code: formData.pin_code,
        notes: formData.notes
      });

      if (res.success && res.order) {
        await clearCart();
        navigate(`/order-confirmation/${res.order.orderNumber}`, {
          state: { order: res.order }
        });
      }
    } catch (err) {
      error(err.message || 'Failed to place order. Please check item stock.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!items || items.length === 0) {
    return (
      <div className="cart-empty-page">
        <div className="empty-cart-card">
          <h2>No items to checkout</h2>
          <p>Please add products to your cart before proceeding to checkout.</p>
          <Link to="/products" className="btn btn-primary">
            Explore Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-header">
          <h1 className="page-heading">Secure Checkout</h1>
          <div className="checkout-cod-badge">
            <span className="cod-check-icon">✓</span>
            <span>Payment Method: <strong>Cash on Delivery (COD) Only</strong></span>
          </div>
        </div>

        <div className="checkout-layout">
          {/* Left Form: Delivery Address */}
          <div className="checkout-form-area">
            {savedAddresses.length > 0 && (
              <div className="saved-address-selector-box">
                <label className="section-label">Select Saved Address or Enter New</label>
                <select
                  value={selectedAddressId}
                  onChange={handleAddressSelectChange}
                  className="form-control"
                >
                  {savedAddresses.map((addr) => (
                    <option key={addr.id} value={String(addr.id)}>
                      {addr.full_name} — {addr.address_line}, {addr.city} ({addr.pin_code})
                    </option>
                  ))}
                  <option value="new">+ Enter a new delivery address</option>
                </select>
              </div>
            )}

            <form onSubmit={handlePlaceOrder} id="checkout-form" className="checkout-form">
              <h2 className="form-subheading">Shipping Information</h2>

              <div className="form-row two-cols">
                <div className="form-group">
                  <label htmlFor="customer_name">Full Name *</label>
                  <input
                    id="customer_name"
                    name="customer_name"
                    type="text"
                    value={formData.customer_name}
                    onChange={handleInputChange}
                    placeholder="Enter recipient full name"
                    required
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="customer_phone">Mobile Number *</label>
                  <input
                    id="customer_phone"
                    name="customer_phone"
                    type="tel"
                    value={formData.customer_phone}
                    onChange={handleInputChange}
                    placeholder="e.g. +1 555-0199"
                    required
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="customer_email">Email Address *</label>
                <input
                  id="customer_email"
                  name="customer_email"
                  type="email"
                  value={formData.customer_email}
                  onChange={handleInputChange}
                  placeholder="Order updates will be sent here"
                  required
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label htmlFor="shipping_address">Delivery Address (House/Apt, Street) *</label>
                <textarea
                  id="shipping_address"
                  name="shipping_address"
                  rows="3"
                  value={formData.shipping_address}
                  onChange={handleInputChange}
                  placeholder="Street name, building/apartment number, landmarks"
                  required
                  className="form-control"
                ></textarea>
              </div>

              <div className="form-row three-cols">
                <div className="form-group">
                  <label htmlFor="city">City *</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    required
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="state">State / Province *</label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="State"
                    required
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="pin_code">PIN / Zip Code *</label>
                  <input
                    id="pin_code"
                    name="pin_code"
                    type="text"
                    value={formData.pin_code}
                    onChange={handleInputChange}
                    placeholder="PIN Code"
                    required
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="notes">Delivery Instructions / Landmarks (Optional)</label>
                <input
                  id="notes"
                  name="notes"
                  type="text"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="e.g. Ring the doorbell, leave with front desk if not home"
                  className="form-control"
                />
              </div>

              {selectedAddressId === 'new' && (
                <div className="form-checkbox-row">
                  <input
                    id="save_address"
                    name="save_address"
                    type="checkbox"
                    checked={formData.save_address}
                    onChange={handleInputChange}
                  />
                  <label htmlFor="save_address">Save this address to my profile for future orders</label>
                </div>
              )}

              {/* Payment Method Section - COD EXCLUSIVELY */}
              <div className="payment-method-selection">
                <h2 className="form-subheading">Payment Method</h2>
                <div className="payment-option-card active-option">
                  <div className="option-radio-indicator">●</div>
                  <div className="option-details">
                    <div className="option-title-row">
                      <span className="option-title">Cash on Delivery (COD)</span>
                      <span className="option-badge">Available</span>
                    </div>
                    <p className="option-desc">
                      Pay with cash directly to the courier agent when your package is handed over at your doorstep. No prepayment or card information is ever collected.
                    </p>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Right Summary Sidebar */}
          <div className="checkout-summary-sidebar">
            <div className="summary-card">
              <h2 className="summary-title">Order Overview</h2>

              {/* Ordered Items Preview */}
              <div className="checkout-items-preview">
                {items.map((item) => (
                  <div key={item.cartItemId || item.productId} className="checkout-item-mini">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=80'}
                      alt={item.name}
                      className="checkout-item-thumb"
                    />
                    <div className="checkout-item-meta">
                      <span className="checkout-item-name">{item.name}</span>
                      <span className="checkout-item-sub">
                        Qty: {item.quantity} × {formatINR(item.price)}
                      </span>
                    </div>
                    <span className="checkout-item-total">
                      {formatINR(parseFloat(item.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <hr className="summary-divider" />

              <div className="summary-row">
                <span>Items Subtotal</span>
                <span>{formatINR(summary.subtotal)}</span>
              </div>

              {summary.discountSavings > 0 && (
                <div className="summary-row text-green">
                  <span>Discounts Applied</span>
                  <span>-{formatINR(summary.discountSavings)}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Delivery Charge</span>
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
                <span>Total Amount Due (COD)</span>
                <span className="total-amount">{formatINR(summary.totalAmount)}</span>
              </div>

              <button
                type="submit"
                form="checkout-form"
                className="btn btn-primary btn-large btn-place-order"
                disabled={placingOrder}
              >
                {placingOrder ? 'Confirming Order...' : 'Confirm & Place Order (COD) →'}
              </button>

              <p className="order-security-note">
                🔒 By placing this order, you agree to pay the total amount of <strong>{formatINR(summary.totalAmount)}</strong> in cash upon delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
