import { Check, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatINR } from '../data/products';
import { Product } from '../types/ecommerce';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setJustAdded(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border border-stone-200 rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 p-2 bg-white/90 hover:bg-stone-100 text-stone-700 rounded-lg border border-stone-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Gallery */}
          <div className="md:col-span-6 bg-stone-100">
            <div className="aspect-[4/3] md:aspect-auto md:h-full w-full overflow-hidden">
              <ResilientImage
                src={product.image}
                alt={product.imageAlt}
                fallbackTitle={product.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                <span className="uppercase tracking-wider font-medium text-stone-700">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.origin}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{product.sku}</span>
              </div>

              <h2
                id="pdp-title"
                className="font-display text-2xl sm:text-3xl font-medium text-[#111113] leading-tight"
              >
                {product.title}
              </h2>

              <div className="flex items-baseline justify-between gap-4 pt-1">
                <span className="font-mono tabular-nums text-2xl font-medium text-[#111113]">
                  {formatINR(product.priceInr)}
                </span>
                <span className="text-xs font-medium text-[#254E4B]">
                  {product.availability} · Ships in 48 hrs
                </span>
              </div>

              <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed pt-2 border-t border-stone-100">
                {product.fullDescription}
              </p>

              {/* Technical Specifications */}
              <dl className="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-stone-500">{spec.label}</dt>
                    <dd className="font-medium text-[#111113] mt-0.5">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Quantity & Action Controls */}
            <div className="pt-5 border-t border-stone-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-stone-200 rounded-lg bg-stone-50">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-stone-700 hover:text-[#111113] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="px-3 font-mono tabular-nums text-sm font-medium text-[#111113] min-w-[2.25rem] text-center">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                    aria-label="Increase quantity"
                    className="p-2.5 text-stone-700 hover:text-[#111113] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <span>
                      Add to Cart · {formatINR(product.priceInr * quantity)}
                    </span>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBuyNow(product, quantity)}
                className="w-full py-2.5 text-sm font-medium text-[#111113] bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
              >
                Buy Now with Express Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
