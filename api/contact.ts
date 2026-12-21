import type { IncomingMessage, ServerResponse } from 'http';
import {
  validateContactForm,
  buildEmailJsTemplateParams,
  normalizeClientInquiryId,
  normalizeSubmittedAt,
} from '../src/lib/validation.js';
import {
  readEmailJsServerConfig,
  dispatchEmailJsRest,
} from '../src/lib/emailjsServer.js';
import {
  MAX_CONTACT_BODY_BYTES,
  buildStrictCorsHeaders,
  buildSubmissionDedupKeys,
  createRateLimiter,
  createSubmissionDeduplicator,
  extractClientIp,
  isAllowedOrigin,
  resolveRuntimeOrigins,
} from '../src/lib/apiSecurity.js';

const contactRateLimiter = createRateLimiter();
const submissionDeduplicator = createSubmissionDeduplicator();

function applyHeaders(res: ServerResponse, headers: Record<string, string>) {
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }
}

function sendJson(
  res: ServerResponse,
  statusCode: number,
  data: unknown,
  extraHeaders: Record<string, string> = {}
) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  applyHeaders(res, extraHeaders);
  res.end(JSON.stringify(data));
}

async function parseRequestBody(
  req: IncomingMessage & { body?: unknown }
): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; status: 400 | 413; error: string }> {
  const declaredLen = Number(req.headers?.['content-length'] || '0');
  if (Number.isFinite(declaredLen) && declaredLen > MAX_CONTACT_BODY_BYTES) {
    return {
      ok: false,
      status: 413,
      error: 'Request payload exceeds maximum allowed size (64 KB).',
    };
  }

  let rawBody: unknown;
  try {
    rawBody = req.body;
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request payload.' };
  }

  if (rawBody !== undefined) {
    if (typeof rawBody === 'string') {
      if (Buffer.byteLength(rawBody, 'utf8') > MAX_CONTACT_BODY_BYTES) {
        return {
          ok: false,
          status: 413,
          error: 'Request payload exceeds maximum allowed size (64 KB).',
        };
      }
      const trimmed = rawBody.trim();
      if (!trimmed) return { ok: true, body: {} };
      try {
        const parsed = JSON.parse(trimmed);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
        }
        return { ok: true, body: parsed as Record<string, unknown> };
      } catch {
        return { ok: false, status: 400, error: 'Invalid JSON request payload.' };
      }
    }

    if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
    }

    const serialized = Buffer.byteLength(JSON.stringify(rawBody), 'utf8');
    if (serialized > MAX_CONTACT_BODY_BYTES) {
      return {
        ok: false,
        status: 413,
        error: 'Request payload exceeds maximum allowed size (64 KB).',
      };
    }
    return { ok: true, body: rawBody as Record<string, unknown> };
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let oversized = false;

    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.byteLength;
      if (totalBytes > MAX_CONTACT_BODY_BYTES) {
        oversized = true;
        chunks.length = 0;
        return;
      }
      if (!oversized) {
        chunks.push(Buffer.from(chunk));
      }
    });

    req.on('end', () => {
      if (oversized) {
        resolve({
          ok: false,
          status: 413,
          error: 'Request payload exceeds maximum allowed size (64 KB).',
        });
        return;
      }

      const raw = Buffer.concat(chunks).toString('utf-8').trim();
      if (!raw) {
        resolve({ ok: true, body: {} });
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          resolve({ ok: false, status: 400, error: 'Request body must be a JSON object.' });
          return;
        }
        resolve({ ok: true, body: parsed as Record<string, unknown> });
      } catch {
        resolve({ ok: false, status: 400, error: 'Invalid JSON request payload.' });
      }
    });

    req.on('error', () => resolve({ ok: false, status: 400, error: 'Unable to read request body.' }));
  });
}

export default async function handler(
  req: IncomingMessage & { method?: string; body?: unknown },
  res: ServerResponse
) {
  const originHeader =
    typeof req.headers?.origin === 'string' ? req.headers.origin : undefined;
  const { allowedOrigins: configuredOrigins, outboundOrigin } = resolveRuntimeOrigins({
    env: process.env,
  });
  const corsHeaders = buildStrictCorsHeaders(
    originHeader,
    'POST, OPTIONS',
    configuredOrigins
  );
  applyHeaders(res, corsHeaders);

  if (req.method === 'OPTIONS') {
    if (originHeader && !isAllowedOrigin(originHeader, configuredOrigins)) {
      res.statusCode = 403;
      res.end();
      return;
    }
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, {
      ok: false,
      message: 'Method Not Allowed. Use POST /api/contact.',
    });
    return;
  }

  if (originHeader && !isAllowedOrigin(originHeader, configuredOrigins)) {
    sendJson(res, 403, {
      ok: false,
      message: 'Cross-origin request rejected.',
    });
    return;
  }

  const clientIp = extractClientIp(
    (name) => req.headers?.[name],
    req.socket?.remoteAddress
  );
  const rateCheck = contactRateLimiter.check(clientIp);
  if (!rateCheck.allowed) {
    sendJson(
      res,
      429,
      {
        ok: false,
        message:
          'Too many enquiries submitted recently from this connection. Please wait a few minutes and try again.',
      },
      { 'Retry-After': String(rateCheck.retryAfterSeconds) }
    );
    return;
  }

  const parsed = await parseRequestBody(req);
  if ('error' in parsed) {
    sendJson(res, parsed.status, {
      ok: false,
      message: parsed.error,
    });
    return;
  }

  const body = parsed.body;
  const validation = validateContactForm(body);

  if (!validation.valid) {
    sendJson(res, 400, {
      ok: false,
      message: 'Please correct the highlighted fields and try again.',
      errors: validation.errors,
    });
    return;
  }

  const dedupKeys = buildSubmissionDedupKeys({
    rawInquiryId: body.inquiryId,
    clientIp,
    email: validation.sanitized.email,
    serviceOfInterest: validation.sanitized.serviceOfInterest,
    projectGoals: validation.sanitized.projectGoals,
  });

  if (!submissionDeduplicator.tryAcquire(dedupKeys)) {
    sendJson(res, 409, {
      ok: false,
      message:
        'A matching inquiry was already submitted or is currently being processed. Please wait a moment before trying again.',
    });
    return;
  }

  let committed = false;
  try {
    const inquiryId = normalizeClientInquiryId(body.inquiryId);
    const submittedAt = normalizeSubmittedAt(body.submittedAt);

    const emailConfig = readEmailJsServerConfig();
    const templateParams = buildEmailJsTemplateParams(
      validation.sanitized,
      inquiryId,
      submittedAt,
      emailConfig.recipientEmail
    );

    const dispatchResult = await dispatchEmailJsRest({
      config: emailConfig,
      templateParams,
      origin: outboundOrigin,
    });

    const summary = {
      name: validation.sanitized.name,
      businessName: validation.sanitized.businessName,
      email: validation.sanitized.email,
      serviceOfInterest: validation.sanitized.serviceOfInterest,
    };

    if (dispatchResult.sent) {
      submissionDeduplicator.commitSuccess(dedupKeys);
      committed = true;
      sendJson(res, 201, {
        ok: true,
        inquiryId,
        submittedAt,
        emailDispatched: true,
        emailError: null,
        message:
          "Your project inquiry has been received successfully. Thank you for contacting GrowthPilot. We'll review your requirements and get back to you within 1–2 business days.",
        summary,
      });
      return;
    }

    if (dispatchResult.statusCode === 429) {
      sendJson(
        res,
        429,
        {
          ok: false,
          inquiryId,
          submittedAt,
          emailDispatched: false,
          emailError: dispatchResult.err,
          message:
            'Our email service is temporarily busy. Please wait a few seconds and try again, or use WhatsApp or your Email App below to send your brief directly.',
          summary,
        },
        { 'Retry-After': String(dispatchResult.retryAfterSeconds ?? 5) }
      );
      return;
    }

    sendJson(res, 502, {
      ok: false,
      inquiryId,
      submittedAt,
      emailDispatched: false,
      emailError: dispatchResult.err,
      message:
        'We could not deliver your inquiry email automatically right now. Please use WhatsApp or your Email App below to send your brief directly.',
      summary,
    });
  } catch {
    sendJson(res, 500, {
      ok: false,
      message:
        'An unexpected server error occurred while processing your inquiry. Please try again or use WhatsApp below.',
    });
  } finally {
    if (!committed) {
      submissionDeduplicator.release(dedupKeys);
    }
  }
}
