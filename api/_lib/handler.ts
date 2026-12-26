/**
 * Core logic for POST /api/inquiries, with every external dependency injected
 * so it can be unit-tested without network access.
 *
 * Order of checks (cheapest and least trusting first):
 *   method -> env config (503) -> exact origin (403) -> body size/JSON (413/400)
 *   -> validation / honeypot -> per-IP rate limit (Redis) -> idempotency lock
 *   (Redis) -> per-channel delivery with durable sent-state (Redis).
 */
import { loadConfig, type Config } from './config.js';
import { clientIp, corsHeaders, json, sha256Hex } from './http.js';
import type { Providers } from './providers.js';
import {
  acquireLock,
  consumeRateLimit,
  createRedis,
  markChannelSent,
  readSentChannels,
  releaseLock,
  RedisUnavailableError,
  type DeliveryChannel,
  type RedisClient,
} from './upstash.js';
import { validateInquiry, type Inquiry } from './validate.js';

export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_SEC = 15 * 60;
export const MAX_BODY_BYTES = 8 * 1024;
const LOCK_TTL_SEC = 60;
const KEYED_STATE_TTL_SEC = 24 * 60 * 60;
const CONTENT_STATE_TTL_SEC = 60 * 60;
const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9_-]{16,64}$/;
const IDEMPOTENCY_BUCKET_MS = 5 * 60 * 1000;
const PROVIDER_TIMEOUT_MS = 8_000;

export type HandlerDeps = {
  env: NodeJS.ProcessEnv;
  providers: Providers;
  createRedisClient?: (config: Config) => RedisClient;
};

export function inquiryFingerprint(inquiry: Inquiry): string {
  return sha256Hex(
    [inquiry.fullName, inquiry.phone, inquiry.email, inquiry.serviceOfInterest, inquiry.preferredTime, inquiry.notes]
      .join('\u001f')
      .toLowerCase()
  );
}

function configError(missing: string[], invalid: string[]): Response {
  return json(503, {
    ok: false,
    error: 'server_not_configured',
    message: 'The inquiry service is not configured yet.',
    missing,
    invalid,
  });
}

async function readLimitedBody(request: Request): Promise<string | null> {
  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(body);
}

async function handleInquiryInternal(request: Request, deps: HandlerDeps): Promise<Response> {
  const method = request.method.toUpperCase();
  if (method !== 'POST' && method !== 'OPTIONS') {
    return json(405, { ok: false, error: 'method_not_allowed' }, { Allow: 'POST, OPTIONS' });
  }

  const loaded = loadConfig(deps.env);
  if (!loaded.ok) return configError(loaded.missing, loaded.invalid);
  const config = loaded.config;

  const origin = request.headers.get('origin');
  if (origin !== config.allowedOrigin) {
    return json(403, { ok: false, error: 'origin_not_allowed' }, { Vary: 'Origin' });
  }
  const cors = corsHeaders(origin, config.allowedOrigin);

  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

  const contentType = request.headers.get('content-type') ?? '';
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return json(415, { ok: false, error: 'unsupported_media_type' }, cors);
  }

  let raw: string | null;
  try {
    raw = await readLimitedBody(request);
  } catch {
    return json(400, { ok: false, error: 'body_read_failed' }, cors);
  }
  if (raw === null) {
    return json(413, { ok: false, error: 'payload_too_large' }, cors);
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'invalid_json', message: 'Request body is not valid JSON.' }, cors);
  }

  const result = validateInquiry(body);
  if (!result.ok) {
    return json(400, { ok: false, error: 'invalid_input', field: result.field, message: result.message }, cors);
  }
  if (result.honeypot) {
    // Bots get a success-shaped reply so they learn nothing; nothing is sent or stored.
    return json(200, { ok: true, status: 'received' }, cors);
  }
  const inquiry = result.inquiry;

  const redis = (deps.createRedisClient ?? ((c) => createRedis(c.upstashUrl, c.upstashToken)))(config);

  try {
    const limit = await consumeRateLimit(
      redis,
      `whv:rl:inquiry:${sha256Hex(clientIp(request))}`,
      RATE_LIMIT_MAX,
      RATE_LIMIT_WINDOW_SEC
    );
    if (!limit.allowed) {
      return json(
        429,
        { ok: false, error: 'rate_limited', message: 'Too many requests. Please try again shortly.' },
        { ...cors, 'Retry-After': String(limit.retryAfterSec) }
      );
    }

    const headerKey = request.headers.get('idempotency-key')?.trim() ?? '';
    const hasKey = IDEMPOTENCY_KEY_RE.test(headerKey);
    const fingerprint = inquiryFingerprint(inquiry);
    // A client key is bound to the payload, so reusing one key for a different inquiry is a new submission.
    const phoneDigits = inquiry.phone.replace(/\D/g, '');
    const bucket = Math.floor(Date.now() / IDEMPOTENCY_BUCKET_MS);
    const derivedKey = sha256Hex(`${inquiry.email.trim().toLowerCase()}:${phoneDigits}:${bucket}`);
    const submissionId = sha256Hex(hasKey ? `${headerKey}:${fingerprint}` : `derived:${derivedKey}:${fingerprint}`);
    const inquiryId = submissionId.slice(0, 20);
    const stateKey = `whv:inquiry:state:${submissionId}`;
    const lockKey = `whv:inquiry:lock:${submissionId}`;
    const stateTtl = hasKey ? KEYED_STATE_TTL_SEC : CONTENT_STATE_TTL_SEC;

    const alreadySent = await readSentChannels(redis, stateKey);
    if (alreadySent.email && alreadySent.whatsapp) {
      return json(200, {
        ok: true,
        inquiryId,
        status: 'duplicate',
        duplicate: true,
        channels: { gmail: true, whatsapp: true },
      }, cors);
    }

    const holder = sha256Hex(`${submissionId}:${Date.now()}:${Math.random()}`);
    if (!(await acquireLock(redis, lockKey, holder, LOCK_TTL_SEC))) {
      return json(409, { ok: false, error: 'in_progress', message: 'This inquiry is already being processed.' }, cors);
    }

    try {
      // Re-read inside the lock: a concurrent request may have finished between the first read and the lock.
      const sent = await readSentChannels(redis, stateKey);
      const delivered: Record<DeliveryChannel, boolean> = { ...sent };

      const attempts: Array<[DeliveryChannel, (signal: AbortSignal) => Promise<void>]> = [];
      if (!sent.email) attempts.push(['email', (signal) => deps.providers.sendEmail(config, inquiry, signal)]);
      if (!sent.whatsapp) attempts.push(['whatsapp', (signal) => deps.providers.sendWhatsApp(config, inquiry, signal)]);

      const outcomes = await Promise.allSettled(
        attempts.map(async ([channel, send]) => {
          const controller = new AbortController();
          let timer: ReturnType<typeof setTimeout> | undefined;
          const timeout = new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
              controller.abort();
              reject(new Error('provider_timeout'));
            }, PROVIDER_TIMEOUT_MS);
          });
          try {
            await Promise.race([send(controller.signal), timeout]);
          } finally {
            if (timer) clearTimeout(timer);
          }
          delivered[channel] = true;
          // Record success immediately so a later retry can never resend this channel.
          // The provider already accepted the message, so a bookkeeping failure is
          // logged but must not be reported to the caller as a failed delivery.
          await markChannelSent(redis, stateKey, channel, stateTtl).catch(() => {
            console.error(`[inquiries] could not record ${channel} sent-state`);
          });
        })
      );

      const failed = attempts.filter((_, i) => outcomes[i].status === 'rejected').map(([channel]) => channel);
      for (const [i, outcome] of outcomes.entries()) {
        if (outcome.status === 'rejected') {
          console.error(`[inquiries] ${attempts[i][0]} delivery failed`);
        }
      }

      const channels = { gmail: delivered.email, whatsapp: delivered.whatsapp };
      if (failed.length === 0) {
        return json(200, { ok: true, inquiryId, status: 'delivered', channels }, cors);
      }
      if (delivered.email || delivered.whatsapp) {
        return json(202, {
          ok: true,
          inquiryId,
          status: 'partial_delivery',
          channels,
          failed: failed.map((channel) => channel === 'email' ? 'gmail' : channel),
          retryable: true,
        }, cors);
      }
      return json(
        502,
        {
          ok: false,
          inquiryId,
          error: 'delivery_failed',
          message: 'Notifications could not be delivered. Please try again with the same Idempotency-Key.',
          channels,
          failed: failed.map((channel) => channel === 'email' ? 'gmail' : channel),
          retryable: true,
        },
        cors
      );
    } finally {
      await releaseLock(redis, lockKey, holder).catch(() => undefined);
    }
  } catch (error) {
    if (error instanceof RedisUnavailableError) {
      console.error('[inquiries] redis unavailable');
      return json(
        503,
        { ok: false, error: 'storage_unavailable', message: 'Rate-limit / idempotency storage is unavailable.' },
        cors
      );
    }
    console.error('[inquiries] unexpected error');
    return json(500, { ok: false, error: 'internal_error' }, cors);
  }
}

/** Public boundary: no rejected promise can escape the Vercel function handler. */
export async function handleInquiry(request: Request, deps: HandlerDeps): Promise<Response> {
  try {
    return await handleInquiryInternal(request, deps);
  } catch {
    // Never log request data, provider payloads, credentials or raw exception text.
    console.error('[inquiries] request failed before a response could be formed');
    return json(500, { ok: false, error: 'internal_error', message: 'The inquiry could not be processed.' });
  }
}
