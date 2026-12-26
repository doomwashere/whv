import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadConfig, REQUIRED_ENV } from '../api/_lib/config.js';
import { handleInquiry, RATE_LIMIT_MAX } from '../api/_lib/handler.js';
import { buildWhatsAppPayload, templateParameters } from '../api/_lib/providers.js';
import { validateInquiry } from '../api/_lib/validate.js';
import {
  FakeRedis,
  FULL_ENV,
  makeDeps,
  makeProviders,
  makeRequest,
  ORIGIN,
  SECRET_MARKER,
  VALID_BODY,
} from './helpers.js';

const KEY_A = 'idem-key-aaaaaaaaaaaa';

async function body(res: Response): Promise<Record<string, any>> {
  return (await res.json()) as Record<string, any>;
}

describe('environment validation', () => {
  it('returns a structured 503 listing only missing variable names', async () => {
    const providers = makeProviders();
    const res = await handleInquiry(
      makeRequest(VALID_BODY),
      makeDeps({ env: { GMAIL_APP_PASSWORD: SECRET_MARKER }, providers })
    );
    assert.equal(res.status, 503);
    const text = JSON.stringify(await body(res));
    const json = JSON.parse(text);
    assert.equal(json.error, 'server_not_configured');
    assert.ok(json.missing.includes('UPSTASH_REDIS_REST_URL'));
    assert.ok(json.missing.includes('WHATSAPP_TEMPLATE_NAME'));
    assert.ok(!json.missing.includes('GMAIL_APP_PASSWORD'));
    assert.ok(!text.includes(SECRET_MARKER), 'secret values must never be echoed');
    assert.equal(providers.emailCalls + providers.whatsappCalls, 0);
  });

  it('requires every documented variable', () => {
    const result = loadConfig({});
    assert.equal(result.ok, false);
    if (!result.ok) assert.deepEqual([...result.missing].sort(), [...REQUIRED_ENV].sort());
  });

  it('rejects a comma-separated ALLOWED_ORIGIN', () => {
    const result = loadConfig({ ...FULL_ENV, ALLOWED_ORIGIN: `${ORIGIN},https://whitehorseventures.in` });
    assert.equal(result.ok, false);
    if (!result.ok) assert.deepEqual(result.invalid, ['ALLOWED_ORIGIN']);
  });

  it('normalizes OWNER_WHATSAPP to digits-only E.164 before provider use', () => {
    const result = loadConfig({ ...FULL_ENV, OWNER_WHATSAPP: '+91 63629-06329' });
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.config.ownerWhatsapp, '916362906329');
  });

  it('never honours free-form WhatsApp testing in production', () => {
    const result = loadConfig({ ...FULL_ENV, WHATSAPP_ALLOW_FREEFORM_TESTING: 'true', VERCEL_ENV: 'production' });
    assert.equal(result.ok, false);
    if (!result.ok) assert.deepEqual(result.invalid, ['WHATSAPP_ALLOW_FREEFORM_TESTING']);
    const preview = loadConfig({ ...FULL_ENV, WHATSAPP_ALLOW_FREEFORM_TESTING: 'true', VERCEL_ENV: 'preview' });
    assert.equal(preview.ok, true);
  });
});

describe('invalid input', () => {
  it('rejects bad payloads with 400 and never touches providers or Redis', async () => {
    const cases: Array<[string, unknown, string]> = [
      ['short name', { ...VALID_BODY, fullName: 'A' }, 'fullName'],
      ['bad phone', { ...VALID_BODY, phone: '12345' }, 'phone'],
      ['bad email', { ...VALID_BODY, email: 'not-an-email' }, 'email'],
      ['missing service', { ...VALID_BODY, serviceOfInterest: '' }, 'serviceOfInterest'],
      ['missing slot', { ...VALID_BODY, preferredTime: '' }, 'preferredTime'],
      ['array body', [], 'body'],
    ];
    for (const [label, payload, field] of cases) {
      const providers = makeProviders();
      const redis = new FakeRedis();
      const res = await handleInquiry(makeRequest(payload), makeDeps({ providers, redis }));
      assert.equal(res.status, 400, label);
      assert.equal((await body(res)).field, field, label);
      assert.equal(providers.emailCalls + providers.whatsappCalls, 0, label);
      assert.equal(redis.commands.length, 0, label);
    }
  });

  it('rejects malformed JSON, wrong content type and oversized bodies', async () => {
    const deps = makeDeps();
    assert.equal((await handleInquiry(makeRequest(null, { raw: '{nope' }), deps)).status, 400);
    assert.equal((await handleInquiry(makeRequest(VALID_BODY, { contentType: 'text/plain' }), deps)).status, 415);
    const huge = { ...VALID_BODY, notes: 'x'.repeat(20_000) };
    assert.equal((await handleInquiry(makeRequest(huge), deps)).status, 413);
  });

  it('requires strict field types, rejects unknown properties and enforces every length cap', () => {
    const invalidCases = [
      { ...VALID_BODY, fullName: 42 },
      { ...VALID_BODY, email: 42 },
      { ...VALID_BODY, channel: 'sms' },
      { ...VALID_BODY, surprise: 'field' },
      { ...VALID_BODY, fullName: 'x'.repeat(61) },
      { ...VALID_BODY, email: 'x'.repeat(101) },
      { ...VALID_BODY, serviceOfInterest: 'x'.repeat(81) },
      { ...VALID_BODY, preferredTime: 'x'.repeat(41) },
      { ...VALID_BODY, notes: 'x'.repeat(301) },
    ];
    for (const payload of invalidCases) assert.equal(validateInquiry(payload).ok, false);
  });

  it('strips markup and control characters during sanitising', () => {
    const result = validateInquiry({ ...VALID_BODY, fullName: '<b>Asha</b>\n\tRao', notes: 'a<script>b' });
    assert.equal(result.ok, true);
    if (result.ok && !result.honeypot) {
      assert.equal(result.inquiry.fullName, 'bAsha/b Rao');
      assert.equal(result.inquiry.phone, '919876543210');
      assert.ok(!/[<>]/.test(result.inquiry.notes));
    }
  });
});

describe('honeypot', () => {
  it('returns a success-shaped reply without sending, rate limiting or storing anything', async () => {
    const providers = makeProviders();
    const redis = new FakeRedis();
    const res = await handleInquiry(makeRequest({ ...VALID_BODY, website_hp: 'http://spam.example' }), makeDeps({ providers, redis }));
    assert.equal(res.status, 200);
    assert.equal((await body(res)).ok, true);
    assert.equal(providers.emailCalls + providers.whatsappCalls, 0);
    assert.equal(redis.commands.length, 0);
  });
});

describe('exact CORS / origin enforcement', () => {
  const rejected: Array<[string, string | null]> = [
    ['apex domain', 'https://whitehorseventures.in'],
    ['http scheme', 'http://www.whitehorseventures.in'],
    ['trailing slash', `${ORIGIN}/`],
    ['subdomain suffix trick', 'https://www.whitehorseventures.in.evil.example'],
    ['different host', 'https://evil.example'],
    ['missing Origin header', null],
  ];
  for (const [label, origin] of rejected) {
    it(`rejects ${label}`, async () => {
      const providers = makeProviders();
      const res = await handleInquiry(makeRequest(VALID_BODY, { origin }), makeDeps({ providers }));
      assert.equal(res.status, 403);
      assert.equal(res.headers.get('access-control-allow-origin'), null);
      assert.equal(providers.emailCalls + providers.whatsappCalls, 0);
    });
  }

  it('answers an exact-origin preflight with that origin only', async () => {
    const res = await handleInquiry(makeRequest(null, { method: 'OPTIONS' }), makeDeps());
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);
    assert.match(res.headers.get('access-control-allow-headers') ?? '', /Idempotency-Key/);
  });

  it('refuses a preflight from another origin', async () => {
    const res = await handleInquiry(makeRequest(null, { method: 'OPTIONS', origin: 'https://evil.example' }), makeDeps());
    assert.equal(res.status, 403);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  });

  it('rejects unsupported methods', async () => {
    const res = await handleInquiry(new Request('https://www.whitehorseventures.in/api/inquiries'), makeDeps());
    assert.equal(res.status, 405);
  });
});

describe('delivery', () => {
  it('sends both channels once and uses the documented template parameter order', async () => {
    const providers = makeProviders();
    const res = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), makeDeps({ providers }));
    assert.equal(res.status, 200);
    assert.deepEqual((await body(res)).channels, { gmail: true, whatsapp: true });
    assert.equal(providers.emailCalls, 1);
    assert.equal(providers.whatsappCalls, 1);
    assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);

    const parsed = validateInquiry(VALID_BODY);
    assert.ok(parsed.ok && !parsed.honeypot);
    if (parsed.ok && !parsed.honeypot) {
      const config = loadConfig(FULL_ENV);
      assert.ok(config.ok);
      assert.deepEqual(templateParameters(parsed.inquiry), [
        'Asha Rao',
        '919876543210',
        'asha@example.com',
        'Real Estate Sales Management',
        '11:00 AM - 01:00 PM',
        'Looking for a 3 BHK in Whitefield.',
        'whatsapp',
      ]);
      if (config.ok) {
        const payload = buildWhatsAppPayload(config.config, parsed.inquiry) as any;
        assert.equal(payload.type, 'template');
        assert.equal(payload.template.name, 'new_inquiry_alert');
        assert.equal(payload.template.language.code, 'en');
        assert.equal(payload.template.components[0].parameters.length, 7);
      }
    }
  });

  it('fills blank optional fields so WhatsApp never receives an empty parameter', () => {
    const parsed = validateInquiry({ ...VALID_BODY, email: '', notes: '' });
    assert.ok(parsed.ok && !parsed.honeypot);
    if (parsed.ok && !parsed.honeypot) {
      const params = templateParameters(parsed.inquiry);
      assert.equal(params[2], 'Not provided');
      assert.equal(params[5], 'None');
      assert.ok(params.every((p) => p.length > 0));
    }
  });

  it('uses a template, never free-form text, when the testing flag is off', () => {
    const config = loadConfig({ ...FULL_ENV, WHATSAPP_ALLOW_FREEFORM_TESTING: 'false' });
    const parsed = validateInquiry(VALID_BODY);
    assert.ok(config.ok && parsed.ok && !parsed.honeypot);
    if (config.ok && parsed.ok && !parsed.honeypot) {
      assert.equal((buildWhatsAppPayload(config.config, parsed.inquiry) as any).type, 'template');
    }
  });

  it('on partial provider failure, reports it and a retry resends only the failed channel', async () => {
    let whatsappDown = true;
    const providers = makeProviders({ failWhatsapp: () => whatsappDown });
    const redis = new FakeRedis();
    const deps = makeDeps({ providers, redis });

    const first = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    const firstBody = await body(first);
    assert.equal(first.status, 202);
    assert.equal(firstBody.status, 'partial_delivery');
    assert.deepEqual(firstBody.channels, { gmail: true, whatsapp: false });
    assert.deepEqual(firstBody.failed, ['whatsapp']);
    assert.equal(providers.emailCalls, 1);
    assert.equal(providers.whatsappCalls, 1);

    whatsappDown = false;
    const retry = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    assert.equal(retry.status, 200);
    assert.deepEqual((await body(retry)).channels, { gmail: true, whatsapp: true });
    assert.equal(providers.emailCalls, 1, 'Gmail alert must not be resent');
    assert.equal(providers.whatsappCalls, 2);

    const again = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    assert.equal((await body(again)).duplicate, true);
    assert.equal(providers.emailCalls, 1);
    assert.equal(providers.whatsappCalls, 2);
  });

  it('returns 202 when only WhatsApp succeeds and maps channels to public names', async () => {
    const providers = makeProviders({ failEmail: () => true });
    const res = await handleInquiry(makeRequest(VALID_BODY), makeDeps({ providers }));
    assert.equal(res.status, 202);
    const result = await body(res);
    assert.deepEqual(result.channels, { gmail: false, whatsapp: true });
  });

  it('reports delivery_failed when both channels fail, and a retry resends both', async () => {
    let down = true;
    const providers = makeProviders({ failEmail: () => down, failWhatsapp: () => down });
    const deps = makeDeps({ providers });
    const first = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    assert.equal(first.status, 502);
    assert.equal((await body(first)).error, 'delivery_failed');
    down = false;
    const retry = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    assert.equal(retry.status, 200);
    assert.equal(providers.emailCalls, 2);
    assert.equal(providers.whatsappCalls, 2);
  });
});

describe('duplicate submission', () => {
  it('does not resend when the same Idempotency-Key is replayed', async () => {
    const providers = makeProviders();
    const deps = makeDeps({ providers });
    const first = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    const second = await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.equal((await body(second)).duplicate, true);
    assert.equal(providers.emailCalls, 1);
    assert.equal(providers.whatsappCalls, 1);
  });

  it('dedupes identical content when no key is supplied', async () => {
    const providers = makeProviders();
    const deps = makeDeps({ providers });
    await handleInquiry(makeRequest(VALID_BODY), deps);
    const second = await handleInquiry(makeRequest(VALID_BODY), deps);
    assert.equal((await body(second)).duplicate, true);
    assert.equal(providers.emailCalls, 1);
  });

  it('treats the same key with a different payload as a new submission', async () => {
    const providers = makeProviders();
    const deps = makeDeps({ providers });
    await handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps);
    await handleInquiry(makeRequest({ ...VALID_BODY, fullName: 'Someone Else' }, { key: KEY_A }), deps);
    assert.equal(providers.emailCalls, 2);
  });

  it('lets only one of two concurrent identical requests deliver', async () => {
    const providers = makeProviders({ delayMs: 25 });
    const deps = makeDeps({ providers });
    const [a, b] = await Promise.all([
      handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps),
      handleInquiry(makeRequest(VALID_BODY, { key: KEY_A }), deps),
    ]);
    assert.deepEqual([a.status, b.status].sort(), [200, 409]);
    assert.equal(providers.emailCalls, 1);
    assert.equal(providers.whatsappCalls, 1);
  });
});

describe('rate limiting', () => {
  it('returns 429 with Retry-After once the per-IP limit is exceeded, and isolates other IPs', async () => {
    const providers = makeProviders();
    const deps = makeDeps({ providers });
    for (let i = 0; i < RATE_LIMIT_MAX; i += 1) {
      const res = await handleInquiry(makeRequest({ ...VALID_BODY, fullName: `Visitor ${i}x` }), deps);
      assert.equal(res.status, 200);
    }
    const blocked = await handleInquiry(makeRequest({ ...VALID_BODY, fullName: 'Visitor blocked' }), deps);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get('retry-after')) >= 1);
    assert.equal(providers.emailCalls, RATE_LIMIT_MAX);

    const other = await handleInquiry(makeRequest(VALID_BODY, { ip: '198.51.100.9' }), deps);
    assert.equal(other.status, 200);
  });

  it('fails closed with 503 when Redis is unavailable instead of falling back to memory', async () => {
    const providers = makeProviders();
    const redis = new FakeRedis();
    redis.down = true;
    const res = await handleInquiry(makeRequest(VALID_BODY), makeDeps({ providers, redis }));
    assert.equal(res.status, 503);
    assert.equal((await body(res)).error, 'storage_unavailable');
    assert.equal(providers.emailCalls + providers.whatsappCalls, 0);
  });
});
