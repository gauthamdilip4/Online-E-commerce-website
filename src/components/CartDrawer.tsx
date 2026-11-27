import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import {
  formatINR,
  FREE_SHIPPING_THRESHOLD_INR,
} from '../data/productImages';
import { HydratedCartItem } from '../hooks/useCart';
import { ResilientImage } from './ResilientImage';
import { MotionButton } from './ui/MotionButton';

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

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_INR - subtotalInr
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalInr / FREE_SHIPPING_THRESHOLD_INR) * 100)
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cart-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#141229]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-md h-full bg-white border-l border-indigo-100 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-indigo-100/80 flex items-center justify-between gap-4 bg-[#F7F6FC]/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#3730A3] to-[#6D28D9] text-white flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="cart-drawer-title"
                    className="font-display text-lg font-medium text-[#141229] leading-tight"
                  >
                    Shopping Bag
                  </h2>
                  <p className="font-mono tabular-nums text-[11px] text-[#52506B]">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="p-2 text-[#52506B] hover:text-[#141229] hover:bg-[#EEECF9] rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#EEECF9]/70 border-b border-indigo-100/80 space-y-2">
                <p className="text-xs text-[#141229]">
                  {remainingForFreeShipping === 0 ? (
                    <span className="font-semibold text-[#4338CA]">
                      Unlocked complimentary insured shipping across India.
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="font-mono tabular-nums text-[#4338CA]">
                        {formatINR(remainingForFreeShipping)}
                      </strong>{' '}
                      more for complimentary shipping.
                    </span>
                  )}
                </p>
                <div className="h-2 w-full bg-indigo-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${freeShippingProgress}%` }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full bg-gradient-to-r from-[#4338CA] via-[#6D28D9] to-[#F97316] rounded-full"
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center py-12"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#EEECF9] text-[#4338CA] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
                  </div>
                  <p className="font-display text-lg font-medium text-[#141229]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-sm text-[#52506B] max-w-xs">
                    Explore our brass lighting, stoneware ceramics, and desk
                    pieces to begin an order.
                  </p>
                  <MotionButton
                    type="button"
                    onClick={onClose}
                    className="mt-5 px-5 py-2.5 text-sm"
                  >
                    Browse Collection
                  </MotionButton>
                </motion.div>
              ) : (
                <div className="divide-y divide-indigo-100/70">
                  <AnimatePresence initial={false}>
                    {items.map(({ product, quantity, lineTotalInr }) => (
                      <motion.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 32, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="py-4 flex gap-4 overflow-hidden"
                      >
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#EEECF9] border border-indigo-100 shrink-0">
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
                              <h3 className="text-sm font-medium text-[#141229] leading-snug">
                                {product.title}
                              </h3>
                              <p className="text-xs text-[#52506B] mt-0.5">
                                {product.category} · {formatINR(product.priceInr)} each
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id)}
                              aria-label={`Remove ${product.title} from bag`}
                              className="p-1.5 text-[#52506B] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-indigo-200/80 bg-[#F7F6FC] rounded-xl overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(product.id, quantity - 1)
                                }
                                aria-label={`Decrease quantity of ${product.title}`}
                                className="p-1.5 text-[#52506B] hover:text-[#141229] hover:bg-[#EEECF9] transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <motion.span
                                key={quantity}
                                initial={{ scale: 0.78, opacity: 0.5 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.16 }}
                                className="px-2.5 font-mono tabular-nums text-xs font-semibold text-[#141229] min-w-[1.75rem] text-center"
                              >
                                {quantity}
                              </motion.span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(product.id, quantity + 1)
                                }
                                aria-label={`Increase quantity of ${product.title}`}
                                className="p-1.5 text-[#52506B] hover:text-[#141229] hover:bg-[#EEECF9] transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="font-mono tabular-nums text-sm font-semibold text-[#141229]">
                              {formatINR(lineTotalInr)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Summary & Checkout Action */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-indigo-100 bg-[#F7F6FC] space-y-4">
                <dl className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between text-[#52506B]">
                    <dt>Subtotal</dt>
                    <dd className="font-mono tabular-nums font-medium text-[#141229]">
                      {formatINR(subtotalInr)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-[#52506B]">
                    <dt>Insured Delivery</dt>
                    <dd className="font-mono tabular-nums text-[#141229]">
                      {shippingInr === 0 ? 'Free' : formatINR(shippingInr)}
                    </dd>
                  </div>
                  <div className="pt-2 border-t border-indigo-200/70 flex items-center justify-between text-base font-semibold text-[#141229]">
                    <dt>Total (incl. GST)</dt>
                    <dd className="font-mono tabular-nums text-[#4338CA]">
                      {formatINR(totalInr)}
                    </dd>
                  </div>
                </dl>

                <MotionButton
                  type="button"
                  onClick={onProceedToCheckout}
                  className="w-full py-3 px-4 text-sm"
                >
                  {isAuthenticated
                    ? 'Proceed to Checkout'
                    : 'Sign In to Checkout'}
                </MotionButton>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
