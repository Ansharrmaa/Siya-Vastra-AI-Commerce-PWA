import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { cartService } from '@/services/cartService';
import {
  addGuestItem,
  getGuestBagState,
  getGuestItems,
  GuestCartProductSnapshot,
  mergeGuestCartIntoServer,
  updateGuestItemQuantity,
} from '@/services/guestCartService';
import { useAuth } from './AuthContext';

interface CartContextType {
  cartCount: number;
  itemQuantities: Record<number, number>;
  isMergingGuestCart: boolean;
  refreshCartCount: () => Promise<void>;
  addToCart: (
    productId: number,
    quantity?: number,
    customizationNote?: string,
    productSnapshot?: GuestCartProductSnapshot
  ) => Promise<void>;
  updateCartQuantity: (productId: number, quantity: number) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartCount, setCartCount] = useState<number>(0);
  const [itemQuantities, setItemQuantities] = useState<Record<number, number>>({});
  const [isMergingGuestCart, setIsMergingGuestCart] = useState<boolean>(false);
  const mergePromiseRef = useRef<Promise<void> | null>(null);

  const applyServerCartSnapshot = (items: { productId: number; quantity: number }[], totalProducts?: number) => {
    const map: Record<number, number> = {};
    let total = 0;
    for (const item of items || []) {
      map[item.productId] = item.quantity;
      total += item.quantity;
    }
    setItemQuantities(map);
    setCartCount(totalProducts ?? total);
  };

  const syncGuestBagToState = useCallback(() => {
    const guest = getGuestBagState();
    setItemQuantities(guest.quantities);
    setCartCount(guest.count);
  }, []);

  const ensureGuestCartMerged = useCallback(async () => {
    if (!isAuthenticated || getGuestItems().length === 0) return;

    if (mergePromiseRef.current) {
      await mergePromiseRef.current;
      return;
    }

    const runMerge = (async () => {
      setIsMergingGuestCart(true);
      try {
        await mergeGuestCartIntoServer((productId, quantity, customizationNote) =>
          cartService.addToCart(productId, quantity, customizationNote)
        );
      } catch {
        // Any remaining items stay in localStorage for automatic retry on next sync
      } finally {
        setIsMergingGuestCart(false);
        mergePromiseRef.current = null;
      }
    })();

    mergePromiseRef.current = runMerge;
    await runMerge;
  }, [isAuthenticated]);

  const refreshCartCount = useCallback(async () => {
    if (!isAuthenticated) {
      syncGuestBagToState();
      return;
    }

    await ensureGuestCartMerged();

    try {
      const cart = await cartService.getCart();
      applyServerCartSnapshot(cart.items || [], cart.summary?.totalProducts);
    } catch {
      try {
        const count = await cartService.getCartCount();
        setCartCount(count);
      } catch {
        setCartCount(0);
        setItemQuantities({});
      }
    }
  }, [isAuthenticated, ensureGuestCartMerged, syncGuestBagToState]);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  const addToCart = async (
    productId: number,
    quantity = 1,
    customizationNote?: string,
    productSnapshot?: GuestCartProductSnapshot
  ) => {
    if (!isAuthenticated) {
      addGuestItem(productId, quantity, customizationNote, productSnapshot);
      syncGuestBagToState();
      return;
    }

    const updatedCart = await cartService.addToCart(productId, quantity, customizationNote);
    applyServerCartSnapshot(updatedCart.items || [], updatedCart.summary?.totalProducts);
  };

  const updateCartQuantity = async (productId: number, quantity: number) => {
    if (!isAuthenticated) {
      updateGuestItemQuantity(productId, quantity);
      syncGuestBagToState();
      return;
    }

    const updatedCart = await cartService.updateCart(productId, quantity);
    applyServerCartSnapshot(updatedCart.items || [], updatedCart.summary?.totalProducts);
  };

  return (
    <CartContext.Provider
      value={{
        cartCount,
        itemQuantities,
        isMergingGuestCart,
        refreshCartCount,
        addToCart,
        updateCartQuantity,
      }}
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
