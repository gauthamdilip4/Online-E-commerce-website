import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { formatINR } from '../data/products';
import { HydratedCartItem } from '../hooks/useCart';
import { storageService } from '../services/storage';
import {
  OrderRecord,
  PaymentMethod,
  ShippingDetails,
  UserSession,
} from '../types/ecommerce';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSession | null;
  items: HydratedCartItem[];
  subtotalInr: number;
  shippingInr: number;
  totalInr: number;
  onOrderConfirmed: (order: OrderRecord) => void;
  onClearCart: () => void;
}

const ENV_STRIPE_LINK =
  typeof import.meta !== 'undefined' &&
  import.meta.env &&
  typeof import.meta.env.VITE_STRIPE_PAYMENT_LINK === 'string'
    ? import.meta.env.VITE_STRIPE_PAYMENT_LINK.trim()
    : '';

export function CheckoutModal({
  isOpen,
  onClose,
  user,
  items,
  subtotalInr,
  shippingInr,
  totalInr,
  onOrderConfirmed,
  onClearCart,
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

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('stripe-test-card');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('424');

  const [customStripeLink, setCustomStripeLink] = useState<string>(() =>
    storageService.loadCustomStripeLink()
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setConfirmedOrder(null);
    setShipping((prev) => ({
      ...prev,
      fullName: prev.fullName || user?.name || '',
      email: prev.email || user?.email || '',
    }));
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const activeStripeLink = customStripeLink.trim() || ENV_STRIPE_LINK;
  const isValidStripeLink = /^https:\/\/(buy|checkout)\.stripe\.com\/.+/i.test(
    activeStripeLink
  );

  const validateShipping = (): string | null => {
    if (!shipping.fullName.trim()) return 'Please enter recipient full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email.trim())) {
      return 'Please enter a valid email address for the receipt.';
    }
    if (!/^\+?[0-9\s-]{8,15}$/.test(shipping.phone.trim())) {
      return 'Please enter a valid phone number.';
    }
    if (!shipping.addressLine.trim() || !shipping.city.trim() || !shipping.state.trim()) {
      return 'Please complete the street address, city, and state.';
    }
    if (!/^[0-9]{6}$/.test(shipping.postalCode.trim())) {
      return 'Please enter a valid 6-digit Indian PIN code.';
    }
    return null;
  };

  const finalizeOrder = (method: PaymentMethod, last4?: string) => {
    const orderNumber = `SO-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: OrderRecord = {
      orderId: orderNumber,
      createdAt: new Date().toISOString(),
      customerName: shipping.fullName.trim(),
      customerEmail: shipping.email.trim(),
      shippingAddress: { ...shipping },
      items: items.map(({ product, quantity }) => ({
        productId: product.id,
        title: product.title,
        priceInr: product.priceInr,
        quantity,
      })),
      subtotalInr,
      shippingInr,
      totalInr,
      paymentMethod: method,
      cardLast4: last4,
      status: 'Confirmed — Preparing Shipment',
    };

    onOrderConfirmed(record);
    onClearCart();
    setConfirmedOrder(record);
  };

  const handleTestCardSubmit = (e: FormEvent) => {
    e.preventDefault();
    const shippingErr = validateShipping();
    if (shippingErr) {
      setError(shippingErr);
      return;
    }

    const digitsOnly = cardNumber.replace(/\s+/g, '');
    if (digitsOnly.length < 13 || digitsOnly.length > 19 || !/^\d+$/.test(digitsOnly)) {
      setError('Enter a valid card number (use Stripe test card 4242 4242 4242 4242).');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
      setError('Enter expiry in MM/YY format.');
      return;
    }
    if (!/^\d{3,4}$/.test(cardCvc.trim())) {
      setError('Enter a valid 3 or 4 digit CVC.');
      return;
    }

    setError('');
    setIsProcessing(true);

    window.setTimeout(() => {
      setIsProcessing(false);
      finalizeOrder('stripe-test-card', digitsOnly.slice(-4));
    }, 850);
  };

  const handleStripeLinkComplete = () => {
    const shippingErr = validateShipping();
    if (shippingErr) {
      setError(shippingErr);
      return;
    }
    setError('');
    finalizeOrder('stripe-payment-link');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      onClick={() => {
        if (!isProcessing) onClose();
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
              {confirmedOrder ? 'Order Confirmation' : 'Stripe Checkout'}
            </h2>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1.5 text-stone-500 hover:text-[#111113] hover:bg-stone-100 rounded-lg cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Confirmed Order Receipt State */}
        {confirmedOrder ? (
          <div className="p-6 sm:p-10 max-w-2xl mx-auto space-y-6">
            <div className="flex items-start gap-4">
              <CheckCircle2
                className="w-9 h-9 text-[#254E4B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-stone-500">
                  {confirmedOrder.orderId}
                </p>
                <h3 className="font-display text-2xl font-medium text-[#111113] mt-0.5">
                  Thank you, {confirmedOrder.customerName.split(' ')[0]}. Your order is
                  confirmed.
                </h3>
                <p className="text-sm text-stone-600 mt-1">
                  A confirmation receipt has been recorded for{' '}
                  <strong className="text-[#111113]">
                    {confirmedOrder.customerEmail}
                  </strong>
                  . Status: {confirmedOrder.status}.
                </p>
              </div>
            </div>

            <div className="p-5 bg-stone-50 border border-stone-200/80 rounded-xl space-y-4">
              <div className="flex flex-wrap justify-between gap-4 text-xs text-stone-600 pb-3 border-b border-stone-200">
                <div>
                  <span className="block text-stone-500">Ship To</span>
                  <span className="font-medium text-[#111113]">
                    {confirmedOrder.shippingAddress.addressLine},{' '}
                    {confirmedOrder.shippingAddress.city},{' '}
                    {confirmedOrder.shippingAddress.state} —{' '}
                    {confirmedOrder.shippingAddress.postalCode}
                  </span>
                </div>
                <div>
                  <span className="block text-stone-500">Payment</span>
                  <span className="font-medium text-[#111113]">
                    {confirmedOrder.paymentMethod === 'stripe-test-card'
                      ? `Stripe Test Card (•••• ${confirmedOrder.cardLast4 ?? '4242'})`
                      : 'Stripe Payment Link'}
                  </span>
                </div>
              </div>

              <ul className="space-y-2 text-sm">
                {confirmedOrder.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="text-stone-700">
                      {item.title}{' '}
                      <span className="text-stone-400">× {item.quantity}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#111113]">
                      {formatINR(item.priceInr * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-base font-medium text-[#111113]">
                <span>Total Paid (INR)</span>
                <span className="font-mono tabular-nums">
                  {formatINR(confirmedOrder.totalInr)}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Shipping & Payment */}
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 border-b lg:border-b-0 lg:border-r border-stone-200">
              {/* Shipping Form */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
                  1. Shipping Details (India)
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
                      Email
                    </label>
                    <input
                      id="ship-email"
                      type="email"
                      value={shipping.email}
                      onChange={(e) =>
                        setShipping((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="aarav@example.in"
                      className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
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

              {/* Payment Options */}
              <div className="pt-5 border-t border-stone-200 space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-700">
                  2. Stripe Payment Method
                </h3>

                {/* Mode Switcher */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('stripe-test-card')}
                    className={`p-3 text-left border rounded-xl transition-colors cursor-pointer ${
                      paymentMethod === 'stripe-test-card'
                        ? 'border-[#254E4B] bg-[#254E4B]/5'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-[#111113]">
                      <CreditCard className="w-4 h-4 text-[#254E4B]" aria-hidden="true" />
                      <span>Demo Test Card</span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1">
                      Instant test-card 4242 confirmation
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('stripe-payment-link')}
                    className={`p-3 text-left border rounded-xl transition-colors cursor-pointer ${
                      paymentMethod === 'stripe-payment-link'
                        ? 'border-[#254E4B] bg-[#254E4B]/5'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-[#111113]">
                      <ExternalLink className="w-4 h-4 text-[#254E4B]" aria-hidden="true" />
                      <span>Stripe Payment Link</span>
                    </div>
                    <p className="text-xs text-stone-500 mt-1">
                      Hosted Stripe static payment URL
                    </p>
                  </button>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="p-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg"
                  >
                    {error}
                  </p>
                )}

                {paymentMethod === 'stripe-test-card' ? (
                  <form onSubmit={handleTestCardSubmit} className="space-y-3">
                    <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
                      <div className="flex items-center justify-between text-xs text-stone-500">
                        <span>Stripe Sandbox Card</span>
                        <span className="font-mono">Test: 4242 4242 4242 4242</span>
                      </div>

                      <div>
                        <label
                          htmlFor="card-number"
                          className="block text-xs font-medium text-stone-600 mb-1"
                        >
                          Card Number
                        </label>
                        <input
                          id="card-number"
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="card-exp"
                            className="block text-xs font-medium text-stone-600 mb-1"
                          >
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-exp"
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="12/28"
                            className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="card-cvc"
                            className="block text-xs font-medium text-stone-600 mb-1"
                          >
                            CVC
                          </label>
                          <input
                            id="card-cvc"
                            type="text"
                            maxLength={4}
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            placeholder="424"
                            className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessing || items.length === 0}
                      className="w-full py-3 px-4 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isProcessing
                        ? 'Authorizing Test Payment...'
                        : `Pay ${formatINR(totalInr)} with Stripe Test Card`}
                    </button>
                  </form>
                ) : (
                  <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl space-y-3">
                    <p className="text-xs text-stone-600 leading-relaxed">
                      Static hosting supports direct Stripe Payment Links via{' '}
                      <code className="font-mono text-[#111113]">
                        VITE_STRIPE_PAYMENT_LINK
                      </code>{' '}
                      or a configured test URL below.
                    </p>

                    <div>
                      <label
                        htmlFor="stripe-link-input"
                        className="block text-xs font-medium text-stone-600 mb-1"
                      >
                        Stripe Payment Link URL
                      </label>
                      <input
                        id="stripe-link-input"
                        type="url"
                        value={customStripeLink}
                        onChange={(e) => {
                          setCustomStripeLink(e.target.value);
                          storageService.saveCustomStripeLink(e.target.value);
                        }}
                        placeholder={
                          ENV_STRIPE_LINK || 'https://buy.stripe.com/test_...'
                        }
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
                      />
                    </div>

                    {isValidStripeLink ? (
                      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                        <a
                          href={activeStripeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors"
                        >
                          <span>Open Stripe Checkout</span>
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={handleStripeLinkComplete}
                          className="px-4 py-2.5 text-xs font-medium text-[#111113] bg-white border border-stone-300 hover:bg-stone-100 rounded-lg cursor-pointer"
                        >
                          Confirm Order Placed
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-stone-500">
                        Paste a valid <code className="font-mono">https://buy.stripe.com/...</code>{' '}
                        link above, or switch to <strong>Demo Test Card</strong> for
                        immediate sandbox verification.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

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
                  Static-host friendly Stripe integration: test cards process
                  locally in sandbox mode, or redirect directly to your hosted
                  Stripe Payment Link.
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
