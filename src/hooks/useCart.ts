import { useCallback, useEffect, useMemo, useState } from 'react';
import { calculateShippingInr, PRODUCTS } from '../data/products';
import { storageService } from '../services/storage';
import { CartItem, Product } from '../types/ecommerce';

export interface HydratedCartItem {
  product: Product;
  quantity: number;
  lineTotalInr: number;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => storageService.loadCart());

  useEffect(() => {
    storageService.saveCart(items);
  }, [items]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of PRODUCTS) {
      map.set(product.id, product);
    }
    return map;
  }, []);

  const hydratedItems = useMemo<HydratedCartItem[]>(() => {
    return items
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;
        return {
          product,
          quantity: item.quantity,
          lineTotalInr: product.priceInr * item.quantity,
        };
      })
      .filter((entry): entry is HydratedCartItem => entry !== null);
  }, [items, productMap]);

  const itemCount = useMemo(
    () => hydratedItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [hydratedItems]
  );

  const subtotalInr = useMemo(
    () => hydratedItems.reduce((sum, entry) => sum + entry.lineTotalInr, 0),
    [hydratedItems]
  );

  const shippingInr = useMemo(() => calculateShippingInr(subtotalInr), [subtotalInr]);
  const totalInr = subtotalInr + shippingInr;

  const addItem = useCallback((productId: string, quantity = 1) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(25, item.quantity + safeQty) }
            : item
        );
      }
      return [...prev, { productId, quantity: Math.min(25, safeQty) }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    const safeQty = Math.min(25, Math.floor(quantity));
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: safeQty } : item
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    storageService.clearCart();
  }, []);

  return {
    items: hydratedItems,
    itemCount,
    subtotalInr,
    shippingInr,
    totalInr,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
