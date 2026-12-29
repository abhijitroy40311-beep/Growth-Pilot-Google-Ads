/**
 * Centralized Google tracking configuration for GrowthPilot.
 *
 * Architecture:
 *   Website -> Cookie Consent Banner -> Google Consent Mode v2 (default denied)
 *     -> Google Tag Manager (VITE_GTM_CONTAINER_ID)
 *     -> Google Analytics 4 (configured inside GTM; VITE_GA4_MEASUREMENT_ID reference)
 *     -> Future Google Ads tags (only added inside GTM with advertising consent)
 *
 * Do not hardcode old or invented tracking IDs in source files.
 * Supply real values through Vite environment variables before production build:
 *   - VITE_GTM_CONTAINER_ID  (e.g. GTM-XXXXXXX)
 *   - VITE_GA4_MEASUREMENT_ID (e.g. G-XXXXXXXXXX)
 */

export const DEFAULT_GTM_CONTAINER_ID = 'GTM-P4L6CBRS';
export const DEFAULT_GA4_MEASUREMENT_ID = 'G-WJ9SXQ6J0D';

export const CONSENT_MODE_SIGNALS = [
  'analytics_storage',
  'ad_storage',
  'ad_user_data',
  'ad_personalization',
] as const;

export const GA4_EVENT_NAMES = {
  generateLead: 'generate_lead',
  phoneClick: 'phone_click',
  whatsappClick: 'whatsapp_click',
  emailClick: 'email_click',
  appointmentInquiryClick: 'appointment_inquiry_click',
} as const;

export type GA4EventName =
  (typeof GA4_EVENT_NAMES)[keyof typeof GA4_EVENT_NAMES];

const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]{4,}$/;
const GA4_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{6,}$/;

export const PII_BLOCKLIST_KEYS = new Set<string>([
  'name',
  'from_name',
  'full_name',
  'first_name',
  'last_name',
  'email',
  'from_email',
  'reply_to',
  'to_email',
  'phone',
  'phone_number',
  'telephone',
  'whatsapp',
  'message',
  'projectGoals',
  'project_goals',
  'businessName',
  'business_name',
  'websiteUrl',
  'website_url',
]);

export interface TrackingEnvLike {
  VITE_GTM_CONTAINER_ID?: string;
  VITE_GA4_MEASUREMENT_ID?: string;
}

export interface TrackingConfig {
  accountHint: string;
  propertyName: string;
  gtmContainerId: string;
  ga4MeasurementId: string;
  isGtmConfigured: boolean;
  isGa4Configured: boolean;
}

export function isValidGtmContainerId(value: string | undefined | null): boolean {
  if (!value || typeof value !== 'string') return false;
  return GTM_CONTAINER_ID_PATTERN.test(value.trim());
}

export function isValidGa4MeasurementId(value: string | undefined | null): boolean {
  if (!value || typeof value !== 'string') return false;
  return GA4_MEASUREMENT_ID_PATTERN.test(value.trim());
}

export function resolveTrackingConfig(env: TrackingEnvLike = {}): TrackingConfig {
  const rawGtm = (env.VITE_GTM_CONTAINER_ID ?? '').trim();
  const rawGa4 = (env.VITE_GA4_MEASUREMENT_ID ?? '').trim();

  const gtmContainerId = isValidGtmContainerId(rawGtm)
    ? rawGtm
    : DEFAULT_GTM_CONTAINER_ID;
  const ga4MeasurementId = isValidGa4MeasurementId(rawGa4)
    ? rawGa4
    : DEFAULT_GA4_MEASUREMENT_ID;

  return {
    accountHint: 'growthpilot.agency.global@gmail.com',
    propertyName: 'GrowthPilot Website',
    gtmContainerId,
    ga4MeasurementId,
    isGtmConfigured: isValidGtmContainerId(gtmContainerId),
    isGa4Configured: isValidGa4MeasurementId(ga4MeasurementId),
  };
}

function readViteEnv(): TrackingEnvLike {
  try {
    const metaEnv = (import.meta as ImportMeta & { env?: TrackingEnvLike }).env;
    return metaEnv ?? {};
  } catch {
    return {};
  }
}

export const TRACKING_CONFIG: TrackingConfig = resolveTrackingConfig(readViteEnv());

/**
 * Strips any potentially identifying fields before pushing an event to dataLayer
 * so names, emails, phone numbers, and free-text messages never reach GA4.
 */
export function sanitizeEventParams(
  params: Record<string, unknown>
): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (PII_BLOCKLIST_KEYS.has(key)) continue;
    safe[key] = value;
  }
  return safe;
}
