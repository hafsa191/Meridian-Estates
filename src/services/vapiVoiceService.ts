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

/**
 * Integration Entry Point: Start an AI Voice Consultation via Vapi.
 *
 * When you connect @vapi-ai/web later:
 * 1. Install `@vapi-ai/web` and instantiate `new Vapi(clientConfig.publicKey)`.
 * 2. Attach `call-start`, `call-end`, `message`, and `error` listeners to drive callbacks.
 * 3. Call `await vapi.start(clientConfig.assistantId, { variableValues: context })`.
 */
export async function startVapiConsultationSession(
  context: VapiConsultationContext,
  callbacks: VapiSessionCallbacks
): Promise<void> {
  callbacks.onError(null);
  callbacks.onStatusChange('connecting');
  callbacks.onMicrophoneChange('checking');

  const [micResult, serverStatus] = await Promise.all([
    requestMicrophoneAccess(),
    fetchVapiServerStatus(),
  ]);

  callbacks.onMicrophoneChange(micResult.state);

  if (micResult.state === 'denied' || micResult.state === 'unsupported') {
    callbacks.onStatusChange('error');
    callbacks.onError(
      micResult.error ||
        'Microphone access is required before connecting an AI voice consultation.'
    );
    return;
  }

  const clientConfig = getVapiClientConfig();

  // Honest integration check: do not fake a connected voice call when Vapi keys are absent.
  if (!clientConfig.clientConfigured) {
    callbacks.onStatusChange('error');
    callbacks.onSummaryChange({
      ...EMPTY_CONSULTATION_SUMMARY,
      extractedCriteria: context.preferredArea
        ? `Pending context: ${context.leadIntent} in ${context.preferredArea}`
        : `Pending context: ${context.leadIntent} consultation`,
    });
    callbacks.onError(
      serverStatus.webhookConfigured
        ? 'Vapi client credentials (VITE_VAPI_PUBLIC_KEY and VITE_VAPI_ASSISTANT_ID) are not configured yet. Connect the Vapi Web SDK in src/services/vapiVoiceService.ts to start live calls.'
        : 'Vapi voice credentials are not configured yet. Add your Vapi public key, assistant ID, and VAPI_WEBHOOK_SECRET later to enable live voice calls, or submit a written inquiry below.'
    );
    return;
  }

  // TODO: Replace this placeholder block with actual @vapi-ai/web SDK initialization:
  // const vapi = new Vapi(clientConfig.publicKey);
  // vapi.on('call-start', () => callbacks.onStatusChange('connected'));
  // vapi.on('call-end', () => callbacks.onStatusChange('ended'));
  // vapi.on('error', (err) => { callbacks.onStatusChange('error'); callbacks.onError(err.message); });
  // await vapi.start(clientConfig.assistantId, { variableValues: context });
  callbacks.onStatusChange('error');
  callbacks.onError(
    'Vapi SDK client initialization is ready to be connected in startVapiConsultationSession().'
  );
}

/**
 * Integration Entry Point: End an active or connecting Vapi Voice Consultation.
 *
 * When @vapi-ai/web is connected, invoke `vapi.stop()` here before updating state.
 */
export async function endVapiConsultationSession(
  callbacks: Pick<VapiSessionCallbacks, 'onStatusChange' | 'onError'>
): Promise<void> {
  // TODO: Stop active Vapi Web SDK instance here (e.g., `activeVapiInstance?.stop()`).
  callbacks.onError(null);
  callbacks.onStatusChange('ended');
}

/**
 * Integration Entry Point: Persist a completed Vapi consultation summary into PostgreSQL.
 *
 * Once live Vapi calls produce a structured summary on the frontend or webhook,
 * dispatch it to `/api/public/inquiries` or let `/api/webhooks/vapi` update the lead.
 */
export async function submitConsultationSummaryPlaceholder(
  _summary: VapiConsultationSummary
): Promise<{ queued: boolean; reason: string }> {
  return {
    queued: false,
    reason: 'Vapi live transcript sync will activate automatically once Vapi credentials are configured.',
  };
}
