import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageX } from 'lucide-react';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategorySlug = searchParams.get('category') || '';
  const currentSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'price-low', 'price-high'
  const [onlyInStock, setOnlyInStock] = useState(false);

  useEffect(() => {
    productAPI.getCategories()
      .then(setCategories)
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    productAPI.getProducts({
      category: currentCategorySlug,
      search: currentSearch,
    })
      .then(setProducts)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [currentCategorySlug, currentSearch]);

  // Filter and sort products on client side
  const displayedProducts = products
    .filter((p) => (onlyInStock ? p.stock_quantity > 0 : true))
    .sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return b.id - a.id; // newest default
    });

  const categoryName = currentCategorySlug
    ? categories.find((c) => c.slug === currentCategorySlug)?.name || 'Products'
    : 'All Products';

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      {/* Page Title & Control Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.75rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--secondary)' }}>
            {currentSearch ? `Search results for "${currentSearch}"` : categoryName}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Showing {displayedProducts.length} product{displayedProducts.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Retained Product Filtering Features: In-Stock Only and Sorting */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '0.55rem 1rem',
            boxShadow: 'var(--shadow-sm)',
            flexWrap: 'wrap',
          }}
        >
          {/* In-Stock Only Toggle */}
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: 'var(--secondary)',
            }}
          >
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer' }}
            />
            In-Stock Only
          </label>

          {/* Sort Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Sort By:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-control"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem', width: 'auto' }}
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          Loading products catalog...
        </div>
      ) : displayedProducts.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 1.5rem',
            background: '#ffffff',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
          }}
        >
          <div style={{ color: 'var(--text-light)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
            <PackageX size={56} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
            No products found
          </h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            We couldn't find any products matching your current filters.
          </p>
          <button
            onClick={() => {
              setSearchParams({});
              setOnlyInStock(false);
            }}
            className="btn btn-secondary"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="products-grid-4col">
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} hideViewDetails={true} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
