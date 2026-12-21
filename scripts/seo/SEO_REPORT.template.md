# GrowthPilot — Automated SEO Monitoring Report (Template)

**Generated:** `{{generatedAt}}`  
**Site:** `{{siteUrl}}`  
**Issues:** `{{totalIssues}}` total (`{{critical}}` Critical, `{{high}}` High, `{{medium}}` Medium, `{{low}}` Low) · `{{newIssues}}` new / `{{recurringIssues}}` recurring

---

## 1. Technical SEO Issues

| Severity | Status | First Detected | URL | Issue | Evidence | Recommended Fix |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `Critical \| High \| Medium \| Low` | `new \| recurring` | `YYYY-MM-DD` | `https://...` | Concise issue description | Actual status/count/snippet | Actionable fix |

---

## 2. Mobile Lighthouse Lab Diagnostics

> **Note:** Lab metrics simulate mobile throttling and are **not** real-user CrUX field data.

| URL | Perf | A11y | Best | SEO | LCP (ms) | CLS | TBT (ms) | INP (ms) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `https://...` | `0–100` | `0–100` | `0–100` | `0–100` | `ms` | `score` | `ms` | `ms \| N/A` |

---

## 3. Google Search Console Performance (Last 28d vs Prior 28d)

- **High-impression / low-CTR keywords:** `{{highImpressionLowCtrCount}}`
- **Positions 8–20 opportunities:** `{{positions8to20Count}}`
- **Pages losing clicks or impressions:** `{{losingPagesCount}}`
- **New non-branded keyword opportunities:** `{{newNonBrandedCount}}`
- **Country-level organic traffic rows:** `{{countriesCount}}`

*Finalized GSC rows only; anonymized/omitted queries are excluded from conclusions.*
