/**
 * ShopSphere - My Orders Page
 * Lists authenticated user's orders with real-time status badges,
 * item thumbnails, order totals, tracking links, and cancellation action.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/currency';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const { success, error } = useToast();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderService.getMyOrders();
      if (res.success && res.orders) {
        setOrders(res.orders);
      }
    } catch (err) {
      console.error('[Orders Load Error]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleCancelOrder = async (orderId, orderNumber) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${orderNumber}? Restored items will be returned to inventory.`
    );
    if (!confirmed) return;

    setCancellingId(orderId);
    try {
      const res = await orderService.cancelOrder(orderId);
      if (res.success) {
        success(`Order ${orderNumber} cancelled successfully.`);
        loadOrders();
      }
    } catch (err) {
      error(err.message || 'Could not cancel order.');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'status-delivered';
      case 'Cancelled':
        return 'status-cancelled';
      case 'Shipped':
      case 'Out for Delivery':
        return 'status-shipping';
      case 'Processing':
      case 'Confirmed':
        return 'status-processing';
      case 'Pending':
      default:
        return 'status-pending';
    }
  };

  if (loading) {
    return (
      <div className="orders-loading-wrap">
        <div className="spinner"></div>
        <p>Loading your order history...</p>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="orders-container">
        <div className="orders-header">
          <div>
            <h1 className="page-heading">My Orders</h1>
            <p className="page-subheading">Track, review, or cancel eligible orders</p>
          </div>
          <Link to="/products" className="btn btn-secondary">
            Browse More Products
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="no-orders-card">
            <div className="no-orders-icon">📦</div>
            <h2>No Orders Found</h2>
            <p>You haven't placed any orders yet. Experience seamless shopping with Cash on Delivery today!</p>
            <Link to="/products" className="btn btn-primary btn-large">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const canCancel = ['Pending', 'Confirmed', 'Processing'].includes(order.order_status);

              return (
                <div key={order.id} className="order-card">
                  {/* Order Top Bar */}
                  <div className="order-card-header">
                    <div className="order-meta-group">
                      <div>
                        <span className="order-meta-label">Order Number</span>
                        <strong className="order-number-text">{order.order_number}</strong>
                      </div>
                      <div>
                        <span className="order-meta-label">Date Placed</span>
                        <span>{new Date(order.created_at).toLocaleDateString()}</span>
                      </div>
                      <div>
                        <span className="order-meta-label">Total Amount</span>
                        <span className="order-amount-text">{formatINR(order.total_amount)}</span>
                      </div>
                      <div>
                        <span className="order-meta-label">Payment</span>
                        <span className="order-payment-text">{order.payment_method}</span>
                      </div>
                    </div>

                    <div className="order-status-badge-wrap">
                      <span className={`status-badge ${getStatusClass(order.order_status)}`}>
                        {order.order_status}
                      </span>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="order-items-preview-list">
                    {order.items &&
                      order.items.map((item) => (
                        <div key={item.id} className="order-item-row">
                          <img
                            src={
                              item.product_image ||
                              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=200&q=80'
                            }
                            alt={item.product_name}
                            className="order-item-thumb"
                          />
                          <div className="order-item-details">
                            <h4 className="order-item-title">{item.product_name}</h4>
                            <p className="order-item-qty-price">
                              Qty: {item.quantity} × {formatINR(item.price)}
                            </p>
                          </div>
                          <span className="order-item-line-total">
                            {formatINR(item.total_price)}
                          </span>
                        </div>
                      ))}
                  </div>

                  {/* Order Footer Actions */}
                  <div className="order-card-footer">
                    <div className="order-delivery-notice">
                      {order.order_status === 'Delivered' ? (
                        <span>✓ Package delivered successfully</span>
                      ) : order.order_status === 'Cancelled' ? (
                        <span className="text-muted">Order was cancelled</span>
                      ) : (
                        <span>🚚 Standard Doorstep Dispatch — Cash due on delivery</span>
                      )}
                    </div>

                    <div className="order-actions-group">
                      {canCancel && (
                        <button
                          type="button"
                          className="btn-cancel-order"
                          onClick={() => handleCancelOrder(order.id, order.order_number)}
                          disabled={cancellingId === order.id}
                        >
                          {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      )}

                      <Link to={`/orders/${order.order_number}`} className="btn-view-order">
                        Track & View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrdersPage;
