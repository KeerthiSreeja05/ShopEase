import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, ShoppingCart, Trash2, ArrowLeft, ArrowRight, Eye, Check } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatCurrency';

const Wishlist = () => {
  const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [addingId, setAddingId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  const handleAddToCart = async (product) => {
    if (product.stock_quantity <= 0) return;
    setAddingId(product.id);
    const success = await addToCart(product.id, 1);
    setAddingId(null);
    if (success) {
      setAddedId(product.id);
      setTimeout(() => setAddedId(null), 1500);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/dashboard');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div style={{ maxWidth: '440px', margin: '0 auto', background: '#ffffff', padding: '2.5rem', borderRadius: '16px', border: '1px solid #E8DED0', boxShadow: '0 2px 8px rgba(37, 34, 29, 0.04)' }}>
          <Heart size={48} color="#D6A441" style={{ margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', color: '#171613' }}>
            Your Wishlist is Waiting
          </h2>
          <p style={{ color: '#756D62', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Please log in to your account to view your saved items and build your curated collection.
          </p>
          <Link to="/login" className="btn btn-primary btn-block">
            Log In to View Wishlist
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page-luxury" style={{ padding: '2rem 0 4rem 0' }}>
      <div className="container">
        
        {/* Visible Back Arrow at Top */}
        <div style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            onClick={handleBack}
            className="btn-back-arrow"
            aria-label="Go back to previous page"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: '#FFFFFF',
              border: '1px solid #E8DED0',
              borderRadius: 'var(--radius-full)',
              padding: '0.5rem 1rem',
              color: '#25221D',
              fontSize: '0.88rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'var(--transition)'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        </div>

        {/* Page Title Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Heart size={24} color="#D6A441" fill="#D6A441" />
              <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#171613', letterSpacing: '-0.01em', margin: 0 }}>
                My Saved Wishlist
              </h1>
            </div>
            <p style={{ color: '#756D62', fontSize: '0.92rem', marginTop: '0.25rem', marginBottom: 0 }}>
              {wishlistItems.length} curated item{wishlistItems.length !== 1 ? 's' : ''} saved for later
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <button
              onClick={clearWishlist}
              className="btn btn-secondary btn-sm"
              style={{ color: '#DC2626', borderColor: '#E8DED0' }}
              title="Clear all saved wishlist items"
            >
              <Trash2 size={15} /> Clear Wishlist
            </button>
          )}
        </div>

        {/* Empty State */}
        {wishlistItems.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '4rem 1.5rem',
              background: '#ffffff',
              borderRadius: '16px',
              border: '1px solid #E8DED0',
              maxWidth: '500px',
              margin: '0 auto',
              boxShadow: '0 2px 6px rgba(37, 34, 29, 0.03)'
            }}
          >
            <Heart size={54} color="#D6A441" style={{ margin: '0 auto 1.25rem auto', opacity: 0.8 }} />
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#171613', marginBottom: '0.5rem' }}>
              Your Wishlist is Empty
            </h2>
            <p style={{ color: '#756D62', fontSize: '0.92rem', marginBottom: '1.75rem', lineHeight: 1.5 }}>
              Tap the heart icon on any product in the store to save your favorite items here for easy access later.
            </p>
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              Explore Products
            </Link>
          </div>
        ) : (
          /* Wishlist Items Grid */
          <div className="products-grid-4col">
            {wishlistItems.map((product) => {
              const isOutOfStock = product.stock_quantity <= 0;
              const formattedPrice = typeof product.price === 'number' 
                ? product.price.toFixed(2) 
                : parseFloat(product.price || 0).toFixed(2);

              return (
                <div key={product.id} className="product-card">
                  <div className="product-card-img-wrapper">
                    <Link to={`/products/${product.id}`} className="product-img-link">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="product-card-img"
                        loading="lazy"
                      />
                    </Link>

                    {/* Remove from wishlist button on top-right */}
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      className="card-heart-btn liked"
                      title="Remove from wishlist"
                      aria-label="Remove from wishlist"
                    >
                      <Heart size={16} fill="#D6A441" color="#D6A441" />
                    </button>
                  </div>

                  <div className="product-card-body">
                    {product.category && (
                      <span className="product-category-name">{product.category.name}</span>
                    )}
                    <Link to={`/products/${product.id}`} className="product-title-link">
                      <h3 className="product-title" title={product.name}>{product.name}</h3>
                    </Link>
                    <p className="product-description-snippet" title={product.description}>
                      {product.description}
                    </p>

                    <div className="product-card-footer">
                      <div className="product-price">{formatINR(product.price)}</div>
                      
                      <div className="product-card-actions">
                        <Link
                          to={`/products/${product.id}`}
                          className="card-btn-view-details"
                          title="View product details"
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          disabled={isOutOfStock || addingId === product.id}
                          className={`card-btn-add-cart ${addedId === product.id ? 'added' : ''}`}
                          title={isOutOfStock ? 'Currently out of stock' : 'Add item to shopping cart'}
                        >
                          {addedId === product.id ? (
                            <>
                              <Check size={14} />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart size={14} />
                              <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};

export default Wishlist;
