import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, Truck, Headphones, RotateCcw, Star } from 'lucide-react';
import { productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';

const Home = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const catalogTarget = isAuthenticated && !isAdmin ? '/dashboard' : '/products';
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [popularProducts, setPopularProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [cats, featured, allProds] = await Promise.all([
          productAPI.getCategories(),
          productAPI.getProducts({ featured: true }),
          productAPI.getProducts(),
        ]);
        setCategories(cats);
        setFeaturedProducts(featured.slice(0, 4));
        setPopularProducts(allProds.slice(0, 8));
      } catch (err) {
        console.error('Home data load failed:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div className="public-homepage">
      {/* 1. Hero Section - Deep Charcoal & Champagne Gold */}
      <section className="home-luxury-hero">
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '640px' }}>
            <div className="hero-gold-pill">
              <Sparkles size={14} className="gold-icon" />
              <span>Next-Generation Online Shopping</span>
            </div>
            
            <h1 className="hero-luxury-heading">
              Shop Smarter, Live Better with <span className="brand-gold">ShopEase</span>
            </h1>

            <p className="hero-luxury-description">
              Explore an exquisite collection of premium electronics, self-care formulations, curated home aesthetics, stationery, and bespoke accessories.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to={catalogTarget} className="btn btn-luxury-primary btn-lg">
                <span>Start Shopping</span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/products?category=electronics" className="btn btn-luxury-outline btn-lg">
                View Electronics
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative subtle gold glow */}
        <div className="hero-gold-glow" aria-hidden="true" />
      </section>

      {/* 2. Value Proposition / Feature Bar */}
      <section className="home-feature-bar">
        <div className="container">
          <div className="feature-bar-grid">
            <div className="feature-bar-item">
              <div className="feature-icon-box">
                <Truck size={22} className="gold-icon" />
              </div>
              <div>
                <h4 className="feature-item-title">Fast & Reliable Delivery</h4>
                <p className="feature-item-desc">Complimentary shipping on orders</p>
              </div>
            </div>

            <div className="feature-bar-item">
              <div className="feature-icon-box">
                <ShieldCheck size={22} className="gold-icon" />
              </div>
              <div>
                <h4 className="feature-item-title">Secure Checkout</h4>
                <p className="feature-item-desc">Encrypted simulated checkout</p>
              </div>
            </div>

            <div className="feature-bar-item">
              <div className="feature-icon-box">
                <RotateCcw size={22} className="gold-icon" />
              </div>
              <div>
                <h4 className="feature-item-title">Easy Order Tracking</h4>
                <p className="feature-item-desc">Real-time status updates</p>
              </div>
            </div>

            <div className="feature-bar-item">
              <div className="feature-icon-box">
                <Headphones size={22} className="gold-icon" />
              </div>
              <div>
                <h4 className="feature-item-title">Dedicated Support</h4>
                <p className="feature-item-desc">24/7 personalized concierge</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shop by Category */}
      <section className="home-categories-section">
        <div className="container">
          <div className="home-section-header">
            <div>
              <span className="section-pretitle">Explore Collections</span>
              <h2 className="luxury-section-title">Shop by Category</h2>
            </div>
            <Link to={catalogTarget} className="luxury-link-arrow">
              <span>View All</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="home-categories-grid">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Products Section - 4 cards per row */}
      {featuredProducts.length > 0 && (
        <section className="home-featured-section">
          <div className="container">
            <div className="home-section-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Star size={20} fill="#D6A441" stroke="#D6A441" />
                <div>
                  <span className="section-pretitle">Handpicked</span>
                  <h2 className="luxury-section-title">Featured Products</h2>
                </div>
              </div>
              <Link to={catalogTarget} className="luxury-link-arrow">
                <span>Browse Catalog</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="products-grid-4col">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} hideViewDetails={true} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Popular & New Arrivals Section - 4 cards per row */}
      <section className="home-popular-section">
        <div className="container">
          <div className="home-section-centered-header">
            <span className="section-pretitle">Trending Now</span>
            <h2 className="luxury-section-title">Popular Arrivals</h2>
            <p className="section-subtitle">
              Customer favorites crafted with superior craftsmanship and verified quality.
            </p>
          </div>

          <div className="products-grid-4col">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} hideViewDetails={true} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to={catalogTarget} className="btn btn-luxury-primary btn-lg">
              Explore All Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
