import { useCallback, useState } from 'react';
import { storageService } from '../services/storage';
import { OrderRecord, UserSession } from '../types/ecommerce';

export function useAuth() {
  const [user, setUser] = useState<UserSession | null>(() =>
    storageService.loadUserSession()
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    storageService.loadOrders()
  );

  const signIn = useCallback((name: string, email: string) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanEmail) {
      return null;
    }
    const session: UserSession = {
      id: `usr_${cleanEmail.replace(/[^a-z0-9]/g, '').slice(0, 12)}`,
      name: cleanName,
      email: cleanEmail,
      signedInAt: new Date().toISOString(),
    };
    storageService.saveUserSession(session);
    setUser(session);
    return session;
  }, []);

  const signOut = useCallback(() => {
    storageService.clearUserSession();
    setUser(null);
  }, []);

  const recordOrder = useCallback((order: OrderRecord) => {
    const updated = storageService.appendOrder(order);
    setOrders(updated);
  }, []);

  return {
    user,
    isAuthenticated: user !== null,
    orders,
    signIn,
    signOut,
    recordOrder,
  };
}
