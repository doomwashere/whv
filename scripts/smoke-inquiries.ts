const baseUrl = (process.env.INQUIRY_SMOKE_URL || 'http://localhost:3000').replace(/\/$/, '');
const target = new URL(baseUrl);
if (target.protocol !== 'http:' && target.protocol !== 'https:') {
  throw new Error('INQUIRY_SMOKE_URL must use HTTP or HTTPS.');
}
if (/(^|\.)whitehorseventures\.in$/i.test(target.hostname)) {
  throw new Error('Smoke checks are blocked on the production domain.');
}

const endpoint = `${baseUrl}/api/inquiries`;
const origin = 'https://www.whitehorseventures.in';

async function check(label: string, response: Response, expected: number): Promise<void> {
  if (response.status !== expected) {
    const safeBody = await response.json().catch(() => ({}));
    throw new Error(`${label}: expected HTTP ${expected}, received ${response.status} (${JSON.stringify(safeBody)}).`);
  }
  console.log(`${label}: HTTP ${response.status}`);
}

await check(
  'invalid payload',
  await fetch(endpoint, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: 42 }),
  }),
  400
);

await check(
  'honeypot (no delivery)',
  await fetch(endpoint, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ website_hp: 'smoke-test-only' }),
  }),
  200
);

await check(
  'disallowed origin',
  await fetch(endpoint, {
    method: 'POST',
    headers: { Origin: 'https://smoke.invalid', 'Content-Type': 'application/json' },
    body: JSON.stringify({ website_hp: 'smoke-test-only' }),
  }),
  403
);
