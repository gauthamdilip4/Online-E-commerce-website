# Sutra Objects — Indian Design & Homeware Storefront

A responsive React + TypeScript + Express + Firebase + Stripe Checkout e-commerce application priced in Indian Rupees (`₹`).

## Architecture & Features

- **Firebase Authentication (`src/hooks/useAuth.ts`, `src/components/AuthModal.tsx`)**
  - Supports Email/Password sign up & log in, Google Sign-In (`signInWithPopup`), sign out, and persistent session state via `onAuthStateChanged`.
  - Checkout and Buy Now require sign-in (opening the login modal if signed out and resuming checkout once authenticated).
- **Firebase Configuration (`src/lib/firebase.ts`)**
  - Reads `VITE_FIREBASE_*` environment variables when provided and falls back automatically to the provisioned `firebase-applet-config.json` so preview and published deployments work without manual key entry.
- **Dynamic Firestore Product Listings (`src/hooks/useProducts.ts`)**
  - Queries the Firestore `products` collection with loading skeletons and a retryable error state, falling back cleanly to the curated studio catalog if the `products` collection is empty.
- **Account-Linked Cart & Orders (`src/hooks/useCart.ts`, `src/hooks/useOrders.ts`)**
  - Guests persist carts in `localStorage`.
  - Logged-in users store carts in `users/{uid}/cart/{productId}` and guest cart items merge automatically into Firestore on login.
  - Verified Stripe orders are saved to `users/{uid}/orders/{stripeSessionId}`, preventing duplicate session writes.
- **Server-Verified Stripe Checkout (`server.ts`)**
  - `POST /api/create-checkout-session`: Verifies the caller's Firebase ID token (`firebase-admin`), uses the verified user's email, calculates authoritative INR line items on the server, and creates a Stripe Checkout Session.
  - `GET /api/verify-session/:id`: Verifies the caller's Firebase ID token, confirms session ownership, and returns verified payment status (`payment_status === "paid"`) before clearing the cart and saving the order.
- **Firestore Security Rules (`firestore.rules`)**
  - `products`: Publicly readable, client writes blocked (`allow write: if false`).
  - `users/{uid}/cart/{productId}` & `users/{uid}/orders/{orderId}`: Strictly scoped to `request.auth.uid == userId` with field/type validation and immutable order records.

## Manual Console Steps

1. **Enable Email/Password in Firebase Authentication**:
   - Open your project in the [Firebase Console](https://console.firebase.google.com/project/trusty-totem-801dl/authentication/providers), go to **Authentication -> Sign-in method**, and enable **Email/Password** (Google Sign-In is already provisioned).
2. **Add Authorized Domains**:
   - Under **Authentication -> Settings -> Authorized domains**, verify your published app domain (`ais-pre-...run.app` or custom domain) is listed so Google Sign-In works in the published app.
3. **Add `STRIPE_SECRET_KEY`**:
   - Add your Stripe test secret key (`sk_test_...`) in AI Studio **Secrets** (or `.env` locally).

## Scripts

```bash
npm install
npm run dev     # Starts Express + Vite on port 3000
npm run build   # Builds frontend bundle to dist/
npm start       # Runs production server on port 3000
npm run lint    # Type-checks TypeScript
```
