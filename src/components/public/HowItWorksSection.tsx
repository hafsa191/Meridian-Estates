const STEPS = [
  {
    number: '01',
    title: 'Share Your Brief',
    description:
      'Submit your buying, renting, or listing requirements online, via WhatsApp, or through an AI voice consultation.',
  },
  {
    number: '02',
    title: 'Intelligent Matching',
    description:
      'Our system scores active verified inventory against your budget, size, furnishing, and room requirements.',
  },
  {
    number: '03',
    title: 'Advisor Verification',
    description:
      'Senior brokers confirm availability and unlock location details only for verified, serious inquiries.',
  },
  {
    number: '04',
    title: 'Private Viewing',
    description:
      'Confirmed tours are scheduled directly with buyer and owner discretion at the forefront.',
  },
  {
    number: '05',
    title: 'Closing & Handover',
    description:
      'Structured terms, valuation guidance, and coordinated closing through final key transfer.',
  },
];

export function HowItWorksSection() {
  return (
    <section id="process" className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-xl mb-14">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight mb-3">
            How it works
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
            A quiet, five-step workflow connecting automated intake with personal advisory verification.
          </p>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 border-t"
          style={{ borderColor: 'var(--theme-border)' }}
        >
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="pt-8 pb-6 md:pr-8 border-b lg:border-b-0"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <div
                className="font-mono-num text-xs font-semibold mb-4"
                style={{ color: 'var(--theme-primary)' }}
              >
                {step.number}
              </div>
              <h3 className="font-display text-base font-semibold tracking-tight mb-2">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
