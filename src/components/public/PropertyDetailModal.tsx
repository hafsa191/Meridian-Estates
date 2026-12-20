import React, { useEffect, useState } from 'react';
import {
  Bath,
  BedDouble,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Lock,
  Maximize2,
  ShieldCheck,
  Sofa,
} from 'lucide-react';
import type { PublicProperty } from '../../types/brokerage';
import { formatCurrency, validateLeadSubmission } from '../../utils/brokerageLogic';
import { Modal } from '../common/Modal';

export function PropertyDetailModal({
  property,
  initialSlide = 0,
  onClose,
  onRequestViewing,
}: {
  property: PublicProperty | null;
  initialSlide?: number;
  onClose: () => void;
  onRequestViewing: (payload: {
    leadType: 'Buyer';
    fullName: string;
    phone: string;
    email: string;
    sourceChannel: 'AI Voice Call' | 'WhatsApp' | 'Online Form';
    intent: 'Buy' | 'Rent';
    preferredPropertyType: string;
    preferredArea: string;
    budgetMin: number;
    budgetMax: number;
    minBedrooms: number;
    furnishingPreference: string;
    extractedRequirements: string;
  }) => Promise<boolean>;
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [descOpen, setDescOpen] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [channel, setChannel] = useState<'AI Voice Call' | 'WhatsApp' | 'Online Form'>('Online Form');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (property) {
      const list =
        property.gallery && property.gallery.length > 0
          ? Array.from(new Set([property.imageUrl, ...property.gallery].filter(Boolean)))
          : [property.imageUrl];
      setActiveSlide(initialSlide >= 0 && initialSlide < list.length ? initialSlide : 0);
      setDescOpen(true);
      setDone(false);
      setErrors({});
    }
  }, [property, initialSlide]);

  if (!property) return null;

  const images =
    property.gallery && property.gallery.length > 0
      ? Array.from(new Set([property.imageUrl, ...property.gallery].filter(Boolean)))
      : [property.imageUrl];
  const safeSlide = activeSlide < images.length ? activeSlide : 0;
  const goToSlide = (next: number) => {
    if (images.length <= 1) return;
    setActiveSlide(((next % images.length) + images.length) % images.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      leadType: 'Buyer' as const,
      fullName,
      phone,
      email,
      sourceChannel: channel,
      intent: property.listingType,
      preferredPropertyType: property.propertyType,
      preferredArea: 'Protected Listing — Admin Assigned',
      budgetMin: Math.round(property.price * 0.85),
      budgetMax: Math.round(property.price * 1.1),
      minBedrooms: property.bedrooms,
      furnishingPreference: property.furnishing,
      extractedRequirements:
        notes.trim() || `Private viewing request for "${property.title}" (${property.propertyType}, ${property.sizeSqft.toLocaleString()} sq ft).`,
    };

    const check = validateLeadSubmission(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const ok = await onRequestViewing(payload);
    setSubmitting(false);
    if (ok) {
      setDone(true);
    }
  };

  return (
    <Modal
      open={Boolean(property)}
      onClose={() => {
        setDone(false);
        setErrors({});
        onClose();
      }}
      title={property.title}
      subtitle={`${property.listingType === 'Buy' ? 'For Sale' : 'For Rent'} · ${property.propertyType} · Location Locked`}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-7 space-y-2.5">
            <div
              className="relative aspect-[4/3] rounded-lg overflow-hidden border select-none"
              style={{ borderColor: 'var(--theme-border)', backgroundColor: 'var(--theme-surface)' }}
              onKeyDown={(e) => {
                if (images.length <= 1) return;
                if (e.key === 'ArrowRight') goToSlide(safeSlide + 1);
                if (e.key === 'ArrowLeft') goToSlide(safeSlide - 1);
              }}
              tabIndex={images.length > 1 ? 0 : undefined}
              role="region"
              aria-roledescription="carousel"
              aria-label={`${property.title} image slider`}
            >
              <div
                className="flex w-full h-full transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${safeSlide * 100}%)` }}
              >
                {images.map((src, idx) => (
                  <img
                    key={`main-${src}-${idx}`}
                    src={src}
                    alt={`${property.title} view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full shrink-0 object-cover"
                  />
                ))}
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => goToSlide(safeSlide - 1)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center bg-white/92 hover:bg-white text-neutral-900 shadow-md cursor-pointer transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={2.6} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToSlide(safeSlide + 1)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center bg-white/92 hover:bg-white text-neutral-900 shadow-md cursor-pointer transition-all"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={2.6} aria-hidden="true" />
                  </button>
                  <span className="pointer-events-none absolute bottom-3 right-3 px-2 py-0.5 rounded text-xs font-medium tabular-nums text-white bg-black/55">
                    {safeSlide + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`View photo ${idx + 1} of ${property.title}`}
                    aria-pressed={safeSlide === idx}
                    className="w-20 h-14 rounded overflow-hidden border-2 shrink-0 cursor-pointer transition-all"
                    style={{
                      borderColor: safeSlide === idx ? 'var(--theme-primary)' : 'transparent',
                      opacity: safeSlide === idx ? 1 : 0.65,
                    }}
                  >
                    <img
                      src={src}
                      alt={`${property.title} thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            className="md:col-span-5 flex flex-col justify-between gap-5 rounded-lg border p-5"
            style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
          >
            <div>
              <div className="text-xs font-medium mb-1" style={{ color: 'var(--theme-text-muted)' }}>
                Guide Price
              </div>
              <div className="text-2xl font-bold font-mono-num">
                {formatCurrency(property.price, property.listingType)}
              </div>
            </div>

            {/* Locked Location Box — Admin Only */}
            <div
              className="rounded-md border p-3 flex items-start gap-2.5 bg-white"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              <Lock
                className="w-4 h-4 mt-0.5 shrink-0"
                strokeWidth={2.5}
                style={{ color: 'var(--theme-primary)' }}
                aria-hidden="true"
              />
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--theme-text)' }}>
                  Location Locked · Admin Only
                </div>
                <p className="text-[11px] leading-relaxed mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                  District and exact street address are restricted to verified administrators and shared only after viewing approval.
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs pt-3 border-t tabular-nums" style={{ borderColor: 'var(--theme-border)' }}>
              {property.bedrooms > 0 && (
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-medium" style={{ color: 'var(--theme-text-muted)' }}>
                    <BedDouble className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" /> Bedrooms
                  </span>
                  <span className="font-bold">{property.bedrooms}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-medium" style={{ color: 'var(--theme-text-muted)' }}>
                  <Bath className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" /> Bathrooms
                </span>
                <span className="font-bold">{property.bathrooms}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-medium" style={{ color: 'var(--theme-text-muted)' }}>
                  <Maximize2 className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" /> Size
                </span>
                <span className="font-bold">{property.sizeSqft.toLocaleString()} sq ft</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-medium" style={{ color: 'var(--theme-text-muted)' }}>
                  <Sofa className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" /> Furnishing
                </span>
                <span className="font-bold">{property.furnishing}</span>
              </div>
            </div>

            {property.isVerified && (
              <div className="flex items-center gap-1.5 text-xs font-medium pt-2 border-t" style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-primary)' }}>
                <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                <span>Physically inspected &amp; verified listing</span>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Property Description & Full Details Box (hidden from card front) */}
        <div
          className="rounded-lg border overflow-hidden"
          style={{ borderColor: 'var(--theme-border)', backgroundColor: '#FFFFFF' }}
        >
          <button
            type="button"
            onClick={() => setDescOpen((prev) => !prev)}
            aria-expanded={descOpen}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer"
            style={{ backgroundColor: 'var(--theme-surface)' }}
          >
            <span className="text-sm font-semibold">Property Description &amp; Full Details</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${descOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {descOpen && (
            <div className="p-5 space-y-4 text-xs sm:text-sm leading-relaxed">
              <p style={{ color: 'var(--theme-text)' }}>{property.description}</p>

              <div
                className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 pt-4 border-t text-xs"
                style={{ borderColor: 'var(--theme-border)' }}
              >
                <div>
                  <span className="block" style={{ color: 'var(--theme-text-muted)' }}>Category</span>
                  <span className="font-semibold">{property.propertyType}</span>
                </div>
                <div>
                  <span className="block" style={{ color: 'var(--theme-text-muted)' }}>Listing Purpose</span>
                  <span className="font-semibold">{property.listingType === 'Buy' ? 'For Sale' : 'For Rent'}</span>
                </div>
                <div>
                  <span className="block" style={{ color: 'var(--theme-text-muted)' }}>Status</span>
                  <span className="font-semibold">{property.status}</span>
                </div>
                <div>
                  <span className="block" style={{ color: 'var(--theme-text-muted)' }}>Floor Area</span>
                  <span className="font-semibold tabular-nums">{property.sizeSqft.toLocaleString()} sq ft</span>
                </div>
                <div>
                  <span className="block" style={{ color: 'var(--theme-text-muted)' }}>Rooms</span>
                  <span className="font-semibold">
                    {property.bedrooms > 0 ? `${property.bedrooms} Bedrooms · ` : ''}
                    {property.bathrooms} Bathrooms
                  </span>
                </div>
                <div>
                  <span className="block" style={{ color: 'var(--theme-text-muted)' }}>Location Access</span>
                  <span className="font-semibold inline-flex items-center gap-1" style={{ color: 'var(--theme-primary)' }}>
                    <Lock className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
                    Admin Only
                  </span>
                </div>
              </div>

              {property.amenities.length > 0 && (
                <div className="pt-4 border-t text-xs" style={{ borderColor: 'var(--theme-border)' }}>
                  <span className="font-semibold block mb-1">Included Amenities</span>
                  <span style={{ color: 'var(--theme-text-muted)' }}>
                    {property.amenities.join(' · ')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <div
          className="rounded-lg border p-5"
          style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
        >
          {done ? (
            <div className="py-4 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 mx-auto" style={{ color: 'var(--theme-primary)' }} />
              <div className="text-sm font-bold">Private Viewing Request Logged</div>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Our advisory team has received your inquiry and will coordinate access via {channel}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              <div className="text-sm font-semibold">Request Private Viewing</div>
              <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                Submit your contact details and our advisor will share the location privately once verified.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <input
                    type="text"
                    placeholder="Full Name"
                    aria-label="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-md border bg-white outline-none"
                    style={{ borderColor: 'var(--theme-border)' }}
                  />
                  {errors.fullName && <p className="text-[11px] text-red-600 mt-1">{errors.fullName}</p>}
                </div>
                <div>
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    aria-label="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-md border bg-white outline-none"
                    style={{ borderColor: 'var(--theme-border)' }}
                  />
                  {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>}
                </div>
                <div>
                  <input
                    type="email"
                    placeholder="Email Address"
                    aria-label="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs rounded-md border bg-white outline-none"
                    style={{ borderColor: 'var(--theme-border)' }}
                  />
                  {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
                </div>
                <select
                  aria-label="Preferred contact channel"
                  value={channel}
                  onChange={(e) =>
                    setChannel(e.target.value as 'AI Voice Call' | 'WhatsApp' | 'Online Form')
                  }
                  className="w-full px-3 py-2.5 text-xs rounded-md border bg-white outline-none"
                  style={{ borderColor: 'var(--theme-border)' }}
                >
                  <option value="Online Form">Email Confirmation</option>
                  <option value="AI Voice Call">AI Voice Call</option>
                  <option value="WhatsApp">WhatsApp</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Preferred viewing day or questions (optional)"
                aria-label="Preferred viewing day or questions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2.5 text-xs rounded-md border bg-white outline-none"
                style={{ borderColor: 'var(--theme-border)' }}
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary px-5 py-2.5 text-xs font-semibold rounded-md cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Request Viewing'}
              </button>
            </form>
          )}
        </div>
      </div>
    </Modal>
  );
}
