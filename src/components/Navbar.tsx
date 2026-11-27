import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthUser } from '../types/ecommerce';

interface NavbarProps {
  user: AuthUser | null;
  cartCount: number;
  onOpenAuth: () => void;
  onOpenCart: () => void;
}

export function Navbar({
  user,
  cartCount,
  onOpenAuth,
  onOpenCart,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartBounceKey, setCartBounceKey] = useState(0);
  const prevCountRef = useRef(cartCount);

  const location = useLocation();
  const navigate = useNavigate();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 16);
  });

  useEffect(() => {
    if (cartCount > prevCountRef.current) {
      setCartBounceKey((k) => k + 1);
    }
    prevCountRef.current = cartCount;
  }, [cartCount]);

  const firstName = user ? user.name.split(' ')[0] : null;

  const handleSectionNav = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 backdrop-blur-xl ${
        scrolled
          ? 'bg-white/85 border-b border-indigo-200/70 shadow-[0_10px_30px_-12px_rgba(49,46,129,0.22)]'
          : 'bg-[#F7F6FC]/80 border-b border-indigo-100/70'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8 transition-all duration-200 ${
          scrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-lg sm:text-xl font-semibold tracking-tight bg-gradient-to-r from-[#141229] via-[#3730A3] to-[#6D28D9] bg-clip-text text-transparent whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] rounded-sm"
        >
          Sutra Objects
        </Link>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52506B]"
        >
          <button
            type="button"
            onClick={() => handleSectionNav('catalog')}
            className="hover:text-[#3730A3] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => handleSectionNav('craft')}
            className="hover:text-[#3730A3] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Craftsmanship
          </button>
          <Link
            to="/orders"
            className="hover:text-[#3730A3] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Orders
          </Link>
          <button
            type="button"
            onClick={() => handleSectionNav('footer')}
            className="hover:text-[#3730A3] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Studio
          </button>
        </nav>

        {/* Zone 3: Account Status & Shopping Bag Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium text-[#141229] hover:text-[#3730A3] hover:bg-[#EEECF9] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            aria-label={
              user ? `Account settings for ${user.name}` : 'Sign in or create account'
            }
          >
            <User className="w-4 h-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[120px] sm:max-w-[160px]">
              {firstName ? firstName : 'Guest · Sign in'}
            </span>
          </button>

          <motion.button
            type="button"
            onClick={onOpenCart}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-gradient-to-r from-[#3730A3] via-[#4F46E5] to-[#6D28D9] shadow-[0_6px_18px_-5px_rgba(79,70,229,0.55)] hover:shadow-[0_10px_24px_-4px_rgba(79,70,229,0.65)] rounded-xl transition-shadow whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2"
            aria-label={`Open shopping bag with ${cartCount} items`}
          >
            <motion.span
              key={`icon-${cartBounceKey}`}
              initial={cartBounceKey > 0 ? { scale: 1.35, rotate: -12 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 16 }}
              className="inline-flex"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            </motion.span>
            <span>Bag</span>
            <motion.span
              key={`count-${cartCount}`}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              className="font-mono tabular-nums text-xs px-1.5 py-0.5 rounded-md bg-white/20"
            >
              {cartCount}
            </motion.span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 text-[#141229] hover:text-[#3730A3] hover:bg-[#EEECF9] rounded-xl transition-colors cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            aria-label="Mobile navigation"
            className="md:hidden overflow-hidden border-t border-indigo-100 bg-white/95 backdrop-blur-lg px-4 py-3 flex flex-col gap-1"
          >
            <button
              type="button"
              onClick={() => handleSectionNav('catalog')}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#141229] hover:bg-[#EEECF9] rounded-xl cursor-pointer"
            >
              Collection
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('craft')}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#141229] hover:bg-[#EEECF9] rounded-xl cursor-pointer"
            >
              Craftsmanship
            </button>
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 text-sm font-medium text-[#141229] hover:bg-[#EEECF9] rounded-xl"
            >
              Orders
            </Link>
            <button
              type="button"
              onClick={() => handleSectionNav('footer')}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#141229] hover:bg-[#EEECF9] rounded-xl cursor-pointer"
            >
              Studio
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
