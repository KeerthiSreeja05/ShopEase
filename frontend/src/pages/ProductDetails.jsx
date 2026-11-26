import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, ShieldCheck, Truck, RotateCcw, Check, Star } from 'lucide-react';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/formatCurrency';

const FALLBACK_IMAGE = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='500' viewBox='0 0 600 500'%3E%3Crect width='600' height='500' fill='%23f1f5f9'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='20' fill='%2394a3b8'%3EShopEase Product Image%3C/text%3E%3C/svg%3E";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [imgSrc, setImgSrc] = useState('');

  useEffect(() => {
    setLoading(true);
    productAPI.getProductById(id)
      .then((data) => {
        setProduct(data);
        setImgSrc(data.image_url || FALLBACK_IMAGE);
      })
      .catch((err) => {
        setError(err.message || 'Product not found');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>Product Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>The product you are looking for does not exist or has been removed.</p>
        <Link to="/products" className="btn btn-primary">Back to Catalog</Link>
      </div>
    );
  }

  const isOutOfStock = product.stock_quantity <= 0;
  const maxStock = product.stock_quantity;

  const handleAddToCart = async () => {
    if (isOutOfStock || adding) return;
    setAdding(true);
    const success = await addToCart(product.id, quantity);
    setAdding(false);
    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem' }}>
      {/* Breadcrumb Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--primary)', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back
        </button>
        <span>/</span>
        <Link to="/products">Products</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/products?category=${product.category.slug}`}>{product.category.name}</Link>
          </>
        )}
        <span>/</span>
        <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>{product.name}</span>
      </div>

      {/* Main Product Showcase Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '3rem',
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '2.5rem',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: '3rem',
        }}
      >
        {/* Left: Large Product Image */}
        <div style={{ position: 'relative' }}>
          <div
            style={{
              width: '100%',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              background: '#f8fafc',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '380px',
            }}
          >
            <img
              src={imgSrc}
              alt={product.name}
              onError={() => setImgSrc(FALLBACK_IMAGE)}
              style={{
                width: '100%',
                maxHeight: '460px',
                objectFit: 'contain',
              }}
            />
          </div>

          {product.is_featured && (
            <div style={{ position: 'absolute', top: '1rem', left: '1rem' }}>
              <span className="badge badge-featured" style={{ fontSize: '0.85rem', padding: '0.35rem 0.75rem' }}>
                <Star size={14} fill="#fbbf24" stroke="none" /> Featured Product
              </span>
            </div>
          )}
        </div>

        {/* Right: Product Details & Purchase Form */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {product.category && (
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
              {product.category.name}
            </div>
          )}

          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)', lineHeight: 1.25, marginBottom: '1rem' }}>
            {product.name}
          </h1>

          {/* Price & Stock Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--secondary)' }}>
              {formatINR(product.price)}
            </span>

            {isOutOfStock ? (
              <span className="badge badge-cancelled" style={{ fontSize: '0.85rem', padding: '0.35rem 0.8rem' }}>
                Out of Stock
              </span>
            ) : product.stock_quantity <= 5 ? (
              <span className="badge badge-pending" style={{ fontSize: '0.85rem', padding: '0.35rem 0.8rem' }}>
                Only {product.stock_quantity} units available
              </span>
            ) : (
              <span className="badge badge-delivered" style={{ fontSize: '0.85rem', padding: '0.35rem 0.8rem' }}>
                In Stock ({product.stock_quantity} available)
              </span>
            )}
          </div>

          {/* Description */}
          <div style={{ marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--secondary)' }}>
              About this product
            </h4>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', fontSize: '0.95rem' }}>
              {product.description}
            </p>
          </div>

          {/* Quantity and Add to Cart Section */}
          <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            {!isOutOfStock && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Quantity:</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="btn btn-secondary btn-sm"
                    style={{ border: 'none', borderRadius: 0, padding: '0.5rem 0.85rem' }}
                  >
                    -
                  </button>
                  <span style={{ minWidth: '40px', textAlign: 'center', fontWeight: 700 }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                    disabled={quantity >= maxStock}
                    className="btn btn-secondary btn-sm"
                    style={{ border: 'none', borderRadius: 0, padding: '0.5rem 0.85rem' }}
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || adding}
              className={`btn btn-block btn-lg ${added ? 'btn-secondary' : 'btn-primary'}`}
              style={added ? { background: '#ecfdf5', color: '#047857', borderColor: '#a7f3d0' } : {}}
            >
              {added ? (
                <>
                  <Check size={20} /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingCart size={20} /> {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </>
              )}
            </button>
          </div>

          {/* Guarantees Box */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
              marginTop: '1.75rem',
              padding: '1rem',
              background: '#f8fafc',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.82rem', color: 'var(--text-main)', fontWeight: 600 }}>
              <Truck size={18} color="var(--primary)" />
              <span>Free Delivery</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.82rem', color: 'var(--text-main)', fontWeight: 600 }}>
              <ShieldCheck size={18} color="#10b981" />
              <span>Authentic Guarantee</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
