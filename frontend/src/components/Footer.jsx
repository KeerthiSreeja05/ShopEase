import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Heart, Sparkles, ArrowUpRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="luxury-footer">
      <div className="container">
        <div className="footer-content">
          {/* Brand Info */}
          <div className="footer-brand-block">
            <Link to="/" className="footer-brand-link">
              <div className="footer-brand-icon">
                <ShoppingBag size={18} />
              </div>
              <span className="footer-brand-title">
                Shop<span className="brand-gold">Ease</span>
              </span>
            </Link>
            <p className="footer-tagline">
              Curated elegance, timeless essentials, and exceptional everyday value.
              Designed for effortless modern shopping.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-links-group">
            <h4 className="footer-group-title">Collections</h4>
            <ul className="footer-links-list">
              <li><Link to="/products?category=electronics">Electronics</Link></li>
              <li><Link to="/products?category=beauty-personal-care">Beauty & Personal Care</Link></li>
              <li><Link to="/products?category=home-decor">Home Decor</Link></li>
              <li><Link to="/products?category=books-stationery">Books & Stationery</Link></li>
              <li><Link to="/products?category=accessories">Accessories</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="footer-links-group">
            <h4 className="footer-group-title">Experience</h4>
            <ul className="footer-links-list">
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/login">Sign In</Link></li>
            </ul>
          </div>

          {/* Trust & Guarantee */}
          <div className="footer-trust-block">
            <h4 className="footer-group-title">The ShopEase Promise</h4>
            <div className="trust-card">
              <ShieldCheck size={20} className="trust-icon" />
              <div>
                <div className="trust-title">Secure & Certified</div>
                <div className="trust-desc">Simulated checkout with 100% data protection.</div>
              </div>
            </div>
            <div className="trust-card" style={{ marginTop: '0.75rem' }}>
              <Sparkles size={20} className="trust-icon" />
              <div>
                <div className="trust-title">Curated Quality</div>
                <div className="trust-desc">Every piece inspected for craftsmanship.</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="footer-bottom-row">
          <p>© {new Date().getFullYear()} ShopEase E-Commerce. All rights reserved.</p>
          <p className="footer-motto">Warm Luxury • Champagne Gold Edition</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
