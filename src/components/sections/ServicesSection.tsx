import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const SERVICE_CARDS = [
  {
    number: '01',
    title: 'Google Ads Management',
    description:
      'End-to-end campaign structuring, audience targeting, bidding discipline, and weekly account hygiene tailored to service businesses.',
    href: '/services/google-ads',
    accent: 'border-t-[#C5A265]',
    numColor: 'text-[#C5A265]/40',
  },
  {
    number: '02',
    title: 'Google Search Ads',
    description:
      'High-intent search campaigns built to capture buyers actively looking for HVAC, solar, dental, roofing, epoxy, and plumbing services.',
    href: '/services/google-ads',
    accent: 'border-t-[#0F9B84]',
    numColor: 'text-[#0F9B84]/40',
  },
  {
    number: '03',
    title: 'PPC Optimization',
    description:
      'Systematic search-term pruning, negative keyword lists, ad-copy testing, and budget reallocation focused on cost per qualified enquiry.',
    href: '/services/conversion-optimization',
    accent: 'border-t-[#C5A265]',
    numColor: 'text-[#C5A265]/40',
  },
  {
    number: '04',
    title: 'Conversion Tracking',
    description:
      'Clean Google Tag Manager, GA4, and Consent Mode v2 configurations measuring form submissions, calls, email, and WhatsApp clicks.',
    href: '/services/analytics-tracking',
    accent: 'border-t-[#0F9B84]',
    numColor: 'text-[#0F9B84]/40',
  },
  {
    number: '05',
    title: 'Keyword & Market Strategy',
    description:
      'Commercial-intent keyword mapping, competitor positioning audits, and geo-targeted catchment planning before budget goes live.',
    href: '/services/digital-strategy',
    accent: 'border-t-[#C5A265]',
    numColor: 'text-[#C5A265]/40',
  },
  {
    number: '06',
    title: 'Lead Generation & Landing Pages',
    description:
      'Focused, fast-loading landing page structure and clear enquiry flows engineered to turn paid search clicks into real conversations.',
    href: '/services/website-design-development',
    accent: 'border-t-[#0F9B84]',
    numColor: 'text-[#0F9B84]/40',
  },
];

export const ServicesSection: React.FC = () => {
  return (
    <section
      id="stage-services"
      aria-labelledby="services-heading"
      className="bg-[#F6F2EA] py-20 text-[#171614] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-3">
            <span className="h-px w-6 bg-[#C5A265]" aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A48045]">
              Services
            </span>
            <span className="h-px w-6 bg-[#C5A265]" aria-hidden="true" />
          </div>
          <h2
            id="services-heading"
            className="mt-3 font-editorial text-3xl font-semibold tracking-[-0.02em] text-[#171614] sm:text-4xl lg:text-[2.75rem]"
          >
            Focused Paid Search &amp; Measurement Capabilities
          </h2>
          <p className="mt-4 text-base text-[#4D4942] leading-relaxed">
            Every capability is designed to protect ad spend, sharpen intent, and
            connect Google Ads performance directly to verified enquiries.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CARDS.map((card) => (
            <Link
              key={card.number}
              to={card.href}
              className={`gp-editorial-light-card group flex h-full flex-col justify-between rounded-sm border-t-[3px] p-7 sm:p-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265] ${card.accent}`}
            >
              <div>
                <span
                  aria-hidden="true"
                  className={`font-editorial text-4xl font-semibold leading-none tabular-nums ${card.numColor}`}
                >
                  {card.number}
                </span>
                <h3 className="mt-4 font-editorial text-2xl font-semibold leading-snug text-[#171614]">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4D4942]">
                  {card.description}
                </p>
              </div>

              <div className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#A48045] transition-colors group-hover:text-[#171614]">
                <span>Learn more</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
