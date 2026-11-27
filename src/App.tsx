import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { PRODUCTS } from './data/products';
import { useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';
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
  const cart = useCart();
  const auth = useAuth();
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
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [checkoutBanner, setCheckoutBanner] =
    useState<CheckoutBannerState | null>(null);

  const verifiedSessionRef = useRef<string | null>(null);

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

    if (
      checkoutState === 'success' &&
      sessionId &&
      verifiedSessionRef.current !== sessionId
    ) {
      verifiedSessionRef.current = sessionId;
      setCheckoutBanner({
        status: 'verifying',
        message: 'Verifying your Stripe payment status...',
      });

      fetch(`/api/verify-session/${encodeURIComponent(sessionId)}`)
        .then(async (res) => {
          const data = (await res.json()) as VerifySessionResponse;
          if (!res.ok) {
            throw new Error(data.error || 'Unable to verify payment session.');
          }
          return data;
        })
        .then((data) => {
          if (!data.paid) {
            setCheckoutBanner({
              status: 'unpaid',
              message: `Payment status is "${data.paymentStatus}". Your cart was not cleared.`,
            });
            return;
          }

          const order: OrderRecord = {
            orderId: `SO-${data.sessionId.slice(-6).toUpperCase()}`,
            stripeSessionId: data.sessionId,
            createdAt: new Date().toISOString(),
            customerName: data.customerName,
            customerEmail: data.customerEmail,
            shippingAddress: data.shippingAddress,
            items: data.items,
            subtotalInr: data.subtotalInr,
            shippingInr: data.shippingInr,
            totalInr: data.totalInr,
            paymentMethod: 'stripe-checkout',
            paymentStatus: data.paymentStatus,
            status: 'Confirmed — Preparing Shipment',
          };

          auth.recordOrder(order);
          cart.clearCart();
          setCheckoutBanner({
            status: 'paid',
            message: `Payment verified. Thank you, ${data.customerName}!`,
            order,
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
    }
  }, [searchParams, navigate, auth, cart]);

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2400);
  };

  const handleQuickAdd = (product: Product) => {
    cart.addItem(product.id, 1);
    showToast(`Added ${product.title} to bag`);
  };

  const handleAddFromDetail = (product: Product, quantity: number) => {
    cart.addItem(product.id, quantity);
    showToast(`Added ${quantity} × ${product.title} to bag`);
  };

  const handleBuyNow = (product: Product, quantity: number) => {
    cart.addItem(product.id, quantity);
    setIsCheckoutOpen(true);
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#111113]">
      <Navbar
        user={auth.user}
        cartCount={cart.itemCount}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                products={PRODUCTS}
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
            }
          />
          <Route
            path="/product/:id"
            element={
              <ProductDetailPage
                products={PRODUCTS}
                onAddToCart={handleAddFromDetail}
                onBuyNow={handleBuyNow}
              />
            }
          />
          <Route path="/orders" element={<OrdersPage orders={auth.orders} />} />
        </Routes>
      </main>

      <Footer
        onFilterCategory={setSelectedCategory}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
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
        onClose={() => setIsAuthOpen(false)}
        user={auth.user}
        orders={auth.orders}
        onSignIn={auth.signIn}
        onSignOut={auth.signOut}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        user={auth.user}
        items={cart.items}
        subtotalInr={cart.subtotalInr}
        shippingInr={cart.shippingInr}
        totalInr={cart.totalInr}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-[#111113] text-white text-xs sm:text-sm font-medium rounded-xl shadow-lg"
        >
          <Check
            className="w-4 h-4 text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            className="ml-2 underline underline-offset-2 text-stone-200 hover:text-white cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StorefrontShell />
    </BrowserRouter>
  );
}
