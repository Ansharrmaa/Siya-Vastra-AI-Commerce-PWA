export interface AdminAddProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId?: number;
  category?: string;
  imageUrl?: string;
  imageUrls?: string[];
  audience?: string;
  occasion?: string;
}

export interface AdminUpdateProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId?: number;
  category?: string;
  imageUrl?: string;
  imageUrls?: string[];
  audience?: string;
  occasion?: string;
}

export interface AdminProductDTO {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryName: string;
  categoryId: number;
  imageUrls: string[];
  audience?: string;
  occasion?: string;
  notifiedSubscribersCount?: number;
}

export interface AdminUserDTO {
  id: number;
  username: string;
  email: string;
  role: 'ADMIN' | 'CUSTOMER';
  adminTier?: 'MAIN_ADMIN' | 'SUB_ADMIN' | null;
  adminPermissions?: string[];
  active?: boolean;
  createdAt: string;
}

export interface AdminModifyUserRequest {
  username: string;
  email: string;
  role: 'ADMIN' | 'CUSTOMER';
  adminTier?: 'MAIN_ADMIN' | 'SUB_ADMIN';
  adminPermissions?: string[];
}

export interface AdminCategorySaleDTO {
  categoryName: string;
  itemsSold: number;
  categoryRevenue: number;
}

export interface AdminBusinessReportDTO {
  periodType: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL';
  periodLabel: string;
  totalOrders: number;
  totalRevenue: number;
  totalItemsSold: number;
  hasSales: boolean;
  categorySales: AdminCategorySaleDTO[];
}

export interface AdminTimeSeriesBucket {
  label: string;
  revenue: number;
  orderCount: number;
  itemsSold: number;
}

export interface AdminTimeSeriesReportDTO {
  periodType: 'DAILY' | 'MONTHLY' | 'YEARLY' | 'OVERALL';
  periodLabel: string;
  totalRevenue: number;
  averageOrderValue: number;
  successOrders: number;
  failedOrders: number;
  cancelledOrders: number;
  pendingOrders: number;
  totalAttemptedOrders: number;
  conversionRatePct: number;
  points: AdminTimeSeriesBucket[];
}

export interface AdminCreateAdminRequest {
  username: string;
  email: string;
  fullName: string;
  mobileNumber?: string;
  password: string;
  adminTier?: 'MAIN_ADMIN' | 'SUB_ADMIN';
  adminPermissions?: string[];
}

export interface AdminAiTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AdminAiMetricsSnapshot {
  revenue: number | string;
  aov: number | string;
  conversionRatePct: number;
  successOrders: number;
  failedOrders: number;
  outOfStockCount: number;
  lowStockCount: number;
  openTickets: number;
  totalUsers: number;
  adminCount: number;
}

export interface AdminAiAskResponse {
  reply: string;
  mode: string;
  metrics: AdminAiMetricsSnapshot;
}

export interface AdminCouponDTO {
  id: number;
  code: string;
  description: string;
  discountType: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number | null;
  active: boolean;
  expiresAt?: string | null;
}

export interface AdminCreateCouponRequest {
  code: string;
  description: string;
  discountType: 'FLAT' | 'PERCENTAGE';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  active?: boolean;
}

export interface AdminAuditLogDTO {
  id: number;
  actorUsername: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface BulkProductUpdateItem {
  id: number;
  price?: number;
  stock?: number;
}

export interface AdminCohortAnalyticsDTO {
  activeCartUsers: number;
  activeCartValue: number;
  checkoutDropOffOrders: number;
  uniqueBuyersCount: number;
  repeatBuyersCount: number;
  repeatBuyerRatePct: number;
  topCustomerLtv: number;
  topCartProducts: Array<{ productName: string; cartUnits: number }>;
}
