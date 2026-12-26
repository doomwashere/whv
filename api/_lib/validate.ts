/**
 * Server-side validation of the inquiry payload. Field names match the form
 * state in src/App.tsx exactly: fullName, phone, email, serviceOfInterest,
 * preferredTime, notes, website_hp. `channel` mirrors the existing
 * "Submitted_Via" value the form already tracks.
 */

export type Inquiry = {
  fullName: string;
  phone: string;
  email: string;
  serviceOfInterest: string;
  preferredTime: string;
  notes: string;
  channel: 'whatsapp' | 'email';
};

export type ValidationResult =
  | { ok: true; honeypot: false; inquiry: Inquiry }
  | { ok: true; honeypot: true }
  | { ok: false; field: string; message: string };

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;

export function sanitizeText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** E.164 digits only (no plus, spaces or punctuation). Ten local digits are treated as Indian. */
export function normalizePhoneDigits(input: string): string {
  const digits = input.replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

export function validateInquiry(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, field: 'body', message: 'Request body must be a JSON object.' };
  }
  const data = body as Record<string, unknown>;

  const allowed = new Set(['fullName', 'phone', 'email', 'serviceOfInterest', 'preferredTime', 'notes', 'website_hp', 'channel']);
  if (Object.keys(data).some((key) => !allowed.has(key))) {
    return { ok: false, field: 'body', message: 'Request body contains an unsupported field.' };
  }

  if (data.website_hp !== undefined && typeof data.website_hp !== 'string') {
    return { ok: false, field: 'website_hp', message: 'Invalid form submission.' };
  }
  if (typeof data.website_hp === 'string' && data.website_hp.trim().length > 0) {
    return { ok: true, honeypot: true };
  }

  if (typeof data.fullName !== 'string') {
    return { ok: false, field: 'fullName', message: 'Please enter your full name.' };
  }
  if (typeof data.phone !== 'string') {
    return { ok: false, field: 'phone', message: 'Please enter a valid phone / WhatsApp number.' };
  }
  if (data.email !== undefined && typeof data.email !== 'string') {
    return { ok: false, field: 'email', message: 'Please enter a valid email address.' };
  }
  if (typeof data.serviceOfInterest !== 'string') {
    return { ok: false, field: 'serviceOfInterest', message: 'Please choose an advisory service.' };
  }
  if (typeof data.preferredTime !== 'string') {
    return { ok: false, field: 'preferredTime', message: 'Please choose a consultation slot.' };
  }
  if (data.notes !== undefined && typeof data.notes !== 'string') {
    return { ok: false, field: 'notes', message: 'Please enter notes as text.' };
  }
  if (data.channel !== undefined && data.channel !== 'email' && data.channel !== 'whatsapp') {
    return { ok: false, field: 'channel', message: 'Please choose a valid contact channel.' };
  }

  if (data.fullName.trim().length > 60) {
    return { ok: false, field: 'fullName', message: 'Name must be 60 characters or fewer.' };
  }
  if ((data.email ?? '').length > 100) {
    return { ok: false, field: 'email', message: 'Email must be 100 characters or fewer.' };
  }
  if (data.serviceOfInterest.length > 80) {
    return { ok: false, field: 'serviceOfInterest', message: 'Service must be 80 characters or fewer.' };
  }
  if (data.preferredTime.length > 40) {
    return { ok: false, field: 'preferredTime', message: 'Consultation slot must be 40 characters or fewer.' };
  }
  if ((data.notes ?? '').length > 300) {
    return { ok: false, field: 'notes', message: 'Notes must be 300 characters or fewer.' };
  }

  const fullName = sanitizeText(data.fullName, 60);
  if (fullName.length < 2) {
    return { ok: false, field: 'fullName', message: 'Please enter your full name.' };
  }

  if (!/^[\d+().\s-]+$/.test(data.phone)) {
    return { ok: false, field: 'phone', message: 'Please enter a valid phone / WhatsApp number.' };
  }
  const phoneDigits = normalizePhoneDigits(data.phone);
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return { ok: false, field: 'phone', message: 'Please enter a valid 10-digit phone / WhatsApp number.' };
  }

  const email = sanitizeText(data.email, 100);
  if (email && !EMAIL_RE.test(email)) {
    return { ok: false, field: 'email', message: 'Please enter a valid email address.' };
  }

  const serviceOfInterest = sanitizeText(data.serviceOfInterest, 80);
  if (!serviceOfInterest) {
    return { ok: false, field: 'serviceOfInterest', message: 'Please choose an advisory service.' };
  }

  const preferredTime = sanitizeText(data.preferredTime, 40);
  if (!preferredTime) {
    return { ok: false, field: 'preferredTime', message: 'Please choose a consultation slot.' };
  }

  const channel = data.channel === 'email' ? 'email' : 'whatsapp';

  return {
    ok: true,
    honeypot: false,
    inquiry: {
      fullName,
      phone: phoneDigits,
      email,
      serviceOfInterest,
      preferredTime,
      notes: sanitizeText(data.notes, 300),
      channel,
    },
  };
}
