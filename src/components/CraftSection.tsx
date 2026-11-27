export function CraftSection() {
  const pillars = [
    {
      index: '01.',
      title: 'Regional Materiality',
      description:
        'Spun brass from Moradabad, iron-rich clay from Jaipur, and handloom Kala cotton from Kutch — every piece carries verifiable studio provenance.',
    },
    {
      index: '02.',
      title: 'Small-Batch Precision',
      description:
        'Produced in numbered studio runs of 50 to 120 units to ensure surface finish, joinery tolerances, and glaze depth meet architectural standards.',
    },
    {
      index: '03.',
      title: 'Pan-India Insured Dispatch',
      description:
        'Double-walled recyclable packaging dispatched within 48 hours across 19,000+ Indian PIN codes, complimentary above ₹2,999.',
    },
  ];

  return (
    <section
      id="craft"
      className="border-t border-stone-200/80 bg-white"
    >
      <div
        id="shipping"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
      >
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#111113]">
            Crafted for longevity, delivered nationwide.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {pillars.map((pillar) => (
            <div
              key={pillar.index}
              className="pt-5 border-t border-stone-200 space-y-2.5"
            >
              <span className="font-mono text-xs text-stone-400">
                {pillar.index}
              </span>
              <h3 className="text-base font-semibold text-[#111113]">
                {pillar.title}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
