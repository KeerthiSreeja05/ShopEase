import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      setTotalItems(0);
      setTotalAmount(0);
      return;
    }
    setLoading(true);
    try {
      const data = await cartAPI.getCart();
      setCartItems(data.items || []);
      setTotalItems(data.total_items || 0);
      setTotalAmount(data.total_amount || 0);
    } catch (err) {
      console.error('Failed to load cart:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      showNotification('Please log in to add items to your cart.', 'error');
      return false;
    }
    try {
      await cartAPI.addItem(productId, quantity);
      await fetchCart();
      showNotification('Product successfully added to cart!', 'success');
      return true;
    } catch (err) {
      showNotification(err.message || 'Could not add to cart.', 'error');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;
    try {
      await cartAPI.updateQuantity(itemId, quantity);
      await fetchCart();
      showNotification('Cart updated.', 'success');
      return true;
    } catch (err) {
      showNotification(err.message || 'Could not update quantity.', 'error');
      return false;
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await cartAPI.removeItem(itemId);
      await fetchCart();
      showNotification('Item removed from cart.', 'info');
      return true;
    } catch (err) {
      showNotification(err.message || 'Could not remove item.', 'error');
      return false;
    }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clearCart();
      setCartItems([]);
      setTotalItems(0);
      setTotalAmount(0);
      return true;
    } catch (err) {
      console.error('Failed to clear cart:', err);
      return false;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        totalAmount,
        totalPrice: totalAmount,
        loading,
        notification,
        showNotification,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
