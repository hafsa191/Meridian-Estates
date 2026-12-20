import { useState } from 'react';
import { ChevronDown, Heart, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { FurnishingType, ListingType, PropertyFilterState, PropertyType } from '../../types/brokerage';

const AMENITY_OPTIONS = [
  'Infinity Pool',
  'Smart Home',
  'Concierge',
  'Private Garden',
  'Gym',
  '24/7 Security',
  'Waterfront Deck',
  'Covered Parking',
];

export function FilterPanel({
  filters,
  totalResults,
  savedCount = 0,
  savedOnly = false,
  onToggleSavedOnly,
  onChange,
  onReset,
}: {
  filters: PropertyFilterState;
  totalResults: number;
  savedCount?: number;
  savedOnly?: boolean;
  onToggleSavedOnly?: () => void;
  onChange: (next: PropertyFilterState) => void;
  onReset: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const toggleAmenity = (amenity: string) => {
    const exists = filters.amenities.includes(amenity);
    onChange({
      ...filters,
      amenities: exists
        ? filters.amenities.filter((a) => a !== amenity)
        : [...filters.amenities, amenity],
    });
  };

  const activeAdvancedCount =
    (filters.minSize > 0 ? 1 : 0) +
    (filters.bedrooms > 0 ? 1 : 0) +
    (filters.bathrooms > 0 ? 1 : 0) +
    (filters.furnishing !== 'All' ? 1 : 0) +
    filters.amenities.length;

  const hasAnyFilter =
    Boolean(filters.search) ||
    filters.listingType !== 'All' ||
    filters.propertyType !== 'All' ||
    filters.maxPrice > 0 ||
    activeAdvancedCount > 0 ||
    savedOnly;

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
        style={{ borderColor: 'var(--theme-border)' }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--theme-text-muted)' }}
              aria-hidden="true"
            />
            <input
              id="filter-keyword"
              type="text"
              aria-label="Search residences"
              placeholder="Search title or feature..."
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              className="w-52 sm:w-60 pl-9 pr-3 py-2 text-xs rounded-md border outline-none bg-white"
              style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
            />
          </div>

          <div
            className="flex items-center p-1 rounded-md border"
            style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
          >
            {(['All', 'Buy', 'Rent'] as const).map((tab) => {
              const active = filters.listingType === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onChange({ ...filters, listingType: tab as 'All' | ListingType })}
                  className="px-3 py-1 text-xs font-medium rounded cursor-pointer transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active ? '#FFFFFF' : 'transparent',
                    color: active ? 'var(--theme-text)' : 'var(--theme-text-muted)',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <select
            id="filter-property-type"
            aria-label="Property type"
            value={filters.propertyType}
            onChange={(e) => onChange({ ...filters, propertyType: e.target.value as 'All' | PropertyType })}
            className="px-3 py-2 text-xs font-medium rounded-md border outline-none bg-white cursor-pointer"
            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
          >
            <option value="All">All Types</option>
            <option value="Villa">Villa</option>
            <option value="Penthouse">Penthouse</option>
            <option value="Apartment">Apartment</option>
            <option value="Townhouse">Townhouse</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono-num mr-1" style={{ color: 'var(--theme-text-muted)' }}>
            {totalResults} {totalResults === 1 ? 'listing' : 'listings'}
          </span>

          {onToggleSavedOnly && (
            <button
              type="button"
              onClick={onToggleSavedOnly}
              aria-pressed={savedOnly}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border cursor-pointer transition-colors whitespace-nowrap"
              style={{
                backgroundColor: savedOnly ? 'var(--theme-primary)' : '#FFFFFF',
                color: savedOnly ? '#FFFFFF' : 'var(--theme-text)',
                borderColor: savedOnly ? 'var(--theme-primary)' : 'var(--theme-border)',
              }}
            >
              <Heart className="w-3.5 h-3.5" strokeWidth={2.2} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>Saved ({savedCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border bg-white cursor-pointer transition-colors whitespace-nowrap"
            style={{
              borderColor: expanded || activeAdvancedCount > 0 ? 'var(--theme-primary)' : 'var(--theme-border)',
              color: expanded || activeAdvancedCount > 0 ? 'var(--theme-primary)' : 'var(--theme-text)',
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            <span>
              More Filters{activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {hasAnyFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium cursor-pointer hover:opacity-70 whitespace-nowrap"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div
          className="rounded-lg border p-5 space-y-5"
          style={{
            backgroundColor: 'var(--theme-surface)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="filter-min-size" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                Minimum Size (sq ft)
              </label>
              <select
                id="filter-min-size"
                value={filters.minSize}
                onChange={(e) => onChange({ ...filters, minSize: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs rounded-md border bg-white outline-none cursor-pointer"
                style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
              >
                <option value={0}>Any Size</option>
                <option value={2000}>2,000+ sq ft</option>
                <option value={3500}>3,500+ sq ft</option>
                <option value={5000}>5,000+ sq ft</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-bedrooms" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                Bedrooms
              </label>
              <select
                id="filter-bedrooms"
                value={filters.bedrooms}
                onChange={(e) => onChange({ ...filters, bedrooms: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs rounded-md border bg-white outline-none cursor-pointer"
                style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
              >
                <option value={0}>Any Bedrooms</option>
                <option value={2}>2+ Bedrooms</option>
                <option value={3}>3+ Bedrooms</option>
                <option value={4}>4+ Bedrooms</option>
                <option value={5}>5+ Bedrooms</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-bathrooms" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                Bathrooms
              </label>
              <select
                id="filter-bathrooms"
                value={filters.bathrooms}
                onChange={(e) => onChange({ ...filters, bathrooms: Number(e.target.value) })}
                className="w-full px-3 py-2 text-xs rounded-md border bg-white outline-none cursor-pointer"
                style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
              >
                <option value={0}>Any Bathrooms</option>
                <option value={2}>2+ Bathrooms</option>
                <option value={3}>3+ Bathrooms</option>
                <option value={4}>4+ Bathrooms</option>
                <option value={5}>5+ Bathrooms</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-furnishing" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                Furnishing
              </label>
              <select
                id="filter-furnishing"
                value={filters.furnishing}
                onChange={(e) => onChange({ ...filters, furnishing: e.target.value as 'All' | FurnishingType })}
                className="w-full px-3 py-2 text-xs rounded-md border bg-white outline-none cursor-pointer"
                style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
              >
                <option value="All">All Furnishing</option>
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t" style={{ borderColor: 'var(--theme-border)' }}>
            <div className="text-xs font-medium mb-2.5" style={{ color: 'var(--theme-text-muted)' }}>
              Amenities
            </div>
            <div className="flex flex-wrap gap-2">
              {AMENITY_OPTIONS.map((amenity) => {
                const active = filters.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    aria-pressed={active}
                    className="px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? 'var(--theme-primary)' : '#FFFFFF',
                      color: active ? '#FFFFFF' : 'var(--theme-text)',
                      borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)',
                    }}
                  >
                    {amenity}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
