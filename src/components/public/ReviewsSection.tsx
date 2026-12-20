import { Star } from 'lucide-react';
import type { ReviewRecord } from '../../types/brokerage';

export function ReviewsSection({ reviews }: { reviews: ReviewRecord[] }) {
  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-xl mb-14">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight mb-3">
            Client Perspectives
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
            Feedback from buyers and property owners on verification, privacy, and advisory execution.
          </p>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-12 border-t pt-12"
          style={{ borderColor: 'var(--theme-border)' }}
        >
          {reviews.map((rev) => (
            <article key={rev.id} className="flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center gap-1 mb-4" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-3.5 h-3.5"
                      fill={i < rev.rating ? 'var(--theme-primary)' : 'transparent'}
                      style={{ color: 'var(--theme-primary)' }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="font-editorial text-xl sm:text-2xl font-normal leading-snug">
                  “{rev.comment}”
                </p>
              </div>

              <div className="text-xs flex items-center gap-2" style={{ color: 'var(--theme-text-muted)' }}>
                <span className="font-semibold text-sm" style={{ color: 'var(--theme-text)' }}>
                  {rev.clientName}
                </span>
                <span aria-hidden="true">·</span>
                <span>{rev.clientRole}</span>
                {rev.location && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{rev.location}</span>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
