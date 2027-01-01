import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { footerNavigation } from '../../data/navigation';
import { siteConfig } from '../../data/siteConfig';
import { BrandLogo } from '../ui/BrandLogo';
import { scrollToTargetSmooth } from '../../lib/scrollLogic';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { trackConversionEvent } from '../../lib/analytics';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const handleFooterLinkClick = (targetPath: string) => {
    const [basePath, targetHash] = targetPath.split('#');
    if (location.pathname === (basePath || '/')) {
      if (targetHash) {
        scrollToTargetSmooth(targetHash, {
          offset: window.innerWidth < 1024 ? 88 : 76,
          duration: 580,
          reducedMotion,
        });
      } else {
        scrollToTargetSmooth(0, { duration: 580, reducedMotion });
      }
    }
  };

  const verifiedSocials = [
    siteConfig.socials.linkedin && { label: 'LinkedIn', href: siteConfig.socials.linkedin },
    siteConfig.socials.instagram && { label: 'Instagram', href: siteConfig.socials.instagram },
    siteConfig.socials.facebook && { label: 'Facebook', href: siteConfig.socials.facebook },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="border-t border-[#171614]/10 bg-[#FAF8F4] text-[#4D4942]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              onClick={() => handleFooterLinkClick('/')}
              aria-label="GrowthPilot Home"
              className="inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A265]"
            >
              <BrandLogo variant="footer" tone="light" />
            </Link>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#171614]">
              Google Ads Consultancy · Abhijit Roy
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#4D4942]">
              {siteConfig.shortDescription}
            </p>
            <p className="font-mono text-xs text-[#6C675E]">
              Serving US · UK · AU · CA · IE · NZ · India
            </p>
            {verifiedSocials.length > 0 && (
              <div className="flex items-center gap-4 pt-1 text-xs font-semibold uppercase tracking-[0.12em]">
                {verifiedSocials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#171614] hover:text-[#A48045] transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
            <div className="pt-1">
              <Link
                to="/contact"
                onClick={() => handleFooterLinkClick('/contact')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A48045] hover:text-[#171614] transition-colors"
              >
                <span>Request a Free Account Review</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="sm:col-span-6 md:col-span-3 lg:col-span-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171614]">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerNavigation.navigation.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.path}
                    onClick={() => handleFooterLinkClick(item.path)}
                    className="hover:text-[#171614] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="sm:col-span-6 md:col-span-3 lg:col-span-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171614]">
              Capabilities
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerNavigation.services.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.path}
                    onClick={() => handleFooterLinkClick(item.path)}
                    className="hover:text-[#171614] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources, Legal & Direct Contact Column */}
          <div className="sm:col-span-12 md:col-span-6 lg:col-span-3 space-y-6">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171614]">
                Resources &amp; Legal
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerNavigation.resources.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.path}
                      onClick={() => handleFooterLinkClick(item.path)}
                      className="hover:text-[#171614] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                {footerNavigation.legal.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.path}
                      onClick={() => handleFooterLinkClick(item.path)}
                      className="hover:text-[#171614] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#171614]/10 pt-4 text-xs space-y-2">
              <div className="font-mono font-semibold uppercase tracking-wider text-[#171614]">
                Direct Contact
              </div>
              <p className="text-[#4D4942]">
                Submit your brief via the{' '}
                <Link
                  to="/contact"
                  onClick={() => handleFooterLinkClick('/contact')}
                  className="font-medium text-[#A48045] underline underline-offset-4 hover:text-[#171614]"
                >
                  inquiry portal
                </Link>
                . Response: {siteConfig.contact.responseWindow}.
              </p>
              {siteConfig.contact.email && (
                <div>
                  Email:{' '}
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    onClick={() =>
                      trackConversionEvent('email_click', {
                        contact_method: 'email',
                        event_label: 'footer_email',
                      })
                    }
                    className="font-medium text-[#171614] underline underline-offset-4 hover:text-[#A48045] break-all"
                  >
                    {siteConfig.contact.email}
                  </a>
                </div>
              )}
              {siteConfig.contact.phone && (
                <div>
                  Phone:{' '}
                  <a
                    href={`tel:${siteConfig.contact.phone}`}
                    onClick={() =>
                      trackConversionEvent('phone_click', {
                        contact_method: 'phone',
                        event_label: 'footer_phone',
                      })
                    }
                    className="font-medium text-[#171614] underline underline-offset-4 hover:text-[#A48045]"
                  >
                    {siteConfig.contact.phone}
                  </a>
                </div>
              )}
              {siteConfig.contact.location && (
                <div>Location: {siteConfig.contact.location} (IST)</div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#171614]/10 pt-8 text-xs text-[#6C675E] sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {siteConfig.brandName}. Operated independently by Abhijit Roy.{' '}
            <span className="hidden sm:inline">·</span>{' '}
            <span className="block sm:inline text-[#4D4942]">{siteConfig.tagline}</span>
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/privacy-policy"
              onClick={() => handleFooterLinkClick('/privacy-policy')}
              className="hover:text-[#171614] transition-colors"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/terms-and-conditions"
              onClick={() => handleFooterLinkClick('/terms-and-conditions')}
              className="hover:text-[#171614] transition-colors"
            >
              Terms &amp; Conditions
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/faq"
              onClick={() => handleFooterLinkClick('/faq')}
              className="hover:text-[#171614] transition-colors"
            >
              FAQs
            </Link>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('gp:open-cookie-settings'))}
              className="cursor-pointer hover:text-[#171614] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A265]"
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
