import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Globe, HelpCircle, Mail, MessageCircle, Phone } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getRouteMetaByPath } from '../lib/routeMeta';
import { siteConfig } from '../data/siteConfig';
import { buildBreadcrumbSchema } from '../lib/seo';
import { trackConversionEvent } from '../lib/analytics';
import { buildWhatsAppContactUrl } from '../lib/validation';
import { ContactForm } from '../components/sections/ContactForm';

export const Contact: React.FC = () => {
  const meta = getRouteMetaByPath('/contact')!;

  useDocumentMeta({
    title: meta.title,
    description: meta.description,
    path: '/contact',
    structuredData: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ]),
  });

  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage
  );

  const sanitizedPhoneHref = siteConfig.contact.phone
    ? `tel:${siteConfig.contact.phone.replace(/\s+/g, '')}`
    : '';

  return (
    <div className="min-h-screen bg-[#0E0E0D]">
      {/* Dark Editorial Contact Hero */}
      <section className="gp-charcoal-gradient pt-16 pb-14 text-[#F6F4EF] sm:pt-20 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#C5A265]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C5A265]">
                Direct Specialist Enquiry · {siteConfig.tagline}
              </span>
            </div>

            <h1 className="font-editorial text-4xl font-semibold leading-[1.06] tracking-[-0.02em] text-[#F6F4EF] sm:text-5xl lg:text-[3.5rem]">
              Request a Free Google Ads &amp;{' '}
              <span className="italic text-[#D4B57E]">Tracking</span> Review.
            </h1>

            <p className="max-w-[58ch] text-base leading-relaxed text-[#C5C0B5] sm:text-lg">
              Share your service industry, target market, and website URL. I
              review every setup personally and reply{' '}
              {siteConfig.contact.responseWindow.toLowerCase()} with practical
              next steps.
            </p>
          </div>
        </div>
      </section>

      {/* White Two-Column Contact Section (Desktop: Info Left | Form Right; Mobile/Tablet: Form First) */}
      <section className="bg-white py-12 text-[#171614] sm:py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="contact-layout">
            {/* Info Panel (Left on Desktop, Below Form on Tablet/Mobile) */}
            <div className="contact-info-card space-y-6">
              <div className="rounded-sm border border-[#171614]/10 bg-[#FAF8F4] p-6 space-y-4">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A48045]">
                  What Happens After You Submit
                </h2>
                <p className="text-sm leading-relaxed text-[#4D4942]">
                  Every enquiry goes directly to Abhijit Roy—never a sales rep,
                  automated queue, or junior account coordinator.
                </p>
                <ul className="space-y-3 text-sm text-[#171614]">
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]"
                      aria-hidden="true"
                    />
                    <span>
                      I inspect your <strong>website</strong>, target market,{' '}
                      <strong>Google Ads opportunity</strong>, and current{' '}
                      <strong>GA4 / GTM tracking setup</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]"
                      aria-hidden="true"
                    />
                    <span>
                      I respond (<strong>{siteConfig.contact.responseWindow.toLowerCase()}</strong>) with focused diagnostic notes or a{' '}
                      <strong>15-minute discovery call link</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]"
                      aria-hidden="true"
                    />
                    <span>
                      You receive honest guidance on <strong>scope</strong>,{' '}
                      <strong>ad-budget readiness</strong>, and tracking—<strong>zero lock-in contracts</strong>.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-sm border border-[#171614]/10 bg-[#FAF8F4] p-6 space-y-4 text-sm text-[#4D4942]">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#171614]">
                  Direct Contact &amp; International Hours
                </h2>

                <p className="flex items-start gap-2.5 text-xs leading-relaxed sm:text-sm">
                  <Globe
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#A48045]"
                    aria-hidden="true"
                  />
                  <span>
                    Based in Kolkata, India (IST) · Serving US, UK, Australia, Canada, Ireland, New Zealand, and India. Live calls available during AU afternoons, UK/IE workdays, and US East mornings.
                  </span>
                </p>

                <p className="flex items-center gap-2.5 text-xs sm:text-sm">
                  <Clock className="h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                  <span>Reply window: {siteConfig.contact.responseWindow}</span>
                </p>

                {siteConfig.contact.email && (
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      onClick={() =>
                        trackConversionEvent('email_click', {
                          contact_method: 'email',
                          event_label: 'contact_page_email',
                        })
                      }
                      className="font-medium text-[#171614] underline underline-offset-4 hover:text-[#A48045] break-all transition-colors"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </p>
                )}

                {siteConfig.contact.phone && (
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                    <a
                      href={sanitizedPhoneHref}
                      onClick={() =>
                        trackConversionEvent('phone_click', {
                          contact_method: 'phone',
                          event_label: 'contact_page_phone',
                        })
                      }
                      className="font-medium text-[#171614] underline underline-offset-4 hover:text-[#A48045] transition-colors"
                    >
                      {siteConfig.contact.phone}
                    </a>
                  </p>
                )}

                <div className="pt-1">
                  <a
                    href={whatsappDirectHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackConversionEvent('whatsapp_click', {
                        contact_method: 'whatsapp',
                        event_label: 'contact_page_whatsapp',
                      })
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#111110] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#F6F4EF] transition-colors hover:bg-[#0F9B84]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Message Abhijit on WhatsApp</span>
                  </a>
                </div>

                <div className="flex items-center gap-2 border-t border-[#171614]/10 pt-3 text-xs">
                  <HelpCircle className="h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                  <span>
                    Prefer quick answers first?{' '}
                    <Link
                      to="/faq"
                      className="font-semibold text-[#A48045] underline underline-offset-4 hover:text-[#171614] transition-colors"
                    >
                      Browse FAQs
                    </Link>
                  </span>
                </div>
              </div>
            </div>

            {/* Form Panel (Right on Desktop, First on Tablet/Mobile) */}
            <div className="contact-form-card">
              <div className="gp-contact-light-scope rounded-sm border border-[#171614]/10 bg-[#F6F2EA] p-6 shadow-[0_14px_40px_-24px_rgba(23,22,20,0.22)] sm:p-8 lg:p-10">
                <ContactForm variant="light" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
