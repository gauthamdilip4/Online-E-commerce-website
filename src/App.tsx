import { Check } from 'lucide-react';
import { useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CraftSection } from './components/CraftSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { PRODUCTS } from './data/products';
import { useAuth } from './hooks/useAuth';
import { useCart } from './hooks/useCart';
import { Product, ProductCategory, SortOption } from './types/ecommerce';

export default function App() {
  const cart = useCart();
  const auth = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
    setActiveProduct(null);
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
        <Hero />

        <ProductCatalog
          products={PRODUCTS}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onSelectProduct={setActiveProduct}
          onQuickAdd={handleQuickAdd}
        />

        <CraftSection />
      </main>

      <Footer
        onFilterCategory={setSelectedCategory}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Interactive Modals & Drawers */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddFromDetail}
        onBuyNow={handleBuyNow}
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
        onOrderConfirmed={auth.recordOrder}
        onClearCart={cart.clearCart}
      />

      {/* Non-intrusive Add-to-Bag Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 bg-[#111113] text-white text-xs sm:text-sm font-medium rounded-xl shadow-lg"
        >
          <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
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
