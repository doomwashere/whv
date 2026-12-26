import type { Config } from '../api/_lib/config.js';
import type { HandlerDeps } from '../api/_lib/handler.js';
import type { Providers } from '../api/_lib/providers.js';
import type { RedisClient } from '../api/_lib/upstash.js';
import { RedisUnavailableError } from '../api/_lib/upstash.js';

export const ORIGIN = 'https://www.whitehorseventures.in';
export const SECRET_MARKER = 'super-secret-do-not-leak';

export const FULL_ENV: NodeJS.ProcessEnv = {
  OWNER_EMAIL: 'owner@example.com',
  OWNER_WHATSAPP: '916362906329',
  ALLOWED_ORIGIN: ORIGIN,
  GMAIL_USER: 'sender@example.com',
  GMAIL_APP_PASSWORD: SECRET_MARKER,
  WHATSAPP_TOKEN: SECRET_MARKER,
  WHATSAPP_PHONE_NUMBER_ID: '123456789012345',
  WHATSAPP_TEMPLATE_NAME: 'new_inquiry_alert',
  WHATSAPP_TEMPLATE_LANGUAGE: 'en',
  UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: SECRET_MARKER,
  WHATSAPP_ALLOW_FREEFORM_TESTING: 'false',
  VERCEL_ENV: 'production',
};

export const VALID_BODY = {
  fullName: 'Asha Rao',
  phone: '98765 43210',
  email: 'asha@example.com',
  serviceOfInterest: 'Real Estate Sales Management',
  preferredTime: '11:00 AM - 01:00 PM',
  notes: 'Looking for a 3 BHK in Whitefield.',
  website_hp: '',
  channel: 'whatsapp',
};

/** Test-only stand-in that mimics the handful of Redis commands the API uses. */
export class FakeRedis implements RedisClient {
  private strings = new Map<string, string>();
  private counters = new Map<string, number>();
  private hashes = new Map<string, Map<string, string>>();
  public commands: string[] = [];
  public down = false;

  async command(args: Array<string | number>): Promise<unknown> {
    if (this.down) throw new RedisUnavailableError('redis_unreachable');
    const [name, ...rest] = args;
    this.commands.push(String(name));
    if (name === 'SET') {
      const [key, value, nx] = rest as string[];
      if (nx === 'NX' && this.strings.has(key)) return null;
      this.strings.set(key, value);
      return 'OK';
    }
    if (name === 'HGETALL') {
      const hash = this.hashes.get(String(rest[0]));
      return hash ? [...hash.entries()].flat() : [];
    }
    if (name === 'EVAL') {
      const script = String(rest[0]);
      const key = String(rest[2]);
      if (script.includes('INCR')) {
        const count = (this.counters.get(key) ?? 0) + 1;
        this.counters.set(key, count);
        return [count, Number(rest[3])];
      }
      if (script.includes('HSET')) {
        const hash = this.hashes.get(key) ?? new Map<string, string>();
        hash.set(String(rest[3]), String(rest[4]));
        this.hashes.set(key, hash);
        return 1;
      }
      if (script.includes('DEL')) {
        if (this.strings.get(key) === String(rest[3])) {
          this.strings.delete(key);
          return 1;
        }
        return 0;
      }
    }
    throw new Error(`FakeRedis: unsupported command ${String(name)}`);
  }
}

export type SpyProviders = Providers & { emailCalls: number; whatsappCalls: number };

export function makeProviders(opts: { failEmail?: () => boolean; failWhatsapp?: () => boolean; delayMs?: number } = {}): SpyProviders {
  const wait = () => (opts.delayMs ? new Promise((r) => setTimeout(r, opts.delayMs)) : Promise.resolve());
  const spy: SpyProviders = {
    emailCalls: 0,
    whatsappCalls: 0,
    async sendEmail() {
      spy.emailCalls += 1;
      await wait();
      if (opts.failEmail?.()) throw new Error('email_down');
    },
    async sendWhatsApp() {
      spy.whatsappCalls += 1;
      await wait();
      if (opts.failWhatsapp?.()) throw new Error('whatsapp_down');
    },
  };
  return spy;
}

export function makeDeps(
  overrides: { env?: NodeJS.ProcessEnv; providers?: Providers; redis?: RedisClient } = {}
): HandlerDeps {
  const redis = overrides.redis ?? new FakeRedis();
  return {
    env: overrides.env ?? FULL_ENV,
    providers: overrides.providers ?? makeProviders(),
    createRedisClient: (_config: Config) => redis,
  };
}

export function makeRequest(
  body: unknown,
  opts: { origin?: string | null; method?: string; key?: string; ip?: string; raw?: string; contentType?: string } = {}
): Request {
  const headers: Record<string, string> = {
    'content-type': opts.contentType ?? 'application/json',
    'x-vercel-forwarded-for': opts.ip ?? '203.0.113.7',
  };
  if (opts.origin !== null) headers.origin = opts.origin ?? ORIGIN;
  if (opts.key) headers['idempotency-key'] = opts.key;
  const method = opts.method ?? 'POST';
  return new Request('https://www.whitehorseventures.in/api/inquiries', {
    method,
    headers,
    body: method === 'POST' ? (opts.raw ?? JSON.stringify(body)) : undefined,
  });
}
