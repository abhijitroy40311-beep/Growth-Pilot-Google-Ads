import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import workerHandler from '../../worker';
import contactHandler from '../../api/contact';
import healthHandler from '../../api/health';
import { siteConfig } from '../data/siteConfig';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PROD_ORIGIN = 'https://growthpilot-google-ads.agancy.workers.dev';

function createValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Priya Nair',
    businessName: 'Coastal Dental Studio',
    email: 'priya@coastaldental.example',
    phone: '+91 9876543210',
    websiteUrl: 'https://coastaldental.example',
    serviceOfInterest: 'Google Ads Management',
    projectBudget: '$2,500 – $5,000',
    subject: 'Dental Implant Search Campaign',
    projectGoals: 'Looking to generate high-intent dental implant consultations with GA4 lead tracking.',
    consent: true,
    honeypot: '',
    ...overrides,
  };
}

function createMockNodeResponse() {
  const state: { statusCode: number; headers: Record<string, string>; body: string } = {
    statusCode: 200,
    headers: {},
    body: '',
  };
  return {
    state,
    res: {
      set statusCode(c: number) {
        state.statusCode = c;
      },
      get statusCode() {
        return state.statusCode;
      },
      setHeader(k: string, v: string) {
        state.headers[k.toLowerCase()] = String(v);
      },
      end(chunk?: string) {
        if (chunk) state.body = chunk;
      },
    },
  };
}

function listFilesRecursive(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFilesRecursive(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

async function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      if (!addr || typeof addr === 'string') {
        srv.close(() => reject(new Error('Failed to allocate ephemeral port.')));
        return;
      }
      const { port } = addr;
      srv.close((closeErr) => {
        if (closeErr) reject(closeErr);
        else resolve(port);
      });
    });
  });
}

async function stopChildProcess(child: ChildProcess | null): Promise<void> {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      try {
        child.kill('SIGKILL');
      } catch {
        // Ignore already-exited errors
      }
      resolve();
    }, 3000);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
    try {
      child.kill('SIGTERM');
    } catch {
      clearTimeout(timer);
      resolve();
    }
  });
}

test('TEST 1 (Acceptance): Valid contact submission succeeds (201) only after EmailJS accepts the REST payload across workerHandler & contactHandler', async () => {
  const originalFetch = globalThis.fetch;
  const savedEnv = {
    EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID,
    EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY,
    EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY,
  };

  const capturedBodies: Array<Record<string, unknown>> = [];
  const capturedUrls: string[] = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrls.push(String(input));
    capturedBodies.push(JSON.parse(String(init?.body || '{}')) as Record<string, unknown>);
    return new Response('OK', { status: 200 });
  }) as typeof fetch;

  try {
    const workerEnv = {
      EMAILJS_SERVICE_ID: 'service_pv7vtwj',
      EMAILJS_TEMPLATE_ID: 'template_a1gp7od',
      EMAILJS_PUBLIC_KEY: 'hetm9beKsULoWnyEO',
      EMAILJS_PRIVATE_KEY: 'synthetic_private_key_acceptance_1',
    };

    const workerRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.201',
        },
        body: JSON.stringify(
          createValidPayload({
            inquiryId: 'GP-ACCEPT-001',
            submittedAt: '2026-12-20T12:00:00.000Z',
          })
        ),
      }),
      workerEnv
    );

    assert.equal(workerRes.status, 201);
    assert.equal(workerRes.headers.get('Cache-Control'), 'no-store');
    assert.equal(workerRes.headers.get('Access-Control-Allow-Origin'), PROD_ORIGIN);
    const workerBody = (await workerRes.json()) as Record<string, unknown>;
    assert.equal(workerBody.ok, true);
    assert.equal(workerBody.emailDispatched, true);
    assert.equal(workerBody.emailError, null);
    assert.equal(workerBody.inquiryId, 'GP-ACCEPT-001');
    assert.equal('emailjsServiceId' in workerBody, false);
    assert.equal('emailjsTemplateId' in workerBody, false);

    assert.equal(capturedUrls.length, 1);
    assert.equal(capturedUrls[0], 'https://api.emailjs.com/api/v1.0/email/send');
    const payload = capturedBodies[0];
    assert.equal(payload.service_id, 'service_pv7vtwj');
    assert.equal(payload.template_id, 'template_a1gp7od');
    assert.equal(payload.user_id, 'hetm9beKsULoWnyEO');
    assert.equal(payload.accessToken, 'synthetic_private_key_acceptance_1');

    const tp = payload.template_params as Record<string, string>;
    assert.equal(tp.to_email, 'growthpilot.agency.global@gmail.com');
    assert.equal(tp.reply_to, 'priya@coastaldental.example');
    assert.equal(tp.subject, 'New GrowthPilot Website Enquiry');
    assert.equal(tp.visitor_subject, 'Dental Implant Search Campaign');
    assert.equal(tp.source, 'GrowthPilot Website');
    assert.equal(tp.name, 'Priya Nair');
    assert.equal(tp.email, 'priya@coastaldental.example');
    assert.equal(tp.phone, '+91 9876543210');
    assert.equal(tp.inquiry_id, 'GP-ACCEPT-001');
    assert.equal(tp.submitted_at, '2026-12-20T12:00:00.000Z');
    assert.ok(tp.message.includes('Source: GrowthPilot Website'));
    assert.ok(tp.message.includes('Subject: Dental Implant Search Campaign'));

    // Also verify message fallback alias works via contactHandler
    process.env.EMAILJS_SERVICE_ID = 'service_pv7vtwj';
    process.env.EMAILJS_TEMPLATE_ID = 'template_a1gp7od';
    process.env.EMAILJS_PUBLIC_KEY = 'hetm9beKsULoWnyEO';
    process.env.EMAILJS_PRIVATE_KEY = 'synthetic_private_key_acceptance_2';

    const nodeMock = createMockNodeResponse();
    await contactHandler(
      {
        method: 'POST',
        headers: {
          origin: PROD_ORIGIN,
          'x-forwarded-for': '198.51.100.202',
        },
        body: createValidPayload({
          inquiryId: 'GP-ACCEPT-002',
          projectGoals: undefined,
          message: 'Looking to scale qualified local roofing leads with exact-match Google Ads.',
        }),
      } as never,
      nodeMock.res as never
    );

    assert.equal(nodeMock.state.statusCode, 201);
    const nodeJson = JSON.parse(nodeMock.state.body) as Record<string, unknown>;
    assert.equal(nodeJson.ok, true);
    assert.equal(nodeJson.emailDispatched, true);
    assert.equal(capturedUrls.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test('TEST 2–5 (Acceptance): /api/contact returns HTTP 400 on missing name, missing email, invalid email, and missing message with zero EmailJS calls', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalled = 0;
  globalThis.fetch = (async () => {
    fetchCalled += 1;
    return new Response('OK', { status: 200 });
  }) as typeof fetch;

  const cases: Array<{ label: string; field: string; payload: Record<string, unknown> }> = [
    {
      label: 'TEST 2: missing name',
      field: 'name',
      payload: createValidPayload({ name: '' }),
    },
    {
      label: 'TEST 3: missing email',
      field: 'email',
      payload: createValidPayload({ email: '' }),
    },
    {
      label: 'TEST 4: invalid email',
      field: 'email',
      payload: createValidPayload({ email: 'not-a-valid-email@' }),
    },
    {
      label: 'TEST 5: missing message / projectGoals',
      field: 'projectGoals',
      payload: createValidPayload({ projectGoals: '', message: '' }),
    },
  ];

  try {
    for (let i = 0; i < cases.length; i++) {
      const tc = cases[i];
      const res = await workerHandler.fetch(
        new Request(`${PROD_ORIGIN}/api/contact`, {
          method: 'POST',
          headers: {
            Origin: PROD_ORIGIN,
            'Content-Type': 'application/json',
            'CF-Connecting-IP': `198.51.100.${210 + i}`,
          },
          body: JSON.stringify(tc.payload),
        }),
        {
          EMAILJS_SERVICE_ID: 'service_pv7vtwj',
          EMAILJS_TEMPLATE_ID: 'template_a1gp7od',
          EMAILJS_PUBLIC_KEY: 'hetm9beKsULoWnyEO',
        }
      );

      assert.equal(res.status, 400, `${tc.label} expected 400`);
      const body = (await res.json()) as {
        ok: boolean;
        errors?: Record<string, string>;
      };
      assert.equal(body.ok, false, `${tc.label} expected ok: false`);
      assert.ok(body.errors?.[tc.field], `${tc.label} expected errors.${tc.field}`);
    }

    assert.equal(fetchCalled, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('TEST 6 (Acceptance): EmailJS provider failure returns safe HTTP error with no fake success or leaked secrets/stack traces', async () => {
  const originalFetch = globalThis.fetch;
  const secretSentinel = 'DO_NOT_LEAK_PRIVATE_KEY_XYZ987';
  const workerEnv = {
    EMAILJS_SERVICE_ID: 'service_pv7vtwj',
    EMAILJS_TEMPLATE_ID: 'template_a1gp7od',
    EMAILJS_PUBLIC_KEY: 'hetm9beKsULoWnyEO',
    EMAILJS_PRIVATE_KEY: secretSentinel,
  };

  try {
    // 1) Upstream 500 echoing secret -> 502 with redacted error and no stack trace
    globalThis.fetch = (async () =>
      new Response(`Provider fault ${secretSentinel}\n at SecretHandler (internal.ts:42)`, {
        status: 500,
      })) as typeof fetch;

    const failRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.220',
        },
        body: JSON.stringify(createValidPayload({ inquiryId: 'GP-ACCEPT-FAIL-1' })),
      }),
      workerEnv
    );
    assert.equal(failRes.status, 502);
    const failText = await failRes.text();
    assert.equal(failText.includes(secretSentinel), false);
    const failJson = JSON.parse(failText) as {
      ok: boolean;
      emailDispatched: boolean;
      emailError: string;
    };
    assert.equal(failJson.ok, false);
    assert.equal(failJson.emailDispatched, false);
    assert.ok(failJson.emailError.includes('[REDACTED]'));

    // 2) Upstream network rejection -> 502 safe response without stack trace
    globalThis.fetch = (async () => {
      throw new Error(`Network failure with ${secretSentinel}`);
    }) as typeof fetch;

    const netErrRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.221',
        },
        body: JSON.stringify(createValidPayload({ inquiryId: 'GP-ACCEPT-FAIL-2' })),
      }),
      workerEnv
    );
    assert.equal(netErrRes.status, 502);
    const netErrText = await netErrRes.text();
    assert.equal(netErrText.includes(secretSentinel), false);
    assert.equal(netErrText.includes('at '), false);
    const netErrJson = JSON.parse(netErrText) as { ok: boolean; emailDispatched: boolean };
    assert.equal(netErrJson.ok, false);
    assert.equal(netErrJson.emailDispatched, false);

    // 3) Upstream 429 rate-limit -> 429 + Retry-After, no fake success
    globalThis.fetch = (async () =>
      new Response('Too many requests', { status: 429, headers: { 'Retry-After': '3' } })) as typeof fetch;

    const rateRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.222',
        },
        body: JSON.stringify(createValidPayload({ inquiryId: 'GP-ACCEPT-FAIL-3' })),
      }),
      workerEnv
    );
    assert.equal(rateRes.status, 429);
    assert.equal(rateRes.headers.get('Retry-After'), '3');
    const rateJson = (await rateRes.json()) as { ok: boolean; emailDispatched: boolean };
    assert.equal(rateJson.ok, false);
    assert.equal(rateJson.emailDispatched, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('TEST 7 (Acceptance): Duplicate submission protection returns 409 without duplicate EmailJS sends while failed sends release lock', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  const workerEnv = {
    EMAILJS_SERVICE_ID: 'service_pv7vtwj',
    EMAILJS_TEMPLATE_ID: 'template_a1gp7od',
    EMAILJS_PUBLIC_KEY: 'hetm9beKsULoWnyEO',
  };

  try {
    const payload = createValidPayload({
      inquiryId: 'GP-ACCEPT-DEDUP-1',
      email: 'dedup.acceptance@coastaldental.example',
    });

    // Failed dispatch must release lock so immediate retry succeeds
    globalThis.fetch = (async () => {
      fetchCount += 1;
      return new Response('Temporary upstream error', { status: 503 });
    }) as typeof fetch;

    const firstFail = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.230',
        },
        body: JSON.stringify(payload),
      }),
      workerEnv
    );
    assert.equal(firstFail.status, 502);

    // Retry succeeds (201)
    globalThis.fetch = (async () => {
      fetchCount += 1;
      return new Response('OK', { status: 200 });
    }) as typeof fetch;

    const retryOk = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.230',
        },
        body: JSON.stringify(payload),
      }),
      workerEnv
    );
    assert.equal(retryOk.status, 201);
    const countAfterSuccess = fetchCount;

    // Duplicate by inquiryId OR fingerprint blocked with 409 and 0 extra EmailJS calls
    const dupById = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.230',
        },
        body: JSON.stringify(payload),
      }),
      workerEnv
    );
    assert.equal(dupById.status, 409);

    const dupByFingerprint = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.230',
        },
        body: JSON.stringify({ ...payload, inquiryId: 'GP-ACCEPT-DEDUP-NEW-ID' }),
      }),
      workerEnv
    );
    assert.equal(dupByFingerprint.status, 409);
    assert.equal(fetchCount, countAfterSuccess);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('TEST 8 (Acceptance): Honeypot, XSS rejection, origin check, payload cap (413), and rate limiting protect /api/contact', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  globalThis.fetch = (async () => {
    fetchCount += 1;
    return new Response('OK', { status: 200 });
  }) as typeof fetch;

  try {
    // Honeypot
    const honeyRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.240',
        },
        body: JSON.stringify(createValidPayload({ honeypot: 'https://spam.example' })),
      }),
      {}
    );
    assert.equal(honeyRes.status, 400);

    // Nested-tag XSS attempt
    const xssRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.241',
        },
        body: JSON.stringify(
          createValidPayload({
            projectGoals: 'We need <scr<script>ipt>alert(1)</script> more HVAC enquiries.',
          })
        ),
      }),
      {}
    );
    assert.equal(xssRes.status, 400);

    // Untrusted origin rejected with 403
    const originRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: 'https://attacker.example',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.242',
        },
        body: JSON.stringify(createValidPayload()),
      }),
      {}
    );
    assert.equal(originRes.status, 403);

    // Oversized body > 64KB rejected with 413
    const largeRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.243',
        },
        body: JSON.stringify({ padding: 'A'.repeat(70_000) }),
      }),
      {}
    );
    assert.equal(largeRes.status, 413);

    // Unsupported method rejected with 405
    const getContact = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, { method: 'GET' }),
      {}
    );
    assert.equal(getContact.status, 405);

    // Edge CONTACT_RATE_LIMITER binding -> 429 + Retry-After
    const edgeLimited = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.244',
        },
        body: JSON.stringify(createValidPayload()),
      }),
      {
        CONTACT_RATE_LIMITER: {
          async limit() {
            return { success: false };
          },
        },
      }
    );
    assert.equal(edgeLimited.status, 429);
    assert.equal(edgeLimited.headers.get('Retry-After'), '60');

    // Per-isolate rate limiter blocks >8 requests from same IP
    for (let i = 0; i < 8; i++) {
      const okAttempt = await workerHandler.fetch(
        new Request(`${PROD_ORIGIN}/api/contact`, {
          method: 'POST',
          headers: {
            Origin: PROD_ORIGIN,
            'Content-Type': 'application/json',
            'CF-Connecting-IP': '198.51.100.245',
          },
          body: JSON.stringify({}),
        }),
        {}
      );
      assert.equal(okAttempt.status, 400);
    }
    const isolateLimited = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/contact`, {
        method: 'POST',
        headers: {
          Origin: PROD_ORIGIN,
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.245',
        },
        body: JSON.stringify({}),
      }),
      {}
    );
    assert.equal(isolateLimited.status, 429);
    assert.ok(isolateLimited.headers.get('Retry-After'));

    assert.equal(fetchCount, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('TEST 9 (Acceptance): /api/health reports accurate 200/503 status, handles HEAD/405, leaks zero credentials, and sends zero emails', async () => {
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  globalThis.fetch = (async () => {
    fetchCount += 1;
    return new Response('OK', { status: 200 });
  }) as typeof fetch;

  const savedEnv = {
    EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID,
    EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY,
    EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY,
  };

  try {
    const sentinelValues = [
      'service_sentinel_health',
      'template_sentinel_health',
      'pub_sentinel_health',
      'priv_sentinel_health',
    ];
    const workerHealthRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/health`, { method: 'GET' }),
      {
        EMAILJS_SERVICE_ID: sentinelValues[0],
        EMAILJS_TEMPLATE_ID: sentinelValues[1],
        EMAILJS_PUBLIC_KEY: sentinelValues[2],
        EMAILJS_PRIVATE_KEY: sentinelValues[3],
      }
    );
    assert.equal(workerHealthRes.status, 200);
    assert.equal(workerHealthRes.headers.get('Cache-Control'), 'no-store');
    const rawWorkerHealth = await workerHealthRes.text();
    for (const sentinel of sentinelValues) {
      assert.equal(rawWorkerHealth.includes(sentinel), false);
    }
    const workerHealth = JSON.parse(rawWorkerHealth) as {
      status: string;
      application: string;
      api: string;
      service: string;
      emailjs: {
        configured: boolean;
        serviceIdConfigured: boolean;
        templateIdConfigured: boolean;
        publicKeyConfigured: boolean;
        privateKeyConfigured: boolean;
        missing: string[];
      };
    };
    assert.equal(workerHealth.status, 'ok');
    assert.equal(workerHealth.application, 'ok');
    assert.equal(workerHealth.api, 'ok');
    assert.equal(workerHealth.emailjs.configured, true);
    assert.deepEqual(workerHealth.emailjs.missing, []);

    const workerHeadRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/health`, { method: 'HEAD' }),
      {
        EMAILJS_SERVICE_ID: sentinelValues[0],
        EMAILJS_TEMPLATE_ID: sentinelValues[1],
        EMAILJS_PUBLIC_KEY: sentinelValues[2],
      }
    );
    assert.equal(workerHeadRes.status, 200);
    assert.equal(workerHeadRes.headers.get('Cache-Control'), 'no-store');
    assert.equal(await workerHeadRes.text(), '');

    const workerDegradedRes = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/health`, { method: 'GET' }),
      {}
    );
    assert.equal(workerDegradedRes.status, 503);
    const degradedJson = (await workerDegradedRes.json()) as {
      status: string;
      emailjs: { configured: boolean; missing: string[] };
    };
    assert.equal(degradedJson.status, 'degraded');
    assert.equal(degradedJson.emailjs.configured, false);
    assert.deepEqual(degradedJson.emailjs.missing, [
      'EMAILJS_SERVICE_ID',
      'EMAILJS_TEMPLATE_ID',
      'EMAILJS_PUBLIC_KEY',
    ]);

    const workerPostHealth = await workerHandler.fetch(
      new Request(`${PROD_ORIGIN}/api/health`, { method: 'POST' }),
      {}
    );
    assert.equal(workerPostHealth.status, 405);

    // Serverless healthHandler parity check
    process.env.EMAILJS_SERVICE_ID = sentinelValues[0];
    process.env.EMAILJS_TEMPLATE_ID = sentinelValues[1];
    process.env.EMAILJS_PUBLIC_KEY = sentinelValues[2];
    process.env.EMAILJS_PRIVATE_KEY = sentinelValues[3];
    const nodeHealth = createMockNodeResponse();
    healthHandler(
      { method: 'GET', headers: { origin: PROD_ORIGIN } } as never,
      nodeHealth.res as never
    );
    assert.equal(nodeHealth.state.statusCode, 200);
    for (const sentinel of sentinelValues) {
      assert.equal(nodeHealth.state.body.includes(sentinel), false);
    }

    assert.equal(fetchCount, 0);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test('TEST 13 & TEST 14 (Acceptance): Zero Resend references/deps, single EmailJS REST mechanism, clean ContactForm & dist/ bundle', () => {
  const pkgJson = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')
  ) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const lockRaw = fs.readFileSync(path.join(REPO_ROOT, 'package-lock.json'), 'utf8');

  // TEST 13: Zero Resend packages or references
  assert.equal('resend' in (pkgJson.dependencies ?? {}), false);
  assert.equal('resend' in (pkgJson.devDependencies ?? {}), false);
  assert.equal(fs.existsSync(path.join(REPO_ROOT, 'node_modules', 'resend')), false);
  assert.equal(/\bresend\b/i.test(lockRaw), false);

  // TEST 14: Zero @emailjs/browser, single EmailJS REST mechanism, no siteConfig.emailjs
  assert.equal('@emailjs/browser' in (pkgJson.dependencies ?? {}), false);
  assert.equal('@emailjs/browser' in (pkgJson.devDependencies ?? {}), false);
  const emailjsScopeDir = path.join(REPO_ROOT, 'node_modules', '@emailjs');
  assert.equal(fs.existsSync(path.join(emailjsScopeDir, 'browser')), false);
  assert.deepEqual(fs.existsSync(emailjsScopeDir) ? fs.readdirSync(emailjsScopeDir) : [], []);
  assert.equal(lockRaw.includes('@emailjs/browser'), false);
  assert.equal('emailjs' in siteConfig, false);

  const sourceFiles = [
    path.join(REPO_ROOT, 'worker.ts'),
    path.join(REPO_ROOT, 'server.ts'),
    path.join(REPO_ROOT, 'wrangler.jsonc'),
    path.join(REPO_ROOT, '.env.example'),
    path.join(REPO_ROOT, 'README.md'),
    ...listFilesRecursive(path.join(REPO_ROOT, 'api')),
    ...listFilesRecursive(path.join(REPO_ROOT, 'src')),
  ].filter((filePath) => !filePath.endsWith('.test.ts'));

  const emailjsEndpointHolders: string[] = [];
  for (const filePath of sourceFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(REPO_ROOT, filePath);
    assert.equal(/\bresend\b/i.test(content), false, `Found Resend reference in ${rel}`);
    assert.equal(/RESEND_/i.test(content), false, `Found RESEND_* var in ${rel}`);
    assert.equal(/@emailjs\/browser/.test(content), false, `Found @emailjs/browser in ${rel}`);
    assert.equal(/VITE_EMAILJS_/.test(content), false, `Found VITE_EMAILJS_* in ${rel}`);
    assert.equal(
      /(?:^|[^A-Z_])CONTACT_EMAIL\s*=|\.(?:CONTACT_EMAIL)\b/.test(content),
      false,
      `Found CONTACT_EMAIL usage in ${rel}`
    );
    assert.equal(/service_1evejfv/.test(content), false, `Found stale service_1evejfv in ${rel}`);
    assert.equal(/IcM4GTDBqiX0LpwCf/.test(content), false, `Found stale key IcM4GTDBqiX0LpwCf in ${rel}`);

    if (/\.(ts|tsx|js|jsx)$/i.test(filePath) && content.includes('https://api.emailjs.com/api/v1.0/email/send')) {
      emailjsEndpointHolders.push(rel.replace(/\\/g, '/'));
    }
  }
  assert.deepEqual(emailjsEndpointHolders, ['src/lib/emailjsServer.ts']);

  // ContactForm.tsx structural & behavioral invariants
  const contactFormSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src', 'components', 'sections', 'ContactForm.tsx'),
    'utf8'
  );
  assert.ok(contactFormSrc.includes('siteConfig.contact.inquiryEndpoint'));
  assert.equal(contactFormSrc.includes('createPortal'), false);
  assert.equal(contactFormSrc.includes('isStaticHostApiUnavailable'), false);
  assert.equal(contactFormSrc.includes('contact-confirmation-popup'), false);
  assert.equal(contactFormSrc.includes('1150'), false);
  assert.ok(contactFormSrc.includes('lastSubmitTimestampRef'));
  assert.ok(contactFormSrc.includes('1500'));
  assert.ok(contactFormSrc.includes('response.status === 409'));
  assert.ok(contactFormSrc.includes('setFormData(INITIAL_FORM_DATA)'));
  assert.ok(contactFormSrc.includes('data.emailDispatched === true'));
  assert.ok(contactFormSrc.includes("trackConversionEvent('generate_lead'"));

  // Scan rebuilt dist/ when present
  const distDir = path.join(REPO_ROOT, 'dist');
  if (fs.existsSync(path.join(distDir, 'index.html'))) {
    const distFiles = listFilesRecursive(distDir).filter((f) =>
      /\.(js|mjs|css|html|json|txt|xml)$/i.test(f)
    );
    assert.ok(distFiles.length > 0);
    for (const distFile of distFiles) {
      const content = fs.readFileSync(distFile, 'utf8');
      const rel = path.relative(REPO_ROOT, distFile);
      assert.equal(/VITE_EMAILJS_/.test(content), false, `Found VITE_EMAILJS_ in ${rel}`);
      assert.equal(/@emailjs\/browser/.test(content), false, `Found @emailjs/browser in ${rel}`);
      assert.equal(/\bresend\b/i.test(content), false, `Found resend in ${rel}`);
      assert.equal(/service_1evejfv/.test(content), false, `Found service_1evejfv in ${rel}`);
      assert.equal(/IcM4GTDBqiX0LpwCf/.test(content), false, `Found IcM4GTDBqiX0LpwCf in ${rel}`);
    }
  }
});

test('Live server.ts HTTP smoke check on ephemeral port handles /api/health & /api/contact cleanly without sending emails', async () => {
  const port = await getFreePort();
  const tsxCli = path.join(REPO_ROOT, 'node_modules', 'tsx', 'dist', 'cli.mjs');
  const distExists = fs.existsSync(path.join(REPO_ROOT, 'dist', 'index.html'));

  let serverProc: ChildProcess | null = null;
  let startupLogs = '';

  try {
    serverProc = spawn(process.execPath, [tsxCli, 'server.ts'], {
      cwd: REPO_ROOT,
      env: {
        ...process.env,
        PORT: String(port),
        NODE_ENV: distExists ? 'production' : 'development',
        DISABLE_HMR: 'true',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`server.ts did not become ready within 15s. Logs: ${startupLogs}`));
      }, 15_000);

      const onData = (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        startupLogs += text;
        if (text.includes(`http://localhost:${port}`)) {
          clearTimeout(timeout);
          resolve();
        }
      };

      serverProc?.stdout?.on('data', onData);
      serverProc?.stderr?.on('data', onData);
      serverProc?.once('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error(`server.ts exited early with code ${code}. Logs: ${startupLogs}`));
      });
    });

    const baseUrl = `http://127.0.0.1:${port}`;

    // GET /api/health
    const getHealth = await fetch(`${baseUrl}/api/health`);
    assert.ok(getHealth.status === 200 || getHealth.status === 503);
    assert.equal(getHealth.headers.get('cache-control'), 'no-store');
    const healthJson = (await getHealth.json()) as {
      application: string;
      api: string;
      service: string;
      emailjs: { configured: boolean; missing: string[] };
    };
    assert.equal(healthJson.application, 'ok');
    assert.equal(healthJson.api, 'ok');
    assert.equal(healthJson.service, 'GrowthPilot Backend API');
    assert.equal(typeof healthJson.emailjs.configured, 'boolean');

    // HEAD /api/health
    const headHealth = await fetch(`${baseUrl}/api/health`, { method: 'HEAD' });
    assert.equal(headHealth.status, getHealth.status);
    assert.equal(await headHealth.text(), '');

    // POST /api/health -> 405
    const postHealth = await fetch(`${baseUrl}/api/health`, { method: 'POST' });
    assert.equal(postHealth.status, 405);

    // GET /api/contact -> 405
    const getContact = await fetch(`${baseUrl}/api/contact`, { method: 'GET' });
    assert.equal(getContact.status, 405);

    // POST /api/contact {} -> 400
    const emptyPostContact = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(emptyPostContact.status, 400);
    const emptyPostJson = (await emptyPostContact.json()) as {
      ok: boolean;
      errors?: Record<string, string>;
    };
    assert.equal(emptyPostJson.ok, false);
    assert.ok(emptyPostJson.errors?.name);
  } finally {
    await stopChildProcess(serverProc);
  }
});
