import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import type { SiteSettings } from '../../types/brokerage';
import { validateLeadSubmission } from '../../utils/brokerageLogic';

export function ContactSection({
  settings,
  onSubmitInquiry,
}: {
  settings: SiteSettings;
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
  const [leadType, setLeadType] = useState<'Buyer' | 'Seller'>('Buyer');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredArea, setPreferredArea] = useState('');
  const [propertyType, setPropertyType] = useState('Villa');
  const [channel, setChannel] = useState<'Online Form' | 'AI Voice Call' | 'WhatsApp'>('Online Form');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      leadType,
      fullName,
      phone,
      email,
      sourceChannel: channel,
      intent: (leadType === 'Seller' ? 'Sell' : 'Buy') as 'Buy' | 'Sell',
      preferredPropertyType: propertyType,
      preferredArea,
      budgetMin: 0,
      budgetMax: 0,
      minBedrooms: 0,
      furnishingPreference: 'Any',
      extractedRequirements: message,
    };

    const check = validateLeadSubmission(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const ok = await onSubmitInquiry(payload);
    setSubmitting(false);
    if (ok) {
      setSubmitted(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setPreferredArea('');
      setMessage('');
    }
  };

  return (
    <section
      id="contact"
      className="py-20 lg:py-28 border-t"
      style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight mb-3">
                Advisory Desk
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                Reach out to discuss acquisitions, private listings, or viewing coordination. All owner identities and property locations remain confidential.
              </p>
            </div>

            <div className="space-y-4 pt-6 border-t" style={{ borderColor: 'var(--theme-border)' }}>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>Phone</div>
                  <div className="text-sm font-mono-num">{settings.supportPhone}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageSquare className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>WhatsApp</div>
                  <div className="text-sm font-mono-num">{settings.whatsappNumber}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>Email</div>
                  <div className="text-sm">{settings.supportEmail}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>Office</div>
                  <div className="text-sm">{settings.officeLocation}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--theme-primary)' }} aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium" style={{ color: 'var(--theme-text-muted)' }}>Hours</div>
                  <div className="text-sm">{settings.businessHours}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div
              className="rounded-lg border p-6 sm:p-8 bg-white"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              {submitted ? (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="w-9 h-9 mx-auto" style={{ color: 'var(--theme-primary)' }} />
                  <h3 className="font-editorial text-2xl font-medium">Inquiry received</h3>
                  <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--theme-text-muted)' }}>
                    Your brief has been logged with our advisory desk for matching and private follow-up.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 px-4 py-2 text-xs font-semibold rounded-md border cursor-pointer"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div
                    className="flex items-center p-1 rounded-md border w-fit"
                    style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
                  >
                    {(['Buyer', 'Seller'] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setLeadType(role)}
                        className="px-4 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer"
                        style={{
                          backgroundColor: leadType === role ? '#FFFFFF' : 'transparent',
                          color: leadType === role ? 'var(--theme-text)' : 'var(--theme-text-muted)',
                        }}
                      >
                        {role}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Sophia Lin"
                        className="w-full px-3.5 py-2.5 text-xs rounded-md border bg-white outline-none"
                        style={{ borderColor: 'var(--theme-border)' }}
                      />
                      {errors.fullName && <p className="text-[11px] text-red-600 mt-1">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (415) 555-0190"
                        className="w-full px-3.5 py-2.5 text-xs rounded-md border bg-white outline-none"
                        style={{ borderColor: 'var(--theme-border)' }}
                      />
                      {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 text-xs rounded-md border bg-white outline-none"
                        style={{ borderColor: 'var(--theme-border)' }}
                      />
                      {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-area" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                        Preferred District (Confidential)
                      </label>
                      <input
                        id="contact-area"
                        type="text"
                        value={preferredArea}
                        onChange={(e) => setPreferredArea(e.target.value)}
                        placeholder="Your preferred neighborhood"
                        className="w-full px-3.5 py-2.5 text-xs rounded-md border bg-white outline-none"
                        style={{ borderColor: 'var(--theme-border)' }}
                      />
                      {errors.preferredArea && <p className="text-[11px] text-red-600 mt-1">{errors.preferredArea}</p>}
                    </div>

                    <div>
                      <label htmlFor="contact-prop-type" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                        Property Type
                      </label>
                      <select
                        id="contact-prop-type"
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-md border bg-white outline-none"
                        style={{ borderColor: 'var(--theme-border)' }}
                      >
                        <option value="Villa">Villa</option>
                        <option value="Penthouse">Penthouse</option>
                        <option value="Apartment">Apartment</option>
                        <option value="Townhouse">Townhouse</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-channel" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                        Response Channel
                      </label>
                      <select
                        id="contact-channel"
                        value={channel}
                        onChange={(e) =>
                          setChannel(e.target.value as 'Online Form' | 'AI Voice Call' | 'WhatsApp')
                        }
                        className="w-full px-3.5 py-2.5 text-xs rounded-md border bg-white outline-none"
                        style={{ borderColor: 'var(--theme-border)' }}
                      >
                        <option value="Online Form">Email / Online Form</option>
                        <option value="AI Voice Call">AI Voice Call</option>
                        <option value="WhatsApp">WhatsApp</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--theme-text-muted)' }}>
                      Requirement Details
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Bedrooms, budget range, timeline, or property details..."
                      className="w-full px-3.5 py-2.5 text-xs rounded-md border bg-white outline-none"
                      style={{ borderColor: 'var(--theme-border)' }}
                    />
                    {errors.extractedRequirements && (
                      <p className="text-[11px] text-red-600 mt-1">{errors.extractedRequirements}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full sm:w-auto px-6 py-3 text-xs sm:text-sm font-semibold rounded-md cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
