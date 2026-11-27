import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import {
  formatINR,
  FREE_SHIPPING_THRESHOLD_INR,
} from '../data/productImages';
import { HydratedCartItem } from '../hooks/useCart';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  items: HydratedCartItem[];
  itemCount: number;
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  isAuthenticated,
  items,
  itemCount,
  subtotalInr,
  shippingInr,
  totalInr,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_INR - subtotalInr
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalInr / FREE_SHIPPING_THRESHOLD_INR) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-white border-l border-stone-200 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#111113]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-display text-lg font-medium text-[#111113]"
            >
              Shopping Bag
            </h2>
            <span className="font-mono tabular-nums text-xs text-stone-500">
              ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 text-stone-500 hover:text-[#111113] hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-stone-50 border-b border-stone-200/80 space-y-2">
            <p className="text-xs text-stone-700">
              {remainingForFreeShipping === 0 ? (
                <span className="font-medium text-[#254E4B]">
                  Unlocked complimentary insured shipping across India.
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="font-mono tabular-nums">
                    {formatINR(remainingForFreeShipping)}
                  </strong>{' '}
                  more for complimentary shipping.
                </span>
              )}
            </p>
            <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#254E4B] transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-stone-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag
                className="w-10 h-10 text-stone-300 mb-3 stroke-[1.5]"
                aria-hidden="true"
              />
              <p className="font-display text-lg font-medium text-[#111113]">
                Your bag is empty
              </p>
              <p className="mt-1 text-sm text-stone-500 max-w-xs">
                Explore our brass lighting, stoneware ceramics, and desk pieces to
                begin an order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 px-5 py-2.5 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            items.map(({ product, quantity, lineTotalInr }) => (
              <div key={product.id} className="py-4 flex gap-4">
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-stone-100 border border-stone-200/70 shrink-0">
                  <ResilientImage
                    src={product.image}
                    alt={product.imageAlt}
                    fallbackTitle={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-medium text-[#111113] leading-snug">
                        {product.title}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {product.category} · {formatINR(product.priceInr)} each
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${product.title} from bag`}
                      className="p-1 text-stone-400 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-stone-200 rounded-md">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.title}`}
                        className="p-1.5 text-stone-600 hover:text-[#111113] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="px-2.5 font-mono tabular-nums text-xs font-medium text-[#111113]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                        aria-label={`Increase quantity of ${product.title}`}
                        className="p-1.5 text-stone-600 hover:text-[#111113] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <span className="font-mono tabular-nums text-sm font-medium text-[#111113]">
                      {formatINR(lineTotalInr)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Action */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-stone-200 bg-stone-50/70 space-y-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-stone-600">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums font-medium text-[#111113]">
                  {formatINR(subtotalInr)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-stone-600">
                <dt>Insured Delivery</dt>
                <dd className="font-mono tabular-nums">
                  {shippingInr === 0 ? 'Free' : formatINR(shippingInr)}
                </dd>
              </div>
              <div className="pt-2 border-t border-stone-200 flex items-center justify-between text-base font-medium text-[#111113]">
                <dt>Total (incl. GST)</dt>
                <dd className="font-mono tabular-nums">{formatINR(totalInr)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3 px-4 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254E4B]"
            >
              {isAuthenticated
                ? 'Proceed to Checkout'
                : 'Sign In to Checkout'}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
