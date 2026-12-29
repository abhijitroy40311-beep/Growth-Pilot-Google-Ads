import { TRACKING_CONFIG, isValidGtmContainerId } from './trackingConfig';

export const CONSENT_STORAGE_KEY = 'gp_cookie_consent_v1';
export const CONSENT_VERSION = 1;
export const OPEN_COOKIE_SETTINGS_EVENT = 'gp:open-cookie-settings';

export type ConsentSignalState = 'granted' | 'denied';

export interface GoogleConsentState {
  analytics_storage: ConsentSignalState;
  ad_storage: ConsentSignalState;
  ad_user_data: ConsentSignalState;
  ad_personalization: ConsentSignalState;
}

export interface ConsentPreferences {
  version: typeof CONSENT_VERSION;
  necessary: true;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string;
}

declare global {
  interface Window {
    __gpGtmLoaded?: boolean;
    __gpGtmContainerId?: string;
    __gpLoadGtm?: (containerId: string) => boolean;
    dataLayer?: Record<string, unknown>[];
    gtag?: (
      command: 'event' | 'config' | 'js' | 'consent',
      targetOrAction: string | Date,
      params?: Record<string, unknown>
    ) => void;
  }
}

const GOOGLE_COOKIE_NAME_PATTERN = /^(_ga|_ga_|_gid$|_gat|_gcl_)/;

export function buildConsentPreferences(
  analytics: boolean,
  advertising: boolean,
  updatedAt: string = new Date().toISOString()
): ConsentPreferences {
  return {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: Boolean(analytics),
    advertising: Boolean(advertising),
    updatedAt,
  };
}

export function readStoredConsent(
  raw: string | null | undefined
): ConsentPreferences | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences> | null;
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== CONSENT_VERSION) return null;
    if (parsed.necessary !== true) return null;
    if (typeof parsed.analytics !== 'boolean') return null;
    if (typeof parsed.advertising !== 'boolean') return null;
    if (typeof parsed.updatedAt !== 'string' || !parsed.updatedAt.trim()) {
      return null;
    }
    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: parsed.analytics,
      advertising: parsed.advertising,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

export function hasOptionalConsent(
  prefs: ConsentPreferences | null | undefined
): boolean {
  return Boolean(prefs && (prefs.analytics || prefs.advertising));
}

export function toGoogleConsentState(
  prefs: ConsentPreferences | null | undefined
): GoogleConsentState {
  const analyticsGranted = Boolean(prefs?.analytics);
  const advertisingGranted = Boolean(prefs?.advertising);
  return {
    analytics_storage: analyticsGranted ? 'granted' : 'denied',
    ad_storage: advertisingGranted ? 'granted' : 'denied',
    ad_user_data: advertisingGranted ? 'granted' : 'denied',
    ad_personalization: advertisingGranted ? 'granted' : 'denied',
  };
}

export function getCurrentConsent(): ConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    return readStoredConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function openCookieSettings(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

export function clearGoogleCookies(): string[] {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return [];
  }
  const cleared: string[] = [];
  const rawCookies = document.cookie ? document.cookie.split(';') : [];
  const hostname = window.location.hostname;
  const hostParts = hostname.split('.');
  const domainCandidates: Array<string | undefined> = [undefined];

  if (hostname && hostname !== 'localhost' && !/^\d+(\.\d+){3}$/.test(hostname)) {
    domainCandidates.push(hostname, `.${hostname}`);
    for (let i = 1; i < hostParts.length - 1; i += 1) {
      const parent = hostParts.slice(i).join('.');
      if (parent.includes('.')) {
        domainCandidates.push(parent, `.${parent}`);
      }
    }
  }

  for (const entry of rawCookies) {
    const name = entry.split('=')[0]?.trim();
    if (!name || !GOOGLE_COOKIE_NAME_PATTERN.test(name)) continue;

    for (const domain of domainCandidates) {
      const domainAttr = domain ? `; domain=${domain}` : '';
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`;
    }
    cleared.push(name);
  }

  return cleared;
}

export function ensureGtmLoaded(
  containerId: string = TRACKING_CONFIG.gtmContainerId
): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const normalizedId = (containerId || '').trim();
  if (!isValidGtmContainerId(normalizedId)) {
    return false;
  }
  if (window.__gpGtmLoaded) {
    return true;
  }
  if (typeof window.__gpLoadGtm === 'function') {
    return Boolean(window.__gpLoadGtm(normalizedId));
  }

  window.__gpGtmLoaded = true;
  window.__gpGtmContainerId = normalizedId;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js',
  });
  const firstScript = document.getElementsByTagName('script')[0];
  const gtmScript = document.createElement('script');
  gtmScript.async = true;
  gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${normalizedId}`;
  if (firstScript?.parentNode) {
    firstScript.parentNode.insertBefore(gtmScript, firstScript);
  } else {
    document.head.appendChild(gtmScript);
  }
  return true;
}

/**
 * Restores saved Consent Mode v2 signals on returning visits and loads the
 * configured GTM container only when optional consent has already been granted.
 */
export function syncTrackingWithConsent(): boolean {
  if (typeof window === 'undefined') return false;
  const prefs = getCurrentConsent();
  if (!prefs || !hasOptionalConsent(prefs)) {
    return false;
  }
  ensureGtagFunction();
  window.gtag?.('consent', 'update', { ...toGoogleConsentState(prefs) });
  return ensureGtmLoaded();
}

function ensureGtagFunction(): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // Push Arguments object to match Google Tag Manager's expected queue format
      window.dataLayer!.push(arguments as unknown as Record<string, unknown>);
    };
  }
}

export function applyConsentState(
  prefs: ConsentPreferences
): ConsentPreferences {
  if (typeof window === 'undefined') return prefs;

  const previous = getCurrentConsent();
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-browsing write errors
  }

  ensureGtagFunction();
  const consentSignals = toGoogleConsentState(prefs);
  window.gtag?.('consent', 'update', { ...consentSignals });

  window.dataLayer!.push({
    event: 'gp_consent_updated',
    gp_analytics_consent: consentSignals.analytics_storage,
    gp_advertising_consent: consentSignals.ad_storage,
    gp_consent_version: CONSENT_VERSION,
  });

  if (hasOptionalConsent(prefs)) {
    ensureGtmLoaded();
  }

  const revokedAnalytics = Boolean(previous?.analytics && !prefs.analytics);
  const revokedAdvertising = Boolean(
    previous?.advertising && !prefs.advertising
  );
  if (revokedAnalytics || revokedAdvertising || !hasOptionalConsent(prefs)) {
    clearGoogleCookies();
  }

  return prefs;
}
