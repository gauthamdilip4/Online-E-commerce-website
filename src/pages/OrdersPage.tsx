import { ArrowLeft, Lock, PackageCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MotionButton } from '../components/ui/MotionButton';
import { RevealSection } from '../components/ui/RevealSection';
import { formatINR } from '../data/productImages';
import { AuthUser, OrderRecord } from '../types/ecommerce';

interface OrdersPageProps {
  user: AuthUser | null;
  authReady: boolean;
  orders: OrderRecord[];
  isLoading: boolean;
  onOpenAuth: () => void;
}

export function OrdersPage({
  user,
  authReady,
  orders,
  isLoading,
  onOpenAuth,
}: OrdersPageProps) {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-200/70">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#141229]">
            Order History
          </h1>
          <p className="mt-1 text-sm text-[#52506B]">
            {user
              ? `Verified purchases for ${user.email}`
              : 'Sign in to view your verified Stripe orders.'}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4338CA] hover:text-[#312E81] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Storefront</span>
        </Link>
      </div>

      {!authReady || isLoading ? (
        <div className="mt-8 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border border-indigo-100 rounded-2xl p-6 space-y-3 shadow-[0_8px_24px_-12px_rgba(49,46,129,0.12)]"
            >
              <div className="h-4 w-56 skeleton-shimmer rounded" />
              <div className="h-4 w-full skeleton-shimmer rounded" />
            </div>
          ))}
        </div>
      ) : !user ? (
        <div className="mt-10 py-16 px-6 text-center bg-white border border-indigo-100 rounded-2xl shadow-[0_12px_30px_-15px_rgba(49,46,129,0.16)]">
          <div className="w-14 h-14 rounded-2xl bg-[#EEECF9] text-[#4338CA] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-medium text-[#141229]">
            Sign in required
          </p>
          <p className="mt-1 text-sm text-[#52506B] max-w-sm mx-auto">
            Your order history is private to your account. Sign in to view past
            orders and receipts.
          </p>
          <MotionButton
            type="button"
            onClick={onOpenAuth}
            className="mt-6 px-5 py-2.5 text-sm"
          >
            Sign In
          </MotionButton>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 py-16 px-6 text-center bg-white border border-indigo-100 rounded-2xl shadow-[0_12px_30px_-15px_rgba(49,46,129,0.16)]">
          <div className="w-14 h-14 rounded-2xl bg-[#EEECF9] text-[#4338CA] flex items-center justify-center mx-auto mb-4">
            <PackageCheck className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
          </div>
          <p className="font-display text-lg font-medium text-[#141229]">
            No verified orders yet
          </p>
          <p className="mt-1 text-sm text-[#52506B] max-w-sm mx-auto">
            Orders appear here automatically after Stripe verifies payment on
            your checkout session.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#3730A3] to-[#6D28D9] hover:brightness-105 rounded-xl shadow-[0_8px_20px_-6px_rgba(79,70,229,0.55)] transition-all"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order, index) => (
            <RevealSection key={order.stripeSessionId} delay={index * 0.06}>
              <article className="bg-white border border-indigo-100 rounded-2xl p-6 space-y-4 shadow-[0_10px_28px_-14px_rgba(49,46,129,0.15)]">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-indigo-100/80">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#52506B]">
                      <span className="font-mono font-semibold text-[#141229]">
                        {order.orderId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#4338CA] font-semibold">
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#52506B]">
                      Shipped to {order.shippingAddress.fullName},{' '}
                      {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                      {order.shippingAddress.postalCode}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono tabular-nums text-base font-semibold text-[#141229]">
                      {formatINR(order.totalInr)}
                    </p>
                    <p className="text-xs text-[#52506B]">
                      Payment: {order.paymentStatus}
                    </p>
                  </div>
                </div>

                <ul className="space-y-2 text-sm">
                  {order.items.map((item) => (
                    <li
                      key={`${order.stripeSessionId}-${item.productId}`}
                      className="flex items-center justify-between gap-4"
                    >
                      <span className="text-[#141229]">
                        {item.title}{' '}
                        <span className="text-[#52506B]">× {item.quantity}</span>
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[#141229]">
                        {formatINR(item.priceInr * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            </RevealSection>
          ))}
        </div>
      )}
    </section>
  );
}
