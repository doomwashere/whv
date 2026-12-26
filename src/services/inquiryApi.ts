export type InquiryPayload = {
  fullName: string;
  phone: string;
  email: string;
  serviceOfInterest: string;
  preferredTime: string;
  notes: string;
  website_hp: string;
  channel: string;
};

export type InquiryResult =
  | { status: 'sent'; inquiryId: string; channels: { gmail: boolean; whatsapp: boolean } }
  | { status: 'partial'; inquiryId: string; channels: { gmail: boolean; whatsapp: boolean }; failed: string[] }
  | { status: 'not_configured'; missing: string[] }
  | { status: 'rejected'; error: string; retryAfter?: string }
  | { status: 'unreachable' };

async function idempotencyKey(payload: InquiryPayload): Promise<string> {
  const phone = payload.phone.replace(/\D/g, '');
  const normalizedPhone = phone.length === 10 ? `91${phone}` : phone;
  const bucket = Math.floor(Date.now() / (5 * 60 * 1000));
  const value = `${(payload.email || '').trim().toLowerCase()}:${normalizedPhone}:${bucket}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }
  // Older browsers get a valid opaque key; the server also derives a bucketed key when absent.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 18)}`;
}

/**
 * Posts an inquiry to our own /api/inquiries route. Never throws: the caller
 * decides what to do with each outcome. `not_configured` means the server is
 * missing env vars and nothing was sent anywhere.
 */
export async function submitInquiry(payload: InquiryPayload, suppliedKey?: string): Promise<InquiryResult> {
  try {
    const key = suppliedKey ?? await idempotencyKey(payload);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12_000);
    let res: Response;
    try {
      res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      missing?: string[];
      failed?: string[];
      inquiryId?: string;
      status?: string;
      channels?: { gmail?: boolean; whatsapp?: boolean };
    };
    const channels = { gmail: Boolean(data.channels?.gmail), whatsapp: Boolean(data.channels?.whatsapp) };
    if (res.ok && data.status === 'partial_delivery') {
      return { status: 'partial', inquiryId: data.inquiryId ?? '', channels, failed: data.failed ?? [] };
    }
    if (res.ok) return { status: 'sent', inquiryId: data.inquiryId ?? '', channels };
    if (res.status === 503 && data.error === 'server_not_configured') {
      return { status: 'not_configured', missing: data.missing ?? [] };
    }
    return { status: 'rejected', error: data.error ?? `http_${res.status}`, retryAfter: res.headers.get('Retry-After') ?? undefined };
  } catch {
    return { status: 'unreachable' };
  }
}
