import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Truck, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import { formatINR } from '../utils/formatCurrency';

const Checkout = () => {
  const { cartItems, totalAmount, clearCart, showNotification } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    customer_name: user?.full_name || '',
    phone_number: '',
    delivery_address: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>No Items to Checkout</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Your shopping cart is currently empty.</p>
        <Link to="/dashboard" className="btn btn-primary">Browse Catalog</Link>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.customer_name.trim() || !formData.phone_number.trim() || !formData.delivery_address.trim()) {
      setError('Please fill in all delivery details.');
      return;
    }

    setSubmitting(true);
    try {
      const placedOrder = await orderAPI.checkout(formData);
      await clearCart();
      showNotification(`Order #${placedOrder.id} placed successfully!`, 'success');
      navigate('/my-orders');
    } catch (err) {
      setError(err.message || 'Failed to place order. Please check stock or details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Shopping Cart
        </Link>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)', marginTop: '0.5rem' }}>
          Delivery & Checkout
        </h1>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.8fr 1.2fr',
          gap: '2.5rem',
          alignItems: 'start',
        }}
      >
        {/* Left: Shipping Address Form */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '1.5rem' }}>
            1. Shipping Information
          </h3>

          {error && (
            <div
              style={{
                background: 'var(--danger-bg)',
                color: 'var(--danger)',
                border: '1px solid #fecaca',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem',
                fontSize: '0.9rem',
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmitOrder}>
            <div className="form-group">
              <label className="form-label">Recipient Full Name *</label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                placeholder="e.g. Alex Johnson"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone Number *</label>
              <input
                type="tel"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                placeholder="e.g. +1 (555) 234-5678"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Full Delivery Address *</label>
              <textarea
                name="delivery_address"
                rows={3}
                value={formData.delivery_address}
                onChange={handleChange}
                placeholder="Street address, apartment or suite number, city, postal code"
                required
                className="form-control"
              />
            </div>

            {/* Simulated Payment Notice */}
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                margin: '1.5rem 0',
              }}
            >
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="var(--success)" />
                2. Payment Method
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                <strong>Cash on Delivery (Simulated):</strong> No actual credit card or payment gateway integration is required for this capstone project. Clicking the button below confirms your order in the database immediately.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-block btn-lg"
            >
              {submitting ? 'Placing Order...' : `Confirm & Place Order (${formatINR(totalAmount)})`}
            </button>
          </form>
        </div>

        {/* Right: Order Summary Review */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.75rem',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '1.25rem' }}>
            Order Summary
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem', maxHeight: '280px', overflowY: 'auto' }}>
            {cartItems.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{item.quantity}x</span>
                  <span style={{ color: 'var(--secondary)', fontWeight: 600, maxWidth: '180px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.product.name}
                  </span>
                </div>
                <span style={{ fontWeight: 700 }}>
                  {formatINR(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Subtotal:</span>
              <span>{formatINR(totalAmount)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Shipping:</span>
              <span style={{ color: 'var(--success)', fontWeight: 700 }}>FREE</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '0.75rem',
                borderTop: '1px dashed var(--border)',
                fontWeight: 800,
                fontSize: '1.25rem',
                color: 'var(--secondary)',
              }}
            >
              <span>Total:</span>
              <span style={{ color: 'var(--primary)' }}>{formatINR(totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
