import assert from 'node:assert/strict';
import { it } from 'node:test';
import { submitInquiry, type InquiryPayload } from '../src/services/inquiryApi.js';

const payload: InquiryPayload = {
  fullName: 'Asha Rao',
  phone: '+91 98765 43210',
  email: 'asha@example.com',
  serviceOfInterest: 'Real Estate Sales Management',
  preferredTime: '11:00 AM - 01:00 PM',
  notes: '',
  website_hp: '',
  channel: 'whatsapp',
};

it('maps a successful partial response to a clear partial-delivery result', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    ok: true,
    status: 'partial_delivery',
    inquiryId: 'inq_123',
    channels: { gmail: true, whatsapp: false },
    failed: ['whatsapp'],
  }), { status: 202, headers: { 'content-type': 'application/json' } });
  try {
    const result = await submitInquiry(payload, 'idem-key-aaaaaaaaaaaa');
    assert.deepEqual(result, {
      status: 'partial',
      inquiryId: 'inq_123',
      channels: { gmail: true, whatsapp: false },
      failed: ['whatsapp'],
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

it('handles non-2xx JSON and Retry-After without throwing', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: 'rate_limited' }), {
    status: 429,
    headers: { 'content-type': 'application/json', 'Retry-After': '30' },
  });
  try {
    assert.deepEqual(await submitInquiry(payload, 'idem-key-aaaaaaaaaaaa'), {
      status: 'rejected', error: 'rate_limited', retryAfter: '30',
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

it('converts network aborts and fetch failures to a resolved unreachable result', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new DOMException('aborted', 'AbortError'); };
  try {
    assert.deepEqual(await submitInquiry(payload, 'idem-key-aaaaaaaaaaaa'), { status: 'unreachable' });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
