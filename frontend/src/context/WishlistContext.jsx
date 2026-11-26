import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);

  // Load wishlist scoped to the logged-in user whenever the authenticated user changes
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      try {
        const stored = localStorage.getItem(`shopease_wishlist_${user.id}`);
        setWishlistItems(stored ? JSON.parse(stored) : []);
      } catch (err) {
        console.error('Failed to load wishlist:', err);
        setWishlistItems([]);
      }
    } else {
      setWishlistItems([]);
    }
  }, [user?.id, isAuthenticated]);

  // Helper to persist wishlist for the current user
  const persistWishlist = (items) => {
    setWishlistItems(items);
    if (user?.id) {
      try {
        localStorage.setItem(`shopease_wishlist_${user.id}`, JSON.stringify(items));
      } catch (err) {
        console.error('Failed to save wishlist:', err);
      }
    }
  };

  const isInWishlist = (productId) => {
    return wishlistItems.some((item) => item.id === productId);
  };

  const toggleWishlist = (product) => {
    if (!isAuthenticated) {
      return { success: false, reason: 'unauthenticated' };
    }

    const exists = isInWishlist(product.id);
    let updated;
    if (exists) {
      updated = wishlistItems.filter((item) => item.id !== product.id);
    } else {
      updated = [product, ...wishlistItems];
    }
    persistWishlist(updated);
    return { success: true, added: !exists };
  };

  const removeFromWishlist = (productId) => {
    const updated = wishlistItems.filter((item) => item.id !== productId);
    persistWishlist(updated);
  };

  const clearWishlist = () => {
    persistWishlist([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        totalWishlistItems: wishlistItems.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
