export type FAQCategory =
  | 'All'
  | 'Services & Scope'
  | 'Process & Campaign Management'
  | 'Measurement, Tracking & Results'
  | 'Pricing, Billing & Support'
  | 'Before Working Together';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: Exclude<FAQCategory, 'All'>;
}

export const faqCategories: FAQCategory[] = [
  'All',
  'Services & Scope',
  'Process & Campaign Management',
  'Measurement, Tracking & Results',
  'Pricing, Billing & Support',
  'Before Working Together',
];

export const faqsData: FAQItem[] = [
  // Services & Scope
  {
    id: 'services-provided',
    question: 'What services does GrowthPilot provide?',
    answer:
      'GrowthPilot provides independent freelance Google Ads services, including campaign setup and management, PPC optimization, keyword research, lead-generation campaigns, conversion tracking, Google Tag Manager support and Google Analytics 4 measurement. The exact services included in an engagement are agreed in a written proposal or Scope of Work.',
    category: 'Services & Scope',
  },
  {
    id: 'marketing-agency',
    question: 'Is GrowthPilot a marketing agency?',
    answer:
      'No. GrowthPilot is the independent freelance Google Ads service of Abhijit Roy. It is not a marketing agency and is not affiliated with or endorsed by Google.',
    category: 'Services & Scope',
  },
  {
    id: 'types-of-businesses',
    question: 'What types of businesses do you work with?',
    answer:
      'We focus on businesses that want to use paid search and performance advertising to generate enquiries, calls, leads, appointments or sales. Our suitability depends on the business model, target market, budget, website or landing-page experience, and ability to handle incoming leads.',
    category: 'Services & Scope',
  },
  {
    id: 'countries-served',
    question: 'Which countries do you serve?',
    answer:
      'GrowthPilot is based in Kolkata, India and can work remotely with suitable businesses in India and other markets, including the United States, United Kingdom, Australia, Canada, Ireland and New Zealand. Service availability and any country-specific requirements are confirmed during the initial discussion.',
    category: 'Services & Scope',
  },
  {
    id: 'websites-or-landing-pages',
    question: 'Do you build websites or landing pages?',
    answer:
      'Website or landing-page work is not automatically included in Google Ads management. Any landing-page review, tracking-related implementation or additional development work must be discussed and included in the written scope before it begins.',
    category: 'Services & Scope',
  },

  // Process & Campaign Management
  {
    id: 'how-process-works',
    question: 'How does the process work?',
    answer:
      'A typical engagement follows these steps: Initial discussion: We learn about your business, services, target audience and objectives. Account and website review: Where access is provided, we review relevant advertising accounts, tracking and landing pages. Proposal and scope: We outline the recommended work, responsibilities, fees and expected timelines. Setup or optimization: After written approval and access, we perform the agreed campaign work. Monitoring and reporting: We review campaign activity, measurement and performance, then recommend improvements. The actual process and timeline depend on the scope and the condition of the existing accounts and website.',
    category: 'Process & Campaign Management',
  },
  {
    id: 'account-ownership',
    question: 'Will I own my Google Ads account?',
    answer:
      "Yes. Unless a different arrangement is agreed in writing, the Client's Google Ads account and business assets remain the Client's property. We recommend that clients maintain their own account ownership and billing details and provide GrowthPilot with the access permissions needed to perform the agreed work.",
    category: 'Process & Campaign Management',
  },
  {
    id: 'existing-campaigns',
    question: 'Do you work with existing Google Ads campaigns?',
    answer:
      'Yes. Where appropriate, we can review existing campaigns, identify optimization opportunities, assess conversion tracking and recommend improvements. We will first review the available information and confirm what can reasonably be addressed within the agreed scope.',
    category: 'Process & Campaign Management',
  },
  {
    id: 'reports',
    question: 'Do you provide reports?',
    answer:
      "Reporting arrangements are agreed as part of the service scope. Reports may cover relevant campaign activity, spend, conversions, cost per conversion, search terms, lead-generation activity and optimization work, depending on the available data and tracking setup. Advertising-platform measurements may differ from a business's own CRM, call records or sales records.",
    category: 'Process & Campaign Management',
  },

  // Measurement, Tracking & Results
  {
    id: 'guarantee-results',
    question: 'Can you guarantee leads, sales or a specific ROAS?',
    answer:
      'No. GrowthPilot does not guarantee a particular number of leads, calls, enquiries, bookings or sales, or a specific cost per lead, conversion rate or return on ad spend. Results can be affected by competition, auction prices, demand, budget, seasonality, website quality, pricing, sales follow-up, business operations, tracking limitations and advertising-platform changes. Our role is to manage and optimize the agreed campaigns and measurement work, not to promise a particular commercial outcome.',
    category: 'Measurement, Tracking & Results',
  },
  {
    id: 'conversion-tracking-setup',
    question: 'Do you set up conversion tracking?',
    answer:
      'Conversion tracking and measurement support can be included in the agreed scope. Depending on the project, this may involve Google Tag Manager, Google Analytics 4 and relevant Google Ads conversion events. The required access, implementation work and testing will be discussed before setup.',
    category: 'Measurement, Tracking & Results',
  },
  {
    id: 'measurable-actions',
    question: 'What actions can be measured as conversions?',
    answer:
      'Depending on the website and implementation, measurement may include successful enquiry-form submissions, telephone-link clicks, WhatsApp-link clicks, email-link clicks or appointment-related enquiry actions. A click or form event does not necessarily mean that a qualified lead became a customer or generated revenue. Where possible, clients should compare advertising reports with their own lead and sales records.',
    category: 'Measurement, Tracking & Results',
  },
  {
    id: 'cookies-and-tracking',
    question: 'Does the website use cookies or tracking technologies?',
    answer:
      "The GrowthPilot website includes a cookie-consent banner with options to accept all optional technologies, reject non-essential technologies or customize analytics and advertising preferences. Necessary storage is used for basic website functions and remembering your consent choice. Optional analytics and advertising technologies are controlled through the site's consent settings and Google Consent Mode signals. You can reopen or change your preferences using Cookie Settings in the website footer. More information is available in our Privacy Policy.",
    category: 'Measurement, Tracking & Results',
  },

  // Pricing, Billing & Support
  {
    id: 'management-cost',
    question: 'How much does Google Ads management cost?',
    answer:
      'Pricing depends on the scope of work, campaign complexity, number of services or locations, tracking requirements and level of ongoing support. Depending on the engagement, fees may be structured as a recurring management fee, a project fee or milestone-based payments. We provide the applicable pricing and payment terms in a written proposal before work begins.',
    category: 'Pricing, Billing & Support',
  },
  {
    id: 'ad-spend-included',
    question: 'Is Google Ads advertising spend included in your management fee?',
    answer:
      "No. Advertising spend is separate from GrowthPilot's service fees. Where supported and agreed, clients pay Google or the relevant advertising platform directly through their own billing account. The Client is responsible for its advertising budget and platform-billed charges.",
    category: 'Pricing, Billing & Support',
  },
  {
    id: 'long-term-contract',
    question: 'Do you require a long-term contract?',
    answer:
      'A long-term commitment is not automatically required. Any minimum term, notice period or cancellation arrangement will be explained in the written proposal or Scope of Work before the engagement begins. If no notice period is specified in writing, either party may end an ongoing engagement by written notice, with payment due for work already performed and approved non-cancellable costs.',
    category: 'Pricing, Billing & Support',
  },
  {
    id: 'refunds',
    question: 'Do you offer refunds?',
    answer:
      'Refund requests are considered individually, based on the written agreement, work completed, third-party costs and applicable law. Fees for completed work and third-party charges already incurred are not automatically refundable unless required by law or agreed in writing.',
    category: 'Pricing, Billing & Support',
  },
  {
    id: 'free-trial',
    question: 'Do you offer a free trial?',
    answer:
      'A free trial is not automatically included with every service. Any trial, introductory offer or waived management fee must be specifically offered and confirmed in writing, with its duration, scope and conditions clearly stated.',
    category: 'Pricing, Billing & Support',
  },
  {
    id: 'contact-growthpilot',
    question: 'How can I contact GrowthPilot?',
    answer:
      'You can contact GrowthPilot using: Email: growthpilot.agency.global@gmail.com | Phone: +91 8777202487 | WhatsApp: https://wa.me/918777202487. You can also use the contact form on the website to describe your business, service requirements and goals.',
    category: 'Pricing, Billing & Support',
  },

  // Before Working Together
  {
    id: 'prepare-before-proposal',
    question: 'What should I prepare before requesting a proposal?',
    answer:
      "It is helpful to have your business website, target locations, services or products, approximate advertising budget, business goals and any existing Google Ads account information available. You do not need to share passwords through the contact form. If an engagement moves forward, suitable account access can be arranged through the relevant platforms' permission systems.",
    category: 'Before Working Together',
  },
  {
    id: 'how-to-get-started',
    question: 'How do I get started?',
    answer:
      'Use the website contact form or contact GrowthPilot directly by email or WhatsApp. Share a short description of your business and what you want to achieve through Google Ads. We can then discuss whether the service is suitable and, if appropriate, prepare a written proposal outlining the recommended work, fees and responsibilities.',
    category: 'Before Working Together',
  },
];
