import { apiClient } from './apiClient';
import {
  User,
  RegisterRequest,
  LoginRequest,
  ForgotPasswordRequest,
  VerifyOtpRequest,
  VerifyOtpResponse,
  ResetPasswordRequest,
  ChangePasswordRequest,
  ApiMessageResponse,
} from '@/types/auth';

export const authService = {
  /**
   * User registration API: POST /api/users/register
   */
  async register(data: Pick<RegisterRequest, 'username' | 'email' | 'password'>): Promise<User> {
    return apiClient.post<User>('/api/users/register', data);
  },

  /**
   * User login API: POST /api/auth/login
   */
  async login(data: Pick<LoginRequest, 'username' | 'password'>): Promise<User> {
    const user = await apiClient.post<User>('/api/auth/login', data);
    if (user.accessToken) {
      apiClient.setAuthToken(user.accessToken);
    }
    return user;
  },

  async getGoogleClientId(): Promise<string> {
    const res = await apiClient.get<{ clientId?: string }>('/api/auth/google-client-id');
    return res.clientId || '';
  },

  async googleLogin(credential: string): Promise<User> {
    const user = await apiClient.post<User>('/api/auth/google', { credential });
    if (user.accessToken) {
      apiClient.setAuthToken(user.accessToken);
    }
    return user;
  },

  /**
   * Current user profile: GET /api/users/me
   */
  async getCurrentUser(): Promise<User> {
    return apiClient.get<User>('/api/users/me');
  },

  /**
   * Logout API: POST /api/auth/logout
   */
  async logout(): Promise<ApiMessageResponse> {
    try {
      return await apiClient.post<ApiMessageResponse>('/api/auth/logout');
    } finally {
      apiClient.clearAuthToken();
    }
  },

  // Legacy endpoints for password recovery
  async forgotPassword(data: ForgotPasswordRequest): Promise<ApiMessageResponse> {
    return apiClient.post<ApiMessageResponse>('/api/v1/auth/forgot-password', data);
  },

  async verifyResetOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    return apiClient.post<VerifyOtpResponse>('/api/v1/auth/verify-reset-otp', data);
  },

  async resetPassword(data: ResetPasswordRequest): Promise<ApiMessageResponse> {
    return apiClient.post<ApiMessageResponse>('/api/v1/auth/reset-password', data);
  },

  async changePassword(data: ChangePasswordRequest): Promise<ApiMessageResponse> {
    return apiClient.post<ApiMessageResponse>('/api/auth/change-password', data);
  },
};
