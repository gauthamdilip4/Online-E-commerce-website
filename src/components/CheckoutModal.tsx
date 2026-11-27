import { ArrowRight, Lock, ShieldCheck, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { formatINR } from '../data/productImages';
import { HydratedCartItem } from '../hooks/useCart';
import { AuthUser, ShippingDetails } from '../types/ecommerce';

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

  if (!isOpen || !user) return null;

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={() => {
        if (!isRedirecting) onClose();
      }}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white border border-stone-200 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#254E4B]" aria-hidden="true" />
            <h2
              id="checkout-modal-title"
              className="font-display text-lg sm:text-xl font-medium text-[#111113]"
            >
              Checkout with Stripe
            </h2>
          </div>

          <button
            type="button"
            disabled={isRedirecting}
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1.5 text-stone-500 hover:text-[#111113] hover:bg-stone-100 rounded-lg cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Shipping Details & Stripe Redirect CTA */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 p-6 sm:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-stone-200"
          >
            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
                Shipping Details (India)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ship-name"
                    className="block text-xs font-medium text-stone-600 mb-1"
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
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ship-email"
                    className="block text-xs font-medium text-stone-600 mb-1"
                  >
                    Verified Account Email
                  </label>
                  <input
                    id="ship-email"
                    type="email"
                    readOnly
                    value={user.email}
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg bg-stone-50 text-stone-600 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ship-phone"
                    className="block text-xs font-medium text-stone-600 mb-1"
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
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ship-pin"
                    className="block text-xs font-medium text-stone-600 mb-1"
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
                    className="w-full px-3 py-2 text-sm font-mono border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ship-address"
                  className="block text-xs font-medium text-stone-600 mb-1"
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
                  className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ship-city"
                    className="block text-xs font-medium text-stone-600 mb-1"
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
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ship-state"
                    className="block text-xs font-medium text-stone-600 mb-1"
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
                    className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                  />
                </div>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="p-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isRedirecting || items.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <span>
                {isRedirecting
                  ? 'Creating Stripe Checkout Session...'
                  : `Continue to Stripe Payment · ${formatINR(totalInr)}`}
              </span>
              {!isRedirecting && (
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </form>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-stone-50/70 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
                Order Summary
              </h3>

              <ul className="divide-y divide-stone-200/80">
                {items.map(({ product, quantity, lineTotalInr }) => (
                  <li
                    key={product.id}
                    className="py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#111113] truncate">
                        {product.title}
                      </p>
                      <p className="text-xs text-stone-500">
                        Qty {quantity} × {formatINR(product.priceInr)}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-[#111113] shrink-0">
                      {formatINR(lineTotalInr)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="pt-4 border-t border-stone-200 space-y-2 text-sm">
                <div className="flex justify-between text-stone-600">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums">{formatINR(subtotalInr)}</dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>Insured Pan-India Shipping</dt>
                  <dd className="font-mono tabular-nums">
                    {shippingInr === 0 ? 'Free' : formatINR(shippingInr)}
                  </dd>
                </div>
                <div className="pt-2 border-t border-stone-200 flex justify-between text-base font-medium text-[#111113]">
                  <dt>Total (INR)</dt>
                  <dd className="font-mono tabular-nums">{formatINR(totalInr)}</dd>
                </div>
              </dl>
            </div>

            <div className="p-3.5 bg-white border border-stone-200/80 rounded-xl flex items-start gap-2.5 text-xs text-stone-600">
              <ShieldCheck
                className="w-4 h-4 text-[#254E4B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Your Firebase ID token and Firestore catalog prices are verified
                server-side before redirecting to Stripe Hosted Checkout.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
