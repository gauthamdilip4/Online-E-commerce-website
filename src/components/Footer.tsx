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
  const handleCategoryClick = (category: 'All' | ProductCategory) => {
    onFilterCategory(category);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      id="footer"
      className="border-t border-stone-200 bg-[#FAFAFA] text-stone-600"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-stone-200/80">
          <div className="sm:col-span-2 space-y-2.5">
            <p className="font-display text-lg font-semibold text-[#111113]">
              Sutra Objects
            </p>
            <p className="text-sm text-stone-600 max-w-sm leading-relaxed">
              Independent Indian homeware and workspace studio. Designed in
              Bengaluru with workshops in Moradabad, Jaipur, and Bhujodi.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-medium text-[#111113]">Catalog</p>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('All')}
                  className="hover:text-[#111113] transition-colors cursor-pointer"
                >
                  All Objects
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Lighting')}
                  className="hover:text-[#111113] transition-colors cursor-pointer"
                >
                  Lighting
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Ceramics')}
                  className="hover:text-[#111113] transition-colors cursor-pointer"
                >
                  Ceramics
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleCategoryClick('Workspace')}
                  className="hover:text-[#111113] transition-colors cursor-pointer"
                >
                  Workspace
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-medium text-[#111113]">Customer Care</p>
            <ul className="space-y-1.5">
              <li>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="hover:text-[#111113] transition-colors cursor-pointer"
                >
                  Account &amp; Orders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-[#111113] transition-colors cursor-pointer"
                >
                  Shopping Bag
                </button>
              </li>
              <li>
                <span className="text-stone-500">studio@sutraobjects.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Sutra Objects Studio. All prices in INR (₹).</p>
          <p>Static-ready storefront · Stripe test &amp; Payment Link enabled</p>
        </div>
      </div>
    </footer>
  );
}
