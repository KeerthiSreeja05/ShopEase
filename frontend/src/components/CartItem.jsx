import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus } from 'lucide-react';
import { formatINR } from '../utils/formatCurrency';

const FALLBACK_IMAGE = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f1f5f9'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='10' fill='%2394a3b8'%3ENo Image%3C/text%3E%3C/svg%3E";

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const { product, quantity } = item;
  const [updating, setUpdating] = useState(false);
  const [imgSrc, setImgSrc] = useState(product?.image_url || FALLBACK_IMAGE);

  if (!product) return null;

  const itemSubtotal = (product.price * quantity).toFixed(2);
  const maxStock = product.stock_quantity;

  const handleIncrement = async () => {
    if (quantity >= maxStock || updating) return;
    setUpdating(true);
    await onUpdateQuantity(item.id, quantity + 1);
    setUpdating(false);
  };

  const handleDecrement = async () => {
    if (quantity <= 1 || updating) return;
    setUpdating(true);
    await onUpdateQuantity(item.id, quantity - 1);
    setUpdating(false);
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1.25rem',
        background: '#ffffff',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        marginBottom: '0.85rem',
        gap: '1rem',
        flexWrap: 'wrap',
      }}
    >
      {/* Product Image and Details */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '1', minWidth: '240px' }}>
        <Link to={`/products/${product.id}`} style={{ flexShrink: 0 }}>
          <img
            src={imgSrc}
            alt={product.name}
            onError={() => setImgSrc(FALLBACK_IMAGE)}
            style={{
              width: '72px',
              height: '72px',
              borderRadius: 'var(--radius-sm)',
              objectFit: 'cover',
              background: '#f1f5f9',
            }}
          />
        </Link>
        <div>
          <Link to={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
            <h4 style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--secondary)', marginBottom: '0.2rem' }}>
              {product.name}
            </h4>
          </Link>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
            Unit Price: <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{formatINR(product.price)}</span>
          </div>
          <div style={{ fontSize: '0.78rem', color: quantity >= maxStock ? 'var(--danger)' : 'var(--text-light)' }}>
            Available Stock: {maxStock}
          </div>
        </div>
      </div>

      {/* Quantity Selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-full)',
            background: '#f8fafc',
            padding: '0.15rem',
          }}
        >
          <button
            onClick={handleDecrement}
            disabled={quantity <= 1 || updating}
            style={{
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--radius-full)',
              color: quantity <= 1 ? 'var(--text-light)' : 'var(--text-main)',
            }}
            title="Decrease quantity"
          >
            <Minus size={14} />
          </button>
          <span style={{ minWidth: '32px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
            {quantity}
          </span>
          <button
            onClick={handleIncrement}
            disabled={quantity >= maxStock || updating}
            style={{
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--radius-full)',
              color: quantity >= maxStock ? 'var(--text-light)' : 'var(--text-main)',
            }}
            title="Increase quantity"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* Subtotal and Remove Action */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', minWidth: '120px', justifyContent: 'flex-end' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Subtotal</div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--secondary)' }}>
            {formatINR(product.price * quantity)}
          </div>
        </div>
        <button
          onClick={() => onRemove(item.id)}
          style={{
            color: 'var(--text-light)',
            padding: '0.5rem',
            borderRadius: 'var(--radius-sm)',
            transition: 'var(--transition)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--danger)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-light)')}
          title="Remove from cart"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
