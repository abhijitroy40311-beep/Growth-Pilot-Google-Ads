import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  applyConsentState,
  buildConsentPreferences,
  getCurrentConsent,
  syncTrackingWithConsent,
} from '../../lib/consent';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const CookieConsentBanner: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [advertisingEnabled, setAdvertisingEnabled] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const restoreFocus = useCallback(() => {
    const target = lastFocusedRef.current;
    lastFocusedRef.current = null;
    if (target && typeof target.focus === 'function' && target.isConnected) {
      window.setTimeout(() => {
        target.focus();
      }, 0);
    }
  }, []);

  const closePreferences = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setShowPreferences(false);
    restoreFocus();
  }, [restoreFocus]);

  const openPreferences = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      lastFocusedRef.current = document.activeElement;
    }
    const existing = getCurrentConsent();
    setAnalyticsEnabled(Boolean(existing?.analytics));
    setAdvertisingEnabled(Boolean(existing?.advertising));
    setShowPreferences(true);
  }, []);

  useEffect(() => {
    const existing = getCurrentConsent();
    if (existing) {
      setAnalyticsEnabled(existing.analytics);
      setAdvertisingEnabled(existing.advertising);
      setShowBanner(false);
      syncTrackingWithConsent();
    } else {
      setAnalyticsEnabled(false);
      setAdvertisingEnabled(false);
      setShowBanner(true);
    }
    setReady(true);

    const handleOpenSettings = () => openPreferences();
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    };
  }, [openPreferences]);

  useEffect(() => {
    if (!showPreferences) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePreferences();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showPreferences, closePreferences]);

  const handleSave = (analytics: boolean, advertising: boolean) => {
    const next = buildConsentPreferences(analytics, advertising);
    applyConsentState(next);
    setAnalyticsEnabled(next.analytics);
    setAdvertisingEnabled(next.advertising);
    setShowBanner(false);
    if (showPreferences) {
      closePreferences();
    }
  };

  if (!ready || (!showBanner && !showPreferences)) {
    return null;
  }

  return (
    <>
      {showBanner && !showPreferences && (
        <section
          role="region"
          aria-label="Cookie consent"
          data-testid="cookie-consent-banner"
          className="fixed inset-x-0 bottom-0 z-[60] px-4 pb-4 sm:px-6 sm:pb-6 pointer-events-none"
        >
          <div className="pointer-events-auto mx-auto max-w-5xl rounded-2xl border border-white/15 bg-[#111318]/95 p-5 shadow-2xl shadow-black/60 backdrop-blur-md sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#18C4A8]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Privacy &amp; Cookie Preferences</span>
                </div>
                <p className="text-sm leading-relaxed text-[#A6ADBB]">
                  We use necessary storage to keep this site working. Optional
                  Google Analytics and Advertising tags stay disabled unless you
                  choose to enable them. You can update or withdraw your choice
                  anytime via Cookie Settings in the footer.{' '}
                  <Link
                    to="/privacy-policy"
                    className="text-[#F4F5F7] underline decoration-white/30 underline-offset-2 transition-colors hover:text-[#18C4A8] hover:decoration-[#18C4A8]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:flex-nowrap lg:shrink-0">
                <button
                  type="button"
                  onClick={() => handleSave(false, false)}
                  className="min-h-[42px] rounded-lg border border-white/20 bg-[#161920] px-4 py-2 text-sm font-medium text-[#F4F5F7] transition-colors hover:border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
                >
                  Reject non-essential
                </button>
                <button
                  type="button"
                  onClick={openPreferences}
                  className="min-h-[42px] rounded-lg border border-white/15 bg-transparent px-4 py-2 text-sm font-medium text-[#A6ADBB] transition-colors hover:border-white/30 hover:text-[#F4F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
                >
                  Customize preferences
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(true, true)}
                  className="min-h-[42px] rounded-lg border border-[#18C4A8] bg-[#18C4A8] px-4 py-2 text-sm font-semibold text-[#090A0D] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F5F7]"
                >
                  Accept all
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {showPreferences && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closePreferences();
            }
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gp-cookie-prefs-title"
            data-testid="cookie-preferences-dialog"
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#111318] p-5 text-[#F4F5F7] shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2
                  id="gp-cookie-prefs-title"
                  className="font-heading text-lg font-semibold text-[#F4F5F7]"
                >
                  Customize cookie preferences
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A6ADBB]">
                  Choose which optional Google Consent Mode v2 categories are
                  allowed. Optional categories remain off by default.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closePreferences}
                aria-label="Close cookie preferences"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 text-[#A6ADBB] transition-colors hover:border-white/30 hover:text-[#F4F5F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {/* Necessary */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#161920] p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#F4F5F7]">
                      Necessary
                    </span>
                    <span className="rounded-full border border-[#18C4A8]/40 bg-[#18C4A8]/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#18C4A8]">
                      Always on
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#8890A0]">
                    Required for core site functionality, navigation state, and
                    remembering your cookie consent choice.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked="true"
                  aria-label="Necessary cookies (always enabled)"
                  disabled
                  className="relative inline-flex h-6 w-11 shrink-0 cursor-not-allowed items-center rounded-full bg-[#18C4A8]/60 p-0.5 opacity-80"
                >
                  <span className="h-5 w-5 translate-x-5 rounded-full bg-[#090A0D]" />
                </button>
              </div>

              {/* Analytics */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#161920] p-4">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-[#F4F5F7]">
                    Analytics
                  </span>
                  <p className="text-xs leading-relaxed text-[#8890A0]">
                    Allows Google Analytics measurement and enquiry/click
                    interaction events (<code className="text-[#A6ADBB]">analytics_storage</code>).
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={analyticsEnabled}
                  aria-label="Toggle Analytics cookies"
                  data-testid="toggle-analytics"
                  onClick={() => setAnalyticsEnabled((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8] ${
                    analyticsEnabled
                      ? 'border-[#18C4A8] bg-[#18C4A8]'
                      : 'border-white/20 bg-[#090A0D]'
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full transition-transform ${
                      analyticsEnabled
                        ? 'translate-x-5 bg-[#090A0D]'
                        : 'translate-x-1 bg-[#A6ADBB]'
                    }`}
                  />
                </button>
              </div>

              {/* Advertising */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#161920] p-4">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-[#F4F5F7]">
                    Advertising
                  </span>
                  <p className="text-xs leading-relaxed text-[#8890A0]">
                    Allows Google Ads storage, user-data, and personalization
                    signals (<code className="text-[#A6ADBB]">ad_storage</code>,{' '}
                    <code className="text-[#A6ADBB]">ad_user_data</code>,{' '}
                    <code className="text-[#A6ADBB]">ad_personalization</code>).
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={advertisingEnabled}
                  aria-label="Toggle Advertising cookies"
                  data-testid="toggle-advertising"
                  onClick={() => setAdvertisingEnabled((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8] ${
                    advertisingEnabled
                      ? 'border-[#18C4A8] bg-[#18C4A8]'
                      : 'border-white/20 bg-[#090A0D]'
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full transition-transform ${
                      advertisingEnabled
                        ? 'translate-x-5 bg-[#090A0D]'
                        : 'translate-x-1 bg-[#A6ADBB]'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => handleSave(false, false)}
                className="min-h-[42px] rounded-lg border border-white/20 bg-[#161920] px-4 py-2 text-sm font-medium text-[#F4F5F7] transition-colors hover:border-white/35 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
              >
                Reject non-essential
              </button>
              <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleSave(analyticsEnabled, advertisingEnabled)}
                  className="min-h-[42px] rounded-lg border border-white/20 bg-transparent px-4 py-2 text-sm font-medium text-[#F4F5F7] transition-colors hover:border-[#18C4A8] hover:text-[#18C4A8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18C4A8]"
                >
                  Save preferences
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(true, true)}
                  className="min-h-[42px] rounded-lg border border-[#18C4A8] bg-[#18C4A8] px-4 py-2 text-sm font-semibold text-[#090A0D] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F5F7]"
                >
                  Accept all
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
