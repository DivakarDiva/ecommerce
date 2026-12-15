/**
 * ShopSphere - Admin User Management Page
 * Inspect registered customers, total orders placed, revenue spent, and manage account status.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import Pagination from '../../components/Pagination';
import { formatINR } from '../../utils/currency';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalUsers: 0, limit: 20 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const { success, error } = useToast();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers({
        page,
        limit: 20,
        search: search.trim() || undefined
      });

      if (res.success) {
        setUsers(res.users);
        setPagination(res.pagination);
      }
    } catch (err) {
      error(err.message || 'Failed to load user accounts.');
    } finally {
      setLoading(false);
    }
  }, [page, search, error]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    const confirmAction = window.confirm(
      `Are you sure you want to change ${user.name}'s account status to "${nextStatus}"?`
    );
    if (!confirmAction) return;

    try {
      const res = await adminService.updateUserStatus(user.id, nextStatus);
      if (res.success) {
        success(res.message || `User status changed to ${nextStatus}.`);
        loadUsers();
      }
    } catch (err) {
      error(err.message || 'Failed to update user status.');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        {/* Header Bar */}
        <div className="admin-header-row">
          <div>
            <div className="admin-nav-crumbs">
              <Link to="/admin">Dashboard</Link>
              <span>/</span>
              <span>Customer Accounts</span>
            </div>
            <h1 className="admin-page-title">Manage Registered Customers</h1>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="admin-toolbar-card">
          <input
            type="text"
            placeholder="Search customers by name, email, or mobile..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="admin-search-input"
          />
        </div>

        {/* Users Table */}
        <div className="admin-table-card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact Info</th>
                  <th>Orders Placed</th>
                  <th>Delivered Spent</th>
                  <th>Account Status</th>
                  <th>Member Since</th>
                  <th className="text-right">Account Control</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center">
                      Loading customer records...
                    </td>
                  </tr>
                ) : users.length > 0 ? (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td className="item-prod-cell">
                        <div className="table-avatar-circle">
                          {u.avatar ? (
                            <img src={u.avatar} alt={u.name} />
                          ) : (
                            <span>{u.name ? u.name.charAt(0).toUpperCase() : 'U'}</span>
                          )}
                        </div>
                        <div>
                          <strong>{u.name}</strong>
                          <div className="table-sub-detail">{u.email}</div>
                        </div>
                      </td>
                      <td>{u.phone || <span className="text-muted">Not specified</span>}</td>
                      <td>
                        <span className="items-count-badge">{u.total_orders || 0} orders</span>
                      </td>
                      <td>
                        <strong>{formatINR(u.total_spent || 0)}</strong>
                      </td>
                      <td>
                        <span className={`status-pill status-${u.status}`}>
                          {u.status.toUpperCase()}
                        </span>
                      </td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          className={`btn-status-toggle ${u.status === 'active' ? 'btn-suspend' : 'btn-activate'}`}
                          onClick={() => handleToggleStatus(u)}
                        >
                          {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">
                      No customer accounts found.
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
              totalProducts: pagination.totalUsers,
              limit: pagination.limit
            }}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminUsersPage;
