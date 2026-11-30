import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '@/services/cartService';
import { useAuth } from './AuthContext';

interface CartContextType {
  cartCount: number;
  itemQuantities: Record<number, number>;
  refreshCartCount: () => Promise<void>;
  addToCart: (productId: number, quantity?: number, customizationNote?: string) => Promise<void>;
  updateCartQuantity: (productId: number, quantity: number) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartCount, setCartCount] = useState<number>(0);
  const [itemQuantities, setItemQuantities] = useState<Record<number, number>>({});

  const refreshCartCount = useCallback(async () => {
    if (!isAuthenticated) {
      setCartCount(0);
      setItemQuantities({});
      return;
    }
    try {
      const cart = await cartService.getCart();
      const map: Record<number, number> = {};
      let total = 0;
      for (const item of cart.items || []) {
        map[item.productId] = item.quantity;
        total += item.quantity;
      }
      setItemQuantities(map);
      setCartCount(cart.summary?.totalProducts ?? total);
    } catch {
      try {
        const count = await cartService.getCartCount();
        setCartCount(count);
      } catch {
        setCartCount(0);
        setItemQuantities({});
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  const addToCart = async (productId: number, quantity = 1, customizationNote?: string) => {
    const updatedCart = await cartService.addToCart(productId, quantity, customizationNote);
    const map: Record<number, number> = {};
    let total = 0;
    for (const item of updatedCart.items || []) {
      map[item.productId] = item.quantity;
      total += item.quantity;
    }
    setItemQuantities(map);
    setCartCount(updatedCart.summary?.totalProducts ?? total);
  };

  const updateCartQuantity = async (productId: number, quantity: number) => {
    const updatedCart = await cartService.updateCart(productId, quantity);
    const map: Record<number, number> = {};
    let total = 0;
    for (const item of updatedCart.items || []) {
      map[item.productId] = item.quantity;
      total += item.quantity;
    }
    setItemQuantities(map);
    setCartCount(updatedCart.summary?.totalProducts ?? total);
  };

  return (
    <CartContext.Provider
      value={{ cartCount, itemQuantities, refreshCartCount, addToCart, updateCartQuantity }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
