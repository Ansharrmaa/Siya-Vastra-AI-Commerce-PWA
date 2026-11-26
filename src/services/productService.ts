import { apiClient } from './apiClient';

// ---- Types ----

export interface CategoryDTO {
  id: number;
  name: string;
}

export interface ProductDTO {
  id: number;
  name: string;
  description: string;
  price: number; // BigDecimal from backend serialized as number
  stock: number;
  categoryName: string;
  categoryId: number;
  imageUrls: string[];
}

interface ApiListResponse<T> {
  message: string;
  data: T[];
}

// ---- API calls ----

export const productService = {
  /**
   * Fetch all product categories.
   * Requires authentication (JWT cookie).
   */
  async getCategories(): Promise<CategoryDTO[]> {
    const response = await apiClient.get<ApiListResponse<CategoryDTO>>('/categories');
    return response.data;
  },

  /**
   * Fetch all products, optionally filtered by category.
   * Requires authentication (JWT cookie).
   */
  async getProducts(categoryId?: number): Promise<ProductDTO[]> {
    const endpoint = categoryId
      ? `/products?categoryId=${categoryId}`
      : '/products';
    const response = await apiClient.get<ApiListResponse<ProductDTO>>(endpoint);
    return response.data;
  },
};
