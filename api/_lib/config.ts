/**
 * Environment validation for POST /api/inquiries.
 *
 * Only variable NAMES are ever reported back to callers; values are never
 * logged, echoed or included in responses.
 */

export const REQUIRED_ENV = [
  'OWNER_EMAIL',
  'OWNER_WHATSAPP',
  'ALLOWED_ORIGIN',
  'GMAIL_USER',
  'GMAIL_APP_PASSWORD',
  'WHATSAPP_TOKEN',
  'WHATSAPP_PHONE_NUMBER_ID',
  'WHATSAPP_TEMPLATE_NAME',
  'WHATSAPP_TEMPLATE_LANGUAGE',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
] as const;

export type Config = {
  ownerEmail: string;
  ownerWhatsapp: string;
  allowedOrigin: string;
  gmailUser: string;
  gmailAppPassword: string;
  whatsappToken: string;
  whatsappPhoneNumberId: string;
  whatsappTemplateName: string;
  whatsappTemplateLanguage: string;
  allowFreeformTesting: boolean;
  upstashUrl: string;
  upstashToken: string;
};

export type ConfigResult =
  | { ok: true; config: Config }
  | { ok: false; missing: string[]; invalid: string[] };

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;

function read(env: NodeJS.ProcessEnv, name: string): string {
  return (env[name] ?? '').trim();
}

function normalizePhoneDigits(raw: string): string {
  if (!/^[\d+().\s-]+$/.test(raw)) return '';
  const digits = raw.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

/**
 * ALLOWED_ORIGIN must be exactly one origin (scheme + host [+ port]), written
 * in canonical form: no commas, no path, no trailing slash.
 * Example: https://www.whitehorseventures.in
 */
function parseSingleOrigin(raw: string): string | null {
  if (raw.includes(',') || /\s/.test(raw)) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.origin !== raw) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ConfigResult {
  const missing: string[] = [];
  const invalid: string[] = [];

  for (const name of REQUIRED_ENV) {
    if (!read(env, name)) missing.push(name);
  }

  const ownerEmail = read(env, 'OWNER_EMAIL');
  if (ownerEmail && !EMAIL_RE.test(ownerEmail)) invalid.push('OWNER_EMAIL');

  // Normalize to E.164 digits only for the Graph API, e.g. 916362906329.
  const ownerWhatsappRaw = read(env, 'OWNER_WHATSAPP');
  const ownerWhatsapp = ownerWhatsappRaw ? normalizePhoneDigits(ownerWhatsappRaw) : '';
  if (ownerWhatsappRaw && !/^\d{10,15}$/.test(ownerWhatsapp)) invalid.push('OWNER_WHATSAPP');

  const allowedRaw = read(env, 'ALLOWED_ORIGIN');
  const allowedOrigin = allowedRaw ? parseSingleOrigin(allowedRaw) : null;
  if (allowedRaw && !allowedOrigin) invalid.push('ALLOWED_ORIGIN');

  const phoneNumberId = read(env, 'WHATSAPP_PHONE_NUMBER_ID');
  if (phoneNumberId && !/^\d{5,25}$/.test(phoneNumberId)) invalid.push('WHATSAPP_PHONE_NUMBER_ID');

  const templateName = read(env, 'WHATSAPP_TEMPLATE_NAME');
  if (templateName && !/^[a-z0-9_]{1,512}$/.test(templateName)) invalid.push('WHATSAPP_TEMPLATE_NAME');

  const templateLanguage = read(env, 'WHATSAPP_TEMPLATE_LANGUAGE');
  if (templateLanguage && !/^[a-z]{2,3}(_[A-Z]{2})?$/.test(templateLanguage)) {
    invalid.push('WHATSAPP_TEMPLATE_LANGUAGE');
  }

  const upstashUrl = read(env, 'UPSTASH_REDIS_REST_URL');
  if (upstashUrl) {
    try {
      if (new URL(upstashUrl).protocol !== 'https:') invalid.push('UPSTASH_REDIS_REST_URL');
    } catch {
      invalid.push('UPSTASH_REDIS_REST_URL');
    }
  }

  // Optional flag. Anything other than an explicit "true"/"false" is rejected,
  // and "true" is never honoured on a production deployment.
  const freeformRaw = read(env, 'WHATSAPP_ALLOW_FREEFORM_TESTING').toLowerCase();
  let allowFreeformTesting = false;
  if (freeformRaw === 'true') {
    allowFreeformTesting = true;
    const vercelEnv = read(env, 'VERCEL_ENV');
    const isProduction = vercelEnv ? vercelEnv === 'production' : read(env, 'NODE_ENV') === 'production';
    if (isProduction) invalid.push('WHATSAPP_ALLOW_FREEFORM_TESTING');
  } else if (freeformRaw !== '' && freeformRaw !== 'false') {
    invalid.push('WHATSAPP_ALLOW_FREEFORM_TESTING');
  }

  if (missing.length > 0 || invalid.length > 0) {
    return { ok: false, missing, invalid };
  }

  return {
    ok: true,
    config: {
      ownerEmail,
      ownerWhatsapp,
      allowedOrigin: allowedOrigin ?? '',
      gmailUser: read(env, 'GMAIL_USER'),
      gmailAppPassword: read(env, 'GMAIL_APP_PASSWORD').replace(/\s/g, ''),
      whatsappToken: read(env, 'WHATSAPP_TOKEN'),
      whatsappPhoneNumberId: phoneNumberId,
      whatsappTemplateName: templateName,
      whatsappTemplateLanguage: templateLanguage,
      allowFreeformTesting,
      upstashUrl: upstashUrl.replace(/\/+$/, ''),
      upstashToken: read(env, 'UPSTASH_REDIS_REST_TOKEN'),
    },
  };
}
