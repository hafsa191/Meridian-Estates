import { useEffect, useRef, useState } from 'react';
import type { TrustStats } from '../../types/brokerage';

function AnimatedCounter({ target }: { target: number }) {
  const [display, setDisplay] = useState(target);
  const startedRef = useRef(false);
  const elRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setDisplay(target);
  }, [target]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const runAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const startVal = Math.round(target * 0.78);
      const start = performance.now();
      const duration = 650;

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(startVal + eased * (target - startVal)));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={elRef} className="font-mono-num tabular-nums">
      {display.toLocaleString()}+
    </span>
  );
}

export function TrustStatsSection({ stats }: { stats: TrustStats }) {
  const items = [
    { label: 'Properties Listed', value: stats.propertiesListed },
    { label: 'Properties Sold', value: stats.propertiesSold },
    { label: 'Properties Rented', value: stats.propertiesRented },
    { label: 'Clients Served', value: stats.clientsServed },
    { label: 'Verified Matches', value: stats.successfulMatches },
  ];

  return (
    <section
      className="py-16 lg:py-20 border-y"
      style={{
        backgroundColor: 'var(--theme-surface)',
        borderColor: 'var(--theme-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-10 gap-x-8">
          {items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div
                className="text-3xl sm:text-4xl font-semibold tracking-tight"
                style={{ color: 'var(--theme-text)' }}
              >
                <AnimatedCounter target={item.value} />
              </div>
              <div className="text-xs sm:text-sm" style={{ color: 'var(--theme-text-muted)' }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
