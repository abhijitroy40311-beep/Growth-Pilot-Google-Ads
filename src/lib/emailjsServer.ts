import type { EmailJsTemplateParams } from './validation.js';

export interface EmailJsServerConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
  privateKey: string;
  recipientEmail: string;
}

export interface EmailJsDispatchResult {
  sent: boolean;
  err: string | null;
  statusCode?: number;
  retryAfterSeconds?: number;
}

export interface DispatchEmailJsOptions {
  config: EmailJsServerConfig;
  templateParams: EmailJsTemplateParams;
  origin: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const DEFAULT_EMAILJS_TIMEOUT_MS = 8500;
const BUSINESS_RECIPIENT_EMAIL = 'growthpilot.agency.global@gmail.com';

function sanitizeUpstreamErrorText(raw: string, privateKey: string): string {
  let text = raw.replace(/[\r\n\x00-\x1F\x7F]+/g, ' ').trim();
  if (privateKey) {
    text = text.split(privateKey).join('[REDACTED]');
  }
  if (text.length > 300) {
    text = `${text.slice(0, 297)}...`;
  }
  return text;
}

function parseRetryAfterSeconds(headerValue: string | null, fallbackSeconds = 5): number {
  if (!headerValue) return fallbackSeconds;
  const parsed = Number(headerValue.trim());
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallbackSeconds;
  }
  return Math.max(1, Math.ceil(parsed));
}

/**
 * Reads EmailJS server configuration strictly from server environment variables
 * without VITE_* fallbacks, CONTACT_EMAIL reads, or hardcoded credentials.
 */
export function readEmailJsServerConfig(
  env?: Record<string, string | undefined>
): EmailJsServerConfig {
  const sourceEnv: Record<string, string | undefined> =
    env ?? (typeof process !== 'undefined' && process.env ? process.env : {});
  return {
    serviceId: (sourceEnv.EMAILJS_SERVICE_ID || '').trim(),
    templateId: (sourceEnv.EMAILJS_TEMPLATE_ID || '').trim(),
    publicKey: (sourceEnv.EMAILJS_PUBLIC_KEY || '').trim(),
    privateKey: (sourceEnv.EMAILJS_PRIVATE_KEY || '').trim(),
    recipientEmail: BUSINESS_RECIPIENT_EMAIL,
  };
}

/**
 * Dispatches an inquiry via the EmailJS REST API and awaits its genuine response
 * with an AbortController timeout. Never reports sent: true unless EmailJS returns HTTP 2xx.
 */
export async function dispatchEmailJsRest({
  config,
  templateParams,
  origin,
  timeoutMs = DEFAULT_EMAILJS_TIMEOUT_MS,
  fetchImpl = fetch,
}: DispatchEmailJsOptions): Promise<EmailJsDispatchResult> {
  const missingFields: string[] = [];
  if (!config.serviceId) missingFields.push('EMAILJS_SERVICE_ID');
  if (!config.templateId) missingFields.push('EMAILJS_TEMPLATE_ID');
  if (!config.publicKey) missingFields.push('EMAILJS_PUBLIC_KEY');

  if (missingFields.length > 0) {
    console.error('[emailjs] Server configuration is incomplete', {
      missingFields,
    });
    return {
      sent: false,
      err: 'Email delivery service is temporarily unavailable.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const emailResponse = await fetchImpl('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Origin: origin,
      },
      body: JSON.stringify({
        service_id: config.serviceId,
        template_id: config.templateId,
        user_id: config.publicKey,
        ...(config.privateKey ? { accessToken: config.privateKey } : {}),
        template_params: templateParams,
      }),
    });

    const responseText = sanitizeUpstreamErrorText(
      await emailResponse.text(),
      config.privateKey
    );

    if (emailResponse.ok) {
      return {
        sent: true,
        err: null,
        statusCode: emailResponse.status,
      };
    }

    const formattedErr = `EmailJS (${config.serviceId} / ${config.templateId}): ${
      responseText || `HTTP ${emailResponse.status}`
    }`;

    if (emailResponse.status === 429) {
      return {
        sent: false,
        statusCode: 429,
        retryAfterSeconds: parseRetryAfterSeconds(
          emailResponse.headers.get('Retry-After'),
          5
        ),
        err: formattedErr,
      };
    }

    return {
      sent: false,
      statusCode: emailResponse.status,
      err: formattedErr,
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        sent: false,
        err: `EmailJS (${config.serviceId} / ${config.templateId}): Request timed out after ${timeoutMs}ms.`,
      };
    }

    const safeMsg = sanitizeUpstreamErrorText(
      err instanceof Error ? err.message : 'Unable to reach EmailJS API.',
      config.privateKey
    );
    return {
      sent: false,
      err: safeMsg || 'Unable to reach EmailJS API.',
    };
  } finally {
    clearTimeout(timer);
  }
}
