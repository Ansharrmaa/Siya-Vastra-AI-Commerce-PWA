import { apiClient } from './apiClient';
import {
  AdminAddProductRequest,
  AdminAiAskResponse,
  AdminAiTurn,
  AdminBusinessReportDTO,
  AdminCreateAdminRequest,
  AdminModifyUserRequest,
  AdminProductDTO,
  AdminTimeSeriesReportDTO,
  AdminUpdateProductRequest,
  AdminUserDTO,
} from '@/types/admin';
import { FulfillmentStatus, OrderDTO } from '@/types/payment';

interface ApiWrapper<T> {
  message: string;
  data: T;
}

export const adminService = {
  async getDashboardStats(): Promise<Record<string, unknown>> {
    return apiClient.get<Record<string, unknown>>('/admin/dashboard');
  },

  async addProduct(payload: AdminAddProductRequest): Promise<AdminProductDTO> {
    const res = await apiClient.post<ApiWrapper<AdminProductDTO>>('/admin/products', payload);
    return res.data;
  },

  async getProducts(): Promise<AdminProductDTO[]> {
    const res = await apiClient.get<ApiWrapper<AdminProductDTO[]>>('/admin/products');
    return res.data || [];
  },

  async getLowStockProducts(threshold = 5): Promise<AdminProductDTO[]> {
    const res = await apiClient.get<ApiWrapper<AdminProductDTO[]>>(
      `/admin/products/low-stock?threshold=${threshold}`
    );
    return res.data || [];
  },

  async updateProduct(productId: number, payload: AdminUpdateProductRequest): Promise<AdminProductDTO> {
    const res = await apiClient.request<ApiWrapper<AdminProductDTO>>(
      `/admin/products/${productId}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
    return res.data;
  },

  async uploadProductImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.request<ApiWrapper<{ imageUrl: string }>>(
      '/admin/products/upload-image',
      {
        method: 'POST',
        body: formData,
      }
    );
    return res.data.imageUrl;
  },

  async deleteProduct(productId: number): Promise<string> {
    const res = await apiClient.request<ApiWrapper<null>>(`/admin/products/${productId}`, {
      method: 'DELETE',
    });
    return res.message;
  },

  async listUsers(): Promise<AdminUserDTO[]> {
    const res = await apiClient.get<ApiWrapper<AdminUserDTO[]>>('/admin/users');
    return res.data || [];
  },

  async createAdmin(payload: AdminCreateAdminRequest): Promise<AdminUserDTO> {
    const res = await apiClient.post<ApiWrapper<AdminUserDTO>>('/admin/users/create-admin', payload);
    return res.data;
  },

  async getUserById(userId: number): Promise<AdminUserDTO> {
    const res = await apiClient.get<ApiWrapper<AdminUserDTO>>(`/admin/users/${userId}`);
    return res.data;
  },

  async modifyUser(userId: number, payload: AdminModifyUserRequest): Promise<AdminUserDTO> {
    const res = await apiClient.request<ApiWrapper<AdminUserDTO>>(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async getDailyReport(date: string): Promise<AdminBusinessReportDTO> {
    const res = await apiClient.get<ApiWrapper<AdminBusinessReportDTO>>(
      `/admin/reports/daily?date=${encodeURIComponent(date)}`
    );
    return res.data;
  },

  async getMonthlyReport(month: number, year: number): Promise<AdminBusinessReportDTO> {
    const res = await apiClient.get<ApiWrapper<AdminBusinessReportDTO>>(
      `/admin/reports/monthly?month=${month}&year=${year}`
    );
    return res.data;
  },

  async getYearlyReport(year: number): Promise<AdminBusinessReportDTO> {
    const res = await apiClient.get<ApiWrapper<AdminBusinessReportDTO>>(
      `/admin/reports/yearly?year=${year}`
    );
    return res.data;
  },

  async getOverallReport(): Promise<AdminBusinessReportDTO> {
    const res = await apiClient.get<ApiWrapper<AdminBusinessReportDTO>>('/admin/reports/overall');
    return res.data;
  },

  async getTimeSeriesReport(
    period: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL' = 'OVERALL'
  ): Promise<AdminTimeSeriesReportDTO> {
    const res = await apiClient.get<ApiWrapper<AdminTimeSeriesReportDTO>>(
      `/admin/reports/timeseries?period=${encodeURIComponent(period)}`
    );
    return res.data;
  },

  async getOrders(): Promise<OrderDTO[]> {
    const res = await apiClient.get<ApiWrapper<OrderDTO[]>>('/admin/orders');
    return res.data || [];
  },

  async updateOrderFulfillment(orderNumber: string, status: FulfillmentStatus): Promise<OrderDTO> {
    const res = await apiClient.request<ApiWrapper<OrderDTO>>(
      `/admin/orders/${encodeURIComponent(orderNumber)}/fulfillment`,
      {
        method: 'PUT',
        body: JSON.stringify({ status }),
      }
    );
    return res.data;
  },

  async askAdminAi(message: string, history: AdminAiTurn[] = []): Promise<AdminAiAskResponse> {
    const res = await apiClient.post<ApiWrapper<AdminAiAskResponse>>('/admin/chat/ask', {
      message,
      history,
    });
    return res.data;
  },
};
