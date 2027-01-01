import React from 'react';
import { Mail, MapPin, MessageCircle, Phone, Clock } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { buildWhatsAppContactUrl } from '../../lib/validation';
import { trackConversionEvent } from '../../lib/analytics';
import { ContactForm } from './ContactForm';

export const HomeContactSection: React.FC = () => {
  const whatsappDirectHref = buildWhatsAppContactUrl(
    siteConfig.contact.whatsapp,
    siteConfig.contact.whatsappMessage
  );

  return (
    <section
      id="stage-contact"
      aria-labelledby="home-contact-heading"
      className="bg-white py-20 text-[#171614] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left Column: Heading & Verified Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#C5A265]" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A48045]">
                Contact
              </span>
            </div>

            <h2
              id="home-contact-heading"
              className="font-editorial text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#171614] sm:text-4xl lg:text-[2.6rem]"
            >
              Start a Direct Conversation About Your Campaigns.
            </h2>

            <p className="text-base leading-relaxed text-[#4D4942]">
              Send your business details, target markets, and goals using the
              form. Every enquiry goes directly to Abhijit Roy—never a sales
              representative or automated queue.
            </p>

            <div className="space-y-4 border-t border-[#171614]/10 pt-6 text-sm">
              {siteConfig.contact.email && (
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  onClick={() =>
                    trackConversionEvent('email_click', {
                      contact_method: 'email',
                      event_label: 'home_contact_email',
                    })
                  }
                  className="flex items-start gap-3 text-[#171614] hover:text-[#A48045] transition-colors"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                  <span className="break-all font-medium">{siteConfig.contact.email}</span>
                </a>
              )}

              {siteConfig.contact.phone && (
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  onClick={() =>
                    trackConversionEvent('phone_click', {
                      contact_method: 'phone',
                      event_label: 'home_contact_phone',
                    })
                  }
                  className="flex items-start gap-3 text-[#171614] hover:text-[#A48045] transition-colors"
                >
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                  <span className="font-medium">{siteConfig.contact.phone}</span>
                </a>
              )}

              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionEvent('whatsapp_click', {
                    contact_method: 'whatsapp',
                    event_label: 'home_contact_whatsapp',
                  })
                }
                className="flex items-start gap-3 text-[#171614] hover:text-[#0F9B84] transition-colors"
              >
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0F9B84]" aria-hidden="true" />
                <span className="font-medium">Chat on WhatsApp</span>
              </a>

              {siteConfig.contact.location && (
                <div className="flex items-start gap-3 text-[#4D4942]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                  <span>{siteConfig.contact.location} (IST · Remote Worldwide)</span>
                </div>
              )}

              <div className="flex items-start gap-3 text-[#4D4942]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#A48045]" aria-hidden="true" />
                <span>Typical reply: {siteConfig.contact.responseWindow}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Light Beige Form Container hosting existing ContactForm */}
          <div className="lg:col-span-7">
            <div className="gp-contact-light-scope rounded-sm border border-[#171614]/10 bg-[#F6F2EA] p-6 sm:p-8 lg:p-10 shadow-[0_14px_40px_-24px_rgba(23,22,20,0.22)]">
              <ContactForm variant="light" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
