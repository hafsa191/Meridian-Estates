import test from 'node:test';
import assert from 'node:assert/strict';
import { dispatchOutboundVapiCall, getVapiServerReadiness } from './vapiServerService';

test('getVapiServerReadiness reflects missing Vapi server environment variables safely', () => {
  const prevKey = process.env.VAPI_API_KEY;
  const prevSecret = process.env.VAPI_WEBHOOK_SECRET;
  delete process.env.VAPI_API_KEY;
  delete process.env.VAPI_WEBHOOK_SECRET;

  const status = getVapiServerReadiness();
  assert.equal(status.apiKeyConfigured, false);
  assert.equal(status.webhookConfigured, false);

  if (prevKey !== undefined) process.env.VAPI_API_KEY = prevKey;
  if (prevSecret !== undefined) process.env.VAPI_WEBHOOK_SECRET = prevSecret;
});

test('dispatchOutboundVapiCall queues without fabricating a live call when VAPI_API_KEY is absent', async () => {
  const prevKey = process.env.VAPI_API_KEY;
  delete process.env.VAPI_API_KEY;

  const result = await dispatchOutboundVapiCall({
    id: 42,
    fullName: 'Aiden Mercer',
    phone: '+14155550199',
    intent: 'Buy',
    preferredArea: 'Marina District',
    preferredPropertyType: 'Villa',
  });

  assert.equal(result.dispatched, false);
  assert.equal(result.callStatus, 'Queued');
  assert.match(result.message, /VAPI_API_KEY/i);

  if (prevKey !== undefined) process.env.VAPI_API_KEY = prevKey;
});
