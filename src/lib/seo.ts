import { siteConfig } from '../data/siteConfig';
import { servicesData } from '../data/services';
import { faqsData } from '../data/faqs';
import { ServiceSlug, getServicePageBySlug } from '../data/servicePages';
import { ProjectRouteSlug, getProjectByRouteSlug } from '../data/projects';

export const AREA_SERVED_COUNTRIES = [
  'United States',
  'United Kingdom',
  'Australia',
  'Canada',
  'Ireland',
  'New Zealand',
  'India',
] as const;

function buildAreaServedSchema() {
  return AREA_SERVED_COUNTRIES.map((name) => ({
    '@type': 'Country',
    name,
  }));
}

/**
 * Normalizes a route path into a clean canonical URL without trailing slashes
 * (except for root "/") or query/hash fragments.
 */
export function buildCanonicalUrl(path: string, origin: string = siteConfig.domain): string {
  const cleanOrigin = (origin || siteConfig.domain).replace(/\/+$/, '');
  const rawPath = (path || '/').split('?')[0].split('#')[0].trim();
  if (!rawPath || rawPath === '/') {
    return `${cleanOrigin}/`;
  }
  const withLeadingSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const withoutTrailingSlash = withLeadingSlash.replace(/\/+$/, '');
  return `${cleanOrigin}${withoutTrailingSlash || '/'}`;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbSchema(
  items: BreadcrumbItem[],
  origin: string = siteConfig.domain
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, origin),
    })),
  };
}

export function buildOrganizationAndWebSiteSchema(
  origin: string = siteConfig.domain
): Record<string, unknown> {
  const baseUrl = buildCanonicalUrl('/', origin).replace(/\/$/, '');
  const sameAs = [
    siteConfig.socials.linkedin,
    siteConfig.socials.instagram,
    siteConfig.socials.facebook,
  ].filter(Boolean) as string[];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${baseUrl}/#service`,
        name: siteConfig.brandName,
        slogan: siteConfig.tagline,
        description:
          'Independent Google Ads management, PPC campaign optimization, conversion-focused landing pages, and GA4/GTM conversion tracking for international service businesses.',
        url: `${baseUrl}/`,
        logo: `${baseUrl}${siteConfig.assets.fullOriginalPng}`,
        image: `${baseUrl}${siteConfig.assets.ogImagePng}`,
        ...(siteConfig.contact.email ? { email: `mailto:${siteConfig.contact.email}` } : {}),
        ...(siteConfig.contact.phone ? { telephone: siteConfig.contact.phone } : {}),
        founder: {
          '@id': `${baseUrl}/#founder`,
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kolkata',
          addressRegion: 'West Bengal',
          addressCountry: 'IN',
        },
        areaServed: buildAreaServedSchema(),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        knowsAbout: [
          'Google Ads Management for Service Businesses',
          'Google Search Ads & PPC Campaign Optimization',
          'Google Ads for HVAC Companies',
          'Google Ads for Solar Installation Companies',
          'Google Ads for Dental Implant Clinics',
          'Google Ads for Epoxy Flooring Contractors',
          'Google Ads for Roofing and Plumbing Businesses',
          'Google Analytics 4 & Google Tag Manager Conversion Tracking',
          'Landing Page Conversion Rate Optimization',
        ],
      },
      {
        '@type': 'Person',
        '@id': `${baseUrl}/#founder`,
        name: 'Abhijit Roy',
        jobTitle: 'Google Ads Specialist',
        worksFor: {
          '@id': `${baseUrl}/#service`,
        },
        ...(siteConfig.socials.linkedin ? { sameAs: [siteConfig.socials.linkedin] } : {}),
        hasCredential: {
          '@type': 'EducationalOccupationalCredential',
          name: 'Google Analytics Certification',
          credentialCategory: 'certification',
          identifier: '201105118',
          recognizedBy: {
            '@type': 'Organization',
            name: 'Google',
          },
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: siteConfig.brandName,
        publisher: {
          '@id': `${baseUrl}/#service`,
        },
      },
    ],
  };
}

export function buildServicesStructuredData(
  origin: string = siteConfig.domain
): Record<string, unknown>[] {
  return [
    buildBreadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
      ],
      origin
    ),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'GrowthPilot Google Ads Management & Digital Growth Services',
      itemListElement: servicesData.map((s, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Service',
          name: s.title,
          description: s.fullDescription,
          provider: {
            '@type': 'Organization',
            name: siteConfig.brandName,
            url: buildCanonicalUrl('/', origin),
          },
          areaServed: buildAreaServedSchema(),
        },
      })),
    },
  ];
}

export function buildFaqStructuredData(
  origin: string = siteConfig.domain
): Record<string, unknown>[] {
  return [
    buildBreadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name: 'FAQs', path: '/faq' },
      ],
      origin
    ),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqsData.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];
}

export function buildServiceDetailStructuredData(
  slug: ServiceSlug,
  origin: string = siteConfig.domain
): Record<string, unknown>[] {
  const service = getServicePageBySlug(slug);
  const baseUrl = buildCanonicalUrl('/', origin).replace(/\/$/, '');
  const canonicalUrl = buildCanonicalUrl(service.path, origin);

  return [
    buildBreadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
        { name: service.shortTitle, path: service.path },
      ],
      origin
    ),
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${canonicalUrl}#service`,
      name: service.title,
      description: service.seoDescription,
      url: canonicalUrl,
      provider: {
        '@type': 'ProfessionalService',
        '@id': `${baseUrl}/#service`,
        name: siteConfig.brandName,
        url: `${baseUrl}/`,
      },
      areaServed: buildAreaServedSchema(),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: service.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];
}

export function buildProjectDetailStructuredData(
  routeSlug: ProjectRouteSlug,
  origin: string = siteConfig.domain
): Record<string, unknown>[] {
  const project = getProjectByRouteSlug(routeSlug);
  const canonicalUrl = buildCanonicalUrl(project.routePath, origin);
  const baseUrl = buildCanonicalUrl('/', origin).replace(/\/$/, '');

  return [
    buildBreadcrumbSchema(
      [
        { name: 'Home', path: '/' },
        { name: 'Projects', path: '/projects' },
        { name: project.shortTitle, path: project.routePath },
      ],
      origin
    ),
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      '@id': `${canonicalUrl}#blueprint`,
      name: project.title,
      description: project.seoDescription,
      url: canonicalUrl,
      creator: {
        '@type': 'ProfessionalService',
        '@id': `${baseUrl}/#service`,
        name: siteConfig.brandName,
        url: `${baseUrl}/`,
      },
    },
  ];
}

export function buildRouteStructuredData(
  path: string,
  origin: string = siteConfig.domain
): Record<string, unknown> | Record<string, unknown>[] | null {
  switch (path) {
    case '/':
      return buildOrganizationAndWebSiteSchema(origin);
    case '/services':
      return buildServicesStructuredData(origin);
    case '/services/website-design-development':
      return buildServiceDetailStructuredData('website-design-development', origin);
    case '/services/google-ads':
      return buildServiceDetailStructuredData('google-ads', origin);
    case '/services/conversion-optimization':
      return buildServiceDetailStructuredData('conversion-optimization', origin);
    case '/services/analytics-tracking':
      return buildServiceDetailStructuredData('analytics-tracking', origin);
    case '/services/digital-strategy':
      return buildServiceDetailStructuredData('digital-strategy', origin);
    case '/projects/apex-precision-engineering':
      return buildProjectDetailStructuredData('apex-precision-engineering', origin);
    case '/projects/veridian-specialist-clinic':
      return buildProjectDetailStructuredData('veridian-specialist-clinic', origin);
    case '/projects/northstar-commercial':
      return buildProjectDetailStructuredData('northstar-commercial', origin);
    case '/projects/solaris-commercial':
      return buildProjectDetailStructuredData('solaris-commercial', origin);
    case '/projects/vanguard-advisory':
      return buildProjectDetailStructuredData('vanguard-advisory', origin);
    case '/projects/atelier-architectural-systems':
      return buildProjectDetailStructuredData('atelier-architectural-systems', origin);
    case '/about':
      return buildBreadcrumbSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ],
        origin
      );
    case '/projects':
      return buildBreadcrumbSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' },
        ],
        origin
      );
    case '/contact':
      return buildBreadcrumbSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ],
        origin
      );
    case '/faq':
      return buildFaqStructuredData(origin);
    default:
      return null;
  }
}
