import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [wishlist, setWishlist] = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  function fetchWishlist() {
    if (!isAuthenticated) {
      setWishlist({ items: [] });
      return Promise.resolve();
    }

    setLoading(true);
    return axiosClient
      .get('/wishlist')
      .then(function (response) {
        setWishlist(response.data.data || { items: [] });
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(() => {
    if (authLoading) {
      return;
    }

    fetchWishlist();
  }, [isAuthenticated, authLoading]);

  function toggleWishlist(productId) {
    return axiosClient.post('/wishlist/toggle', { productId: productId }).then(function (response) {
      setWishlist(response.data.data.wishlist);
      return response.data.data;
    });
  }

  function removeFromWishlist(productId) {
    return axiosClient.delete('/wishlist/remove/' + productId).then(function (response) {
      setWishlist(response.data.data);
      return response.data;
    });
  }

  function isWishlisted(productId) {
    return (wishlist.items || []).some(function (item) {
      return String(item.productId?._id || item.productId) === String(productId);
    });
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        fetchWishlist,
        toggleWishlist,
        removeFromWishlist,
        isWishlisted,
        itemCount: (wishlist.items || []).length
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
