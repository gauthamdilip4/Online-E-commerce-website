import { ArrowDownRight } from 'lucide-react';
import { motion } from 'motion/react';
import heroAtelierImg from '../assets/images/hero_sutra_atelier_1795737550838.jpg';
import brassLampImg from '../assets/images/product_brass_lamp_1795737551222.jpg';
import ceramicPourOverImg from '../assets/images/product_ceramic_pour_over_1795737551566.jpg';
import { ResilientImage } from './ResilientImage';
import { AnimatedHeadline } from './ui/AnimatedHeadline';
import { MotionButton } from './ui/MotionButton';

export function Hero() {
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-br from-[#F7F6FC] via-[#EEECF9] to-[#FEF3C7]/40"
    >
      {/* Animated Ambient Gradient Orbs (transform/opacity only) */}
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.35, 0.5, 0.35],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="pointer-events-none absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-[#4F46E5]/25 via-[#7C3AED]/20 to-transparent blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.45, 0.3],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1.5,
        }}
        className="pointer-events-none absolute -bottom-28 right-0 w-[440px] h-[440px] rounded-full bg-gradient-to-tr from-[#F97316]/25 via-[#F59E0B]/20 to-transparent blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div className="space-y-5">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#4338CA]">
                Autumn Studio Edition · Handcrafted in India
              </p>

              <AnimatedHeadline
                text="Tactile objects for vibrant living and focused work."
                className="font-display text-[#141229] font-medium tracking-tight leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              />

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.35 }}
                className="text-base sm:text-lg text-[#52506B] leading-relaxed max-w-md"
              >
                Small-batch brushed brass lighting, high-fired Rajasthan stoneware,
                and seasoned teak essentials crafted for modern Indian homes.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.45 }}
              className="mt-8 pt-6 border-t border-indigo-200/60 flex flex-wrap items-center gap-4"
            >
              <MotionButton
                type="button"
                variant="primary"
                onClick={() => scrollToSection('catalog')}
                className="px-6 py-3 text-sm whitespace-nowrap shrink-0"
              >
                <span>Shop Collection</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </MotionButton>

              <MotionButton
                type="button"
                variant="subtle"
                onClick={() => scrollToSection('craft')}
                className="px-5 py-3 text-sm whitespace-nowrap shrink-0"
              >
                Materials &amp; Provenance
              </MotionButton>
            </motion.div>
          </div>

          {/* Right Photographic Anchor + Floating Bobbing Product Previews */}
          <div className="lg:col-span-7 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full min-h-[300px] sm:min-h-[400px] lg:min-h-[470px] rounded-2xl overflow-hidden bg-indigo-100 border border-white/80 shadow-[0_24px_50px_-16px_rgba(49,46,129,0.28)]"
            >
              <ResilientImage
                src={heroAtelierImg}
                alt="Sunlit Indian design studio showing matte stoneware vessels, a spun brass dome lamp, and a solid teak console"
                fallbackTitle="Sutra Objects Studio Collection"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-[#312E81]/20 via-transparent to-[#F97316]/10 pointer-events-none"
              />
            </motion.div>

            {/* Floating Product Card 1 */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:block absolute -bottom-4 left-4 lg:-left-6 w-40 rounded-2xl overflow-hidden bg-white p-1.5 border border-indigo-100 shadow-[0_18px_35px_-10px_rgba(49,46,129,0.3)]"
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone-100">
                <ResilientImage
                  src={brassLampImg}
                  alt="Kansa Spun Brass Dome Lamp preview"
                  fallbackTitle="Brass Lamp"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2 py-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#141229] truncate">Brass Dome</span>
                <span className="font-mono text-[#EA580C] font-semibold">₹7,450</span>
              </div>
            </motion.div>

            {/* Floating Product Card 2 */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{
                duration: 5.2,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.6,
              }}
              className="hidden md:block absolute top-5 -right-3 lg:-right-5 w-40 rounded-2xl overflow-hidden bg-white p-1.5 border border-indigo-100 shadow-[0_18px_35px_-10px_rgba(49,46,129,0.3)]"
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-stone-100">
                <ResilientImage
                  src={ceramicPourOverImg}
                  alt="Aravalli Speckled Pour-Over Set preview"
                  fallbackTitle="Pour-Over Set"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-2 py-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#141229] truncate">Pour-Over</span>
                <span className="font-mono text-[#4338CA] font-semibold">₹3,290</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
