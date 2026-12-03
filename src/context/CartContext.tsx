import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { cartService } from '@/services/cartService';
import { CartDTO } from '@/types/cart';
import {
  addGuestItem,
  buildGuestCartDTO,
  getGuestBagState,
  getGuestItems,
  GuestCartProductSnapshot,
  mergeGuestCartIntoServer,
  updateGuestItemQuantity,
} from '@/services/guestCartService';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartDTO | null;
  cartCount: number;
  itemQuantities: Record<number, number>;
  isMergingGuestCart: boolean;
  isMiniBagOpen: boolean;
  openMiniBag: () => void;
  closeMiniBag: () => void;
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
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const [cart, setCart] = useState<CartDTO | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);
  const [itemQuantities, setItemQuantities] = useState<Record<number, number>>({});
  const [isMergingGuestCart, setIsMergingGuestCart] = useState<boolean>(false);
  const [isMiniBagOpen, setIsMiniBagOpen] = useState<boolean>(false);
  const mergePromiseRef = useRef<Promise<void> | null>(null);

  const openMiniBag = useCallback(() => setIsMiniBagOpen(true), []);
  const closeMiniBag = useCallback(() => setIsMiniBagOpen(false), []);

  const applyServerCartSnapshot = (nextCart: CartDTO) => {
    setCart(nextCart);
    const map: Record<number, number> = {};
    let total = 0;
    for (const item of nextCart.items || []) {
      map[item.productId] = item.quantity;
      total += item.quantity;
    }
    setItemQuantities(map);
    setCartCount(nextCart.summary?.totalProducts ?? total);
  };

  const syncGuestBagToState = useCallback(() => {
    const guest = getGuestBagState();
    setCart(buildGuestCartDTO());
    setItemQuantities(guest.quantities);
    setCartCount(guest.count);
  }, []);

  const ensureGuestCartMerged = useCallback(async () => {
    if (!isAuthenticated || isAdmin || getGuestItems().length === 0) return;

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
    if (isAdmin) {
      setCart(null);
      setCartCount(0);
      setItemQuantities({});
      return;
    }

    if (!isAuthenticated) {
      syncGuestBagToState();
      return;
    }

    await ensureGuestCartMerged();

    try {
      const nextCart = await cartService.getCart();
      applyServerCartSnapshot(nextCart);
    } catch {
      try {
        const count = await cartService.getCartCount();
        setCartCount(count);
      } catch {
        setCart(null);
        setCartCount(0);
        setItemQuantities({});
      }
    }
  }, [isAuthenticated, isAdmin, ensureGuestCartMerged, syncGuestBagToState]);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  const addToCart = async (
    productId: number,
    quantity = 1,
    customizationNote?: string,
    productSnapshot?: GuestCartProductSnapshot
  ) => {
    if (isAdmin) {
      throw new Error('Administrator accounts cannot add items to bag or place customer orders.');
    }

    if (!isAuthenticated) {
      addGuestItem(productId, quantity, customizationNote, productSnapshot);
      syncGuestBagToState();
      return;
    }

    const updatedCart = await cartService.addToCart(productId, quantity, customizationNote);
    applyServerCartSnapshot(updatedCart);
  };

  const updateCartQuantity = async (productId: number, quantity: number) => {
    if (isAdmin) {
      throw new Error('Administrator accounts cannot modify a shopping bag.');
    }

    if (!isAuthenticated) {
      updateGuestItemQuantity(productId, quantity);
      syncGuestBagToState();
      return;
    }

    const updatedCart = await cartService.updateCart(productId, quantity);
    applyServerCartSnapshot(updatedCart);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        itemQuantities,
        isMergingGuestCart,
        isMiniBagOpen,
        openMiniBag,
        closeMiniBag,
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
