import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Eye, Check, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatINR } from '../utils/formatCurrency';

// Reliable placeholder SVG data URL in case external image fails to load
const FALLBACK_IMAGE = "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f1f5f9'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='16' fill='%2394a3b8'%3EShopEase Product%3C/text%3E%3C/svg%3E";

const ProductCard = ({ product, hideViewDetails = false }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [imgSrc, setImgSrc] = useState(product.image_url || FALLBACK_IMAGE);

  const isLiked = isInWishlist(product.id);

  const isOutOfStock = product.stock_quantity <= 0;
  const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 5;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || adding) return;

    setAdding(true);
    const success = await addToCart(product.id, 1);
    setAdding(false);
    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  const formattedPrice = typeof product.price === 'number'
    ? product.price.toFixed(2)
    : parseFloat(product.price || 0).toFixed(2);

  return (
    <div className="product-card">
      <div className="product-card-img-wrapper">
        <Link to={`/products/${product.id}`} className="product-img-link">
          <img
            src={imgSrc}
            alt={product.name}
            className="product-card-img"
            loading="lazy"
            onError={() => setImgSrc(FALLBACK_IMAGE)}
          />
        </Link>

        {/* Badges on top-left */}
        <div className="product-card-badges">
          {product.is_featured && (
            <span className="badge-luxury-featured">
              <Star size={11} fill="#D6A441" stroke="#D6A441" /> Featured
            </span>
          )}
          {isOutOfStock ? (
            <span className="badge badge-stock-out">Out of Stock</span>
          ) : isLowStock ? (
            <span className="badge badge-pending">Only {product.stock_quantity} left</span>
          ) : null}
        </div>

        {/* Wishlist Heart on top-right */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`card-heart-btn ${isLiked ? 'liked' : ''}`}
          title={isLiked ? "Remove from wishlist" : "Add to wishlist"}
          aria-label="Wishlist"
        >
          <Heart size={16} fill={isLiked ? "#D6A441" : "none"} color={isLiked ? "#D6A441" : "#171613"} />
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
            {!hideViewDetails && (
              <Link
                to={`/products/${product.id}`}
                className="card-btn-view-details"
                title="View product details"
                aria-label={`View details for ${product.name}`}
              >
                <Eye size={14} />
                <span>View Details</span>
              </Link>
            )}

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock || adding}
              className={`card-btn-add-cart ${added ? 'added' : ''}`}
              title={isOutOfStock ? "Out of Stock" : "Add to Cart"}
            >
              {added ? (
                <>
                  <Check size={14} /> <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={14} /> <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
