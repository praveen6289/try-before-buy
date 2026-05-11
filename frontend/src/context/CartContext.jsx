import { createContext, useContext, useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);

  function fetchCart() {
    if (!isAuthenticated) {
      setCart({ items: [] });
      return Promise.resolve();
    }

    setLoading(true);
    return axiosClient
      .get('/cart')
      .then(function (response) {
        setCart(response.data.data || { items: [] });
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(() => {
    if (authLoading) {
      return;
    }

    fetchCart();
  }, [isAuthenticated, authLoading]);

  function addToCart(payload) {
    return axiosClient.post('/cart/add', payload).then(function (response) {
      setCart(response.data.data);
      return response.data;
    });
  }

  function updateCart(payload) {
    return axiosClient.put('/cart/update', payload).then(function (response) {
      setCart(response.data.data);
      return response.data;
    });
  }

  function removeFromCart(productId) {
    return axiosClient.delete('/cart/remove/' + productId).then(function (response) {
      setCart(response.data.data);
      return response.data;
    });
  }

  var itemCount = (cart.items || []).reduce(function (sum, item) {
    return sum + item.quantity;
  }, 0);

  var subtotal = (cart.items || []).reduce(function (sum, item) {
    return sum + (item.productId?.price || 0) * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        subtotal,
        fetchCart,
        addToCart,
        updateCart,
        removeFromCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
