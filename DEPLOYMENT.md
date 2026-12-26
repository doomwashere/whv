# Inquiry API deployment

`/api/inquiries` runs on Vercel's Node.js runtime because it uses Nodemailer. Keep the `/api/*` exclusion in `vercel.json`; the SPA rewrite must never serve `index.html` for API paths.

## Required Vercel variables

Add these in Vercel Project Settings → Environment Variables. Do not commit values or put them in client-side `VITE_*` variables.

- `OWNER_EMAIL`: inbox receiving owner alerts.
- `OWNER_WHATSAPP`: owner number. Enter the country code and number; formatting such as `+`, spaces, and dashes is normalized to digits-only E.164.
- `ALLOWED_ORIGIN`: exactly `https://www.whitehorseventures.in` (one origin, no trailing slash or comma-separated list).
- `GMAIL_USER` and `GMAIL_APP_PASSWORD`: Gmail sender and its Google App Password.
- `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID`: WhatsApp Cloud API credentials.
- `WHATSAPP_TEMPLATE_NAME` and `WHATSAPP_TEMPLATE_LANGUAGE`: approved business-initiated message template and its language.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: durable Upstash Redis REST credentials for distributed rate limits and idempotency.

`WHATSAPP_ALLOW_FREEFORM_TESTING` is optional and defaults to `false`. The handler rejects `true` when `VERCEL_ENV=production` (or when `NODE_ENV=production` outside Vercel).

## WhatsApp template contract

The approved template must have a BODY with exactly seven text placeholders, in this order:

1. Customer full name
2. Customer phone, digits-only E.164
3. Customer email (`Not provided` when blank)
4. Advisory service
5. Preferred consultation slot
6. Brief notes (`None` when blank)
7. Submitted channel (`email` or `whatsapp`)

Template name and language come from `WHATSAPP_TEMPLATE_NAME` and `WHATSAPP_TEMPLATE_LANGUAGE`. Test the approved template in Meta before enabling production credentials.

## Local smoke check

Start the Vercel development server with a complete local environment, then run `npm run smoke`. It defaults to `http://localhost:3000`, rejects the production hostname, and only sends malformed input, a filled honeypot, and a disallowed-origin request. It never sends a deliverable inquiry.

```sh
vercel dev
npm run smoke
```

Run the isolated unit suite and builds with:

```sh
npm test
npm run typecheck:api
npm run build
```
