/**
 * ShopSphere - Advanced Filter Sidebar Component
 * Connected to MySQL database backend filters: Category, Brand, Price range, Rating, Discount & Stock.
 */

import React, { useState } from 'react';

const FilterSidebar = ({
  categories = [],
  brands = [],
  activeFilters = {},
  onFilterChange,
  onResetFilters,
  isOpen = false,
  onCloseMobile
}) => {
  const [minPriceInput, setMinPriceInput] = useState(activeFilters.min_price || '');
  const [maxPriceInput, setMaxPriceInput] = useState(activeFilters.max_price || '');

  const handlePriceApply = (e) => {
    e.preventDefault();
    onFilterChange({
      min_price: minPriceInput || undefined,
      max_price: maxPriceInput || undefined
    });
  };

  const handlePriceClear = () => {
    setMinPriceInput('');
    setMaxPriceInput('');
    onFilterChange({ min_price: undefined, max_price: undefined });
  };

  const hasActiveFilters = Boolean(
    activeFilters.category ||
    activeFilters.brand ||
    activeFilters.min_price ||
    activeFilters.max_price ||
    activeFilters.rating ||
    activeFilters.discount ||
    activeFilters.in_stock ||
    activeFilters.search
  );

  return (
    <aside className={`filter-sidebar ${isOpen ? 'sidebar-open-mobile' : ''}`}>
      {/* Sidebar Header */}
      <div className="filter-header">
        <h3 className="filter-title">Filters</h3>
        {hasActiveFilters && (
          <button type="button" className="btn-reset-filters" onClick={onResetFilters}>
            Reset All
          </button>
        )}
        {onCloseMobile && (
          <button type="button" className="btn-close-sidebar" onClick={onCloseMobile}>
            ✕
          </button>
        )}
      </div>

      {/* 1. Category Filter */}
      <div className="filter-section">
        <h4 className="filter-section-title">Categories</h4>
        <div className="filter-options-list">
          <label className="filter-radio-item">
            <input
              type="radio"
              name="category"
              checked={!activeFilters.category || activeFilters.category === 'all'}
              onChange={() => onFilterChange({ category: undefined })}
            />
            <span className="filter-label-text">All Categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="filter-radio-item">
              <input
                type="radio"
                name="category"
                checked={activeFilters.category === cat.slug}
                onChange={() => onFilterChange({ category: cat.slug })}
              />
              <span className="filter-label-text">{cat.name}</span>
              {cat.product_count !== undefined && (
                <span className="filter-count">({cat.product_count})</span>
              )}
            </label>
          ))}
        </div>
      </div>

      {/* 2. Brand Filter */}
      <div className="filter-section">
        <h4 className="filter-section-title">Brands</h4>
        <div className="filter-options-list">
          <label className="filter-radio-item">
            <input
              type="radio"
              name="brand"
              checked={!activeFilters.brand || activeFilters.brand === 'all'}
              onChange={() => onFilterChange({ brand: undefined })}
            />
            <span className="filter-label-text">All Brands</span>
          </label>
          {brands.map((b) => (
            <label key={b.id} className="filter-radio-item">
              <input
                type="radio"
                name="brand"
                checked={activeFilters.brand === b.slug}
                onChange={() => onFilterChange({ brand: b.slug })}
              />
              <span className="filter-label-text">{b.name}</span>
              {b.product_count !== undefined && (
                <span className="filter-count">({b.product_count})</span>
              )}
            </label>
          ))}
        </div>
      </div>

      {/* 3. Price Range Filter */}
      <div className="filter-section">
        <h4 className="filter-section-title">Price Range (₹)</h4>
        <form onSubmit={handlePriceApply} className="price-filter-form">
          <div className="price-inputs-row">
            <input
              type="number"
              min="0"
              placeholder="Min"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="price-input"
            />
            <span className="price-separator">-</span>
            <input
              type="number"
              min="0"
              placeholder="Max"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="price-input"
            />
          </div>
          <div className="price-actions-row">
            <button type="submit" className="btn-apply-price">
              Apply
            </button>
            {(activeFilters.min_price || activeFilters.max_price) && (
              <button type="button" className="btn-clear-price" onClick={handlePriceClear}>
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {/* 4. Customer Rating Filter */}
      <div className="filter-section">
        <h4 className="filter-section-title">Customer Rating</h4>
        <div className="filter-options-list">
          {[4, 3, 2].map((stars) => (
            <label key={stars} className="filter-radio-item">
              <input
                type="radio"
                name="rating"
                checked={activeFilters.rating === String(stars)}
                onChange={() =>
                  onFilterChange({
                    rating: activeFilters.rating === String(stars) ? undefined : String(stars)
                  })
                }
              />
              <span className="filter-label-text rating-stars-label">
                {'★'.repeat(stars)}
                {'☆'.repeat(5 - stars)} & Up
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 5. Discount Percentage Filter */}
      <div className="filter-section">
        <h4 className="filter-section-title">Discount</h4>
        <div className="filter-options-list">
          {[10, 20, 30].map((pct) => (
            <label key={pct} className="filter-radio-item">
              <input
                type="radio"
                name="discount"
                checked={activeFilters.discount === String(pct)}
                onChange={() =>
                  onFilterChange({
                    discount: activeFilters.discount === String(pct) ? undefined : String(pct)
                  })
                }
              />
              <span className="filter-label-text">{pct}% or more</span>
            </label>
          ))}
        </div>
      </div>

      {/* 6. Stock Availability */}
      <div className="filter-section">
        <h4 className="filter-section-title">Availability</h4>
        <label className="filter-checkbox-item">
          <input
            type="checkbox"
            checked={activeFilters.in_stock === 'true' || activeFilters.in_stock === true}
            onChange={(e) =>
              onFilterChange({ in_stock: e.target.checked ? 'true' : undefined })
            }
          />
          <span className="filter-label-text">In Stock Only</span>
        </label>
      </div>
    </aside>
  );
};

export default FilterSidebar;
