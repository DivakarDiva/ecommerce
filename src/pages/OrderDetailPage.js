/**
 * ShopSphere - Order Detail & Tracking Page
 * Displays full tracking timeline, delivery address, order items breakdown, and cancellation controls.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';

const OrderDetailPage = () => {
  const { identifier } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const { success, error } = useToast();
  const navigate = useNavigate();

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderService.getOrderDetails(identifier);
      if (res.success && res.order) {
        setOrder(res.order);
      }
    } catch (err) {
      console.error('[Load Order Error]', err);
    } finally {
      setLoading(false);
    }
  }, [identifier]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancel = async () => {
    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this order? All items will be returned to store stock.'
    );
    if (!confirmCancel) return;

    setCancelling(true);
    try {
      const res = await orderService.cancelOrder(order.id);
      if (res.success) {
        success('Order has been cancelled.');
        loadOrder();
      }
    } catch (err) {
      error(err.message || 'Could not cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="order-detail-loading">
        <div className="spinner"></div>
        <p>Retrieving order tracking info...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-not-found-card">
        <h2>Order Not Found</h2>
        <p>We could not find the order details for the requested identifier.</p>
        <Link to="/my-orders" className="btn btn-primary">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const isCancelled = order.order_status === 'Cancelled';
  const canCancel = order.canCancel;

  return (
    <div className="order-detail-page">
      <div className="order-detail-container">
        {/* Navigation Breadcrumb */}
        <div className="detail-top-nav">
          <button type="button" onClick={() => navigate('/my-orders')} className="btn-back-link">
            ← Back to My Orders
          </button>
          <span className="order-top-id">Order #{order.order_number}</span>
        </div>

        {/* Cancellation Alert Banner if Cancelled */}
        {isCancelled && (
          <div className="order-cancelled-banner">
            <span className="cancelled-icon">✕</span>
            <div>
              <strong>Order Cancelled</strong>
              <p>This order was cancelled. Restored quantities have been returned to warehouse inventory.</p>
            </div>
          </div>
        )}

        {/* Order Tracking Timeline (only if not cancelled) */}
        {!isCancelled && (
          <div className="tracking-timeline-card">
            <h2 className="timeline-title">Delivery Progress</h2>
            <div className="timeline-track">
              {order.timeline &&
                order.timeline.map((step, idx) => (
                  <div
                    key={idx}
                    className={`timeline-step ${step.completed ? 'step-completed' : ''} ${step.current ? 'step-current' : ''}`}
                  >
                    <div className="step-marker">
                      {step.completed ? '✓' : idx + 1}
                    </div>
                    <div className="step-label">{step.status}</div>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="order-info-grid">
          {/* Left: Items Breakdown */}
          <div className="order-items-column">
            <div className="content-card">
              <h3 className="card-heading">Ordered Items ({order.items ? order.items.length : 0})</h3>
              <div className="items-table-wrapper">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th className="text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items &&
                      order.items.map((item) => (
                        <tr key={item.id}>
                          <td className="item-prod-cell">
                            <img
                              src={
                                item.product_image ||
                                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80'
                              }
                              alt={item.product_name}
                              className="table-thumb"
                            />
                            <div>
                              <span className="table-item-name">{item.product_name}</span>
                              {item.product_slug && (
                                <Link to={`/products/${item.product_slug}`} className="view-product-link">
                                  View in Store →
                                </Link>
                              )}
                            </div>
                          </td>
                          <td data-label="Price">{formatINR(item.price)}</td>
                          <td data-label="Quantity">{item.quantity}</td>
                          <td data-label="Line Total" className="text-right font-semibold">
                            {formatINR(item.total_price)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              {canCancel && (
                <div className="order-cancellation-prompt">
                  <p>Need to modify or change your mind? You can cancel this order before it is dispatched.</p>
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={handleCancel}
                    disabled={cancelling}
                  >
                    {cancelling ? 'Cancelling Order...' : 'Cancel This Order'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Shipping & Price Breakdown */}
          <div className="order-sidebar-column">
            {/* Delivery Address Card */}
            <div className="content-card">
              <h3 className="card-heading">Shipping Address</h3>
              <div className="shipping-address-content">
                <strong>{order.customer_name}</strong>
                <p>{order.shipping_address}</p>
                <p>
                  {order.city}, {order.state} - {order.pin_code}
                </p>
                <hr className="sidebar-divider" />
                <p>
                  <span className="text-muted">Mobile: </span>
                  <strong>{order.customer_phone}</strong>
                </p>
                <p>
                  <span className="text-muted">Email: </span>
                  <span>{order.customer_email}</span>
                </p>
                {order.notes && (
                  <p className="order-notes-tag">
                    <em>Instructions: "{order.notes}"</em>
                  </p>
                )}
              </div>
            </div>

            {/* Payment & Price Summary Card */}
            <div className="content-card">
              <h3 className="card-heading">Payment & Billing</h3>

              <div className="payment-tag-row">
                <span className="text-muted">Payment Method:</span>
                <span className="cod-badge-inline">💵 Cash on Delivery</span>
              </div>
              <div className="payment-tag-row">
                <span className="text-muted">Payment Status:</span>
                <span className={`status-pill pill-${order.payment_status}`}>
                  {order.payment_status.toUpperCase()}
                </span>
              </div>

              <hr className="sidebar-divider" />

              <div className="order-price-breakdown">
                <div className="price-row">
                  <span>Subtotal:</span>
                  <span>{formatINR(order.subtotal)}</span>
                </div>
                <div className="price-row">
                  <span>Delivery Charges:</span>
                  <span>
                    {parseFloat(order.delivery_charge) === 0 ? (
                      <strong className="text-green">FREE</strong>
                    ) : (
                      formatINR(order.delivery_charge)
                    )}
                  </span>
                </div>
                {parseFloat(order.discount_amount) > 0 && (
                  <div className="price-row text-green">
                    <span>Discount:</span>
                    <span>-{formatINR(order.discount_amount)}</span>
                  </div>
                )}
                <hr className="sidebar-divider" />
                <div className="price-row total-price-row">
                  <span>Total Due (COD):</span>
                  <span className="final-sum">{formatINR(order.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
