import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import {
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Lock,
  Maximize2,
  Sofa,
} from 'lucide-react';
import type { PublicProperty } from '../../types/brokerage';
import { formatCurrency } from '../../utils/brokerageLogic';

export function PropertyCard({
  property,
  isSaved = false,
  onToggleSave,
  onViewDetails,
}: {
  property: PublicProperty;
  isSaved?: boolean;
  onToggleSave?: (id: number) => void;
  onViewDetails: (property: PublicProperty, initialSlide?: number) => void;
}) {
  const images = Array.from(
    new Set([property.imageUrl, ...(property.gallery || [])].filter(Boolean))
  );
  const hasMultiple = images.length > 1;
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const safeIndex = activeIndex < images.length ? activeIndex : 0;

  const goToSlide = (next: number) => {
    const total = images.length;
    if (total <= 1) return;
    setActiveIndex(((next % total) + total) % total);
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      goToSlide(delta < 0 ? safeIndex + 1 : safeIndex - 1);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(safeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(safeIndex - 1);
    }
  };

  return (
    <article className="group flex flex-col bg-white">
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-lg mb-4 select-none focus-within:ring-2 focus-within:ring-black/20"
        style={{ backgroundColor: 'var(--theme-surface)' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onKeyDown={handleKeyDown}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${property.title} photo gallery`}
      >
        <div
          className="flex w-full h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {images.map((src, idx) => (
            <button
              key={`${property.id}-${src}-${idx}`}
              type="button"
              onClick={() => onViewDetails(property, safeIndex)}
              aria-label={`View full details for ${property.title} (photo ${idx + 1} of ${images.length})`}
              className="block w-full h-full shrink-0 cursor-pointer text-left"
              tabIndex={idx === safeIndex ? 0 : -1}
            >
              {!failedImages[idx] ? (
                <img
                  src={src}
                  alt={`${property.title} — photo ${idx + 1}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [idx]: true }))
                  }
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                  <Building2
                    className="w-8 h-8 mb-2"
                    style={{ color: 'var(--theme-text-muted)' }}
                  />
                  <span
                    className="text-xs font-medium"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    {property.title}
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Subtle bottom scrim so dots & counter stay crisp on bright rooms */}
        {hasMultiple && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
        )}

        <span
          className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded text-[11px] font-semibold tracking-wide bg-white/95 shadow-sm"
          style={{ color: 'var(--theme-text)' }}
        >
          {property.listingType === 'Buy' ? 'Sale' : 'Rent'}
        </span>

        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(property.id);
            }}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${property.title} from saved` : `Save ${property.title}`}
            className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-white/92 hover:bg-white shadow-sm transition-colors cursor-pointer"
            style={{ color: isSaved ? 'var(--theme-primary)' : 'var(--theme-text)' }}
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={2.2}
              fill={isSaved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(safeIndex - 1);
              }}
              aria-label={`Previous photo of ${property.title}`}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center bg-white/90 hover:bg-white text-neutral-900 shadow-md opacity-90 sm:opacity-80 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.6} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToSlide(safeIndex + 1);
              }}
              aria-label={`Next photo of ${property.title}`}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center bg-white/90 hover:bg-white text-neutral-900 shadow-md opacity-90 sm:opacity-80 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2.6} aria-hidden="true" />
            </button>

            <div
              className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5"
              role="tablist"
              aria-label={`${property.title} slides`}
            >
              {images.map((_, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show photo ${idx + 1} of ${images.length}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      goToSlide(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? 'w-5 bg-white shadow-sm'
                        : 'w-1.5 bg-white/60 hover:bg-white/90'
                    }`}
                  />
                );
              })}
            </div>

            <span
              aria-live="polite"
              className="pointer-events-none absolute bottom-2.5 right-3 px-1.5 py-0.5 rounded text-[11px] font-medium tabular-nums text-white bg-black/45"
            >
              {safeIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      <div className="flex items-baseline justify-between gap-3 mb-1">
        <button
          type="button"
          onClick={() => onViewDetails(property, safeIndex)}
          className="text-left min-w-0 cursor-pointer"
        >
          <h3 className="font-editorial text-lg font-medium tracking-tight truncate group-hover:opacity-75 transition-opacity">
            {property.title}
          </h3>
        </button>
        <div className="font-mono-num text-base font-semibold tracking-tight shrink-0">
          {formatCurrency(property.price, property.listingType)}
        </div>
      </div>

      <div
        className="flex items-center justify-between gap-3 pt-3 mt-2 border-t"
        style={{ borderColor: 'var(--theme-border)' }}
      >
        {/* Bold icon-only property specs — no text labels or description clutter on front card */}
        <div
          className="flex items-center gap-4 text-xs font-bold tabular-nums"
          style={{ color: 'var(--theme-text)' }}
        >
          <span
            className="inline-flex items-center gap-1.5"
            title={property.bedrooms > 0 ? `${property.bedrooms} Bedrooms` : 'Commercial Suite'}
            aria-label={property.bedrooms > 0 ? `${property.bedrooms} bedrooms` : 'Commercial suite'}
          >
            <BedDouble className="w-[18px] h-[18px]" strokeWidth={2.5} aria-hidden="true" />
            <span>{property.bedrooms > 0 ? property.bedrooms : '—'}</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5"
            title={`${property.bathrooms} Bathrooms`}
            aria-label={`${property.bathrooms} bathrooms`}
          >
            <Bath className="w-[18px] h-[18px]" strokeWidth={2.5} aria-hidden="true" />
            <span>{property.bathrooms}</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5"
            title={`${property.sizeSqft.toLocaleString()} sq ft`}
            aria-label={`${property.sizeSqft.toLocaleString()} square feet`}
          >
            <Maximize2 className="w-[16px] h-[16px]" strokeWidth={2.5} aria-hidden="true" />
            <span>{property.sizeSqft.toLocaleString()}</span>
          </span>

          <span
            className="inline-flex items-center"
            title={`Furnishing: ${property.furnishing}`}
            aria-label={`Furnishing: ${property.furnishing}`}
          >
            <Sofa className="w-[18px] h-[18px]" strokeWidth={2.5} aria-hidden="true" />
          </span>

          <span
            className="inline-flex items-center"
            style={{ color: 'var(--theme-primary)' }}
            title="Location locked — accessible to Admin only"
            aria-label="Location locked, accessible to Admin only"
          >
            <Lock className="w-[16px] h-[16px]" strokeWidth={2.6} aria-hidden="true" />
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(property, safeIndex)}
          aria-label={`Open full description for ${property.title}`}
          className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 cursor-pointer hover:opacity-70 transition-opacity"
          style={{ color: 'var(--theme-primary)' }}
        >
          <span>Details</span>
          <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
