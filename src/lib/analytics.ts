import { getCurrentConsent } from './consent';
import {
  GA4_EVENT_NAMES,
  GA4EventName,
  sanitizeEventParams,
} from './trackingConfig';

export type ConversionEventName = GA4EventName;

export interface ConversionEventParams {
  event_category?: string;
  event_label?: string;
  service_of_interest?: string;
  inquiry_id?: string;
  page_path?: string;
  contact_method?: 'form' | 'phone' | 'whatsapp' | 'email';
}

const dispatchedLeadIds = new Set<string>();

/**
 * Pure helper to check and record whether a form submission inquiryId
 * has already been tracked in this session, preventing duplicate conversion events.
 */
export function shouldTrackLeadSubmission(
  inquiryId: string,
  alreadyTrackedSet: Set<string> = dispatchedLeadIds
): boolean {
  const normalized = (inquiryId || '').trim();
  if (!normalized || !normalized.startsWith('GP-')) {
    return false;
  }
  if (alreadyTrackedSet.has(normalized)) {
    return false;
  }
  alreadyTrackedSet.add(normalized);
  return true;
}

/**
 * Dispatches a single, PII-free structured conversion or interaction event to
 * the GTM dataLayer. Google Tag Manager is the sole tag-management layer and
 * routes approved events to GA4 (avoiding duplicate standalone gtag.js events).
 *
 * Pre-consent / rejected-consent calls return false immediately without
 * queueing or replaying events later.
 */
export function trackConversionEvent(
  eventName: ConversionEventName,
  params: ConversionEventParams = {}
): boolean {
  if (typeof window === 'undefined') return false;

  const consent = getCurrentConsent();
  if (!consent?.analytics) {
    return false;
  }

  if (eventName === GA4_EVENT_NAMES.generateLead) {
    if (!params.inquiry_id || !shouldTrackLeadSubmission(params.inquiry_id)) {
      return false;
    }
  }

  const safeParams = sanitizeEventParams({
    ...params,
    event_category: params.event_category || 'engagement',
    event_label: params.event_label || params.service_of_interest || eventName,
    page_path: params.page_path || window.location.pathname,
  });

  const payload: Record<string, unknown> = {
    event: eventName,
    timestamp: new Date().toISOString(),
    ...safeParams,
  };

  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push(payload);
  } else {
    window.dataLayer = [payload];
  }

  return true;
}
