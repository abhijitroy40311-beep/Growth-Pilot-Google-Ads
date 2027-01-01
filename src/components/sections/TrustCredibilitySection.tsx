import React from 'react';
import { Award, Globe2, ShieldCheck, BarChart3, UserCheck } from 'lucide-react';

const CREDENTIALS = [
  {
    icon: Award,
    eyebrow: 'Verified Credential',
    title: 'Google Analytics Certified',
    detail: 'Credential ID #201105118 · Issued by Google',
  },
  {
    icon: ShieldCheck,
    eyebrow: 'Privacy Architecture',
    title: 'GTM & Consent Mode v2',
    detail: 'Consent-gated measurement with clean dataLayer hygiene',
  },
  {
    icon: UserCheck,
    eyebrow: 'Operating Model',
    title: 'Direct Specialist Access',
    detail: 'Handled personally by Abhijit Roy — no junior handoffs',
  },
  {
    icon: Globe2,
    eyebrow: 'International Coverage',
    title: '7 Target Markets',
    detail: 'US, UK, Australia, Canada, Ireland, New Zealand & India',
  },
  {
    icon: BarChart3,
    eyebrow: 'Industry Focus',
    title: 'Service-Business Trades',
    detail: 'HVAC, Solar, Dental, Roofing, Epoxy Flooring & Plumbing',
  },
];

export const TrustCredibilitySection: React.FC = () => {
  return (
    <section
      aria-labelledby="trust-heading"
      className="bg-white py-16 text-[#171614] sm:py-20 border-b border-[#171614]/8"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A48045]">
            Credentials &amp; Foundations
          </p>
          <h2
            id="trust-heading"
            className="mt-3 font-editorial text-2xl font-semibold tracking-[-0.015em] text-[#171614] sm:text-3xl"
          >
            Built on Verified Qualifications &amp; Transparent Ownership
          </h2>
        </div>

        <div className="mt-10 flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0">
          {CREDENTIALS.map(({ icon: Icon, eyebrow, title, detail }) => (
            <div
              key={title}
              className="min-w-[240px] snap-start rounded-sm border border-[#171614]/10 bg-[#FAF8F4] p-5 transition-colors hover:border-[#C5A265]/60 lg:min-w-0"
            >
              <Icon className="h-5 w-5 text-[#A48045]" aria-hidden="true" />
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6C675E]">
                {eyebrow}
              </p>
              <p className="mt-1 font-editorial text-lg font-semibold leading-snug text-[#171614]">
                {title}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4D4942]">
                {detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
