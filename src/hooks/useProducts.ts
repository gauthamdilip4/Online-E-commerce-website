import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { resolveProductImage } from '../data/productImages';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../lib/firebase';
import { CatalogItem, Product } from '../types/ecommerce';

function hydrateProduct(docId: string, data: CatalogItem): Product {
  const imageKey = data.imageKey || docId;
  return {
    ...data,
    id: data.id || docId,
    imageKey,
    image: resolveProductImage(imageKey),
  };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!isFirebaseConfigured || !db) {
      setIsLoading(false);
      setError(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* environment variables to load products from Firestore.'
      );
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const productsRef = collection(db, 'products');
      const productsQuery = query(productsRef, orderBy('featuredRank', 'asc'));
      let snapshot;
      try {
        snapshot = await getDocs(productsQuery);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'products');
      }

      if (snapshot.empty) {
        const seedRes = await fetch('/api/products/seed', { method: 'POST' });
        if (!seedRes.ok) {
          const payload = (await seedRes.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(
            payload.error || 'Products collection is empty and could not be seeded.'
          );
        }

        try {
          snapshot = await getDocs(productsQuery);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'products');
        }
      }

      const loaded = snapshot.docs.map((docSnap) =>
        hydrateProduct(docSnap.id, docSnap.data() as CatalogItem)
      );
      setProducts(loaded);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load products from Firestore.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const fetchProductById = useCallback(
    async (id: string): Promise<Product | null> => {
      if (!isFirebaseConfigured || !db || !id) {
        return null;
      }

      const cached = products.find((item) => item.id === id);
      if (cached) {
        return cached;
      }

      const path = `products/${id}`;
      try {
        const snap = await getDoc(doc(db, 'products', id));
        if (!snap.exists()) {
          return null;
        }
        return hydrateProduct(snap.id, snap.data() as CatalogItem);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, path);
      }
    },
    [products]
  );

  return {
    products,
    isLoading,
    error,
    retry: fetchProducts,
    fetchProductById,
  };
}
