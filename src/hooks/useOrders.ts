import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { AuthUser, OrderRecord } from '../types/ecommerce';

export function useOrders(user: AuthUser | null, authReady: boolean) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!authReady) return;

    if (!user || !db) {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const ordersPath = `users/${user.uid}/orders`;
    const ordersQuery = query(
      collection(db, 'users', user.uid, 'orders'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list: OrderRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const createdAtValue =
            data.createdAt instanceof Timestamp
              ? data.createdAt.toDate().toISOString()
              : typeof data.createdAt === 'string'
                ? data.createdAt
                : new Date().toISOString();

          return {
            orderId: String(data.orderId || docSnap.id),
            userId: String(data.userId || user.uid),
            stripeSessionId: String(data.stripeSessionId || docSnap.id),
            createdAt: createdAtValue,
            customerName: String(data.customerName || ''),
            customerEmail: String(data.customerEmail || ''),
            shippingAddress: data.shippingAddress,
            items: Array.isArray(data.items) ? data.items : [],
            subtotalInr: Number(data.subtotalInr) || 0,
            shippingInr: Number(data.shippingInr) || 0,
            totalInr: Number(data.totalInr) || 0,
            paymentMethod: 'stripe-checkout',
            paymentStatus: 'paid',
            status: String(data.status || 'Confirmed — Preparing Shipment'),
          };
        });
        setOrders(list);
        setIsLoading(false);
      },
      (err) => {
        setIsLoading(false);
        handleFirestoreError(err, OperationType.LIST, ordersPath);
      }
    );

    return () => unsubscribe();
  }, [user, authReady]);

  const saveVerifiedOrder = useCallback(
    async (
      uid: string,
      order: Omit<OrderRecord, 'createdAt' | 'userId'>
    ): Promise<boolean> => {
      if (!db) {
        throw new Error('Firestore is not configured.');
      }

      const docPath = `users/${uid}/orders/${order.stripeSessionId}`;
      const orderRef = doc(db, 'users', uid, 'orders', order.stripeSessionId);

      try {
        const existingSnap = await getDoc(orderRef);
        if (existingSnap.exists()) {
          // Already recorded for this Stripe session; avoid duplicate writes
          return false;
        }

        await setDoc(orderRef, {
          orderId: order.orderId,
          userId: uid,
          stripeSessionId: order.stripeSessionId,
          createdAt: serverTimestamp(),
          customerName: order.customerName,
          customerEmail: order.customerEmail,
          shippingAddress: order.shippingAddress,
          items: order.items,
          subtotalInr: order.subtotalInr,
          shippingInr: order.shippingInr,
          totalInr: order.totalInr,
          paymentMethod: 'stripe-checkout',
          paymentStatus: 'paid',
          status: order.status,
        });
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      }
    },
    []
  );

  return {
    orders,
    isLoading,
    saveVerifiedOrder,
  };
}
