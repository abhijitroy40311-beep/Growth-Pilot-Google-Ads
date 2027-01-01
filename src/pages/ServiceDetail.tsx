import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  Compass,
  Globe,
  MessageCircle,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { buildServiceDetailStructuredData } from '../lib/seo';
import {
  ServiceSlug,
  getServicePageBySlug,
  servicePagesData,
} from '../data/servicePages';
import { siteConfig } from '../data/siteConfig';
import { buildWhatsAppContactUrl } from '../lib/validation';
import { trackConversionEvent } from '../lib/analytics';
import { FAQAccordion } from '../components/ui/FAQAccordion';

const ICON_MAP = {
  Globe,
  Target,
  TrendingUp,
  BarChart3,
  Compass,
};

const WHY_GROWTHPILOT_ITEMS = [
  {
    title: 'Independent Specialist Approach',
    description:
      'Work directly with Abhijit Roy from initial audit through execution—never handed off to junior coordinators.',
  },
  {
    title: 'Strategic Planning First',
    description:
      'Every campaign, page, and tracking tag follows a written scope aligned with your target market and budget.',
  },
  {
    title: 'Data-Driven Optimization',
    description:
      'Ongoing decisions rely on real search-term logs, verified conversion actions, and observed user friction.',
  },
  {
    title: 'Conversion-Focused Thinking',
    description:
      'Traffic is only useful when paired with clear messaging, mobile usability, and low-friction enquiry paths.',
  },
  {
    title: 'Transparent Measurement',
    description:
      '100% client-owned accounts, PII-free tracking hygiene, and honest reporting without fabricated promises.',
  },
];

export interface ServiceDetailProps {
  slug: ServiceSlug;
}

export const ServiceDetail: React.FC<ServiceDetailProps> = ({ slug }) => {
  const service = getServicePageBySlug(slug);
  const IconComponent = ICON_MAP[service.iconName];

  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    `Hi GrowthPilot! I'd like to discuss ${service.title}.`
  );

  useDocumentMeta({
    title: service.seoTitle,
    description: service.seoDescription,
    path: service.path,
    structuredData: buildServiceDetailStructuredData(slug),
  });

  const otherServices = servicePagesData.filter((item) => item.slug !== slug);

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F4F5F7]">
      {/* SECTION 1: Breadcrumb & Hero */}
      <section className="relative border-b border-white/10 pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs text-[#8890A0]"
          >
            <Link to="/" className="hover:text-[#F4F5F7] transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/30" aria-hidden="true" />
            <Link to="/services" className="hover:text-[#F4F5F7] transition-colors">
              Services
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-white/30" aria-hidden="true" />
            <span className="text-[#18C4A8]">{service.shortTitle}</span>
          </nav>

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md border border-white/12 bg-[#111318] text-[#18C4A8]">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#18C4A8]">
                  Discipline {service.number} · GrowthPilot
                </span>
              </div>

              <h1 className="font-editorial text-4xl font-semibold tracking-[-0.02em] text-[#F4F5F7] leading-[1.08] sm:text-5xl lg:text-[3.5rem]">
                {service.heroHeadline}
              </h1>

              <p className="max-w-[60ch] text-base leading-relaxed text-[#A6ADBB] sm:text-lg">
                {service.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#C5A265] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] transition-colors hover:bg-[#D4B57E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265]"
                >
                  <span>Discuss This Service</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/services"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-white/20 bg-transparent px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F5F7] transition-colors hover:border-[#18C4A8]/70 hover:text-[#18C4A8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to All Services</span>
                </Link>
              </div>
            </div>

            {/* Right Structured Visual Panel */}
            <aside className="lg:col-span-5 rounded-lg border border-white/12 bg-[#111318] p-6 sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#F4F5F7]">
                  At a Glance
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18C4A8]">
                  {service.number} / 05
                </span>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-[#A6ADBB]">
                {service.benefits.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#18C4A8]"
                      aria-hidden="true"
                    />
                    <span className="text-[#F4F5F7]/90">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#8890A0]">
                <span>Direct specialist execution</span>
                <span className="font-mono text-[#C5A265]">No Lock-In</span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* SECTION 2: Service Overview */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#18C4A8]">
                Service Overview
              </p>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#F4F5F7] sm:text-4xl">
                {service.overviewHeading}
              </h2>
              {service.overviewParagraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="max-w-[64ch] text-sm leading-relaxed text-[#A6ADBB] sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="lg:col-span-5 rounded-lg border border-white/12 bg-[#111318] p-6 sm:p-8 space-y-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#C5A265]">
                Common Problems Addressed
              </h3>
              <ul className="divide-y divide-white/10 text-sm text-[#A6ADBB]">
                {service.problemsAddressed.map((problem) => (
                  <li key={problem} className="flex items-start gap-3 py-3 first:pt-1 last:pb-0">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C5A265]"
                    />
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Core Capabilities */}
      <section className="border-b border-white/10 bg-[#0D0F13] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#18C4A8]">
              Core Capabilities
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#F4F5F7] sm:text-4xl">
              What We Focus On in {service.shortTitle}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {service.capabilities.map((cap) => (
              <div
                key={cap.number}
                className="rounded-lg border border-white/10 bg-[#111318] p-6 sm:p-7 transition-colors hover:border-[#18C4A8]/45"
              >
                <span className="font-mono text-xs font-semibold text-[#18C4A8]">
                  {cap.number}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#F4F5F7]">
                  {cap.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A6ADBB]">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: What Is Included */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C5A265]">
              What Is Included
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#F4F5F7] sm:text-4xl">
              Deliverables &amp; Practical Scope
            </h2>
            <p className="text-sm text-[#A6ADBB] sm:text-base">
              Exact deliverables for your engagement are confirmed in a written proposal or Scope of Work before any project begins.
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {service.deliverables.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-md border border-white/10 bg-[#111318] p-4 sm:p-5 text-sm text-[#F4F5F7]/90"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#18C4A8]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SECTION 5: Working Process */}
      <section className="border-b border-white/10 bg-[#0D0F13] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#18C4A8]">
                Working Process
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#F4F5F7] sm:text-4xl">
                Four Clear Steps From Kickoff to Review.
              </h2>
              <p className="text-sm leading-relaxed text-[#A6ADBB] sm:text-base">
                Every stage is documented clearly so you know what is happening, what access is needed, and how progress is measured.
              </p>
            </div>

            <ol className="lg:col-span-7 divide-y divide-white/10 border-y border-white/10">
              {service.processSteps.map((step, index) => (
                <li key={step.number} className="flex items-start gap-5 py-6 sm:py-7">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-semibold ${
                      index % 2 === 0
                        ? 'border-[#C5A265] text-[#C5A265]'
                        : 'border-[#18C4A8] text-[#18C4A8]'
                    }`}
                  >
                    {step.number}
                  </span>
                  <div className="space-y-1.5 pt-0.5">
                    <h3 className="text-lg font-semibold text-[#F4F5F7]">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#A6ADBB]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* SECTION 6: Why GrowthPilot */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#C5A265]">
              Why GrowthPilot
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#F4F5F7] sm:text-4xl">
              Direct Execution Built Around Clarity &amp; Ownership.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_GROWTHPILOT_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-white/10 bg-[#111318] p-5 space-y-2.5"
              >
                <ShieldCheck className="h-5 w-5 text-[#18C4A8]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-[#F4F5F7]">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#A6ADBB]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: Service-Specific FAQ */}
      <section className="border-b border-white/10 bg-[#0D0F13] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#18C4A8]">
              Frequently Asked Questions
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#F4F5F7] sm:text-4xl">
              Common Questions About {service.shortTitle}
            </h2>
          </div>

          <FAQAccordion items={service.faqs} />
        </div>
      </section>

      {/* Other Services Navigation Strip */}
      <section className="border-b border-white/10 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.16em] text-[#8890A0]">
            Explore Other Services
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {otherServices.map((item) => (
              <Link
                key={item.slug}
                to={item.path}
                className="group flex items-center justify-between rounded-md border border-white/10 bg-[#111318] px-4 py-3.5 text-sm text-[#F4F5F7] transition-colors hover:border-[#18C4A8]/60"
              >
                <span className="truncate pr-2">
                  <span className="font-mono text-xs text-[#18C4A8] mr-2">
                    {item.number}
                  </span>
                  {item.shortTitle}
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#8890A0] transition-transform group-hover:translate-x-0.5 group-hover:text-[#18C4A8]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: Final CTA */}
      <section className="gp-gold-gradient py-16 text-[#171614] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[#171614] sm:text-4xl">
                {service.ctaHeadline}
              </h2>
              <p className="text-sm leading-relaxed text-[#171614]/85 sm:text-base">
                {service.ctaSubheadline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:bg-[#262522]"
              >
                <span>Discuss This Service</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent('whatsapp_click', {
                    contact_method: 'whatsapp',
                    event_label: `service_${slug}_whatsapp`,
                  })
                }
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-[#171614]/40 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] transition-colors hover:bg-[#171614]/10"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <Link
                to="/services"
                className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#171614] underline underline-offset-4 hover:opacity-80"
              >
                <span>All Services</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServiceDetail;
