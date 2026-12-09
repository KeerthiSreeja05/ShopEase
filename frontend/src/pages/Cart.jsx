import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Trash2, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/formatCurrency';
import CartItem from '../components/CartItem';

const Cart = () => {
  const { cartItems, totalAmount, totalItems, updateQuantity, removeFromCart, clearCart, loading } = useCart();
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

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
        <div style={{ maxWidth: '420px', margin: '0 auto', background: '#ffffff', padding: '2.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <ShoppingBag size={48} color="var(--primary)" style={{ margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--secondary)' }}>
            Your Cart is Waiting
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Please log in to your account to view your items and continue shopping.
          </p>
          <Link to="/login" className="btn btn-primary btn-block">
            Log In to View Cart
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0 && !loading) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div style={{ maxWidth: '460px', margin: '0 auto', background: '#ffffff', padding: '3rem 2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
          <ShoppingBag size={56} color="var(--text-light)" style={{ margin: '0 auto 1.25rem auto' }} />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '0.5rem' }}>
            Your Cart is Empty
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.75rem' }}>
            Looks like you haven't added anything to your cart yet. Explore our curated catalog!
          </p>
          <Link to={isAdmin ? '/products' : '/dashboard'} className="btn btn-primary btn-lg">
            Start Shopping Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2.5rem' }}>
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

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)' }}>
            Shopping Cart
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Review your items ({totalItems} item{totalItems > 1 ? 's' : ''})
          </p>
        </div>

        {cartItems.length > 0 && (
          <button
            onClick={clearCart}
            className="btn btn-secondary btn-sm"
            style={{ color: 'var(--danger)', borderColor: 'var(--border)' }}
            title="Clear all cart items"
          >
            <Trash2 size={15} /> Clear Cart
          </button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '2rem',
          alignItems: 'start',
        }}
      >
        {/* Left: Cart Items List */}
        <div>
          {cartItems.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeFromCart}
            />
          ))}

          <div style={{ marginTop: '1.5rem' }}>
            <Link to="/products" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <ArrowLeft size={16} /> Continue Browsing
            </Link>
          </div>
        </div>

        {/* Right: Order Summary Card */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.75rem',
            boxShadow: 'var(--shadow-sm)',
            position: 'sticky',
            top: '5.5rem',
          }}
        >
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '1.25rem' }}>
            Order Summary
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Items Total ({totalItems}):</span>
              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{formatINR(totalAmount)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Standard Delivery:</span>
              <span style={{ color: 'var(--success)', fontWeight: 700 }}>FREE</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Taxes (Simulated):</span>
              <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>₹0.00</span>
            </div>
          </div>

          <div
            style={{
              paddingTop: '1rem',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '1.5rem',
            }}
          >
            <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--secondary)' }}>Estimated Total</span>
            <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
              {formatINR(totalAmount)}
            </span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="btn btn-primary btn-block btn-lg"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={18} />
          </button>

          <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-light)' }}>
            🔒 Safe & Secure Academic Capstone Checkout
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
