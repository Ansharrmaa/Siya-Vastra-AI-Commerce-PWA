import { apiClient } from './apiClient';
import { ApiError } from '@/types/auth';
import {
  OrderDTO,
  OrdersListDTO,
  PaymentInitiationResponse,
  PaymentProvider,
  PaymentProviderInfo,
  ShippingAddressRequest,
} from '@/types/payment';

interface ApiWrapper<T> {
  message: string;
  data: T;
}

export const paymentService = {
  async getProviders(): Promise<PaymentProviderInfo[]> {
    const res = await apiClient.get<ApiWrapper<PaymentProviderInfo[]>>('/api/payments/providers');
    return res.data;
  },

  async initiatePayment(payload: {
    provider: PaymentProvider;
    idempotencyKey: string;
    shippingAddress: ShippingAddressRequest;
    returnUrl?: string;
    couponCode?: string;
  }): Promise<PaymentInitiationResponse> {
    const res = await apiClient.post<ApiWrapper<PaymentInitiationResponse>>('/api/payments/initiate', payload);
    return res.data;
  },

  async retryPayment(payload: {
    orderNumber: string;
    provider: PaymentProvider;
    idempotencyKey: string;
    returnUrl?: string;
  }): Promise<PaymentInitiationResponse> {
    const res = await apiClient.post<ApiWrapper<PaymentInitiationResponse>>('/api/payments/retry', payload);
    return res.data;
  },

  /**
   * Verifies completed payment with automatic client-side retry on transient network/5xx errors.
   */
  async verifyPayment(payload: {
    orderNumber: string;
    provider: PaymentProvider;
    providerOrderId: string;
    providerPaymentId?: string;
    providerSignature?: string;
  }): Promise<OrderDTO> {
    const maxAttempts = 3;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await apiClient.post<ApiWrapper<OrderDTO>>('/api/payments/verify', payload);
        return res.data;
      } catch (err) {
        lastError = err;
        const apiErr = err as ApiError;
        const isTransient = apiErr.status === 0 || apiErr.status >= 500;
        if (!isTransient || attempt === maxAttempts) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
    throw lastError;
  },

  async recordFailure(payload: {
    orderNumber: string;
    providerOrderId?: string;
    reason?: string;
  }): Promise<OrderDTO> {
    const res = await apiClient.post<ApiWrapper<OrderDTO>>('/api/payments/fail', payload);
    return res.data;
  },

  async getOrders(): Promise<OrdersListDTO> {
    const res = await apiClient.get<ApiWrapper<OrdersListDTO>>('/api/orders');
    return res.data;
  },

  async getOrder(orderNumber: string): Promise<OrderDTO> {
    const res = await apiClient.get<ApiWrapper<OrderDTO>>(`/api/orders/${orderNumber}`);
    return res.data;
  },

  async cancelOrder(orderNumber: string): Promise<OrderDTO> {
    const res = await apiClient.post<ApiWrapper<OrderDTO>>(
      `/api/orders/${encodeURIComponent(orderNumber)}/cancel`
    );
    return res.data;
  },

  async downloadInvoicePdf(orderNumber: string): Promise<void> {
    const baseUrl = apiClient.getBaseUrl();
    const resp = await fetch(
      `${baseUrl}/api/orders/${encodeURIComponent(orderNumber)}/invoice`,
      {
        method: 'GET',
        credentials: 'include',
        headers: apiClient.getAuthHeaders(),
      }
    );
    if (!resp.ok) {
      throw new Error('Unable to generate GST invoice PDF.');
    }
    const blob = await resp.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SiyaVastra-Invoice-${orderNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
