import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { CraftSection } from '../components/CraftSection';
import { FeaturedSection } from '../components/FeaturedSection';
import { Hero } from '../components/Hero';
import { ProductCatalog } from '../components/ProductCatalog';
import { ConfettiBurst } from '../components/ui/ConfettiBurst';
import { MarqueeStrip } from '../components/ui/MarqueeStrip';
import { formatINR } from '../data/productImages';
import {
  OrderRecord,
  Product,
  ProductCategory,
  SortOption,
} from '../types/ecommerce';

export interface CheckoutBannerState {
  status: 'verifying' | 'paid' | 'unpaid' | 'canceled' | 'error';
  message: string;
  order?: Omit<OrderRecord, 'createdAt' | 'userId'>;
}

interface HomePageProps {
  products: Product[];
  isLoadingProducts: boolean;
  productsError: string | null;
  onRetryProducts: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: 'All' | ProductCategory;
  onCategoryChange: (category: 'All' | ProductCategory) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onQuickAdd: (product: Product) => void;
  checkoutBanner: CheckoutBannerState | null;
  onDismissBanner: () => void;
}

export function HomePage({
  products,
  isLoadingProducts,
  productsError,
  onRetryProducts,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  onQuickAdd,
  checkoutBanner,
  onDismissBanner,
}: HomePageProps) {
  return (
    <>
      <ConfettiBurst active={checkoutBanner?.status === 'paid'} />

      {checkoutBanner && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`border-b ${
            checkoutBanner.status === 'paid'
              ? 'border-emerald-200 bg-gradient-to-r from-emerald-50 via-[#EEECF9] to-indigo-50'
              : 'border-indigo-200/70 bg-white'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 text-sm">
              {checkoutBanner.status === 'verifying' && (
                <Loader2
                  className="w-5 h-5 text-[#4338CA] animate-spin shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              {checkoutBanner.status === 'paid' && (
                <CheckCircle2
                  className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              {(checkoutBanner.status === 'canceled' ||
                checkoutBanner.status === 'unpaid' ||
                checkoutBanner.status === 'error') && (
                <AlertCircle
                  className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}

              <div className="space-y-1">
                <p className="font-semibold text-[#141229]">
                  {checkoutBanner.message}
                </p>
                {checkoutBanner.order && (
                  <p className="text-xs text-[#52506B]">
                    Order{' '}
                    <span className="font-mono text-[#141229]">
                      {checkoutBanner.order.orderId}
                    </span>{' '}
                    · Paid{' '}
                    <span className="font-mono tabular-nums text-[#141229]">
                      {formatINR(checkoutBanner.order.totalInr)}
                    </span>{' '}
                    ·{' '}
                    <Link
                      to="/orders"
                      className="font-semibold text-[#4338CA] underline underline-offset-2 hover:text-[#312E81]"
                    >
                      View Order Receipt
                    </Link>
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="Dismiss checkout notification"
              className="p-1 text-[#52506B] hover:text-[#141229] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}

      <Hero />

      <MarqueeStrip />

      <FeaturedSection products={products} />

      <ProductCatalog
        products={products}
        isLoading={isLoadingProducts}
        error={productsError}
        onRetry={onRetryProducts}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        onQuickAdd={onQuickAdd}
      />

      <CraftSection />
    </>
  );
}
