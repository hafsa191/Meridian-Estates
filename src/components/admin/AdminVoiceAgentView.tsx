import React, { useEffect, useState } from 'react';
import { PhoneCall, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import type { LeadRecord, VoiceAgentConfig } from '../../types/brokerage';
import { StatusBadge } from '../common/StatusBadge';
import { fetchVapiServerStatus, type VapiServerStatus } from '../../services/vapiVoiceService';

export function AdminVoiceAgentView({
  config,
  leads,
  onSaveConfig,
  onTriggerCall,
}: {
  config: VoiceAgentConfig;
  leads: LeadRecord[];
  onSaveConfig: (updates: Partial<VoiceAgentConfig>) => Promise<void>;
  onTriggerCall: (leadId: number) => Promise<void>;
}) {
  const [form, setForm] = useState<VoiceAgentConfig>(config);
  const [newQuestion, setNewQuestion] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [vapiStatus, setVapiStatus] = useState<VapiServerStatus>({
    webhookConfigured: false,
    apiKeyConfigured: false,
  });

  useEffect(() => {
    setForm(config);
  }, [config]);

  useEffect(() => {
    fetchVapiServerStatus().then(setVapiStatus);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSaveConfig({
      agentName: form.agentName,
      voiceProvider: form.voiceProvider,
      voiceId: form.voiceId,
      phoneNumber: form.phoneNumber,
      firstMessage: form.firstMessage,
      systemPrompt: form.systemPrompt,
      qualificationQuestions: form.qualificationQuestions,
      autoDialEnabled: form.autoDialEnabled,
      maxCallDurationSec: Number(form.maxCallDurationSec) || 420,
      workingHoursStart: form.workingHoursStart,
      workingHoursEnd: form.workingHoursEnd,
      calendlyOrBookingUrl: form.calendlyOrBookingUrl,
      whatsappFollowupEnabled: form.whatsappFollowupEnabled,
      emailFollowupEnabled: form.emailFollowupEnabled,
    });
    setSaving(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7">
        <form
          onSubmit={handleSave}
          className="rounded-xl border p-5 sm:p-6 space-y-5 theme-transition"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b" style={{ borderColor: 'var(--theme-border)' }}>
            <div>
              <h2 className="text-base font-bold">Outbound Voice AI Agent Configuration</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                Persisted directly in PostgreSQL (replaces Airtable & manual workflow mapping).
              </p>
            </div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--theme-primary)' }}>
                <CheckCircle2 className="w-4 h-4" />
                Saved to PostgreSQL
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="va-name" className="block font-medium mb-1">Agent Persona Name</label>
              <input
                id="va-name"
                type="text"
                value={form.agentName}
                onChange={(e) => setForm({ ...form, agentName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label htmlFor="va-provider" className="block font-medium mb-1">Voice Infrastructure</label>
              <select
                id="va-provider"
                value={form.voiceProvider}
                onChange={(e) => setForm({ ...form, voiceProvider: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              >
                <option value="Vapi + ElevenLabs">Vapi + ElevenLabs</option>
                <option value="Vapi + OpenAI Realtime">Vapi + OpenAI Realtime</option>
                <option value="Gemini Live Voice">Gemini Live Voice</option>
              </select>
            </div>
            <div>
              <label htmlFor="va-voice-id" className="block font-medium mb-1">Voice Profile ID</label>
              <input
                id="va-voice-id"
                type="text"
                value={form.voiceId}
                onChange={(e) => setForm({ ...form, voiceId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label htmlFor="va-phone" className="block font-medium mb-1">Outbound Caller ID</label>
              <input
                id="va-phone"
                type="text"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label htmlFor="va-hours-start" className="block font-medium mb-1">Calling Window Start</label>
              <input
                id="va-hours-start"
                type="time"
                value={form.workingHoursStart}
                onChange={(e) => setForm({ ...form, workingHoursStart: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label htmlFor="va-hours-end" className="block font-medium mb-1">Calling Window End</label>
              <input
                id="va-hours-end"
                type="time"
                value={form.workingHoursEnd}
                onChange={(e) => setForm({ ...form, workingHoursEnd: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label htmlFor="va-duration" className="block font-medium mb-1">Max Call Duration (sec)</label>
              <input
                id="va-duration"
                type="number"
                value={form.maxCallDurationSec}
                onChange={(e) => setForm({ ...form, maxCallDurationSec: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label htmlFor="va-booking" className="block font-medium mb-1">Appointment Booking URL</label>
              <input
                id="va-booking"
                type="url"
                value={form.calendlyOrBookingUrl}
                onChange={(e) => setForm({ ...form, calendlyOrBookingUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label htmlFor="va-first-msg" className="block font-medium mb-1">Opening Greeting</label>
              <textarea
                id="va-first-msg"
                rows={2}
                value={form.firstMessage}
                onChange={(e) => setForm({ ...form, firstMessage: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>

            <div>
              <label htmlFor="va-prompt" className="block font-medium mb-1">Agent System Prompt & Privacy Guardrails</label>
              <textarea
                id="va-prompt"
                rows={4}
                value={form.systemPrompt}
                onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>

            <div>
              <div className="font-medium mb-1.5">Qualification Questions</div>
              <div className="space-y-2 mb-2">
                {form.qualificationQuestions.map((q, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="font-mono-num text-[11px] w-5" style={{ color: 'var(--theme-text-muted)' }}>
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={q}
                      onChange={(e) => {
                        const next = [...form.qualificationQuestions];
                        next[idx] = e.target.value;
                        setForm({ ...form, qualificationQuestions: next });
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border outline-none"
                      style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                    />
                    <button
                      type="button"
                      aria-label={`Remove question ${idx + 1}`}
                      onClick={() =>
                        setForm({
                          ...form,
                          qualificationQuestions: form.qualificationQuestions.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded-lg border text-red-600 border-red-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add new qualification question..."
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg border outline-none"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newQuestion.trim()) return;
                    setForm({
                      ...form,
                      qualificationQuestions: [...form.qualificationQuestions, newQuestion.trim()],
                    });
                    setNewQuestion('');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-medium cursor-pointer"
                  style={{ borderColor: 'var(--theme-border)' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.autoDialEnabled}
                onChange={(e) => setForm({ ...form, autoDialEnabled: e.target.checked })}
              />
              <span>Auto-dial new inquiries</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.whatsappFollowupEnabled}
                onChange={(e) => setForm({ ...form, whatsappFollowupEnabled: e.target.checked })}
              />
              <span>Automated WhatsApp follow-up</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.emailFollowupEnabled}
                onChange={(e) => setForm({ ...form, emailFollowupEnabled: e.target.checked })}
              />
              <span>Email summary dispatch</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--theme-primary)',
              color: 'var(--theme-primary-contrast)',
            }}
          >
            {saving ? 'Saving Configuration...' : 'Save Agent Configuration'}
          </button>
        </form>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div
          className="rounded-xl border p-5 space-y-4 theme-transition"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div>
            <h3 className="text-sm font-bold">Outbound Call Queue & Transcripts</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
              Queue qualification calls or review Vapi voice transcripts stored in PostgreSQL.
            </p>
          </div>

          {(!vapiStatus.apiKeyConfigured || !vapiStatus.webhookConfigured) && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-amber-950 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong>Vapi Integration Pending:</strong> Agent settings save to PostgreSQL, and leads can be queued locally. Configure{' '}
                <code className="font-mono-num">VAPI_API_KEY</code> and{' '}
                <code className="font-mono-num">VAPI_WEBHOOK_SECRET</code> later to dispatch live phone calls.
              </div>
            </div>
          )}

          <div className="space-y-3">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="rounded-xl border p-3.5 space-y-2"
                style={{
                  backgroundColor: 'var(--theme-surface)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold">
                      {lead.fullName} · {lead.leadType}
                    </div>
                    <div className="text-[11px] font-mono-num" style={{ color: 'var(--theme-text-muted)' }}>
                      {lead.phone} · {lead.callDurationSec}s
                    </div>
                  </div>
                  <StatusBadge status={lead.callStatus} />
                </div>

                {lead.aiTranscript && (
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
                    {lead.aiTranscript}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onTriggerCall(lead.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-lg cursor-pointer"
                    style={{
                      backgroundColor: 'var(--theme-primary)',
                      color: 'var(--theme-primary-contrast)',
                    }}
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>
                      {vapiStatus.apiKeyConfigured
                        ? lead.callStatus === 'Completed'
                          ? 'Re-run Voice Call'
                          : 'Place AI Voice Call'
                        : 'Queue Vapi Call'}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
