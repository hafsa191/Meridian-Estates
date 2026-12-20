import { useRef } from 'react';
import { ArrowRight, PhoneCall } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SearchBar, type HeroSearchParams } from '../common/SearchBar';

export function HeroSection({
  searchParams,
  onSearchChange,
  onSearchSubmit,
  onOpenRequirementModal,
  onOpenVoiceConsultation,
}: {
  searchParams: HeroSearchParams;
  onSearchChange: (next: HeroSearchParams) => void;
  onSearchSubmit: () => void;
  onOpenRequirementModal: (
    leadType: 'Buyer' | 'Seller',
    channel?: 'AI Voice Call' | 'WhatsApp' | 'Online Form'
  ) => void;
  onOpenVoiceConsultation: () => void;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-[600px] lg:min-h-[680px] flex flex-col justify-end overflow-hidden pt-28 pb-10 sm:pb-14"
      style={{ backgroundColor: 'var(--theme-ink)' }}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 will-change-transform"
        style={{ y: imageY }}
      >
        <img
          src="/src/assets/images/hero_luxury_estate_1796565925296.jpg"
          alt="Contemporary limestone and glass luxury residence at dusk"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,14,13,0.48) 0%, rgba(14,14,13,0.48) 42%, rgba(14,14,13,0.78) 78%, rgba(14,14,13,0.92) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(14,14,13,0.42) 0%, rgba(14,14,13,0.14) 60%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-10"
        >
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[60px] font-medium text-white leading-[1.06] mb-4">
            Private residences, curated with discretion.
          </h1>
          <p className="text-sm sm:text-base text-white/82 max-w-xl leading-relaxed mb-7">
            Verified homes matched quietly to your brief. Exact locations stay locked exclusively for our advisory team.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenVoiceConsultation}
              className="btn-primary inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold rounded-md cursor-pointer whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
              <span>AI Voice Consultation</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenRequirementModal('Seller', 'Online Form')}
              className="inline-flex items-center gap-2 px-2 py-2 text-xs sm:text-sm font-medium text-white/90 hover:text-white border-b border-white/40 hover:border-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>List Your Property</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          <SearchBar
            value={searchParams}
            onChange={onSearchChange}
            onSearch={onSearchSubmit}
          />
        </motion.div>
      </div>
    </section>
  );
}
