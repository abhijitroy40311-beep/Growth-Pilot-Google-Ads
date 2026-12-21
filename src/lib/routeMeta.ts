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

