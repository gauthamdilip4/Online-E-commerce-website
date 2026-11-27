import { Plus } from 'lucide-react';
import { formatINR } from '../data/products';
import { Product } from '../types/ecommerce';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, onSelect, onQuickAdd }: ProductCardProps) {
  return (
    <article className="group flex flex-col bg-white border border-stone-200/80 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* 4:3 Product Image Lead */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254E4B]"
        aria-label={`View details for ${product.title}`}
      >
        <ResilientImage
          src={product.image}
          alt={product.imageAlt}
          fallbackTitle={product.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed Metadata Row */}
          <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
            <div className="flex items-center gap-1.5 truncate">
              <span className="uppercase tracking-wider font-medium text-stone-600">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{product.origin}</span>
            </div>
            <span className="shrink-0 text-stone-500">{product.availability}</span>
          </div>

          <h3 className="text-base font-semibold text-[#111113] leading-snug">
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="text-left hover:text-[#254E4B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
            >
              {product.title}
            </button>
          </h3>

          <p className="text-sm text-stone-600 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        {/* Price & Quick Actions */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
          <span className="font-mono tabular-nums text-[15px] font-medium text-[#111113]">
            {formatINR(product.priceInr)}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="px-3 py-2 text-xs font-medium text-stone-700 hover:text-[#111113] hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254E4B]"
              aria-label={`Add ${product.title} to bag`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
