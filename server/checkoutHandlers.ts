import {
  cert,
  getApp,
  getApps,
  initializeApp,
  type App as FirebaseAdminApp,
} from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import {
  calculateShippingInr,
  SEED_CATALOG_ITEMS,
} from '../src/data/seedCatalog.js';
import type { ShippingDetails } from '../src/types/ecommerce.js';

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  query?: Record<string, unknown>;
  params?: Record<string, string | undefined>;
  protocol?: string;
}

export interface ApiResponse {
  status: (statusCode: number) => ApiResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string | string[]) => unknown;
}

const catalogById = new Map(SEED_CATALOG_ITEMS.map((item) => [item.id, item]));

function getHeader(req: ApiRequest, name: string): string {
  const val = req.headers[name.toLowerCase()];
  if (Array.isArray(val)) return val[0]?.trim() || '';
  return typeof val === 'string' ? val.trim() : '';
}

function parseJsonBody(rawBody: unknown): Record<string, unknown> {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody);
      return typeof parsed === 'object' && parsed !== null
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(rawBody)) {
    try {
      const parsed = JSON.parse(rawBody.toString('utf8'));
      return typeof parsed === 'object' && parsed !== null
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return typeof rawBody === 'object' ? (rawBody as Record<string, unknown>) : {};
}

function loadAppletConfigProjectId(): string {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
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

interface ServiceAccountEnv {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

function getServiceAccountFromEnv(): ServiceAccountEnv | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as {
        project_id?: string;
        projectId?: string;
        client_email?: string;
        clientEmail?: string;
        private_key?: string;
        privateKey?: string;
      };
      const projectId = (parsed.project_id || parsed.projectId || '').trim();
      const clientEmail = (parsed.client_email || parsed.clientEmail || '').trim();
      const privateKey = (parsed.private_key || parsed.privateKey || '')
        .replace(/\\n/g, '\n')
        .trim();
      if (projectId && clientEmail && privateKey) {
        return { projectId, clientEmail, privateKey };
      }
    } catch {
      // Fall through to individual environment variables
    }
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    '';
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim() || '';
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || '')
    .replace(/\\n/g, '\n')
    .trim();

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }

  return null;
}

function getFirebaseProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    loadAppletConfigProjectId()
  );
}

function getFirebaseAdminApp(): FirebaseAdminApp | null {
  if (getApps().length > 0) {
    return getApp();
  }

  const serviceAccount = getServiceAccountFromEnv();
  if (serviceAccount) {
    return initializeApp({
      credential: cert({
        projectId: serviceAccount.projectId,
        clientEmail: serviceAccount.clientEmail,
        privateKey: serviceAccount.privateKey,
      }),
      projectId: serviceAccount.projectId,
    });
  }

  const projectId = getFirebaseProjectId();
  if (!projectId) {
    return null;
  }

  // Initialize with projectId only; verifyIdToken() requires no IAM permissions
  return initializeApp({ projectId });
}

async function verifyRequestUser(
  req: ApiRequest
): Promise<DecodedIdToken | null> {
  const adminApp = getFirebaseAdminApp();
  if (!adminApp) {
    throw new Error(
      'Firebase project ID is not configured for ID token verification.'
    );
  }

  const authHeader = getHeader(req, 'authorization');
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

function resolveBaseUrl(req: ApiRequest): string {
  const siteUrl = process.env.SITE_URL?.trim();
  if (siteUrl && /^https?:\/\//i.test(siteUrl)) {
    return siteUrl.replace(/\/+$/, '');
  }

  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && appUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(appUrl)) {
    return appUrl.replace(/\/+$/, '');
  }

  const originHeader = getHeader(req, 'origin');
  if (originHeader && /^https?:\/\//i.test(originHeader)) {
    try {
      const parsed = new URL(originHeader);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Ignore invalid origin header
    }
  }

  const forwardedHost = getHeader(req, 'x-forwarded-host');
  const rawHost =
    (forwardedHost ? forwardedHost.split(',')[0].trim() : getHeader(req, 'host')) ||
    '';

  const forwardedProto = getHeader(req, 'x-forwarded-proto');
  const rawProto =
    (forwardedProto ? forwardedProto.split(',')[0].trim() : '') ||
    req.protocol ||
    (rawHost.startsWith('localhost') || rawHost.startsWith('127.0.0.1')
      ? 'http'
      : 'https');
  const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';

  if (rawHost && /^[a-zA-Z0-9.-]+(?::[0-9]+)?$/.test(rawHost)) {
    return `${proto}://${rawHost}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
  }

  return 'http://localhost:3000';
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

export async function handleCreateCheckoutSession(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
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

  const body = parseJsonBody(req.body) as {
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
      typeof rawItem?.quantity === 'number' && Number.isInteger(rawItem.quantity)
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

    res.status(200).json({ url: session.url, sessionId: session.id });
  } catch (error) {
    console.error('Stripe checkout session error:', error);
    res.status(502).json({
      error:
        error instanceof Error
          ? error.message
          : 'Unable to create Stripe checkout session.',
    });
  }
}

export async function handleVerifySession(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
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

  const rawParamId =
    req.params?.id ??
    (Array.isArray(req.query?.id) ? req.query?.id[0] : req.query?.id) ??
    '';
  const sessionId = typeof rawParamId === 'string' ? rawParamId.trim() : '';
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
      decodedUser.email || meta.customerEmail || session.customer_email || '';

    res.status(200).json({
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
}
