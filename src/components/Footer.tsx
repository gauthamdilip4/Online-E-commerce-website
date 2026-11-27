import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ProductCategory } from '../types/ecommerce';

interface FooterProps {
  onFilterCategory: (category: 'All' | ProductCategory) => void;
  onOpenAuth: () => void;
  onOpenCart: () => void;
}

export function Footer({
  onFilterCategory,
  onOpenAuth,
  onOpenCart,
}: FooterProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleCategoryClick = (category: 'All' | ProductCategory) => {
    onFilterCategory(category);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      id="footer"
      className="border-t border-indigo-200/70 bg-gradient-to-b from-[#EEECF9]/60 to-[#F7F6FC] text-[#52506B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-indigo-200/60">
          <div className="sm:col-span-2 space-y-2.5">
            <Link
              to="/"
              className="font-display text-lg font-semibold bg-gradient-to-r from-[#141229] via-[#3730A3] to-[#6D28D9] bg-clip-text text-transparent"
            >
              Sutra Objects
            </Link>
            <p className="text-sm text-[#52506B] max-w-sm leading-relaxed">
              Independent Indian homeware and workspace studio. Designed in
              Bengaluru with workshops in Moradabad, Jaipur, and Bhujodi.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[#141229]">Catalog</p>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('All')}
                  className="hover:text-[#3730A3] transition-colors cursor-pointer"
                >
                  All Objects
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Lighting')}
                  className="hover:text-[#3730A3] transition-colors cursor-pointer"
                >
                  Lighting
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Ceramics')}
                  className="hover:text-[#3730A3] transition-colors cursor-pointer"
                >
                  Ceramics
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Workspace')}
                  className="hover:text-[#3730A3] transition-colors cursor-pointer"
                >
                  Workspace
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-[#141229]">Customer Care</p>
            <ul className="space-y-1.5">
              <li>
                <Link
                  to="/orders"
                  className="hover:text-[#3730A3] transition-colors"
                >
                  Order History
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="hover:text-[#3730A3] transition-colors cursor-pointer"
                >
                  Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-[#3730A3] transition-colors cursor-pointer"
                >
                  Shopping Bag
                </button>
              </li>
              <li>
                <span className="text-[#52506B]">studio@sutraobjects.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#52506B]">
          <p>© {new Date().getFullYear()} Sutra Objects Studio. All prices in INR (₹).</p>
          <p>Firebase Auth &amp; Server-Verified Stripe Checkout</p>
        </div>
      </div>
    </footer>
  );
}
