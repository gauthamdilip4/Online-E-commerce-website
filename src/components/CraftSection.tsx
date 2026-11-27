import { Compass, Layers, Quote, ShieldCheck, Truck } from 'lucide-react';
import { RevealSection } from './ui/RevealSection';

export function CraftSection() {
  const pillars = [
    {
      icon: Compass,
      title: 'Regional Materiality',
      description:
        'Spun brass from Moradabad, iron-rich clay from Jaipur, and handloom Kala cotton from Kutch — every piece carries verifiable studio provenance.',
    },
    {
      icon: Layers,
      title: 'Small-Batch Precision',
      description:
        'Produced in numbered studio runs of 50 to 120 units to ensure surface finish, joinery tolerances, and glaze depth meet architectural standards.',
    },
    {
      icon: Truck,
      title: 'Pan-India Insured Dispatch',
      description:
        'Double-walled recyclable packaging dispatched within 48 hours across 19,000+ Indian PIN codes, complimentary above ₹2,999.',
    },
    {
      icon: ShieldCheck,
      title: 'Verified Stripe Checkout',
      description:
        'Server-verified INR totals and encrypted Stripe payments keep every transaction transparent, traceable, and protected.',
    },
  ];

  const testimonials = [
    {
      quote:
        'The Kansa Dome Lamp transformed our study desk — the warm brushed-brass glow feels calm and architectural even after midnight.',
      author: 'Meera Krishnan',
      role: 'Principal Architect, Studio Kora · Chennai',
    },
    {
      quote:
        'The Aravalli pour-over holds heat noticeably longer than glass and arrived double-boxed in Bengaluru within two days.',
      author: 'Kabir Malhotra',
      role: 'Product Designer · Bengaluru',
    },
  ];

  return (
    <section
      id="craft"
      className="border-t border-indigo-200/60 bg-gradient-to-b from-white via-[#F7F6FC] to-[#EEECF9]/70"
    >
      <div
        id="shipping"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14"
      >
        <RevealSection>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4338CA]">
              Craft &amp; Provenance
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#141229] mt-1.5">
              Crafted for longevity, delivered nationwide.
            </h2>
          </div>
        </RevealSection>

        {/* Features Grid with Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <RevealSection key={pillar.title} delay={idx * 0.08}>
                <div className="h-full p-6 bg-white border border-indigo-100/80 rounded-2xl shadow-[0_10px_28px_-14px_rgba(49,46,129,0.16)] space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#3730A3] to-[#6D28D9] text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[#141229]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#52506B] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </RevealSection>
            );
          })}
        </div>

        {/* Collector Testimonials */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((item, idx) => (
            <RevealSection key={item.author} delay={0.1 + idx * 0.1}>
              <blockquote className="h-full p-6 sm:p-7 bg-gradient-to-br from-[#312E81] to-[#4338CA] text-white rounded-2xl shadow-[0_16px_36px_-14px_rgba(49,46,129,0.45)] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <Quote
                    className="w-5 h-5 text-[#FDBA74]"
                    aria-hidden="true"
                  />
                  <p className="text-sm sm:text-base leading-relaxed text-indigo-50">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="pt-3 border-t border-white/15 text-xs">
                  <span className="font-semibold text-white">{item.author}</span>
                  <span className="text-indigo-200"> · {item.role}</span>
                </footer>
              </blockquote>
            </RevealSection>
          ))}
        </div>
      </div>
    </section>
  );
}
