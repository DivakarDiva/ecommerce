/**
 * ShopSphere - Admin Product Management Page
 * Complete catalog administration: Add, Edit, Delete, Stock update, and Price management.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';
import Pagination from '../../components/Pagination';
import { formatINR } from '../../utils/currency';

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalProducts: 0, limit: 15 });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modal State for Add / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    short_description: '',
    original_price: '',
    discount_percentage: '0',
    category_id: '',
    brand_id: '',
    stock_quantity: '10',
    is_featured: false,
    is_trending: false,
    is_bestseller: false,
    imageUrl: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const { success, error } = useToast();

  // Load Categories & Brands
  useEffect(() => {
    async function loadMeta() {
      try {
        const [cRes, bRes] = await Promise.all([
          productService.getCategories(),
          productService.getBrands()
        ]);
        if (cRes.success) setCategories(cRes.categories);
        if (bRes.success) setBrands(bRes.brands);
      } catch (err) {
        console.error(err);
      }
    }
    loadMeta();
  }, []);

  // Fetch Products
  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getProducts({ page, limit: 15, search: search.trim() || undefined });
      if (res.success) {
        setProducts(res.products);
        setPagination(res.pagination);
      }
    } catch (err) {
      error(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, search, error]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setForm({
      name: '',
      description: '',
      short_description: '',
      original_price: '',
      discount_percentage: '0',
      category_id: categories[0]?.id || '1',
      brand_id: brands[0]?.id || '1',
      stock_quantity: '25',
      is_featured: false,
      is_trending: false,
      is_bestseller: false,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      description: p.description,
      short_description: p.short_description || '',
      original_price: String(p.original_price),
      discount_percentage: String(p.discount_percentage || '0'),
      category_id: String(p.category_id),
      brand_id: String(p.brand_id),
      stock_quantity: String(p.stock_quantity),
      is_featured: Boolean(p.is_featured),
      is_trending: Boolean(p.is_trending),
      is_bestseller: Boolean(p.is_bestseller),
      imageUrl: (Array.isArray(p.images) && p.images[0]) ? p.images[0] : ''
    });
    setModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from store catalog?`)) return;
    try {
      const res = await adminService.deleteProduct(id);
      if (res.success) {
        success('Product removed from catalog.');
        loadProducts();
      }
    } catch (err) {
      error(err.message || 'Failed to delete product.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        short_description: form.short_description || undefined,
        original_price: form.original_price,
        discount_percentage: form.discount_percentage,
        category_id: form.category_id,
        brand_id: form.brand_id,
        stock_quantity: form.stock_quantity,
        is_featured: form.is_featured,
        is_trending: form.is_trending,
        is_bestseller: form.is_bestseller,
        images: form.imageUrl ? [form.imageUrl] : undefined
      };

      if (editingProduct) {
        await adminService.updateProduct(editingProduct.id, payload);
        success('Product updated successfully!');
      } else {
        await adminService.createProduct(payload);
        success('New product created successfully!');
      }

      setModalOpen(false);
      loadProducts();
    } catch (err) {
      error(err.message || 'Error saving product.');
    } finally {
      setSubmitting(false);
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
              <span>Catalog Products</span>
            </div>
            <h1 className="admin-page-title">Manage Products</h1>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
            + Add New Product
          </button>
        </div>

        {/* Search Toolbar */}
        <div className="admin-toolbar-card">
          <input
            type="text"
            placeholder="Search products by title or keywords..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="admin-search-input"
          />
        </div>

        {/* Products Table */}
        <div className="admin-table-card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Brand</th>
                  <th>Original Price</th>
                  <th>Discount</th>
                  <th>Selling Price</th>
                  <th>Stock</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="text-center">
                      Loading products...
                    </td>
                  </tr>
                ) : products.length > 0 ? (
                  products.map((p) => {
                    const img = Array.isArray(p.images) && p.images[0] ? p.images[0] : '';
                    return (
                      <tr key={p.id}>
                        <td className="item-prod-cell">
                          <img
                            src={img || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=80'}
                            alt={p.name}
                            className="table-thumb"
                          />
                          <div>
                            <strong>{p.name}</strong>
                            <div className="table-badges-row">
                              {p.is_featured === 1 && <span className="admin-mini-badge">Featured</span>}
                              {p.is_trending === 1 && <span className="admin-mini-badge">Trending</span>}
                              {p.is_bestseller === 1 && <span className="admin-mini-badge">Bestseller</span>}
                            </div>
                          </div>
                        </td>
                        <td>{p.category_name || '-'}</td>
                        <td>{p.brand_name || '-'}</td>
                        <td>{formatINR(p.original_price)}</td>
                        <td>{parseFloat(p.discount_percentage || 0)}%</td>
                        <td>
                          <strong>{formatINR(p.selling_price)}</strong>
                        </td>
                        <td>
                          <span className={`stock-status-pill ${p.stock_quantity < 10 ? 'stock-low' : 'stock-ok'}`}>
                            {p.stock_quantity} units
                          </span>
                        </td>
                        <td className="text-right table-action-btns">
                          <button
                            type="button"
                            className="btn-admin-edit"
                            onClick={() => handleOpenEdit(p)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-admin-delete"
                            onClick={() => handleDelete(p.id, p.name)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center text-muted">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-box modal-lg">
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product to Store'}</h3>
              <button type="button" className="btn-modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                  className="form-control"
                />
              </div>

              <div className="form-row two-cols">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    required
                    className="form-control"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Brand *</label>
                  <select
                    value={form.brand_id}
                    onChange={(e) => setForm({ ...form, brand_id: e.target.value })}
                    required
                    className="form-control"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row three-cols">
                <div className="form-group">
                  <label>Original Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.original_price}
                    onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label>Discount Percentage (%)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    value={form.discount_percentage}
                    onChange={(e) => setForm({ ...form, discount_percentage: e.target.value })}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Product Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label>Short Description (Bullet highlights)</label>
                <input
                  type="text"
                  placeholder="e.g. Active noise cancellation, 30hr battery life"
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label>Full Detailed Description *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Write complete product specifications..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-control"
                ></textarea>
              </div>

              <div className="form-row three-cols">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  Featured Item
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.is_trending}
                    onChange={(e) => setForm({ ...form, is_trending: e.target.checked })}
                  />
                  Trending Drop
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.is_bestseller}
                    onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })}
                  />
                  Bestseller
                </label>
              </div>

              <div className="modal-footer-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
