import { Check } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PageTransition } from './components/ui/PageTransition';
import { useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';
import { useOrders } from './hooks/useOrders';
import { useProducts } from './hooks/useProducts';
import { CheckoutBannerState, HomePage } from './pages/HomePage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import {
  OrderRecord,
  Product,
  ProductCategory,
  ShippingDetails,
  SortOption,
} from './types/ecommerce';

interface VerifySessionResponse {
  paid: boolean;
  paymentStatus: string;
  sessionId: string;
  userId: string;
  customerEmail: string;
  customerName: string;
  shippingAddress: ShippingDetails;
  items: Array<{
    productId: string;
    title: string;
    priceInr: number;
    quantity: number;
  }>;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  error?: string;
}

function StorefrontShell() {
  const auth = useAuth();
  const productsHook = useProducts();
  const cart = useCart(auth.user, auth.authReady, productsHook.products);
  const ordersHook = useOrders(auth.user, auth.authReady);

  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ProductCategory
  >('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] =
    useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [checkoutBanner, setCheckoutBanner] =
    useState<CheckoutBannerState | null>(null);

  const verifiedSessionRef = useRef<string | null>(null);

  // Resume checkout automatically once the user completes sign-in
  useEffect(() => {
    if (auth.user && pendingCheckoutAfterAuth) {
      setPendingCheckoutAfterAuth(false);
      setIsAuthOpen(false);
      setIsCheckoutOpen(true);
    }
  }, [auth.user, pendingCheckoutAfterAuth]);

  // Verify Stripe Checkout return session once auth is ready
  useEffect(() => {
    const checkoutState = searchParams.get('checkout');
    const sessionId = searchParams.get('session_id');

    if (checkoutState === 'cancel') {
      setCheckoutBanner({
        status: 'canceled',
        message: 'Stripe checkout was canceled. Your bag items remain saved.',
      });
      navigate('/', { replace: true });
      return;
    }

    if (checkoutState !== 'success' || !sessionId) {
      return;
    }

    if (!auth.authReady) {
      return;
    }

    if (!auth.user) {
      setCheckoutBanner({
        status: 'error',
        message: 'Please sign in to verify your Stripe checkout session.',
      });
      setIsAuthOpen(true);
      return;
    }

    if (verifiedSessionRef.current === sessionId) {
      return;
    }

    verifiedSessionRef.current = sessionId;
    const currentUser = auth.user;

    setCheckoutBanner({
      status: 'verifying',
      message: 'Verifying your Stripe payment status...',
    });

    auth
      .getIdToken()
      .then(async (idToken) => {
        if (!idToken) {
          throw new Error('Authentication session expired. Please sign in again.');
        }

        const res = await fetch(
          `/api/verify-session/${encodeURIComponent(sessionId)}`,
          {
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          }
        );

        const data = (await res.json()) as VerifySessionResponse;
        if (!res.ok) {
          throw new Error(data.error || 'Unable to verify payment session.');
        }
        return data;
      })
      .then(async (data) => {
        if (!data.paid) {
          setCheckoutBanner({
            status: 'unpaid',
            message: `Payment status is "${data.paymentStatus}". Your cart was not cleared.`,
          });
          return;
        }

        const orderPayload: Omit<OrderRecord, 'createdAt' | 'userId'> = {
          orderId: `SO-${data.sessionId.slice(-6).toUpperCase()}`,
          stripeSessionId: data.sessionId,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          shippingAddress: data.shippingAddress,
          items: data.items,
          subtotalInr: data.subtotalInr,
          shippingInr: data.shippingInr,
          totalInr: data.totalInr,
          paymentMethod: 'stripe-checkout',
          paymentStatus: 'paid',
          status: 'Confirmed — Preparing Shipment',
        };

        await ordersHook.saveVerifiedOrder(currentUser.uid, orderPayload);
        await cart.clearCart();
        setCheckoutBanner({
          status: 'paid',
          message: `Payment verified. Thank you, ${data.customerName}!`,
          order: orderPayload,
        });
      })
      .catch((err) => {
        setCheckoutBanner({
          status: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Failed to verify Stripe session.',
        });
      })
      .finally(() => {
        navigate('/', { replace: true });
      });
  }, [searchParams, auth, ordersHook, cart, navigate]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2400);
  };

  const handleQuickAdd = (product: Product) => {
    void cart.addItem(product.id, 1);
    showToast(`Added to cart · ${product.title}`);
  };

  const handleAddFromDetail = (product: Product, quantity: number) => {
    void cart.addItem(product.id, quantity);
    showToast(`Added to cart · ${quantity} × ${product.title}`);
  };

  const requireAuthThenCheckout = () => {
    if (!auth.user) {
      setPendingCheckoutAfterAuth(true);
      setIsAuthOpen(true);
      return;
    }
    setIsCheckoutOpen(true);
  };

  const handleBuyNow = (product: Product, quantity: number) => {
    void cart.addItem(product.id, quantity);
    requireAuthThenCheckout();
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    requireAuthThenCheckout();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6FC] text-[#141229]">
      <Navbar
        user={auth.user}
        cartCount={cart.itemCount}
        onOpenAuth={() => {
          setPendingCheckoutAfterAuth(false);
          setIsAuthOpen(true);
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <HomePage
                    products={productsHook.products}
                    isLoadingProducts={productsHook.isLoading}
                    productsError={productsHook.error}
                    onRetryProducts={productsHook.retry}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    onQuickAdd={handleQuickAdd}
                    checkoutBanner={checkoutBanner}
                    onDismissBanner={() => setCheckoutBanner(null)}
                  />
                </PageTransition>
              }
            />
            <Route
              path="/product/:id"
              element={
                <PageTransition>
                  <ProductDetailPage
                    products={productsHook.products}
                    isLoadingProducts={productsHook.isLoading}
                    fetchProductById={productsHook.fetchProductById}
                    onAddToCart={handleAddFromDetail}
                    onBuyNow={handleBuyNow}
                  />
                </PageTransition>
              }
            />
            <Route
              path="/orders"
              element={
                <PageTransition>
                  <OrdersPage
                    user={auth.user}
                    authReady={auth.authReady}
                    orders={ordersHook.orders}
                    isLoading={ordersHook.isLoading}
                    onOpenAuth={() => {
                      setPendingCheckoutAfterAuth(false);
                      setIsAuthOpen(true);
                    }}
                  />
                </PageTransition>
              }
            />
          </Routes>
        </AnimatePresence>
      </main>

      <Footer
        onFilterCategory={setSelectedCategory}
        onOpenAuth={() => {
          setPendingCheckoutAfterAuth(false);
          setIsAuthOpen(true);
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        isAuthenticated={auth.isAuthenticated}
        items={cart.items}
        itemCount={cart.itemCount}
        subtotalInr={cart.subtotalInr}
        shippingInr={cart.shippingInr}
        totalInr={cart.totalInr}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingCheckoutAfterAuth(false);
        }}
        user={auth.user}
        isSubmitting={auth.isSubmitting}
        authError={auth.authError}
        pendingCheckoutNotice={pendingCheckoutAfterAuth}
        orderCount={ordersHook.orders.length}
        onClearError={auth.clearAuthError}
        onSignInEmail={auth.signInWithEmail}
        onSignUpEmail={auth.signUpWithEmail}
        onSignInGoogle={auth.signInWithGoogle}
        onSignOut={auth.signOut}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        user={auth.user}
        getIdToken={auth.getIdToken}
        items={cart.items}
        subtotalInr={cart.subtotalInr}
        shippingInr={cart.shippingInr}
        totalInr={cart.totalInr}
      />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            key={toastMessage}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4C1D95] text-white text-xs sm:text-sm font-medium rounded-2xl shadow-[0_14px_30px_-8px_rgba(49,46,129,0.55)] border border-indigo-400/25"
          >
            <span className="w-5 h-5 rounded-full bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsCartOpen(true);
              }}
              className="ml-2 underline underline-offset-2 text-amber-200 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              View Bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <BrowserRouter>
          <StorefrontShell />
        </BrowserRouter>
      </ErrorBoundary>
    </MotionConfig>
  );
}
