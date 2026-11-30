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
  price: number;
  stock: number;
  categoryName: string;
  categoryId: number;
  imageUrls: string[];
}

export interface ProductQueryParams {
  categoryId?: number;
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: 'default' | 'price_asc' | 'price_desc' | 'newest';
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
   * Fetch all product categories (public catalog endpoint).
   */
  async getCategories(): Promise<CategoryDTO[]> {
    const response = await apiClient.get<ApiListResponse<CategoryDTO>>('/api/categories');
    return response.data || [];
  },

  /**
   * Fetch products with optional category, search, price bounds, availability, and sort.
   * Accepts either a legacy category number/string or a ProductQueryParams object.
   */
  async getProducts(params?: string | number | ProductQueryParams): Promise<ProductDTO[]> {
    const qs = new URLSearchParams();

    if (typeof params === 'number') {
      qs.set('categoryId', String(params));
    } else if (typeof params === 'string' && params.trim() !== '') {
      qs.set('category', params.trim());
    } else if (params && typeof params === 'object') {
      if (params.categoryId !== undefined) qs.set('categoryId', String(params.categoryId));
      if (params.category && params.category.trim()) qs.set('category', params.category.trim());
      if (params.q && params.q.trim()) qs.set('q', params.q.trim());
      if (params.minPrice !== undefined) qs.set('minPrice', String(params.minPrice));
      if (params.maxPrice !== undefined) qs.set('maxPrice', String(params.maxPrice));
      if (params.inStockOnly) qs.set('inStockOnly', 'true');
      if (params.sort && params.sort !== 'default') qs.set('sort', params.sort);
    }

    const queryString = qs.toString();
    const endpoint = queryString ? `/api/products?${queryString}` : '/api/products';
    const response = await apiClient.get<ProductCatalogApiResponse>(endpoint);
    return response.products || response.data || [];
  },

  /**
   * Fetch single product details by ID (public catalog endpoint).
   */
  async getProductById(id: number): Promise<ProductDTO> {
    return apiClient.get<ProductDTO>(`/api/products/${id}`);
  },
};
