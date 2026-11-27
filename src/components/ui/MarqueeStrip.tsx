const MARQUEE_ITEMS = [
  'Free Pan-India Shipping Above ₹2,999',
  'Handcrafted in Small Studio Batches',
  'New Autumn Studio Arrivals',
  'Moradabad Brass & Jaipur Stoneware',
  'Prices Inclusive of GST',
  '48-Hour Insured Dispatch',
];

export function MarqueeStrip() {
  return (
    <div
      aria-label="Studio highlights"
      className="relative overflow-hidden border-y border-indigo-200/60 bg-gradient-to-r from-[#312E81] via-[#4338CA] to-[#5B21B6] text-white py-3"
    >
      <div className="animate-marquee text-xs sm:text-sm font-medium tracking-wide">
        {[0, 1].map((pass) => (
          <div
            key={pass}
            aria-hidden={pass === 1}
            className="flex items-center gap-8 px-4 shrink-0"
          >
            {MARQUEE_ITEMS.map((item, idx) => (
              <span key={`${pass}-${idx}`} className="inline-flex items-center gap-8">
                <span className="whitespace-nowrap">{item}</span>
                <span className="text-[#FDBA74]" aria-hidden="true">
                  •
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
