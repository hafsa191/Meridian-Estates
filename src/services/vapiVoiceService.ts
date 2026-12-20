import VapiModule from '@vapi-ai/web';

const Vapi = (
  (VapiModule as any).default ?? VapiModule
) as typeof VapiModule;
export type VapiCallStatus = 'idle' | 'connecting' | 'connected' | 'ended' | 'error';

export type MicrophonePermissionState =
  | 'prompt'
  | 'granted'
  | 'denied'
  | 'unsupported'
  | 'checking';

export interface VapiClientConfig {
  publicKey: string;
  assistantId: string;
  webhookEndpoint: string;
  clientConfigured: boolean;
}

export interface VapiServerStatus {
  webhookConfigured: boolean;
  apiKeyConfigured: boolean;
}

export interface VapiConsultationContext {
  leadIntent: 'Buy' | 'Rent' | 'Sell';
  preferredArea: string;
  clientName?: string;
}

export interface VapiConsultationSummary {
  callId: string | null;
  durationSec: number | null;
  outcome: string | null;
  extractedCriteria: string | null;
  transcriptSnippet: string[];
  isPlaceholder: boolean;
}

export interface VapiSessionCallbacks {
  onStatusChange: (status: VapiCallStatus) => void;
  onMicrophoneChange: (state: MicrophonePermissionState) => void;
  onError: (message: string | null) => void;
  onSummaryChange: (summary: VapiConsultationSummary) => void;
}

export const EMPTY_CONSULTATION_SUMMARY: VapiConsultationSummary = {
  callId: null,
  durationSec: null,
  outcome: null,
  extractedCriteria: null,
  transcriptSnippet: [],
  isPlaceholder: true,
};

/**
 * Pure helper to determine whether client-side Vapi SDK credentials are present.
 * Kept pure so it can be unit-tested without browser globals.
 */
export function isVapiCredentialsReady(env: {
  publicKey?: string;
  assistantId?: string;
}): boolean {
  return Boolean(env.publicKey?.trim() && env.assistantId?.trim());
}

/**
 * Pure helper mapping the Vapi call status to user-facing lifecycle stage labels.
 */
export function getCallLifecycleLabel(status: VapiCallStatus): string {
  switch (status) {
    case 'connecting':
      return 'Connecting';
    case 'connected':
      return 'Connected';
    case 'ended':
      return 'Ended';
    case 'error':
      return 'Action Required';
    case 'idle':
    default:
      return 'Ready';
  }
}

/**
 * Pure helper formatting call duration seconds into mm:ss tabular strings.
 */
export function formatCallDuration(seconds: number | null): string {
  if (seconds === null || seconds < 0 || !Number.isFinite(seconds)) {
    return '--:--';
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Reads optional client-side Vite environment variables for Vapi.
 * Never throws when credentials are absent so the app runs cleanly without setup.
 */
export function getVapiClientConfig(): VapiClientConfig {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const publicKey = (metaEnv.VITE_VAPI_PUBLIC_KEY ?? '').trim();
  const assistantId = (metaEnv.VITE_VAPI_ASSISTANT_ID ?? '').trim();

  return {
    publicKey,
    assistantId,
    webhookEndpoint: '/api/webhooks/vapi',
    clientConfigured: isVapiCredentialsReady({ publicKey, assistantId }),
  };
}

/**
 * Queries the backend for whether server-side Vapi keys / webhook secrets are configured.
 * Returns boolean flags only — never exposes secret values.
 */
export async function fetchVapiServerStatus(): Promise<VapiServerStatus> {
  try {
    const res = await fetch('/api/vapi/status');
    if (!res.ok) {
      return { webhookConfigured: false, apiKeyConfigured: false };
    }
    const data = await res.json();
    return {
      webhookConfigured: Boolean(data.webhookConfigured),
      apiKeyConfigured: Boolean(data.apiKeyConfigured),
    };
  } catch {
    return { webhookConfigured: false, apiKeyConfigured: false };
  }
}

/**
 * Checks current browser microphone permission without triggering a prompt when supported.
 */
export async function queryMicrophonePermission(): Promise<MicrophonePermissionState> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return 'unsupported';
  }

  try {
    if (navigator.permissions?.query) {
      const result = await navigator.permissions.query({
        name: 'microphone' as PermissionName,
      });
      if (result.state === 'granted' || result.state === 'denied' || result.state === 'prompt') {
        return result.state;
      }
    }
  } catch {
    // Fallback to prompt if Permissions API does not support 'microphone' query
  }

  return 'prompt';
}

/**
 * Requests real browser microphone access via MediaDevices API and immediately releases the track.
 */
export async function requestMicrophoneAccess(): Promise<{
  state: MicrophonePermissionState;
  error?: string;
}> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return {
      state: 'unsupported',
      error: 'Audio capture is not available in this browser or context.',
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return { state: 'granted' };
  } catch (err: unknown) {
    const name = err instanceof DOMException ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return {
        state: 'denied',
        error: 'Microphone permission was denied. Allow microphone access in your browser settings to place a voice call.',
      };
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return {
        state: 'unsupported',
        error: 'No active microphone input device was detected on this system.',
      };
    }
    return {
      state: 'denied',
      error: 'Unable to access your microphone. Please check browser audio permissions.',
    };
  }
}

// Meridian browser voice v1
type VoiceClient = InstanceType<typeof import('@vapi-ai/web').default>;
type LiveSession = {
  sdk?: VoiceClient;
  finish: (reason?: string) => void;
};
let live: LiveSession | undefined;

export async function startVapiConsultationSession(
  context: VapiConsultationContext, callbacks: VapiSessionCallbacks
): Promise<void> {
  if (live) return;
  const config = getVapiClientConfig();
  const summary: VapiConsultationSummary = {
    ...EMPTY_CONSULTATION_SUMMARY, transcriptSnippet: [], isPlaceholder: false
  };
  let started = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let ticker: ReturnType<typeof setInterval> | undefined;
  const emit = () => {
    if (started) summary.durationSec = Math.floor((Date.now() - started) / 1000);
    callbacks.onSummaryChange({...summary});
  };
  const session: LiveSession = {
    finish(reason) {
      if (live !== session) return;
      live = undefined;
      clearTimeout(timer);
      clearInterval(ticker);
      summary.outcome = reason || (started ? 'Ended' : 'Cancelled');
      emit();
      callbacks.onError(reason || null);
      callbacks.onStatusChange(reason ? 'error' : 'ended');
    }
  };
  live = session;
  callbacks.onError(null);
  callbacks.onStatusChange('connecting');
  emit();
  if (!config.clientConfigured) return session.finish('Set VITE_VAPI_PUBLIC_KEY and VITE_VAPI_ASSISTANT_ID and restart Vite.');
  const stop = async () => { try { await session.sdk?.stop(); } catch { /* already disconnected */ } };
  try {
    callbacks.onMicrophoneChange('checking');
    const mic = await requestMicrophoneAccess();
    if (live !== session) return;
    callbacks.onMicrophoneChange(mic.state);
    if (mic.state !== 'granted') return session.finish(mic.error || 'Allow microphone access and try again.');
    // const {default: Vapi} = await import('@vapi-ai/web');
    if (live !== session) return;
    const sdk = new Vapi(config.publicKey);
    session.sdk = sdk;
    sdk.on('call-start', () => {
      if (live !== session) { void stop(); return; }
      if (started) return;
      clearTimeout(timer);
      started = Date.now();
      callbacks.onStatusChange('connected');
      emit();
      ticker = setInterval(emit, 1000);
    });
    sdk.on('message', (m: any) => {
      if (live !== session || m?.type !== 'transcript' || m.transcriptType !== 'final' || typeof m.transcript !== 'string') return;
      summary.transcriptSnippet = [...summary.transcriptSnippet, (m.role === 'user' ? 'You' : 'AI') + ': ' + m.transcript].slice(-12);
      emit();
    });
    sdk.on('call-end', () => session.finish());
    sdk.on('error', () => {
      if (live !== session) return;
      session.finish('Call failed. Check the assistant, free balance, microphone and connection. You can use the written inquiry form.');
      void stop();
    });
    timer = setTimeout(() => { session.finish('Voice connection timed out. Try a written inquiry.'); void stop(); }, 35000);
    const result = await sdk.start(config.assistantId, { variableValues: {
      leadIntent: context.leadIntent, preferredArea: context.preferredArea || '', clientName: context.clientName || ''
    }});
    if (live !== session) { await stop(); return; }
    if (result && result.id) { summary.callId = result.id; emit(); }
  } 
  // catch {
  //   session.finish('Unable to start the call. Check microphone permission, SDK and Vapi settings.');
  //   await stop();
  // }
   catch (error) {
    console.error("Vapi connection error:", error);

    session.finish(
        error instanceof Error
            ? error.message
            : "Vapi connection failed"
    );

    await stop();
}
}

export async function endVapiConsultationSession(
  callbacks: Pick<VapiSessionCallbacks, 'onStatusChange' | 'onError'>
): Promise<void> {
  const current = live;
  if (!current) { callbacks.onStatusChange('ended'); return; }
  current.finish();
  try { await current.sdk?.stop(); }
  catch { callbacks.onError('Stop failed. Close this tab and check the Vapi call log.'); }
}

export async function submitConsultationSummaryPlaceholder(_summary: VapiConsultationSummary) {
  return { queued: false, reason: 'Browser calling alone does not confirm database storage.' };
}
