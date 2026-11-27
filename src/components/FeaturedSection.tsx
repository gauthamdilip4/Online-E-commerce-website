import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../data/productImages';
import { Product } from '../types/ecommerce';
import { ResilientImage } from './ResilientImage';
import { RevealSection } from './ui/RevealSection';

interface FeaturedSectionProps {
  products: Product[];
}

export function FeaturedSection({ products }: FeaturedSectionProps) {
  const featured = products.slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <section className="bg-gradient-to-b from-white/70 to-[#F7F6FC] border-b border-indigo-100/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <RevealSection>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                Studio Highlights
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#141229] mt-1">
                Featured Objects
              </h2>
            </div>
            <a
              href="#catalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4338CA] hover:text-[#312E81] transition-colors"
            >
              <span>Browse full catalog</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </RevealSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((product, index) => (
            <RevealSection key={product.id} delay={index * 0.08}>
              <Link
                to={`/product/${product.id}`}
                className="group flex items-center gap-4 p-3.5 bg-white border border-indigo-100/80 rounded-2xl shadow-[0_8px_24px_-12px_rgba(49,46,129,0.16)] hover:shadow-[0_14px_32px_-10px_rgba(79,70,229,0.28)] hover:-translate-y-1 transition-all duration-200"
              >
                <div className="w-24 h-20 rounded-xl overflow-hidden bg-indigo-50 shrink-0">
                  <ResilientImage
                    src={product.image}
                    alt={product.imageAlt}
                    fallbackTitle={product.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#52506B]">
                    {product.category}
                  </p>
                  <h3 className="text-sm font-semibold text-[#141229] truncate group-hover:text-[#4338CA] transition-colors">
                    {product.title}
                  </h3>
                  <p className="font-mono tabular-nums text-sm font-medium text-[#EA580C]">
                    {formatINR(product.priceInr)}
                  </p>
                </div>
              </Link>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
