import type { FAQItem } from './faqs';

export type ServiceSlug =
  | 'website-design-development'
  | 'google-ads'
  | 'conversion-optimization'
  | 'analytics-tracking'
  | 'digital-strategy';

export interface ServiceCapabilityCard {
  number: string;
  title: string;
  description: string;
}

export interface ServiceProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface ServicePageContent {
  slug: ServiceSlug;
  path: `/services/${ServiceSlug}`;
  anchorId: string;
  number: string;
  iconName: 'Globe' | 'Target' | 'TrendingUp' | 'BarChart3' | 'Compass';
  title: string;
  shortTitle: string;
  seoTitle: string;
  seoDescription: string;
  heroHeadline: string;
  heroSubheadline: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  problemsAddressed: string[];
  benefits: string[];
  capabilities: ServiceCapabilityCard[];
  deliverables: string[];
  processSteps: ServiceProcessStep[];
  faqs: FAQItem[];
  ctaHeadline: string;
  ctaSubheadline: string;
}

export const servicePagesData: ServicePageContent[] = [
  {
    slug: 'website-design-development',
    path: '/services/website-design-development',
    anchorId: 'website-development',
    number: '01',
    iconName: 'Globe',
    title: 'Website Design & Development',
    shortTitle: 'Website Design & Development',
    seoTitle: 'Website Design & Development for Service Businesses | GrowthPilot',
    seoDescription:
      'Responsive business websites and conversion-focused Google Ads landing pages with contact forms, WhatsApp routing, technical SEO, and fast performance.',
    heroHeadline: 'Websites & Landing Pages Built to Convert Real Enquiries.',
    heroSubheadline:
      'Fast, responsive business websites and focused Google Ads landing pages engineered for clarity, mobile usability, technical SEO, and direct enquiry capture.',
    overviewHeading: 'A Website Should Guide Visitors Toward Action—Not Slow Them Down.',
    overviewParagraphs: [
      'Even well-targeted Google Ads campaigns struggle when clicks land on slow, cluttered, or confusing websites. GrowthPilot designs and develops responsive websites and dedicated landing pages structured around clear messaging, fast load times, and obvious enquiry paths.',
      'Every build balances visual credibility with practical engineering: semantic HTML, mobile-first layouts, accessible navigation, working contact forms, WhatsApp click-to-chat routing, and clean foundations ready for GA4 and Google Tag Manager measurement.',
    ],
    problemsAddressed: [
      'Outdated sites that look untrustworthy on mobile devices',
      'Paid search traffic landing on generic homepages instead of focused service pages',
      'Slow page loads and layout shifts that cost enquiries before content appears',
      'Broken or hard-to-find contact forms and missing WhatsApp/call routing',
    ],
    benefits: [
      'Clear hierarchy that answers visitor questions quickly',
      'Mobile-responsive layouts tested across phone, tablet, and desktop',
      'Direct contact form, phone, email, and WhatsApp integration',
      'Semantic markup, metadata, and technical SEO foundations built in',
    ],
    capabilities: [
      {
        number: '01',
        title: 'Responsive Website Development',
        description:
          'Modern React, TypeScript, or streamlined frontend builds tailored to render cleanly from 360px phones to wide desktop monitors.',
      },
      {
        number: '02',
        title: 'Business Websites',
        description:
          'Multi-page service websites covering your services, industries, FAQs, trust credentials, legal pages, and clear enquiry journeys.',
      },
      {
        number: '03',
        title: 'Landing Page Development',
        description:
          'Focused campaign landing pages aligned directly with Google Ads keywords and ad copy to reduce friction and clarify offers.',
      },
      {
        number: '04',
        title: 'Conversion-Focused Layouts',
        description:
          'Deliberate headline hierarchy, scannable sections, and clear calls to action positioned naturally throughout each page.',
      },
      {
        number: '05',
        title: 'Contact Forms & WhatsApp Integration',
        description:
          'Validated enquiry forms with spam protection, reliable email routing, thank-you confirmation flows, and direct WhatsApp links.',
      },
      {
        number: '06',
        title: 'Technical SEO, Speed & Accessibility',
        description:
          'Clean heading hierarchy, canonical URLs, structured data, sitemap readiness, keyboard focus states, and lightweight assets.',
      },
    ],
    deliverables: [
      'Responsive multi-page website or dedicated landing page build',
      'Mobile navigation drawer and accessible interactive components',
      'Validated contact form with spam protection and direct contact routing',
      'Click-to-call and WhatsApp integration where applicable',
      'Unique page titles, meta descriptions, canonical tags, and Open Graph metadata',
      'Semantic HTML structure, accessible contrast, and keyboard navigation checks',
      'Core Web Vitals hygiene (lightweight assets, clean font loading, zero horizontal overflow)',
      'Clean source code ready for ongoing updates and tracking integration',
    ],
    processSteps: [
      {
        number: '01',
        title: 'Structure & Messaging Review',
        description:
          'Define page architecture, priority services, target markets, and the exact questions prospective customers need answered.',
      },
      {
        number: '02',
        title: 'Design System & Wireframe Layout',
        description:
          'Establish typography, spacing, section rhythm, and clear CTA placement tailored to your brand and industry.',
      },
      {
        number: '03',
        title: 'Responsive Build & Integrations',
        description:
          'Develop the pages, wire validated enquiry forms, WhatsApp links, metadata, and clean tracking hooks.',
      },
      {
        number: '04',
        title: 'Cross-Device QA & Launch Readiness',
        description:
          'Test desktop, tablet, and mobile layouts, form validation, links, console errors, and accessibility before launch.',
      },
    ],
    faqs: [
      {
        id: 'web-existing-site',
        question: 'Can you improve my existing website instead of building from scratch?',
        answer:
          'Yes. If your current website has a solid technical foundation, we can improve layout clarity, landing page messaging, mobile responsiveness, enquiry forms, and technical SEO without requiring a full rebuild.',
        category: 'Services & Scope',
      },
      {
        id: 'web-landing-page',
        question: 'Is a dedicated landing page included automatically with Google Ads management?',
        answer:
          'No. Website and landing-page development is scoped separately from ongoing Google Ads management. Any build or redesign work is outlined clearly in a written proposal before work begins.',
        category: 'Services & Scope',
      },
      {
        id: 'web-timeline',
        question: 'How long does a website or landing page project take?',
        answer:
          'Timelines depend on page count, custom integrations, content readiness, and review turnaround. A single focused landing page moves faster than a full multi-page business site. A realistic milestone schedule is provided before starting.',
        category: 'Process & Campaign Management',
      },
      {
        id: 'web-ownership',
        question: 'Will I own my website and domain?',
        answer:
          'Yes. Unless agreed otherwise in writing, your domain, hosting accounts, and final paid deliverables belong to your business.',
        category: 'Process & Campaign Management',
      },
    ],
    ctaHeadline: 'Need a Faster, Clearer Website for Your Next Campaign?',
    ctaSubheadline:
      'Share your current URL and goals. I will review your layout, mobile experience, and enquiry flow and reply with practical next steps.',
  },
  {
    slug: 'google-ads',
    path: '/services/google-ads',
    anchorId: 'google-ads',
    number: '02',
    iconName: 'Target',
    title: 'Google Ads & Performance Marketing',
    shortTitle: 'Google Ads Management',
    seoTitle: 'Google Ads Management & PPC Optimization | GrowthPilot',
    seoDescription:
      'Independent Google Ads management, account audits, keyword research, search campaigns, ad copy, bidding optimization, and conversion-focused reporting.',
    heroHeadline: 'Google Ads Management Focused on Qualified Service Enquiries.',
    heroSubheadline:
      'Structured search campaigns, disciplined negative keyword filtering, transparent budget control, and conversion-focused optimization managed directly by Abhijit Roy.',
    overviewHeading: 'Stop Paying for Irrelevant Clicks. Focus Spend on Buyer Intent.',
    overviewParagraphs: [
      'Google Ads works best when every dollar is directed toward people actively searching for the services you offer inside the areas you actually serve. Poor campaign structure, broad unchecked keywords, and missing exclusions quickly drain budgets without producing usable leads.',
      'GrowthPilot builds and manages search campaigns from the ground up—or audits existing accounts—keeping full account ownership, billing control, and transparent search-term visibility directly in your hands.',
    ],
    problemsAddressed: [
      'Budget wasted on irrelevant search terms, DIY queries, or out-of-area clicks',
      'Disorganized campaigns mixing unrelated services and match types together',
      'Ad copy that fails to match search intent or landing page messaging',
      'Optimizing toward clicks or impressions instead of verified enquiries',
    ],
    benefits: [
      '100% client-owned Google Ads accounts with direct billing to Google',
      'Segmented campaign structure aligned to high-intent service keywords',
      'Ongoing search-term pruning and negative keyword discipline',
      'Clear, plain-English reporting tied to real enquiry actions',
    ],
    capabilities: [
      {
        number: '01',
        title: 'Google Ads Account Audits',
        description:
          'Diagnostic review of campaign structure, wasted search spend, location settings, bidding strategy, ad copy, and tracking accuracy.',
      },
      {
        number: '02',
        title: 'Keyword Research & Search Intent',
        description:
          'Commercial-intent keyword mapping focused on service queries likely to produce calls, quotes, and consultation requests.',
      },
      {
        number: '03',
        title: 'Search Campaign Creation',
        description:
          'Clean, tightly themed campaigns and ad groups built around individual services, locations, and realistic daily budgets.',
      },
      {
        number: '04',
        title: 'Ad Copy & Campaign Structure',
        description:
          'Clear, relevant responsive search ads, sitelinks, callouts, and structured snippets aligned with your actual service pages.',
      },
      {
        number: '05',
        title: 'Location & Audience Targeting',
        description:
          'Disciplined geographic targeting, location exclusions, ad scheduling, and audience observations to match your service area.',
      },
      {
        number: '06',
        title: 'Budget, Bidding & Search-Term Optimization',
        description:
          'Ongoing review of actual search terms, negative keyword additions, bid strategy refinements, and budget allocation across campaigns.',
      },
    ],
    deliverables: [
      'Account audit summary or new campaign blueprint',
      'Service-segmented Google Search campaign and ad group build',
      'Commercial keyword list and initial negative keyword exclusions',
      'Written responsive search ad copy and relevant ad assets',
      'Geographic targeting and schedule configuration',
      'Conversion action alignment with GA4 / GTM where configured',
      'Ongoing search-term analysis and negative keyword updates',
      'Clear reporting covering spend, clicks, conversions, and next priorities',
    ],
    processSteps: [
      {
        number: '01',
        title: 'Audit & Opportunity Review',
        description:
          'Inspect existing campaign history (if active), target locations, service margins, and competitive search landscape.',
      },
      {
        number: '02',
        title: 'Campaign Architecture & Keywords',
        description:
          'Map commercial keywords, negative exclusions, geo-targeting boundaries, and realistic budget distribution before launch.',
      },
      {
        number: '03',
        title: 'Build, Ad Copy & QA Launch',
        description:
          'Configure campaigns, ad assets, landing page URLs, and conversion verification checks before live traffic begins.',
      },
      {
        number: '04',
        title: 'Search-Term & Bid Optimization',
        description:
          'Monitor incoming queries, prune irrelevant traffic, refine ad messaging, and adjust bids around verified conversion data.',
      },
    ],
    faqs: [
      {
        id: 'ads-spend-separate',
        question: 'Is Google Ads ad spend included in your management fee?',
        answer:
          'No. Advertising spend is always separate from GrowthPilot service fees and is paid directly to Google through your own billing account.',
        category: 'Pricing, Billing & Support',
      },
      {
        id: 'ads-guarantees',
        question: 'Can you guarantee a specific number of leads or ROAS?',
        answer:
          'No. Performance depends on market competition, auction prices, demand, budgets, landing-page experience, sales follow-up, and platform changes. Our focus is disciplined campaign structure, measurement, and ongoing optimization.',
        category: 'Measurement, Tracking & Results',
      },
      {
        id: 'ads-existing-account',
        question: 'Can you manage my existing Google Ads account?',
        answer:
          'Yes. After reviewing your account access and current performance, we identify quick structural improvements, wasted-spend opportunities, and tracking gaps before making agreed changes.',
        category: 'Process & Campaign Management',
      },
      {
        id: 'ads-lock-in',
        question: 'Do you require a long-term contract?',
        answer:
          'A long-term lock-in is not automatically required. Any minimum term or notice period is clearly stated in the written proposal before work starts.',
        category: 'Pricing, Billing & Support',
      },
    ],
    ctaHeadline: 'Want a Straightforward Review of Your Google Ads Account?',
    ctaSubheadline:
      'Share your industry, target locations, and website URL. I will review your setup personally and highlight practical next steps.',
  },
  {
    slug: 'conversion-optimization',
    path: '/services/conversion-optimization',
    anchorId: 'conversion-optimization',
    number: '03',
    iconName: 'TrendingUp',
    title: 'Conversion Optimization',
    shortTitle: 'Conversion Optimization',
    seoTitle: 'Conversion Rate Optimization (CRO) for Service Sites | GrowthPilot',
    seoDescription:
      'Improve landing page clarity, calls to action, contact forms, mobile experience, and lead-generation journeys to convert more existing traffic.',
    heroHeadline: 'Turn More Existing Visitors Into Qualified Enquiries.',
    heroSubheadline:
      'Practical UX, messaging, form, and mobile conversion improvements designed to remove friction before you spend more on paid traffic.',
    overviewHeading: 'Better Conversion Paths Multiply Every Channel You Invest In.',
    overviewParagraphs: [
      'Sending more traffic to a confusing page simply multiplies wasted spend. Conversion optimization examines where prospective customers hesitate, drop off, or misunderstand your offer—then implements clear, practical improvements.',
      'Whether visitors arrive from Google Ads, organic search, or direct referrals, GrowthPilot focuses on clarity, trust, mobile ergonomics, and streamlined enquiry flows. Where traffic volume supports it, structured data-informed tests can validate key changes.',
    ],
    problemsAddressed: [
      'Visitors bouncing without understanding what you offer or who you serve',
      'Weak, buried, or competing calls to action across key service pages',
      'Long, clunky contact forms that discourage mobile enquiries',
      'Unclear mobile navigation and tap targets creating unnecessary friction',
    ],
    benefits: [
      'Sharper value propositions and service-specific messaging hierarchy',
      'Cleaner, higher-trust enquiry flows across desktop and mobile',
      'Prioritized recommendations ranked by effort and likely impact',
      'Better alignment between ad copy, search intent, and landing pages',
    ],
    capabilities: [
      {
        number: '01',
        title: 'Landing Page Improvement',
        description:
          'Refining headlines, opening sections, service explanations, proof placement, and scannable layout structure for faster comprehension.',
      },
      {
        number: '02',
        title: 'Website User Experience',
        description:
          'Identifying confusing navigation, visual clutter, weak hierarchy, and dead-end pages that interrupt visitor momentum.',
      },
      {
        number: '03',
        title: 'CTA Placement & Messaging',
        description:
          'Replacing vague button labels with clear, action-oriented prompts placed naturally where visitors are ready to reach out.',
      },
      {
        number: '04',
        title: 'Contact Form Optimization',
        description:
          'Reducing unnecessary fields, improving labels and validation feedback, and adding reliable fallback paths like WhatsApp or email.',
      },
      {
        number: '05',
        title: 'Lead-Generation Journeys',
        description:
          'Mapping how visitors move from first click to thank-you confirmation so every step reinforces confidence and clarity.',
      },
      {
        number: '06',
        title: 'Mobile Experience & Friction Analysis',
        description:
          'Auditing real mobile viewports for overflow, tiny tap targets, sticky-header overlap, and slow-loading elements, plus testing where traffic allows.',
      },
    ],
    deliverables: [
      'Page-by-page conversion friction and UX review',
      'Headline, messaging, and section-order recommendations',
      'CTA placement and micro-copy improvement plan',
      'Contact form usability and validation audit',
      'Mobile viewport, tap-target, and readability review',
      'Prioritized implementation roadmap (quick wins vs. structural updates)',
      'Structured hypothesis list for testing where traffic volume supports it',
    ],
    processSteps: [
      {
        number: '01',
        title: 'Analytics & Journey Review',
        description:
          'Examine available analytics, landing-page entry points, device splits, and where visitors currently drop off.',
      },
      {
        number: '02',
        title: 'Friction & Clarity Audit',
        description:
          'Walk through desktop and mobile pages as a first-time buyer to document confusing copy, layout barriers, and form friction.',
      },
      {
        number: '03',
        title: 'Prioritized Recommendations',
        description:
          'Translate findings into concrete, ordered improvements covering headlines, CTAs, forms, and mobile usability.',
      },
      {
        number: '04',
        title: 'Implementation & Evaluation',
        description:
          'Support approved updates and monitor tracked conversion actions—or run structured tests where traffic is sufficient.',
      },
    ],
    faqs: [
      {
        id: 'cro-testing-traffic',
        question: 'Do you run A/B tests on every website?',
        answer:
          'Not every website has enough traffic for statistically meaningful split tests. Where traffic is lower, we prioritize clear UX, messaging, mobile, and form-friction improvements first; structured testing is recommended when volume supports it.',
        category: 'Measurement, Tracking & Results',
      },
      {
        id: 'cro-redesign',
        question: 'Will conversion optimization require a complete website redesign?',
        answer:
          'Often no. Targeted improvements to the hero headline, CTA hierarchy, form flow, and mobile layout frequently address the biggest barriers without rebuilding the entire website.',
        category: 'Services & Scope',
      },
      {
        id: 'cro-tracking-needed',
        question: 'Do I need conversion tracking in place before CRO work?',
        answer:
          'Having reliable form, phone, and WhatsApp event tracking helps measure whether changes actually improve enquiry rates. If tracking is missing or broken, we recommend fixing it alongside optimization.',
        category: 'Measurement, Tracking & Results',
      },
      {
        id: 'cro-guarantees',
        question: 'Can you guarantee a specific conversion-rate lift?',
        answer:
          'No. Conversion rates depend on offer strength, pricing, traffic quality, competition, and sales follow-up. We provide honest, evidence-based improvements rather than fabricated lift promises.',
        category: 'Measurement, Tracking & Results',
      },
    ],
    ctaHeadline: 'Getting Clicks Without Enough Enquiries?',
    ctaSubheadline:
      'Send your landing page URL. I will highlight the clearest friction points across desktop and mobile and recommend practical fixes.',
  },
  {
    slug: 'analytics-tracking',
    path: '/services/analytics-tracking',
    anchorId: 'analytics-tracking',
    number: '04',
    iconName: 'BarChart3',
    title: 'Analytics & Tracking',
    shortTitle: 'Analytics & Tracking',
    seoTitle: 'GA4, GTM & Google Ads Conversion Tracking | GrowthPilot',
    seoDescription:
      'Clean Google Analytics 4, Google Tag Manager, Google Ads conversion tracking, event deduplication, consent-aware measurement, and Looker Studio reporting.',
    heroHeadline: 'Trustworthy GA4, GTM & Conversion Measurement.',
    heroSubheadline:
      'Clean, consent-aware tracking for form submissions, phone clicks, WhatsApp interactions, and email clicks—with zero duplicate tags or guesswork.',
    overviewHeading: 'Smart Decisions Require Accurate Data—Not Inflated Numbers.',
    overviewParagraphs: [
      'Double-counted conversions, misfiring triggers, and missing event tracking make it impossible to tell which campaigns actually generate enquiries. Clean measurement is the foundation behind every profitable Google Ads decision.',
      'GrowthPilot configures Google Analytics 4, Google Tag Manager, and Google Ads conversion tracking with careful event deduplication, privacy-conscious Consent Mode v2 support, and clear documentation so you own and understand your data.',
    ],
    problemsAddressed: [
      'Missing or broken conversion tracking leaving Google Ads blind to real enquiries',
      'Duplicate gtag.js or GTM installations inflating page views and conversions',
      'Personal data accidentally leaking into analytics event parameters',
      'Tracking scripts firing before visitors grant cookie consent',
    ],
    benefits: [
      'Single, clean GTM architecture with documented event triggers',
      'Deduplicated lead events that only fire after genuine successful submissions',
      'Consent-aware setup aligned with Google Consent Mode v2 signals',
      'Clear reporting views in GA4 and Looker Studio where needed',
    ],
    capabilities: [
      {
        number: '01',
        title: 'Google Analytics 4 (GA4)',
        description:
          'Property setup, stream hygiene, custom event mapping, key event configuration, and clean attribution settings.',
      },
      {
        number: '02',
        title: 'Google Tag Manager (GTM)',
        description:
          'Structured container organization, custom dataLayer triggers, variable hygiene, and removal of duplicate legacy tags.',
      },
      {
        number: '03',
        title: 'Google Ads Conversion Tracking',
        description:
          'Connecting verified conversion actions accurately so campaign reporting and bidding reflect real enquiry events.',
      },
      {
        number: '04',
        title: 'Form, Phone & WhatsApp Tracking',
        description:
          'Dedicated events for successful form submissions, telephone link clicks, WhatsApp links, and email clicks where supported.',
      },
      {
        number: '05',
        title: 'Event Deduplication & PII Hygiene',
        description:
          'Preventing duplicate lead fires on refreshes and ensuring names, emails, phone numbers, and messages are never sent to GA4.',
      },
      {
        number: '06',
        title: 'Consent-Aware Measurement & Reporting',
        description:
          'Respecting analytics_storage and advertising consent signals via Consent Mode v2, plus optional Looker Studio dashboards.',
      },
    ],
    deliverables: [
      'Audit of existing GA4, GTM, and Google Ads tracking tags',
      'Clean Google Tag Manager container configuration and triggers',
      'GA4 key event setup for forms, calls, WhatsApp, and email clicks',
      'Duplicate-tag cleanup and lead-event deduplication checks',
      'Consent Mode v2 signal alignment verification',
      'PII-free event parameter review',
      'Looker Studio summary report where included in scope',
      'Plain-English tracking documentation listing active tags and events',
    ],
    processSteps: [
      {
        number: '01',
        title: 'Tracking & Tag Audit',
        description:
          'Inspect existing containers, installed scripts, duplicate tags, consent behavior, and broken conversion actions.',
      },
      {
        number: '02',
        title: 'Measurement Plan',
        description:
          'Define exact event names, triggers, deduplication rules, and consent requirements before modifying tags.',
      },
      {
        number: '03',
        title: 'GTM, GA4 & Consent Implementation',
        description:
          'Configure clean tags, triggers, variables, and consent checks inside GTM with strict PII exclusions.',
      },
      {
        number: '04',
        title: 'QA Verification & Documentation',
        description:
          'Test every conversion flow in preview and browser inspection, then hand over clear event documentation.',
      },
    ],
    faqs: [
      {
        id: 'analytics-duplicate',
        question: 'Why does my site show duplicate page views or double conversions?',
        answer:
          'Common causes include installing both a direct gtag.js snippet and a GA4 tag inside GTM, firing lead events on button clicks instead of verified submissions, or missing deduplication on page refresh. We audit and clean these systematically.',
        category: 'Measurement, Tracking & Results',
      },
      {
        id: 'analytics-consent',
        question: 'Does Consent Mode v2 affect how many conversions appear in reports?',
        answer:
          'Yes. When visitors decline optional analytics or advertising cookies, certain browser-based events and cookies are restricted. Platform numbers can also differ from your CRM or call logs—we explain these differences clearly.',
        category: 'Measurement, Tracking & Results',
      },
      {
        id: 'analytics-pii',
        question: 'Do you send form names, emails, or phone numbers into GA4?',
        answer:
          'No. We design event payloads to stay minimal and exclude personal information such as names, email addresses, telephone numbers, and message contents.',
        category: 'Measurement, Tracking & Results',
      },
      {
        id: 'analytics-looker',
        question: 'Can you build a simple Looker Studio report?',
        answer:
          'Yes. Where included in the written scope, we can connect GA4 and Google Ads data into a focused Looker Studio dashboard highlighting spend, clicks, conversions, and cost per conversion.',
        category: 'Services & Scope',
      },
    ],
    ctaHeadline: 'Not Sure If Your Conversion Numbers Are Accurate?',
    ctaSubheadline:
      'Request a GA4 and GTM tracking audit to catch duplicate tags, missing lead events, and consent configuration gaps.',
  },
  {
    slug: 'digital-strategy',
    path: '/services/digital-strategy',
    anchorId: 'digital-strategy',
    number: '05',
    iconName: 'Compass',
    title: 'Digital Strategy',
    shortTitle: 'Digital Strategy',
    seoTitle: 'Paid Search & Digital Acquisition Strategy | GrowthPilot',
    seoDescription:
      'Business and market research, audience and search intent analysis, marketing channel planning, budget allocation, and measurement roadmaps.',
    heroHeadline: 'A Practical Acquisition Roadmap Before You Commit Budget.',
    heroSubheadline:
      'Objective research into your market, search demand, competitors, and funnel—so every campaign, page, and tracking update follows a clear sequence.',
    overviewHeading: 'Clarity First. Execution Second.',
    overviewParagraphs: [
      'Jumping straight into ad spend or website rebuilds without validating demand, search intent, and unit economics often leads to stalled momentum. A focused digital strategy aligns your budget with the channels and messages most likely to generate enquiries.',
      'GrowthPilot researches how prospective customers search and compare options in your specific market, identifies practical opportunities, and produces a prioritized roadmap you can execute cleanly step by step.',
    ],
    problemsAddressed: [
      'Uncertainty over which channels or campaigns deserve budget first',
      'Targeting overly broad audiences or unviable geographic markets',
      'No clear link between website structure, paid search, and enquiry tracking',
      'Spending reactively without a prioritized 90-day improvement sequence',
    ],
    benefits: [
      'Clear understanding of commercial search demand in your target area',
      'Realistic budget allocation aligned with service priorities',
      'Objective competitor messaging and landing-page comparison',
      'Actionable roadmap free from vague buzzwords or lock-in retainers',
    ],
    capabilities: [
      {
        number: '01',
        title: 'Business & Market Research',
        description:
          'Evaluating your service offerings, geographic coverage, seasonality, and positioning against local and regional competitors.',
      },
      {
        number: '02',
        title: 'Audience Research',
        description:
          'Mapping buyer triggers, objections, urgency levels, and decision criteria that influence whether visitors enquire.',
      },
      {
        number: '03',
        title: 'Search Intent Analysis',
        description:
          'Distinguishing high-intent commercial searches from informational or low-value queries before structuring campaigns.',
      },
      {
        number: '04',
        title: 'Digital Acquisition & Channel Planning',
        description:
          'Determining where Google Search Ads, focused landing pages, and organic foundations fit best relative to your budget.',
      },
      {
        number: '05',
        title: 'Campaign Planning & Budget Allocation',
        description:
          'Prioritizing top services and locations with realistic budget pacing rather than spreading spend thinly everywhere.',
      },
      {
        number: '06',
        title: 'Measurement & Optimization Roadmap',
        description:
          'Defining what success looks like, which conversion events must be tracked, and how performance will be reviewed over time.',
      },
    ],
    deliverables: [
      'Market, competitor, and digital presence diagnostic summary',
      'Audience insight and service-priority matrix',
      'Commercial search-intent keyword landscape overview',
      'Recommended channel and campaign sequencing plan',
      'Practical budget-allocation framework across core services/locations',
      'Conversion tracking and measurement specification outline',
      'Prioritized 90-day implementation roadmap',
    ],
    processSteps: [
      {
        number: '01',
        title: 'Business & Goal Alignment',
        description:
          'Review your services, margins, target locations, current enquiry channels, and available monthly budget.',
      },
      {
        number: '02',
        title: 'Demand & Competitor Research',
        description:
          'Analyze search intent, competitor messaging, landing pages, and market saturation in your target areas.',
      },
      {
        number: '03',
        title: 'Channel & Funnel Blueprint',
        description:
          'Design the acquisition sequence connecting campaigns, landing pages, enquiry capture, and verified measurement.',
      },
      {
        number: '04',
        title: 'Roadmap & Handover Review',
        description:
          'Deliver a concise, prioritized action plan and walk through next steps—ready for execution by you or with GrowthPilot.',
      },
    ],
    faqs: [
      {
        id: 'strategy-standalone',
        question: 'Can I request a strategy roadmap without signing up for ongoing management?',
        answer:
          'Yes. Digital strategy can be engaged as a standalone project. Once you receive the roadmap, you can execute it internally or discuss implementation with GrowthPilot.',
        category: 'Services & Scope',
      },
      {
        id: 'strategy-markets',
        question: 'Which markets can you research?',
        answer:
          'GrowthPilot works remotely with service businesses across India, the United States, United Kingdom, Australia, Canada, Ireland, and New Zealand.',
        category: 'Services & Scope',
      },
      {
        id: 'strategy-inputs',
        question: 'What information should I share before starting?',
        answer:
          'Your website URL, core services, target locations, approximate advertising budget, and any historical Google Ads or analytics context help make the roadmap immediately practical.',
        category: 'Before Working Together',
      },
      {
        id: 'strategy-guarantees',
        question: 'Are forecasts in a strategy document guaranteed results?',
        answer:
          'No. Any illustrative scenarios or planning estimates are for budgeting and prioritization only—never guarantees of leads, sales, or return on ad spend.',
        category: 'Measurement, Tracking & Results',
      },
    ],
    ctaHeadline: 'Planning a New Campaign or Market Expansion?',
    ctaSubheadline:
      'Start with a focused digital strategy review to map search demand, priorities, budget allocation, and tracking before launching.',
  },
];

export function getServicePageBySlug(slug: ServiceSlug): ServicePageContent {
  return servicePagesData.find((entry) => entry.slug === slug)!;
}
