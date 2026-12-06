export interface User {
  id?: number | string;
  username: string;
  role: 'ADMIN' | 'CUSTOMER';
  adminTier?: 'MAIN_ADMIN' | 'SUB_ADMIN';
  adminPermissions?: string[];
  email?: string;
  fullName?: string;
  mobileNumber?: string;
  accessToken?: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName?: string;
  mobileNumber?: string;
  confirmPassword?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  identifier?: string;
}

export interface ForgotPasswordRequest {
  identifier: string;
}

export interface VerifyOtpRequest {
  identifier: string;
  otp: string;
}

export interface VerifyOtpResponse {
  resetToken: string;
  expiresInSeconds: number;
}

export interface ResetPasswordRequest {
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface CsrfResponse {
  token: string;
  headerName: string;
  parameterName: string;
}

export interface ApiMessageResponse {
  message: string;
  data?: unknown;
}

export interface ApiError {
  status: number;
  error?: string;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string>;
  errorCode?: string;
  retryable?: boolean;
  suggestedAction?: string;
  orderNumber?: string;
  remainingRetries?: number;
}
