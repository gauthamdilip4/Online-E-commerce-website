import { Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { formatINR } from '../data/productImages';
import { Product } from '../types/ecommerce';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, onQuickAdd }: ProductCardProps) {
  const productUrl = `/product/${product.id}`;

  return (
    <motion.article
      whileHover={{ y: -6, scale: 1.015 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col bg-white border border-indigo-100/80 rounded-2xl overflow-hidden shadow-[0_10px_28px_-14px_rgba(49,46,129,0.18)] hover:shadow-[0_22px_40px_-14px_rgba(79,70,229,0.3)] transition-shadow duration-200"
    >
      {/* 4:3 Product Image Lead + Slide-Up Quick Add Overlay */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEECF9]">
        <Link
          to={productUrl}
          className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
          aria-label={`View details for ${product.title}`}
        >
          <ResilientImage
            src={product.image}
            alt={product.imageAlt}
            fallbackTitle={product.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Slide-up Add to Cart button on desktop hover */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden sm:flex justify-end opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onQuickAdd(product)}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-gradient-to-r from-[#3730A3] to-[#6D28D9] shadow-lg rounded-xl hover:brightness-110 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add to Cart</span>
          </motion.button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed Metadata Row */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#52506B]">
            <div className="flex items-center gap-1.5 truncate">
              <span className="uppercase tracking-wider font-semibold text-[#4338CA]">
                {product.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{product.origin}</span>
            </div>
            <span className="shrink-0 text-[#EA580C] font-medium">
              {product.availability}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[#141229] leading-snug">
            <Link
              to={productUrl}
              className="hover:text-[#4338CA] transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {product.title}
            </Link>
          </h3>

          <p className="text-sm text-[#52506B] line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        {/* Price & Quick Actions */}
        <div className="pt-3 border-t border-indigo-50 flex items-center justify-between gap-3">
          <span className="font-mono tabular-nums text-[15px] font-semibold text-[#141229]">
            {formatINR(product.priceInr)}
          </span>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={productUrl}
              className="px-3 py-2 text-xs font-medium text-[#52506B] hover:text-[#3730A3] hover:bg-[#EEECF9] rounded-xl transition-colors whitespace-nowrap"
            >
              Details
            </Link>
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => onQuickAdd(product)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-gradient-to-r from-[#3730A3] via-[#4F46E5] to-[#6D28D9] shadow-[0_6px_14px_-4px_rgba(79,70,229,0.5)] hover:brightness-110 rounded-xl transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
              aria-label={`Add ${product.title} to bag`}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
