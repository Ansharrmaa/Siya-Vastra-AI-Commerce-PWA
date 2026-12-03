import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ProductDTO } from '@/services/productService';
import { wishlistService } from '@/services/wishlistService';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlistProducts: ProductDTO[];
  wishlistIds: number[];
  wishlistCount: number;
  refreshWishlist: () => Promise<void>;
  toggleWishlist: (productId: number) => Promise<boolean>;
  removeFromWishlist: (productId: number) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const [wishlistProducts, setWishlistProducts] = useState<ProductDTO[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated || isAdmin) {
      setWishlistProducts([]);
      setWishlistIds([]);
      return;
    }
    try {
      const payload = await wishlistService.getWishlist();
      setWishlistProducts(payload.products || []);
      setWishlistIds(payload.productIds || []);
    } catch {
      setWishlistProducts([]);
      setWishlistIds([]);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const toggleWishlist = async (productId: number): Promise<boolean> => {
    const payload = await wishlistService.toggleWishlist(productId);
    setWishlistProducts(payload.products || []);
    setWishlistIds(payload.productIds || []);
    return Boolean(payload.favorited);
  };

  const removeFromWishlist = async (productId: number): Promise<void> => {
    const payload = await wishlistService.removeFromWishlist(productId);
    setWishlistProducts(payload.products || []);
    setWishlistIds(payload.productIds || []);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistProducts,
        wishlistIds,
        wishlistCount: wishlistIds.length,
        refreshWishlist,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextType => {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
};
