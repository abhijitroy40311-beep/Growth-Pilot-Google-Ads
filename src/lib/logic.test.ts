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
import { shouldTrackLeadSubmission, trackConversionEvent } from './analytics';
import {
  CONSENT_STORAGE_KEY,
  buildConsentPreferences,
  hasOptionalConsent,
  readStoredConsent,
  toGoogleConsentState,
} from './consent';
import {
  GA4_EVENT_NAMES,
  isValidGa4MeasurementId,
  isValidGtmContainerId,
  resolveTrackingConfig,
  sanitizeEventParams,
} from './trackingConfig';
import { CANONICAL_ROUTE_META } from './routeMeta';
import { readEmailJsServerConfig, dispatchEmailJsRest } from './emailjsServer';
import {
  isAllowedOrigin,
  buildStrictCorsHeaders,
  createRateLimiter,
  createSubmissionDeduplicator,
  resolveRuntimeOrigins,
} from './apiSecurity';
import contactHandler from '../../api/contact';
import healthHandler from '../../api/health';
import workerHandler from '../../worker';
import { projectsData } from '../data/projects';
import { faqsData } from '../data/faqs';
import { siteConfig } from '../data/siteConfig';

test('siteConfig exposes connected API endpoints without client EmailJS config or private keys', () => {
  assert.equal('emailjs' in siteConfig, false);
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
    subject: 'Google Ads Audit Request',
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
  assert.equal(params.to_email, 'growthpilot.agency.global@gmail.com');
  assert.equal(params.subject, 'New GrowthPilot Website Enquiry');
  assert.equal(params.visitor_subject, 'Google Ads Audit Request');
  assert.equal(params.source, 'GrowthPilot Website');
  assert.equal(params.business_name, 'Meridian Precision Systems');
  assert.equal(params.service_of_interest, 'Website Design & Development');
  assert.equal(params.inquiry_id, 'GP-TEST-01');
  assert.ok(params.message.includes('Meridian Precision Systems'));
  assert.ok(params.message.includes('Source: GrowthPilot Website'));
  assert.ok(params.message.includes('Subject: Google Ads Audit Request'));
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
  assert.equal(all.length, 21);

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

test('readEmailJsServerConfig ignores VITE_EMAILJS_* and CONTACT_EMAIL and avoids hardcoded secrets', () => {
  const cfg = readEmailJsServerConfig({
    VITE_EMAILJS_SERVICE_ID: 'service_vite_ignored',
    VITE_EMAILJS_TEMPLATE_ID: 'template_vite_ignored',
    VITE_EMAILJS_PUBLIC_KEY: 'pub_vite_ignored',
    VITE_EMAILJS_PRIVATE_KEY: 'should_never_be_used',
    CONTACT_EMAIL: 'override-ignored@example.com',
    VITE_CONTACT_EMAIL: 'vite-override-ignored@example.com',
  });
  assert.equal(cfg.serviceId, '');
  assert.equal(cfg.templateId, '');
  assert.equal(cfg.publicKey, '');
  assert.equal(cfg.privateKey, '');
  assert.equal(cfg.recipientEmail, 'growthpilot.agency.global@gmail.com');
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
  assert.ok(missingRes.err?.includes('temporarily unavailable'));
  assert.equal(missingRes.err?.includes('EMAILJS_SERVICE_ID'), false);
  assert.equal(missingRes.err?.includes('EMAILJS_TEMPLATE_ID'), false);
  assert.equal(missingRes.err?.includes('EMAILJS_PUBLIC_KEY'), false);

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
  assert.equal(healthRes.headers.get('Cache-Control'), 'no-store');
  const healthBody = (await healthRes.json()) as {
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
      serviceId?: string;
      templateId?: string;
    };
  };
  assert.equal(healthBody.status, 'ok');
  assert.equal(healthBody.application, 'ok');
  assert.equal(healthBody.api, 'ok');
  assert.equal(healthBody.service, 'GrowthPilot Cloudflare Worker API');
  assert.equal(healthBody.emailjs.configured, true);
  assert.equal(healthBody.emailjs.serviceIdConfigured, true);
  assert.equal(healthBody.emailjs.templateIdConfigured, true);
  assert.equal(healthBody.emailjs.publicKeyConfigured, true);
  assert.equal(healthBody.emailjs.privateKeyConfigured, true);
  assert.deepEqual(healthBody.emailjs.missing, []);
  assert.equal('serviceId' in healthBody.emailjs, false);
  assert.equal('templateId' in healthBody.emailjs, false);

  const degradedHealthRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/health'),
    {
      EMAILJS_SERVICE_ID: 'service_test',
    }
  );
  assert.equal(degradedHealthRes.status, 503);
  const degradedHealthBody = (await degradedHealthRes.json()) as {
    status: string;
    emailjs: { configured: boolean; missing: string[] };
  };
  assert.equal(degradedHealthBody.status, 'degraded');
  assert.equal(degradedHealthBody.emailjs.configured, false);
  assert.deepEqual(degradedHealthBody.emailjs.missing, [
    'EMAILJS_TEMPLATE_ID',
    'EMAILJS_PUBLIC_KEY',
  ]);

  const badContactRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '198.51.100.1',
      },
      body: JSON.stringify({}),
    }),
    {}
  );
  assert.equal(badContactRes.status, 400);

  const missingEnvRes = await workerHandler.fetch(
    new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '198.51.100.2',
      },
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
  assert.equal(missingEnvJson.emailError.includes('EMAILJS_SERVICE_ID'), false);
  assert.ok(missingEnvJson.emailError.includes('temporarily unavailable'));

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

  const savedHealthEnv = {
    EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID,
    EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY,
    EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY,
  };

  try {
    process.env.EMAILJS_SERVICE_ID = 'service_health_test';
    process.env.EMAILJS_TEMPLATE_ID = 'template_health_test';
    process.env.EMAILJS_PUBLIC_KEY = 'pub_health_test';
    process.env.EMAILJS_PRIVATE_KEY = 'priv_health_test';

    const healthMock = createRes();
    healthHandler(
      { method: 'GET', headers: { origin: 'https://growthpilot-google-ads.agancy.workers.dev' } } as never,
      healthMock.res as never
    );
    assert.equal(healthMock.state.statusCode, 200);
    assert.equal(healthMock.state.headers['cache-control'], 'no-store');
    assert.equal(
      healthMock.state.headers['access-control-allow-origin'],
      'https://growthpilot-google-ads.agancy.workers.dev'
    );
    const healthJson = JSON.parse(healthMock.state.body) as {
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
        serviceId?: string;
        templateId?: string;
      };
    };
    assert.equal(healthJson.status, 'ok');
    assert.equal(healthJson.application, 'ok');
    assert.equal(healthJson.api, 'ok');
    assert.equal(healthJson.service, 'GrowthPilot Serverless API');
    assert.equal(healthJson.emailjs.configured, true);
    assert.equal(healthJson.emailjs.serviceIdConfigured, true);
    assert.equal(healthJson.emailjs.templateIdConfigured, true);
    assert.equal(healthJson.emailjs.publicKeyConfigured, true);
    assert.equal(healthJson.emailjs.privateKeyConfigured, true);
    assert.deepEqual(healthJson.emailjs.missing, []);
    assert.equal('serviceId' in healthJson.emailjs, false);
    assert.equal('templateId' in healthJson.emailjs, false);

    delete process.env.EMAILJS_PUBLIC_KEY;
    const degradedHealthMock = createRes();
    healthHandler(
      { method: 'GET', headers: { origin: 'https://growthpilot-google-ads.agancy.workers.dev' } } as never,
      degradedHealthMock.res as never
    );
    assert.equal(degradedHealthMock.state.statusCode, 503);
    const degradedJson = JSON.parse(degradedHealthMock.state.body) as {
      status: string;
      emailjs: { configured: boolean; missing: string[] };
    };
    assert.equal(degradedJson.status, 'degraded');
    assert.equal(degradedJson.emailjs.configured, false);
    assert.deepEqual(degradedJson.emailjs.missing, ['EMAILJS_PUBLIC_KEY']);
  } finally {
    for (const [key, value] of Object.entries(savedHealthEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  }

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


test('validateContactForm handles subject, message alias, non-string types, CRLF stripping, nested-tag XSS, and length limits', () => {
  // message fallback alias when projectGoals is absent
  const aliasRes = validateContactForm({
    name: 'Priya\r\nSharma',
    businessName: 'Apex Dental Studio',
    email: 'priya@apexdental.example',
    serviceOfInterest: 'Google Ads Management',
    subject: 'Implant\nCampaign\r\nInquiry',
    message: 'Looking to generate high-intent dental implant consultations across London.',
    consent: true,
  });
  assert.equal(aliasRes.valid, true);
  assert.equal(aliasRes.sanitized.name, 'Priya Sharma');
  assert.equal(aliasRes.sanitized.subject, 'Implant Campaign Inquiry');
  assert.equal(
    aliasRes.sanitized.projectGoals,
    'Looking to generate high-intent dental implant consultations across London.'
  );

  // Non-string runtime types fail cleanly with field errors (never TypeError)
  const nonStringRes = validateContactForm({
    name: 12345 as unknown as string,
    businessName: { org: 'Bad' } as unknown as string,
    email: ['bad@example.com'] as unknown as string,
    serviceOfInterest: true as unknown as string,
    projectGoals: 999 as unknown as string,
    consent: true,
  });
  assert.equal(nonStringRes.valid, false);
  assert.ok(nonStringRes.errors.name);
  assert.ok(nonStringRes.errors.businessName);
  assert.ok(nonStringRes.errors.email);
  assert.ok(nonStringRes.errors.serviceOfInterest);
  assert.ok(nonStringRes.errors.projectGoals);

  // Nested-tag XSS bypass and event handler / URI vectors rejected
  const nestedXss = validateContactForm({
    name: 'Alex Morgan',
    businessName: 'Summit HVAC',
    email: 'alex@summithvac.example',
    serviceOfInterest: 'Google Ads Management',
    projectGoals: 'Hello <scr<script>ipt>alert(1)</script> we need more HVAC leads.',
    consent: true,
  });
  assert.equal(nestedXss.valid, false);
  assert.ok(nestedXss.errors.projectGoals);

  const handlerXss = validateContactForm({
    name: 'Alex <img src=x onerror=alert(1)>',
    businessName: 'Summit HVAC',
    email: 'alex@summithvac.example',
    serviceOfInterest: 'Google Ads Management',
    projectGoals: 'javascript:alert(document.cookie) and more project goals here.',
    consent: true,
  });
  assert.equal(handlerXss.valid, false);
  assert.ok(handlerXss.errors.name);
  assert.ok(handlerXss.errors.projectGoals);

  // Tag stripping runs before min-length checks
  const strippedTooShort = validateContactForm({
    name: 'Alex Morgan',
    businessName: 'Summit HVAC',
    email: 'alex@summithvac.example',
    serviceOfInterest: 'Google Ads Management',
    projectGoals: '<p><b>Too short!</b></p>',
    consent: true,
  });
  assert.equal(strippedTooShort.valid, false);
  assert.ok(strippedTooShort.errors.projectGoals);

  // Length limits enforced on email, websiteUrl, serviceOfInterest, projectBudget, subject
  const tooLong = validateContactForm({
    name: 'A'.repeat(101),
    businessName: 'B'.repeat(121),
    email: `${'e'.repeat(245)}@example.com`,
    websiteUrl: `https://example.com/${'p'.repeat(490)}`,
    serviceOfInterest: 'S'.repeat(151),
    projectBudget: 'P'.repeat(101),
    subject: 'J'.repeat(161),
    projectGoals: 'G'.repeat(2501),
    consent: true,
  });
  assert.equal(tooLong.valid, false);
  assert.ok(tooLong.errors.name);
  assert.ok(tooLong.errors.businessName);
  assert.ok(tooLong.errors.email);
  assert.ok(tooLong.errors.websiteUrl);
  assert.ok(tooLong.errors.serviceOfInterest);
  assert.ok(tooLong.errors.projectBudget);
  assert.ok(tooLong.errors.subject);
  assert.ok(tooLong.errors.projectGoals);
});

test('createSubmissionDeduplicator handles in-flight locks, 60s success dedup, and failure release', () => {
  const dedup = createSubmissionDeduplicator({ windowMs: 60_000, maxEntries: 3 });
  const keys = ['id:GP-DEDUP-1', 'fp:1.2.3.4|a@b.com|Ads|Goals'];

  assert.equal(dedup.tryAcquire(keys, 1000), true);
  // Concurrent duplicate blocked while in-flight
  assert.equal(dedup.tryAcquire(keys, 1100), false);

  // Failure releases in-flight lock so retry succeeds
  dedup.release(keys);
  assert.equal(dedup.tryAcquire(keys, 1200), true);

  // Committed success blocks duplicates within 60s window
  dedup.commitSuccess(keys, 1300);
  assert.equal(dedup.tryAcquire(['id:GP-DEDUP-1'], 30_000), false);
  assert.equal(dedup.tryAcquire(['fp:1.2.3.4|a@b.com|Ads|Goals'], 30_000), false);

  // Allowed again after 60s window expires
  assert.equal(dedup.tryAcquire(keys, 61_300), true);
  dedup.reset();
});

test('workerHandler & contactHandler enforce TEST 2-5 (400), TEST 6 (502/429), TEST 7 (409 dedup), TEST 8 (honeypot), and HEAD /api/health', async () => {
  const originalFetch = globalThis.fetch;
  const savedEnv = {
    EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID,
    EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY,
    EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY,
  };

  try {
    // HEAD /api/health matches status & headers of GET with empty body (200 and 503)
    const headOk = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/health', { method: 'HEAD' }),
      {
        EMAILJS_SERVICE_ID: 'service_head',
        EMAILJS_TEMPLATE_ID: 'template_head',
        EMAILJS_PUBLIC_KEY: 'pub_head',
      }
    );
    assert.equal(headOk.status, 200);
    assert.equal(headOk.headers.get('Cache-Control'), 'no-store');
    assert.equal(await headOk.text(), '');

    const headDegraded = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/health', { method: 'HEAD' }),
      {}
    );
    assert.equal(headDegraded.status, 503);
    assert.equal(await headDegraded.text(), '');

    const methodNotAllowedHealth = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/health', { method: 'POST' }),
      {}
    );
    assert.equal(methodNotAllowedHealth.status, 405);

    const nodeHeadMock = createMockNodeResponse();
    delete process.env.EMAILJS_SERVICE_ID;
    healthHandler(
      { method: 'HEAD', headers: { origin: 'https://growthpilot-google-ads.agancy.workers.dev' } } as never,
      nodeHeadMock.res as never
    );
    assert.equal(nodeHeadMock.state.statusCode, 503);
    assert.equal(nodeHeadMock.state.headers['cache-control'], 'no-store');
    assert.equal(nodeHeadMock.state.body, '');

    // TEST 2-5: missing name, missing email, invalid email, missing message, and non-string runtime type
    const invalidCases = [
      {
        businessName: 'Summit HVAC',
        email: 'a@b.example',
        serviceOfInterest: 'Google Ads',
        projectGoals: 'Looking to generate qualified enquiries.',
        consent: true,
      },
      {
        name: 'Alex Rivera',
        businessName: 'Summit HVAC',
        serviceOfInterest: 'Google Ads',
        projectGoals: 'Looking to generate qualified enquiries.',
        consent: true,
      },
      {
        name: 'Alex Rivera',
        businessName: 'Summit HVAC',
        email: 'not-an-email',
        serviceOfInterest: 'Google Ads',
        projectGoals: 'Looking to generate qualified enquiries.',
        consent: true,
      },
      {
        name: 'Alex Rivera',
        businessName: 'Summit HVAC',
        email: 'a@b.example',
        serviceOfInterest: 'Google Ads',
        consent: true,
      },
      {
        name: { bad: true },
        businessName: 'Summit HVAC',
        email: 'a@b.example',
        serviceOfInterest: 'Google Ads',
        projectGoals: 'Looking to generate qualified enquiries.',
        consent: true,
      },
    ];

    for (let i = 0; i < invalidCases.length; i++) {
      const invalidRes = await workerHandler.fetch(
        new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
          method: 'POST',
          headers: {
            Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
            'Content-Type': 'application/json',
            'CF-Connecting-IP': `198.51.100.${50 + i}`,
          },
          body: JSON.stringify(invalidCases[i]),
        }),
        {}
      );
      assert.equal(invalidRes.status, 400);
    }

    // TEST 8: Honeypot blocked with HTTP 400
    const honeypotRes = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
        method: 'POST',
        headers: {
          Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.60',
        },
        body: JSON.stringify({
          name: 'Bot',
          businessName: 'Bot Co',
          email: 'bot@example.com',
          serviceOfInterest: 'Google Ads',
          projectGoals: 'Automated spam inquiry message here.',
          consent: true,
          honeypot: 'http://spam.example',
        }),
      }),
      {}
    );
    assert.equal(honeypotRes.status, 400);

    // TEST 6 & TEST 7: Upstream 429 propagation + lock release, then 502 with secret redaction + lock release, then 201 + 409 dedup
    let fetchCalls = 0;
    const workerEnv = {
      EMAILJS_SERVICE_ID: 'service_pv7vtwj',
      EMAILJS_TEMPLATE_ID: 'template_a1gp7od',
      EMAILJS_PUBLIC_KEY: 'hetm9beKsULoWnyEO',
      EMAILJS_PRIVATE_KEY: 'super_secret_private_key_123',
    };
    const dedupPayload = {
      name: 'Jordan Lee',
      businessName: 'Northstar Solar',
      email: 'jordan@northstarsolar.example',
      serviceOfInterest: 'Google Ads Management',
      projectGoals: 'Need qualified residential solar installation leads in Austin.',
      consent: true,
      inquiryId: 'GP-DEDUP-WORKER-1',
    };

    // Invalid payload with same inquiryId does NOT poison dedup
    const preInvalidRes = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
        method: 'POST',
        headers: {
          Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.61',
        },
        body: JSON.stringify({ ...dedupPayload, email: 'invalid-email' }),
      }),
      workerEnv
    );
    assert.equal(preInvalidRes.status, 400);

    // Upstream 429 propagates 429 + Retry-After and releases dedup lock
    globalThis.fetch = (async () => {
      fetchCalls += 1;
      return new Response('Too many requests', { status: 429, headers: { 'Retry-After': '7' } });
    }) as typeof fetch;

    const upstream429Res = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
        method: 'POST',
        headers: {
          Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.61',
        },
        body: JSON.stringify(dedupPayload),
      }),
      workerEnv
    );
    assert.equal(upstream429Res.status, 429);
    assert.equal(upstream429Res.headers.get('Retry-After'), '7');

    // Upstream 502 redacts accidental privateKey echo and releases dedup lock
    globalThis.fetch = (async () => {
      fetchCalls += 1;
      return new Response('Upstream error super_secret_private_key_123', { status: 500 });
    }) as typeof fetch;

    const upstream502Res = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
        method: 'POST',
        headers: {
          Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.61',
        },
        body: JSON.stringify(dedupPayload),
      }),
      workerEnv
    );
    assert.equal(upstream502Res.status, 502);
    const upstream502Json = (await upstream502Res.json()) as { emailError: string };
    assert.equal(upstream502Json.emailError.includes('super_secret_private_key_123'), false);

    // Retry succeeds (201) and subsequent duplicate returns 409 without invoking fetch again
    globalThis.fetch = (async () => {
      fetchCalls += 1;
      return new Response('OK', { status: 200 });
    }) as typeof fetch;

    const okRes = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
        method: 'POST',
        headers: {
          Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.61',
        },
        body: JSON.stringify(dedupPayload),
      }),
      workerEnv
    );
    assert.equal(okRes.status, 201);
    const okJson = (await okRes.json()) as Record<string, unknown>;
    assert.equal(okJson.ok, true);
    assert.equal(okJson.emailDispatched, true);
    assert.equal('emailjsServiceId' in okJson, false);
    assert.equal('emailjsTemplateId' in okJson, false);
    const callsBeforeDup = fetchCalls;

    const dupRes = await workerHandler.fetch(
      new Request('https://growthpilot-google-ads.agancy.workers.dev/api/contact', {
        method: 'POST',
        headers: {
          Origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '198.51.100.61',
        },
        body: JSON.stringify(dedupPayload),
      }),
      workerEnv
    );
    assert.equal(dupRes.status, 409);
    assert.equal(fetchCalls, callsBeforeDup);

    // contactHandler also enforces 409 dedup on duplicate submission without double fetch
    process.env.EMAILJS_SERVICE_ID = 'service_pv7vtwj';
    process.env.EMAILJS_TEMPLATE_ID = 'template_a1gp7od';
    process.env.EMAILJS_PUBLIC_KEY = 'hetm9beKsULoWnyEO';
    process.env.EMAILJS_PRIVATE_KEY = 'priv_contact_test';

    const nodeOk = createMockNodeResponse();
    await contactHandler(
      {
        method: 'POST',
        headers: {
          origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'x-forwarded-for': '198.51.100.62',
        },
        body: { ...dedupPayload, inquiryId: 'GP-DEDUP-NODE-1' },
      } as never,
      nodeOk.res as never
    );
    assert.equal(nodeOk.state.statusCode, 201);
    const nodeCallsBeforeDup = fetchCalls;

    const nodeDup = createMockNodeResponse();
    await contactHandler(
      {
        method: 'POST',
        headers: {
          origin: 'https://growthpilot-google-ads.agancy.workers.dev',
          'x-forwarded-for': '198.51.100.62',
        },
        body: { ...dedupPayload, inquiryId: 'GP-DEDUP-NODE-1' },
      } as never,
      nodeDup.res as never
    );
    assert.equal(nodeDup.state.statusCode, 409);
    assert.equal(fetchCalls, nodeCallsBeforeDup);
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

test('readStoredConsent validates schema strictly and rejects malformed values', () => {
  assert.equal(readStoredConsent(null), null);
  assert.equal(readStoredConsent(''), null);
  assert.equal(readStoredConsent('{not-json'), null);
  assert.equal(
    readStoredConsent(
      JSON.stringify({
        version: 2,
        necessary: true,
        analytics: true,
        advertising: true,
        updatedAt: '2026-12-29T00:00:00.000Z',
      })
    ),
    null
  );
  assert.equal(
    readStoredConsent(
      JSON.stringify({
        version: 1,
        necessary: false,
        analytics: true,
        advertising: true,
        updatedAt: '2026-12-29T00:00:00.000Z',
      })
    ),
    null
  );

  const valid = buildConsentPreferences(true, false, '2026-12-29T00:00:00.000Z');
  assert.deepEqual(readStoredConsent(JSON.stringify(valid)), valid);
});

test('toGoogleConsentState and hasOptionalConsent map all four consent combinations accurately', () => {
  assert.equal(hasOptionalConsent(null), false);
  assert.deepEqual(toGoogleConsentState(null), {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  const none = buildConsentPreferences(false, false);
  assert.equal(hasOptionalConsent(none), false);
  assert.deepEqual(toGoogleConsentState(none), {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  const analyticsOnly = buildConsentPreferences(true, false);
  assert.equal(hasOptionalConsent(analyticsOnly), true);
  assert.deepEqual(toGoogleConsentState(analyticsOnly), {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  const adsOnly = buildConsentPreferences(false, true);
  assert.equal(hasOptionalConsent(adsOnly), true);
  assert.deepEqual(toGoogleConsentState(adsOnly), {
    analytics_storage: 'denied',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
  });

  const all = buildConsentPreferences(true, true);
  assert.equal(hasOptionalConsent(all), true);
  assert.deepEqual(toGoogleConsentState(all), {
    analytics_storage: 'granted',
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
  });
});

test('trackConversionEvent blocks pre-consent and rejected-consent events without queueing for replay', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const store = new Map<string, string>();
  const dataLayer: Record<string, unknown>[] = [];
  const gtagCalls: unknown[][] = [];

  (globalThis as { window?: unknown }).window = {
    location: { pathname: '/contact' },
    dataLayer,
    gtag: (...args: unknown[]) => {
      gtagCalls.push(args);
    },
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
  };

  try {
    // 1. No choice yet -> blocked
    assert.equal(
      trackConversionEvent('generate_lead', { inquiry_id: 'GP-CONSENT-TEST-1' }),
      false
    );
    assert.equal(trackConversionEvent('phone_click'), false);
    assert.equal(dataLayer.length, 0);
    assert.equal(gtagCalls.length, 0);

    // 2. Rejected non-essential -> blocked
    store.set(CONSENT_STORAGE_KEY, JSON.stringify(buildConsentPreferences(false, false)));
    assert.equal(
      trackConversionEvent('generate_lead', { inquiry_id: 'GP-CONSENT-TEST-1' }),
      false
    );
    assert.equal(trackConversionEvent('whatsapp_click'), false);
    assert.equal(dataLayer.length, 0);
    assert.equal(gtagCalls.length, 0);

    // 2b. Advertising-only consent (analytics denied) -> analytics events still blocked
    store.set(CONSENT_STORAGE_KEY, JSON.stringify(buildConsentPreferences(false, true)));
    assert.equal(
      trackConversionEvent('generate_lead', { inquiry_id: 'GP-CONSENT-TEST-1' }),
      false
    );
    assert.equal(trackConversionEvent('email_click'), false);
    assert.equal(dataLayer.length, 0);
    assert.equal(gtagCalls.length, 0);

    // 3. Later granted -> previous inquiryId was NOT queued and does NOT replay automatically,
    //    and a fresh call with the same ID can fire once (never duplicated).
    store.set(CONSENT_STORAGE_KEY, JSON.stringify(buildConsentPreferences(true, false)));
    assert.equal(dataLayer.length, 0);

    assert.equal(
      trackConversionEvent('generate_lead', {
        inquiry_id: 'GP-CONSENT-TEST-1',
        service_of_interest: 'Google Ads Management',
      }),
      true
    );
    assert.equal(dataLayer.length, 1);
    assert.equal(dataLayer[0].event, 'generate_lead');
    // GTM-first architecture: events push once to dataLayer, never duplicated via gtag('event')
    assert.equal(gtagCalls.length, 0);

    // Duplicate lead ID is still blocked
    assert.equal(
      trackConversionEvent('generate_lead', { inquiry_id: 'GP-CONSENT-TEST-1' }),
      false
    );
    assert.equal(dataLayer.length, 1);
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  }
});

test('trackingConfig validates GTM/GA4 IDs strictly and strips PII keys from event payloads', () => {
  assert.equal(isValidGtmContainerId(''), false);
  assert.equal(isValidGtmContainerId('CONTAINER_ID'), false);
  assert.equal(isValidGtmContainerId('GTM-AB12CD'), true);
  assert.equal(isValidGa4MeasurementId(''), false);
  assert.equal(isValidGa4MeasurementId('MEASUREMENT_ID'), false);
  assert.equal(isValidGa4MeasurementId('G-AB12CD34EF'), true);

  const defaultCfg = resolveTrackingConfig({});
  assert.equal(defaultCfg.isGtmConfigured, true);
  assert.equal(defaultCfg.isGa4Configured, true);
  assert.equal(defaultCfg.gtmContainerId, 'GTM-P4L6CBRS');
  assert.equal(defaultCfg.ga4MeasurementId, 'G-WJ9SXQ6J0D');

  const populatedCfg = resolveTrackingConfig({
    VITE_GTM_CONTAINER_ID: 'GTM-NEW1234',
    VITE_GA4_MEASUREMENT_ID: 'G-NEW123456',
  });
  assert.equal(populatedCfg.isGtmConfigured, true);
  assert.equal(populatedCfg.isGa4Configured, true);
  assert.equal(populatedCfg.gtmContainerId, 'GTM-NEW1234');
  assert.equal(populatedCfg.ga4MeasurementId, 'G-NEW123456');

  const safe = sanitizeEventParams({
    event_category: 'lead',
    inquiry_id: 'GP-SAFE-01',
    name: 'Alice Secret',
    email: 'alice@example.com',
    phone: '+91 9999999999',
    message: 'Confidential message',
    projectGoals: 'Secret goals',
    service_of_interest: 'Google Ads Management',
  });
  assert.equal(safe.inquiry_id, 'GP-SAFE-01');
  assert.equal(safe.service_of_interest, 'Google Ads Management');
  assert.equal('name' in safe, false);
  assert.equal('email' in safe, false);
  assert.equal('phone' in safe, false);
  assert.equal('message' in safe, false);
  assert.equal('projectGoals' in safe, false);

  assert.equal(GA4_EVENT_NAMES.generateLead, 'generate_lead');
  assert.equal(GA4_EVENT_NAMES.phoneClick, 'phone_click');
  assert.equal(GA4_EVENT_NAMES.whatsappClick, 'whatsapp_click');
  assert.equal(GA4_EVENT_NAMES.emailClick, 'email_click');
  assert.equal(GA4_EVENT_NAMES.appointmentInquiryClick, 'appointment_inquiry_click');
});
