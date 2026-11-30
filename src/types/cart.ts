export interface CartItemDTO {
  productId: number;
  name: string;
  firstImageUrl: string;
  unitPrice: number;
  quantity: number;
  itemTotal: number;
  stock: number;
  customizationNote?: string;
}

export interface OrderSummaryDTO {
  subtotal: number;
  shipping: number;
  totalProducts: number;
  total: number;
}

export interface CartDTO {
  items: CartItemDTO[];
  summary: OrderSummaryDTO;
}

export interface CartCountDTO {
  count: number;
}
