import { apiClient } from './apiClient';

// ---- Types ----

export interface CategoryDTO {
  id: number;
  name: string;
}

export type AudienceSegment = 'WOMEN' | 'MEN' | 'UNISEX';

export interface ProductDTO {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryName: string;
  categoryId: number;
  imageUrls: string[];
  audience?: AudienceSegment | string;
  occasion?: string | null;
  originState?: string | null;
  averageRating?: number;
  reviewCount?: number;
}

export interface ProductQueryParams {
  categoryId?: number;
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: 'default' | 'price_asc' | 'price_desc' | 'newest' | 'top_rated';
  audience?: 'ALL' | AudienceSegment;
  occasion?: string;
  state?: string;
  includeStateArchive?: boolean;
}

export interface ProductReviewDTO {
  id: number;
  authorName: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  canDelete?: boolean;
}

export interface ProductReviewsSummaryDTO {
  averageRating: number;
  reviewCount: number;
  verifiedCount: number;
  currentUserPurchased: boolean;
  currentUserReview?: ProductReviewDTO | null;
  ratingBreakdown?: Record<number, number>;
  reviews: ProductReviewDTO[];
}

interface ApiObjectResponse<T> {
  message?: string;
  data: T;
}

interface ProductCatalogApiResponse {
  username?: string;
  products?: ProductDTO[];
  data?: ProductDTO[];
}

// ---- API calls ----

interface ApiListResponse<T> {
  message?: string;
  data?: T[];
}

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
      if (params.audience && params.audience !== 'ALL') qs.set('audience', params.audience);
      if (params.occasion && params.occasion !== 'All') qs.set('occasion', params.occasion);
      if (params.state && params.state.trim()) qs.set('state', params.state.trim());
      if (params.includeStateArchive) qs.set('includeStateArchive', 'true');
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

  async getProductReviews(id: number): Promise<ProductReviewsSummaryDTO> {
    const res = await apiClient.get<ApiObjectResponse<ProductReviewsSummaryDTO>>(
      `/api/products/${id}/reviews`
    );
    return res.data;
  },

  async submitProductReview(
    id: number,
    payload: { rating: number; title?: string; comment: string }
  ): Promise<ProductReviewsSummaryDTO> {
    const res = await apiClient.post<ApiObjectResponse<ProductReviewsSummaryDTO>>(
      `/api/products/${id}/reviews`,
      payload
    );
    return res.data;
  },

  async deleteProductReview(productId: number, reviewId: number): Promise<ProductReviewsSummaryDTO> {
    const res = await apiClient.delete<ApiObjectResponse<ProductReviewsSummaryDTO>>(
      `/api/products/${productId}/reviews/${reviewId}`
    );
    return res.data;
  },
};
