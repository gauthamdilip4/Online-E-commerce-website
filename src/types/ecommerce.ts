export type ProductCategory = 'Lighting' | 'Ceramics' | 'Workspace';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface CatalogItem {
  id: string;
  sku: string;
  title: string;
  category: ProductCategory;
  priceInr: number;
  shortDescription: string;
  fullDescription: string;
  origin: string;
  availability: string;
  imageAlt: string;
  specs: ProductSpec[];
  featuredRank: number;
}

export interface Product extends CatalogItem {
  image: string;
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

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  priceInr: number;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  stripeSessionId: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: ShippingDetails;
  items: OrderItemSnapshot[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  paymentMethod: 'stripe-checkout';
  paymentStatus: string;
  status: string;
}
