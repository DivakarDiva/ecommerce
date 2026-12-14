/**
 * ShopSphere - User Profile & Saved Addresses Page
 * View and update profile, contact information, manage addresses, and access orders.
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { Link } from 'react-router-dom';

const ProfilePage = () => {
  const { user, updateProfile, logout } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'addresses'

  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Addresses State
  const [addresses, setAddresses] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    full_name: '',
    phone: '',
    address_line: '',
    city: '',
    state: '',
    pin_code: '',
    is_default: false
  });
  const [addingAddress, setAddingAddress] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  // Load addresses
  const loadAddresses = async () => {
    try {
      const res = await authService.getAddresses();
      if (res.success && res.addresses) {
        setAddresses(res.addresses);
      }
    } catch (err) {
      console.error('[Load addresses error]', err);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({ name, phone, avatar });
    } catch {
      // Error handled in auth context
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddingAddress(true);
    try {
      const res = await authService.addAddress(newAddr);
      if (res.success) {
        success('Address added successfully!');
        setShowAddModal(false);
        setNewAddr({
          full_name: '',
          phone: '',
          address_line: '',
          city: '',
          state: '',
          pin_code: '',
          is_default: false
        });
        loadAddresses();
      }
    } catch (err) {
      error(err.message || 'Failed to add address.');
    } finally {
      setAddingAddress(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      const res = await authService.deleteAddress(id);
      if (res.success) {
        success('Address removed.');
        loadAddresses();
      }
    } catch (err) {
      error(err.message || 'Failed to delete address.');
    }
  };

  const handleSetDefaultAddress = async (addr) => {
    try {
      await authService.updateAddress(addr.id, { ...addr, is_default: true });
      success('Default delivery address updated.');
      loadAddresses();
    } catch (err) {
      error(err.message || 'Failed to update default address.');
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Profile Sidebar */}
        <aside className="profile-sidebar">
          <div className="profile-user-card">
            <div className="profile-avatar-wrapper">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="profile-avatar-lg" />
              ) : (
                <div className="profile-avatar-placeholder-lg">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
            </div>
            <h2 className="profile-user-name">{user?.name}</h2>
            <p className="profile-user-email">{user?.email}</p>
            {user?.role === 'admin' && (
              <span className="profile-admin-badge">Admin Privileges</span>
            )}
          </div>

          <nav className="profile-nav-menu">
            <button
              type="button"
              className={`profile-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              👤 Personal Information
            </button>
            <button
              type="button"
              className={`profile-nav-item ${activeTab === 'addresses' ? 'active' : ''}`}
              onClick={() => setActiveTab('addresses')}
            >
              📍 Saved Delivery Addresses
            </button>
            <Link to="/my-orders" className="profile-nav-item">
              📦 Order History
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin" className="profile-nav-item admin-tab">
                📊 Admin Dashboard
              </Link>
            )}
            <button type="button" className="profile-nav-item logout-tab" onClick={logout}>
              🚪 Sign Out
            </button>
          </nav>
        </aside>

        {/* Profile Content Area */}
        <main className="profile-main-content">
          {activeTab === 'profile' && (
            <div className="content-card">
              <h1 className="content-card-title">Personal Information</h1>
              <p className="content-card-subtitle">
                Manage your profile details and contact number used for Cash on Delivery orders.
              </p>

              <form onSubmit={handleProfileSubmit} className="profile-edit-form">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address (Read-only)</label>
                  <input
                    id="email"
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="form-control disabled-input"
                  />
                  <small className="form-hint">Email address is linked to your primary login account.</small>
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Contact Mobile Number</label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="e.g. +1 555-0199"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-control"
                  />
                  <small className="form-hint">Delivery agents will call this number prior to arrival.</small>
                </div>

                <div className="form-group">
                  <label htmlFor="avatar">Profile Avatar URL</label>
                  <input
                    id="avatar"
                    type="url"
                    placeholder="https://..."
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                    className="form-control"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingProfile}
                >
                  {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="content-card">
              <div className="addresses-header-row">
                <div>
                  <h1 className="content-card-title">Saved Delivery Addresses</h1>
                  <p className="content-card-subtitle">
                    Quickly select an address during Cash on Delivery checkout.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowAddModal(true)}
                >
                  + Add New Address
                </button>
              </div>

              {/* Add Address Form Card */}
              {showAddModal && (
                <div className="add-address-form-box">
                  <h3>Add New Shipping Destination</h3>
                  <form onSubmit={handleAddAddress}>
                    <div className="form-row two-cols">
                      <div className="form-group">
                        <label>Recipient Full Name *</label>
                        <input
                          type="text"
                          required
                          value={newAddr.full_name}
                          onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                          className="form-control"
                        />
                      </div>
                      <div className="form-group">
                        <label>Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={newAddr.phone}
                          onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                          className="form-control"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Street Address / Apartment *</label>
                      <input
                        type="text"
                        required
                        value={newAddr.address_line}
                        onChange={(e) => setNewAddr({ ...newAddr, address_line: e.target.value })}
                        className="form-control"
                      />
                    </div>

                    <div className="form-row three-cols">
                      <div className="form-group">
                        <label>City *</label>
                        <input
                          type="text"
                          required
                          value={newAddr.city}
                          onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                          className="form-control"
                        />
                      </div>
                      <div className="form-group">
                        <label>State *</label>
                        <input
                          type="text"
                          required
                          value={newAddr.state}
                          onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                          className="form-control"
                        />
                      </div>
                      <div className="form-group">
                        <label>PIN Code *</label>
                        <input
                          type="text"
                          required
                          value={newAddr.pin_code}
                          onChange={(e) => setNewAddr({ ...newAddr, pin_code: e.target.value })}
                          className="form-control"
                        />
                      </div>
                    </div>

                    <div className="form-checkbox-row">
                      <input
                        type="checkbox"
                        id="default_chk"
                        checked={newAddr.is_default}
                        onChange={(e) => setNewAddr({ ...newAddr, is_default: e.target.checked })}
                      />
                      <label htmlFor="default_chk">Set as default delivery address</label>
                    </div>

                    <div className="modal-buttons-row">
                      <button type="submit" className="btn btn-primary" disabled={addingAddress}>
                        {addingAddress ? 'Saving...' : 'Save Address'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowAddModal(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Addresses Grid */}
              <div className="addresses-grid">
                {addresses.length > 0 ? (
                  addresses.map((addr) => (
                    <div key={addr.id} className={`address-card ${addr.is_default ? 'default-card' : ''}`}>
                      <div className="address-top-row">
                        <strong>{addr.full_name}</strong>
                        {addr.is_default ? (
                          <span className="default-pill">Default</span>
                        ) : (
                          <button
                            type="button"
                            className="btn-make-default"
                            onClick={() => handleSetDefaultAddress(addr)}
                          >
                            Set Default
                          </button>
                        )}
                      </div>
                      <p className="address-text">{addr.address_line}</p>
                      <p className="address-text">
                        {addr.city}, {addr.state} - {addr.pin_code}
                      </p>
                      <p className="address-phone">Mobile: {addr.phone}</p>

                      <div className="address-card-actions">
                        <button
                          type="button"
                          className="btn-delete-addr"
                          onClick={() => handleDeleteAddress(addr.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-addresses-notice">No saved addresses yet. Click "+ Add New Address" above.</p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProfilePage;
