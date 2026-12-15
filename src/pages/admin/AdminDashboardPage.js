/**
 * ShopSphere - Admin Dashboard Overview
 * Displays commercial metrics: Total revenue, order statuses, customer count, recent orders, and low-stock alerts.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { formatINR } from '../../utils/currency';

const AdminDashboardPage = () => {
  const [data, setData] = useState({
    stats: {},
    recentOrders: [],
    lowStock: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await adminService.getDashboard();
        if (res.success) {
          setData({
            stats: res.stats || {},
            recentOrders: res.recentOrders || [],
            lowStock: res.lowStock || []
          });
        }
      } catch (err) {
        console.error('[Admin Dashboard Error]', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const stats = data.stats;

  if (loading) {
    return (
      <div className="admin-loading-wrap">
        <div className="spinner"></div>
        <p>Loading administrator analytics...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-page">
      <div className="admin-container">
        {/* Admin Navigation Header */}
        <div className="admin-header-row">
          <div>
            <h1 className="admin-page-title">Administrator Dashboard</h1>
            <p className="admin-subtitle">Real-time overview of ShopSphere sales, orders, and inventory</p>
          </div>
          <div className="admin-quick-nav">
            <Link to="/admin/products" className="btn btn-secondary">
              📦 Manage Products
            </Link>
            <Link to="/admin/orders" className="btn btn-secondary">
              📑 Manage Orders
            </Link>
            <Link to="/admin/users" className="btn btn-secondary">
              👥 Customers
            </Link>
          </div>
        </div>

        {/* 6 Metric KPI Cards */}
        <div className="kpi-cards-grid">
          <div className="kpi-card card-revenue">
            <div className="kpi-icon-wrap">💰</div>
            <div className="kpi-info">
              <span className="kpi-label">Delivered Revenue</span>
              <strong className="kpi-value">{formatINR(stats.totalRevenue || 0)}</strong>
              <span className="kpi-subtext">Collected via Cash on Delivery</span>
            </div>
          </div>

          <div className="kpi-card card-orders">
            <div className="kpi-icon-wrap">📦</div>
            <div className="kpi-info">
              <span className="kpi-label">Total Orders</span>
              <strong className="kpi-value">{stats.totalOrders || 0}</strong>
              <span className="kpi-subtext">{stats.deliveredOrders || 0} Delivered</span>
            </div>
          </div>

          <div className="kpi-card card-pending">
            <div className="kpi-icon-wrap">⏳</div>
            <div className="kpi-info">
              <span className="kpi-label">Pending / Processing</span>
              <strong className="kpi-value">
                {(stats.pendingOrders || 0) + (stats.processingOrders || 0)}
              </strong>
              <span className="kpi-subtext">Requires fulfillment</span>
            </div>
          </div>

          <div className="kpi-card card-shipped">
            <div className="kpi-icon-wrap">🚚</div>
            <div className="kpi-info">
              <span className="kpi-label">Out for Delivery</span>
              <strong className="kpi-value">{stats.shippedOrders || 0}</strong>
              <span className="kpi-subtext">In-transit with courier</span>
            </div>
          </div>

          <div className="kpi-card card-products">
            <div className="kpi-icon-wrap">🏷️</div>
            <div className="kpi-info">
              <span className="kpi-label">Active Products</span>
              <strong className="kpi-value">{stats.totalProducts || 0}</strong>
              <span className="kpi-subtext">Live catalog items</span>
            </div>
          </div>

          <div className="kpi-card card-customers">
            <div className="kpi-icon-wrap">👥</div>
            <div className="kpi-info">
              <span className="kpi-label">Registered Customers</span>
              <strong className="kpi-value">{stats.totalCustomers || 0}</strong>
              <span className="kpi-subtext">Email & Google authenticated</span>
            </div>
          </div>
        </div>

        {/* Dashboard 2-Column Section: Recent Orders & Low Stock */}
        <div className="admin-panels-grid">
          {/* Recent Orders Panel */}
          <div className="admin-panel-card">
            <div className="panel-header-row">
              <h2 className="panel-title">Recent Orders</h2>
              <Link to="/admin/orders" className="panel-link">
                View All Orders →
              </Link>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.length > 0 ? (
                    data.recentOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td>
                          <strong>{ord.order_number}</strong>
                        </td>
                        <td>
                          <div>{ord.customer_name}</div>
                          <small className="text-muted">{ord.customer_email}</small>
                        </td>
                        <td>{formatINR(ord.total_amount)}</td>
                        <td>
                          <span className={`status-pill status-${ord.order_status.toLowerCase().replace(/\s+/g, '-')}`}>
                            {ord.order_status}
                          </span>
                        </td>
                        <td>{new Date(ord.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center text-muted">
                        No orders recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Low Stock Alerts Panel */}
          <div className="admin-panel-card">
            <div className="panel-header-row">
              <h2 className="panel-title">Inventory Alerts (Stock &lt; 10)</h2>
              <Link to="/admin/products" className="panel-link">
                Catalog Inventory →
              </Link>
            </div>

            <div className="low-stock-list">
              {data.lowStock.length > 0 ? (
                data.lowStock.map((prod) => (
                  <div key={prod.id} className="low-stock-item">
                    <div className="low-stock-meta">
                      <span className="low-stock-name">{prod.name}</span>
                      <span className="low-stock-price">{formatINR(prod.selling_price)}</span>
                    </div>
                    <span className="low-stock-badge">
                      {prod.stock_quantity === 0 ? 'Out of Stock' : `Only ${prod.stock_quantity} left`}
                    </span>
                  </div>
                ))
              ) : (
                <p className="all-stock-healthy">✓ All active products have healthy stock levels (&ge; 10 units).</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
