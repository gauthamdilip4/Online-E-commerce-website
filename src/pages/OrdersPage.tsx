import { ArrowLeft, PackageCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../data/products';
import { OrderRecord } from '../types/ecommerce';

interface OrdersPageProps {
  orders: OrderRecord[];
}

export function OrdersPage({ orders }: OrdersPageProps) {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#111113]">
            Order History
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Verified purchases completed via Stripe Checkout.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-700 hover:text-[#111113] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Storefront</span>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="mt-10 py-16 px-6 text-center bg-white border border-stone-200/80 rounded-2xl">
          <PackageCheck
            className="w-10 h-10 text-stone-300 mx-auto mb-3 stroke-[1.5]"
            aria-hidden="true"
          />
          <p className="font-display text-lg font-medium text-[#111113]">
            No verified orders yet
          </p>
          <p className="mt-1 text-sm text-stone-600 max-w-sm mx-auto">
            Orders appear here automatically after Stripe verifies payment on your
            checkout session.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => (
            <article
              key={order.orderId}
              className="bg-white border border-stone-200/80 rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-stone-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span className="font-mono font-medium text-[#111113]">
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
                    <span className="text-[#254E4B] font-medium">
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">
                    Shipped to {order.shippingAddress.fullName},{' '}
                    {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-mono tabular-nums text-base font-medium text-[#111113]">
                    {formatINR(order.totalInr)}
                  </p>
                  <p className="text-xs text-stone-500">
                    Payment: {order.paymentStatus}
                  </p>
                </div>
              </div>

              <ul className="space-y-2 text-sm">
                {order.items.map((item) => (
                  <li
                    key={`${order.orderId}-${item.productId}`}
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
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
