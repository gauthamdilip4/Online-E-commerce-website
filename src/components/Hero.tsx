import { ArrowDownRight } from 'lucide-react';
import heroAtelierImg from '../assets/images/hero_sutra_atelier_1795737550838.jpg';
import { ResilientImage } from './ResilientImage';

export function Hero() {
  return (
    <section
      id="top"
      className="border-b border-stone-200/80 bg-[#FAFAFA]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wider uppercase text-stone-500">
                Autumn Studio Edition · Handcrafted in India
              </p>

              <h1
                className="font-display text-[#111113] font-medium tracking-tight leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                Tactile objects for quiet living and focused work.
              </h1>

              <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-md">
                Small-batch brushed brass lighting, high-fired Rajasthan stoneware,
                and seasoned teak essentials crafted for modern Indian homes.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-stone-200/80 flex flex-wrap items-center gap-4">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#111113] hover:bg-[#254E4B] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#254E4B] focus-visible:ring-offset-2"
              >
                <span>Shop Collection</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#craft"
                className="inline-flex items-center px-4 py-3 text-sm font-medium text-stone-700 hover:text-[#111113] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Materials &amp; Provenance
              </a>
            </div>
          </div>

          {/* Right Photographic Anchor */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] rounded-xl overflow-hidden bg-stone-200 border border-stone-200/80">
              <ResilientImage
                src={heroAtelierImg}
                alt="Sunlit Indian design studio showing matte stoneware vessels, a spun brass dome lamp, and a solid teak console"
                fallbackTitle="Sutra Objects Studio Collection"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
