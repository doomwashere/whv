/**
 * Minimal Upstash Redis REST client. Every guarantee here (rate-limit counter,
 * idempotency lock) lives in Redis itself, so it holds across all serverless
 * instances. There is deliberately no in-memory fallback.
 */
import { fetchWithTimeout } from './http.js';

type RedisArg = string | number;

export class RedisUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RedisUnavailableError';
  }
}

export type RedisClient = {
  command: (args: RedisArg[]) => Promise<unknown>;
};

export function createRedis(url: string, token: string): RedisClient {
  return {
    async command(args) {
      let res: Response;
      try {
        res = await fetchWithTimeout(
          url,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(args),
          },
          5000
        );
      } catch {
        throw new RedisUnavailableError('redis_unreachable');
      }
      if (!res.ok) throw new RedisUnavailableError(`redis_http_${res.status}`);
      const payload = (await res.json().catch(() => null)) as { result?: unknown; error?: string } | null;
      if (!payload || payload.error) throw new RedisUnavailableError('redis_command_error');
      return payload.result;
    },
  };
}

/** INCR + EXPIRE in one atomic script so a crash can never leave a counter without a TTL. */
const RATE_LIMIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
local ttl = redis.call('TTL', KEYS[1])
if ttl < 0 then redis.call('EXPIRE', KEYS[1], ARGV[1]); ttl = tonumber(ARGV[1]) end
return {count, ttl}
`;

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterSec: number };

export async function consumeRateLimit(
  redis: RedisClient,
  key: string,
  limit: number,
  windowSec: number
): Promise<RateLimitResult> {
  const result = (await redis.command(['EVAL', RATE_LIMIT_SCRIPT, 1, key, windowSec])) as [number, number];
  const count = Number(result?.[0]);
  const ttl = Number(result?.[1]);
  if (!Number.isFinite(count) || !Number.isFinite(ttl)) {
    throw new RedisUnavailableError('redis_bad_response');
  }
  return {
    allowed: count <= limit,
    remaining: Math.max(0, limit - count),
    retryAfterSec: Math.max(1, ttl),
  };
}

/**
 * Short-lived in-flight lock so two concurrent requests with the same
 * idempotency key cannot both deliver. Compare-and-delete on release means a
 * slow request can never free a lock that now belongs to someone else.
 */
const RELEASE_SCRIPT = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
`;

export async function acquireLock(
  redis: RedisClient,
  key: string,
  holder: string,
  ttlSec: number
): Promise<boolean> {
  return (await redis.command(['SET', key, holder, 'NX', 'EX', ttlSec])) === 'OK';
}

export async function releaseLock(redis: RedisClient, key: string, holder: string): Promise<void> {
  await redis.command(['EVAL', RELEASE_SCRIPT, 1, key, holder]);
}

/**
 * Per-channel delivery state, stored as a Redis hash: one field per channel
 * that has been delivered successfully. A retry reads this first and only
 * attempts channels that are not yet marked, so a successful Gmail or
 * WhatsApp alert is never sent twice.
 */
export type DeliveryChannel = 'email' | 'whatsapp';

export async function readSentChannels(
  redis: RedisClient,
  stateKey: string
): Promise<Record<DeliveryChannel, boolean>> {
  const flat = (await redis.command(['HGETALL', stateKey])) as string[] | null;
  const fields = new Set<string>();
  if (Array.isArray(flat)) {
    for (let i = 0; i < flat.length; i += 2) fields.add(String(flat[i]));
  }
  return { email: fields.has('email'), whatsapp: fields.has('whatsapp') };
}

/** HSET + EXPIRE in one atomic script so the state can never be left without a TTL. */
const MARK_SENT_SCRIPT = `
redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
redis.call('EXPIRE', KEYS[1], ARGV[3])
return 1
`;

export async function markChannelSent(
  redis: RedisClient,
  stateKey: string,
  channel: DeliveryChannel,
  ttlSec: number
): Promise<void> {
  const sentAt = new Date().toISOString();
  try {
    await redis.command(['EVAL', MARK_SENT_SCRIPT, 1, stateKey, channel, sentAt, ttlSec]);
  } catch {
    // The provider has already accepted the message. Retry the bookkeeping once
    // before surfacing the failure, since an unrecorded success risks a resend.
    await redis.command(['EVAL', MARK_SENT_SCRIPT, 1, stateKey, channel, sentAt, ttlSec]);
  }
}

