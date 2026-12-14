/**
 * ShopSphere - Home Page
 * Displays HeroBanner, Category Grid, Curated Sections (Featured, Trending, Best Sellers),
 * Special Offers & Discounts, and promotional banners.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroBanner from '../components/HeroBanner';
import ProductCard from '../components/ProductCard';
import { ProductListSkeleton } from '../components/LoadingSkeleton';
import { productService } from '../services/productService';

const HomePage = () => {
  const [collections, setCollections] = useState({
    featured: [],
    trending: [],
    bestSellers: [],
    newArrivals: []
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        const [collectionsRes, categoriesRes] = await Promise.all([
          productService.getCuratedCollections(),
          productService.getCategories()
        ]);

        if (isMounted) {
          if (collectionsRes.success && collectionsRes.collections) {
            setCollections(collectionsRes.collections);
          }
          if (categoriesRes.success && categoriesRes.categories) {
            setCategories(categoriesRes.categories);
          }
        }
      } catch (err) {
        console.error('[HomePage Fetch Error]', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="home-page">
      {/* 1. Hero Banner */}
      <HeroBanner />

      {/* 2. Top Categories Showcase */}
      <section className="section-container categories-showcase-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Explore thousands of premium products across top departments</p>
          </div>
          <Link to="/products" className="section-view-all">
            View All Categories →
          </Link>
        </div>

        <div className="category-cards-grid">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="category-card"
            >
              <div className="category-image-wrap">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=80'}
                  alt={cat.name}
                  loading="lazy"
                />
              </div>
              <div className="category-card-overlay">
                <h3 className="category-card-name">{cat.name}</h3>
                <span className="category-card-count">
                  {cat.product_count !== undefined ? `${cat.product_count} Products` : 'Explore'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <div className="section-pill">HANDPICKED FOR YOU</div>
            <h2 className="section-title">Featured Products</h2>
            <p className="section-subtitle">Top curated gear engineered with exceptional craftsmanship</p>
          </div>
          <Link to="/products" className="section-view-all">
            Browse All →
          </Link>
        </div>

        {loading ? (
          <ProductListSkeleton count={4} />
        ) : (
          <div className="products-grid">
            {collections.featured.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Promotional Banner */}
      <section className="section-container">
        <div className="promo-banner">
          <div className="promo-text-wrap">
            <span className="promo-tag">EXCLUSIVE PROMOTION</span>
            <h2 className="promo-title">Upgrade Your Tech Arsenal with Up to 25% Off</h2>
            <p className="promo-description">
              Enjoy flagship headphones, gaming laptops, and 4K displays. Every order backed by our verified Cash on Delivery guarantee.
            </p>
            <Link to="/products?category=electronics" className="btn btn-primary btn-large">
              Shop Tech Deals Now
            </Link>
          </div>
          <div className="promo-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
              alt="Tech Promo"
            />
          </div>
        </div>
      </section>

      {/* 5. Trending Products */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <div className="section-pill">WHAT EVERYONE IS TALKING ABOUT</div>
            <h2 className="section-title">Trending This Week</h2>
            <p className="section-subtitle">Most viewed and reviewed products by our customer community</p>
          </div>
          <Link to="/products?sort=popular" className="section-view-all">
            See All Trending →
          </Link>
        </div>

        {loading ? (
          <ProductListSkeleton count={4} />
        ) : (
          <div className="products-grid">
            {collections.trending.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Best Sellers & New Arrivals Showcase */}
      <section className="section-container">
        <div className="section-header">
          <div>
            <div className="section-pill">ALL-TIME FAVORITES</div>
            <h2 className="section-title">Best-Selling Essentials</h2>
            <p className="section-subtitle">Tried, tested, and loved by thousands of happy shoppers</p>
          </div>
          <Link to="/products?sort=popular" className="section-view-all">
            Shop Best Sellers →
          </Link>
        </div>

        {loading ? (
          <ProductListSkeleton count={4} />
        ) : (
          <div className="products-grid">
            {collections.bestSellers.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 7. Why ShopSphere Value Cards */}
      <section className="section-container value-props-section">
        <div className="value-cards-grid">
          <div className="value-card">
            <div className="value-icon-box">💵</div>
            <h3>100% Cash on Delivery</h3>
            <p>Pay cash when the courier rings your bell. Inspect package exterior before payment.</p>
          </div>
          <div className="value-card">
            <div className="value-icon-box">🚚</div>
            <h3>Fast Free Doorstep Delivery</h3>
            <p>Orders over $50 qualify for automated free priority courier shipping nationwide.</p>
          </div>
          <div className="value-card">
            <div className="value-icon-box">⚡</div>
            <h3>Easy Order Management</h3>
            <p>Track order lifecycle step-by-step from Confirmation to Shipped and Out for Delivery.</p>
          </div>
          <div className="value-card">
            <div className="value-icon-box">🌟</div>
            <h3>Verified Authentic Brands</h3>
            <p>Apple, Samsung, Sony, Nike, Adidas, Philips, Dell, Puma—all 100% guaranteed genuine.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
