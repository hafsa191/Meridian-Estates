import { Search } from 'lucide-react';
import type { ListingType, PropertyType } from '../../types/brokerage';

export interface HeroSearchParams {
  listingType: 'All' | ListingType;
  propertyType: 'All' | PropertyType;
  bedrooms: number;
  maxPrice: number;
}

export function SearchBar({
  value,
  onChange,
  onSearch,
}: {
  value: HeroSearchParams;
  onChange: (next: HeroSearchParams) => void;
  onSearch: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
      className="bg-white rounded-lg border shadow-lg p-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr_auto] items-center gap-2"
      style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
    >
      <div
        className="flex items-center p-1 rounded-md"
        style={{ backgroundColor: 'var(--theme-surface)' }}
      >
        {(['All', 'Buy', 'Rent'] as const).map((tab) => {
          const active = value.listingType === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onChange({ ...value, listingType: tab })}
              className="flex-1 sm:flex-initial px-3.5 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: active ? '#FFFFFF' : 'transparent',
                color: active ? 'var(--theme-text)' : 'var(--theme-text-muted)',
              }}
            >
              {tab === 'All' ? 'All' : tab}
            </button>
          );
        })}
      </div>

      <div className="px-3 py-1.5 lg:border-l" style={{ borderColor: 'var(--theme-border)' }}>
        <label htmlFor="hero-property-type" className="block text-[11px] font-medium mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>
          Type
        </label>
        <select
          id="hero-property-type"
          value={value.propertyType}
          onChange={(e) => onChange({ ...value, propertyType: e.target.value as 'All' | PropertyType })}
          className="w-full text-xs font-semibold bg-transparent outline-none cursor-pointer"
        >
          <option value="All">All Types</option>
          <option value="Villa">Villa</option>
          <option value="Penthouse">Penthouse</option>
          <option value="Apartment">Apartment</option>
          <option value="Townhouse">Townhouse</option>
          <option value="Commercial">Commercial</option>
        </select>
      </div>

      <div className="px-3 py-1.5 lg:border-l" style={{ borderColor: 'var(--theme-border)' }}>
        <label htmlFor="hero-bedrooms" className="block text-[11px] font-medium mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>
          Bedrooms
        </label>
        <select
          id="hero-bedrooms"
          value={value.bedrooms}
          onChange={(e) => onChange({ ...value, bedrooms: Number(e.target.value) })}
          className="w-full text-xs font-semibold bg-transparent outline-none cursor-pointer"
        >
          <option value={0}>Any</option>
          <option value={2}>2+ Beds</option>
          <option value={3}>3+ Beds</option>
          <option value={4}>4+ Beds</option>
          <option value={5}>5+ Beds</option>
        </select>
      </div>

      <div className="px-3 py-1.5 lg:border-l" style={{ borderColor: 'var(--theme-border)' }}>
        <label htmlFor="hero-budget" className="block text-[11px] font-medium mb-0.5" style={{ color: 'var(--theme-text-muted)' }}>
          Max Budget
        </label>
        <select
          id="hero-budget"
          value={value.maxPrice}
          onChange={(e) => onChange({ ...value, maxPrice: Number(e.target.value) })}
          className="w-full text-xs font-semibold bg-transparent outline-none cursor-pointer"
        >
          <option value={0}>Any Budget</option>
          <option value={25000}>Up to $25k/mo</option>
          <option value={2500000}>Up to $2.5M</option>
          <option value={4000000}>Up to $4.0M</option>
          <option value={5500000}>Up to $5.5M</option>
        </select>
      </div>

      <button
        type="submit"
        className="btn-primary flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap"
      >
        <Search className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
        <span>Search</span>
      </button>
    </form>
  );
}
