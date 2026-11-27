import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { calculateShippingInr } from '../data/productImages';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { storageService } from '../services/storage';
import { AuthUser, CartItem, Product } from '../types/ecommerce';

export interface HydratedCartItem {
  product: Product;
  quantity: number;
  lineTotalInr: number;
}

export function useCart(
  user: AuthUser | null,
  authReady: boolean,
  products: Product[]
) {
  const [items, setItems] = useState<CartItem[]>(() =>
    storageService.loadGuestCart()
  );
  const mergedUidRef = useRef<string | null>(null);

  // Persist guest cart in localStorage when signed out
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      storageService.saveGuestCart(items);
    }
  }, [items, user, authReady]);

  // Sync Firestore cart & merge guest cart upon login
  useEffect(() => {
    if (!authReady) return;

    if (!user || !db) {
      mergedUidRef.current = null;
      setItems(storageService.loadGuestCart());
      return;
    }

    const firestoreDb = db;
    const cartCollectionPath = `users/${user.uid}/cart`;
    const cartRef = collection(firestoreDb, 'users', user.uid, 'cart');

    let isActive = true;

    const mergeGuestCartIfNeeded = async () => {
      if (mergedUidRef.current === user.uid) return;
      mergedUidRef.current = user.uid;

      const guestItems = storageService.loadGuestCart();
      if (guestItems.length === 0) return;

      try {
        const existingSnap = await getDocs(cartRef);
        const existingQtyById = new Map<string, number>();
        for (const docSnap of existingSnap.docs) {
          const data = docSnap.data() as { quantity?: unknown };
          if (typeof data.quantity === 'number') {
            existingQtyById.set(docSnap.id, data.quantity);
          }
        }

        const batch = writeBatch(firestoreDb);
        for (const guestItem of guestItems) {
          const currentQty = existingQtyById.get(guestItem.productId) ?? 0;
          const mergedQty = Math.min(25, currentQty + guestItem.quantity);
          const itemRef = doc(
            firestoreDb,
            'users',
            user.uid,
            'cart',
            guestItem.productId
          );
          batch.set(itemRef, {
            productId: guestItem.productId,
            quantity: mergedQty,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        storageService.clearGuestCart();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, cartCollectionPath);
      }
    };

    void mergeGuestCartIfNeeded();

    const unsubscribe = onSnapshot(
      cartRef,
      (snapshot) => {
        if (!isActive) return;
        const remoteItems: CartItem[] = snapshot.docs
          .map((docSnap) => {
            const data = docSnap.data() as {
              productId?: unknown;
              quantity?: unknown;
            };
            const qty =
              typeof data.quantity === 'number' && data.quantity > 0
                ? data.quantity
                : 0;
            return {
              productId:
                typeof data.productId === 'string'
                  ? data.productId
                  : docSnap.id,
              quantity: qty,
            };
          })
          .filter((entry) => entry.quantity > 0);
        setItems(remoteItems);
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, cartCollectionPath);
      }
    );

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, [user, authReady]);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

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

  const shippingInr = useMemo(
    () => calculateShippingInr(subtotalInr),
    [subtotalInr]
  );
  const totalInr = subtotalInr + shippingInr;

  const addItem = useCallback(
    async (productId: string, quantity = 1) => {
      const safeQty = Math.max(1, Math.floor(quantity));
      if (!user || !db) {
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
        return;
      }

      const existing = items.find((item) => item.productId === productId);
      const nextQty = Math.min(25, (existing?.quantity ?? 0) + safeQty);
      const docPath = `users/${user.uid}/cart/${productId}`;

      try {
        await setDoc(doc(db, 'users', user.uid, 'cart', productId), {
          productId,
          quantity: nextQty,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, docPath);
      }
    },
    [user, items]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!user || !db) {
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
        return;
      }

      const docPath = `users/${user.uid}/cart/${productId}`;
      const itemRef = doc(db, 'users', user.uid, 'cart', productId);

      try {
        if (quantity <= 0) {
          await deleteDoc(itemRef);
        } else {
          await setDoc(itemRef, {
            productId,
            quantity: Math.min(25, Math.floor(quantity)),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          quantity <= 0 ? OperationType.DELETE : OperationType.UPDATE,
          docPath
        );
      }
    },
    [user]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!user || !db) {
        setItems((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }

      const docPath = `users/${user.uid}/cart/${productId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'cart', productId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
    },
    [user]
  );

  const clearCart = useCallback(async () => {
    if (!user || !db) {
      setItems([]);
      storageService.clearGuestCart();
      return;
    }

    const cartPath = `users/${user.uid}/cart`;
    try {
      const snap = await getDocs(collection(db, 'users', user.uid, 'cart'));
      if (snap.empty) {
        setItems([]);
        return;
      }
      const batch = writeBatch(db);
      for (const docSnap of snap.docs) {
        batch.delete(docSnap.ref);
      }
      await batch.commit();
      setItems([]);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, cartPath);
    }
  }, [user]);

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
