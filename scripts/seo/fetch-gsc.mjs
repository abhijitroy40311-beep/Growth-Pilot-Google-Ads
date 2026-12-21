import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const DEFAULT_OUT_DIR = path.join(ROOT_DIR, 'seo-artifacts');
const DEFAULT_SITE_URL = 'https://growthpilot-google-ads.agancy.workers.dev/';
const BRAND_REGEX = /\b(growth\s*pilot|abhijit\s*roy)\b/i;

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

function formatDate(d) {
  return d.toISOString().slice(0, 10);
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getAccessTokenFromServiceAccount(rawJson) {
  const sa = JSON.parse(rawJson);
  if (!sa.client_email || !sa.private_key) {
    throw new Error('Service account JSON missing required fields.');
  }
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  );
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${claim}`);
  const signature = base64Url(signer.sign(sa.private_key));
  const assertion = `${header}.${claim}.${signature}`;

  const tokenRes = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!tokenRes.ok) {
    throw new Error(`OAuth token exchange failed with HTTP ${tokenRes.status}.`);
  }
  const data = await tokenRes.json();
  if (!data.access_token) throw new Error('OAuth response did not include access_token.');
  return data.access_token;
}

async function queryGsc(accessToken, propertyUrl, body) {
  const endpoint = `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(
    propertyUrl
  )}/searchAnalytics/query`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ dataState: 'final', rowLimit: 250, ...body }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    throw new Error(`GSC API returned HTTP ${res.status}.`);
  }
  const json = await res.json();
  return Array.isArray(json.rows) ? json.rows : [];
}

function writeReport(outDir, payload) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'gsc-report.json'), JSON.stringify(payload, null, 2));
}

async function main() {
  const outDir = getArg('--out-dir', DEFAULT_OUT_DIR);
  const propertyUrl = process.env.GSC_PROPERTY_URL || DEFAULT_SITE_URL;
  const oidcToken = (process.env.GSC_ACCESS_TOKEN || '').trim();
  const saJson = (process.env.GSC_SERVICE_ACCOUNT_JSON || '').trim();

  // Compute 28-day windows (offset by 3 days to use finalized GSC data)
  const endCurrent = new Date();
  endCurrent.setUTCDate(endCurrent.getUTCDate() - 3);
  const startCurrent = new Date(endCurrent);
  startCurrent.setUTCDate(startCurrent.getUTCDate() - 27);
  const endPrev = new Date(startCurrent);
  endPrev.setUTCDate(endPrev.getUTCDate() - 1);
  const startPrev = new Date(endPrev);
  startPrev.setUTCDate(startPrev.getUTCDate() - 27);

  const windows = {
    current: { startDate: formatDate(startCurrent), endDate: formatDate(endCurrent) },
    previous: { startDate: formatDate(startPrev), endDate: formatDate(endPrev) },
  };

  if (!oidcToken && !saJson) {
    console.warn('GSC_WARNING: No GSC credentials configured (GSC_ACCESS_TOKEN or GSC_SERVICE_ACCOUNT_JSON). Skipping Search Console fetch cleanly.');
    writeReport(outDir, {
      status: 'skipped_no_credentials',
      warning: 'Search Console credentials not configured. Provide GitHub OIDC GSC_ACCESS_TOKEN or read-only GSC_SERVICE_ACCOUNT_JSON secret.',
      propertyUrl,
      windows,
      fetchedAt: new Date().toISOString(),
      analyses: null,
    });
    return;
  }

  let accessToken = oidcToken;
  try {
    if (!accessToken) {
      accessToken = await getAccessTokenFromServiceAccount(saJson);
    }

    const [currQueries, prevQueries, currPages, prevPages, currCountries, currDevices] =
      await Promise.all([
        queryGsc(accessToken, propertyUrl, { ...windows.current, dimensions: ['query'] }),
        queryGsc(accessToken, propertyUrl, { ...windows.previous, dimensions: ['query'] }),
        queryGsc(accessToken, propertyUrl, { ...windows.current, dimensions: ['page'] }),
        queryGsc(accessToken, propertyUrl, { ...windows.previous, dimensions: ['page'] }),
        queryGsc(accessToken, propertyUrl, { ...windows.current, dimensions: ['country'] }),
        queryGsc(accessToken, propertyUrl, { ...windows.current, dimensions: ['device'] }),
      ]);

    const prevQuerySet = new Set(prevQueries.map((r) => r.keys?.[0]).filter(Boolean));
    const prevPageMap = new Map(prevPages.map((r) => [r.keys?.[0], r]));

    // A. High-impression, low-CTR keywords (impressions >= 50, CTR < 2%)
    const highImpressionLowCtr = currQueries
      .filter((r) => r.keys?.[0] && r.impressions >= 50 && r.ctr < 0.02)
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 20)
      .map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: Number((r.ctr * 100).toFixed(2)), position: Number(r.position.toFixed(1)) }));

    // B. Keywords ranking in positions 8-20
    const positions8to20 = currQueries
      .filter((r) => r.keys?.[0] && r.position >= 8 && r.position <= 20)
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 25)
      .map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: Number((r.ctr * 100).toFixed(2)), position: Number(r.position.toFixed(1)) }));

    // C. Pages losing clicks or impressions
    const losingPages = currPages
      .map((r) => {
        const page = r.keys?.[0];
        const prev = prevPageMap.get(page);
        if (!prev) return null;
        const clicksDelta = r.clicks - prev.clicks;
        const impressionsDelta = r.impressions - prev.impressions;
        if (clicksDelta >= 0 && impressionsDelta >= 0) return null;
        return { page, clicks: r.clicks, clicksDelta, impressions: r.impressions, impressionsDelta };
      })
      .filter(Boolean)
      .sort((a, b) => a.clicksDelta - b.clicksDelta || a.impressionsDelta - b.impressionsDelta);

    // D. New non-branded keyword opportunities
    const newNonBranded = currQueries
      .filter((r) => {
        const q = r.keys?.[0];
        return q && !BRAND_REGEX.test(q) && !prevQuerySet.has(q) && r.impressions >= 5;
      })
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 20)
      .map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, position: Number(r.position.toFixed(1)) }));

    // E. Country-level traffic & device breakdown
    const countries = currCountries
      .map((r) => ({ country: r.keys?.[0] || 'unknown', clicks: r.clicks, impressions: r.impressions, ctr: Number((r.ctr * 100).toFixed(2)), position: Number(r.position.toFixed(1)) }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions);

    const devices = currDevices.map((r) => ({ device: r.keys?.[0] || 'unknown', clicks: r.clicks, impressions: r.impressions, ctr: Number((r.ctr * 100).toFixed(2)), position: Number(r.position.toFixed(1)) }));

    writeReport(outDir, {
      status: 'ok',
      propertyUrl,
      windows,
      fetchedAt: new Date().toISOString(),
      note: 'Finalized Search Console rows only; anonymized/omitted queries are excluded from conclusions.',
      analyses: { highImpressionLowCtr, positions8to20, losingPages, newNonBranded, countries, devices },
    });
    console.log(`GSC_OK: fetched ${currQueries.length} queries, ${currPages.length} pages, ${countries.length} countries.`);
  } catch (err) {
    // Never log secrets or raw credentials
    const safeMsg = err instanceof Error ? err.message : 'Unknown GSC error';
    console.warn(`GSC_WARNING: Search Console fetch unavailable (${safeMsg}). Technical audit continues unaffected.`);
    writeReport(outDir, {
      status: 'unavailable',
      warning: safeMsg,
      propertyUrl,
      windows,
      fetchedAt: new Date().toISOString(),
      analyses: null,
    });
  }
}

main();
