import { Building2, RotateCcw } from 'lucide-react';
import type { PublicProperty } from '../../types/brokerage';
import { PropertyCard } from './PropertyCard';

export function PropertyGrid({
  properties,
  loading = false,
  savedIds = [],
  onToggleSave,
  onViewDetails,
  onResetFilters,
}: {
  properties: PublicProperty[];
  loading?: boolean;
  savedIds?: number[];
  onToggleSave?: (id: number) => void;
  onViewDetails: (property: PublicProperty, initialSlide?: number) => void;
  onResetFilters?: () => void;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {[1, 2, 3].map((idx) => (
          <div key={idx} className="space-y-4 animate-pulse">
            <div className="aspect-[4/3] rounded-lg" style={{ backgroundColor: 'var(--theme-surface)' }} />
            <div className="h-5 w-2/3 rounded" style={{ backgroundColor: 'var(--theme-surface)' }} />
            <div className="h-4 w-1/2 rounded" style={{ backgroundColor: 'var(--theme-surface)' }} />
          </div>
        ))}
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div
        className="rounded-lg border py-16 px-6 text-center flex flex-col items-center justify-center"
        style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
      >
        <Building2 className="w-8 h-8 mb-3" style={{ color: 'var(--theme-text-muted)' }} />
        <h3 className="font-editorial text-xl font-medium mb-1">No residences match those filters</h3>
        <p className="text-sm max-w-md mb-5" style={{ color: 'var(--theme-text-muted)' }}>
          Adjust your criteria or clear filters to browse all verified listings.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          isSaved={savedIds.includes(property.id)}
          onToggleSave={onToggleSave}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}
