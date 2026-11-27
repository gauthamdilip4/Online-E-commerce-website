import { CartItem, OrderRecord, UserSession } from '../types/ecommerce';

const STORAGE_KEYS = {
  CART: 'sutra_objects_cart_v1',
  AUTH: 'sutra_objects_auth_v1',
  ORDERS: 'sutra_objects_orders_v1',
  STRIPE_LINK: 'sutra_objects_stripe_link_v1',
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}

function safeRemove(key: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors gracefully
  }
}

export const storageService = {
  loadCart(): CartItem[] {
    const items = safeReadJson<unknown>(STORAGE_KEYS.CART, []);
    if (!Array.isArray(items)) {
      return [];
    }
    return items.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).productId === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        Number.isFinite((item as CartItem).quantity) &&
        (item as CartItem).quantity > 0
    );
  },

  saveCart(items: CartItem[]): void {
    safeWriteJson(STORAGE_KEYS.CART, items);
  },

  clearCart(): void {
    safeRemove(STORAGE_KEYS.CART);
  },

  loadUserSession(): UserSession | null {
    const session = safeReadJson<unknown>(STORAGE_KEYS.AUTH, null);
    if (
      typeof session === 'object' &&
      session !== null &&
      typeof (session as UserSession).name === 'string' &&
      typeof (session as UserSession).email === 'string'
    ) {
      return session as UserSession;
    }
    return null;
  },

  saveUserSession(session: UserSession): void {
    safeWriteJson(STORAGE_KEYS.AUTH, session);
  },

  clearUserSession(): void {
    safeRemove(STORAGE_KEYS.AUTH);
  },

  loadOrders(): OrderRecord[] {
    const orders = safeReadJson<unknown>(STORAGE_KEYS.ORDERS, []);
    return Array.isArray(orders) ? (orders as OrderRecord[]) : [];
  },

  appendOrder(order: OrderRecord): OrderRecord[] {
    const existing = storageService.loadOrders();
    const updated = [order, ...existing].slice(0, 20);
    safeWriteJson(STORAGE_KEYS.ORDERS, updated);
    return updated;
  },

  loadCustomStripeLink(): string {
    const value = safeReadJson<unknown>(STORAGE_KEYS.STRIPE_LINK, '');
    return typeof value === 'string' ? value : '';
  },

  saveCustomStripeLink(url: string): void {
    if (!url.trim()) {
      safeRemove(STORAGE_KEYS.STRIPE_LINK);
      return;
    }
    safeWriteJson(STORAGE_KEYS.STRIPE_LINK, url.trim());
  },
};
