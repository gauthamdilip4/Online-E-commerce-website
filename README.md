# Sutra Objects — Indian Design & Homeware Storefront

A responsive React + TypeScript + Express + Stripe Checkout e-commerce web application priced in Indian Rupees (`₹`).

## Features Implemented

- **Express Backend + Stripe Checkout (Test Mode)**
  - `POST /api/create-checkout-session`: Validates shipping inputs, looks up authoritative INR product prices on the server (`src/data/catalog.ts`), calculates pan-India shipping, attaches `customer_email` and shipping `metadata`, and returns a Stripe Checkout Session URL.
  - `GET /api/verify-session/:id`: Retrieves the Checkout Session from Stripe and verifies `payment_status === "paid"` before recording the order and clearing the cart.
- **Multi-Page Routing (`react-router-dom`)**
  - `/`: Storefront landing page, live search, category tabs, and price sorting.
  - `/product/:id`: Full product detail page with back navigation, specifications, quantity selector, and Add to Cart / Buy Now.
  - `/orders`: Verified order history page.
- **Persistent Cart & Session**
  - Cart items and verified orders persist in `localStorage`.

## Required Environment Variables

Create a `.env` file (or configure in AI Studio Secrets) based on `.env.example`:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `STRIPE_SECRET_KEY` | Yes (for Checkout) | Stripe test secret key (`sk_test_...`). Kept strictly on the server in `server.ts`. |
| `APP_URL` | Optional | Public URL of the app (defaults to request host/protocol if omitted). |

## Setup & Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Add your `STRIPE_SECRET_KEY` to `.env` or AI Studio Secrets.
3. Run the Express + Vite development server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build and run in production:
   ```bash
   npm run build
   npm start
   ```
