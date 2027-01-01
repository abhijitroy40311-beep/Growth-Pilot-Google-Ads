import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Check, MessageCircle } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getRouteMetaByPath } from '../lib/routeMeta';
import { siteConfig } from '../data/siteConfig';
import { buildBreadcrumbSchema } from '../lib/seo';
import { buildWhatsAppContactUrl } from '../lib/validation';
import { trackConversionEvent } from '../lib/analytics';

const practiceFacts = [
  { label: 'Founder & Specialist', value: 'Abhijit Roy (1-on-1 client engagement)' },
  { label: 'Base & Coordination', value: 'Kolkata, India (IST) · AU, UK, IE & US East overlap' },
  { label: 'Verified Analytics ID', value: 'Google Analytics Credential #201105118' },
  { label: 'Billing Model', value: 'Clients own ad accounts and pay Google directly' },
];

const toolsAndPlatforms = [
  'Google Ads',
  'Google Analytics 4 (GA4)',
  'Google Tag Manager (GTM)',
  'Google Consent Mode v2',
  'Looker Studio',
  'React & TypeScript',
];

const philosophyPhases = [
  {
    step: '01',
    title: 'Understand',
    detail:
      'Clarify your trade economics, catchment area, buyer urgency, and what separates a profitable lead from wasted clicks.',
  },
  {
    step: '02',
    title: 'Plan',
    detail:
      'Map out campaign segmentation, negative keyword protection, page hierarchy, and verified primary conversion triggers.',
  },
  {
    step: '03',
    title: 'Build',
    detail:
      'Develop responsive landing pages, structured Search campaigns, and clean GA4 + Google Tag Manager configurations.',
  },
  {
    step: '04',
    title: 'Measure',
    detail:
      'Verify enquiry form submissions, phone clicks, and WhatsApp events using clean debugging—without inflating vanity counts.',
  },
  {
    step: '05',
    title: 'Improve',
    detail:
      'Review real search-term logs and visitor drop-offs systematically to refine targeting, bids, and enquiry conversion paths.',
  },
];

const operatingValues = [
  {
    code: '01',
    title: 'Clarity Over Complexity',
    description:
      'Recommendations are written in plain business language—explaining what is being changed, why it matters commercially, and what input is needed.',
  },
  {
    code: '02',
    title: 'Integrated Execution',
    description:
      'Paid search, landing page experience, and analytics tracking are handled together so clicks never stall on slow or confusing pages.',
  },
  {
    code: '03',
    title: 'Honest Attribution',
    description:
      'I separate raw engagement from genuine business enquiries so bidding decisions rely on confirmed leads rather than inflated surface numbers.',
  },
  {
    code: '04',
    title: 'Respect for Budget & Ownership',
    description:
      'You keep administrative control of every Google Ads and analytics asset with transparent scope and zero long-term lock-in traps.',
  },
];

export const About: React.FC = () => {
  const meta = getRouteMetaByPath('/about')!;
  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage
  );

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    path: '/about',
    structuredData: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ]),
  });

  return (
    <div className="min-h-screen bg-[#0E0E0D]">
      {/* Dark Editorial Hero */}
      <section className="gp-charcoal-gradient pt-16 pb-16 text-[#F6F4EF] sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C5A265]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                  About GrowthPilot · {siteConfig.tagline}
                </span>
              </div>

              <h1 className="font-editorial text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-[#F6F4EF] sm:text-5xl lg:text-[3.5rem]">
                Direct Specialist Execution. Transparent Paid Search &amp;{' '}
                <span className="italic text-[#D4B57E]">Measurement</span>.
              </h1>

              <p className="max-w-[60ch] text-base leading-relaxed text-[#C5C0B5] sm:text-lg">
                GrowthPilot is an independent Google Ads and conversion-focused
                web consultancy operated directly by Abhijit Roy. I work with
                HVAC, solar, dental, roofing, epoxy flooring, plumbing, and
                local service businesses across the US, UK, Australia, Canada,
                Ireland, New Zealand, and India.
              </p>
            </div>

            <aside
              aria-label="Consultant Credentials"
              className="lg:col-span-5 rounded-sm border border-[#C5A265]/30 bg-white/[0.03]"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 sm:px-6">
                <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#F6F4EF]">
                  <Award className="h-4 w-4 text-[#C5A265]" aria-hidden="true" />
                  <span>Consultant Credentials</span>
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#18C4A8]">
                  Verified
                </span>
              </div>
              <dl className="divide-y divide-white/10 px-5 sm:px-6">
                {practiceFacts.map((fact) => (
                  <div key={fact.label} className="py-3.5 space-y-1">
                    <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#989286]">
                      {fact.label}
                    </dt>
                    <dd className="text-sm text-[#F6F4EF]">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* White Brand Story & Positioning */}
      <section className="bg-white py-20 text-[#171614] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#C5A265]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A48045]">
                  01 · Why Independent
                </span>
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#171614]">
                Accountability Without Agency Layers
              </h2>
              <p className="text-sm leading-relaxed text-[#4D4942] sm:text-base">
                Many service businesses sign retainer contracts with multi-tier
                agencies only to find their ad campaigns passed to junior
                coordinators splitting attention across dozens of unrelated
                accounts.
              </p>
              <p className="text-sm leading-relaxed text-[#4D4942] sm:text-base">
                Working with GrowthPilot means the person auditing your search
                terms, refining negative keywords, shaping your landing page
                copy, and verifying GTM tags is the same specialist advising you
                directly on calls and WhatsApp.
              </p>
            </div>

            <div className="lg:col-span-6 space-y-5 border-t border-[#171614]/10 pt-8 lg:border-t-0 lg:border-l lg:border-[#171614]/10 lg:pl-10 lg:pt-0">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#0F9B84]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0F9B84]">
                  02 · Integrated Approach
                </span>
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#171614]">
                Connecting Search Intent, Web Architecture &amp; Data
              </h2>
              <ul className="space-y-3 text-sm text-[#171614]">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]" aria-hidden="true" />
                  <span>Intent-matched landing pages written for buyer questions and immediate calls</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]" aria-hidden="true" />
                  <span>Disciplined negative keyword guardrails blocking irrelevant or low-intent clicks</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]" aria-hidden="true" />
                  <span>Clean GA4 &amp; Tag Manager tracking for verified forms, calls, and WhatsApp enquiries</span>
                </li>
              </ul>

              <div className="border-t border-[#171614]/10 pt-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6C675E]">
                  Tools &amp; Platforms
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {toolsAndPlatforms.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-sm border border-[#171614]/12 bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#171614]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cream Working Sequence */}
      <section className="bg-[#F6F2EA] py-20 text-[#171614] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A48045]">
              03 · Working Sequence
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#171614] sm:text-4xl">
              Understand → Plan → Build → Measure → Improve
            </h2>
            <p className="text-sm text-[#4D4942] sm:text-base">
              A repeatable sequence that keeps decisions grounded in commercial
              priorities rather than vanity metrics.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {philosophyPhases.map((phase, idx) => (
              <div
                key={phase.step}
                className={`gp-editorial-light-card rounded-sm border-t-[3px] p-6 ${
                  idx % 2 === 0 ? 'border-t-[#C5A265]' : 'border-t-[#0F9B84]'
                }`}
              >
                <div className="font-mono text-xs font-semibold text-[#A48045] tabular-nums">
                  Phase {phase.step}
                </div>
                <h3 className="mt-3 font-editorial text-xl font-semibold text-[#171614]">
                  {phase.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4D4942]">
                  {phase.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Working Standards */}
      <section className="gp-charcoal-gradient py-20 text-[#F6F4EF] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-[#C5A265]" aria-hidden="true" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                  04 · Working Standards
                </span>
              </div>
              <h2 className="font-editorial text-3xl font-semibold text-[#F6F4EF] sm:text-4xl">
                What to Expect When Working Together
              </h2>
              <p className="text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                No exaggerated revenue promises, fabricated screenshots, or
                opaque retainers. You receive straightforward reporting tied to
                verified enquiry paths and full administrative control of your
                Google Ads and GA4 properties.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {operatingValues.map((val) => (
                <div
                  key={val.title}
                  className="rounded-sm border border-white/12 bg-white/[0.03] p-6"
                >
                  <div className="font-mono text-xs text-[#C5A265] tabular-nums">
                    {val.code} · Standard
                  </div>
                  <h3 className="mt-2.5 font-editorial text-xl font-semibold text-[#F6F4EF]">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C5C0B5]">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Gold Closing CTA */}
      <section className="gp-gold-gradient py-16 text-[#171614] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#171614]/75">
                Direct Review
              </p>
              <h2 className="font-editorial text-3xl font-semibold text-[#171614] sm:text-4xl">
                Ready to Review Your Campaigns or Landing Pages?
              </h2>
              <p className="text-sm text-[#171614]/82 sm:text-base">
                Share your service industry, target market, and website URL for
                a direct personal review.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-[#111110] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:bg-[#262522]"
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
                    event_label: 'about_cta_whatsapp',
                  })
                }
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm border border-[#171614]/40 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] transition-colors hover:bg-[#171614]/10"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <Link
                to="/services"
                className="inline-flex min-h-[48px] items-center px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#171614] underline underline-offset-4 hover:opacity-80"
              >
                View Services
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
