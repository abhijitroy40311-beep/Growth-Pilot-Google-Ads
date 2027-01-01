import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { buildWhatsAppContactUrl } from '../../lib/validation';
import { trackConversionEvent } from '../../lib/analytics';

export const FinalCTASection: React.FC = () => {
  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage
  );

  return (
    <section
      id="stage-cta"
      aria-labelledby="cta-heading"
      className="gp-gold-gradient py-20 text-[#171614] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#171614]/75">
              Ready for Better Enquiries
            </p>
            <h2
              id="cta-heading"
              className="font-editorial text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-[#171614] sm:text-4xl lg:text-[2.85rem]"
            >
              Let&apos;s Review Your Google Ads Account &amp; Tracking Setup.
            </h2>
            <p className="max-w-[54ch] text-base leading-relaxed text-[#171614]/82">
              Share your website, target locations, and goals. I review every
              enquiry personally and respond within {siteConfig.contact.responseWindow.toLowerCase()} with honest, practical recommendations.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3.5 sm:flex-row lg:flex-col lg:items-end">
            <div className="flex w-full flex-col gap-3 sm:flex-row lg:justify-end">
              <Link
                to="/contact"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-sm bg-[#111110] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#F6F4EF] transition-colors hover:bg-[#262522] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111110]"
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
                    event_label: 'cta_banner_whatsapp',
                  })
                }
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-sm border border-[#171614]/40 bg-transparent px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#171614] transition-colors hover:bg-[#171614]/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111110]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Direct</span>
              </a>
            </div>

            {siteConfig.contact.phone && (
              <a
                href={`tel:${siteConfig.contact.phone}`}
                onClick={() =>
                  trackConversionEvent('phone_click', {
                    contact_method: 'phone',
                    event_label: 'cta_banner_phone',
                  })
                }
                className="inline-flex items-center gap-2 self-start text-sm font-medium text-[#171614]/85 hover:text-[#171614] underline decoration-[#171614]/35 underline-offset-4 transition-colors lg:self-end"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Or call {siteConfig.contact.phone}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
