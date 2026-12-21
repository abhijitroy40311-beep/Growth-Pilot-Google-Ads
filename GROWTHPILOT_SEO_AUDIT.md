# GrowthPilot — Advanced SEO Automation Audit

**Website:** `https://growthpilot-google-ads.agancy.workers.dev/`  
**Audit Date:** 2026-12-21  
**Stack:** React 19, TypeScript, Vite 8.3, React Router 7, Tailwind CSS 4, Cloudflare Workers (`wrangler` 4.168.0)  
**Scope:** Read-only audit & automation strategy. **Zero application source files, GA4/GTM tags, conversion tracking, contact form logic, or deployment settings were modified.**

---

## 1. Executive Summary

GrowthPilot already has a solid baseline: unique client-side titles/descriptions per route, `index, follow` on public pages, `noindex, nofollow` on `/thank-you`, a Google Search Console verification file (`public/google09dc978f96a802ed.html`), a working build-time per-route HTML metadata plugin (`spaRouteHtmlFallbackPlugin` in `vite.config.ts`), `CLS: 0` across all audited routes in local mobile Chrome testing, and clean conversion event tracking (`generate_lead`, `phone_click`, `whatsapp_click`, `email_click`).

However, **four core gaps** hold back organic rankings and qualified international Google Ads leads:

1. **Hosting & Domain Authority (`Critical`):** Running on a `workers.dev` subdomain (`growthpilot-google-ads.agancy.workers.dev`, with typo `agancy`) limits brand trust, prevents custom-domain email consistency, and forces a future domain migration/redirect effort.
2. **SPA Crawlability & Pre-rendered Body / JSON-LD (`Critical` / `High`):** Although `vite.config.ts` writes per-route `<title>`, `<meta name="description">`, and `<link rel="canonical">` into `dist/<route>/index.html`, **every route still ships an empty `<div id="root"></div>`** and **the homepage JSON-LD verbatim** (`ProfessionalService` + `Person` + `WebSite`) until JavaScript executes. Non-JS crawlers, social scrapers, and AI search bots see zero H1/body text and homepage schema on `/services`, `/faq`, `/privacy-policy`, and `/thank-you`.
3. **High-Intent Page Gaps & Internal Linking (`High`):** All target trade/service queries (`Google Ads for HVAC`, `Google Ads for Solar`, `Google Ads for Dental`, `Google Ads Conversion Tracking`) compete on just 2 general pages (`/` and `/services`), while `/projects` has **0 internal links inside `<main>`** and `/about`, `/faq`, `/privacy-policy`, and `/terms-and-conditions` have only **1 internal link each**.
4. **Oversized OG Image, Unused Assets & Metadata Lengths (`Medium`):** The `og:image`/`twitter:image`/JSON-LD logo PNG is **1.17 MB (`1254x1254` square)** instead of an optimized `1200x630` card; 4 unreferenced PNGs add **605 KB** to `public/`; 4 titles exceed 60 chars; 4 meta descriptions exceed 160 chars; and `areaServed` omits **India**.

### Summary of Open-Source Repo Evaluations

| Repository | Stack | Useful For | Fit for GrowthPilot | Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| [searchsolved/search-solved-public-seo](https://github.com/searchsolved/search-solved-public-seo) | Python scripts, Streamlit, Colab (by Lee Foot) | Keyword clustering, internal-link ideation, technical reporting, n-gram/content analysis | **Selective reference** — large eCommerce-focused collection (`100+` scripts); too heavy to install wholesale | **Do NOT install whole repo.** Cherry-pick concepts (e.g., keyword clustering / GSC query grouping) into standalone CI scripts only if needed later. |
| [norahe0304-art/30x-seo](https://github.com/norahe0304-art/30x-seo) | Agent skills CLI (`npx skills add ...`) | Structured SEO/GEO audit playbooks (`GPTBot`/`ClaudeBot`/`PerplexityBot`, `llms.txt`, hreflang, JSON-LD, GSC) | **Reference workflow** — great checklist for AI visibility & GEO, not a runtime dependency or CI crawler | **Do NOT add to `package.json`.** Use optionally inside local coding sessions for periodic audits; keep CI deterministic. |
| [Addy0-com/free-open-technical-SEO-crawler](https://github.com/Addy0-com/free-open-technical-SEO-crawler) | Python 3.11 CLI (MIT) | Spider/sitemap crawling, raw-vs-rendered JS diffs, broken links, canonicals, JSON-LD, CWV/Lighthouse, CSV/Excel exports | **Best tool fit** — privacy-first local CLI crawler that specifically detects raw-vs-rendered JS diffs on React/Vite SPAs | **Recommended external CI/local audit tool** (run in GitHub Actions Python job or locally; do **not** add to Node `package.json`). |

---

## 2. Technical SEO Findings

### Critical

| ID | Issue | Evidence | Recommended Fix |
| :--- | :--- | :--- | :--- |
| **T-01** | **Production site uses a `workers.dev` subdomain (with `agancy` typo)** | `src/lib/routeMeta.ts:12`, `index.html:16`, `public/robots.txt:6`, `public/sitemap.xml` all canonicalize to `https://growthpilot-google-ads.agancy.workers.dev/`. | Plan a controlled migration to a clean custom domain (e.g., `growthpilot.agency`) with 301 redirects from `workers.dev`, Search Console Change of Address, and simultaneous update of `SITE_CANONICAL_DOMAIN`, `sitemap.xml`, `robots.txt`, and `og:url`. Do **not** run duplicate indexed domains. |
| **T-02** | **Empty `<div id="root"></div>` in all built HTML files (client-side-only body)** | `seo_audit_inventory.mjs` confirmed `rootHasHtml=false` across all 9 app HTML files in `dist/` (`dist/index.html`, `dist/services/index.html`, `dist/about/index.html`, `dist/projects/index.html`, `dist/contact/index.html`, `dist/faq/index.html`, `dist/privacy-policy/index.html`, `dist/terms-and-conditions/index.html`, `dist/thank-you/index.html`). | Add build-time static prerendering (e.g., `vite-ssg` or a lightweight Node `renderToString` script in `postbuild` for the 8 indexable routes) so crawlers, link-preview scrapers, and AI bots receive full H1, copy, links, and schema in raw HTML. |

### High

| ID | Issue | Evidence | Recommended Fix |
| :--- | :--- | :--- | :--- |
| **T-03** | **Homepage JSON-LD shipped verbatim in every route's raw HTML** | `vite.config.ts` (`renderRouteHtml`) replaces `<title>`, `description`, `robots`, `canonical`, `og:*`, and `twitter:*`, but never replaces `<script id="gp-route-jsonld">`. `seo_audit_inventory.mjs` showed `jsonLd=true` on all 9 routes, including `/thank-you`, `/privacy-policy`, and `/terms-and-conditions`. | Inject route-specific JSON-LD inside `renderRouteHtml` (or during prerendering) and strip homepage `@graph` from `/thank-you` and legal pages. |
| **T-04** | **`areaServed` omits India across structured data** | `index.html:92-99`, `src/lib/seo.ts:74-81`, and `src/pages/Services.tsx:52-59` list only US, UK, Australia, Canada, Ireland, and New Zealand — while `HeroSection.tsx:74` and `Contact.tsx:107` explicitly serve India. | Add `{ "@type": "Country", "name": "India" }` to `areaServed` in `index.html`, `src/lib/seo.ts`, and `src/pages/Services.tsx`. |
| **T-05** | **Unverified trailing-slash handling on Cloudflare Workers Assets** | `wrangler.jsonc:21` sets `"not_found_handling": "single-page-application"`, while `sitemap.xml` and `buildCanonicalUrl()` (`src/lib/seo.ts`) use no trailing slash (`/services`). Confirm live Workers Assets serves `dist/services/index.html` without redirecting to `/services/` or falling back to `dist/index.html`. | Verify live HTTP status codes and raw HTML on `/services` vs `/services/` once deployed/authenticated with `curl -i`. Add explicit normalization if needed. |
| **T-06** | **`public/sitemap.xml` is static, has no `<lastmod>`, and has trailing whitespace** | `public/sitemap.xml` is hand-maintained; line 9 has trailing whitespace after `</loc>` (`/services</loc> `); none of the 8 `<url>` entries include `<lastmod>`. | Auto-generate `dist/sitemap.xml` from `CANONICAL_ROUTE_META` inside the Vite build plugin with valid trimmed URLs and ISO `<lastmod>` dates derived from git/file mtimes. |

### Medium

| ID | Issue | Evidence | Recommended Fix |
| :--- | :--- | :--- | :--- |
| **T-07** | **Oversized square `og:image` / `twitter:image` / JSON-LD image (`1.17 MB`, `1254x1254`)** | `public/assets/aistudio/GrowthPilot__Navigate_Growth_with_Intelligence_00a6f627_00a6f627.png` is `1,166,343 bytes` (`1254x1254`), referenced in `index.html:42,50,79,80` and `src/lib/seo.ts:60-61`. Missing `og:image:width`, `og:image:height`, and `og:image:type`. | Replace with a crisp `1200x630` optimized PNG/WebP (`< 150 KB`) and add `og:image:width="1200"`, `og:image:height="630"`, and `og:image:type`. Keep the square PNG only if needed as a separate square logo mark. |
| **T-08** | **4 unreferenced PNG brand assets (`605 KB`) in `public/assets/aistudio/`** | Inventory found: `growthpilot-emblem-transparent_37ade5e6.png` (`84,356 B`, `326x288`), `growthpilot-lockup-transparent_9fdbc0ee.png` (`196,942 B`, `914x475`), `growthpilot-logo-transparent_014201d5.png` (`218,257 B`, `914x565`), `growthpilot-wordmark-transparent_5785379e.png` (`105,387 B`, `895x141`). Active UI uses `growthpilot-emblem_d5dbc453.svg` (`1,697 B`). | Confirm no runtime/external references, then delete unused PNGs from `public/assets/aistudio/` to shrink deployed asset uploads. |
| **T-09** | **No AI-crawler / `llms.txt` documentation file** | `public/robots.txt` allows `*` (excluding `/thank-you` and `/api/`), which permits search/AI crawlers, but no `/llms.txt` summary exists. | Optional low-effort addition: add a clean, factual `public/llms.txt` summarizing services, markets, and canonical URLs. |
| **T-10** | **Google Fonts loaded externally from Google CDNs** | `index.html:55-63` loads `JetBrains Mono`, `Manrope`, and `Plus Jakarta Sans` from `fonts.googleapis.com` / `fonts.gstatic.com` (properly non-render-blocking via `media="print" onload="this.media='all'"`). | Consider self-hosting WOFF2 fonts in `public/fonts/` for tighter GDPR privacy posture and consistent cold-load font metrics. |

### Low

| ID | Issue | Evidence | Recommended Fix |
| :--- | :--- | :--- | :--- |
| **T-11** | **Hardcoded GTM ID vs empty `VITE_GTM_CONTAINER_ID` in `.env`** | `index.html:32,160` hardcodes `GTM-KMJQP2JT` (working as expected); `.env` has `VITE_GTM_CONTAINER_ID=""`. *(Observed only; **not changed**.)* | Document clearly that GTM is configured in `index.html`, so unused empty `VITE_GTM_CONTAINER_ID` doesn't confuse future audits. |
| **T-12** | **Local `dev` server & bundle weight** | `dist/assets/` totals `578,328 B` raw / `179,484 B` gzip JS (`vendor-react`: `78.6 KB` gz, `index`: `47.7 KB` gz, `vendor-gsap`: `47.5 KB` gz, `vendor-icons`: `5.3 KB` gz) and `61,320 B` raw / `11,187 B` gzip CSS. `BrandLogo.tsx` uses proper `width`/`height` and `alt` attributes (`0` missing alt text). | Already healthy; keep `vendor-gsap` lazy-loaded below the fold and verify production CrUX/PSI metrics after custom-domain launch. |
| **T-13** | **`src/lib/logic.test.ts` uses `/projects/` in test fixture** | Only `/projects/` occurrence in `src/` is `src/lib/logic.test.ts:260` (testing trailing-slash normalization). Zero broken internal links exist in components/pages. | No action needed (informational only). |

---

## 3. On-Page SEO Findings

### Route-by-Route Rendered Audit (`seo_cwv_check.mjs` — mobile `390x844`, unthrottled local `dist/`)

> **Note:** FCP/LCP/CLS below were captured against local `127.0.0.1` `dist/` without network throttling. They are **not** production field/CrUX or PageSpeed Insights scores. Run PageSpeed Insights / Lighthouse against the live URL once deployed.

| Route | Title (Chars) | Desc (Chars) | H1 Count | Robots | Rendered JSON-LD Types | Words | `<main>` Int. Links | Overflow X | Local FCP / LCP / CLS |
| :--- | :---: | :---: | :---: | :---: | :--- | :---: | :---: | :---: | :---: |
| `/` | 58 ✅ | **179** ⚠️ | 1 | `index, follow` | `ProfessionalService`, `Person`, `WebSite` | 1,780 | 14 | No | `340ms` / `340ms` (`P`) / `0` |
| `/services` | **71** ⚠️ | 159 ✅ | 1 | `index, follow` | `BreadcrumbList`, `ItemList` | 741 | 5 | No | `124ms` / `124ms` (`H1`) / `0` |
| `/about` | **69** ⚠️ | **167** ⚠️ | 1 | `index, follow` | `BreadcrumbList` | 658 | **1** ⚠️ | No | `92ms` / `92ms` (`P`) / `0` |
| `/projects` | **68** ⚠️ | 150 ✅ | 1 | `index, follow` | `BreadcrumbList` | 568 | **0** ⚠️ | No | `112ms` / `112ms` (`H1`) / `0` |
| `/contact` | 57 ✅ | **181** ⚠️ | 1 | `index, follow` | `BreadcrumbList` | 402 | 2 | No | `108ms` / `108ms` (`P`) / `0` |
| `/faq` | **62** ⚠️ | **164** ⚠️ | 1 | `index, follow` | `BreadcrumbList`, `FAQPage` | 345 | **1** ⚠️ | No | `80ms` / `80ms` (`H1`) / `0` |
| `/privacy-policy` | 28 ✅ | 135 ✅ | 1 | `index, follow` | `[]` | 671 | 1 | No | `100ms` / `100ms` (`P`) / `0` |
| `/terms-and-conditions` | 32 ✅ | 118 ✅ | 1 | `index, follow` | `[]` | 316 | 1 | No | `80ms` / `80ms` (`P`) / `0` |
| `/thank-you` | Redirects to `/contact` ✅ | — | — | `noindex, nofollow` in raw HTML | — | — | — | — | — |

### Specific On-Page Issues
- **Title truncation risk (`Medium`):** 4 titles exceed ~60 chars (`/services` 71, `/about` 69, `/projects` 68, `/faq` 62). Trim to **52–60 chars** keeping primary keywords upfront (e.g., `/services` → `"Google Ads Management & PPC Services | GrowthPilot"` [50 chars]).
- **Meta description truncation risk (`Medium`):** 4 descriptions exceed 160 chars (`/` 179, `/about` 167, `/contact` 181, `/faq` 164). Tighten to **145–158 chars** with clear CTA.
- **Internal linking gaps (`High`):**
  - `/projects` has **0 internal links inside `<main>`** (dead end for crawl flow and users). Add contextual links from project cards/empty state/bottom CTA to `/services#google-ads`, `/services#analytics-tracking`, and `/contact`.
  - `/about` and `/faq` each have only **1 internal link inside `<main>`**. Link relevant FAQ answers to `/services`, `/projects`, and `/contact`.
- **Footer heading level (`Low`):** `Footer.tsx` uses `<h3>` for `Navigation`, `Capabilities`, and `Resources & Legal` on every page; changing footer column labels to `<p>`/`<div>` with `aria-labelledby` or `<h2>` keeps H1→H2→H3 hierarchy cleaner.
- **Conversion tracking audit (read-only; untouched):**
  - GTM loader (`GTM-KMJQP2JT`) sits in `index.html:24-36` + `<noscript>` iframe at `159-162`.
  - `src/lib/analytics.ts` safely deduplicates `generate_lead` by `inquiry_id` (`GP-*`) and pushes `phone_click`, `whatsapp_click`, `email_click` events from `HeroSection`, `ContactForm`, `Contact`, `FinalCTASection`, `Footer`, and `WhatsAppFloatingButton`. No PII is sent to GA4/GTM.

### Image & Alt-Text Check
- **Active rendered `<img>` tags:** `2` (both in `src/components/ui/BrandLogo.tsx`, pointing to `growthpilot-emblem_d5dbc453.svg`, `1,697 B`, with explicit `width`/`height` and valid `alt="GrowthPilot Emblem"` / `alt="" aria-hidden="true"`).
- **Missing alt text:** `0`.
- **External links found in `src/`:** LinkedIn (`https://www.linkedin.com/in/abhijit-roy-7b27a242b/`), Instagram (`https://www.instagram.com/the.growthpilot.agency/`), WhatsApp (`https://wa.me/...`), Schema.org, EmailJS REST endpoint (`https://api.emailjs.com/api/v1.0/email/send`). None broken in source; live HTTP status checks belong in automated CI crawler runs.

---

## 4. Keyword Opportunities (Intent-Driven, No Stuffing)

| Priority Cluster | Target Primary Keyword | Search Intent | Current Mapping | Gap / Recommended URL |
| :--- | :--- | :--- | :--- | :--- |
| **Core Specialist** | `freelance Google Ads specialist` | Commercial / Hiring | `/` (strong H1 + copy) | Strengthen title/description + FAQ link to `/about` |
| **Core Service** | `Google Ads management services` | Commercial | `/services` | Trim `<title>` to lead with keyword; add prerendered `Service` schema |
| **Optimization** | `PPC campaign optimization` | Commercial | `/services#google-ads` | Add dedicated subsection / guide or case blueprint |
| **Lead Gen** | `Google Ads lead generation for service businesses` | Commercial | `/` + `/services` | Add clear outcome comparison & tracking proof points |
| **Tracking** | `Google Ads conversion tracking GA4 GTM` | Commercial / Technical | `/services#analytics-tracking` | High-value standalone guide/service page opportunity (`/google-ads-conversion-tracking`) |
| **HVAC** | `Google Ads for HVAC companies` | Vertical Commercial | Homepage mention only | Dedicated, genuinely unique vertical page (`/industries/hvac`) |
| **Solar** | `Google Ads for solar companies` | Vertical Commercial | Homepage mention only | Dedicated, genuinely unique vertical page (`/industries/solar`) |
| **Dental** | `Google Ads for dental clinics` | Vertical Commercial | Homepage mention only *(note: `/dental-implant-marketing` is 301-redirected to `/services`)* | Plan carefully before creating any new dental route; avoid reviving duplicate URL |

---

## 5. International SEO Strategy

1. **Single Global English Site (No Duplicate Country Pages):** GrowthPilot serves US, UK, Australia, Canada, Ireland, New Zealand, and India in English. **Do not** auto-generate duplicate `/us/`, `/uk/`, `/au/`, `/ca/` doorway pages.
2. **`hreflang` Decision:** Not currently needed because there is only **one** language/region version. Use `og:locale` (`en_US`) or add `og:locale:alternate` (`en_GB`, `en_AU`, `en_CA`, `en_IN`) only if desired — skip `hreflang` until genuinely localized content/pricing/legal versions exist.
3. **Structured Data Consistency:** Include all 7 served markets (including **India**) in `areaServed` across `index.html`, `src/lib/seo.ts`, and `src/pages/Services.tsx`.
4. **Regional Search Intent Signals:** Reference region-appropriate trade terminology naturally within real service/guide pages (e.g., *furnace/AC repair* vs *heat pumps*, *dental implants/cosmetic consultations*, *roofing quotes*, timezone call availability already on `/contact`) without stuffing city names.
5. **Custom Domain Priority:** International B2B trust and CTR suffer on `*.workers.dev`. Moving to a clean custom TLD is the highest-leverage international SEO win.

---

## 6. Content Recommendations

*(All content must be human-authored/reviewed — never auto-publish AI-generated pages, fake testimonials, or invented case studies.)*

1. **3 Deep Industry Architecture Pages** (one per priority trade — HVAC, Solar, Dental — each built with genuine keyword-theme structures, negative-keyword categories, landing-page wireframe, and GA4/call conversion map).
2. **1 Flagship Technical Authority Guide:** *"GA4 + Google Tag Manager Conversion Tracking Blueprint for Service Businesses"* (captures high-intent advertisers frustrated by Smart Bidding optimizing for junk clicks).
3. **1 Transparent Audit Checklist / Resource:** *"Google Ads Search-Term Waste Audit Checklist"* (downloadable or readable page driving qualified `/contact` review requests).
4. **Expand `/faq` Visible Content:** Group key pricing, ownership, tracking, and international timezone Q&As clearly with internal links into `/services`, `/projects`, and `/contact`.

---

## 7. Automation Architecture

Keep Node runtime `package.json` lean by running Python/Playwright/GSC tooling strictly inside **GitHub Actions** and local CLI scripts:

```mermaid
flowchart LR
    GHA["GitHub Actions (PR + Weekly Cron)"] --> Build["Build Check: vite build + Route HTML/Sitemap Validator"]
    GHA --> Crawler["Python SEO Crawler (Addy0-com inspired / Playwright): Raw vs Rendered Diff, Broken Links, Canonicals, JSON-LD"]
    GHA --> LH["Lighthouse CI (Mobile): FCP, LCP, CLS, TBT, Asset Sizes"]
    GHA --> GSC["GSC API Pull (Read-Only Service Account Secret): Queries, Clicks, Impressions, CTR, Avg Position"]
    Build --> Report["Markdown/JSON Weekly SEO Report Artifact (Issue / PR Comment / Summary)"]
    Crawler --> Report
    LH --> Report
    GSC --> Report
```

### Key Components
1. **Build-Time Validator (Zero Extra Deps — Node script in `scripts/`):**
   - Generates `dist/sitemap.xml` from `CANONICAL_ROUTE_META` (valid trimmed URLs + `<lastmod>`).
   - Verifies every indexable route has unique `<title>` (`<= 60` chars), `<meta name="description">` (`<= 158` chars), valid canonical matching sitemap, zero broken internal `<Link to="...">` targets, and zero unreferenced >200 KB assets in `public/`.
2. **GitHub Actions Workflow (`.github/workflows/seo-audit.yml`):**
   - **On PR:** Build + Node SEO validator + link check + Lighthouse CI mobile budget check.
   - **Weekly Cron (`0 6 * * 1` UTC Mondays):** Full live crawl of `sitemap.xml` URLs (using `Addy0-com/free-open-technical-SEO-crawler` or lightweight Playwright script) comparing raw vs JS-rendered HTML, checking HTTP status codes (`301` on `/dental-implant-marketing`, `200` on active routes), external link health, JSON-LD validity, and Core Web Vitals.
3. **Google Search Console Monitoring (Read-Only):**
   - Store a read-only GSC service-account JSON in GitHub Actions Secrets (**never** in repo or `.env`).
   - Weekly pull comparing last 28 days vs prior 28 days: top non-branded queries, high-impression / low-CTR pages (title/meta test candidates), positions `8–20` ("striking distance" keywords), and new indexing exclusions.
4. **Standardized Issue Report Format:**
   Every automated finding emits:
   - `Severity` (`Critical` / `High` / `Medium` / `Low`)
   - `Issue`
   - `Affected URL`
   - `Evidence` (exact status code, rendered snippet, byte count, or GSC delta)
   - `Recommended Fix`

---

## 8. Prioritized Implementation Roadmap

| Phase | Priority | Tasks | Effort | Expected Impact | Verification |
| :--- | :---: | :--- | :---: | :--- | :--- |
| **Phase 1 — Quick Wins** | **High / Medium** | Fix `areaServed` (add India); trim 4 long titles & 4 long meta descriptions; clean `public/sitemap.xml` trailing space + add build-time generation with `<lastmod>`; replace `1.17 MB` square `og:image` with `1200x630` `< 150 KB` asset + `og:image:width`/`height`; remove 4 unused PNGs (`605 KB`). | Low (`2–3 hrs`) | Cleaner SERP snippets, faster social previews, accurate schema & sitemap | Build passes, HTML/sitemap validator passes, `dist/` asset audit |
| **Phase 2 — Crawlability & Internal Linking** | **Critical / High** | Add build-time prerendering (or route-specific JSON-LD + body HTML injection) so `dist/<route>/index.html` ships visible H1/copy and accurate route schema; add contextual internal links on `/projects`, `/about`, and `/faq`; tighten footer heading semantics. | Medium (`1–2 days`) | Major crawlability & AI-search visibility boost; stronger PageRank flow | Raw `curl` check shows H1 & route schema; `0` hydration mismatches |
| **Phase 3 — Automation CI** | **High** | Add Node build-time SEO validator + `.github/workflows/seo-audit.yml` (PR gate + weekly live crawl + Lighthouse mobile + read-only GSC query report). | Medium (`1 day`) | Continuous regression protection & data-backed weekly optimization loop | First green PR run & weekly artifact generated with structured findings |
| **Phase 4 — Custom Domain & Vertical Growth** | **Critical (Strategic)** | Migrate from `workers.dev` (`agancy` typo) to owned custom domain with 301 redirects & GSC Change of Address; publish 3 human-reviewed vertical pages (HVAC, Solar, Dental) + 1 GA4/GTM tracking blueprint guide. | High (`1–2 weeks` + content) | Long-term domain authority, international B2B trust, high-intent non-brand rankings | Live HTTP `301` checks, GSC indexing verified, CrUX/PSI baseline tracked |

---

## Appendix: Exact Audit Evidence Sources
- Inspected files: `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/google09dc978f96a802ed.html`, `src/lib/routeMeta.ts`, `src/lib/seo.ts`, `src/data/siteConfig.ts`, `src/lib/analytics.ts`, `src/pages/Services.tsx`, `src/pages/FAQ.tsx`, `vite.config.ts`, `wrangler.jsonc`, `package.json`.
- Audit scripts executed (read-only): `seo_audit_inventory.mjs`, `seo_audit_extra.mjs`, `seo_cwv_check.mjs`.
- Not modified: All source code, GTM/GA4 tracking, contact form/EmailJS logic, secrets, DNS, and deployment settings.
