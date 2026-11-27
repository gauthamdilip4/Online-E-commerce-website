import { AlertCircle, RefreshCw, Search, X } from 'lucide-react';
import { useMemo } from 'react';
import { PRODUCT_CATEGORIES } from '../data/productImages';
import { Product, ProductCategory, SortOption } from '../types/ecommerce';
import { ProductCard } from './ProductCard';
import { MotionButton } from './ui/MotionButton';
import { RevealSection } from './ui/RevealSection';
import { SkeletonCard } from './ui/SkeletonCard';

interface ProductCatalogProps {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: 'All' | ProductCategory;
  onCategoryChange: (category: 'All' | ProductCategory) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCatalog({
  products,
  isLoading,
  error,
  onRetry,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  onQuickAdd,
}: ProductCatalogProps) {
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      const categoryOk =
        selectedCategory === 'All' || product.category === selectedCategory;
      if (!categoryOk) return false;
      if (!query) return true;

      return (
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.origin.toLowerCase().includes(query) ||
        product.specs.some((spec) => spec.value.toLowerCase().includes(query))
      );
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceInr - b.priceInr;
      if (sortBy === 'price-desc') return b.priceInr - a.priceInr;
      return a.featuredRank - b.featuredRank;
    });
  }, [products, searchQuery, selectedCategory, sortBy]);

  const handleResetFilters = () => {
    onSearchChange('');
    onCategoryChange('All');
    onSortChange('featured');
  };

  return (
    <section
      id="catalog"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
    >
      {/* Section Header */}
      <RevealSection>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-indigo-200/60">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#141229]">
              Curated Collection
            </h2>
            <p className="text-sm text-[#52506B]">
              Prices inclusive of GST · Free insured pan-India shipping above ₹2,999.
            </p>
          </div>

          {!isLoading && !error && (
            <p className="text-xs font-mono tabular-nums text-[#52506B]">
              Showing {filteredProducts.length} of {products.length} objects
            </p>
          )}
        </div>
      </RevealSection>

      {/* Filter & Search Toolbar */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EEECF9] rounded-2xl self-start"
        >
          {PRODUCT_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#3730A3] to-[#4F46E5] text-white shadow-sm'
                    : 'text-[#52506B] hover:text-[#141229]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#52506B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search brass, ceramic, teak..."
              aria-label="Search products by keyword"
              className="w-full pl-10 pr-8 py-2.5 text-sm bg-white border border-indigo-200/80 rounded-xl text-[#141229] placeholder:text-[#52506B]/60 focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent shadow-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52506B] hover:text-[#141229] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort products"
            className="px-3.5 py-2.5 text-sm bg-white border border-indigo-200/80 rounded-xl text-[#141229] focus:outline-none focus:ring-2 focus:ring-[#4F46E5] cursor-pointer shadow-sm"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Shimmer Loading, Error State, Staggered Grid, or Empty Filter State */}
      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading products"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="py-14 px-6 text-center bg-white border border-indigo-100 rounded-2xl shadow-sm max-w-2xl mx-auto"
        >
          <AlertCircle
            className="w-8 h-8 text-[#EA580C] mx-auto mb-3 stroke-[1.5]"
            aria-hidden="true"
          />
          <p className="font-display text-lg font-medium text-[#141229]">
            Unable to load catalog from Firestore
          </p>
          <p className="mt-1.5 text-sm text-[#52506B]">{error}</p>
          <MotionButton
            type="button"
            variant="primary"
            onClick={onRetry}
            className="mt-5 px-5 py-2.5 text-sm"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Retry</span>
          </MotionButton>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product, index) => (
            <RevealSection key={product.id} delay={Math.min(index * 0.06, 0.3)}>
              <ProductCard product={product} onQuickAdd={onQuickAdd} />
            </RevealSection>
          ))}
        </div>
      ) : (
        <div className="py-16 px-6 text-center bg-white border border-indigo-100 rounded-2xl shadow-sm">
          <p className="font-display text-lg font-medium text-[#141229]">
            No matching objects found
          </p>
          <p className="mt-1 text-sm text-[#52506B]">
            Try clearing your keyword search or switching back to all categories.
          </p>
          <MotionButton
            type="button"
            variant="primary"
            onClick={handleResetFilters}
            className="mt-5 px-5 py-2.5 text-sm"
          >
            Reset Filters
          </MotionButton>
        </div>
      )}
    </section>
  );
}
