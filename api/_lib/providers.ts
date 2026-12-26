/**
 * Real delivery providers: Gmail (via Nodemailer) and the WhatsApp Cloud API.
 * Both throw on failure and never include credentials in error messages.
 */
import nodemailer from 'nodemailer';
import type { Config } from './config.js';
import { fetchWithTimeout } from './http.js';
import type { Inquiry } from './validate.js';

export const GRAPH_API_VERSION = 'v27.0';

export type Providers = {
  sendEmail: (config: Config, inquiry: Inquiry, signal?: AbortSignal) => Promise<void>;
  sendWhatsApp: (config: Config, inquiry: Inquiry, signal?: AbortSignal) => Promise<void>;
};

/**
 * Template BODY parameters, in the exact order the approved template must
 * declare them ({{1}} .. {{7}}). Keep this in sync with .env.example and
 * DEPLOYMENT.md. WhatsApp rejects empty parameters, so blanks become "Not provided".
 */
export function templateParameters(inquiry: Inquiry): string[] {
  return [
    inquiry.fullName, // {{1}}
    inquiry.phone, // {{2}}
    inquiry.email || 'Not provided', // {{3}}
    inquiry.serviceOfInterest, // {{4}}
    inquiry.preferredTime, // {{5}}
    inquiry.notes || 'None', // {{6}}
    inquiry.channel, // {{7}}
  ];
}

export function freeformText(inquiry: Inquiry): string {
  return templateParameters(inquiry)
    .map((value, i) => `${['Name', 'Phone', 'Email', 'Service', 'Slot', 'Notes', 'Via'][i]}: ${value}`)
    .join('\n');
}

export function buildWhatsAppPayload(config: Config, inquiry: Inquiry): Record<string, unknown> {
  if (config.allowFreeformTesting) {
    return {
      messaging_product: 'whatsapp',
      to: config.ownerWhatsapp,
      type: 'text',
      text: { body: `New inquiry (testing)\n${freeformText(inquiry)}` },
    };
  }
  return {
    messaging_product: 'whatsapp',
    to: config.ownerWhatsapp,
    type: 'template',
    template: {
      name: config.whatsappTemplateName,
      language: { code: config.whatsappTemplateLanguage },
      components: [
        {
          type: 'body',
          parameters: templateParameters(inquiry).map((text) => ({ type: 'text', text })),
        },
      ],
    },
  };
}

async function sendWhatsApp(config: Config, inquiry: Inquiry, signal?: AbortSignal): Promise<void> {
  const res = await fetchWithTimeout(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${config.whatsappPhoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.whatsappToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildWhatsAppPayload(config, inquiry)),
    },
    8000,
    signal
  );
  if (!res.ok) throw new Error(`whatsapp_http_${res.status}`);
}

async function sendEmail(config: Config, inquiry: Inquiry, signal?: AbortSignal): Promise<void> {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: config.gmailUser, pass: config.gmailAppPassword },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000,
  });
  const closeTransport = () => transporter.close();
  if (signal?.aborted) closeTransport();
  else signal?.addEventListener('abort', closeTransport, { once: true });
  const lines = [
    `Name: ${inquiry.fullName}`,
    `Phone / WhatsApp: ${inquiry.phone}`,
    `Email: ${inquiry.email || 'Not provided'}`,
    `Advisory service: ${inquiry.serviceOfInterest}`,
    `Preferred slot: ${inquiry.preferredTime}`,
    `Notes: ${inquiry.notes || 'None'}`,
    `Submitted via: ${inquiry.channel}`,
  ];
  try {
    await transporter.sendMail({
      from: `White Horse Ventures <${config.gmailUser}>`,
      to: config.ownerEmail,
      replyTo: inquiry.email || undefined,
      subject: `New Inquiry Registration: ${inquiry.serviceOfInterest} - ${inquiry.fullName}`,
      text: lines.join('\n'),
    });
  } finally {
    signal?.removeEventListener('abort', closeTransport);
    transporter.close();
  }
}

export const realProviders: Providers = { sendEmail, sendWhatsApp };
