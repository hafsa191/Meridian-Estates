const SERVICES = [
  {
    num: '01',
    title: 'Property Buying',
    description: 'Discreet sourcing, valuation review, and due diligence for private residential acquisitions.',
  },
  {
    num: '02',
    title: 'Property Renting',
    description: 'Executive leasing for furnished villas, penthouses, townhouses, and commercial spaces.',
  },
  {
    num: '03',
    title: 'Confidential Listing',
    description: 'Representing property owners while keeping exact addresses and contact numbers locked to admin.',
  },
  {
    num: '04',
    title: 'Requirement Matching',
    description: 'Structured scoring across budget, floor area, rooms, and furnishing preferences.',
  },
  {
    num: '05',
    title: 'Property Verification',
    description: 'Physical inspection and document review conducted before any residence is published.',
  },
  {
    num: '06',
    title: 'Buyer Advisory',
    description: 'End-to-end representation from initial brief through private tours and offer negotiation.',
  },
  {
    num: '07',
    title: 'Seller Advisory',
    description: 'Pre-screened buyer vetting so property owners host only qualified private viewings.',
  },
  {
    num: '08',
    title: 'Viewing Coordination',
    description: 'Direct scheduling, confirmation reminders, and escorted access management.',
  },
];

export function ServicesSection() {
  return (
    <section
      id="services"
      className="py-20 lg:py-28 border-b"
      style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-xl mb-14">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight mb-3">
            Brokerage Services
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
            Full-spectrum advisory combining structured qualification with hands-on transaction oversight.
          </p>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t"
          style={{ borderColor: 'var(--theme-border)' }}
        >
          {SERVICES.map((svc) => (
            <div
              key={svc.num}
              className="py-8 sm:pr-8 border-b"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <div
                className="font-mono-num text-xs font-medium mb-3"
                style={{ color: 'var(--theme-primary)' }}
              >
                {svc.num}
              </div>
              <h3 className="font-display text-base font-semibold tracking-tight mb-2">
                {svc.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                {svc.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
