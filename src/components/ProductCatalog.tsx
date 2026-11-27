import { AlertCircle, RefreshCw, Search, X } from 'lucide-react';
import { useMemo } from 'react';
import { PRODUCT_CATEGORIES } from '../data/productImages';
import { Product, ProductCategory, SortOption } from '../types/ecommerce';
import { ProductCard } from './ProductCard';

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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-stone-200/80">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#111113]">
            Curated Collection
          </h2>
          <p className="text-sm text-stone-600">
            Prices inclusive of GST · Free insured pan-India shipping above ₹2,999.
          </p>
        </div>

        {!isLoading && !error && (
          <p className="text-xs font-mono tabular-nums text-stone-500">
            Showing {filteredProducts.length} of {products.length} objects
          </p>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-lg self-start"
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
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#111113] shadow-sm'
                    : 'text-stone-600 hover:text-[#111113]'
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
              className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search brass, ceramic, teak..."
              aria-label="Search products by keyword"
              className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-stone-200 rounded-lg text-[#111113] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#254E4B] focus:border-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort products"
            className="px-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none focus:ring-2 focus:ring-[#254E4B] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Loading Skeleton, Error State, Grid, or Empty Filter State */}
      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading products"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="bg-white border border-stone-200/80 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] w-full bg-stone-200/70" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-1/2 bg-stone-200/80 rounded" />
                <div className="h-5 w-3/4 bg-stone-200/90 rounded" />
                <div className="h-4 w-full bg-stone-100 rounded" />
                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <div className="h-4 w-16 bg-stone-200/80 rounded" />
                  <div className="h-8 w-24 bg-stone-200/80 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="py-14 px-6 text-center bg-white border border-stone-200/80 rounded-xl max-w-2xl mx-auto"
        >
          <AlertCircle
            className="w-8 h-8 text-amber-700 mx-auto mb-3 stroke-[1.5]"
            aria-hidden="true"
          />
          <p className="font-display text-lg font-medium text-[#111113]">
            Unable to load catalog from Firestore
          </p>
          <p className="mt-1.5 text-sm text-stone-600">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 px-6 text-center bg-white border border-stone-200/80 rounded-xl">
          <p className="font-display text-lg font-medium text-[#111113]">
            No matching objects found
          </p>
          <p className="mt-1 text-sm text-stone-600">
            Try clearing your keyword search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}
