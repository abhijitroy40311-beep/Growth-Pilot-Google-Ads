import { CLIENT_INQUIRY_ID_REGEX } from './validation.js';

export const MAX_CONTACT_BODY_BYTES = 64 * 1024; // 64 KB
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const DEFAULT_RATE_LIMIT_MAX_REQUESTS = 8;
export const DEFAULT_DEDUP_WINDOW_MS = 60 * 1000; // 60 seconds
export const DEFAULT_DEDUP_MAX_ENTRIES = 500;

const STATIC_ALLOWED_ORIGIN_SET = new Set<string>([
  'https://growthpilot-google-ads.agancy.workers.dev',
]);

export interface ResolveRuntimeOriginsOptions {
  env?: Record<string, string | undefined>;
  defaultOrigin?: string;
}

export interface ResolvedRuntimeOrigins {
  allowedOrigins: string[];
  outboundOrigin: string;
}

/**
 * Normalizes a candidate origin string to `scheme://host[:port]` or returns null.
 */
export function normalizeOrigin(rawOrigin: string | undefined | null): string | null {
  if (!rawOrigin) return null;
  try {
    const parsed = new URL(rawOrigin.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function normalizeCandidateOrigin(
  rawValue: string | undefined | null,
  assumeHttpsForBareHost = false
): string | null {
  if (!rawValue) return null;
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  const candidate =
    assumeHttpsForBareHost && !/^https?:\/\//i.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;
  return normalizeOrigin(candidate);
}

/**
 * Derives allowed CORS/request origins and the outbound EmailJS Origin header strictly
 * from trusted server/platform configuration (`APP_URL`, `VITE_APP_URL`, Vercel env vars,
 * static production origins, and an explicit server defaultOrigin) — never from Host or
 * X-Forwarded-Host request headers.
 */
export function resolveRuntimeOrigins(
  options?: ResolveRuntimeOriginsOptions
): ResolvedRuntimeOrigins {
  const sourceEnv: Record<string, string | undefined> =
    options?.env ?? (typeof process !== 'undefined' && process.env ? process.env : {});

  const envCandidates = [
    normalizeCandidateOrigin(sourceEnv.APP_URL),
    normalizeCandidateOrigin(sourceEnv.VITE_APP_URL),
    normalizeCandidateOrigin(sourceEnv.VERCEL_PROJECT_PRODUCTION_URL, true),
    normalizeCandidateOrigin(sourceEnv.VERCEL_URL, true),
    normalizeCandidateOrigin(sourceEnv.VERCEL_BRANCH_URL, true),
  ].filter((origin): origin is string => Boolean(origin));

  const defaultCandidate = normalizeCandidateOrigin(options?.defaultOrigin);

  const allowedSet = new Set<string>(envCandidates);
  if (defaultCandidate) {
    allowedSet.add(defaultCandidate);
  }
  for (const staticOrigin of STATIC_ALLOWED_ORIGIN_SET) {
    allowedSet.add(staticOrigin);
  }

  const outboundOrigin =
    envCandidates[0] ||
    defaultCandidate ||
    'https://growthpilot-google-ads.agancy.workers.dev';

  return {
    allowedOrigins: Array.from(allowedSet),
    outboundOrigin,
  };
}

/**
 * Checks whether an HTTP Origin header is permitted to invoke GrowthPilot APIs.
 * Restricts cross-origin access to approved production origins and local HTTP dev hosts
 * without using wildcard (`*`) access control.
 */
export function isAllowedOrigin(
  rawOrigin: string | undefined | null,
  extraAllowedOrigins: Array<string | undefined | null> = []
): boolean {
  const normalized = normalizeOrigin(rawOrigin);
  if (!normalized) return false;

  if (STATIC_ALLOWED_ORIGIN_SET.has(normalized)) {
    return true;
  }

  for (const extra of extraAllowedOrigins) {
    const normalizedExtra = normalizeOrigin(extra);
    if (normalizedExtra && normalizedExtra === normalized) {
      return true;
    }
  }

  try {
    const parsed = new URL(normalized);
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}

/**
 * Builds strict CORS and security headers for approved origins only.
 * Always emits `Vary: Origin` and omits `Access-Control-Allow-Origin` for unknown origins.
 */
export function buildStrictCorsHeaders(
  rawOrigin: string | undefined | null,
  allowedMethods: string,
  extraAllowedOrigins: Array<string | undefined | null> = []
): Record<string, string> {
  const headers: Record<string, string> = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': allowedMethods,
    'Access-Control-Allow-Headers': 'Content-Type',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };

  const normalized = normalizeOrigin(rawOrigin);
  if (normalized && isAllowedOrigin(normalized, extraAllowedOrigins)) {
    headers['Access-Control-Allow-Origin'] = normalized;
  }

  return headers;
}

/**
 * Extracts best-effort client IP address across Cloudflare Workers, Vercel, and Express.
 */
export function extractClientIp(
  getHeader: (name: string) => string | string[] | undefined,
  fallbackRemote?: string
): string {
  const headerToStr = (name: string): string => {
    const v = getHeader(name);
    return Array.isArray(v) ? String(v[0] || '') : String(v || '');
  };

  const cfIp = headerToStr('cf-connecting-ip').trim();
  if (cfIp) return cfIp;

  const forwarded = headerToStr('x-forwarded-for')
    .split(',')[0]
    ?.trim();
  if (forwarded) return forwarded;

  return (fallbackRemote || '').trim() || 'unknown';
}

export interface RateLimitCheckResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check: (key: string, nowMs?: number) => RateLimitCheckResult;
  reset: () => void;
}

/**
 * Creates a memory-bounded sliding-window rate limiter for local/fallback protection.
 * Note: For distributed Cloudflare Worker production traffic, pair with Cloudflare's
 * `ratelimits` binding and dashboard WAF Rate Limiting rules.
 */
export function createRateLimiter(options?: {
  windowMs?: number;
  maxRequests?: number;
  maxTrackedKeys?: number;
}): RateLimiter {
  const windowMs = options?.windowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS;
  const maxRequests = options?.maxRequests ?? DEFAULT_RATE_LIMIT_MAX_REQUESTS;
  const maxTrackedKeys = options?.maxTrackedKeys ?? 2000;
  const store = new Map<string, { count: number; windowStart: number }>();

  const sweepExpired = (nowMs: number) => {
    for (const [k, entry] of store.entries()) {
      if (nowMs - entry.windowStart >= windowMs) {
        store.delete(k);
      }
    }
  };

  return {
    check(key: string, nowMs: number = Date.now()): RateLimitCheckResult {
      const normalizedKey = (key || 'unknown').trim() || 'unknown';
      const existing = store.get(normalizedKey);

      if (!existing || nowMs - existing.windowStart >= windowMs) {
        if (store.size >= maxTrackedKeys) {
          sweepExpired(nowMs);
        }
        if (store.size >= maxTrackedKeys) {
          const oldestKey = store.keys().next().value;
          if (oldestKey !== undefined) store.delete(oldestKey);
        }
        store.set(normalizedKey, { count: 1, windowStart: nowMs });
        return {
          allowed: true,
          remaining: Math.max(0, maxRequests - 1),
          retryAfterSeconds: Math.ceil(windowMs / 1000),
        };
      }

      if (existing.count >= maxRequests) {
        const retryAfterMs = Math.max(1000, windowMs - (nowMs - existing.windowStart));
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      existing.count += 1;
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - existing.count),
        retryAfterSeconds: Math.ceil((windowMs - (nowMs - existing.windowStart)) / 1000),
      };
    },
    reset() {
      store.clear();
    },
  };
}

export interface SubmissionDeduplicator {
  tryAcquire: (keys: string[], nowMs?: number) => boolean;
  commitSuccess: (keys: string[], nowMs?: number) => void;
  release: (keys: string[]) => void;
  reset: () => void;
}

export function buildSubmissionDedupKeys(params: {
  rawInquiryId: unknown;
  clientIp: string;
  email: string;
  serviceOfInterest: string;
  projectGoals: string;
}): string[] {
  const keys: string[] = [];
  if (typeof params.rawInquiryId === 'string') {
    const trimmed = params.rawInquiryId.trim();
    if (CLIENT_INQUIRY_ID_REGEX.test(trimmed)) {
      keys.push(`id:${trimmed}`);
    }
  }
  keys.push(
    `fp:${params.clientIp}|${params.email.toLowerCase()}|${params.serviceOfInterest}|${params.projectGoals}`
  );
  return keys;
}

/**
 * Prevents duplicate concurrent or recently succeeded inquiry dispatches.
 * Intended for post-validation calls only; failed dispatches call release() so retries are not blocked.
 */
export function createSubmissionDeduplicator(options?: {
  windowMs?: number;
  maxEntries?: number;
}): SubmissionDeduplicator {
  const windowMs = options?.windowMs ?? DEFAULT_DEDUP_WINDOW_MS;
  const maxEntries = options?.maxEntries ?? DEFAULT_DEDUP_MAX_ENTRIES;
  const inFlight = new Set<string>();
  const succeeded = new Map<string, number>();

  const sweepExpired = (nowMs: number) => {
    for (const [k, timestamp] of succeeded.entries()) {
      if (nowMs - timestamp >= windowMs) {
        succeeded.delete(k);
      }
    }
  };

  return {
    tryAcquire(keys: string[], nowMs: number = Date.now()): boolean {
      const normalizedKeys = keys.filter((k) => k.length > 0);
      if (normalizedKeys.length === 0) return true;

      for (const key of normalizedKeys) {
        if (inFlight.has(key)) {
          return false;
        }
        const committedAt = succeeded.get(key);
        if (committedAt !== undefined) {
          if (nowMs - committedAt < windowMs) {
            return false;
          }
          succeeded.delete(key);
        }
      }

      for (const key of normalizedKeys) {
        inFlight.add(key);
      }
      return true;
    },

    commitSuccess(keys: string[], nowMs: number = Date.now()): void {
      const normalizedKeys = keys.filter((k) => k.length > 0);
      for (const key of normalizedKeys) {
        inFlight.delete(key);
      }

      if (succeeded.size >= maxEntries) {
        sweepExpired(nowMs);
      }

      for (const key of normalizedKeys) {
        if (!succeeded.has(key) && succeeded.size >= maxEntries) {
          const oldestKey = succeeded.keys().next().value;
          if (oldestKey !== undefined) {
            succeeded.delete(oldestKey);
          }
        }
        succeeded.set(key, nowMs);
      }
    },

    release(keys: string[]): void {
      for (const key of keys) {
        inFlight.delete(key);
      }
    },

    reset(): void {
      inFlight.clear();
      succeeded.clear();
    },
  };
}
