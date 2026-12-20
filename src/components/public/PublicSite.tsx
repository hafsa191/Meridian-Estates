import { useEffect, useMemo, useState } from 'react';
import type {
  PropertyFilterState,
  PublicProperty,
  ReviewRecord,
  SiteSettings,
  ThemeId,
  TrustStats,
} from '../../types/brokerage';
import { filterPublicProperties } from '../../utils/brokerageLogic';
import { Navbar } from './Navbar';
import { HeroSection } from './HeroSection';
import { FilterPanel } from '../common/FilterPanel';
import { PropertyGrid } from '../common/PropertyGrid';
import type { HeroSearchParams } from '../common/SearchBar';
import { HowItWorksSection } from './HowItWorksSection';
import { AiAssistanceSection } from './AiAssistanceSection';
import { ServicesSection } from './ServicesSection';
import { TrustStatsSection } from './TrustStatsSection';
import { ReviewsSection } from './ReviewsSection';
import { ContactSection } from './ContactSection';
import { Footer } from './Footer';
import { PropertyDetailModal } from './PropertyDetailModal';
import { RequirementModal } from './RequirementModal';
import { VoiceConsultationModal } from './VoiceConsultationModal';

const INITIAL_FILTERS: PropertyFilterState = {
  search: '',
  listingType: 'All',
  propertyType: 'All',
  area: '',
  minPrice: 0,
  maxPrice: 0,
  minSize: 0,
  bedrooms: 0,
  bathrooms: 0,
  furnishing: 'All',
  amenities: [],
};

const SAVED_STORAGE_KEY = 'meridian-saved-ids';

export function PublicSite({
  properties,
  reviews,
  settings,
  stats,
  loading,
  onOpenAdmin,
  onThemeChange,
  onSubmitInquiry,
}: {
  properties: PublicProperty[];
  reviews: ReviewRecord[];
  settings: SiteSettings;
  stats: TrustStats;
  loading: boolean;
  onOpenAdmin: () => void;
  onThemeChange: (themeId: ThemeId) => void;
  onSubmitInquiry: (payload: {
    leadType: 'Buyer' | 'Seller';
    fullName: string;
    phone: string;
    email: string;
    sourceChannel: 'AI Voice Call' | 'WhatsApp' | 'Online Form';
    intent: 'Buy' | 'Rent' | 'Sell' | 'Lease Out';
    preferredPropertyType: string;
    preferredArea: string;
    budgetMin: number;
    budgetMax: number;
    minBedrooms: number;
    furnishingPreference: string;
    extractedRequirements: string;
  }) => Promise<boolean>;
}) {
  const [filters, setFilters] = useState<PropertyFilterState>(INITIAL_FILTERS);
  const [heroSearch, setHeroSearch] = useState<HeroSearchParams>({
    listingType: 'All',
    propertyType: 'All',
    bedrooms: 0,
    maxPrice: 0,
  });
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'number') : [];
    } catch {
      return [];
    }
  });
  const [selectedProperty, setSelectedProperty] = useState<{
    property: PublicProperty;
    initialSlide: number;
  } | null>(null);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [reqModalState, setReqModalState] = useState<{
    open: boolean;
    leadType: 'Buyer' | 'Seller';
    channel: 'AI Voice Call' | 'WhatsApp' | 'Online Form';
  }>({
    open: false,
    leadType: 'Buyer',
    channel: 'AI Voice Call',
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedIds]);

  const toggleSaveProperty = (id: number) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredProperties = useMemo(() => {
    const base = filterPublicProperties(properties, filters);
    if (!savedOnly) return base;
    return base.filter((p) => savedIds.includes(p.id));
  }, [properties, filters, savedOnly, savedIds]);

  const handleHeroSearchSubmit = () => {
    setSavedOnly(false);
    setFilters((prev) => ({
      ...prev,
      listingType: heroSearch.listingType,
      propertyType: heroSearch.propertyType,
      bedrooms: heroSearch.bedrooms,
      maxPrice: heroSearch.maxPrice,
    }));
    const el = document.getElementById('properties');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSavedOnly(false);
    setFilters(INITIAL_FILTERS);
    setHeroSearch({ listingType: 'All', propertyType: 'All', bedrooms: 0, maxPrice: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white" style={{ color: 'var(--theme-text)' }}>
      <Navbar
        companyName={settings.companyName}
        onOpenAdmin={onOpenAdmin}
        onThemeChange={onThemeChange}
      />

      <main className="flex-1">
        <HeroSection
          searchParams={heroSearch}
          onSearchChange={setHeroSearch}
          onSearchSubmit={handleHeroSearchSubmit}
          onOpenRequirementModal={(leadType, channel = 'AI Voice Call') =>
            setReqModalState({ open: true, leadType, channel })
          }
          onOpenVoiceConsultation={() => setVoiceModalOpen(true)}
        />

        {/* Properties immediately follow hero so homes take center stage */}
        <section id="properties" className="py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight">
                  Featured Residences
                </h2>
              </div>
              <p className="text-sm max-w-md" style={{ color: 'var(--theme-text-muted)' }}>
                Select any property to view its full description and amenities. Locations remain locked for admin access.
              </p>
            </div>

            <FilterPanel
              filters={filters}
              totalResults={filteredProperties.length}
              savedCount={savedIds.length}
              savedOnly={savedOnly}
              onToggleSavedOnly={() => setSavedOnly((prev) => !prev)}
              onChange={setFilters}
              onReset={handleResetFilters}
            />

            <PropertyGrid
              properties={filteredProperties}
              loading={loading}
              savedIds={savedIds}
              onToggleSave={toggleSaveProperty}
              onViewDetails={(prop, initialSlide = 0) =>
                setSelectedProperty({ property: prop, initialSlide })
              }
              onResetFilters={handleResetFilters}
            />
          </div>
        </section>

        <TrustStatsSection stats={stats} />

        <HowItWorksSection />

        <AiAssistanceSection
          onSelectChannel={(channel) => {
            if (channel === 'AI Voice Call') {
              setVoiceModalOpen(true);
            } else {
              setReqModalState({ open: true, leadType: 'Buyer', channel });
            }
          }}
        />

        <ServicesSection />

        <ReviewsSection reviews={reviews} />

        <ContactSection settings={settings} onSubmitInquiry={onSubmitInquiry} />
      </main>

      <Footer settings={settings} />

      <PropertyDetailModal
        property={selectedProperty?.property ?? null}
        initialSlide={selectedProperty?.initialSlide ?? 0}
        onClose={() => setSelectedProperty(null)}
        onRequestViewing={onSubmitInquiry}
      />

      <RequirementModal
        open={reqModalState.open}
        initialLeadType={reqModalState.leadType}
        initialChannel={reqModalState.channel}
        onClose={() => setReqModalState((prev) => ({ ...prev, open: false }))}
        onSubmit={onSubmitInquiry}
      />

      <VoiceConsultationModal
        open={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        onSwitchToWrittenForm={(intent) =>
          setReqModalState({
            open: true,
            leadType: intent === 'Seller' ? 'Seller' : 'Buyer',
            channel: 'Online Form',
          })
        }
      />
    </div>
  );
}
