import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateContactForm,
  isValidOptionalUrl,
  buildEmailJsTemplateParams,
  buildWhatsAppContactUrl,
  isValidSubmissionReceipt,
  resolveThankYouReceipt,
  isStaticHostApiUnavailable,
  normalizeClientInquiryId,
  normalizeSubmittedAt,
} from './validation';
import { filterProjects, filterFAQs, resolveJourneyStage } from './filterLogic';
import {
  easeInOutCubic,
  resolveDeviceViewportMode,
  calculateScrollTargetY,
} from './scrollLogic';
import { buildCanonicalUrl, buildBreadcrumbSchema } from './seo';
import { shouldTrackLeadSubmission } from './analytics';
import { CANONICAL_ROUTE_META } from './routeMeta';
import { readEmailJsServerConfig, dispatchEmailJsRest } from './emailjsServer';
import {
  isAllowedOrigin,
  buildStrictCorsHeaders,
  createRateLimiter,
  resolveRuntimeOrigins,
} from './apiSecurity';
import contactHandler from '../../api/contact';
import healthHandler from '../../api/health';
import workerHandler from '../../worker';
import { projectsData } from '../data/projects';
import { faqsData } from '../data/faqs';
import { siteConfig } from '../data/siteConfig';

test('siteConfig exposes connected API endpoints without private keys', () => {
  assert.equal('privateKey' in siteConfig.emailjs, false);
  assert.equal(siteConfig.contact.inquiryEndpoint, '/api/contact');
  assert.equal(siteConfig.contact.healthEndpoint, '/api/health');
  assert.equal(siteConfig.contact.email, 'growthpilot.agency.global@gmail.com');
});

test('validateContactForm rejects empty submission with accessible error messages', () => {
  const result = validateContactForm({});
  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.businessName);
  assert.ok(result.errors.email);
  assert.ok(result.errors.serviceOfInterest);
  assert.ok(result.errors.projectGoals);
  assert.ok(result.errors.consent);
});

test('validateContactForm accepts valid inquiry and trims fields', () => {
  const result = validateContactForm({
    name: '  Aarav Mehta  ',
    businessName: '  Meridian Precision Systems ',
    email: 'aarav@meridiansystems.com',
    phone: '+1 (555) 234-5678',
    websiteUrl: 'meridiansystems.com',
    serviceOfInterest: 'Website Design & Development',
    projectBudget: '$5,000 – $10,000',
    projectGoals: 'We want to redesign our B2B website and track RFQ enquiries properly.',
    consent: true,
    honeypot: '',
  });
  assert.equal(result.valid, true);
  assert.equal(Object.keys(result.errors).length, 0);
  assert.equal(result.sanitized.name, 'Aarav Mehta');
  assert.equal(result.sanitized.businessName, 'Meridian Precision Systems');
});

test('buildEmailJsTemplateParams formats all client inquiry fields for EmailJS', () => {
  const validation = validateContactForm({
    name: 'Aarav Mehta',
    businessName: 'Meridian Precision Systems',
    email: 'aarav@meridiansystems.com',
    serviceOfInterest: 'Website Design & Development',
    projectGoals: 'We want to redesign our B2B website and track RFQ enquiries properly.',
    consent: true,
  });
  const params = buildEmailJsTemplateParams(
    validation.sanitized,
    'GP-TEST-01',
    '2026-10-21T10:50:00.000Z'
  );
  assert.equal(params.from_name, 'Aarav Mehta');
  assert.equal(params.from_email, 'aarav@meridiansystems.com');
  assert.equal(params.reply_to, 'aarav@meridiansystems.com');
  assert.equal(params.business_name, 'Meridian Precision Systems');
  assert.equal(params.service_of_interest, 'Website Design & Development');
  assert.equal(params.inquiry_id, 'GP-TEST-01');
  assert.ok(params.message.includes('Meridian Precision Systems'));
});

test('validateContactForm blocks honeypot spam submissions', () => {
  const result = validateContactForm({
    name: 'Bot User',
    businessName: 'Bot Co',
    email: 'bot@example.com',
    serviceOfInterest: 'Digital Strategy',
    projectGoals: 'Automated spam message that is long enough.',
    consent: true,
    honeypot: 'http://spam-link.example',
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.honeypot);
});

test('isValidOptionalUrl validates optional URLs accurately', () => {
  assert.equal(isValidOptionalUrl(''), true);
  assert.equal(isValidOptionalUrl('https://growthpilot.agency'), true);
  assert.equal(isValidOptionalUrl('example.com/services'), true);
  assert.equal(isValidOptionalUrl('not a url'), false);
});

test('filterProjects filters by category and search query accurately', () => {
  const all = filterProjects(projectsData, 'All');
  assert.equal(all.length, projectsData.length);

  const webOnly = filterProjects(projectsData, 'Website Architecture');
  assert.ok(webOnly.length >= 1);
  assert.ok(webOnly.every((p) => p.category === 'Website Architecture'));

  const searched = filterProjects(projectsData, 'All', 'Veridian');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'demo-veridian-clinic');
});

test('filterFAQs filters by category and search query accurately', () => {
  const all = filterFAQs(faqsData, 'All');
  assert.equal(all.length, 10);

  const adsFaqs = filterFAQs(faqsData, 'All', 'Google Ads');
  assert.ok(adsFaqs.length >= 1);
});

test('resolveJourneyStage maps scroll progress 0..1 across all 7 stages', () => {
  const start = resolveJourneyStage(0);
  assert.equal(start.stageIndex, 1);
  assert.equal(start.id, 'hero');

  const mid = resolveJourneyStage(0.5);
  assert.equal(mid.stageIndex, 4);
  assert.equal(mid.id, 'process');

  const end = resolveJourneyStage(1);
  assert.equal(end.stageIndex, 7);
  assert.equal(end.id, 'contact');
});

test('easeInOutCubic smoothly interpolates 0..1 with symmetric midpoint', () => {
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.ok(easeInOutCubic(0.25) < 0.25);
  assert.ok(easeInOutCubic(0.75) > 0.75);
});

test('resolveDeviceViewportMode classifies mobile, tablet, and desktop widths', () => {
  assert.equal(resolveDeviceViewportMode(390), 'mobile');
  assert.equal(resolveDeviceViewportMode(768), 'tablet');
  assert.equal(resolveDeviceViewportMode(1024), 'tablet');
  assert.equal(resolveDeviceViewportMode(1280), 'desktop');
  assert.equal(resolveDeviceViewportMode(1440), 'desktop');
});

test('calculateScrollTargetY compensates for sticky navbar and clamps to bounds', () => {
  assert.equal(calculateScrollTargetY(500, 200, 76, 3000), 624);
  assert.equal(calculateScrollTargetY(20, 0, 76, 3000), 0);
  assert.equal(calculateScrollTargetY(2500, 1000, 76, 3000), 3000);
});

test('buildWhatsAppContactUrl formats E.164 digits and encodes message cleanly', () => {
  const withPhone = buildWhatsAppContactUrl('+91 (98765) 43210', 'Hello GrowthPilot!');
  assert.equal(withPhone, 'https://wa.me/919876543210?text=Hello%20GrowthPilot!');

  const tenDigitIndian = buildWhatsAppContactUrl('+91 8777202487', 'Hello GrowthPilot!');
  assert.equal(tenDigitIndian, 'https://wa.me/918777202487?text=Hello%20GrowthPilot!');

  const withoutPhone = buildWhatsAppContactUrl(null, 'Quick inquiry');
  assert.equal(withoutPhone, 'https://wa.me/?text=Quick%20inquiry');
});

test('resolveThankYouReceipt blocks direct unsubmitted access and failed deliveries, accepting dispatched receipts', () => {
  assert.equal(resolveThankYouReceipt(null, null), null);
  assert.equal(resolveThankYouReceipt(undefined, '{invalid-json'), null);
  assert.equal(isValidSubmissionReceipt({ inquiryId: 'INVALID' }), false);

  const failedReceipt = {
    inquiryId: 'GP-M9XYZ-0000',
    submittedAt: '2026-10-24T04:00:00.000Z',
    emailDispatched: false,
    emailError: 'EmailJS (service_test / template_test): Gmail_API: Invalid grant.',
    emailjsServiceId: 'service_test',
    message: 'Delivery failed.',
    summary: {
      name: 'Aarav Mehta',
      businessName: 'Meridian Precision Systems',
      email: 'aarav@meridiansystems.com',
      serviceOfInterest: 'Website Design & Development',
    },
  };
  assert.equal(isValidSubmissionReceipt(failedReceipt), false);
  assert.equal(resolveThankYouReceipt(failedReceipt, null), null);

  const validReceipt = {
    inquiryId: 'GP-M9XYZ-1234',
    submittedAt: '2026-10-24T04:00:00.000Z',
    emailDispatched: true,
    emailjsServiceId: 'service_9efxkwk',
    message: 'Thank you. Your project inquiry has been sent.',
    summary: {
      name: 'Aarav Mehta',
      businessName: 'Meridian Precision Systems',
      email: 'aarav@meridiansystems.com',
      serviceOfInterest: 'Website Design & Development',
    },
  };

  assert.equal(isValidSubmissionReceipt(validReceipt), true);
  assert.deepEqual(resolveThankYouReceipt(validReceipt, null), validReceipt);
  assert.deepEqual(
    resolveThankYouReceipt(null, JSON.stringify(validReceipt)),
    validReceipt
  );
});

test('buildCanonicalUrl normalizes trailing slashes, query parameters, and hash fragments', () => {
  const origin = 'https://growthpilot-google-ads.agancy.workers.dev';
  assert.equal(buildCanonicalUrl('/', origin), 'https://growthpilot-google-ads.agancy.workers.dev/');
  assert.equal(
    buildCanonicalUrl('/services/', origin),
    'https://growthpilot-google-ads.agancy.workers.dev/services'
  );
  assert.equal(
    buildCanonicalUrl('/projects?utm_source=google#top', origin),
    'https://growthpilot-google-ads.agancy.workers.dev/projects'
  );
  assert.equal(
    buildCanonicalUrl('about/', `${origin}/`),
    'https://growthpilot-google-ads.agancy.workers.dev/about'
  );
});

test('buildBreadcrumbSchema generates valid Schema.org BreadcrumbList with 1-indexed positions', () => {
  const schema = buildBreadcrumbSchema(
    [
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
      { name: 'Projects', path: '/projects/' },
    ],
    'https://growthpilot-google-ads.agancy.workers.dev'
  );
  assert.equal(schema['@type'], 'BreadcrumbList');
  const items = schema.itemListElement as Array<Record<string, unknown>>;
  assert.equal(items.length, 3);
  assert.equal(items[0].position, 1);
  assert.equal(items[0].item, 'https://growthpilot-google-ads.agancy.workers.dev/');
  assert.equal(items[2].position, 3);
  assert.equal(
    items[2].item,
    'https://growthpilot-google-ads.agancy.workers.dev/projects'
  );
});

test('shouldTrackLeadSubmission deduplicates conversion events by inquiryId', () => {
  const trackerSet = new Set<string>();
  assert.equal(shouldTrackLeadSubmission('', trackerSet), false);
  assert.equal(shouldTrackLeadSubmission('INVALID-123', trackerSet), false);
  assert.equal(shouldTrackLeadSubmission('GP-LEAD-001', trackerSet), true);
  // Duplicate call with same inquiryId must return false
  assert.equal(shouldTrackLeadSubmission('GP-LEAD-001', trackerSet), false);
  // Distinct inquiryId must return true
  assert.equal(shouldTrackLeadSubmission('GP-LEAD-002', trackerSet), true);
});

test('readEmailJsServerConfig ignores VITE_EMAILJS_PRIVATE_KEY and avoids hardcoded secrets', () => {
  const cfg = readEmailJsServerConfig({
    VITE_EMAILJS_PRIVATE_KEY: 'should_never_be_used',
  });
  assert.equal(cfg.serviceId, '');
  assert.equal(cfg.templateId, '');
  assert.equal(cfg.publicKey, '');
  assert.equal(cfg.privateKey, '');
});

test('dispatchEmailJsRest reports genuine success/failure without false 450ms timeout success', async () => {
  const validation = validateContactForm({
    name: 'Alex Morgan',
    businessName: 'Summit HVAC',
    email: 'alex@summithvac.example',
    serviceOfInterest: 'Google Ads & Performance Marketing',
    projectGoals: 'Looking to generate qualified residential HVAC installation enquiries.',
    consent: true,
  });
  const params = buildEmailJsTemplateParams(
    validation.sanitized,
    'GP-TEST-99',
    '2026-11-26T12:00:00.000Z'
  );

  // Incomplete config fails accurately
  const missingRes = await dispatchEmailJsRest({
    config: { serviceId: '', templateId: '', publicKey: '', privateKey: '', recipientEmail: '' },
    templateParams: params,
    origin: 'https://growthpilot-google-ads.agancy.workers.dev',
  });
  assert.equal(missingRes.sent, false);
  assert.ok(missingRes.err?.includes('incomplete'));
  assert.ok(missingRes.err?.includes('EMAILJS_SERVICE_ID'));
  assert.ok(missingRes.err?.includes('EMAILJS_TEMPLATE_ID'));
  assert.ok(missingRes.err?.includes('EMAILJS_PUBLIC_KEY'));

  // Slow (>500ms) genuine failure must return sent: false with EmailJS error
  const failRes = await dispatchEmailJsRest({
    config: {
      serviceId: 'service_test',
      templateId: 'template_test',
      publicKey: 'pub_test',
      privateKey: '',
      recipientEmail: 'growthpilot.agency.global@gmail.com',
    },
    templateParams: params,
    origin: 'https://growthpilot-google-ads.agancy.workers.dev',
    timeoutMs: 2000,
    fetchImpl: (async () => {
      await new Promise((r) => setTimeout(r, 500));
      return new Response('Gmail_API: Invalid grant.', { status: 412 });
    }) as typeof fetch,
  });
  assert.equal(failRes.sent, false);
  assert.ok(failRes.err?.includes('Gmail_API: Invalid grant.'));

  // Slow (>500ms) genuine 200 OK returns sent: true
  const okRes = await dispatchEmailJsRest({
    config: {
      serviceId: 'service_test',
      templateId: 'template_test',
      publicKey: 'pub_test',
      privateKey: 'priv_test',
      recipientEmail: 'growthpilot.agency.global@gmail.com',
    },
    templateParams: params,
    origin: 'https://growthpilot-google-ads.agancy.workers.dev',
    timeoutMs: 2000,
    fetchImpl: (async () => {
      await new Promise((r) => setTimeout(r, 500));
      return new Response('OK', { status: 200 });
    }) as typeof fetch,
  });
  assert.equal(okRes.sent, true);
  assert.equal(okRes.err, null);
});

test('CANONICAL_ROUTE_META includes /faq, marks /thank-you noindex, and excludes redirect aliases', () => {
  const paths = CANONICAL_ROUTE_META.map((r) => r.path);
  assert.ok(paths.includes('/faq'));
  assert.equal(paths.includes('/faqs'), false);
  assert.equal(paths.includes('/work'), false);
  assert.equal(paths.includes('/about-us'), false);
  assert.equal(paths.includes('/contact-us'), false);
  assert.equal(paths.includes('/dental-implant-marketing'), false);

  const thankYou = CANONICAL_ROUTE_META.find((r) => r.path === '/thank-you');
  assert.equal(thankYou?.noindex, true);
  assert.equal(thankYou?.sitemap, undefined);
});

test('Cloudflare workerHandler serves /api/health, /api/contact, 301 redirects, and delegates static assets', async () => {
  const healthRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/health'),
    {
      EMAILJS_SERVICE_ID: 'service_test',
      EMAILJS_TEMPLATE_ID: 'template_test',
      EMAILJS_PUBLIC_KEY: 'pub_test',
      EMAILJS_PRIVATE_KEY: 'priv_test',
    }
  );
  assert.equal(healthRes.status, 200);
  const healthBody = (await healthRes.json()) as {
    status: string;
    emailjs: { configured: boolean; privateKeyConfigured: boolean };
  };
  assert.equal(healthBody.status, 'ok');
  assert.equal(healthBody.emailjs.configured, true);
  assert.equal(healthBody.emailjs.privateKeyConfigured, true);

  const badContactRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }),
    {}
  );
  assert.equal(badContactRes.status, 400);

  const missingEnvRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alex Rivera',
        businessName: 'Summit HVAC',
        email: 'alex@summithvac.example',
        serviceOfInterest: 'Google Ads & Performance Marketing',
        projectGoals: 'Looking to scale residential HVAC enquiries cleanly.',
        consent: true,
      }),
    }),
    {}
  );
  assert.equal(missingEnvRes.status, 502);
  const missingEnvJson = (await missingEnvRes.json()) as {
    ok: boolean;
    emailDispatched: boolean;
    emailError: string;
  };
  assert.equal(missingEnvJson.ok, false);
  assert.equal(missingEnvJson.emailDispatched, false);
  assert.ok(missingEnvJson.emailError.includes('EMAILJS_SERVICE_ID'));

  const redirectRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/work/'),
    {}
  );
  assert.equal(redirectRes.status, 301);
  assert.equal(
    redirectRes.headers.get('location'),
    'https://growthpilot-google-ads.agancy.workers.dev/projects'
  );

  for (const oldPath of ['/dental-implant-marketing', '/dental-implant-marketing/']) {
    const dentalRedirectRes = await workerHandler.fetch(
      new Request(`https://growthpilot-google-ads.agancy.workers.dev${oldPath}`),
      {}
    );
    assert.equal(dentalRedirectRes.status, 301);
    assert.equal(
      dentalRedirectRes.headers.get('location'),
      'https://growthpilot-google-ads.agancy.workers.dev/services'
    );
  }

  let assetsCalled = false;
  const assetRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/services'),
    {
      ASSETS: {
        async fetch() {
          assetsCalled = true;
          return new Response('<html></html>', { status: 200 });
        },
      },
    }
  );
  assert.equal(assetsCalled, true);
  assert.equal(assetRes.status, 200);
});

test('apiSecurity restricts CORS to approved origins and bounds sliding-window rate limiter', () => {
  assert.equal(isAllowedOrigin('https://growthpilot-google-ads.agancy.workers.dev'), true);
  assert.equal(isAllowedOrigin('https://growthpilot-google-ads.agancy.workers.dev'), true);
  assert.equal(isAllowedOrigin('http://localhost:3000'), true);
  assert.equal(isAllowedOrigin('https://evil.example'), false);
  assert.equal(isAllowedOrigin(undefined), false);

  const goodCors = buildStrictCorsHeaders('https://growthpilot-google-ads.agancy.workers.dev', 'POST, OPTIONS');
  assert.equal(goodCors['Access-Control-Allow-Origin'], 'https://growthpilot-google-ads.agancy.workers.dev');
  assert.equal(goodCors.Vary, 'Origin');

  const badCors = buildStrictCorsHeaders('https://evil.example', 'POST, OPTIONS');
  assert.equal('Access-Control-Allow-Origin' in badCors, false);

  const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
  assert.equal(limiter.check('1.2.3.4', 1000).allowed, true);
  assert.equal(limiter.check('1.2.3.4', 2000).allowed, true);
  const blocked = limiter.check('1.2.3.4', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
  assert.equal(limiter.check('1.2.3.4', 62_000).allowed, true);
});

test('workerHandler enforces strict CORS, distributed rate limit binding, and 64KB payload limits', async () => {
  const corsReject = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
      method: 'POST',
      headers: {
        Origin: 'https://untrusted.example',
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '198.51.100.10',
      },
      body: JSON.stringify({}),
    }),
    {}
  );
  assert.equal(corsReject.status, 403);
  assert.equal(corsReject.headers.get('Access-Control-Allow-Origin'), null);

  const edgeThrottled = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
      method: 'POST',
      headers: {
        Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '198.51.100.11',
      },
      body: JSON.stringify({}),
    }),
    {
      CONTACT_RATE_LIMITER: {
        async limit() {
          return { success: false };
        },
      },
    }
  );
  assert.equal(edgeThrottled.status, 429);
  assert.equal(edgeThrottled.headers.get('Retry-After'), '60');

  const oversized = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
      method: 'POST',
      headers: {
        Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '198.51.100.12',
      },
      body: JSON.stringify({ padding: 'x'.repeat(70_000) }),
    }),
    {}
  );
  assert.equal(oversized.status, 413);
});

test('Vercel contactHandler & healthHandler enforce CORS, 413 size limit, and 429 throttling', async () => {
  const createRes = () => {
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
  };

  const healthMock = createRes();
  healthHandler(
    { method: 'GET', headers: { origin: 'https://growthpilot-google-ads.agancy.workers.dev' } } as never,
    healthMock.res as never
  );
  assert.equal(healthMock.state.statusCode, 200);
  assert.equal(
    healthMock.state.headers['access-control-allow-origin'],
    'https://growthpilot-google-ads.agancy.workers.dev'
  );

  const badCors = createRes();
  await contactHandler(
    {
      method: 'POST',
      headers: { origin: 'https://untrusted.example', 'x-forwarded-for': '198.51.100.20' },
      body: {},
    } as never,
    badCors.res as never
  );
  assert.equal(badCors.state.statusCode, 403);
  assert.equal(badCors.state.headers['access-control-allow-origin'], undefined);

  const oversized = createRes();
  await contactHandler(
    {
      method: 'POST',
      headers: {
        origin: 'https://growthpilot-google-ads.agancy.workers.dev',
        'x-forwarded-for': '198.51.100.21',
      },
      body: { projectGoals: 'y'.repeat(70_000) },
    } as never,
    oversized.res as never
  );
  assert.equal(oversized.state.statusCode, 413);

  for (let i = 0; i < 8; i++) {
    const r = createRes();
    await contactHandler(
      {
        method: 'POST',
        headers: {
          origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'x-forwarded-for': '198.51.100.22',
        },
        body: {},
      } as never,
      r.res as never
    );
    assert.equal(r.state.statusCode, 400);
  }
  const throttled = createRes();
  await contactHandler(
    {
      method: 'POST',
      headers: {
        origin: 'https://growthpilot-google-ads.agancy.workers.dev',
        'x-forwarded-for': '198.51.100.22',
      },
      body: {},
    } as never,
    throttled.res as never
  );
  assert.equal(throttled.state.statusCode, 429);
  assert.ok(throttled.state.headers['retry-after']);
});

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

test('isStaticHostApiUnavailable detects 404/405 and 2xx HTML SPA fallbacks only', () => {
  assert.equal(isStaticHostApiUnavailable(404, ''), true);
  assert.equal(isStaticHostApiUnavailable(404, 'text/html'), true);
  assert.equal(isStaticHostApiUnavailable(405, 'application/json'), true);
  assert.equal(isStaticHostApiUnavailable(200, 'text/html; charset=utf-8'), true);
  assert.equal(isStaticHostApiUnavailable(200, 'TEXT/HTML'), true);

  assert.equal(isStaticHostApiUnavailable(200, 'application/json'), false);
  assert.equal(isStaticHostApiUnavailable(502, 'text/html'), false);
  assert.equal(isStaticHostApiUnavailable(500, 'text/html'), false);
  assert.equal(isStaticHostApiUnavailable(403, 'text/html'), false);
});

test('normalizeClientInquiryId and normalizeSubmittedAt preserve valid values and sanitize invalid inputs', () => {
  assert.equal(normalizeClientInquiryId('GP-TEST-01'), 'GP-TEST-01');
  assert.equal(normalizeClientInquiryId('GP-M9XYZ-1234'), 'GP-M9XYZ-1234');
  assert.equal(normalizeClientInquiryId('GP-LEAD-001'), 'GP-LEAD-001');
  assert.equal(normalizeClientInquiryId('  GP-TEST-01  '), 'GP-TEST-01');

  const invalidIds: unknown[] = [
    '',
    null,
    undefined,
    'INVALID-123',
    'GP-ab',
    'GP-BAD!CHARS',
    `GP-${'A'.repeat(45)}`,
  ];
  for (const invalid of invalidIds) {
    const generated = normalizeClientInquiryId(invalid);
    assert.match(generated, /^GP-[A-Za-z0-9-]{3,40}$/);
    assert.notEqual(generated, invalid);
  }

  assert.equal(normalizeSubmittedAt('2026-10-21T10:50:00.000Z'), '2026-10-21T10:50:00.000Z');
  assert.equal(normalizeSubmittedAt('  2026-12-04T14:30:00Z  '), '2026-12-04T14:30:00Z');

  const oversizedDate = `2026-10-21T10:50:00.${'0'.repeat(50)}Z`;
  assert.ok(oversizedDate.length > 64);
  for (const invalidDate of ['', '   ', 'not-a-date', null, undefined, oversizedDate]) {
    const normalized = normalizeSubmittedAt(invalidDate);
    assert.ok(!Number.isNaN(Date.parse(normalized)));
    assert.match(normalized, /^\d{4}-\d{2}-\d{2}T/);
    assert.notEqual(normalized, invalidDate);
  }
});

test('resolveRuntimeOrigins normalizes bare Vercel hostnames and blocks Host/X-Forwarded-Host spoofing', async () => {
  assert.equal(isAllowedOrigin('https://growthpilot-google-ads.agancy.workers.dev'), true);
  assert.equal(isAllowedOrigin('https://growthpilot-google-ads.agancy.workers.dev'), true);

  const resolved = resolveRuntimeOrigins({
    env: {
      VERCEL_URL: 'preview-123.vercel.app',
      VERCEL_BRANCH_URL: 'branch-main.vercel.app',
      VERCEL_PROJECT_PRODUCTION_URL: 'growthpilot-prod.vercel.app',
    },
  });
  assert.ok(resolved.allowedOrigins.includes('https://preview-123.vercel.app'));
  assert.ok(resolved.allowedOrigins.includes('https://branch-main.vercel.app'));
  assert.ok(resolved.allowedOrigins.includes('https://growthpilot-prod.vercel.app'));
  assert.ok(resolved.allowedOrigins.includes('https://growthpilot-google-ads.agancy.workers.dev'));
  assert.ok(resolved.allowedOrigins.includes('https://growthpilot-google-ads.agancy.workers.dev'));
  assert.equal(resolved.outboundOrigin, 'https://growthpilot-prod.vercel.app');

  const spoofedContact = createMockNodeResponse();
  await contactHandler(
    {
      method: 'POST',
      headers: {
        origin: 'https://evil.example',
        host: 'evil.example',
        'x-forwarded-host': 'evil.example',
        'x-forwarded-for': '198.51.100.30',
      },
      body: {},
    } as never,
    spoofedContact.res as never
  );
  assert.equal(spoofedContact.state.statusCode, 403);
  assert.equal(spoofedContact.state.headers['access-control-allow-origin'], undefined);

  const spoofedHealthOptions = createMockNodeResponse();
  healthHandler(
    {
      method: 'OPTIONS',
      headers: {
        origin: 'https://evil.example',
        host: 'evil.example',
        'x-forwarded-host': 'evil.example',
      },
    } as never,
    spoofedHealthOptions.res as never
  );
  assert.equal(spoofedHealthOptions.state.statusCode, 403);
  assert.equal(spoofedHealthOptions.state.headers['access-control-allow-origin'], undefined);
});

test('contactHandler returns 400 when @vercel/node lazy req.body getter throws SyntaxError on malformed JSON', async () => {
  const mockRes = createMockNodeResponse();
  const malformedReq = {
    method: 'POST',
    headers: {
      origin: 'https://growthpilot-google-ads.agancy.workers.dev',
      'x-forwarded-for': '198.51.100.31',
    },
  };
  Object.defineProperty(malformedReq, 'body', {
    get() {
      throw new SyntaxError('Unexpected token } in JSON at position 10');
    },
  });

  await contactHandler(malformedReq as never, mockRes.res as never);
  assert.equal(mockRes.state.statusCode, 400);
  const parsed = JSON.parse(mockRes.state.body) as { ok: boolean; message: string };
  assert.equal(parsed.ok, false);
  assert.equal(parsed.message, 'Invalid JSON request payload.');
});

test('workerHandler and contactHandler propagate EmailJS Gmail_API Invalid grant as HTTP 502 diagnostic', async () => {
  const expectedMessage =
    'We could not deliver your inquiry email automatically right now. Please use WhatsApp or your Email App below to send your brief directly.';
  const expectedDiagnostic =
    'EmailJS (service_1evejfv / template_a1gp7od): Gmail_API: Invalid grant. Please reconnect your Gmail account';

  const validPayload = {
    name: 'Alex Rivera',
    businessName: 'Summit HVAC',
    email: 'alex@summithvac.example',
    serviceOfInterest: 'Google Ads & Performance Marketing',
    projectGoals: 'Looking to scale residential HVAC enquiries cleanly.',
    consent: true,
    inquiryId: 'GP-TEST-502',
    submittedAt: '2026-12-04T14:30:00.000Z',
  };

  const originalFetch = globalThis.fetch;
  const savedEnv = {
    EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID,
    EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY,
    EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY,
  };

  globalThis.fetch = (async () =>
    new Response('Gmail_API: Invalid grant. Please reconnect your Gmail account', {
      status: 412,
    })) as typeof fetch;

  try {
    const workerRes = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
        method: 'POST',
        headers: {
          Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.40',
        },
        body: JSON.stringify(validPayload),
      }),
      {
        EMAILJS_SERVICE_ID: 'service_1evejfv',
        EMAILJS_TEMPLATE_ID: 'template_a1gp7od',
        EMAILJS_PUBLIC_KEY: 'pub_test_synthetic',
        EMAILJS_PRIVATE_KEY: 'priv_test_synthetic',
      }
    );
    assert.equal(workerRes.status, 502);
    const workerBody = (await workerRes.json()) as {
      ok: boolean;
      emailDispatched: boolean;
      message: string;
      emailError: string;
    };
    assert.equal(workerBody.ok, false);
    assert.equal(workerBody.emailDispatched, false);
    assert.equal(workerBody.message, expectedMessage);
    assert.equal(workerBody.emailError, expectedDiagnostic);

    process.env.EMAILJS_SERVICE_ID = 'service_1evejfv';
    process.env.EMAILJS_TEMPLATE_ID = 'template_a1gp7od';
    process.env.EMAILJS_PUBLIC_KEY = 'pub_test_synthetic';
    process.env.EMAILJS_PRIVATE_KEY = 'priv_test_synthetic';

    const vercelRes = createMockNodeResponse();
    await contactHandler(
      {
        method: 'POST',
        headers: {
          origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'x-forwarded-for': '198.51.100.41',
        },
        body: validPayload,
      } as never,
      vercelRes.res as never
    );
    assert.equal(vercelRes.state.statusCode, 502);
    const vercelBody = JSON.parse(vercelRes.state.body) as {
      ok: boolean;
      emailDispatched: boolean;
      message: string;
      emailError: string;
    };
    assert.equal(vercelBody.ok, false);
    assert.equal(vercelBody.emailDispatched, false);
    assert.equal(vercelBody.message, expectedMessage);
    assert.equal(vercelBody.emailError, expectedDiagnostic);
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of Object.entries(savedEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }
});

