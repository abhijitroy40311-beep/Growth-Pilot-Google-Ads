import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');
const DEFAULT_OUT_DIR = path.join(ROOT_DIR, 'seo-artifacts');

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

function readJsonIfExists(fp) {
  if (!fp || !fs.existsSync(fp)) return null;
  try {
    return JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch {
    return null;
  }
}

function loadLighthouseSummaries(lhDir) {
  if (!lhDir || !fs.existsSync(lhDir)) return [];
  const files = fs.readdirSync(lhDir).filter((f) => f.endsWith('.json') && f.startsWith('lhr-'));
  const summaries = [];
  for (const f of files) {
    const data = readJsonIfExists(path.join(lhDir, f));
    if (!data?.categories) continue;
    summaries.push({
      url: data.finalUrl || data.requestedUrl,
      fetchTime: data.fetchTime,
      formFactor: data.configSettings?.formFactor || 'mobile',
      note: 'Lab metric (simulated mobile throttling) — not real-user CrUX field data.',
      scores: {
        performance: Math.round((data.categories.performance?.score || 0) * 100),
        accessibility: Math.round((data.categories.accessibility?.score || 0) * 100),
        bestPractices: Math.round((data.categories['best-practices']?.score || 0) * 100),
        seo: Math.round((data.categories.seo?.score || 0) * 100),
      },
      metrics: {
        lcpMs: Math.round(data.audits?.['largest-contentful-paint']?.numericValue || 0),
        cls: Number((data.audits?.['cumulative-layout-shift']?.numericValue || 0).toFixed(4)),
        tbtMs: Math.round(data.audits?.['total-blocking-time']?.numericValue || 0),
        inpMs: data.audits?.['interaction-to-next-paint']?.numericValue
          ? Math.round(data.audits['interaction-to-next-paint'].numericValue)
          : null,
      },
    });
  }
  return summaries;
}

function main() {
  const outDir = getArg('--out-dir', DEFAULT_OUT_DIR);
  const previousPath = getArg('--previous', path.join(outDir, 'previous-seo-report.json'));
  fs.mkdirSync(outDir, { recursive: true });

  const today = new Date().toISOString().slice(0, 10);
  const distVal = readJsonIfExists(path.join(outDir, 'dist-validation.json'));
  const crawl = readJsonIfExists(path.join(outDir, 'crawl-report.json'));
  const gsc = readJsonIfExists(path.join(outDir, 'gsc-report.json'));
  const lh = loadLighthouseSummaries(path.join(outDir, 'lighthouse'));
  const previous = readJsonIfExists(previousPath);

  const prevIssuesMap = new Map();
  if (Array.isArray(previous?.issues)) {
    for (const pi of previous.issues) {
      prevIssuesMap.set(pi.id, pi);
    }
  }

  const rawIssues = [
    ...(Array.isArray(distVal?.issues) ? distVal.issues : []),
    ...(Array.isArray(crawl?.issues) ? crawl.issues : []),
  ];

  // Deduplicate by deterministic issue fingerprint (code:url)
  const seen = new Set();
  const issues = [];
  for (const item of rawIssues) {
    const id = item.id || `${item.code}:${item.url}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const prev = prevIssuesMap.get(id);
    issues.push({
      id,
      severity: item.severity,
      url: item.url,
      code: item.code,
      description: item.description,
      evidence: item.evidence,
      recommendation: item.recommendation,
      firstDetected: prev?.firstDetected || today,
      status: prev ? 'recurring' : 'new',
      source: item.source,
    });
  }

  const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  issues.sort((a, b) => (order[a.severity] ?? 9) - (order[b.severity] ?? 9));

  const reportJson = {
    generatedAt: new Date().toISOString(),
    siteUrl: crawl?.siteUrl || 'https://growthpilot-google-ads.agancy.workers.dev/',
    summary: {
      totalIssues: issues.length,
      critical: issues.filter((i) => i.severity === 'Critical').length,
      high: issues.filter((i) => i.severity === 'High').length,
      medium: issues.filter((i) => i.severity === 'Medium').length,
      low: issues.filter((i) => i.severity === 'Low').length,
      newIssues: issues.filter((i) => i.status === 'new').length,
      recurringIssues: issues.filter((i) => i.status === 'recurring').length,
      pagesCrawled: crawl?.pagesCrawled || 0,
      gscStatus: gsc?.status || 'not_run',
      lighthouseAudits: lh.length,
    },
    issues,
    crawl: crawl ? { mode: crawl.mode, playwrightUsed: crawl.playwrightUsed, pages: crawl.pages } : null,
    lighthouse: lh,
    searchConsole: gsc || { status: 'not_run', analyses: null },
  };

  fs.writeFileSync(path.join(outDir, 'seo-report.json'), JSON.stringify(reportJson, null, 2));

  const md = [
    '# GrowthPilot — Automated SEO Monitoring Report',
    '',
    `**Generated:** ${reportJson.generatedAt}  `,
    `**Site:** ${reportJson.siteUrl}  `,
    `**Issues:** ${reportJson.summary.totalIssues} total (${reportJson.summary.critical} Critical, ${reportJson.summary.high} High, ${reportJson.summary.medium} Medium, ${reportJson.summary.low} Low) · ${reportJson.summary.newIssues} new / ${reportJson.summary.recurringIssues} recurring`,
    '',
    '---',
    '',
    '## 1. Technical SEO Issues',
    '',
  ];

  if (issues.length === 0) {
    md.push('No technical SEO issues detected.');
  } else {
    md.push('| Severity | Status | First Detected | URL | Issue | Evidence | Recommended Fix |');
    md.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
    for (const i of issues) {
      md.push(
        `| ${i.severity} | ${i.status} | ${i.firstDetected} | ${i.url} | ${i.description} | \`${String(i.evidence).replace(/\|/g, '\\|')}\` | ${i.recommendation} |`
      );
    }
  }

  md.push('', '---', '', '## 2. Mobile Lighthouse Lab Diagnostics', '');
  md.push('> **Note:** These are simulated lab metrics, not real-user CrUX field data.', '');
  if (lh.length === 0) {
    md.push('Lighthouse was not executed in this run.');
  } else {
    md.push('| URL | Perf | A11y | Best | SEO | LCP (ms) | CLS | TBT (ms) | INP (ms) |');
    md.push('| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |');
    for (const row of lh) {
      md.push(
        `| ${row.url} | ${row.scores.performance} | ${row.scores.accessibility} | ${row.scores.bestPractices} | ${row.scores.seo} | ${row.metrics.lcpMs} | ${row.metrics.cls} | ${row.metrics.tbtMs} | ${row.metrics.inpMs ?? 'N/A'} |`
      );
    }
  }

  md.push('', '---', '', '## 3. Google Search Console Performance (Last 28d vs Prior 28d)', '');
  if (!gsc || gsc.status !== 'ok') {
    md.push(`Search Console status: **${gsc?.status || 'not_run'}**. ${gsc?.warning || ''}`.trim());
  } else {
    const a = gsc.analyses;
    md.push(`Period: \`${gsc.windows.current.startDate}\` → \`${gsc.windows.current.endDate}\` vs \`${gsc.windows.previous.startDate}\` → \`${gsc.windows.previous.endDate}\``, '');
    md.push(`- **High-impression / low-CTR queries:** ${a.highImpressionLowCtr.length}`);
    md.push(`- **Positions 8–20 opportunities:** ${a.positions8to20.length}`);
    md.push(`- **Pages losing clicks/impressions:** ${a.losingPages.length}`);
    md.push(`- **New non-branded opportunities:** ${a.newNonBranded.length}`);
    md.push(`- **Countries reported:** ${a.countries.length}`);
    md.push('', `*${gsc.note}*`);
  }

  md.push('');
  fs.writeFileSync(path.join(outDir, 'SEO_REPORT.md'), md.join('\n'), 'utf8');
  console.log(`REPORT_OK: wrote ${path.join(outDir, 'SEO_REPORT.md')} and seo-report.json (${issues.length} issues).`);
}

main();
