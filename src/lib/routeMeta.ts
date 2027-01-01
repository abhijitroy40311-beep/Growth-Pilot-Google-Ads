export interface RouteMetaEntry {
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
  sitemap?: {
    changefreq: 'weekly' | 'monthly' | 'yearly';
    priority: string;
  };
}

export const SITE_CANONICAL_DOMAIN = 'https://growthpilot-google-ads.agancy.workers.dev';

export const CANONICAL_ROUTE_META: RouteMetaEntry[] = [
  {
    path: '/',
    title: 'Google Ads Specialist for Service Businesses | GrowthPilot',
    description:
      'Google Ads specialist helping HVAC, solar, dental, roofing, and plumbing businesses across the US, UK, AU, CA, IE, NZ, and India get qualified enquiries.',
    sitemap: { changefreq: 'weekly', priority: '1.0' },
  },
  {
    path: '/services',
    title: 'Google Ads Management & PPC Services | GrowthPilot',
    description:
      'Google Ads management, PPC optimization, conversion-focused landing pages, and GA4/GTM tracking built for service businesses targeting qualified leads.',
    sitemap: { changefreq: 'weekly', priority: '0.95' },
  },
  {
    path: '/services/website-design-development',
    title: 'Website Design & Development for Service Businesses | GrowthPilot',
    description:
      'Responsive business websites and conversion-focused Google Ads landing pages with contact forms, WhatsApp routing, technical SEO, and fast performance.',
    sitemap: { changefreq: 'weekly', priority: '0.9' },
  },
  {
    path: '/services/google-ads',
    title: 'Google Ads Management & PPC Optimization | GrowthPilot',
    description:
      'Independent Google Ads management, account audits, keyword research, search campaigns, ad copy, bidding optimization, and conversion-focused reporting.',
    sitemap: { changefreq: 'weekly', priority: '0.9' },
  },
  {
    path: '/services/conversion-optimization',
    title: 'Conversion Rate Optimization (CRO) for Service Sites | GrowthPilot',
    description:
      'Improve landing page clarity, calls to action, contact forms, mobile experience, and lead-generation journeys to convert more existing traffic.',
    sitemap: { changefreq: 'weekly', priority: '0.9' },
  },
  {
    path: '/services/analytics-tracking',
    title: 'GA4, GTM & Google Ads Conversion Tracking | GrowthPilot',
    description:
      'Clean Google Analytics 4, Google Tag Manager, Google Ads conversion tracking, event deduplication, consent-aware measurement, and Looker Studio reporting.',
    sitemap: { changefreq: 'weekly', priority: '0.9' },
  },
  {
    path: '/services/digital-strategy',
    title: 'Paid Search & Digital Acquisition Strategy | GrowthPilot',
    description:
      'Business and market research, audience and search intent analysis, marketing channel planning, budget allocation, and measurement roadmaps.',
    sitemap: { changefreq: 'weekly', priority: '0.9' },
  },
  {
    path: '/about',
    title: 'About Abhijit Roy | Google Ads Specialist | GrowthPilot',
    description:
      'Meet Abhijit Roy, an independent Google Ads specialist delivering transparent paid search, landing page CRO, and GA4 tracking without agency handoffs.',
    sitemap: { changefreq: 'monthly', priority: '0.85' },
  },
  {
    path: '/projects',
    title: 'Google Ads & Landing Page Funnel Blueprints | GrowthPilot',
    description:
      'Explore clearly labeled demonstration architectures for Google Ads campaigns, lead-generation landing pages, CRO, and GA4 conversion tracking blueprints.',
    sitemap: { changefreq: 'weekly', priority: '0.85' },
  },
  {
    path: '/projects/apex-precision-engineering',
    title: 'Apex Precision Engineering — B2B Enquiry Blueprint | GrowthPilot',
    description:
      'Reference B2B manufacturing website architecture featuring capability matrices, multi-step RFQ enquiry flows, mobile usability, and GA4 event tracking.',
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    path: '/projects/veridian-specialist-clinic',
    title: 'Veridian Specialist Clinic — Local Search Funnel Blueprint | GrowthPilot',
    description:
      'Concept showcase of a message-matched local search landing page with consultation timeline, mobile phone/WhatsApp routing, and GTM tracking.',
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    path: '/projects/northstar-commercial',
    title: 'Northstar Commercial — Google Ads Blueprint | GrowthPilot',
    description:
      'Reference Google Ads search campaign and attribution blueprint covering intent segmentation, negative keywords, UTM capture, and GA4 events.',
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    path: '/projects/solaris-commercial',
    title: 'Solaris Commercial — Enquiry Flow CRO Blueprint | GrowthPilot',
    description:
      'Demo architecture showing a readiness checklist, installation milestones, technical FAQ, property assessment form, and step completion tracking.',
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    path: '/projects/vanguard-advisory',
    title: 'Vanguard Advisory — GA4 & GTM Architecture Blueprint | GrowthPilot',
    description:
      'Reference analytics blueprint covering GTM naming taxonomy, custom GA4 events, consent-aware tag firing, DebugView QA, and attribution reporting.',
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    path: '/projects/atelier-architectural-systems',
    title: 'Atelier Architectural Systems — Modular Web Blueprint | GrowthPilot',
    description:
      'Concept showcase featuring a filterable system catalog, project-stage inquiry routing, accessible navigation, structured metadata, and interaction tracking.',
    sitemap: { changefreq: 'monthly', priority: '0.8' },
  },
  {
    path: '/contact',
    title: 'Contact Abhijit Roy | Google Ads Specialist | GrowthPilot',
    description:
      'Request a direct Google Ads, landing page, and GA4/GTM tracking review from Abhijit Roy. Serving service businesses across 7 markets with 1–2 day reply.',
    sitemap: { changefreq: 'monthly', priority: '0.9' },
  },
  {
    path: '/faq',
    title: 'Google Ads Management & Tracking FAQs | GrowthPilot',
    description:
      'Clear answers on GrowthPilot Google Ads management, pricing approach, campaign ownership, landing pages, timelines, and GA4/GTM conversion tracking.',
    sitemap: { changefreq: 'monthly', priority: '0.75' },
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy — GrowthPilot',
    description:
      'Learn how GrowthPilot collects, uses, stores, and protects personal information when you visit our website or submit a project enquiry.',
    sitemap: { changefreq: 'yearly', priority: '0.3' },
  },
  {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions — GrowthPilot',
    description:
      'Terms and conditions governing the use of the GrowthPilot website, demonstration architectures, and project inquiries.',
    sitemap: { changefreq: 'yearly', priority: '0.3' },
  },
  {
    path: '/thank-you',
    title: 'Thank You — GrowthPilot | Project Inquiry Received',
    description:
      'Thank you for submitting your project inquiry to GrowthPilot. Your brief has been delivered and will be reviewed within 1–2 business days.',
    noindex: true,
  },
];

export function getRouteMetaByPath(path: string): RouteMetaEntry | undefined {
  return CANONICAL_ROUTE_META.find((entry) => entry.path === path);
}

