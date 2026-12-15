/**
 * ShopSphere - Order Confirmation Page
 * Congratulates the user on a successful Cash on Delivery order with unique order ID, details, and tracking links.
 */

import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { formatINR } from '../utils/currency';

const OrderConfirmationPage = () => {
  const { orderNumber } = useParams();
  const location = useLocation();

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!order);

  useEffect(() => {
    if (!order && orderNumber) {
      async function fetchOrder() {
        try {
          const res = await orderService.getOrderDetails(orderNumber);
          if (res.success && res.order) {
            setOrder(res.order);
          }
        } catch (err) {
          console.error('[Order Fetch Error]', err);
        } finally {
          setLoading(false);
        }
      }
      fetchOrder();
    }
  }, [order, orderNumber]);

  if (loading) {
    return (
      <div className="order-confirmation-page">
        <div className="confirmation-card">
          <div className="spinner"></div>
          <p>Loading order confirmation details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-check-circle">✓</div>

        <span className="confirmation-badge">CASH ON DELIVERY ORDER PLACED</span>
        <h1 className="confirmation-title">Thank You For Your Order!</h1>
        <p className="confirmation-lead">
          Your order has been confirmed and registered in our database. We are preparing it for shipment.
        </p>

        <div className="order-number-banner">
          <span className="order-number-label">Order Number:</span>
          <strong className="order-number-val">{orderNumber || order?.order_number || order?.orderNumber}</strong>
        </div>

        {order && (
          <div className="confirmation-details-box">
            <div className="detail-meta-grid">
              <div>
                <span className="meta-label">Payment Mode:</span>
                <strong>Cash on Delivery (COD)</strong>
              </div>
              <div>
                <span className="meta-label">Amount Payable on Delivery:</span>
                <strong className="text-highlight">
                  {formatINR(order.total_amount || order.totalAmount || 0)}
                </strong>
              </div>
              <div>
                <span className="meta-label">Current Status:</span>
                <span className="status-pill status-pending">
                  {order.order_status || order.orderStatus || 'Pending'}
                </span>
              </div>
            </div>

            {order.shipping_address && (
              <div className="shipping-confirmation-address">
                <span className="meta-label">Shipping Destination:</span>
                <p>
                  <strong>{order.customer_name}</strong> ({order.customer_phone})<br />
                  {order.shipping_address}, {order.city}, {order.state} - {order.pin_code}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="confirmation-actions">
          <Link
            to={`/orders/${orderNumber || order?.id}`}
            className="btn btn-primary btn-large"
          >
            Track Order Details →
          </Link>
          <Link to="/products" className="btn btn-secondary btn-large">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
