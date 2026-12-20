import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_CONSULTATION_SUMMARY,
  formatCallDuration,
  getCallLifecycleLabel,
  isVapiCredentialsReady,
} from './vapiVoiceService';

test('isVapiCredentialsReady returns false when public key or assistant ID is missing', () => {
  assert.equal(isVapiCredentialsReady({}), false);
  assert.equal(isVapiCredentialsReady({ publicKey: 'pk_test', assistantId: '' }), false);
  assert.equal(isVapiCredentialsReady({ publicKey: '   ', assistantId: 'asst_123' }), false);
  assert.equal(isVapiCredentialsReady({ publicKey: 'pk_live', assistantId: 'asst_123' }), true);
});

test('getCallLifecycleLabel returns accurate human-readable status labels', () => {
  assert.equal(getCallLifecycleLabel('idle'), 'Ready');
  assert.equal(getCallLifecycleLabel('connecting'), 'Connecting');
  assert.equal(getCallLifecycleLabel('connected'), 'Connected');
  assert.equal(getCallLifecycleLabel('ended'), 'Ended');
  assert.equal(getCallLifecycleLabel('error'), 'Action Required');
});

test('formatCallDuration formats null, negative, and positive durations cleanly', () => {
  assert.equal(formatCallDuration(null), '--:--');
  assert.equal(formatCallDuration(-5), '--:--');
  assert.equal(formatCallDuration(0), '00:00');
  assert.equal(formatCallDuration(125), '02:05');
});

test('EMPTY_CONSULTATION_SUMMARY explicitly marks itself as placeholder', () => {
  assert.equal(EMPTY_CONSULTATION_SUMMARY.isPlaceholder, true);
  assert.equal(EMPTY_CONSULTATION_SUMMARY.callId, null);
  assert.deepEqual(EMPTY_CONSULTATION_SUMMARY.transcriptSnippet, []);
});
