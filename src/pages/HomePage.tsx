import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CraftSection } from '../components/CraftSection';
import { Hero } from '../components/Hero';
import { ProductCatalog } from '../components/ProductCatalog';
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
      {checkoutBanner && (
        <div className="border-b border-stone-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 text-sm">
              {checkoutBanner.status === 'verifying' && (
                <Loader2
                  className="w-5 h-5 text-[#254E4B] animate-spin shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              {checkoutBanner.status === 'paid' && (
                <CheckCircle2
                  className="w-5 h-5 text-[#254E4B] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              {(checkoutBanner.status === 'canceled' ||
                checkoutBanner.status === 'unpaid' ||
                checkoutBanner.status === 'error') && (
                <AlertCircle
                  className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}

              <div className="space-y-1">
                <p className="font-medium text-[#111113]">
                  {checkoutBanner.message}
                </p>
                {checkoutBanner.order && (
                  <p className="text-xs text-stone-600">
                    Order <span className="font-mono">{checkoutBanner.order.orderId}</span>{' '}
                    · Paid{' '}
                    <span className="font-mono tabular-nums">
                      {formatINR(checkoutBanner.order.totalInr)}
                    </span>{' '}
                    ·{' '}
                    <Link
                      to="/orders"
                      className="font-medium text-[#254E4B] underline underline-offset-2"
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
              className="p-1 text-stone-400 hover:text-[#111113] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <Hero />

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
