export interface AdminAddProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId?: number;
  category?: string;
  imageUrl: string;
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
  notifiedSubscribersCount?: number;
}

export interface AdminUserDTO {
  id: number;
  username: string;
  email: string;
  role: 'ADMIN' | 'CUSTOMER';
  createdAt: string;
}

export interface AdminModifyUserRequest {
  username: string;
  email: string;
  role: 'ADMIN' | 'CUSTOMER';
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
