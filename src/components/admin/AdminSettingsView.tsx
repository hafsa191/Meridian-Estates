import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { SiteSettings, ThemeId } from '../../types/brokerage';
import { THEME_PRESETS } from '../../theme/themes';
import { useTheme } from '../../context/ThemeContext';

export function AdminSettingsView({
  settings,
  onSaveSettings,
}: {
  settings: SiteSettings;
  onSaveSettings: (updates: Partial<SiteSettings>) => Promise<void>;
}) {
  const { themeId, setThemeId } = useTheme();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleThemePick = async (nextId: ThemeId) => {
    setThemeId(nextId);
    setForm((prev) => ({ ...prev, activeTheme: nextId }));
    await onSaveSettings({ activeTheme: nextId });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSaveSettings({
      companyName: form.companyName,
      supportPhone: form.supportPhone,
      whatsappNumber: form.whatsappNumber,
      supportEmail: form.supportEmail,
      officeLocation: form.officeLocation,
      businessHours: form.businessHours,
      activeTheme: themeId,
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div
        className="rounded-xl border p-6 space-y-4 theme-transition"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)',
        }}
      >
        <div>
          <h2 className="text-base font-bold">Dynamic Brand Theme System</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
            Switching a preset updates CSS design tokens instantaneously across the public site and Admin Dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {THEME_PRESETS.map((preset) => {
            const active = themeId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleThemePick(preset.id)}
                className="text-left rounded-xl border p-4 flex items-start justify-between gap-3 cursor-pointer theme-transition"
                style={{
                  backgroundColor: active ? 'var(--theme-accent-soft)' : 'var(--theme-surface)',
                  borderColor: active ? 'var(--theme-primary)' : 'var(--theme-border)',
                }}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-sm border"
                      style={{ backgroundColor: preset.primaryHex, borderColor: preset.secondaryHex }}
                    />
                    <span className="text-xs font-bold">{preset.name}</span>
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                    {preset.description}
                  </p>
                </div>
                {active && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--theme-primary)' }} />}
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border p-6 space-y-4 theme-transition"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)',
        }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold">Brokerage Profile & Public Contact Channels</h3>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--theme-primary)' }}>
              <CheckCircle2 className="w-4 h-4" />
              Settings Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Company Name</label>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border outline-none"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Public Advisory Phone</label>
            <input
              type="text"
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">WhatsApp Concierge Number</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border outline-none"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Office Location</label>
            <input
              type="text"
              value={form.officeLocation}
              onChange={(e) => setForm({ ...form, officeLocation: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border outline-none"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Business Hours</label>
            <input
              type="text"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border outline-none"
              style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="inline-flex items-center gap-1.5 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--theme-primary)' }} />
            <span>Privacy guard active: Seller phone numbers & exact addresses are excluded from public endpoints.</span>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-xs font-semibold rounded-lg cursor-pointer"
            style={{
              backgroundColor: 'var(--theme-primary)',
              color: 'var(--theme-primary-contrast)',
            }}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
