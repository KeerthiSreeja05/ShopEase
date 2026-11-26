import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Sparkles, 
  Package, 
  SlidersHorizontal, 
  X, 
  Layers, 
  Laptop,
  Sparkle,
  Home as HomeIcon,
  BookOpen,
  Headphones
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

// Icon mapper for the category filter tabs
const getCategoryIcon = (slug, isActive) => {
  const iconColor = isActive ? "#FFFFFF" : "#D6A441";
  switch (slug) {
    case 'electronics':
      return <Laptop size={16} color={iconColor} />;
    case 'beauty-personal-care':
      return <Sparkle size={16} color={iconColor} />;
    case 'home-decor':
      return <HomeIcon size={16} color={iconColor} />;
    case 'books-stationery':
      return <BookOpen size={16} color={iconColor} />;
    case 'accessories':
      return <Headphones size={16} color={iconColor} />;
    default:
      return <Layers size={16} color={iconColor} />;
  }
};

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter and Search states
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'price-low', 'price-high'

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, prods] = await Promise.all([
          productAPI.getCategories(),
          productAPI.getProducts(),
        ]);
        setCategories(cats);
        setProducts(prods);
      } catch (err) {
        console.error('Failed to load dashboard products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Update query params when search or category changes
  const handleCategorySelect = (slug) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (val.trim()) {
      searchParams.set('search', val.trim());
    } else {
      searchParams.delete('search');
    }
    setSearchParams(searchParams);
  };

  const clearSearch = () => {
    setSearchTerm('');
    searchParams.delete('search');
    setSearchParams(searchParams);
  };

  const handleResetAllFilters = () => {
    setSelectedCategory('all');
    setSearchTerm('');
    setOnlyInStock(false);
    searchParams.delete('category');
    searchParams.delete('search');
    setSearchParams(searchParams);
  };

  // Filter products based on search, category, inStock
  const filteredProducts = products.filter((prod) => {
    // Search match
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = prod.name.toLowerCase().includes(q);
      const matchDesc = prod.description?.toLowerCase().includes(q);
      const matchCat = prod.category?.name?.toLowerCase().includes(q);
      if (!matchName && !matchDesc && !matchCat) return false;
    }
    // Category match
    if (selectedCategory !== 'all') {
      const cat = categories.find((c) => c.slug === selectedCategory);
      if (cat && prod.category_id !== cat.id && prod.category?.slug !== selectedCategory) {
        return false;
      }
    }
    // In-Stock match
    if (onlyInStock && prod.stock_quantity <= 0) {
      return false;
    }
    return true;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return b.id - a.id;
  });

  // Extract customer first name for personalized greeting
  const firstName = user?.full_name?.split(' ')[0] || 'Customer';

  return (
    <div className="customer-dashboard-page">
      <div className="container">

        {/* ================= 1. COMPACT WELCOME SECTION =================
            - Welcome back, {Name}!
            - Short description
            - Removed Cart button & Removed My Orders button per requirements
        ================================================================== */}
        <section className="dashboard-compact-welcome">
          <div className="welcome-headline-wrap">
            <Sparkles size={22} className="gold-sparkle-icon" />
            <h1 className="welcome-headline">
              Welcome back, <span className="gold-text-accent">{firstName}!</span>
            </h1>
          </div>
          <p className="welcome-tagline">
            Discover products you'll love. Curated for quality, crafted for ease.
          </p>
        </section>

        {/* ================= 2. SEARCH, FILTERING & SORTING CONTROLS ================= */}
        <section className="dashboard-toolbar-section">
          <div className="dashboard-search-wrap">
            <Search size={18} className="search-field-icon" />
            <input
              type="text"
              placeholder="Search products in collection..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="dashboard-search-input"
            />
            {searchTerm && (
              <button onClick={clearSearch} className="search-clear-btn" aria-label="Clear search">
                <X size={15} />
              </button>
            )}
          </div>

          <div className="dashboard-toolbar-actions">
            <label className="checkbox-luxury-label">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="checkbox-luxury"
              />
              <span>In-Stock Only</span>
            </label>

            <div className="sort-luxury-dropdown">
              <SlidersHorizontal size={14} className="gold-icon" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-luxury-select"
                aria-label="Sort products"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            {(selectedCategory !== 'all' || searchTerm.trim() || onlyInStock) && (
              <button onClick={handleResetAllFilters} className="btn-clear-all-gold">
                Reset Filters
              </button>
            )}
          </div>
        </section>

        {/* ================= 3. CATEGORY FILTER TABS ================= */}
        <section className="dashboard-category-tabs-section">
          <div className="dashboard-category-tabs-bar" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => handleCategorySelect('all')}
              className={`category-tab-btn ${selectedCategory === 'all' ? 'active' : ''}`}
            >
              <Layers size={16} />
              <span>All Products</span>
            </button>

            {categories.map((cat) => {
              const isActive = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategorySelect(cat.slug)}
                  className={`category-tab-btn ${isActive ? 'active' : ''}`}
                >
                  {getCategoryIcon(cat.slug, isActive)}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ================= 4. ALL PRODUCTS HEADING & PRODUCT GRID =================
            - Directly renders the complete All Products catalog from backend
            - Responsive 4-column product grid
        ============================================================================= */}
        <section className="dashboard-catalog-section">
          <div className="catalog-header-row">
            <div>
              <h2 className="luxury-section-title">
                {selectedCategory !== 'all'
                  ? `${categories.find((c) => c.slug === selectedCategory)?.name || 'Category'} Collection`
                  : searchTerm
                    ? `Search Results for "${searchTerm}"`
                    : 'All Products'}
              </h2>
              <p className="luxury-section-subtitle">
                Showing {sortedProducts.length} product{sortedProducts.length !== 1 ? 's' : ''}
                {onlyInStock ? ' (In-Stock only)' : ''}
              </p>
            </div>

            {selectedCategory !== 'all' && (
              <button 
                type="button" 
                onClick={() => handleCategorySelect('all')} 
                className="luxury-view-all-link"
              >
                View All Products →
              </button>
            )}
          </div>

          {loading ? (
            <div className="luxury-loading-state">
              <div className="luxury-spinner"></div>
              <p>Loading curated collection...</p>
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="luxury-empty-state">
              <Package size={44} className="gold-icon" />
              <h3>No products found</h3>
              <p>We couldn't find any products matching your selection.</p>
              <button
                onClick={handleResetAllFilters} 
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
              >
                View All Products
              </button>
            </div>
          ) : (
            <div className="products-grid-4col">
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} hideViewDetails={true} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default CustomerDashboard;
