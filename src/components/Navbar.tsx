import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import { UserSession } from '../types/ecommerce';

interface NavbarProps {
  user: UserSession | null;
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

  const firstName = user ? user.name.split(' ')[0] : null;

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#111113] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254E4B] rounded-sm"
        >
          Sutra Objects
        </a>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
        >
          <a
            href="#catalog"
            className="hover:text-[#111113] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Collection
          </a>
          <a
            href="#craft"
            className="hover:text-[#111113] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Craftsmanship
          </a>
          <a
            href="#shipping"
            className="hover:text-[#111113] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Shipping
          </a>
          <a
            href="#footer"
            className="hover:text-[#111113] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Studio
          </a>
        </nav>

        {/* Zone 3: Account Status & Shopping Bag Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium text-stone-700 hover:text-[#111113] hover:bg-stone-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254E4B]"
            aria-label={
              user ? `Account settings for ${user.name}` : 'Sign in or switch account'
            }
          >
            <User className="w-4 h-4 text-stone-500 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[120px] sm:max-w-[160px]">
              {firstName ? `${firstName}` : 'Guest · Sign in'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254E4B] focus-visible:ring-offset-2"
            aria-label={`Open shopping bag with ${cartCount} items`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono tabular-nums text-xs opacity-90">
              ({cartCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 text-stone-700 hover:text-[#111113] hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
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
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-stone-200 bg-[#FAFAFA] px-4 py-3 flex flex-col gap-1"
        >
          <a
            href="#catalog"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            Collection
          </a>
          <a
            href="#craft"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            Craftsmanship
          </a>
          <a
            href="#shipping"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            Shipping
          </a>
          <a
            href="#footer"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 rounded-lg"
          >
            Studio
          </a>
        </nav>
      )}
    </header>
  );
}
