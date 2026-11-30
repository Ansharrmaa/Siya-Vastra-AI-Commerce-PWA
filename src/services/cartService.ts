import { apiClient } from './apiClient';
import { CartDTO, CartCountDTO } from '@/types/cart';

interface ApiCartResponse {
  message: string;
  data: CartDTO;
}

export const cartService = {
  /**
   * Fetch user's cart and order summary: GET /api/cart
   */
  async getCart(): Promise<CartDTO> {
    const response = await apiClient.get<ApiCartResponse>('/api/cart');
    return response.data;
  },

  /**
   * Add a product to cart: POST /api/cart/add
   */
  async addToCart(productId: number, quantity = 1, customizationNote?: string): Promise<CartDTO> {
    const response = await apiClient.post<ApiCartResponse>('/api/cart/add', {
      productId,
      quantity,
      customizationNote: customizationNote?.trim() || undefined,
    });
    return response.data;
  },

  /**
   * Update quantity of a cart item: PUT /api/cart/update
   * A quantity of 0 removes the item.
   */
  async updateCart(productId: number, quantity: number): Promise<CartDTO> {
    const response = await apiClient.request<ApiCartResponse>('/api/cart/update', {
      method: 'PUT',
      body: JSON.stringify({ productId, quantity }),
    });
    return response.data;
  },

  /**
   * Remove product from cart: DELETE /api/cart/remove
   */
  async removeFromCart(productId: number): Promise<CartDTO> {
    const response = await apiClient.request<ApiCartResponse>(`/api/cart/remove?productId=${productId}`, {
      method: 'DELETE',
    });
    return response.data;
  },

  /**
   * Get total cart quantity count: GET /api/cart/count
   */
  async getCartCount(): Promise<number> {
    const response = await apiClient.get<CartCountDTO>('/api/cart/count');
    return response.count;
  },
};
