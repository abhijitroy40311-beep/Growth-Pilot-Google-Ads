import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');

const ROUTE_SOURCE_FILES = {
  '/': [
    'src/pages/Home.tsx',
    'src/components/sections/HeroSection.tsx',
    'src/components/sections/ValuePropositionSection.tsx',
    'src/components/sections/ServicesSection.tsx',
    'src/components/sections/IndustriesSection.tsx',
    'src/components/sections/GrowthTimeline.tsx',
    'src/components/sections/MeasurementSection.tsx',
    'src/components/sections/WhyGrowthPilot.tsx',
    'src/components/sections/HomeFAQSection.tsx',
    'src/components/sections/FinalCTASection.tsx',
  ],
  '/services': ['src/pages/Services.tsx', 'src/data/services.ts'],
  '/services/website-design-development': ['src/pages/ServiceDetail.tsx', 'src/data/servicePages.ts'],
  '/services/google-ads': ['src/pages/ServiceDetail.tsx', 'src/data/servicePages.ts'],
  '/services/conversion-optimization': ['src/pages/ServiceDetail.tsx', 'src/data/servicePages.ts'],
  '/services/analytics-tracking': ['src/pages/ServiceDetail.tsx', 'src/data/servicePages.ts'],
  '/services/digital-strategy': ['src/pages/ServiceDetail.tsx', 'src/data/servicePages.ts'],
  '/about': ['src/pages/About.tsx'],
  '/projects': ['src/pages/Projects.tsx', 'src/data/projects.ts'],
  '/projects/apex-precision-engineering': ['src/pages/ProjectDetail.tsx', 'src/data/projects.ts'],
  '/projects/veridian-specialist-clinic': ['src/pages/ProjectDetail.tsx', 'src/data/projects.ts'],
  '/projects/northstar-commercial': ['src/pages/ProjectDetail.tsx', 'src/data/projects.ts'],
  '/projects/solaris-commercial': ['src/pages/ProjectDetail.tsx', 'src/data/projects.ts'],
  '/projects/vanguard-advisory': ['src/pages/ProjectDetail.tsx', 'src/data/projects.ts'],
  '/projects/atelier-architectural-systems': ['src/pages/ProjectDetail.tsx', 'src/data/projects.ts'],
  '/contact': ['src/pages/Contact.tsx', 'src/components/sections/ContactForm.tsx'],
  '/faq': ['src/pages/FAQ.tsx', 'src/data/faqs.ts'],
  '/privacy-policy': ['src/pages/PrivacyPolicy.tsx'],
  '/terms-and-conditions': ['src/pages/TermsAndConditions.tsx'],
};

function escapeHtmlAttr(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getGitLastMod(files) {
  if (!files || files.length === 0) return null;
  try {
    const out = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', ...files],
      { cwd: ROOT_DIR, stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' }
    ).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
  } catch {
    return null;
  }
}

function buildRouteDocument(baseHtml, route, domain, renderedBody, structuredData) {
  const canonicalUrl = route.path === '/' ? `${domain}/` : `${domain}${route.path}`;
  const robotsValue = route.noindex ? 'noindex, nofollow' : 'index, follow';
  const safeTitleText = escapeHtmlText(route.title);
  const safeTitleAttr = escapeHtmlAttr(route.title);
  const safeDescAttr = escapeHtmlAttr(route.description);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitleText}</title>`)
    .replace(
      /<meta\s+name="description"[^>]*content="[^"]*"[^>]*>/i,
      `<meta name="description" content="${safeDescAttr}" />`
    )
    .replace(
      /<meta\s+name="robots"[^>]*content="[^"]*"[^>]*>/i,
      `<meta name="robots" content="${robotsValue}" />`
    )
    .replace(
      /<link\s+rel="canonical"[^>]*href="[^"]*"[^>]*>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:url"[^>]*content="[^"]*"[^>]*>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"[^>]*content="[^"]*"[^>]*>/i,
      `<meta property="og:title" content="${safeTitleAttr}" />`
    )
    .replace(
      /<meta\s+property="og:description"[^>]*content="[^"]*"[^>]*>/i,
      `<meta property="og:description" content="${safeDescAttr}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[^>]*content="[^"]*"[^>]*>/i,
      `<meta name="twitter:title" content="${safeTitleAttr}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[^>]*content="[^"]*"[^>]*>/i,
      `<meta name="twitter:description" content="${safeDescAttr}" />`
    );

  // Replace or remove homepage JSON-LD with exact route-specific structured data
  const jsonLdPattern = /<script\s+id="gp-route-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i;
  if (structuredData) {
    const safeJson = JSON.stringify(structuredData).replace(/</g, '\\u003c');
    const tag = `<script id="gp-route-jsonld" type="application/ld+json">${safeJson}</script>`;
    html = jsonLdPattern.test(html) ? html.replace(jsonLdPattern, () => tag) : html.replace('</head>', `  ${tag}\n</head>`);
  } else {
    html = html.replace(jsonLdPattern, '');
  }

  // Inject prerendered body HTML cleanly (leaving noindex /thank-you empty)
  if (renderedBody) {
    html = html.replace(/<div\s+id="root">\s*<\/div>/i, () => `<div id="root">${renderedBody}</div>`);
  }

  return html;
}

function buildSitemapXml(routes, domain) {
  const entries = routes
    .filter((r) => !r.noindex && r.sitemap)
    .map((r) => {
      const loc = r.path === '/' ? `${domain}/` : `${domain}${r.path}`;
      const lastmod = getGitLastMod(ROUTE_SOURCE_FILES[r.path]);
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
        `    <changefreq>${r.sitemap.changefreq}</changefreq>`,
        `    <priority>${r.sitemap.priority}</priority>`,
        '  </url>',
      ].join('\n');
    });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

async function main() {
  const serverEntryPath = path.join(SSR_DIR, 'entry-server.js');
  if (!fs.existsSync(serverEntryPath)) {
    throw new Error(`SSR entry bundle not found at ${serverEntryPath}`);
  }

  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

  const { renderRoute, CANONICAL_ROUTE_META, SITE_CANONICAL_DOMAIN } = await import(
    pathToFileURL(serverEntryPath).href
  );

  let prerenderedCount = 0;
  for (const route of CANONICAL_ROUTE_META) {
    const shouldPrerenderBody = !route.noindex;
    const { html: bodyHtml, structuredData } = shouldPrerenderBody
      ? renderRoute(route.path)
      : { html: '', structuredData: null };

    const doc = buildRouteDocument(
      baseHtml,
      route,
      SITE_CANONICAL_DOMAIN,
      bodyHtml,
      structuredData
    );

    if (route.path === '/') {
      fs.writeFileSync(indexHtmlPath, doc, 'utf8');
    } else {
      const slug = route.path.replace(/^\/+|\/+$/g, '');
      const dir = path.join(DIST_DIR, slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), doc, 'utf8');
    }
    prerenderedCount++;
  }

  const sitemapXml = buildSitemapXml(CANONICAL_ROUTE_META, SITE_CANONICAL_DOMAIN);
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // Remove temporary SSR bundle
  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  console.log(
    `PRERENDER_OK: generated ${prerenderedCount} route HTML files + sitemap.xml (${
      CANONICAL_ROUTE_META.filter((r) => !r.noindex && r.sitemap).length
    } indexable URLs)`
  );
}

main().catch((err) => {
  console.error('PRERENDER_FAILED:', err);
  process.exit(1);
});
