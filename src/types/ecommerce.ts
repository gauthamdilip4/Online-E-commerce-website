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
  imageKey: string;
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

export interface AuthUser {
  uid: string;
  name: string;
  email: string;
  photoURL: string | null;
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
  userId: string;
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
  paymentStatus: 'paid';
  status: string;
}
