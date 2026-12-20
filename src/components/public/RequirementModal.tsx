import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { validateLeadSubmission } from '../../utils/brokerageLogic';

export function RequirementModal({
  open,
  initialLeadType = 'Buyer',
  initialChannel = 'AI Voice Call',
  onClose,
  onSubmit,
}: {
  open: boolean;
  initialLeadType?: 'Buyer' | 'Seller';
  initialChannel?: 'AI Voice Call' | 'WhatsApp' | 'Online Form';
  onClose: () => void;
  onSubmit: (payload: {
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
  const [leadType, setLeadType] = useState<'Buyer' | 'Seller'>(initialLeadType);
  const [channel, setChannel] = useState<'AI Voice Call' | 'WhatsApp' | 'Online Form'>(initialChannel);
  const [intent, setIntent] = useState<'Buy' | 'Rent' | 'Sell' | 'Lease Out'>(
    initialLeadType === 'Seller' ? 'Sell' : 'Buy'
  );
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredPropertyType, setPreferredPropertyType] = useState('Villa');
  const [preferredArea, setPreferredArea] = useState('');
  const [budgetMax, setBudgetMax] = useState('3500000');
  const [minBedrooms, setMinBedrooms] = useState('4');
  const [furnishingPreference, setFurnishingPreference] = useState('Furnished');
  const [extractedRequirements, setExtractedRequirements] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setLeadType(initialLeadType);
    setChannel(initialChannel);
    setIntent(initialLeadType === 'Seller' ? 'Sell' : 'Buy');
    setDone(false);
    setErrors({});
  }, [initialLeadType, initialChannel, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const maxNum = Number(budgetMax) || 0;
    const payload = {
      leadType,
      fullName,
      phone,
      email,
      sourceChannel: channel,
      intent,
      preferredPropertyType,
      preferredArea,
      budgetMin: Math.round(maxNum * 0.75),
      budgetMax: maxNum,
      minBedrooms: Number(minBedrooms) || 0,
      furnishingPreference,
      extractedRequirements,
    };

    const check = validateLeadSubmission(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const ok = await onSubmit(payload);
    setSubmitting(false);
    if (ok) setDone(true);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={leadType === 'Buyer' ? 'Submit Property Requirement' : 'Confidential Property Listing Brief'}
      subtitle="Saved directly to Meridian Estates matching & outbound voice queue."
    >
      {done ? (
        <div className="py-8 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 mx-auto" style={{ color: 'var(--theme-primary)' }} />
          <h3 className="text-lg font-bold">Brief Logged Successfully</h3>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--theme-text-muted)' }}>
            {channel === 'AI Voice Call'
              ? 'Aria, our Voice Concierge, has queued your outbound qualification call and computed initial property matches.'
              : 'Our brokerage advisors have received your brief and initiated verified property matching.'}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold rounded-lg cursor-pointer"
            style={{
              backgroundColor: 'var(--theme-primary)',
              color: 'var(--theme-primary-contrast)',
            }}
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex items-center gap-1 p-1 rounded-lg border"
              style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
            >
              {(['Buyer', 'Seller'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setLeadType(t);
                    setIntent(t === 'Seller' ? 'Sell' : 'Buy');
                  }}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer"
                  style={{
                    backgroundColor: leadType === t ? 'var(--theme-primary)' : 'transparent',
                    color: leadType === t ? 'var(--theme-primary-contrast)' : 'var(--theme-text-muted)',
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            <div
              className="flex items-center gap-1 p-1 rounded-lg border"
              style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
            >
              {(['AI Voice Call', 'WhatsApp', 'Online Form'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setChannel(c)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer"
                  style={{
                    backgroundColor: channel === c ? 'var(--theme-card)' : 'transparent',
                    color: channel === c ? 'var(--theme-text)' : 'var(--theme-text-muted)',
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="req-name" className="block text-xs font-medium mb-1">Full Name</label>
              <input
                id="req-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 text-xs rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
              {errors.fullName && <p className="text-[11px] text-red-600 mt-1">{errors.fullName}</p>}
            </div>
            <div>
              <label htmlFor="req-phone" className="block text-xs font-medium mb-1">Phone Number</label>
              <input
                id="req-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (415) 555-0190"
                className="w-full px-3 py-2 text-xs rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
              {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="req-email" className="block text-xs font-medium mb-1">Email</label>
              <input
                id="req-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@example.com"
                className="w-full px-3 py-2 text-xs rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
              {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="req-area" className="block text-xs font-medium mb-1">Preferred District / Area</label>
              <input
                id="req-area"
                type="text"
                value={preferredArea}
                onChange={(e) => setPreferredArea(e.target.value)}
                placeholder="Marina District, Midtown Crest..."
                className="w-full px-3 py-2 text-xs rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
              {errors.preferredArea && <p className="text-[11px] text-red-600 mt-1">{errors.preferredArea}</p>}
            </div>
            <div>
              <label htmlFor="req-intent" className="block text-xs font-medium mb-1">Goal</label>
              <select
                id="req-intent"
                value={intent}
                onChange={(e) => setIntent(e.target.value as 'Buy' | 'Rent' | 'Sell' | 'Lease Out')}
                className="w-full px-3 py-2 text-xs rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              >
                {leadType === 'Buyer' ? (
                  <>
                    <option value="Buy">Buy Property</option>
                    <option value="Rent">Rent / Lease Property</option>
                  </>
                ) : (
                  <>
                    <option value="Sell">Sell Property</option>
                    <option value="Lease Out">Lease Out Property</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label htmlFor="req-type" className="block text-xs font-medium mb-1">Property Type</label>
              <select
                id="req-type"
                value={preferredPropertyType}
                onChange={(e) => setPreferredPropertyType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              >
                <option value="Villa">Villa</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Apartment">Apartment</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label htmlFor="req-budget" className="block text-xs font-medium mb-1">Target Budget / Valuation ($)</label>
              <input
                id="req-budget"
                type="number"
                value={budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border outline-none font-mono-num"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="req-beds" className="block text-xs font-medium mb-1">Bedrooms</label>
                <input
                  id="req-beds"
                  type="number"
                  min={0}
                  value={minBedrooms}
                  onChange={(e) => setMinBedrooms(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                />
              </div>
              <div>
                <label htmlFor="req-furn" className="block text-xs font-medium mb-1">Furnishing</label>
                <select
                  id="req-furn"
                  value={furnishingPreference}
                  onChange={(e) => setFurnishingPreference(e.target.value)}
                  className="w-full px-2 py-2 text-xs rounded-lg border outline-none"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                >
                  <option value="Any">Any</option>
                  <option value="Furnished">Furnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="req-summary" className="block text-xs font-medium mb-1">Requirement Summary</label>
            <textarea
              id="req-summary"
              rows={3}
              value={extractedRequirements}
              onChange={(e) => setExtractedRequirements(e.target.value)}
              placeholder="Describe preferred architecture, amenities, move-in timeline, or confidential listing instructions..."
              className="w-full px-3 py-2 text-xs rounded-lg border outline-none"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
            {errors.extractedRequirements && (
              <p className="text-[11px] text-red-600 mt-1">{errors.extractedRequirements}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--theme-primary)',
              color: 'var(--theme-primary-contrast)',
            }}
          >
            {submitting ? 'Submitting...' : `Submit via ${channel}`}
          </button>
        </form>
      )}
    </Modal>
  );
}
