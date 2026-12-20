import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import {
  EMPTY_CONSULTATION_SUMMARY,
  endVapiConsultationSession,
  fetchVapiServerStatus,
  formatCallDuration,
  getCallLifecycleLabel,
  getVapiClientConfig,
  queryMicrophonePermission,
  requestMicrophoneAccess,
  startVapiConsultationSession,
  type MicrophonePermissionState,
  type VapiCallStatus,
  type VapiConsultationSummary,
  type VapiServerStatus,
} from '../../services/vapiVoiceService';

const LIFECYCLE_STEPS: Array<{ key: VapiCallStatus; label: string }> = [
  { key: 'connecting', label: 'Connecting' },
  { key: 'connected', label: 'Connected' },
  { key: 'ended', label: 'Ended' },
];

function getMicStatusDisplay(state: MicrophonePermissionState): {
  label: string;
  toneClass: string;
} {
  switch (state) {
    case 'granted':
      return { label: 'Granted', toneClass: 'text-emerald-700' };
    case 'denied':
      return { label: 'Denied', toneClass: 'text-red-700' };
    case 'unsupported':
      return { label: 'Unavailable', toneClass: 'text-amber-700' };
    case 'checking':
      return { label: 'Checking...', toneClass: 'text-amber-700' };
    case 'prompt':
    default:
      return { label: 'Not Requested', toneClass: 'text-slate-700' };
  }
}

export function VoiceConsultationModal({
  open,
  onClose,
  onSwitchToWrittenForm,
}: {
  open: boolean;
  onClose: () => void;
  onSwitchToWrittenForm: (intent: 'Buy' | 'Seller') => void;
}) {
  const [leadIntent, setLeadIntent] = useState<'Buy' | 'Rent' | 'Sell'>('Buy');
  const [preferredArea, setPreferredArea] = useState('');
  const [callStatus, setCallStatus] = useState<VapiCallStatus>('idle');
  const [micPermission, setMicPermission] = useState<MicrophonePermissionState>('prompt');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [summary, setSummary] = useState<VapiConsultationSummary>(EMPTY_CONSULTATION_SUMMARY);
  const [serverStatus, setServerStatus] = useState<VapiServerStatus>({
    webhookConfigured: false,
    apiKeyConfigured: false,
  });

  const clientConfig = getVapiClientConfig();
  const isVapiReady = clientConfig.clientConfigured && serverStatus.webhookConfigured;

  useEffect(() => {
    if (!open) return;
    let active = true;

    setCallStatus('idle');
    setErrorMessage(null);
    setSummary(EMPTY_CONSULTATION_SUMMARY);

    Promise.all([queryMicrophonePermission(), fetchVapiServerStatus()]).then(
      ([micState, status]) => {
        if (!active) return;
        setMicPermission(micState);
        setServerStatus(status);
      }
    );

    return () => {
      active = false;
    };
  }, [open]);

  const handleCheckMicrophone = async () => {
    setErrorMessage(null);
    setMicPermission('checking');
    const result = await requestMicrophoneAccess();
    setMicPermission(result.state);
    if (result.error) {
      setErrorMessage(result.error);
    }
  };

  const handleStartCall = async () => {
    await startVapiConsultationSession(
      {
        leadIntent,
        preferredArea: preferredArea.trim(),
      },
      {
        onStatusChange: setCallStatus,
        onMicrophoneChange: setMicPermission,
        onError: setErrorMessage,
        onSummaryChange: setSummary,
      }
    );
  };

  const handleEndCall = async () => {
    await endVapiConsultationSession({
      onStatusChange: setCallStatus,
      onError: setErrorMessage,
    });
  };

  const handleClose = async () => {
    if (callStatus === 'connecting' || callStatus === 'connected') {
      await handleEndCall();
    }
    onClose();
  };

  const micDisplay = getMicStatusDisplay(micPermission);
  const isCallActive = callStatus === 'connecting' || callStatus === 'connected';

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="AI Voice Match Consultation"
      subtitle="Modular Vapi voice concierge interface · Safe to preview without credentials"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Call Lifecycle Status Strip */}
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--theme-surface)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold">
              Call Status:{' '}
              <span style={{ color: 'var(--theme-primary)' }}>
                {getCallLifecycleLabel(callStatus)}
              </span>
            </div>
            <div
              className="text-xs font-mono-num"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Duration: {formatCallDuration(summary.durationSec)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2" aria-label="Voice call status stages">
            {LIFECYCLE_STEPS.map((step) => {
              const isCurrent = callStatus === step.key;
              return (
                <div
                  key={step.key}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="px-3 py-2 rounded-lg border text-center text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: isCurrent ? 'var(--theme-primary)' : 'var(--theme-card)',
                    color: isCurrent ? 'var(--theme-primary-contrast)' : 'var(--theme-text-muted)',
                    borderColor: isCurrent ? 'var(--theme-primary)' : 'var(--theme-border)',
                  }}
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Microphone Permission Status */}
        <div
          className="rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="p-2.5 rounded-lg border shrink-0"
              style={{
                backgroundColor: 'var(--theme-surface)',
                borderColor: 'var(--theme-border)',
                color: 'var(--theme-primary)',
              }}
            >
              {micPermission === 'denied' || micPermission === 'unsupported' ? (
                <MicOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Mic className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold">Microphone Permission Status</div>
              <div className={`text-xs font-medium mt-0.5 ${micDisplay.toneClass}`}>
                {micDisplay.label}
                {micPermission === 'granted' && (
                  <span className="ml-1.5 font-normal" style={{ color: 'var(--theme-text-muted)' }}>
                    · Audio input verified
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckMicrophone}
            disabled={micPermission === 'checking'}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-60 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--theme-surface)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)',
            }}
          >
            {micPermission === 'checking' ? 'Checking...' : 'Check Microphone'}
          </button>
        </div>

        {/* Pre-Call Property Context */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="voice-intent" className="block text-xs font-medium mb-1">
              Consultation Goal
            </label>
            <select
              id="voice-intent"
              value={leadIntent}
              disabled={isCallActive}
              onChange={(e) => setLeadIntent(e.target.value as 'Buy' | 'Rent' | 'Sell')}
              className="w-full px-3 py-2 text-xs rounded-lg border outline-none disabled:opacity-60"
              style={{
                backgroundColor: 'var(--theme-bg)',
                borderColor: 'var(--theme-border)',
              }}
            >
              <option value="Buy">Buy a Property</option>
              <option value="Rent">Rent / Lease a Property</option>
              <option value="Sell">List / Sell Confidentially</option>
            </select>
          </div>
          <div>
            <label htmlFor="voice-area" className="block text-xs font-medium mb-1">
              Preferred District (Optional)
            </label>
            <input
              id="voice-area"
              type="text"
              value={preferredArea}
              disabled={isCallActive}
              onChange={(e) => setPreferredArea(e.target.value)}
              placeholder="e.g. Marina District, Midtown Crest"
              className="w-full px-3 py-2 text-xs rounded-lg border outline-none disabled:opacity-60"
              style={{
                backgroundColor: 'var(--theme-bg)',
                borderColor: 'var(--theme-border)',
              }}
            />
          </div>
        </div>

        {/* Loading State */}
        {callStatus === 'connecting' && (
          <div
            role="status"
            className="rounded-xl border p-4 flex items-center gap-3 text-xs"
            style={{
              backgroundColor: 'var(--theme-accent-soft)',
              borderColor: 'var(--theme-border)',
            }}
          >
            <Loader2 className="w-4 h-4 animate-spin shrink-0" style={{ color: 'var(--theme-primary)' }} />
            <span>
              Verifying microphone permission and checking Vapi voice session configuration...
            </span>
          </div>
        )}

        {/* Error / Integration Pending State */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 space-y-2"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <div className="font-semibold">Live Voice Call Not Connected</div>
                <p className="leading-relaxed text-amber-900">{errorMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Start & End Call Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleStartCall}
            disabled={isCallActive}
            className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold rounded-xl cursor-pointer disabled:opacity-55 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--theme-primary)',
              color: 'var(--theme-primary-contrast)',
            }}
          >
            {callStatus === 'connecting' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{callStatus === 'connecting' ? 'Connecting...' : 'Start Call'}</span>
          </button>

          <button
            type="button"
            onClick={handleEndCall}
            disabled={!isCallActive}
            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold rounded-xl border cursor-pointer disabled:opacity-45 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--theme-surface)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)',
            }}
          >
            <PhoneOff className="w-4 h-4" aria-hidden="true" />
            <span>End Call</span>
          </button>
        </div>

        {/* Consultation Summary Placeholder */}
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--theme-surface)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold">Consultation Summary Placeholder</h3>
            <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
              {isVapiReady ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Vapi integration ready</span>
                </>
              ) : (
                <span>Awaiting Vapi API credentials</span>
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <span style={{ color: 'var(--theme-text-muted)' }}>Call Session ID: </span>
              <span className="font-mono-num font-medium">
                {summary.callId || 'Pending Vapi session'}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--theme-text-muted)' }}>Webhook Sync: </span>
              <span className="font-medium">
                {serverStatus.webhookConfigured ? 'Configured' : 'Not configured yet'}
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-muted)' }}>
            {summary.extractedCriteria
              ? `${summary.extractedCriteria}. `
              : ''}
            Once Vapi Web SDK credentials and <code className="font-mono-num">VAPI_WEBHOOK_SECRET</code> are connected, this section will display the live call transcript, extracted budget and bedroom criteria, and matched verified properties.
          </p>
        </div>

        {/* Seamless Fallback to Written Requirement Form */}
        <div
          className="pt-3 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--theme-border)' }}
        >
          <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            Prefer to log your property criteria immediately?
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchToWrittenForm(leadIntent === 'Sell' ? 'Seller' : 'Buy');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)',
            }}
          >
            <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Submit Written Brief Instead</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
