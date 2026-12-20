import type { LeadRecord, VoiceAgentConfig } from '../types/brokerage.ts';

export interface VapiServerReadiness {
  apiKeyConfigured: boolean;
  webhookConfigured: boolean;
}

export interface VapiOutboundDispatchResult {
  dispatched: boolean;
  callStatus: LeadRecord['callStatus'];
  externalCallId?: string;
  message: string;
}

export function getVapiServerReadiness(): VapiServerReadiness {
  return {
    apiKeyConfigured: Boolean(process.env.VAPI_API_KEY?.trim()),
    webhookConfigured: Boolean(process.env.VAPI_WEBHOOK_SECRET?.trim()),
  };
}

/**
 * Modular server-side Vapi outbound call dispatcher.
 *
 * When `VAPI_API_KEY` is configured later:
 * Replace the placeholder branch below with a `fetch('https://api.vapi.ai/call/phone', ...)`
 * request using `agentConfig.voiceId`, `agentConfig.firstMessage`, `agentConfig.systemPrompt`,
 * and `lead.phone`.
 */
export async function dispatchOutboundVapiCall(
  lead: Pick<LeadRecord, 'id' | 'fullName' | 'phone' | 'intent' | 'preferredArea' | 'preferredPropertyType'>,
  agentConfig?: Pick<VoiceAgentConfig, 'agentName' | 'voiceId' | 'firstMessage' | 'systemPrompt'>
): Promise<VapiOutboundDispatchResult> {
  const apiKey = process.env.VAPI_API_KEY?.trim();

  if (!apiKey) {
    return {
      dispatched: false,
      callStatus: 'Queued',
      message: `Lead ${lead.fullName} queued locally. Set VAPI_API_KEY to dispatch live outbound voice calls.`,
    };
  }

  // TODO: Connect live Vapi REST call placement here once VAPI_API_KEY and phoneNumberId are ready:
  // const response = await fetch('https://api.vapi.ai/call/phone', {
  //   method: 'POST',
  //   headers: {
  //     Authorization: `Bearer ${apiKey}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     assistantOverrides: {
  //       firstMessage: agentConfig?.firstMessage,
  //       model: { messages: [{ role: 'system', content: agentConfig?.systemPrompt }] },
  //     },
  //     customer: { number: lead.phone, name: lead.fullName },
  //     metadata: { leadId: lead.id },
  //   }),
  // });
  void agentConfig;

  return {
    dispatched: false,
    callStatus: 'Queued',
    message:
      'VAPI_API_KEY detected. Complete phoneNumberId mapping in src/services/vapiServerService.ts to initiate live outbound calls.',
  };
}
