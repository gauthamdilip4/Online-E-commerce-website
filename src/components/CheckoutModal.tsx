import { ArrowRight, Lock, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { formatINR } from '../data/productImages';
import { HydratedCartItem } from '../hooks/useCart';
import { AuthUser, ShippingDetails } from '../types/ecommerce';
import { MotionButton } from './ui/MotionButton';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AuthUser | null;
  getIdToken: () => Promise<string | null>;
  items: HydratedCartItem[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
}

export function CheckoutModal({
  isOpen,
  onClose,
  user,
  getIdToken,
  items,
  subtotalInr,
  shippingInr,
  totalInr,
}: CheckoutModalProps) {
  const [shipping, setShipping] = useState<ShippingDetails>({
    fullName: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
  });

  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setIsRedirecting(false);
    setShipping((prev) => ({
      ...prev,
      fullName: prev.fullName || user?.name || '',
      email: user?.email || prev.email || '',
    }));
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isRedirecting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isRedirecting, onClose]);

  const validateShipping = (): string | null => {
    if (!shipping.fullName.trim()) return 'Please enter recipient full name.';
    if (!/^\+?[0-9\s-]{8,15}$/.test(shipping.phone.trim())) {
      return 'Please enter a valid phone number.';
    }
    if (
      !shipping.addressLine.trim() ||
      !shipping.city.trim() ||
      !shipping.state.trim()
    ) {
      return 'Please complete the street address, city, and state.';
    }
    if (!/^[0-9]{6}$/.test(shipping.postalCode.trim())) {
      return 'Please enter a valid 6-digit Indian PIN code.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const shippingErr = validateShipping();
    if (shippingErr) {
      setError(shippingErr);
      return;
    }

    if (items.length === 0) {
      setError('Your bag is empty.');
      return;
    }

    setError('');
    setIsRedirecting(true);

    try {
      const idToken = await getIdToken();
      if (!idToken) {
        throw new Error('Please sign in again before checking out.');
      }

      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          items: items.map(({ product, quantity }) => ({
            productId: product.id,
            quantity,
          })),
          shipping: {
            fullName: shipping.fullName,
            phone: shipping.phone,
            addressLine: shipping.addressLine,
            city: shipping.city,
            state: shipping.state,
            postalCode: shipping.postalCode,
          },
        }),
      });

      const payload = (await response.json()) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !payload.url) {
        throw new Error(
          payload.error || 'Unable to start Stripe Checkout session.'
        );
      }

      window.location.assign(payload.url);
    } catch (err) {
      setIsRedirecting(false);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach checkout server.'
      );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && user && (
        <motion.div
          key="checkout-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141229]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          onClick={() => {
            if (!isRedirecting) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white border border-indigo-100 rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Modal Header */}
            <div className="px-6 py-4 border-b border-indigo-100 flex items-center justify-between bg-[#F7F6FC]/70">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EEECF9] text-[#4338CA] flex items-center justify-center">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                </div>
                <h2
                  id="checkout-modal-title"
                  className="font-display text-lg sm:text-xl font-medium text-[#141229]"
                >
                  Checkout with Stripe
                </h2>
              </div>

              <button
                type="button"
                disabled={isRedirecting}
                onClick={onClose}
                aria-label="Close checkout"
                className="p-1.5 text-[#52506B] hover:text-[#141229] hover:bg-[#EEECF9] rounded-xl cursor-pointer disabled:opacity-40 transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Column: Shipping Details & Stripe Redirect CTA */}
              <form
                onSubmit={handleSubmit}
                className="lg:col-span-7 p-6 sm:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-indigo-100"
              >
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4338CA]">
                    Shipping Details (India)
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="ship-name"
                        className="block text-xs font-medium text-[#141229] mb-1"
                      >
                        Full Name
                      </label>
                      <input
                        id="ship-name"
                        type="text"
                        value={shipping.fullName}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, fullName: e.target.value }))
                        }
                        placeholder="Aarav Mehta"
                        className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ship-email"
                        className="block text-xs font-medium text-[#141229] mb-1"
                      >
                        Verified Account Email
                      </label>
                      <input
                        id="ship-email"
                        type="email"
                        readOnly
                        value={user.email}
                        className="w-full px-3.5 py-2.5 text-sm border border-indigo-100 rounded-xl bg-[#F7F6FC] text-[#52506B] cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="ship-phone"
                        className="block text-xs font-medium text-[#141229] mb-1"
                      >
                        Phone Number
                      </label>
                      <input
                        id="ship-phone"
                        type="tel"
                        value={shipping.phone}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, phone: e.target.value }))
                        }
                        placeholder="+91 98201 55410"
                        className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ship-pin"
                        className="block text-xs font-medium text-[#141229] mb-1"
                      >
                        PIN Code
                      </label>
                      <input
                        id="ship-pin"
                        type="text"
                        maxLength={6}
                        value={shipping.postalCode}
                        onChange={(e) =>
                          setShipping((s) => ({
                            ...s,
                            postalCode: e.target.value.replace(/\D/g, ''),
                          }))
                        }
                        placeholder="400001"
                        className="w-full px-3.5 py-2.5 text-sm font-mono border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ship-address"
                      className="block text-xs font-medium text-[#141229] mb-1"
                    >
                      Street Address / Apartment
                    </label>
                    <input
                      id="ship-address"
                      type="text"
                      value={shipping.addressLine}
                      onChange={(e) =>
                        setShipping((s) => ({ ...s, addressLine: e.target.value }))
                      }
                      placeholder="14B Kala Ghoda Chambers, Fort"
                      className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="ship-city"
                        className="block text-xs font-medium text-[#141229] mb-1"
                      >
                        City
                      </label>
                      <input
                        id="ship-city"
                        type="text"
                        value={shipping.city}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, city: e.target.value }))
                        }
                        placeholder="Mumbai"
                        className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="ship-state"
                        className="block text-xs font-medium text-[#141229] mb-1"
                      >
                        State
                      </label>
                      <input
                        id="ship-state"
                        type="text"
                        value={shipping.state}
                        onChange={(e) =>
                          setShipping((s) => ({ ...s, state: e.target.value }))
                        }
                        placeholder="Maharashtra"
                        className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="p-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-xl"
                  >
                    {error}
                  </p>
                )}

                <MotionButton
                  type="submit"
                  disabled={isRedirecting || items.length === 0}
                  className="w-full py-3 px-4 text-sm"
                >
                  <span>
                    {isRedirecting
                      ? 'Creating Stripe Checkout Session...'
                      : `Continue to Stripe Payment · ${formatINR(totalInr)}`}
                  </span>
                  {!isRedirecting && (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </MotionButton>
              </form>

              {/* Right Column: Order Summary */}
              <div className="lg:col-span-5 p-6 sm:p-8 bg-gradient-to-b from-[#F7F6FC] to-[#EEECF9]/80 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#4338CA]">
                    Order Summary
                  </h3>

                  <ul className="divide-y divide-indigo-200/60">
                    {items.map(({ product, quantity, lineTotalInr }) => (
                      <li
                        key={product.id}
                        className="py-3 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-[#141229] truncate">
                            {product.title}
                          </p>
                          <p className="text-xs text-[#52506B]">
                            Qty {quantity} × {formatINR(product.priceInr)}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums font-medium text-[#141229] shrink-0">
                          {formatINR(lineTotalInr)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <dl className="pt-4 border-t border-indigo-200/70 space-y-2 text-sm">
                    <div className="flex justify-between text-[#52506B]">
                      <dt>Subtotal</dt>
                      <dd className="font-mono tabular-nums text-[#141229]">
                        {formatINR(subtotalInr)}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#52506B]">
                      <dt>Insured Pan-India Shipping</dt>
                      <dd className="font-mono tabular-nums text-[#141229]">
                        {shippingInr === 0 ? 'Free' : formatINR(shippingInr)}
                      </dd>
                    </div>
                    <div className="pt-2 border-t border-indigo-200/70 flex justify-between text-base font-semibold text-[#141229]">
                      <dt>Total (INR)</dt>
                      <dd className="font-mono tabular-nums text-[#4338CA]">
                        {formatINR(totalInr)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="p-3.5 bg-white border border-indigo-100 rounded-xl flex items-start gap-2.5 text-xs text-[#52506B] shadow-xs">
                  <ShieldCheck
                    className="w-4 h-4 text-[#4338CA] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    Your Firebase ID token and Firestore catalog prices are
                    verified server-side before redirecting to Stripe Hosted
                    Checkout.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
