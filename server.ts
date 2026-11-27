import 'dotenv/config';
import express from 'express';
import {
  getApp,
  getApps,
  initializeApp,
  type App as FirebaseAdminApp,
} from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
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

function loadAppletConfigProjectId(): string {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return '';
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      projectId?: unknown;
    };
    const pid =
      typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
    if (!pid || pid.startsWith('remixed-')) return '';
    return pid;
  } catch {
    return '';
  }
}

function getFirebaseProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    loadAppletConfigProjectId()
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
  // Initialize with projectId only; verifyIdToken() requires no IAM permissions
  return initializeApp({ projectId });
}

async function verifyRequestUser(
  req: express.Request
): Promise<DecodedIdToken | null> {
  const adminApp = getFirebaseAdminApp();
  if (!adminApp) {
    throw new Error(
      'Firebase project ID is not configured for ID token verification.'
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

  const catalogById = new Map(SEED_CATALOG_ITEMS.map((item) => [item.id, item]));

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

    for (const rawItem of body.items) {
      const productId =
        typeof rawItem?.productId === 'string' ? rawItem.productId.trim() : '';
      const quantity =
        typeof rawItem?.quantity === 'number' &&
        Number.isInteger(rawItem.quantity)
          ? rawItem.quantity
          : 0;

      const product = catalogById.get(productId);
      if (!product || quantity < 1 || quantity > 25) {
        res.status(400).json({
          error: 'Invalid product or quantity in checkout payload.',
        });
        return;
      }

      subtotalInr += product.priceInr * quantity;
      verifiedOrderItems.push({
        productId: product.id,
        title: product.title,
        priceInr: product.priceInr,
        quantity,
      });

      lineItems.push({
        price_data: {
          currency: 'inr',
          product_data: {
            name: product.title,
            description: `${product.category} · ${product.origin}`,
          },
          unit_amount: product.priceInr * 100,
        },
        quantity,
      });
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
