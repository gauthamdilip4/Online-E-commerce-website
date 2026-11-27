# Sutra Objects — Indian Design & Homeware Storefront

A responsive React + TypeScript + Express + Firebase + Stripe Checkout e-commerce application priced in Indian Rupees (`₹`).

## Architecture & Features

- **Firebase Authentication (`src/hooks/useAuth.ts`, `src/components/AuthModal.tsx`)**
  - Supports Email/Password sign up & log in, Google Sign-In (`signInWithPopup`), sign out, and persistent session state via `onAuthStateChanged`.
  - Checkout is gated behind authentication; clicking checkout or Buy Now while signed out opens the login modal and resumes checkout once signed in.
- **Dynamic Firestore Product Listings (`src/hooks/useProducts.ts`)**
  - Products live in the Firestore `products` collection and are automatically seeded once via `server.ts` (`POST /api/products/seed`) if empty.
  - Client reads products with loading skeletons and a retryable error state.
- **Account-Linked Cart & Orders (`src/hooks/useCart.ts`, `src/hooks/useOrders.ts`)**
  - Guests persist carts in `localStorage`.
  - Logged-in users store carts in `users/{uid}/cart/{productId}` and guest cart items merge automatically into Firestore on login.
  - Verified Stripe orders are saved to `users/{uid}/orders/{stripeSessionId}`, preventing duplicate session writes.
- **Server-Verified Stripe Checkout (`server.ts`)**
  - `POST /api/create-checkout-session`: Verifies the caller's Firebase ID token (`firebase-admin`), uses the verified user's email, looks up authoritative INR product prices directly from Firestore, and creates a Stripe Checkout Session.
  - `GET /api/verify-session/:id`: Verifies the caller's Firebase ID token, confirms session ownership, and returns verified payment status (`payment_status === "paid"`) before clearing the cart and saving the order.
- **Firestore Security Rules (`firestore.rules`)**
  - `products`: Publicly readable, client writes blocked (`allow write: if false`).
  - `users/{uid}/cart/{productId}` & `users/{uid}/orders/{orderId}`: Strictly scoped to `request.auth.uid == userId` with field/type validation and immutable order records.

## Firebase Console Setup Steps

1. **Create / Open a Firebase Project** in the [Firebase Console](https://console.firebase.google.com/).
2. **Enable Authentication Providers** (`Authentication -> Sign-in method`):
   - Enable **Email/Password**.
   - Enable **Google** (select a project support email).
   - Under **Authentication -> Settings -> Authorized domains**, add your app's preview/production hostname (e.g., `ais-dev-...run.app`, `ais-pre-...run.app`, `localhost`).
3. **Create a Firestore Database** (`Firestore Database -> Create database`):
   - Choose **Standard** or **Enterprise** edition and select your region.
   - Deploy the rules in `firestore.rules` under **Firestore Database -> Rules** (or via `firebase deploy --only firestore:rules`).
4. **Register a Web App** (`Project Settings -> General -> Your apps -> Add Web app`):
   - Copy the `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId` values into your `VITE_FIREBASE_*` environment variables.
5. **Grant Server IAM Access (AI Studio / Cloud Run)**:
   - On Google Cloud IAM for your Firebase project, grant the runtime service account `roles/datastore.user` (so `server.ts` can seed `products` once if empty and read product prices from Firestore).

## Required Environment Variables

Configure these in AI Studio **Secrets** or a local `.env` file (see `.env.example`):

| Variable | Side | Description |
| :--- | :--- | :--- |
| `STRIPE_SECRET_KEY` | Server | Stripe test secret key (`sk_test_...`). |
| `VITE_FIREBASE_API_KEY` | Client | Firebase Web API key. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Client | Firebase Auth domain (`<project>.firebaseapp.com`). |
| `VITE_FIREBASE_PROJECT_ID` | Client | Firebase project ID. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Client | Firebase storage bucket. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Client | Firebase messaging sender ID. |
| `VITE_FIREBASE_APP_ID` | Client | Firebase Web App ID. |
| `VITE_FIREBASE_DATABASE_ID` | Client (optional) | Firestore database ID if not `(default)`. |
| `FIREBASE_PROJECT_ID` | Server (optional) | Overrides `VITE_FIREBASE_PROJECT_ID` on the server if set. |
| `FIREBASE_DATABASE_ID` | Server (optional) | Firestore database ID on the server if not `(default)`. |
| `GOOGLE_APPLICATION_CREDENTIALS` | Server (local dev) | Path to service account/ADC credentials when running outside Cloud Run. |

## Scripts

```bash
npm install
npm run dev     # Starts Express + Vite on port 3000
npm run build   # Builds frontend bundle to dist/
npm start       # Runs production server on port 3000
npm run lint    # Type-checks TypeScript
```
