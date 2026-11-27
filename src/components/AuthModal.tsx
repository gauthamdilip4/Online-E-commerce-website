import { LogOut, UserCheck, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { DEMO_ACCOUNTS, formatINR } from '../data/products';
import { OrderRecord, UserSession } from '../types/ecommerce';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSession | null;
  orders: OrderRecord[];
  onSignIn: (name: string, email: string) => UserSession | null;
  onSignOut: () => void;
}

export function AuthModal({
  isOpen,
  onClose,
  user,
  orders,
  onSignIn,
  onSignOut,
}: AuthModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    onSignIn(trimmedName, trimmedEmail);
    setName('');
    setEmail('');
    setError('');
    onClose();
  };

  const handleSwitchDemo = (demoName: string, demoEmail: string) => {
    onSignIn(demoName, demoEmail);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white border border-stone-200 rounded-2xl shadow-xl p-6 sm:p-7 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="auth-modal-title"
              className="font-display text-xl font-medium text-[#111113]"
            >
              {user ? 'Account & Session' : 'Sign In or Switch Account'}
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Your session persists locally across reloads for fast checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-1.5 text-stone-500 hover:text-[#111113] hover:bg-stone-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Active Session Summary */}
        {user ? (
          <div className="p-4 bg-stone-50 border border-stone-200/80 rounded-xl flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#254E4B]">
                <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Signed in</span>
              </div>
              <p className="font-medium text-sm text-[#111113] truncate mt-0.5">
                {user.name}
              </p>
              <p className="text-xs text-stone-500 truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSignOut();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 hover:text-red-700 bg-white border border-stone-200 hover:border-red-200 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
          <div className="p-3.5 bg-stone-50 border border-stone-200/80 rounded-xl text-xs text-stone-600">
            Currently browsing as <strong className="text-[#111113]">Guest</strong>.
            Sign in below or choose a sample account to pre-fill checkout details.
          </div>
        )}

        {/* Quick Account Switcher */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Quick Account Switcher
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DEMO_ACCOUNTS.map((account) => {
              const isCurrent = user?.email === account.email;
              return (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => handleSwitchDemo(account.name, account.email)}
                  className={`p-3 text-left border rounded-xl transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#254E4B] bg-[#254E4B]/5'
                      : 'border-stone-200 hover:border-stone-400 bg-white'
                  }`}
                >
                  <p className="text-sm font-medium text-[#111113] truncate">
                    {account.name}
                  </p>
                  <p className="text-xs text-stone-500 truncate mt-0.5">
                    {account.email}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Sign-In Form */}
        <form onSubmit={handleSubmit} className="space-y-3 pt-4 border-t border-stone-200">
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            {user ? 'Switch to Another Account' : 'Sign In with Name & Email'}
          </p>

          <div>
            <label htmlFor="auth-name" className="block text-xs font-medium text-stone-700 mb-1">
              Full Name
            </label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rohan Deshmukh"
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
            />
          </div>

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-stone-700 mb-1">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rohan@example.in"
              className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#254E4B]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-700 font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors cursor-pointer"
          >
            {user ? 'Switch Account' : 'Continue as Member'}
          </button>
        </form>

        {/* Recent Local Orders */}
        {orders.length > 0 && (
          <div className="pt-4 border-t border-stone-200 space-y-2.5">
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              Recent Orders ({orders.length})
            </p>
            <div className="space-y-2 max-h-36 overflow-y-auto">
              {orders.slice(0, 4).map((order) => (
                <div
                  key={order.orderId}
                  className="p-2.5 bg-stone-50 border border-stone-200/70 rounded-lg flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-mono font-medium text-[#111113]">
                      {order.orderId}
                    </p>
                    <p className="text-stone-500">
                      {order.items.reduce((acc, i) => acc + i.quantity, 0)} items ·{' '}
                      {order.status}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums font-medium text-[#111113]">
                    {formatINR(order.totalInr)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
