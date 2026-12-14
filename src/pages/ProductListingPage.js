/**
 * ShopSphere - Product Listing Page
 * Complete server-side product discovery with multi-faceted database filtering,
 * keyword search, sorting, active filter chips, and server-side pagination.
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import Pagination from '../components/Pagination';
import { ProductListSkeleton } from '../components/LoadingSkeleton';
import { productService } from '../services/productService';

const ProductListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
    limit: 12
  });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Extract query parameters from URL
  const activeFilters = {
    page: searchParams.get('page') || '1',
    limit: searchParams.get('limit') || '12',
    category: searchParams.get('category') || undefined,
    brand: searchParams.get('brand') || undefined,
    min_price: searchParams.get('min_price') || undefined,
    max_price: searchParams.get('max_price') || undefined,
    rating: searchParams.get('rating') || undefined,
    discount: searchParams.get('discount') || undefined,
    in_stock: searchParams.get('in_stock') || undefined,
    search: searchParams.get('search') || undefined,
    sort: searchParams.get('sort') || 'newest'
  };

  // Load categories and brands metadata
  useEffect(() => {
    async function loadMeta() {
      try {
        const [catsRes, brandsRes] = await Promise.all([
          productService.getCategories(),
          productService.getBrands()
        ]);
        if (catsRes.success && catsRes.categories) setCategories(catsRes.categories);
        if (brandsRes.success && brandsRes.brands) setBrands(brandsRes.brands);
      } catch (err) {
        console.error('[Meta Load Error]', err);
      }
    }
    loadMeta();
  }, []);

  // Fetch paginated products matching current filters from MySQL backend
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productService.getProducts(activeFilters);
      if (data.success) {
        setProducts(data.products || []);
        setPagination(data.pagination || {});
      }
    } catch (err) {
      console.error('[Product Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchProducts]);

  // Update query params in URL
  const updateFilters = (newParams) => {
    const updated = new URLSearchParams(searchParams);

    Object.keys(newParams).forEach((key) => {
      const val = newParams[key];
      if (val === undefined || val === null || val === '' || val === 'all') {
        updated.delete(key);
      } else {
        updated.set(key, val);
      }
    });

    // Reset to page 1 whenever filters or search change (except when page itself is explicitly changed)
    if (!newParams.page) {
      updated.set('page', '1');
    }

    setSearchParams(updated);
  };

  const handlePageChange = (newPage) => {
    updateFilters({ page: String(newPage) });
  };

  const handleSortChange = (e) => {
    updateFilters({ sort: e.target.value });
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleClearSearch = () => {
    updateFilters({ search: undefined });
  };

  const removeFilterKey = (key) => {
    updateFilters({ [key]: undefined });
  };

  // Active filter badge labels
  const getCategoryName = (slug) => {
    const found = categories.find((c) => c.slug === slug);
    return found ? found.name : slug;
  };

  const getBrandName = (slug) => {
    const found = brands.find((b) => b.slug === slug);
    return found ? found.name : slug;
  };

  return (
    <div className="product-listing-page">
      <div className="listing-container">
        {/* Mobile Filter Toggle Button */}
        <div className="mobile-filter-bar">
          <button
            type="button"
            className="btn-mobile-filter"
            onClick={() => setMobileFilterOpen(true)}
          >
            ⚙ Filters {pagination.totalProducts ? `(${pagination.totalProducts})` : ''}
          </button>
          <div className="sort-dropdown-wrap">
            <select
              value={activeFilters.sort}
              onChange={handleSortChange}
              className="sort-select"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="discount">Biggest Discount %</option>
            </select>
          </div>
        </div>

        <div className="listing-layout">
          {/* Filter Sidebar */}
          <FilterSidebar
            categories={categories}
            brands={brands}
            activeFilters={activeFilters}
            onFilterChange={updateFilters}
            onResetFilters={handleResetFilters}
            isOpen={mobileFilterOpen}
            onCloseMobile={() => setMobileFilterOpen(false)}
          />

          {/* Main Product Catalog Area */}
          <main className="listing-main">
            {/* Top Toolbar */}
            <div className="listing-toolbar">
              <div className="toolbar-info">
                <h1 className="listing-heading">
                  {activeFilters.category
                    ? getCategoryName(activeFilters.category)
                    : activeFilters.search
                    ? `Search results for "${activeFilters.search}"`
                    : 'All Products'}
                </h1>
                <p className="toolbar-count">
                  {loading
                    ? 'Loading inventory...'
                    : `Showing ${pagination.totalProducts} product${pagination.totalProducts === 1 ? '' : 's'}`}
                </p>
              </div>

              {/* Desktop Sorting Dropdown */}
              <div className="desktop-sort-wrap">
                <label htmlFor="desktop-sort-select" className="sort-label">
                  Sort By:
                </label>
                <select
                  id="desktop-sort-select"
                  value={activeFilters.sort}
                  onChange={handleSortChange}
                  className="sort-select"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="discount">Biggest Discount %</option>
                </select>
              </div>
            </div>

            {/* Active Filters Pill Chips */}
            {(activeFilters.category ||
              activeFilters.brand ||
              activeFilters.min_price ||
              activeFilters.max_price ||
              activeFilters.rating ||
              activeFilters.discount ||
              activeFilters.in_stock ||
              activeFilters.search) && (
              <div className="active-filter-chips">
                <span className="chips-title">Active Filters:</span>

                {activeFilters.search && (
                  <span className="filter-chip">
                    Keyword: "{activeFilters.search}"
                    <button type="button" onClick={handleClearSearch}>✕</button>
                  </span>
                )}

                {activeFilters.category && (
                  <span className="filter-chip">
                    Category: {getCategoryName(activeFilters.category)}
                    <button type="button" onClick={() => removeFilterKey('category')}>✕</button>
                  </span>
                )}

                {activeFilters.brand && (
                  <span className="filter-chip">
                    Brand: {getBrandName(activeFilters.brand)}
                    <button type="button" onClick={() => removeFilterKey('brand')}>✕</button>
                  </span>
                )}

                {(activeFilters.min_price || activeFilters.max_price) && (
                  <span className="filter-chip">
                    Price: ${activeFilters.min_price || '0'} - ${activeFilters.max_price || '∞'}
                    <button
                      type="button"
                      onClick={() => updateFilters({ min_price: undefined, max_price: undefined })}
                    >
                      ✕
                    </button>
                  </span>
                )}

                {activeFilters.rating && (
                  <span className="filter-chip">
                    Rating: {activeFilters.rating}★ & Above
                    <button type="button" onClick={() => removeFilterKey('rating')}>✕</button>
                  </span>
                )}

                {activeFilters.discount && (
                  <span className="filter-chip">
                    Discount: {activeFilters.discount}%+ Off
                    <button type="button" onClick={() => removeFilterKey('discount')}>✕</button>
                  </span>
                )}

                {activeFilters.in_stock && (
                  <span className="filter-chip">
                    In Stock Only
                    <button type="button" onClick={() => removeFilterKey('in_stock')}>✕</button>
                  </span>
                )}

                <button
                  type="button"
                  className="btn-clear-all-chips"
                  onClick={handleResetFilters}
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Products Grid / Skeletons / Empty State */}
            {loading ? (
              <ProductListSkeleton count={8} />
            ) : products.length > 0 ? (
              <>
                <div className="products-grid">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Server-Side Pagination */}
                <Pagination
                  pagination={pagination}
                  onPageChange={handlePageChange}
                />
              </>
            ) : (
              <div className="empty-catalog-state">
                <div className="empty-icon">🔍</div>
                <h3>No products found</h3>
                <p>We couldn't find any products matching your specific filters or search keywords.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleResetFilters}
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProductListingPage;
