import { apiClient } from './apiClient';
import { ProductDTO } from './productService';

export interface WishlistPayload {
  products: ProductDTO[];
  productIds: number[];
  favorited?: boolean;
}

interface ApiWishlistResponse {
  message?: string;
  data: WishlistPayload;
}

export const wishlistService = {
  async getWishlist(): Promise<WishlistPayload> {
    const res = await apiClient.get<ApiWishlistResponse>('/api/wishlist');
    return res.data || { products: [], productIds: [] };
  },

  async toggleWishlist(productId: number): Promise<WishlistPayload> {
    const res = await apiClient.post<ApiWishlistResponse>('/api/wishlist/toggle', { productId });
    return res.data || { products: [], productIds: [] };
  },

  async removeFromWishlist(productId: number): Promise<WishlistPayload> {
    const res = await apiClient.request<ApiWishlistResponse>(
      `/api/wishlist/remove?productId=${productId}`,
      { method: 'DELETE' }
    );
    return res.data || { products: [], productIds: [] };
  },
};
