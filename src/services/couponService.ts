import { apiClient } from './apiClient';

export interface AvailableCouponDTO {
  code: string;
  description: string;
  discountType: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number | null;
}

export interface CouponEvaluationDTO {
  code: string;
  description: string;
  discountType: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  finalTotal: number;
}

interface ApiWrapper<T> {
  message: string;
  data: T;
}

const STORAGE_KEY = 'siyavastra_applied_coupon';

export const couponService = {
  getSavedCode(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  },

  saveCode(code: string): void {
    try {
      localStorage.setItem(STORAGE_KEY, code.trim().toUpperCase());
    } catch {
      // Ignore storage errors
    }
  },

  clearSavedCode(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  },

  async getAvailableCoupons(): Promise<AvailableCouponDTO[]> {
    const res = await apiClient.get<ApiWrapper<AvailableCouponDTO[]>>('/api/coupons/available');
    return res.data || [];
  },

  async validateCoupon(code: string): Promise<CouponEvaluationDTO> {
    const res = await apiClient.post<ApiWrapper<CouponEvaluationDTO>>('/api/coupons/validate', {
      code: code.trim().toUpperCase(),
    });
    this.saveCode(res.data.code);
    return res.data;
  },
};
