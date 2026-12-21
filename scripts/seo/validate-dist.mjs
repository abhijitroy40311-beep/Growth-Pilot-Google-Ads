import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const OUT_DIR = process.env.SEO_OUT_DIR ? path.resolve(process.env.SEO_OUT_DIR) : path.join(ROOT_DIR, 'seo-artifacts');
const SITE_ORIGIN = 'https://growthpilot-google-ads.agancy.workers.dev';
const MAX_TITLE_LEN = 60;
const MAX_DESC_LEN = 160;

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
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
    source: 'dist-validator',
  });
}

function routePathToDistFile(routePath) {
  if (routePath === '/') return path.join(DIST_DIR, 'index.html');
  return path.join(DIST_DIR, routePath.replace(/^\/+|\/+$/g, ''), 'index.html');
}

function main() {
  const outDir = getArg('--out-dir', OUT_DIR);
  fs.mkdirSync(outDir, { recursive: true });
  const issues = [];

  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    addIssue(issues, 'Critical', `${SITE_ORIGIN}/sitemap.xml`, 'MISSING_SITEMAP', 'dist/sitemap.xml not found after build.', sitemapPath, 'Verify scripts/prerender.mjs ran during npm run build.');
    fs.writeFileSync(path.join(outDir, 'dist-validation.json'), JSON.stringify({ ok: false, issues }, null, 2));
    console.error('DIST_VALIDATION_FAILED: missing dist/sitemap.xml');
    process.exit(1);
  }

  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const locMatches = [...sitemapXml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((m) => m[1]);
  const urls = [];
  const seenUrls = new Set();

  for (const rawLoc of locMatches) {
    const loc = rawLoc.trim();
    if (loc !== rawLoc) {
      addIssue(issues, 'Medium', loc, 'SITEMAP_WHITESPACE', 'Sitemap <loc> contains leading or trailing whitespace.', JSON.stringify(rawLoc), 'Trim URLs when generating sitemap.xml.');
    }
    if (!loc.startsWith('https://')) {
      addIssue(issues, 'High', loc, 'SITEMAP_NON_HTTPS', 'Sitemap URL does not use HTTPS.', loc, 'Use canonical HTTPS URLs in sitemap.xml.');
    }
    if (loc.endsWith('/thank-you')) {
      addIssue(issues, 'Critical', loc, 'SITEMAP_CONTAINS_NOINDEX', '/thank-you must not appear in sitemap.xml.', loc, 'Exclude noindex routes from sitemap generation.');
    }
    if (seenUrls.has(loc)) {
      addIssue(issues, 'High', loc, 'SITEMAP_DUPLICATE_URL', 'Duplicate URL in sitemap.xml.', loc, 'Deduplicate sitemap entries.');
    }
    seenUrls.add(loc);
    urls.push(loc);
  }

  const validPaths = new Set(['/thank-you']);
  for (const u of urls) {
    try {
      validPaths.add(new URL(u).pathname.replace(/\/+$/, '') || '/');
    } catch {
      addIssue(issues, 'High', u, 'SITEMAP_INVALID_URL', 'Invalid URL syntax in sitemap.xml.', u, 'Fix malformed URL in sitemap.xml.');
    }
  }

  const titlesSeen = new Map();
  const checkedRoutes = [];

  for (const url of urls) {
    const pathname = new URL(url).pathname.replace(/\/+$/, '') || '/';
    const filePath = routePathToDistFile(pathname);
    if (!fs.existsSync(filePath)) {
      addIssue(issues, 'Critical', url, 'MISSING_PRERENDER_HTML', 'Prerendered HTML file missing in dist/.', filePath, 'Ensure route is included in CANONICAL_ROUTE_META and prerendered.');
      continue;
    }

    const html = fs.readFileSync(filePath, 'utf8');
    const titleRaw = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
    const title = decodeEntities(titleRaw).trim();
    const descRaw = html.match(/<meta\s+name="description"[^>]*content="([^"]*)"/i)?.[1] || '';
    const desc = decodeEntities(descRaw).trim();
    const canonical = html.match(/<link\s+rel="canonical"[^>]*href="([^"]*)"/i)?.[1] || '';
    const robots = html.match(/<meta\s+name="robots"[^>]*content="([^"]*)"/i)?.[1] || '';
    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    const ldScripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    const emptyRoot = /<div\s+id="root">\s*<\/div>/i.test(html);

    if (!title) {
      addIssue(issues, 'Critical', url, 'MISSING_TITLE', 'Missing <title> tag in raw HTML.', pathname, 'Add a unique route title in src/lib/routeMeta.ts.');
    } else {
      if (title.length > MAX_TITLE_LEN) {
        addIssue(issues, 'Medium', url, 'TITLE_TOO_LONG', `Title exceeds ${MAX_TITLE_LEN} characters.`, `${title.length} chars: "${title}"`, 'Shorten title to <= 60 chars.');
      }
      if (titlesSeen.has(title)) {
        addIssue(issues, 'High', url, 'DUPLICATE_TITLE', 'Duplicate <title> shared across routes.', `"${title}" also on ${titlesSeen.get(title)}`, 'Give each indexable route a unique title.');
      } else {
        titlesSeen.set(title, url);
      }
    }

    if (!desc) {
      addIssue(issues, 'High', url, 'MISSING_DESCRIPTION', 'Missing meta description in raw HTML.', pathname, 'Add a unique meta description in src/lib/routeMeta.ts.');
    } else if (desc.length > MAX_DESC_LEN) {
      addIssue(issues, 'Medium', url, 'DESCRIPTION_TOO_LONG', `Meta description exceeds ${MAX_DESC_LEN} characters.`, `${desc.length} chars`, 'Trim meta description to <= 158 chars.');
    }

    const expectedCanonical = pathname === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${pathname}`;
    if (canonical !== expectedCanonical) {
      addIssue(issues, 'High', url, 'CANONICAL_MISMATCH', 'Canonical URL does not match expected route URL.', `found="${canonical}", expected="${expectedCanonical}"`, 'Align <link rel="canonical"> with sitemap URL.');
    }

    if (/noindex/i.test(robots)) {
      addIssue(issues, 'Critical', url, 'INDEXABLE_ROUTE_NOINDEX', 'Sitemap URL is marked noindex.', `robots="${robots}"`, 'Remove noindex or remove URL from sitemap.xml.');
    }

    if (emptyRoot) {
      addIssue(issues, 'Critical', url, 'EMPTY_ROOT_HTML', 'Raw HTML contains empty <div id="root"></div>.', pathname, 'Verify static prerendering ran cleanly for this route.');
    }

    if (h1Matches.length === 0) {
      addIssue(issues, 'High', url, 'MISSING_H1', 'No <h1> element found in prerendered HTML.', pathname, 'Render one primary <h1> on the route.');
    } else if (h1Matches.length > 1) {
      addIssue(issues, 'Medium', url, 'MULTIPLE_H1', 'Multiple <h1> elements found in prerendered HTML.', `count=${h1Matches.length}`, 'Use a single <h1> per page.');
    }

    if (ldScripts.length > 1) {
      addIssue(issues, 'High', url, 'DUPLICATE_JSON_LD', 'Multiple JSON-LD script blocks found in raw HTML.', `count=${ldScripts.length}`, 'Emit a single consolidated JSON-LD block per route.');
    }
    for (const s of ldScripts) {
      try {
        JSON.parse(s[1]);
      } catch (err) {
        addIssue(issues, 'High', url, 'INVALID_JSON_LD', 'Malformed JSON-LD in raw HTML.', String(err.message), 'Fix JSON serialization in src/lib/seo.ts.');
      }
    }

    // Internal link integrity inside prerendered HTML
    for (const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)(?:[?#][^"]*)?"/gi)) {
      const target = m[1].replace(/\/+$/, '') || '/';
      if (target.startsWith('/assets/') || target.startsWith('/api/')) continue;
      if (!validPaths.has(target)) {
        addIssue(issues, 'High', url, 'BROKEN_INTERNAL_LINK', 'Internal link points to unknown route.', `href="${m[1]}"`, 'Update link target to a valid canonical route.');
      }
    }

    checkedRoutes.push({
      url,
      titleLen: title.length,
      descLen: desc.length,
      h1Count: h1Matches.length,
      ldCount: ldScripts.length,
      bytes: Buffer.byteLength(html),
    });
  }

  // Verify /thank-you carries noindex, nofollow
  const thankYouPath = routePathToDistFile('/thank-you');
  if (fs.existsSync(thankYouPath)) {
    const tyHtml = fs.readFileSync(thankYouPath, 'utf8');
    const tyRobots = tyHtml.match(/<meta\s+name="robots"[^>]*content="([^"]*)"/i)?.[1] || '';
    if (!/noindex/i.test(tyRobots)) {
      addIssue(issues, 'Critical', `${SITE_ORIGIN}/thank-you`, 'THANK_YOU_INDEXABLE', '/thank-you is missing noindex directive.', `robots="${tyRobots}"`, 'Restore noindex, nofollow on /thank-you.');
    }
  }

  const criticalOrHigh = issues.filter((i) => i.severity === 'Critical' || i.severity === 'High');
  const result = {
    ok: criticalOrHigh.length === 0,
    checkedAt: new Date().toISOString(),
    sitemapUrlCount: urls.length,
    checkedRoutes,
    issueCount: issues.length,
    issues,
  };

  fs.writeFileSync(path.join(outDir, 'dist-validation.json'), JSON.stringify(result, null, 2));
  console.log(`DIST_VALIDATION_${result.ok ? 'PASSED' : 'FAILED'}: ${checkedRoutes.length} routes checked, ${issues.length} total issues (${criticalOrHigh.length} critical/high).`);
  if (!result.ok) process.exit(1);
}

main();
