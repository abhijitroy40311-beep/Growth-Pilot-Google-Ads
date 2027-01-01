export type ProjectCategory =
  | 'All'
  | 'Website Architecture'
  | 'Landing Pages & CRO'
  | 'Performance Marketing'
  | 'Analytics & Strategy';

export type ProjectRouteSlug =
  | 'apex-precision-engineering'
  | 'veridian-specialist-clinic'
  | 'northstar-commercial'
  | 'solaris-commercial'
  | 'vanguard-advisory'
  | 'atelier-architectural-systems';

export interface ProjectExecutionStep {
  number: string;
  phase: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  routeSlug: ProjectRouteSlug;
  routePath: `/projects/${ProjectRouteSlug}`;
  number: string;
  title: string;
  shortTitle: string;
  statusLabel: 'Demo Architecture' | 'Concept Showcase' | 'Reference Blueprint';
  industry: string;
  category: Exclude<ProjectCategory, 'All'>;
  servicesDelivered: string[];
  toolsAndDisciplines: string[];
  summary: string;
  objective: string;
  challenge: string;
  approach: string;
  considerations: string[];
  keyFeatures: string[];
  measurementPlan: string[];
  executionSteps: ProjectExecutionStep[];
  seoTitle: string;
  seoDescription: string;
  previewTheme: {
    accentFrom: string;
    accentTo: string;
    layoutType:
      | 'split-funnel'
      | 'search-architecture'
      | 'analytics-schema'
      | 'service-platform'
      | 'b2b-portal'
      | 'local-lead-engine';
  };
  featured: boolean;
}

/**
 * Clearly labeled demo and reference architectures.
 * No fabricated client engagements, testimonials, revenue, conversions, or ROAS figures.
 */
export const projectsData: ProjectItem[] = [
  {
    id: 'demo-apex-industrial',
    slug: 'apex-precision-engineering-demo',
    routeSlug: 'apex-precision-engineering',
    routePath: '/projects/apex-precision-engineering',
    number: '01',
    title: 'Apex Precision Engineering — B2B Enquiry Platform',
    shortTitle: 'Apex Precision Engineering',
    statusLabel: 'Demo Architecture',
    industry: 'Industrial & B2B Manufacturing',
    category: 'Website Architecture',
    servicesDelivered: [
      'Website Design & Development',
      'Conversion Optimization',
      'Analytics & Tracking',
    ],
    toolsAndDisciplines: [
      'Website Architecture',
      'Responsive Frontend',
      'Multi-Step RFQ Form',
      'Google Analytics 4',
      'Google Tag Manager',
      'Technical SEO Foundations',
    ],
    summary:
      'A reference B2B website architecture designed to organize complex technical capabilities into a clear specification-to-RFQ enquiry flow.',
    objective:
      'Enable technical buyers to evaluate capabilities, materials, and tolerances quickly and submit structured Request-for-Quote (RFQ) enquiries without digging through PDFs.',
    challenge:
      'Technical buyers often leave industrial websites when capability specifications are buried in PDFs or when requesting a quote requires navigating vague contact pages.',
    approach:
      'Structured the information architecture around buyer intent: clear capability matrices, scannable tolerance specifications, and a guided Request-for-Quote (RFQ) form with event tracking.',
    considerations: [
      'Clear hierarchy separating capabilities, material specs, and RFQ fields',
      'Mobile usability for engineers and procurement teams reviewing on phones',
      'Separating form initiation from genuinely completed RFQ submissions',
    ],
    keyFeatures: [
      'Structured capability & material specification matrix',
      'Multi-step technical RFQ enquiry form with file/spec fields',
      'Mobile-responsive engineering catalog layout',
      'GA4 event triggers on specification downloads and form steps',
    ],
    measurementPlan: [
      'RFQ form initiation vs. completion tracking in GA4',
      'Capability category engagement depth via GTM scroll triggers',
      'Direct phone and email click attribution by landing page',
    ],
    executionSteps: [
      {
        number: '01',
        phase: 'Research',
        description:
          'Map how procurement teams evaluate tolerances, materials, and lead times before requesting quotes.',
      },
      {
        number: '02',
        phase: 'Planning',
        description:
          'Organize capabilities into scannable categories paired with a guided multi-step RFQ structure.',
      },
      {
        number: '03',
        phase: 'Architecture',
        description:
          'Build the responsive engineering catalog layout, specification matrix, and validated quote workflow.',
      },
      {
        number: '04',
        phase: 'Measurement',
        description:
          'Instrument GA4 and GTM events for specification downloads, form steps, phone clicks, and email clicks.',
      },
    ],
    seoTitle: 'Apex Precision Engineering — B2B Enquiry Blueprint | GrowthPilot',
    seoDescription:
      'Reference B2B manufacturing website architecture featuring capability matrices, multi-step RFQ enquiry flows, mobile usability, and GA4 event tracking.',
    previewTheme: {
      accentFrom: '#1677FF',
      accentTo: '#08D9F5',
      layoutType: 'b2b-portal',
    },
    featured: true,
  },
  {
    id: 'demo-veridian-clinic',
    slug: 'veridian-specialist-clinic-demo',
    routeSlug: 'veridian-specialist-clinic',
    routePath: '/projects/veridian-specialist-clinic',
    number: '02',
    title: 'Veridian Specialist Clinic — Local Search & Booking Funnel',
    shortTitle: 'Veridian Specialist Clinic',
    statusLabel: 'Concept Showcase',
    industry: 'Healthcare & Professional Services',
    category: 'Landing Pages & CRO',
    servicesDelivered: [
      'Landing Pages',
      'Google Ads Structure',
      'Conversion Optimization',
    ],
    toolsAndDisciplines: [
      'Google Ads Structure',
      'Landing Page Design',
      'Mobile Phone & WhatsApp Routing',
      'Google Tag Manager',
      'UTM Source Attribution',
      'Structured Data Markup',
    ],
    summary:
      'A conversion-focused landing page and search campaign blueprint built for local appointment and consultation enquiries.',
    objective:
      'Align high-intent local search clicks directly with a dedicated consultation landing page offering clear expectations and frictionless mobile enquiry channels.',
    challenge:
      'Service businesses running search ads frequently lose prospective enquiries by sending high-intent visitors to a generic homepage with competing navigation links.',
    approach:
      'Designed a dedicated service landing architecture with immediate trust clarity, transparent consultation steps, mobile click-to-call / WhatsApp routing, and a low-friction callback request form.',
    considerations: [
      'Eliminating distracting navigation links on paid search landing pages',
      'Making phone, WhatsApp, and callback forms accessible on thumb-friendly mobile screens',
      'Preserving keyword-to-enquiry attribution cleanly across contact actions',
    ],
    keyFeatures: [
      'Message-matched hero section aligned with search intent',
      'Clear 3-step consultation expectation timeline',
      'Accessible mobile enquiry bar for phone, WhatsApp, and form booking',
      'Location and operating hours structured data markup',
    ],
    measurementPlan: [
      'GTM tracking for consultation form submissions',
      'Click-to-call and WhatsApp trigger tracking on mobile viewports',
      'Search keyword-to-enquiry source attribution via UTM capture',
    ],
    executionSteps: [
      {
        number: '01',
        phase: 'Research',
        description:
          'Review local search intent, patient/client consultation questions, and common booking hesitations.',
      },
      {
        number: '02',
        phase: 'Planning',
        description:
          'Design message-matched hero copy, a 3-step expectation timeline, and direct mobile contact pathways.',
      },
      {
        number: '03',
        phase: 'Architecture',
        description:
          'Structure the focused landing page, callback request form, WhatsApp routing, and local structured data.',
      },
      {
        number: '04',
        phase: 'Measurement',
        description:
          'Configure GTM form submission, click-to-call, WhatsApp click, and UTM attribution tracking.',
      },
    ],
    seoTitle: 'Veridian Specialist Clinic — Local Search Funnel Blueprint | GrowthPilot',
    seoDescription:
      'Concept showcase of a message-matched local search landing page with consultation timeline, mobile phone/WhatsApp routing, and GTM tracking.',
    previewTheme: {
      accentFrom: '#08D9F5',
      accentTo: '#00E6A8',
      layoutType: 'split-funnel',
    },
    featured: true,
  },
  {
    id: 'demo-northstar-logistics',
    slug: 'northstar-commercial-search-architecture',
    routeSlug: 'northstar-commercial',
    routePath: '/projects/northstar-commercial',
    number: '03',
    title: 'Northstar Commercial — Search Campaign & Attribution Blueprint',
    shortTitle: 'Northstar Commercial',
    statusLabel: 'Reference Blueprint',
    industry: 'Commercial Services & Logistics',
    category: 'Performance Marketing',
    servicesDelivered: [
      'Google Ads & Performance Marketing',
      'Analytics & Tracking',
      'Digital Strategy',
    ],
    toolsAndDisciplines: [
      'Google Ads Search Architecture',
      'Negative Keyword Taxonomy',
      'Dedicated Landing Page Routing',
      'UTM Parameter Capture',
      'Google Analytics 4',
      'Google Tag Manager',
    ],
    summary:
      'A campaign planning and attribution demonstration illustrating how high-intent search themes map to dedicated landing pages and clean GA4 events.',
    objective:
      'Separate high-intent commercial queries from low-value informational searches and connect every click to verified, deduplicated enquiry tracking.',
    challenge:
      'Broad keyword targeting and unverified conversion tracking often cause advertising budgets to be spent on irrelevant informational searches.',
    approach:
      'Built a segmented campaign structure separating commercial service queries from research queries, paired with negative keyword guardrails and GTM conversion validation.',
    considerations: [
      'Preventing overlap between commercial service campaigns and broad research terms',
      'Routing each service theme to its own intent-matched landing page',
      'Avoiding duplicate page-load triggers inflating reported conversions',
    ],
    keyFeatures: [
      'Intent-segmented ad group structure with negative keyword taxonomy',
      'Dedicated landing page routing per service line',
      'Hidden UTM parameter capture inside lead forms',
      'Clean GA4 conversion event schema avoiding duplicate page-load triggers',
    ],
    measurementPlan: [
      'Verified form_submit conversion event with campaign parameters',
      'Search term relevance audit cadence and negative keyword expansion',
      'Landing page interaction diagnostics',
    ],
    executionSteps: [
      {
        number: '01',
        phase: 'Research',
        description:
          'Analyze commercial vs. informational search queries and identify common irrelevant search patterns.',
      },
      {
        number: '02',
        phase: 'Planning',
        description:
          'Build segmented ad groups, negative keyword guardrails, and a service-to-landing-page routing map.',
      },
      {
        number: '03',
        phase: 'Architecture',
        description:
          'Wire hidden UTM capture fields in enquiry forms and define a clean GA4 conversion event schema.',
      },
      {
        number: '04',
        phase: 'Measurement',
        description:
          'Establish search-term relevance audits, negative keyword expansion, and landing-page diagnostics.',
      },
    ],
    seoTitle: 'Northstar Commercial — Google Ads Blueprint | GrowthPilot',
    seoDescription:
      'Reference Google Ads search campaign and attribution blueprint covering intent segmentation, negative keywords, UTM capture, and GA4 events.',
    previewTheme: {
      accentFrom: '#1677FF',
      accentTo: '#00E6A8',
      layoutType: 'search-architecture',
    },
    featured: true,
  },
  {
    id: 'demo-solaris-energy',
    slug: 'solaris-commercial-energy-cro',
    routeSlug: 'solaris-commercial',
    routePath: '/projects/solaris-commercial',
    number: '04',
    title: 'Solaris Commercial — Assessment & Enquiry Flow Redesign',
    shortTitle: 'Solaris Commercial',
    statusLabel: 'Demo Architecture',
    industry: 'Clean Energy & Commercial Installations',
    category: 'Landing Pages & CRO',
    servicesDelivered: [
      'Conversion Optimization',
      'Website Design & Development',
      'Digital Strategy',
    ],
    toolsAndDisciplines: [
      'Conversion Optimization (CRO)',
      'Semantic HTML & Core Web Vitals',
      'Interactive Readiness Checklist',
      'Technical FAQ Architecture',
      'Property Assessment Form',
      'Step Completion Tracking',
    ],
    summary:
      'A demonstration of transforming a dense, text-heavy service page into a structured site-assessment enquiry journey.',
    objective:
      'Reduce hesitation for commercial property owners by breaking eligibility, installation steps, and assessment requirements into clear, scannable blocks.',
    challenge:
      'Commercial property owners needed clarity on eligibility, installation phases, and assessment requirements before committing to a consultation call.',
    approach:
      'Replaced long unbroken text blocks with an interactive readiness checklist, clear process milestones, and a concise property assessment inquiry form.',
    considerations: [
      'Turning dense technical copy into scannable milestone and FAQ sections',
      'Keeping the property assessment form short enough for confident completion',
      'Maintaining fast Core Web Vitals and smooth mobile usability',
    ],
    keyFeatures: [
      'Interactive project readiness & scope selector',
      'Scannable installation process breakdown',
      'Technical FAQ accordion addressing common buyer objections',
      'Fast-loading semantic layout optimized for Core Web Vitals',
    ],
    measurementPlan: [
      'Step completion tracking across the inquiry flow',
      'FAQ topic expansion tracking to identify common visitor concerns',
      'Core Web Vitals and mobile usability validation',
    ],
    executionSteps: [
      {
        number: '01',
        phase: 'Research',
        description:
          'Identify the eligibility and installation questions commercial property owners ask before enquiring.',
      },
      {
        number: '02',
        phase: 'Planning',
        description:
          'Replace unbroken text with a readiness checklist, process milestones, and technical FAQ structure.',
      },
      {
        number: '03',
        phase: 'Architecture',
        description:
          'Build the semantic, fast-loading layout and concise property assessment enquiry form.',
      },
      {
        number: '04',
        phase: 'Measurement',
        description:
          'Track inquiry-step completion, FAQ expansion topics, Core Web Vitals, and mobile usability.',
      },
    ],
    seoTitle: 'Solaris Commercial — Enquiry Flow CRO Blueprint | GrowthPilot',
    seoDescription:
      'Demo architecture showing a readiness checklist, installation milestones, technical FAQ, property assessment form, and step completion tracking.',
    previewTheme: {
      accentFrom: '#00E6A8',
      accentTo: '#1677FF',
      layoutType: 'local-lead-engine',
    },
    featured: false,
  },
  {
    id: 'demo-vanguard-advisory',
    slug: 'vanguard-advisory-analytics-schema',
    routeSlug: 'vanguard-advisory',
    routePath: '/projects/vanguard-advisory',
    number: '05',
    title: 'Vanguard Advisory — Multi-Channel Measurement & GA4 Architecture',
    shortTitle: 'Vanguard Advisory',
    statusLabel: 'Reference Blueprint',
    industry: 'B2B Consulting & Advisory',
    category: 'Analytics & Strategy',
    servicesDelivered: [
      'Analytics & Tracking',
      'Digital Strategy',
      'Conversion Optimization',
    ],
    toolsAndDisciplines: [
      'Google Analytics 4',
      'Google Tag Manager',
      'GTM Preview & GA4 DebugView',
      'Consent-Aware Tag Firing',
      'Custom Event Taxonomy',
      'Channel Attribution Reporting',
    ],
    summary:
      'An analytics governance and measurement blueprint demonstrating how B2B service firms can track meaningful engagement without data noise.',
    objective:
      'Replace passive pageview-only analytics with a clean, consent-aware measurement schema distinguishing real business enquiries from casual browsing.',
    challenge:
      'Default analytics setups track pageviews but rarely distinguish between a bounced visitor and a prospective client who reviewed service pages and submitted an inquiry.',
    approach:
      'Defined a structured measurement plan in Google Tag Manager and GA4 focusing on high-intent actions: service comparison views, consultation form completions, and direct contact clicks.',
    considerations: [
      'Consistent trigger, variable, and event naming across the entire container',
      'Respecting visitor consent states before optional analytics or advertising tags fire',
      'Documenting every active tag for straightforward long-term ownership',
    ],
    keyFeatures: [
      'Documented GTM trigger and variable naming taxonomy',
      'Custom GA4 events for consultation requests and guide requests',
      'Cross-page journey funnel visualization blueprint',
      'Privacy-conscious consent and tag firing rules',
    ],
    measurementPlan: [
      'End-to-end verification in GTM Preview & GA4 DebugView',
      'Channel-to-enquiry attribution reporting structure',
      'Quarterly tag hygiene and broken-link auditing',
    ],
    executionSteps: [
      {
        number: '01',
        phase: 'Research',
        description:
          'Audit existing analytics scripts, duplicate tags, missing enquiry events, and consent behavior.',
      },
      {
        number: '02',
        phase: 'Planning',
        description:
          'Define a documented GTM trigger/variable taxonomy and custom GA4 event schema.',
      },
      {
        number: '03',
        phase: 'Architecture',
        description:
          'Structure cross-page journey funnels and privacy-conscious consent-aware tag firing rules.',
      },
      {
        number: '04',
        phase: 'Measurement',
        description:
          'Validate triggers end-to-end in GTM Preview and GA4 DebugView, paired with quarterly tag hygiene.',
      },
    ],
    seoTitle: 'Vanguard Advisory — GA4 & GTM Architecture Blueprint | GrowthPilot',
    seoDescription:
      'Reference analytics blueprint covering GTM naming taxonomy, custom GA4 events, consent-aware tag firing, DebugView QA, and attribution reporting.',
    previewTheme: {
      accentFrom: '#08D9F5',
      accentTo: '#1677FF',
      layoutType: 'analytics-schema',
    },
    featured: false,
  },
  {
    id: 'demo-atelier-architectural',
    slug: 'atelier-architectural-systems-web',
    routeSlug: 'atelier-architectural-systems',
    routePath: '/projects/atelier-architectural-systems',
    number: '06',
    title: 'Atelier Architectural Systems — Modular Web Presence',
    shortTitle: 'Atelier Architectural Systems',
    statusLabel: 'Concept Showcase',
    industry: 'Architecture & Building Systems',
    category: 'Website Architecture',
    servicesDelivered: [
      'Website Design & Development',
      'Digital Strategy',
      'Analytics & Tracking',
    ],
    toolsAndDisciplines: [
      'Modular Web Architecture',
      'Filterable System Catalog',
      'Accessible Keyboard Navigation',
      'Schema.org Structured Metadata',
      'Project Inquiry Routing',
      'Google Analytics 4',
    ],
    summary:
      'A modular digital showcase concept designed for architectural and building-system providers to present specifications and capture project consultations.',
    objective:
      'Give architects and commercial developers fast access to system capabilities and suitability while routing consultation requests cleanly by project stage.',
    challenge:
      'Architects and commercial developers require rapid access to system capabilities and project suitability before initiating a project inquiry.',
    approach:
      'Created a high-contrast, fast-loading specification showcase paired with direct project inquiry routing and clean technical SEO metadata.',
    considerations: [
      'Fast filtering by system application without confusing page reloads',
      'Accessible keyboard navigation and reduced-motion respect throughout',
      'Clean URL hierarchy and structured Schema.org metadata for organic discoverability',
    ],
    keyFeatures: [
      'Filterable system application catalog',
      'Project inquiry routing by project stage and sector',
      'Accessible keyboard navigation and reduced-motion support',
      'Structured Schema.org metadata and clean URL hierarchy',
    ],
    measurementPlan: [
      'System category filter interaction tracking',
      'Consultation form submission tracking by project type',
      'Organic search landing page engagement monitoring',
    ],
    executionSteps: [
      {
        number: '01',
        phase: 'Research',
        description:
          'Understand how architects and developers shortlist building systems by sector and project stage.',
      },
      {
        number: '02',
        phase: 'Planning',
        description:
          'Map filterable system categories, URL hierarchy, and project-stage inquiry routing.',
      },
      {
        number: '03',
        phase: 'Architecture',
        description:
          'Build the accessible, high-contrast catalog interface with reduced-motion support and Schema.org metadata.',
      },
      {
        number: '04',
        phase: 'Measurement',
        description:
          'Track filter interactions, consultation submissions by project type, and organic search engagement.',
      },
    ],
    seoTitle: 'Atelier Architectural Systems — Modular Web Blueprint | GrowthPilot',
    seoDescription:
      'Concept showcase featuring a filterable system catalog, project-stage inquiry routing, accessible navigation, structured metadata, and interaction tracking.',
    previewTheme: {
      accentFrom: '#1677FF',
      accentTo: '#00E6A8',
      layoutType: 'service-platform',
    },
    featured: false,
  },
];

export const projectCategories: ProjectCategory[] = [
  'All',
  'Website Architecture',
  'Landing Pages & CRO',
  'Performance Marketing',
  'Analytics & Strategy',
];

export function getProjectByRouteSlug(routeSlug: ProjectRouteSlug): ProjectItem {
  return projectsData.find((entry) => entry.routeSlug === routeSlug)!;
}
