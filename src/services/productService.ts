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
  message?: string;
  data?: T[];
}

interface ProductCatalogApiResponse {
  username?: string;
  products?: ProductDTO[];
  data?: ProductDTO[];
}

// ---- API calls ----

export const productService = {
  /**
   * Fetch all product categories.
   * Requires authentication (JWT cookie).
   */
  async getCategories(): Promise<CategoryDTO[]> {
    const response = await apiClient.get<ApiListResponse<CategoryDTO>>('/api/categories');
    return response.data || [];
  },

  /**
   * Fetch all products, optionally filtered by category name or ID.
   * Requires authentication (JWT cookie).
   */
  async getProducts(category?: string | number): Promise<ProductDTO[]> {
    let endpoint = '/api/products';
    if (typeof category === 'number') {
      endpoint = `/api/products?categoryId=${category}`;
    } else if (typeof category === 'string' && category.trim() !== '') {
      endpoint = `/api/products?category=${encodeURIComponent(category.trim())}`;
    }
    const response = await apiClient.get<ProductCatalogApiResponse>(endpoint);
    return response.products || response.data || [];
  },
};
