import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const DEFAULT_SITE = 'https://growthpilot-google-ads.agancy.workers.dev';
const DEFAULT_OUT_DIR = path.join(ROOT_DIR, 'seo-artifacts');

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

function hasFlag(flag) {
  return process.argv.includes(flag);
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractMetrics(html) {
  const title = decodeEntities(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '').trim();
  const description = decodeEntities(
    html.match(/<meta\s+name="description"[^>]*content="([^"]*)"/i)?.[1] || ''
  ).trim();
  const canonical = html.match(/<link\s+rel="canonical"[^>]*href="([^"]*)"/i)?.[1] || '';
  const robots = html.match(/<meta\s+name="robots"[^>]*content="([^"]*)"/i)?.[1] || '';
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    decodeEntities(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
  );
  const ldBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(
    (m) => m[1]
  );
  const internalHrefs = [...html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)(?:[?#][^"]*)?"/gi)].map((m) => m[1]);
  const textContent = decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
  const wordCount = textContent ? textContent.split(' ').length : 0;

  return { title, description, canonical, robots, h1s, ldBlocks, internalHrefs, wordCount };
}

function addIssue(issues, severity, url, code, description, evidence, recommendation) {
  issues.push({
    id: `${code}:${url}`,
    severity,
    url,
    code,
    description,
    evidence,
    recommendation,
    source: 'crawler',
  });
}

async function fetchWithRedirectTrace(url, maxHops = 5) {
  const chain = [];
  let current = url;
  for (let hop = 0; hop <= maxHops; hop++) {
    const res = await fetch(current, {
      method: 'GET',
      redirect: 'manual',
      headers: { 'User-Agent': 'GrowthPilot-SEO-Crawler/1.0 (+https://growthpilot-google-ads.agancy.workers.dev/)' },
      signal: AbortSignal.timeout(15000),
    });
    chain.push({ url: current, status: res.status });
    const location = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && location) {
      current = new URL(location, current).href;
      continue;
    }
    const body = await res.text();
    return { finalUrl: current, status: res.status, chain, body };
  }
  return { finalUrl: current, status: 0, chain, body: '', redirectLoop: true };
}

async function tryRenderWithPlaywright(url) {
  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
      const html = await page.content();
      return { available: true, html };
    } finally {
      await browser.close();
    }
  } catch {
    return { available: false, html: null };
  }
}

function startLocalDistServer(distDir) {
  const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const p = (req.url || '/').split('?')[0];
      const rel = p === '/' ? 'index.html' : p.replace(/^\/+/, '');
      let fp = path.join(distDir, rel);
      if (fs.existsSync(fp) && fs.statSync(fp).isDirectory()) fp = path.join(fp, 'index.html');
      else if (!fs.existsSync(fp)) fp = path.join(distDir, 'index.html');
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  const siteUrl = (getArg('--site-url', DEFAULT_SITE) || DEFAULT_SITE).replace(/\/+$/, '');
  const localDistDir = getArg('--local-dist', null);
  const outDir = getArg('--out-dir', DEFAULT_OUT_DIR);
  const skipRender = hasFlag('--skip-render');
  fs.mkdirSync(outDir, { recursive: true });

  let localServer = null;
  let crawlOrigin = siteUrl;
  const issues = [];
  const pages = [];

  try {
    let sitemapText = '';
    if (localDistDir) {
      const resolvedDist = path.resolve(localDistDir);
      sitemapText = fs.readFileSync(path.join(resolvedDist, 'sitemap.xml'), 'utf8');
      const started = await startLocalDistServer(resolvedDist);
      localServer = started.server;
      crawlOrigin = `http://127.0.0.1:${started.port}`;
    } else {
      const smRes = await fetchWithRedirectTrace(`${siteUrl}/sitemap.xml`);
      if (smRes.status !== 200) {
        addIssue(issues, 'Critical', `${siteUrl}/sitemap.xml`, 'SITEMAP_FETCH_FAILED', 'Could not fetch sitemap.xml.', `HTTP ${smRes.status}`, 'Ensure sitemap.xml is deployed and returns HTTP 200.');
      } else {
        sitemapText = smRes.body;
      }
    }

    const sitemapUrls = [...sitemapText.matchAll(/<loc>([\s\S]*?)<\/loc>/g)]
      .map((m) => m[1].trim())
      .filter((u) => {
        if (u.endsWith('/thank-you')) {
          addIssue(issues, 'Critical', u, 'SITEMAP_INCLUDES_THANK_YOU', '/thank-you should not be in sitemap.xml.', u, 'Exclude /thank-you from sitemap.');
          return false;
        }
        return true;
      });

    const knownPaths = new Set(['/thank-you']);
    for (const u of sitemapUrls) {
      try {
        knownPaths.add(new URL(u).pathname.replace(/\/+$/, '') || '/');
      } catch {
        addIssue(issues, 'High', u, 'INVALID_SITEMAP_URL', 'Malformed URL in sitemap.xml.', u, 'Fix sitemap entry.');
      }
    }

    const titleOwners = new Map();
    let playwrightAvailable = null;

    for (const canonicalTarget of sitemapUrls) {
      const pathname = new URL(canonicalTarget).pathname;
      const fetchTarget = `${crawlOrigin}${pathname}`;
      let fetched;
      try {
        fetched = await fetchWithRedirectTrace(fetchTarget);
      } catch (err) {
        addIssue(issues, 'Critical', canonicalTarget, 'FETCH_ERROR', 'Failed to crawl URL.', String(err.message), 'Verify endpoint reachability and TLS/DNS.');
        continue;
      }

      if (fetched.redirectLoop) {
        addIssue(issues, 'Critical', canonicalTarget, 'REDIRECT_LOOP', 'Redirect loop detected.', JSON.stringify(fetched.chain), 'Remove circular redirects.');
      } else if (fetched.chain.length > 2) {
        addIssue(issues, 'Medium', canonicalTarget, 'REDIRECT_CHAIN', 'Multi-hop redirect chain detected.', JSON.stringify(fetched.chain), 'Point sitemap and links directly to the final 200 URL.');
      }

      if (fetched.status >= 400) {
        addIssue(issues, 'Critical', canonicalTarget, 'HTTP_ERROR', `Page returned HTTP ${fetched.status}.`, `status=${fetched.status}`, 'Restore page or remove dead URL from sitemap.');
        continue;
      }

      const raw = extractMetrics(fetched.body);
      let rendered = null;
      let renderMode = 'raw-only';
      if (!skipRender && playwrightAvailable !== false) {
        const pw = await tryRenderWithPlaywright(fetchTarget);
        playwrightAvailable = pw.available;
        if (pw.available && pw.html) {
          rendered = extractMetrics(pw.html);
          renderMode = 'raw+rendered';
        }
      }

      const check = rendered || raw;

      if (!check.title) {
        addIssue(issues, 'Critical', canonicalTarget, 'MISSING_TITLE', 'Missing <title>.', pathname, 'Set a unique route title.');
      } else if (titleOwners.has(check.title)) {
        addIssue(issues, 'High', canonicalTarget, 'DUPLICATE_TITLE', 'Duplicate <title> across pages.', `"${check.title}" also used by ${titleOwners.get(check.title)}`, 'Make titles unique per route.');
      } else {
        titleOwners.set(check.title, canonicalTarget);
      }

      if (!check.description) {
        addIssue(issues, 'High', canonicalTarget, 'MISSING_DESCRIPTION', 'Missing meta description.', pathname, 'Add a concise route meta description.');
      }

      if (!check.canonical) {
        addIssue(issues, 'High', canonicalTarget, 'MISSING_CANONICAL', 'Missing canonical link.', pathname, 'Add self-referencing canonical URL.');
      } else if (check.canonical.replace(/\/+$/, '') !== canonicalTarget.replace(/\/+$/, '')) {
        addIssue(issues, 'High', canonicalTarget, 'CANONICAL_MISMATCH', 'Canonical differs from sitemap URL.', `canonical=${check.canonical}, sitemap=${canonicalTarget}`, 'Ensure canonical matches exact preferred URL.');
      }

      if (check.h1s.length === 0) {
        addIssue(issues, 'High', canonicalTarget, 'MISSING_H1', 'No H1 found.', renderMode, 'Include one visible H1 per page.');
      } else if (check.h1s.length > 1) {
        addIssue(issues, 'Medium', canonicalTarget, 'MULTIPLE_H1', 'Multiple H1 elements found.', `count=${check.h1s.length}`, 'Use a single H1 per page.');
      }

      if (check.ldBlocks.length === 0 && !['/privacy-policy', '/terms-and-conditions'].includes(pathname)) {
        addIssue(issues, 'Medium', canonicalTarget, 'MISSING_JSON_LD', 'No JSON-LD structured data found.', pathname, 'Emit route-appropriate Schema.org JSON-LD.');
      }
      for (const blk of check.ldBlocks) {
        try {
          JSON.parse(blk);
        } catch (err) {
          addIssue(issues, 'High', canonicalTarget, 'INVALID_JSON_LD', 'JSON-LD failed JSON.parse.', String(err.message), 'Fix structured data output.');
        }
      }

      for (const href of check.internalHrefs) {
        const clean = href.replace(/\/+$/, '') || '/';
        if (clean.startsWith('/assets/') || clean.startsWith('/api/')) continue;
        if (!knownPaths.has(clean)) {
          addIssue(issues, 'High', canonicalTarget, 'BROKEN_INTERNAL_LINK', 'Internal link targets unknown route.', `href="${href}"`, 'Update link to an active canonical route.');
        }
      }

      let rawVsRendered = null;
      if (rendered) {
        rawVsRendered = {
          rawTitle: raw.title,
          renderedTitle: rendered.title,
          titleChangedByJs: raw.title !== rendered.title,
          rawH1Count: raw.h1s.length,
          renderedH1Count: rendered.h1s.length,
          rawWords: raw.wordCount,
          renderedWords: rendered.wordCount,
        };
        if (raw.h1s.length === 0 && rendered.h1s.length > 0) {
          addIssue(issues, 'High', canonicalTarget, 'JS_ONLY_H1', 'H1 appears only after JS rendering.', `raw=${raw.h1s.length}, rendered=${rendered.h1s.length}`, 'Prerender H1 into static HTML.');
        }
      }

      pages.push({
        url: canonicalTarget,
        status: fetched.status,
        redirectHops: fetched.chain.length - 1,
        title: check.title,
        descriptionLen: check.description.length,
        canonical: check.canonical,
        robots: check.robots,
        h1Count: check.h1s.length,
        ldCount: check.ldBlocks.length,
        wordCount: check.wordCount,
        renderMode,
        rawVsRendered,
      });
    }

    const report = {
      crawledAt: new Date().toISOString(),
      mode: localDistDir ? 'local-dist' : 'live',
      siteUrl,
      sitemapUrlCount: sitemapUrls.length,
      pagesCrawled: pages.length,
      playwrightUsed: playwrightAvailable === true,
      pages,
      issues,
    };

    fs.writeFileSync(path.join(outDir, 'crawl-report.json'), JSON.stringify(report, null, 2));
    console.log(`CRAWL_OK: ${pages.length} pages crawled (${report.mode}, playwright=${report.playwrightUsed}), ${issues.length} issues.`);
  } finally {
    if (localServer) localServer.close();
  }
}

main().catch((err) => {
  console.error('CRAWL_FAILED:', err.message);
  process.exit(1);
});
