import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discovery & Account Audit',
    description:
      'Review your services, target markets, current Google Ads history, landing-page clarity, and existing GA4/GTM tracking setup.',
    ringClass: 'border-[#C5A265] text-[#D4B57E]',
  },
  {
    number: '02',
    title: 'Strategy & Tracking Architecture',
    description:
      'Define commercial keyword intent, negative keyword guardrails, campaign structure, and consent-aware conversion tracking before spending budget.',
    ringClass: 'border-[#18C4A8] text-[#18C4A8]',
  },
  {
    number: '03',
    title: 'Campaign Build & QA Launch',
    description:
      'Launch segmented search campaigns, aligned ad copy, and verified form, call, email, and WhatsApp event triggers across mobile and desktop.',
    ringClass: 'border-[#C5A265] text-[#D4B57E]',
  },
  {
    number: '04',
    title: 'Ongoing Optimization & Reporting',
    description:
      'Weekly search-term pruning, bid adjustments, landing-page refinement, and plain-English reporting tied to real enquiry outcomes.',
    ringClass: 'border-[#18C4A8] text-[#18C4A8]',
  },
];

export const GrowthTimeline: React.FC = () => {
  return (
    <section
      id="stage-process"
      aria-labelledby="process-heading"
      className="gp-charcoal-gradient py-20 text-[#F6F4EF] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left Sticky Editorial Intro */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#C5A265]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                Working Process
              </span>
            </div>

            <h2
              id="process-heading"
              className="font-editorial text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#F6F4EF] sm:text-4xl lg:text-[2.75rem]"
            >
              A Clear Four-Step Path From Audit to Qualified Leads.
            </h2>

            <p className="max-w-[46ch] text-base leading-relaxed text-[#C5C0B5]">
              Every engagement follows a transparent, milestone-driven process so
              you always know what is being tested, what is measured, and where
              your advertising budget is going.
            </p>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-sm border border-[#C5A265]/60 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#D4B57E] transition-colors hover:bg-[#C5A265] hover:text-[#111110] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265]"
              >
                <span>Start With an Audit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Vertically Stacked Numbered Steps */}
          <ol className="lg:col-span-7 divide-y divide-white/12 border-y border-white/12">
            {PROCESS_STEPS.map((step) => (
              <li key={step.number} className="py-8 sm:py-9">
                <div className="flex items-start gap-5 sm:gap-7">
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-semibold tabular-nums ${step.ringClass}`}
                  >
                    {step.number}
                  </span>
                  <div className="space-y-2 pt-0.5">
                    <h3 className="font-editorial text-2xl font-semibold leading-snug text-[#F6F4EF]">
                      {step.title}
                    </h3>
                    <p className="max-w-[56ch] text-sm leading-relaxed text-[#C5C0B5] sm:text-base">
                      {step.description}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
