import React from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  Target,
  TrendingUp,
  BarChart3,
  Compass,
  Check,
  ArrowRight,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getRouteMetaByPath } from '../lib/routeMeta';
import { buildServicesStructuredData } from '../lib/seo';
import { servicesData } from '../data/services';
import { siteConfig } from '../data/siteConfig';
import { buildWhatsAppContactUrl } from '../lib/validation';
import { trackConversionEvent } from '../lib/analytics';
import { scrollToTargetSmooth } from '../lib/scrollLogic';
import { useReducedMotion } from '../hooks/useReducedMotion';

const iconMap = {
  Globe,
  Target,
  TrendingUp,
  BarChart3,
  Compass,
};

const SERVICE_DETAIL_ROUTES: Record<string, string> = {
  'website-development': '/services/website-design-development',
  'google-ads': '/services/google-ads',
  'conversion-optimization': '/services/conversion-optimization',
  'analytics-tracking': '/services/analytics-tracking',
  'digital-strategy': '/services/digital-strategy',
};

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discovery & Account Audit',
    description:
      'Review your services, target markets, existing Google Ads history, landing-page clarity, and current GA4/GTM tracking setup.',
    ringClass: 'border-[#C5A265] text-[#D4B57E]',
  },
  {
    number: '02',
    title: 'Strategy & Measurement Plan',
    description:
      'Map commercial keyword intent, negative keyword guardrails, page hierarchy, and consent-aware conversion tracking before spending budget.',
    ringClass: 'border-[#18C4A8] text-[#18C4A8]',
  },
  {
    number: '03',
    title: 'Build, Configure & QA Launch',
    description:
      'Implement structured campaigns, responsive landing pages, and verified form, phone, email, and WhatsApp tracking across devices.',
    ringClass: 'border-[#C5A265] text-[#D4B57E]',
  },
  {
    number: '04',
    title: 'Ongoing Optimization & Reporting',
    description:
      'Prune irrelevant search terms, refine bidding and landing-page friction, and share plain-English reporting tied to real enquiries.',
    ringClass: 'border-[#18C4A8] text-[#18C4A8]',
  },
];

export const Services: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const structuredData = buildServicesStructuredData();
  const meta = getRouteMetaByPath('/services')!;

  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage
  );

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    path: '/services',
    structuredData,
  });

  return (
    <div className="min-h-screen bg-[#0E0E0D]">
      {/* Dark Editorial Hero */}
      <section className="gp-charcoal-gradient pt-16 pb-16 text-[#F6F4EF] sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#C5A265]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                Capabilities · Five Integrated Disciplines
              </span>
            </div>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-[#F6F4EF] sm:text-5xl lg:text-[3.75rem]">
              Search Campaigns, Websites &amp;{' '}
              <span className="italic text-[#D4B57E]">Measurement</span> Built
              Together.
            </h1>

            <p className="max-w-[60ch] text-base leading-relaxed text-[#C5C0B5] sm:text-lg">
              Practical acquisition systems for service businesses—combining
              high-intent Google Ads management, conversion-focused websites and
              landing pages, and trustworthy GA4 + GTM tracking.
            </p>
          </div>

          {/* Service Jump Strip */}
          <div className="mt-10 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-6">
            {servicesData.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTargetSmooth(s.id, {
                    offset: window.innerWidth < 1024 ? 92 : 84,
                    duration: 580,
                    reducedMotion,
                  });
                }}
                className="inline-flex min-h-[40px] items-center rounded-sm border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#C5C0B5] transition-colors hover:border-[#C5A265] hover:text-[#F6F4EF] sm:text-sm"
              >
                <span className="mr-1.5 font-mono text-[#C5A265]">{s.number}.</span>
                {s.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Gold Quick Band */}
      <section aria-label="Service Philosophy" className="gp-gold-gradient text-[#171614]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:divide-x lg:divide-[#171614]/15">
            <div className="flex items-center gap-2.5 lg:justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#111110]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                100% Client-Owned Accounts
              </span>
            </div>
            <div className="flex items-center gap-2.5 lg:justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0F9B84]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                Direct Specialist Execution
              </span>
            </div>
            <div className="flex items-center gap-2.5 lg:justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[#111110]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                No Long-Term Lock-In
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Cream Editorial Service Catalog */}
      <section className="bg-[#F6F2EA] py-20 text-[#171614] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {servicesData.map((service, idx) => {
            const IconComponent = iconMap[service.iconName];
            const accentBorder = idx % 2 === 0 ? 'border-t-[#C5A265]' : 'border-t-[#0F9B84]';
            const numAccent = idx % 2 === 0 ? 'text-[#A48045]' : 'text-[#0F9B84]';

            return (
              <article
                key={service.id}
                id={service.id}
                className={`gp-editorial-light-card scroll-mt-24 rounded-sm border-t-[3px] p-7 sm:p-10 lg:p-12 ${accentBorder}`}
              >
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#171614]/12 bg-[#FAF8F4] text-[#A48045]">
                        <IconComponent className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className={`font-mono text-xs font-semibold uppercase tracking-[0.16em] ${numAccent}`}>
                        Discipline {service.number}
                      </span>
                    </div>

                    <h2 className="font-editorial text-2xl font-semibold text-[#171614] sm:text-3xl">
                      {service.title}
                    </h2>

                    <p className="max-w-[60ch] text-sm leading-relaxed text-[#4D4942] sm:text-base">
                      {service.fullDescription}
                    </p>

                    <div className="rounded-sm border border-[#171614]/10 bg-[#FAF8F4] p-4 text-xs leading-relaxed text-[#4D4942] sm:text-sm">
                      <strong className="text-[#171614]">Best Fit:</strong>{' '}
                      {service.idealFor}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Link
                        to={SERVICE_DETAIL_ROUTES[service.id] || '/services'}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#111110] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:bg-[#C5A265] hover:text-[#111110]"
                      >
                        <span>Explore Service Details</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        to="/contact"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#171614]/25 bg-transparent px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] transition-colors hover:border-[#C5A265] hover:text-[#A48045]"
                      >
                        <span>Inquire About This Service</span>
                      </Link>
                    </div>
                  </div>

                  <div className="lg:col-span-5 grid grid-cols-1 gap-6 border-t border-[#171614]/10 pt-6 lg:border-t-0 lg:border-l lg:border-[#171614]/10 lg:pl-8 lg:pt-0">
                    <div>
                      <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#A48045]">
                        Core Capabilities
                      </h3>
                      <ul className="mt-3 space-y-2.5 text-sm text-[#171614]">
                        {service.capabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2.5">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]"
                              aria-hidden="true"
                            />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-[#171614]/10 pt-5">
                      <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#6C675E]">
                        Project Deliverables
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-[#4D4942]">
                        {service.deliverables.map((del) => (
                          <li key={del} className="flex items-start gap-2.5">
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#A48045]"
                              aria-hidden="true"
                            />
                            <span>{del}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Dark Working Process Section */}
      <section className="gp-charcoal-gradient py-20 text-[#F6F4EF] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#C5A265]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                  Working Process
                </span>
              </div>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#F6F4EF] sm:text-4xl">
                How Every Engagement Moves From Audit to Results.
              </h2>
              <p className="text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                Clear milestones, direct communication, and verified measurement
                keep every project focused on commercial outcomes.
              </p>
            </div>

            <ol className="lg:col-span-7 divide-y divide-white/12 border-y border-white/12">
              {PROCESS_STEPS.map((step) => (
                <li key={step.number} className="flex items-start gap-5 py-7">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-semibold ${step.ringClass}`}
                  >
                    {step.number}
                  </span>
                  <div className="space-y-1.5 pt-0.5">
                    <h3 className="font-editorial text-2xl font-semibold text-[#F6F4EF]">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#C5C0B5]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Gold Conversion CTA */}
      <section className="gp-gold-gradient py-16 text-[#171614] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#171614]/75">
                Start a Conversation
              </p>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#171614] sm:text-4xl">
                Not Sure Which Service Fits Your Goals First?
              </h2>
              <p className="text-sm leading-relaxed text-[#171614]/82 sm:text-base">
                Share your website, target market, and challenges. I will review
                your setup personally and recommend a clear starting sequence.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:bg-[#262522]"
                >
                  <span>Request Free Review</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={whatsappDirectHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackConversionEvent('whatsapp_click', {
                      contact_method: 'whatsapp',
                      event_label: 'services_cta_whatsapp',
                    })
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-[#171614]/40 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] transition-colors hover:bg-[#171614]/10"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
              {siteConfig.contact.phone && (
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  onClick={() =>
                    trackConversionEvent('phone_click', {
                      contact_method: 'phone',
                      event_label: 'services_cta_phone',
                    })
                  }
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#171614]/85 underline underline-offset-4 hover:text-[#171614]"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Or call {siteConfig.contact.phone}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;
