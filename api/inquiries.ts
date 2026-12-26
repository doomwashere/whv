import { handleInquiry } from './_lib/handler.js';
import { realProviders } from './_lib/providers.js';

// Nodemailer needs the Node.js runtime (not Edge).
export const config = { runtime: 'nodejs' };

const handle = (request: Request) =>
  handleInquiry(request, { env: process.env, providers: realProviders });

export const POST = handle;
export const OPTIONS = handle;
export const GET = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
