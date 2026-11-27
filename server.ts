import 'dotenv/config';
import express from 'express';
import {
  applicationDefault,
  getApp,
  getApps,
  initializeApp,
  type App as FirebaseAdminApp,
} from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';
import {
  calculateShippingInr,
  SEED_CATALOG_ITEMS,
} from './src/data/seedCatalog.ts';
import type { ShippingDetails } from './src/types/ecommerce.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getFirebaseProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    ''
  );
}

function getFirebaseDatabaseId(): string {
  return (
    process.env.FIREBASE_DATABASE_ID?.trim() ||
    process.env.VITE_FIREBASE_DATABASE_ID?.trim() ||
    ''
  );
}

function getFirebaseAdminApp(): FirebaseAdminApp | null {
  const projectId = getFirebaseProjectId();
  if (!projectId) {
    return null;
  }
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp({
    credential: applicationDefault(),
    projectId,
  });
}

function getAdminFirestore(): Firestore | null {
  const app = getFirebaseAdminApp();
  if (!app) {
    return null;
  }
  const databaseId = getFirebaseDatabaseId();
  if (databaseId && databaseId !== '(default)') {
    return getFirestore(app, databaseId);
  }
  return getFirestore(app);
}

async function ensureProductsSeeded(): Promise<{
  seeded: boolean;
  count: number;
}> {
  const adminDb = getAdminFirestore();
  if (!adminDb) {
    throw new Error(
      'Firebase Admin is not configured. Set FIREBASE_PROJECT_ID (or VITE_FIREBASE_PROJECT_ID).'
    );
  }

  const existingSnap = await adminDb.collection('products').limit(1).get();
  if (!existingSnap.empty) {
    return { seeded: false, count: existingSnap.size };
  }

  const batch = adminDb.batch();
  for (const item of SEED_CATALOG_ITEMS) {
    const docRef = adminDb.collection('products').doc(item.id);
    batch.set(docRef, item);
  }
  await batch.commit();
  return { seeded: true, count: SEED_CATALOG_ITEMS.length };
}

async function verifyRequestUser(
  req: express.Request
): Promise<DecodedIdToken | null> {
  const adminApp = getFirebaseAdminApp();
  if (!adminApp) {
    throw new Error(
      'Firebase Admin is not configured. Set FIREBASE_PROJECT_ID (or VITE_FIREBASE_PROJECT_ID).'
    );
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return null;
  }

  try {
    return await getAuth(adminApp).verifyIdToken(idToken);
  } catch {
    return null;
  }
}

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    return null;
  }
  return new Stripe(key);
}

function resolveBaseUrl(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }

  const forwardedHost = req.headers['x-forwarded-host'];
  const host =
    typeof forwardedHost === 'string' && forwardedHost.trim()
      ? forwardedHost.split(',')[0].trim()
      : req.headers.host || `localhost:${PORT}`;

  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string' && forwardedProto.trim()
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'http';

  return `${proto}://${host}`;
}

function validateShipping(
  raw: unknown,
  verifiedEmail: string
): ShippingDetails | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const candidate = raw as Record<string, unknown>;

  const fullName =
    typeof candidate.fullName === 'string' ? candidate.fullName.trim() : '';
  const phone =
    typeof candidate.phone === 'string' ? candidate.phone.trim() : '';
  const addressLine =
    typeof candidate.addressLine === 'string'
      ? candidate.addressLine.trim()
      : '';
  const city = typeof candidate.city === 'string' ? candidate.city.trim() : '';
  const state =
    typeof candidate.state === 'string' ? candidate.state.trim() : '';
  const postalCode =
    typeof candidate.postalCode === 'string' ? candidate.postalCode.trim() : '';

  if (
    !fullName ||
    fullName.length > 120 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(verifiedEmail) ||
    !/^\+?[0-9\s-]{8,15}$/.test(phone) ||
    !addressLine ||
    addressLine.length > 240 ||
    !city ||
    city.length > 100 ||
    !state ||
    state.length > 100 ||
    !/^[0-9]{6}$/.test(postalCode)
  ) {
    return null;
  }

  return {
    fullName,
    email: verifiedEmail,
    phone,
    addressLine,
    city,
    state,
    postalCode,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  // Attempt background initial seed if Firebase Admin is configured
  if (getFirebaseProjectId()) {
    ensureProductsSeeded().catch((err) => {
      console.warn(
        'Initial Firestore product seed skipped or pending IAM setup:',
        err instanceof Error ? err.message : String(err)
      );
    });
  }

  app.post('/api/products/seed', async (_req, res) => {
    try {
      const result = await ensureProductsSeeded();
      res.json(result);
    } catch (error) {
      console.error('Product seed error:', error);
      res.status(503).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to seed Firestore products collection.',
      });
    }
  });

  app.post('/api/create-checkout-session', async (req, res) => {
    let decodedUser: DecodedIdToken | null = null;
    try {
      decodedUser = await verifyRequestUser(req);
    } catch (error) {
      res.status(503).json({
        error:
          error instanceof Error
            ? error.message
            : 'Firebase authentication verification is not configured.',
      });
      return;
    }

    if (!decodedUser) {
      res.status(401).json({
        error: 'Authentication required. Please sign in to continue to checkout.',
      });
      return;
    }

    const verifiedEmail = decodedUser.email?.trim() || '';
    if (!verifiedEmail) {
      res.status(400).json({
        error: 'Authenticated account must include a verified email address.',
      });
      return;
    }

    const stripe = getStripeClient();
    if (!stripe) {
      res.status(503).json({
        error:
          'Stripe is not configured on the server. Add STRIPE_SECRET_KEY in environment secrets.',
      });
      return;
    }

    const adminDb = getAdminFirestore();
    if (!adminDb) {
      res.status(503).json({
        error:
          'Firestore Admin is not configured on the server. Set FIREBASE_PROJECT_ID and grant IAM access.',
      });
      return;
    }

    const body = req.body as {
      items?: Array<{ productId?: unknown; quantity?: unknown }>;
      shipping?: unknown;
    };

    if (!Array.isArray(body?.items) || body.items.length === 0) {
      res.status(400).json({ error: 'Cart must contain at least one item.' });
      return;
    }

    if (body.items.length > 25) {
      res.status(400).json({ error: 'Too many line items in a single order.' });
      return;
    }

    const shipping = validateShipping(body.shipping, verifiedEmail);
    if (!shipping) {
      res.status(400).json({
        error: 'Please provide complete, valid Indian shipping details.',
      });
      return;
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
    const verifiedOrderItems: Array<{
      productId: string;
      title: string;
      priceInr: number;
      quantity: number;
    }> = [];

    let subtotalInr = 0;

    try {
      for (const rawItem of body.items) {
        const productId =
          typeof rawItem?.productId === 'string' ? rawItem.productId.trim() : '';
        const quantity =
          typeof rawItem?.quantity === 'number' &&
          Number.isInteger(rawItem.quantity)
            ? rawItem.quantity
            : 0;

        if (
          !productId ||
          !/^[a-zA-Z0-9_-]{1,128}$/.test(productId) ||
          quantity < 1 ||
          quantity > 25
        ) {
          res.status(400).json({
            error: 'Invalid product or quantity in checkout payload.',
          });
          return;
        }

        const productSnap = await adminDb
          .collection('products')
          .doc(productId)
          .get();

        if (!productSnap.exists) {
          res.status(400).json({
            error: `Product "${productId}" was not found in Firestore catalog.`,
          });
          return;
        }

        const productData = productSnap.data() as {
          title?: unknown;
          category?: unknown;
          origin?: unknown;
          priceInr?: unknown;
        };

        const title =
          typeof productData.title === 'string' ? productData.title : productId;
        const category =
          typeof productData.category === 'string' ? productData.category : '';
        const origin =
          typeof productData.origin === 'string' ? productData.origin : '';
        const priceInr =
          typeof productData.priceInr === 'number' &&
          Number.isFinite(productData.priceInr) &&
          productData.priceInr > 0
            ? Math.round(productData.priceInr)
            : 0;

        if (priceInr <= 0) {
          res.status(500).json({
            error: `Product "${productId}" has an invalid price in Firestore.`,
          });
          return;
        }

        subtotalInr += priceInr * quantity;
        verifiedOrderItems.push({
          productId,
          title,
          priceInr,
          quantity,
        });

        lineItems.push({
          price_data: {
            currency: 'inr',
            product_data: {
              name: title,
              description:
                category && origin ? `${category} · ${origin}` : undefined,
            },
            unit_amount: priceInr * 100,
          },
          quantity,
        });
      }
    } catch (error) {
      console.error('Firestore product price lookup error:', error);
      res.status(502).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to verify product prices from Firestore.',
      });
      return;
    }

    const shippingInr = calculateShippingInr(subtotalInr);
    if (shippingInr > 0) {
      lineItems.push({
        price_data: {
          currency: 'inr',
          product_data: {
            name: 'Insured Pan-India Delivery',
            description: 'Complimentary on orders ₹2,999 and above',
          },
          unit_amount: shippingInr * 100,
        },
        quantity: 1,
      });
    }

    const baseUrl = resolveBaseUrl(req);

    try {
      const serializedItems = JSON.stringify(verifiedOrderItems).slice(0, 490);
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: lineItems,
        customer_email: verifiedEmail,
        success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/?checkout=cancel`,
        metadata: {
          userId: decodedUser.uid,
          customerName: shipping.fullName.slice(0, 120),
          customerEmail: verifiedEmail.slice(0, 160),
          phone: shipping.phone.slice(0, 30),
          addressLine: shipping.addressLine.slice(0, 240),
          city: shipping.city.slice(0, 100),
          state: shipping.state.slice(0, 100),
          postalCode: shipping.postalCode.slice(0, 12),
          subtotalInr: String(subtotalInr),
          shippingInr: String(shippingInr),
          itemsJson: serializedItems,
        },
      });

      if (!session.url) {
        res.status(502).json({ error: 'Stripe did not return a checkout URL.' });
        return;
      }

      res.json({ url: session.url, sessionId: session.id });
    } catch (error) {
      console.error('Stripe checkout session error:', error);
      res.status(502).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to create Stripe checkout session.',
      });
    }
  });

  app.get('/api/verify-session/:id', async (req, res) => {
    let decodedUser: DecodedIdToken | null = null;
    try {
      decodedUser = await verifyRequestUser(req);
    } catch (error) {
      res.status(503).json({
        error:
          error instanceof Error
            ? error.message
            : 'Firebase authentication verification is not configured.',
      });
      return;
    }

    if (!decodedUser) {
      res.status(401).json({
        error: 'Authentication required to verify checkout session.',
      });
      return;
    }

    const stripe = getStripeClient();
    if (!stripe) {
      res.status(503).json({
        error:
          'Stripe is not configured on the server. Add STRIPE_SECRET_KEY in environment secrets.',
      });
      return;
    }

    const sessionId = req.params.id?.trim() ?? '';
    if (!/^cs_(test|live)_[a-zA-Z0-9]+$/.test(sessionId)) {
      res.status(400).json({ error: 'Invalid Stripe session identifier.' });
      return;
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const meta = session.metadata ?? {};

      if (meta.userId && meta.userId !== decodedUser.uid) {
        res.status(403).json({
          error: 'You do not have permission to verify this checkout session.',
        });
        return;
      }

      const isPaid = session.payment_status === 'paid';

      let parsedItems: Array<{
        productId: string;
        title: string;
        priceInr: number;
        quantity: number;
      }> = [];
      if (typeof meta.itemsJson === 'string') {
        try {
          const candidate = JSON.parse(meta.itemsJson);
          if (Array.isArray(candidate)) {
            parsedItems = candidate;
          }
        } catch {
          parsedItems = [];
        }
      }

      const verifiedEmail =
        decodedUser.email ||
        meta.customerEmail ||
        session.customer_email ||
        '';

      res.json({
        paid: isPaid,
        paymentStatus: session.payment_status,
        sessionId: session.id,
        userId: decodedUser.uid,
        customerEmail: verifiedEmail,
        customerName:
          meta.customerName ||
          decodedUser.name ||
          session.customer_details?.name ||
          'Customer',
        shippingAddress: {
          fullName: meta.customerName || '',
          email: verifiedEmail,
          phone: meta.phone || '',
          addressLine: meta.addressLine || '',
          city: meta.city || '',
          state: meta.state || '',
          postalCode: meta.postalCode || '',
        },
        items: parsedItems,
        subtotalInr: Number(meta.subtotalInr) || 0,
        shippingInr: Number(meta.shippingInr) || 0,
        totalInr:
          typeof session.amount_total === 'number'
            ? Math.round(session.amount_total / 100)
            : (Number(meta.subtotalInr) || 0) + (Number(meta.shippingInr) || 0),
      });
    } catch (error) {
      console.error('Stripe session verification error:', error);
      res.status(502).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to verify Stripe payment session.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sutra Objects server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
