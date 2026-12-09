import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, User, Search, LogOut, ShieldCheck, Package, Menu, X, ChevronDown, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { productAPI } from '../services/api';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { totalWishlistItems } = useWishlist();
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const isCustomerLoggedIn = isAuthenticated && !isAdmin;
  const isHomePage = location.pathname === '/';
  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    // Only load public category navigation if not on auth page, not home page, not customer dashboard, and not admin pages
    if (!isAuthPage && !isCustomerLoggedIn && !isHomePage && !isAdminPage && !isAdmin) {
      productAPI.getCategories()
        .then(setCategories)
        .catch((err) => console.error('Navbar categories load error:', err));
    }
  }, [isAuthPage, isCustomerLoggedIn, isHomePage, isAdminPage, isAdmin]);

  // Close menus on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (isCustomerLoggedIn) {
        navigate(`/dashboard?search=${encodeURIComponent(searchQuery.trim())}`);
      } else {
        navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Both Login and Registration pages have their own integrated split-screen layout with branding
  if (isAuthPage) {
    return null;
  }

  // Stay on Home Page (/) when already on Home Page; otherwise customer goes to /dashboard, admin goes to /admin, guest goes to /
  const brandTarget = isHomePage ? '/' : isCustomerLoggedIn ? '/dashboard' : isAdmin ? '/admin' : '/';

  return (
    <header className="navbar">
      <div className="container">
        {/* Main Header Bar */}
        <div className="navbar-top">
          {/* Brand Logo with Gold Accents & Admin Panel Tag if on Admin Pages */}
          {isAdminPage ? (
            <div className="admin-header-brand-wrap">
              <Link to="/admin" className="nav-brand">
                <div className="nav-brand-icon">
                  <ShoppingBag size={20} />
                </div>
                <span className="brand-name">
                  Shop<span className="brand-gold">Ease</span>
                </span>
              </Link>
              <span className="admin-panel-tag">
                <ShieldCheck size={16} />
                <span>Admin Panel</span>
              </span>
            </div>
          ) : (
            <Link to={brandTarget} className="nav-brand">
              <div className="nav-brand-icon">
                <ShoppingBag size={20} />
              </div>
              <span className="brand-name">
                Shop<span className="brand-gold">Ease</span>
              </span>
            </Link>
          )}

          {/* Center Search Bar with Clean Light Surface (Hidden on Admin pages) */}
          {!isAdminPage && (
            <div className="nav-search">
              <form onSubmit={handleSearchSubmit} className="search-form">
                <Search size={18} className="search-icon-gold" />
                <input
                  type="text"
                  placeholder="Search for products, brands, or categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    onClick={() => setSearchQuery('')}
                    className="search-clear-cross"
                  >
                    <X size={15} />
                  </button>
                )}
              </form>
            </div>
          )}

          {/* Action Links & Icons */}
          <div className="nav-actions">
            {/* Admin Dashboard Pill if admin and NOT already on an admin page */}
            {isAdmin && !isAdminPage && (
              <Link to="/admin" className="admin-badge-link" title="Admin Control Center">
                <ShieldCheck size={16} />
                <span>Admin Panel</span>
              </Link>
            )}

            {/* Heart-shaped Wishlist Icon beside Cart (Customer/Public only) */}
            {!isAdminPage && (
              <Link to="/wishlist" className="wishlist-heart-nav-btn" title="Saved Wishlist" aria-label="Saved Wishlist">
                <div className="cart-icon-wrapper">
                  <Heart size={20} color="#D6A441" />
                  {totalWishlistItems > 0 && <span className="cart-badge-gold">{totalWishlistItems}</span>}
                </div>
              </Link>
            )}

            {/* Shopping Cart Button with Gold Badge (Customer/Public only) */}
            {!isAdminPage && (
              <Link to="/cart" className="cart-btn" title="Shopping Cart">
                <div className="cart-icon-wrapper">
                  <ShoppingCart size={20} />
                  {totalItems > 0 && <span className="cart-badge-gold">{totalItems}</span>}
                </div>
                <span className="cart-text">Cart</span>
              </Link>
            )}

            {/* Authentication Menu */}
            {isAuthenticated ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="nav-user-btn"
                  aria-expanded={userDropdownOpen}
                >
                  <div className="nav-avatar-circle">
                    <User size={16} />
                  </div>
                  <span className="nav-user-name">{user?.full_name?.split(' ')[0] || 'Account'}</span>
                  <ChevronDown size={14} className="nav-chevron" />
                </button>

                {userDropdownOpen && (
                  <div className="user-dropdown-card">
                    <div className="dropdown-user-header">
                      <div className="dropdown-user-fullname">{user?.full_name}</div>
                      <div className="dropdown-user-email">{user?.email}</div>
                      <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-gold-role'}`}>
                        {isAdmin ? 'Administrator' : user?.role}
                      </span>
                    </div>

                    {isCustomerLoggedIn && (
                      <>
                        <Link to="/profile" className="dropdown-link-item">
                          <User size={16} className="dropdown-item-icon" />
                          <span>My Profile</span>
                        </Link>
                        <Link to="/my-orders" className="dropdown-link-item">
                          <Package size={16} className="dropdown-item-icon" />
                          <span>My Orders</span>
                        </Link>
                      </>
                    )}

                    <button onClick={handleLogout} className="dropdown-link-item text-danger">
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="nav-auth-buttons">
                <Link to="/login" className="btn-nav-login">
                  Log In
                </Link>
                <Link to="/register" className="btn-nav-register">
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Hamburger toggle (Hidden on Admin pages) */}
            {!isAdminPage && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="nav-mobile-toggle"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            )}
          </div>
        </div>

        {/* Secondary Category Navigation Bar:
            Hidden on Home Page, Customer Dashboard, and ALL Admin pages */}
        {!isCustomerLoggedIn && !isHomePage && !isAdminPage && !isAdmin && (
          <nav className="navbar-categories">
            <Link
              to="/products"
              className={`category-nav-link ${location.pathname === '/products' && !location.search ? 'active' : ''}`}
            >
              All Products
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className={`category-nav-link ${location.search.includes(`category=${cat.slug}`) ? 'active' : ''}`}
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Navbar;
