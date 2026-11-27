import { AlertCircle, Loader2, LogOut, UserCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isFirebaseConfigured } from '../lib/firebase';
import { AuthUser } from '../types/ecommerce';
import { MotionButton } from './ui/MotionButton';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AuthUser | null;
  isSubmitting: boolean;
  authError: string;
  pendingCheckoutNotice: boolean;
  orderCount: number;
  onClearError: () => void;
  onSignInEmail: (email: string, password: string) => Promise<AuthUser | null>;
  onSignUpEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<AuthUser | null>;
  onSignInGoogle: () => Promise<AuthUser | null>;
  onSignOut: () => Promise<void>;
}

export function AuthModal({
  isOpen,
  onClose,
  user,
  isSubmitting,
  authError,
  pendingCheckoutNotice,
  orderCount,
  onClearError,
  onSignInEmail,
  onSignUpEmail,
  onSignInGoogle,
  onSignOut,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setLocalError('');
    onClearError();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose, onClearError]);

  const activeError = localError || authError;

  const handleModeSwitch = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setLocalError('');
    onClearError();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError('');
    onClearError();

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setLocalError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setLocalError('Password must be at least 6 characters.');
        return;
      }
      const created = await onSignUpEmail(name.trim(), trimmedEmail, password);
      if (created) {
        setPassword('');
        onClose();
      }
      return;
    }

    if (!password) {
      setLocalError('Please enter your password.');
      return;
    }

    const signedIn = await onSignInEmail(trimmedEmail, password);
    if (signedIn) {
      setPassword('');
      onClose();
    }
  };

  const handleGoogleClick = async () => {
    setLocalError('');
    const signedIn = await onSignInGoogle();
    if (signedIn) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141229]/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onClick={() => {
            if (!isSubmitting) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white border border-indigo-100 rounded-2xl shadow-2xl p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="auth-modal-title"
                  className="font-display text-xl font-medium text-[#141229]"
                >
                  {user
                    ? 'Your Account'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Account'}
                </h2>
                <p className="mt-1 text-xs text-[#52506B]">
                  {user
                    ? 'Your shopping bag and orders are synced to your account.'
                    : pendingCheckoutNotice
                      ? 'Please sign in to proceed to Stripe Checkout.'
                      : 'Sign in to sync your shopping bag and track orders.'}
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                aria-label="Close account modal"
                className="p-1.5 text-[#52506B] hover:text-[#141229] hover:bg-[#EEECF9] rounded-xl cursor-pointer disabled:opacity-40 transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {!isFirebaseConfigured && (
              <div
                role="alert"
                className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Firebase Authentication is not configured yet. Add your{' '}
                  <code className="font-mono">VITE_FIREBASE_*</code> keys in
                  Secrets or <code className="font-mono">.env</code>.
                </span>
              </div>
            )}

            {user ? (
              <div className="space-y-4">
                <div className="p-4 bg-[#EEECF9]/70 border border-indigo-200/70 rounded-2xl flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4338CA]">
                      <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Signed in</span>
                    </div>
                    <p className="font-medium text-sm text-[#141229] truncate mt-0.5">
                      {user.name}
                    </p>
                    <p className="text-xs text-[#52506B] truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSignOut();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#141229] hover:text-red-700 bg-white border border-indigo-200/80 hover:border-red-200 rounded-xl transition-colors shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>

                <Link
                  to="/orders"
                  onClick={onClose}
                  className="w-full inline-flex items-center justify-between px-4 py-3 text-sm font-medium text-[#141229] bg-white border border-indigo-200/80 hover:border-[#4338CA] hover:bg-[#F7F6FC] rounded-xl transition-colors"
                >
                  <span>View Order History</span>
                  <span className="font-mono text-xs text-[#4338CA] font-medium">
                    {orderCount} {orderCount === 1 ? 'order' : 'orders'}
                  </span>
                </Link>
              </div>
            ) : (
              <>
                {/* Mode Switcher */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEECF9] rounded-xl">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleModeSwitch('login')}
                    className={`py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                      mode === 'login'
                        ? 'bg-white text-[#141229] shadow-sm'
                        : 'text-[#52506B] hover:text-[#141229]'
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleModeSwitch('signup')}
                    className={`py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-white text-[#141229] shadow-sm'
                        : 'text-[#52506B] hover:text-[#141229]'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {activeError && (
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{activeError}</span>
                  </div>
                )}

                {/* Google Sign-In */}
                <button
                  type="button"
                  disabled={isSubmitting || !isFirebaseConfigured}
                  onClick={handleGoogleClick}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 text-sm font-medium text-[#141229] bg-white border border-indigo-200/90 hover:bg-[#F7F6FC] hover:border-indigo-300 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>
                    {isSubmitting ? 'Connecting...' : 'Continue with Google'}
                  </span>
                </button>

                <div className="relative flex items-center">
                  <div className="flex-1 border-t border-indigo-100" />
                  <span className="px-3 text-xs text-[#52506B]">or with email</span>
                  <div className="flex-1 border-t border-indigo-100" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-xs font-medium text-[#141229] mb-1"
                      >
                        Full Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        disabled={isSubmitting}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Aarav Mehta"
                        className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:bg-[#F7F6FC]"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-medium text-[#141229] mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      disabled={isSubmitting}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:bg-[#F7F6FC]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-medium text-[#141229] mb-1"
                    >
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      autoComplete={
                        mode === 'signup' ? 'new-password' : 'current-password'
                      }
                      disabled={isSubmitting}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'signup' ? 'At least 6 characters' : 'Enter password'
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-indigo-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F46E5] disabled:bg-[#F7F6FC]"
                    />
                  </div>

                  <MotionButton
                    type="submit"
                    disabled={isSubmitting || !isFirebaseConfigured}
                    className="w-full py-2.5 px-4 text-sm"
                  >
                    {isSubmitting && (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>
                      {isSubmitting
                        ? mode === 'login'
                          ? 'Signing in...'
                          : 'Creating account...'
                        : mode === 'login'
                          ? 'Sign In'
                          : 'Create Account'}
                    </span>
                  </MotionButton>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
