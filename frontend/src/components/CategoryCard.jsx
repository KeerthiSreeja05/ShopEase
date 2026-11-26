import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CategoryCard = ({ category }) => {
  return (
    <Link
      to={`/products?category=${category.slug}`}
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        height: '190px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: '1.25rem',
        textDecoration: 'none',
        boxShadow: 'var(--shadow-md)',
        transition: 'var(--transition)',
      }}
      className="category-card"
    >
      {/* Background Image with Gradient Overlay */}
      <img
        src={category.image_url}
        alt={category.name}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 1,
          transition: 'transform 0.4s ease',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'linear-gradient(to top, rgba(23, 22, 19, 0.92) 0%, rgba(23, 22, 19, 0.3) 60%, transparent 100%)',
          zIndex: 2,
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 3, color: '#ffffff' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.25rem', color: '#ffffff' }}>
          {category.name}
        </h3>
        <p style={{ fontSize: '0.8rem', color: '#D6A441', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span>Shop Category</span>
          <ArrowRight size={14} />
        </p>
      </div>
    </Link>
  );
};

export default CategoryCard;
