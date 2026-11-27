export type PaymentProvider = 'RAZORPAY' | 'CASHFREE' | 'COD';

export type OrderStatus =
  | 'PAYMENT_PENDING'
  | 'PAID'
  | 'CONFIRMED'
  | 'PAYMENT_FAILED'
  | 'REFUND_REQUIRED'
  | 'REFUNDED'
  | 'EXPIRED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'INITIATED'
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'ABANDONED'
  | 'REFUND_PENDING'
  | 'REFUNDED';

export interface ShippingAddressRequest {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentProviderInfo {
  provider: PaymentProvider;
  displayName: string;
  online: boolean;
  enabled: boolean;
  configured: boolean;
  description: string;
  badge: string;
}

export interface PaymentInitiationResponse {
  orderNumber: string;
  orderStatus: OrderStatus;
  provider: PaymentProvider;
  amount: number;
  currency: string;
  attemptNumber: number;
  maxRetries: number;
  providerOrderId: string;
  paymentSessionId?: string;
  publicKey?: string;
  mode?: string;
  instantConfirmed: boolean;
  message: string;
}

export interface OrderItemDTO {
  productId: number;
  productName: string;
  firstImageUrl?: string;
  unitPrice: number;
  quantity: number;
  itemTotal: number;
}

export interface PaymentAttemptDTO {
  attemptNumber: number;
  provider: PaymentProvider;
  status: PaymentStatus;
  amount: number;
  providerOrderId?: string;
  providerPaymentId?: string;
  failureReason?: string;
  createdAt: string;
}

export interface OrderDTO {
  orderNumber: string;
  status: OrderStatus;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  currency: string;
  shippingName: string;
  shippingPhone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  retryCount: number;
  maxRetries: number;
  expiresAt: string;
  createdAt: string;
  items: OrderItemDTO[];
  paymentAttempts: PaymentAttemptDTO[];
}
