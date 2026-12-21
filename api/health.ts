import type { IncomingMessage, ServerResponse } from 'http';
import { readEmailJsServerConfig } from '../src/lib/emailjsServer.js';
import {
  buildStrictCorsHeaders,
  isAllowedOrigin,
  resolveRuntimeOrigins,
} from '../src/lib/apiSecurity.js';

function applyHeaders(res: ServerResponse, headers: Record<string, string>) {
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }
}

export default function handler(
  req: IncomingMessage & { method?: string },
  res: ServerResponse & {
    status?: (code: number) => typeof res;
    json?: (body: unknown) => void;
  }
) {
  const originHeader =
    typeof req.headers?.origin === 'string' ? req.headers.origin : undefined;
  const { allowedOrigins: configuredOrigins } = resolveRuntimeOrigins({
    env: process.env,
  });
  const corsHeaders = buildStrictCorsHeaders(
    originHeader,
    'GET, HEAD, OPTIONS',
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

  if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ ok: false, message: 'Method Not Allowed' }));
    return;
  }

  const emailConfig = readEmailJsServerConfig();
  const missing: string[] = [];
  if (!emailConfig.serviceId) missing.push('EMAILJS_SERVICE_ID');
  if (!emailConfig.templateId) missing.push('EMAILJS_TEMPLATE_ID');
  if (!emailConfig.publicKey) missing.push('EMAILJS_PUBLIC_KEY');

  const configured = missing.length === 0;
  const healthStatus = configured ? 200 : 503;

  res.statusCode = healthStatus;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const payload = {
    status: configured ? 'ok' : 'degraded',
    application: 'ok',
    api: 'ok',
    service: 'GrowthPilot Serverless API',
    timestamp: new Date().toISOString(),
    emailjs: {
      configured,
      serviceIdConfigured: Boolean(emailConfig.serviceId),
      templateIdConfigured: Boolean(emailConfig.templateId),
      publicKeyConfigured: Boolean(emailConfig.publicKey),
      privateKeyConfigured: Boolean(emailConfig.privateKey),
      missing,
    },
  };

  res.end(JSON.stringify(payload));
}
