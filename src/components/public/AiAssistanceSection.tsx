import { useState } from 'react';
import { ArrowRight, ClipboardList, MessageSquare, PhoneCall } from 'lucide-react';

const CHANNEL_DEMOS = {
  'AI Voice Call': {
    title: 'Voice Qualification',
    subtitle: 'Sample 2-minute intake flow',
    lines: [
      {
        speaker: 'Advisor Voice',
        text: 'Good morning. Are you looking to purchase or lease within the next 90 days?',
      },
      {
        speaker: 'Client',
        text: 'Looking to purchase a 4-bedroom residence around $3.5M with private security.',
      },
      {
        speaker: 'Advisor Voice',
        text: 'Logged. We have three verified matches ready for advisor review. Would Thursday work for a private viewing?',
      },
    ],
  },
  WhatsApp: {
    title: 'WhatsApp Concierge',
    subtitle: 'Sample message thread',
    lines: [
      {
        speaker: 'Client',
        text: 'Seeking a furnished penthouse above 3,500 sq ft with private terrace.',
      },
      {
        speaker: 'Meridian Concierge',
        text: 'We have two verified options matching your criteria. An advisor will share full descriptions and coordinate viewing times.',
      },
      {
        speaker: 'Client',
        text: 'Friday afternoon works best for me.',
      },
    ],
  },
  'Online Form': {
    title: 'Digital Requirement Brief',
    subtitle: 'Sample structured evaluation',
    lines: [
      {
        speaker: 'Criteria Submitted',
        text: 'Lease · Townhouse · 4 Bedrooms · Furnished · Up to $16,000/mo',
      },
      {
        speaker: 'Matching Review',
        text: 'Verified portfolio scored — strong match identified and queued for broker verification.',
      },
      {
        speaker: 'Admin Approval',
        text: 'Exact location unlocked privately upon viewing confirmation.',
      },
    ],
  },
};

export function AiAssistanceSection({
  onSelectChannel,
}: {
  onSelectChannel: (channel: 'AI Voice Call' | 'WhatsApp' | 'Online Form') => void;
}) {
  const [activeChannel, setActiveChannel] = useState<'AI Voice Call' | 'WhatsApp' | 'Online Form'>(
    'AI Voice Call'
  );
  const activeDemo = CHANNEL_DEMOS[activeChannel];

  return (
    <section
      className="py-20 lg:py-28 border-t"
      style={{
        backgroundColor: 'var(--theme-ink)',
        color: 'var(--theme-ink-text)',
        borderColor: 'var(--theme-ink-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6 space-y-8">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-white mb-4">
                Intelligent assistance, on your channel.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--theme-ink-muted)' }}>
                Share your requirements through the channel that suits your schedule. Our team verifies every match while keeping property locations and seller records strictly confidential.
              </p>
            </div>

            <div className="border-t" style={{ borderColor: 'var(--theme-ink-border)' }}>
              {[
                {
                  id: 'AI Voice Call' as const,
                  icon: PhoneCall,
                  title: 'AI Voice Call',
                  desc: 'Guided phone consultation to capture requirements and viewing preferences.',
                },
                {
                  id: 'WhatsApp' as const,
                  icon: MessageSquare,
                  title: 'WhatsApp Concierge',
                  desc: 'Direct conversational intake with timely viewing coordination.',
                },
                {
                  id: 'Online Form' as const,
                  icon: ClipboardList,
                  title: 'Online Brief',
                  desc: 'Structured digital requirement form sent straight to our advisory desk.',
                },
              ].map((ch) => {
                const Icon = ch.icon;
                const selected = activeChannel === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChannel(ch.id)}
                    className="w-full text-left py-5 border-b flex items-start gap-4 cursor-pointer transition-opacity"
                    style={{
                      borderColor: 'var(--theme-ink-border)',
                      opacity: selected ? 1 : 0.62,
                    }}
                  >
                    <Icon
                      className="w-5 h-5 mt-0.5 shrink-0"
                      strokeWidth={2}
                      style={{ color: selected ? 'var(--theme-accent-bright)' : 'var(--theme-ink-muted)' }}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-sm font-semibold text-white">{ch.title}</div>
                      <div className="text-xs sm:text-sm mt-1 leading-relaxed" style={{ color: 'var(--theme-ink-muted)' }}>
                        {ch.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSelectChannel(activeChannel)}
              className="btn-primary inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-md cursor-pointer"
            >
              <span>Continue via {activeChannel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-6">
            <div
              className="rounded-lg border p-6 sm:p-8 space-y-6"
              style={{
                backgroundColor: 'var(--theme-ink-soft)',
                borderColor: 'var(--theme-ink-border)',
              }}
            >
              <div className="pb-4 border-b" style={{ borderColor: 'var(--theme-ink-border)' }}>
                <div className="text-sm font-semibold text-white">{activeDemo.title}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--theme-ink-muted)' }}>
                  {activeDemo.subtitle}
                </div>
              </div>

              <div className="space-y-5">
                {activeDemo.lines.map((line, i) => (
                  <div key={i} className="space-y-1">
                    <div className="text-[11px] font-medium" style={{ color: 'var(--theme-accent-bright)' }}>
                      {line.speaker}
                    </div>
                    <p className="text-sm leading-relaxed text-white/90">{line.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
