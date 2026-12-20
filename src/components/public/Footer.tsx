import { useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import type { SiteSettings } from '../../types/brokerage';
import { Modal } from '../common/Modal';

export function Footer({ settings }: { settings: SiteSettings }) {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer
      className="border-t py-16"
      style={{
        backgroundColor: 'var(--theme-ink)',
        color: 'var(--theme-ink-text)',
        borderColor: 'var(--theme-ink-border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-10 pb-12 border-b"
          style={{ borderColor: 'var(--theme-ink-border)' }}
        >
          <div className="space-y-3">
            <div className="font-editorial text-2xl font-medium tracking-tight text-white">
              {settings.companyName}
            </div>
            <p className="text-xs sm:text-sm leading-relaxed max-w-xs" style={{ color: 'var(--theme-ink-muted)' }}>
              Verified architectural brokerage with strict seller privacy and admin-protected property locations.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold mb-4 text-white">Navigate</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm" style={{ color: 'var(--theme-ink-muted)' }}>
              <li><a href="#home" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#properties" className="hover:text-white transition-colors">Properties</a></li>
              <li><a href="#process" className="hover:text-white transition-colors">How It Works</a></li>
              <li><a href="#services" className="hover:text-white transition-colors">Services</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold mb-4 text-white">Advisory</h3>
            <ul className="space-y-2.5 text-xs sm:text-sm" style={{ color: 'var(--theme-ink-muted)' }}>
              <li>Property Buying &amp; Renting</li>
              <li>Confidential Listing</li>
              <li>Requirement Matching</li>
              <li>Private Viewings</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold mb-4 text-white">Contact</h3>
            <ul className="space-y-3 text-xs sm:text-sm" style={{ color: 'var(--theme-ink-muted)' }}>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-mono-num">{settings.supportPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.supportEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.officeLocation}</span>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--theme-ink-muted)' }}
        >
          <div>
            © {new Date().getFullYear()} {settings.companyName}. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'privacy' ? 'Privacy & Location Protection Policy' : 'Brokerage Terms of Service'}
      >
        {legalModal === 'privacy' ? (
          <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
            <p>
              {settings.companyName} locks every listing location, street address, owner name, and direct seller telephone number exclusively for authenticated administrators. None of these fields are returned on public listing endpoints.
            </p>
            <p>
              Client inquiries submitted via online forms, WhatsApp, or voice consultation are stored securely in PostgreSQL solely for advisor coordination and viewing verification.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
            <p>
              All property viewings require prior verification and confirmed scheduling through {settings.companyName}. Pricing and availability reflect verified owner mandates and are subject to final contract review.
            </p>
          </div>
        )}
      </Modal>
    </footer>
  );
}
