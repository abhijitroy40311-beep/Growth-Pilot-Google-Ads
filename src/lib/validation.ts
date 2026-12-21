export interface ContactFormPayload {
  name: string;
  businessName: string;
  email: string;
  phone?: string;
  websiteUrl?: string;
  serviceOfInterest: string;
  projectBudget?: string;
  subject?: string;
  projectGoals: string;
  consent: boolean;
  /** Honeypot spam trap — must remain empty */
  honeypot?: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormPayload, string>>;

export interface ValidationResult {
  valid: boolean;
  errors: ContactFormErrors;
  sanitized: ContactFormPayload;
}

export interface EmailJsTemplateParams extends Record<string, string> {
  // Standard default EmailJS template variables
  name: string;
  from_name: string;
  user_name: string;
  email: string;
  from_email: string;
  user_email: string;
  reply_to: string;
  to_name: string;
  to_email: string;
  subject: string;
  visitor_subject: string;
  title: string;
  source: string;
  // GrowthPilot specific template variables
  business_name: string;
  company: string;
  phone: string;
  website_url: string;
  service_of_interest: string;
  project_budget: string;
  project_goals: string;
  message: string;
  inquiry_id: string;
  submitted_at: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[0-9+\-() .\s]{6,25}$/;
export const CLIENT_INQUIRY_ID_REGEX = /^GP-[A-Za-z0-9-]{3,40}$/;

const ACTIVE_XSS_PATTERNS: RegExp[] = [
  /<\s*script\b/i,
  /<\s*(iframe|object|embed)\b/i,
  /<[^>]*\bon[a-z]+\s*=/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /data\s*:\s*text\/html/i,
];

function containsActiveXssVector(value: string): boolean {
  return ACTIVE_XSS_PATTERNS.some((pattern) => pattern.test(value));
}

function stripHtmlTagsIteratively(value: string): string {
  let current = value;
  for (let i = 0; i < 20; i++) {
    const next = current.replace(/<\/?[a-zA-Z][^>]*>/g, '');
    if (next === current) {
      break;
    }
    current = next;
  }
  return current;
}

function sanitizeSingleLineText(raw: string): { value: string; unsafeXss: boolean } {
  const collapsed = raw.replace(/[\r\n\x00-\x1F\x7F]+/g, ' ').trim();
  const unsafeBefore = containsActiveXssVector(collapsed);
  const stripped = stripHtmlTagsIteratively(collapsed)
    .replace(/[\r\n\x00-\x1F\x7F]+/g, ' ')
    .trim();
  const unsafeAfter = containsActiveXssVector(stripped);
  return {
    value: stripped,
    unsafeXss: unsafeBefore || unsafeAfter,
  };
}

function sanitizeMultiLineText(raw: string): { value: string; unsafeXss: boolean } {
  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
  const unsafeBefore = containsActiveXssVector(normalized);
  const stripped = stripHtmlTagsIteratively(normalized)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
  const unsafeAfter = containsActiveXssVector(stripped);
  return {
    value: stripped,
    unsafeXss: unsafeBefore || unsafeAfter,
  };
}

export function isStaticHostApiUnavailable(status: number, contentType: string): boolean {
  if (status === 404 || status === 405) return true;
  if (status >= 200 && status < 300 && contentType.toLowerCase().includes('text/html')) {
    return true;
  }
  return false;
}

export function normalizeClientInquiryId(raw: unknown): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (CLIENT_INQUIRY_ID_REGEX.test(trimmed)) {
      return trimmed;
    }
  }
  return `GP-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .substring(2, 6)
    .toUpperCase()}`;
}

export function normalizeSubmittedAt(raw: unknown): string {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.length > 0 && trimmed.length <= 64 && !Number.isNaN(Date.parse(trimmed))) {
      return trimmed;
    }
  }
  return new Date().toISOString();
}

export function isValidOptionalUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return true;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname && parsed.hostname.includes('.'))
    );
  } catch {
    return false;
  }
}

export function validateContactForm(
  payload: Partial<ContactFormPayload> & { message?: unknown }
): ValidationResult {
  const rawObj: Record<string, unknown> =
    payload && typeof payload === 'object' && !Array.isArray(payload)
      ? (payload as Record<string, unknown>)
      : {};

  const errors: ContactFormErrors = {};

  const readSingleLineField = (
    key: keyof ContactFormPayload,
    label: string,
    rawOverride?: unknown
  ): string => {
    const rawValue = rawOverride !== undefined ? rawOverride : rawObj[key];
    if (rawValue === undefined || rawValue === null) {
      return '';
    }
    if (typeof rawValue !== 'string') {
      errors[key] = `Invalid ${label} value. Expected text.`;
      return '';
    }
    const { value, unsafeXss } = sanitizeSingleLineText(rawValue);
    if (unsafeXss) {
      errors[key] = `${label} contains disallowed HTML or script content.`;
    }
    return value;
  };

  const honeypotRaw = rawObj.honeypot;
  let honeypot = '';
  if (honeypotRaw !== undefined && honeypotRaw !== null) {
    if (typeof honeypotRaw !== 'string') {
      errors.honeypot = 'Spam check triggered.';
    } else {
      honeypot = honeypotRaw.replace(/[\r\n\x00-\x1F\x7F]+/g, ' ').trim();
    }
  }

  const name = readSingleLineField('name', 'Name');
  const businessName = readSingleLineField('businessName', 'Business name');
  const email = readSingleLineField('email', 'Email address');
  const phone = readSingleLineField('phone', 'Phone number');
  const websiteUrl = readSingleLineField('websiteUrl', 'Website URL');
  const serviceOfInterest = readSingleLineField('serviceOfInterest', 'Service of interest');
  const projectBudget = readSingleLineField('projectBudget', 'Project budget');
  const subject = readSingleLineField('subject', 'Subject');

  let projectGoals = '';
  const rawGoals = rawObj.projectGoals;
  const rawMessageAlias = rawObj.message;

  const hasNonEmptyGoals =
    typeof rawGoals === 'string' && rawGoals.trim().length > 0;
  const goalsInput =
    rawGoals !== undefined && rawGoals !== null && (typeof rawGoals !== 'string' || hasNonEmptyGoals)
      ? rawGoals
      : rawMessageAlias;

  if (goalsInput !== undefined && goalsInput !== null) {
    if (typeof goalsInput !== 'string') {
      errors.projectGoals = 'Invalid Project goals value. Expected text.';
    } else {
      const { value, unsafeXss } = sanitizeMultiLineText(goalsInput);
      if (unsafeXss) {
        errors.projectGoals = 'Project goals contain disallowed HTML or script content.';
      }
      projectGoals = value;
    }
  }

  const consent = rawObj.consent === true;

  const sanitized: ContactFormPayload = {
    name,
    businessName,
    email,
    phone,
    websiteUrl,
    serviceOfInterest,
    projectBudget,
    subject,
    projectGoals,
    consent,
    honeypot,
  };

  if (sanitized.honeypot && sanitized.honeypot.length > 0) {
    errors.honeypot = 'Spam check triggered.';
  }

  if (!errors.name) {
    if (!sanitized.name || sanitized.name.length < 2) {
      errors.name = 'Please enter your full name (at least 2 characters).';
    } else if (sanitized.name.length > 100) {
      errors.name = 'Name must be 100 characters or fewer.';
    }
  }

  if (!errors.businessName) {
    if (!sanitized.businessName || sanitized.businessName.length < 2) {
      errors.businessName = 'Please enter your business or organization name.';
    } else if (sanitized.businessName.length > 120) {
      errors.businessName = 'Business name must be 120 characters or fewer.';
    }
  }

  if (!errors.email) {
    if (!sanitized.email) {
      errors.email = 'Please enter a valid business email address.';
    } else if (sanitized.email.length > 254 || /\s/.test(sanitized.email)) {
      errors.email = 'Please check the format of your email address (e.g., name@company.com).';
    } else if (!EMAIL_REGEX.test(sanitized.email)) {
      errors.email = 'Please check the format of your email address (e.g., name@company.com).';
    }
  }

  if (!errors.phone && sanitized.phone && !PHONE_REGEX.test(sanitized.phone)) {
    errors.phone = 'Please enter a valid phone number (6–25 digits, +, -, spaces allowed).';
  }

  if (!errors.websiteUrl && sanitized.websiteUrl) {
    if (sanitized.websiteUrl.length > 500 || !isValidOptionalUrl(sanitized.websiteUrl)) {
      errors.websiteUrl = 'Please enter a valid website URL (e.g., https://yourbusiness.com).';
    }
  }

  if (!errors.serviceOfInterest) {
    if (!sanitized.serviceOfInterest) {
      errors.serviceOfInterest = 'Please select the primary service you are interested in.';
    } else if (sanitized.serviceOfInterest.length > 150) {
      errors.serviceOfInterest = 'Service selection must be 150 characters or fewer.';
    }
  }

  if (!errors.projectBudget && sanitized.projectBudget && sanitized.projectBudget.length > 100) {
    errors.projectBudget = 'Project budget must be 100 characters or fewer.';
  }

  if (!errors.subject && sanitized.subject && sanitized.subject.length > 160) {
    errors.subject = 'Subject must be 160 characters or fewer.';
  }

  if (!errors.projectGoals) {
    if (!sanitized.projectGoals || sanitized.projectGoals.length < 15) {
      errors.projectGoals =
        'Please tell us a bit more about your goals (at least 15 characters).';
    } else if (sanitized.projectGoals.length > 2500) {
      errors.projectGoals = 'Project goals must be 2,500 characters or fewer.';
    }
  }

  if (!sanitized.consent) {
    errors.consent = 'Please confirm that you agree to our Privacy Policy so we can respond.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

export function buildEmailJsTemplateParams(
  sanitized: ContactFormPayload,
  inquiryId: string,
  submittedAt: string,
  recipientEmail: string = ''
): EmailJsTemplateParams {
  const visitorSubject = (sanitized.subject || '').trim();
  const formattedMessage = [
    `Inquiry Reference: ${inquiryId}`,
    'Source: GrowthPilot Website',
    `Name: ${sanitized.name}`,
    `Business Name: ${sanitized.businessName}`,
    `Email: ${sanitized.email}`,
    `Phone: ${sanitized.phone || 'Not provided'}`,
    `Website URL: ${sanitized.websiteUrl || 'Not provided'}`,
    `Service of Interest: ${sanitized.serviceOfInterest}`,
    `Project Budget: ${sanitized.projectBudget || 'Not specified'}`,
    ...(visitorSubject ? [`Subject: ${visitorSubject}`] : []),
    `Submitted At: ${submittedAt}`,
    '',
    'Project Goals:',
    sanitized.projectGoals,
  ].join('\n');

  const fixedSubject = 'New GrowthPilot Website Enquiry';

  return {
    name: sanitized.name,
    from_name: sanitized.name,
    user_name: sanitized.name,
    email: sanitized.email,
    from_email: sanitized.email,
    user_email: sanitized.email,
    reply_to: sanitized.email,
    to_name: 'GrowthPilot Team',
    to_email: recipientEmail || 'growthpilot.agency.global@gmail.com',
    subject: fixedSubject,
    visitor_subject: visitorSubject,
    title: fixedSubject,
    source: 'GrowthPilot Website',
    business_name: sanitized.businessName,
    company: sanitized.businessName,
    phone: sanitized.phone || 'Not provided',
    website_url: sanitized.websiteUrl || 'Not provided',
    service_of_interest: sanitized.serviceOfInterest,
    project_budget: sanitized.projectBudget || 'Not specified',
    project_goals: sanitized.projectGoals,
    message: formattedMessage,
    inquiry_id: inquiryId,
    submitted_at: submittedAt,
  };
}

/**
 * Builds a clean WhatsApp click-to-chat URL (`https://wa.me/...`)
 * sanitizing any phone number to E.164 digits (prepending 91 for 10-digit Indian mobile numbers)
 * and URL-encoding the prefilled message.
 */
export function buildWhatsAppContactUrl(
  phoneNumber?: string | null,
  defaultMessage: string = "Hi GrowthPilot team! I'd like to discuss a project and learn how we can work together."
): string {
  let digits = (phoneNumber ?? '').replace(/\D+/g, '');
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    digits = `91${digits}`;
  }
  const trimmedMsg = defaultMessage.trim();
  const query = trimmedMsg ? `?text=${encodeURIComponent(trimmedMsg)}` : '';
  return digits ? `https://wa.me/${digits}${query}` : `https://wa.me/${query}`;
}

export function buildWhatsAppInquiryMessage(
  sanitized: ContactFormPayload,
  inquiryId: string
): string {
  return [
    `Hi GrowthPilot! Here is my project inquiry (${inquiryId}):`,
    `• Name: ${sanitized.name}`,
    `• Business: ${sanitized.businessName}`,
    `• Email: ${sanitized.email}`,
    sanitized.phone ? `• Phone: ${sanitized.phone}` : null,
    `• Service: ${sanitized.serviceOfInterest}`,
    sanitized.projectBudget ? `• Budget: ${sanitized.projectBudget}` : null,
    `• Goals: ${sanitized.projectGoals}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export const THANK_YOU_RECEIPT_STORAGE_KEY = 'gp_latest_inquiry_receipt';

export interface SubmissionReceipt {
  inquiryId: string;
  submittedAt: string;
  emailDispatched: boolean;
  emailError?: string | null;
  emailjsServiceId?: string;
  emailjsTemplateId?: string;
  message: string;
  summary: {
    name: string;
    businessName: string;
    email: string;
    serviceOfInterest: string;
  };
  formData?: ContactFormPayload;
}

export function isValidSubmissionReceipt(candidate: unknown): candidate is SubmissionReceipt {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  if (typeof obj.inquiryId !== 'string' || !obj.inquiryId.startsWith('GP-')) return false;
  if (typeof obj.submittedAt !== 'string' || !obj.submittedAt) return false;
  if (typeof obj.emailDispatched !== 'boolean' || !obj.emailDispatched) return false;
  if (!obj.summary || typeof obj.summary !== 'object') return false;
  const summary = obj.summary as Record<string, unknown>;
  return (
    typeof summary.name === 'string' &&
    summary.name.trim().length > 0 &&
    typeof summary.businessName === 'string' &&
    summary.businessName.trim().length > 0 &&
    typeof summary.email === 'string' &&
    summary.email.trim().length > 0 &&
    typeof summary.serviceOfInterest === 'string' &&
    summary.serviceOfInterest.trim().length > 0
  );
}

export function resolveThankYouReceipt(
  locationStateReceipt: unknown,
  sessionStorageRaw?: string | null
): SubmissionReceipt | null {
  if (isValidSubmissionReceipt(locationStateReceipt)) {
    return locationStateReceipt;
  }
  if (sessionStorageRaw) {
    try {
      const parsed = JSON.parse(sessionStorageRaw);
      if (isValidSubmissionReceipt(parsed)) {
        return parsed;
      }
    } catch {
      return null;
    }
  }
  return null;
}
