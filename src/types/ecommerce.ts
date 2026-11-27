export type ProductCategory = 'Lighting' | 'Ceramics' | 'Workspace';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: ProductCategory;
  priceInr: number;
  shortDescription: string;
  fullDescription: string;
  origin: string;
  availability: string;
  image: string;
  imageAlt: string;
  specs: ProductSpec[];
  featuredRank: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  signedInAt: string;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
}

export type PaymentMethod = 'stripe-test-card' | 'stripe-payment-link';

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  priceInr: number;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingDetails;
  items: OrderItemSnapshot[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  paymentMethod: PaymentMethod;
  cardLast4?: string;
  status: string;
}
