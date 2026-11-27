import { CartItem } from '../types/ecommerce';

const GUEST_CART_KEY = 'sutra_objects_guest_cart_v1';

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
    // Ignore storage restrictions gracefully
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
  loadGuestCart(): CartItem[] {
    const items = safeReadJson<unknown>(GUEST_CART_KEY, []);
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

  saveGuestCart(items: CartItem[]): void {
    safeWriteJson(GUEST_CART_KEY, items);
  },

  clearGuestCart(): void {
    safeRemove(GUEST_CART_KEY);
  },
};
