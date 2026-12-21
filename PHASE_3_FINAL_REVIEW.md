# GrowthPilot — Phase 3 Final Security & Reliability Review

**Date:** 2026-12-21  
**Reviewed Files:**
- `.github/workflows/seo-audit.yml`
- `scripts/seo/validate-dist.mjs`
- `scripts/seo/crawl-site.mjs`
- `scripts/seo/fetch-gsc.mjs`
- `scripts/seo/generate-report.mjs`
- `scripts/seo/lighthouserc.json`
- `scripts/seo/seo-report.schema.json`

**Zero application files, `package.json`, `package-lock.json`, GA4, GTM, EmailJS, or conversion tracking were modified. Scheduled monitoring remains disabled.**

---

## 1. Findings Summary

| ID | Severity | Area | Finding | Evidence | Recommended Follow-Up |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **P3-R1** | **High** | Historical Issue Tracking | `firstDetected` and `recurring` status **do not persist across GitHub Actions runs** yet. `generate-report.mjs` correctly merges `--previous`, but `.github/workflows/seo-audit.yml` never downloads the prior run's artifact. | `workflow_has_previous_artifact_download: false` | Add a read-only step (`actions: read`) fetching the latest `seo-weekly-report-*` artifact via `gh run list` / `gh run download` into `seo-artifacts/previous-seo-report.json` before `generate-report.mjs` (no auto-commits). |
| **P3-R2** | **Medium** | Search Console Completeness | `fetch-gsc.mjs` queries with a single `rowLimit: 250` and **no `startRow` pagination loop**. Once a 28-day window exceeds 250 queries/pages, data will be silently truncated without flagging `truncated: true`. | `gsc_has_startRow_pagination: false`, `rowLimit: 250` | Add a `startRow` loop (incrementing by `rowLimit` up to e.g. `25,000` rows or raising `rowLimit` to `25000`) and emit `truncated` metadata in `gsc-report.json`. |
| **P3-R3** | **Low** | Supply-Chain Hardening | GitHub Actions steps pin major tags (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/upload-artifact@v4`, `google-github-actions/auth@v2`) instead of immutable commit SHAs. | `.github/workflows/seo-audit.yml` | Pin third-party actions to full commit SHAs before enabling production monitoring. |
| **P3-R4** | **Info** | Historical Artifact Retention | Workflow artifacts expire after `30` days (`retention-days: 30`), which is adequate for weekly cadence unless a run fails for >4 consecutive weeks. | `.github/workflows/seo-audit.yml:116` | Consider `retention-days: 90` on the weekly report artifact for uninterrupted `firstDetected` history. |

---

## 2. Security Assessment

- **Least privilege verified:** Top-level `permissions: {}`. `pr-validation` receives only `contents: read` and references **zero secrets**. `weekly-monitoring` receives `contents: read` + `id-token: write` (strictly for Google Cloud OIDC).
- **No auto-commits / no PR secret exposure:** Neither job commits files, opens duplicate GitHub issues, or deploys the website.
- **Credential redaction:** `fetch-gsc.mjs` never logs `GSC_ACCESS_TOKEN`, `GSC_SERVICE_ACCOUNT_JSON`, or private keys. Missing credentials exit `0` with `status: "skipped_no_credentials"`.
- **Report privacy:** `SEO_REPORT.md` and `seo-report.json` contain only URLs, aggregate Search Console counts, and technical audit findings — zero visitor PII or customer submissions.

---

## 3. Historical Tracking Assessment

- **Script logic (`generate-report.mjs`):** **PASS** — Verified directly with synthetic `--previous` input (`verify_phase3_review.mjs`):
  - Existing fingerprint `TEST_RECURRING:https://example.com/a` classified as `"recurring"` preserving `firstDetected: "2026-12-01"`.
  - New fingerprint `TEST_NEW:https://example.com/b` classified as `"new"` with `firstDetected: "2026-12-21"`.
- **Cross-run persistence in GitHub Actions:** **NOT YET WIRED (`P3-R1`)** — Because `.github/workflows/seo-audit.yml` does not download the previous `seo-weekly-report-*` artifact, every scheduled CI execution currently starts with no `previous-seo-report.json` and classifies all issues as `new`.
- **Recommended persistent storage (no auto-commits):**
  1. Grant `actions: read` to `weekly-monitoring` only.
  2. Before `generate-report.mjs`, download `seo-report.json` from the most recent successful `weekly-monitoring` artifact (using `GITHUB_TOKEN` + `gh run list`/`gh run download`, continuing gracefully on the first run) to `seo-artifacts/previous-seo-report.json`.
  3. Set `retention-days: 90` on the uploaded weekly artifact.

---

## 4. GSC Authentication Assessment

- **GitHub OIDC token acquisition:** `.github/workflows/seo-audit.yml` sets `id-token: write` exclusively on `weekly-monitoring` and runs `google-github-actions/auth@v2` only when `vars.GCP_WORKLOAD_IDENTITY_PROVIDER` and `vars.GCP_SERVICE_ACCOUNT_EMAIL` are configured.
- **Google WIF exchange & token type:** `token_format: access_token` + `access_token_scopes: https://www.googleapis.com/auth/webmasters.readonly` ensures `GSC_ACCESS_TOKEN` receives a short-lived **Google OAuth2 access token**, **never** a raw GitHub OIDC JWT.
- **Read-only scope & authorization:** Both OIDC and service-account JWT fallback request `https://www.googleapis.com/auth/webmasters.readonly`. Actual property-level enforcement requires granting the service account **Restricted** (read-only) access in Google Search Console and granting `roles/iam.workloadIdentityUser` on the GCP service account.
- **Live exchange test:** **Not tested locally** (no GCP/GSC credentials present in this sandbox).

---

## 5. Manual & Scheduled Execution Assessment

- **PR validation (`pr-validation`):** Runs strictly on `pull_request` to `main`, needs zero secrets, performs no deployment. **PASS.**
- **Scheduled monitoring (`weekly-monitoring`):** `cron: '0 6 * * 1'` is gated by `vars.ENABLE_SEO_MONITORING == 'true'`, so **scheduled runs remain disabled by default**. **PASS.**
- **Manual testing (`workflow_dispatch`):** Allowed deliberately from the GitHub Actions UI without enabling the cron schedule. **PASS.**
- **No deployment steps:** Zero `wrangler deploy` or hosting mutation commands exist anywhere in `.github/workflows/seo-audit.yml`. **PASS.**

---

## 6. Final Local Validation Results

All checks re-ran cleanly on the unmodified codebase with exit code `0`:
- `verify_phase3_review.mjs`: confirmed `RECURRING_CLASSIFICATION_LOGIC_OK`, `workflow_has_previous_artifact_download: false`, `gsc_has_startRow_pagination: false` (`rowLimit: 250`).
- `scripts/seo/validate-dist.mjs`: `DIST_VALIDATION_PASSED: 8 routes checked, 0 total issues (0 critical/high).`
- `scripts/seo/crawl-site.mjs --local-dist dist --skip-render`: `CRAWL_OK: 8 pages crawled (local-dist, playwright=false), 0 issues.`
- `scripts/seo/fetch-gsc.mjs` (no credentials): Clean warning (`skipped_no_credentials`), exit `0`, zero leaked errors.
- `scripts/seo/generate-report.mjs`: `REPORT_OK` — produced valid `SEO_REPORT.md` and `seo-report.json` matching `seo-report.schema.json`.
- `npm run lint` (`tsc --noEmit`): **0 errors**
- `tsc --noEmit -p api/tsconfig.json`: **0 errors**
- `npm test` (`src/lib/logic.test.ts` + `src/lib/acceptance.test.ts`): **40 / 40 passed** (`0` failed, `0` skipped).

---

## 7. Remaining Blockers & GitHub Integration Readiness

- **Readiness Verdict:** **READY FOR PR VALIDATION / CONDITIONALLY READY FOR WEEKLY MONITORING**
  - **PR Validation:** Ready immediately upon push to GitHub (zero secrets, zero external setup).
  - **Weekly Live Monitoring:** Keep `ENABLE_SEO_MONITORING` unset until you:
    1. Wire previous-artifact download (`P3-R1`) so `firstDetected`/`recurring` persist across runs.
    2. Add `startRow` pagination (`P3-R2`) if query volume approaches 250 rows per 28-day window.
    3. Pin GitHub Actions to commit SHAs (`P3-R3`) and optionally extend artifact retention to `90` days (`P3-R4`).
    4. Configure GCP Workload Identity Federation + Restricted Search Console access (or `GSC_SERVICE_ACCOUNT_JSON` secret) and run one manual `workflow_dispatch` test before setting `ENABLE_SEO_MONITORING=true`.
