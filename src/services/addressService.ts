import { apiClient } from './apiClient';

export interface SavedAddressDTO {
  id: number;
  label: string;
  recipientName?: string;
  phone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number;
  source?: 'gps' | 'manual';
  isDefault: boolean;
  formattedAddress: string;
}

export interface PinServiceabilityDTO {
  postalCode: string;
  serviceable: boolean;
  codAvailable: boolean;
  estimatedDays: number;
  estimatedDate: string;
  serviceTier: string;
  bannerText: string;
}

interface ApiWrapper<T> {
  message: string;
  data: T;
}

export const addressService = {
  async listAddresses(): Promise<SavedAddressDTO[]> {
    const res = await apiClient.get<ApiWrapper<SavedAddressDTO[]>>('/api/addresses');
    return res.data || [];
  },

  async saveAddress(payload: {
    label: string;
    recipientName?: string;
    phone?: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    accuracyMeters?: number;
    source?: string;
    makeDefault?: boolean;
  }): Promise<SavedAddressDTO> {
    const res = await apiClient.post<ApiWrapper<SavedAddressDTO>>('/api/addresses', payload);
    return res.data;
  },

  async setDefaultAddress(id: number): Promise<SavedAddressDTO> {
    const res = await apiClient.request<ApiWrapper<SavedAddressDTO>>(
      `/api/addresses/${id}/default`,
      { method: 'PUT' }
    );
    return res.data;
  },

  async deleteAddress(id: number): Promise<void> {
    await apiClient.request<ApiWrapper<unknown>>(`/api/addresses/${id}`, {
      method: 'DELETE',
    });
  },

  async checkServiceability(postalCode: string): Promise<PinServiceabilityDTO> {
    const res = await apiClient.get<ApiWrapper<PinServiceabilityDTO>>(
      `/api/addresses/serviceability?postalCode=${encodeURIComponent(postalCode.trim())}`
    );
    return res.data;
  },
};
