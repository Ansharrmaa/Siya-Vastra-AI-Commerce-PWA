import { apiClient } from './apiClient';

const STOCK_ALERTS_KEY = 'siya_vastra_stock_alerts_v1';

export interface StockAlertResponseDTO {
  subscribed: boolean;
  alreadySubscribed: boolean;
  productId: number;
  productName: string;
  email: string;
  message: string;
}

const canUseStorage = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

export const getTrackedStockAlertProductIds = (): Set<number> => {
  if (!canUseStorage()) return new Set();
  try {
    const raw = window.localStorage.getItem(STOCK_ALERTS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is number => typeof id === 'number'));
  } catch {
    return new Set();
  }
};

export const markProductAlertTracked = (productId: number): Set<number> => {
  const next = getTrackedStockAlertProductIds();
  next.add(productId);
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(STOCK_ALERTS_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
};

export const stockAlertService = {
  async subscribe(
    productId: number,
    email: string,
    customerName?: string
  ): Promise<StockAlertResponseDTO> {
    const res = await apiClient.post<{ message: string; data: StockAlertResponseDTO }>(
      `/api/products/${productId}/stock-alerts`,
      {
        email: email.trim(),
        customerName: customerName?.trim() || undefined,
      }
    );
    markProductAlertTracked(productId);
    return res.data;
  },

  async checkStatus(productId: number, email?: string): Promise<boolean> {
    const query = email ? `?email=${encodeURIComponent(email.trim())}` : '';
    const res = await apiClient.get<{ message: string; data: { subscribed: boolean } }>(
      `/api/products/${productId}/stock-alerts/status${query}`
    );
    return Boolean(res.data?.subscribed);
  },
};
