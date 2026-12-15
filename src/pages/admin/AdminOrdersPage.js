/**
 * ShopSphere - Admin Orders Management Page
 * View customer orders, filter by lifecycle status, inspect items and address, and transition order statuses.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import Pagination from '../../components/Pagination';
import { formatINR } from '../../utils/currency';

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalOrders: 0, limit: 15 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const { success, error } = useToast();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getOrders({
        page,
        limit: 15,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: search.trim() || undefined
      });

      if (res.success) {
        setOrders(res.orders);
        setPagination(res.pagination);
      }
    } catch (err) {
      error(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search, error]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await adminService.updateOrderStatus(orderId, newStatus);
      if (res.success) {
        success(res.message || `Order status updated to ${newStatus}.`);
        loadOrders();
      }
    } catch (err) {
      error(err.message || 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const statuses = [
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ];

  return (
    <div className="admin-page">
      <div className="admin-container">
        {/* Header Bar */}
        <div className="admin-header-row">
          <div>
            <div className="admin-nav-crumbs">
              <Link to="/admin">Dashboard</Link>
              <span>/</span>
              <span>Order Fulfillment</span>
            </div>
            <h1 className="admin-page-title">Manage Customer Orders</h1>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="admin-toolbar-card orders-toolbar">
          <div className="orders-filter-chips">
            <button
              type="button"
              className={`filter-btn-pill ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => {
                setStatusFilter('all');
                setPage(1);
              }}
            >
              All Orders
            </button>
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                className={`filter-btn-pill ${statusFilter === s ? 'active' : ''}`}
                onClick={() => {
                  setStatusFilter(s);
                  setPage(1);
                }}
              >
                {s}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Search by Order # or Customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="admin-search-input"
          />
        </div>

        {/* Orders Table */}
        <div className="admin-table-card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Customer Information</th>
                  <th>Items</th>
                  <th>Total (COD)</th>
                  <th>Order Status</th>
                  <th>Date Placed</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center">
                      Loading customer orders...
                    </td>
                  </tr>
                ) : orders.length > 0 ? (
                  orders.map((ord) => (
                    <tr key={ord.id}>
                      <td>
                        <strong>{ord.order_number}</strong>
                        <div className="table-sub-detail">{ord.payment_method}</div>
                      </td>
                      <td>
                        <strong>{ord.customer_name}</strong>
                        <div className="table-sub-detail">{ord.customer_email}</div>
                        <div className="table-sub-detail">{ord.customer_phone}</div>
                      </td>
                      <td>
                        <span className="items-count-badge">
                          {ord.items ? ord.items.length : 0} item{ord.items && ord.items.length === 1 ? '' : 's'}
                        </span>
                      </td>
                      <td>
                        <strong className="order-price-val">{formatINR(ord.total_amount)}</strong>
                      </td>
                      <td>
                        <select
                          value={ord.order_status}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                          disabled={updatingId === ord.id}
                          className={`order-status-select status-select-${ord.order_status.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {statuses.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>{new Date(ord.created_at).toLocaleDateString()}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn-view-order-mini"
                          onClick={() => setSelectedOrder(ord)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      No orders found for the selected filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            pagination={{
              currentPage: pagination.currentPage,
              totalPages: pagination.totalPages,
              totalProducts: pagination.totalOrders,
              limit: pagination.limit
            }}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="modal-backdrop">
          <div className="modal-box modal-lg">
            <div className="modal-header">
              <h3>Order Details: {selectedOrder.order_number}</h3>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setSelectedOrder(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body-scroll">
              <div className="modal-detail-columns">
                <div className="modal-detail-block">
                  <h4>Customer & Shipping</h4>
                  <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer_phone}</p>
                  <p>
                    <strong>Destination:</strong> {selectedOrder.shipping_address}, {selectedOrder.city}, {selectedOrder.state} - {selectedOrder.pin_code}
                  </p>
                  {selectedOrder.notes && (
                    <p><strong>Notes:</strong> {selectedOrder.notes}</p>
                  )}
                </div>

                <div className="modal-detail-block">
                  <h4>Billing & Status</h4>
                  <p><strong>Payment Method:</strong> {selectedOrder.payment_method}</p>
                  <p><strong>Payment Status:</strong> {selectedOrder.payment_status}</p>
                  <p><strong>Subtotal:</strong> {formatINR(selectedOrder.subtotal)}</p>
                  <p><strong>Delivery Fee:</strong> {formatINR(selectedOrder.delivery_charge)}</p>
                  <p><strong>Total Due (COD):</strong> {formatINR(selectedOrder.total_amount)}</p>
                </div>
              </div>

              <h4>Ordered Items</h4>
              <table className="items-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items &&
                    selectedOrder.items.map((it) => (
                      <tr key={it.id}>
                        <td data-label="Product">{it.product_name}</td>
                        <td data-label="Price">{formatINR(it.price)}</td>
                        <td data-label="Quantity">{it.quantity}</td>
                        <td data-label="Total" className="text-right">{formatINR(it.total_price)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="modal-footer-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
