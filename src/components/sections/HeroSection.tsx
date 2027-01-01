import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowDown, Mail, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { buildWhatsAppContactUrl } from '../../lib/validation';
import { trackConversionEvent } from '../../lib/analytics';
import { scrollToTargetSmooth } from '../../lib/scrollLogic';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Magnet } from '../animation/Magnet';

export const HeroSection: React.FC = () => {
  const reducedMotion = useReducedMotion();

  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage
  );

  const scrollToNextSection = () => {
    scrollToTargetSmooth('stage-services', {
      offset: window.innerWidth < 1024 ? 84 : 76,
      duration: 620,
      reducedMotion,
    });
  };

  return (
    <section
      id="stage-hero"
      aria-labelledby="hero-heading"
      className="gp-charcoal-gradient relative overflow-hidden pt-16 pb-16 sm:pt-24 sm:pb-20 lg:pt-28 lg:pb-24"
    >
      {/* Subtle architectural hairline frame accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C5A265]/40 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-7">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#C5A265]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                Independent Google Ads Consultancy
              </span>
            </div>

            <h1
              id="hero-heading"
              className="font-editorial text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.02em] text-[#F6F4EF] sm:text-6xl lg:text-[4.25rem]"
            >
              Precision Google Ads for{' '}
              <span className="italic text-[#D4B57E]">Qualified</span> Service
              Enquiries.
            </h1>

            <p className="max-w-[58ch] text-base leading-relaxed text-[#C5C0B5] sm:text-lg">
              Direct, senior-level Google Ads management, PPC optimization, lead
              generation, and GA4 conversion tracking for HVAC, solar, dental,
              roofing, epoxy flooring, and plumbing businesses across the US, UK,
              Australia, Canada, Ireland, New Zealand, and India.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Magnet>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-sm bg-[#C5A265] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#111110] transition-colors duration-150 hover:bg-[#D4B57E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265]"
                >
                  <span>Request Account Review</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Magnet>

              <Link
                to="/services"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-sm border border-[#F6F4EF]/30 bg-transparent px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors duration-150 hover:border-[#C5A265] hover:text-[#D4B57E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265]"
              >
                <span>Explore Services</span>
              </Link>
            </div>
          </div>

          {/* Right Founder Portrait */}
          <div className="hidden lg:flex lg:col-span-5 items-center justify-center relative">
            <div className="relative flex h-[24rem] w-[24rem] items-center justify-center rounded-full border border-[#C5A265]/25 bg-white/[0.015]">
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-full border border-white/10"
              />
              <div className="relative h-[19.5rem] w-[19.5rem] overflow-hidden rounded-full border-2 border-[#C5A265]/45 shadow-[0_0_52px_rgba(197,162,101,0.20)]">
                <img
                  src="/assets/abhijit-roy-portrait.jpg"
                  alt="Abhijit Roy — Independent Google Ads Specialist"
                  width={312}
                  height={312}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  className="h-full w-full select-none object-cover object-top"
                />
              </div>
              <span className="absolute -bottom-3 rounded-full border border-[#C5A265]/35 bg-[#121210] px-4 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5A265]">
                Navigate Growth With Intelligence
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Supporting Contact & Navigation Strip */}
        <div className="mt-16 flex flex-col gap-5 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-[#C5C0B5]">
            {siteConfig.contact.email && (
              <a
                href={`mailto:${siteConfig.contact.email}`}
                onClick={() =>
                  trackConversionEvent('email_click', {
                    contact_method: 'email',
                    event_label: 'hero_direct_email',
                  })
                }
                className="inline-flex items-center gap-1.5 hover:text-[#D4B57E] transition-colors break-all"
              >
                <Mail className="h-3.5 w-3.5 text-[#C5A265] shrink-0" aria-hidden="true" />
                <span>{siteConfig.contact.email}</span>
              </a>
            )}
            {siteConfig.contact.phone && (
              <a
                href={`tel:${siteConfig.contact.phone}`}
                onClick={() =>
                  trackConversionEvent('phone_click', {
                    contact_method: 'phone',
                    event_label: 'hero_direct_phone',
                  })
                }
                className="inline-flex items-center gap-1.5 hover:text-[#D4B57E] transition-colors whitespace-nowrap"
              >
                <Phone className="h-3.5 w-3.5 text-[#C5A265] shrink-0" aria-hidden="true" />
                <span>{siteConfig.contact.phone}</span>
              </a>
            )}
            <a
              href={whatsappDirectHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackConversionEvent('whatsapp_click', {
                  contact_method: 'whatsapp',
                  event_label: 'hero_direct_whatsapp',
                })
              }
              className="inline-flex items-center gap-1.5 hover:text-[#18C4A8] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#18C4A8] shrink-0" aria-hidden="true" />
              <span>WhatsApp Direct</span>
            </a>
          </div>

          <button
            type="button"
            onClick={scrollToNextSection}
            className="inline-flex items-center gap-2 self-start sm:self-auto font-mono text-[11px] uppercase tracking-[0.18em] text-[#C5A265] hover:text-[#F6F4EF] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265] rounded-sm"
          >
            <span>Explore Services</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
