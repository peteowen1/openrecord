import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

/* 1. Syntax-check every JS file */
for (const dir of ['src/js', 'scripts']) {
  const full = path.join(ROOT, dir);
  for (const f of fs.readdirSync(full).filter((n) => n.endsWith('.js') || n.endsWith('.mjs'))) {
    execFileSync(process.execPath, ['--check', path.join(full, f)], { stdio: 'inherit' });
  }
}

/* 2. Build production (INCLUDE_DRAFTS=0) and verify strict draft exclusion */
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs')], {
  env: { ...process.env, INCLUDE_DRAFTS: '0' },
  stdio: 'inherit',
});

const expectedPages = [
  'index.html',
  'dispatches/index.html',
  'dispatches/australia-private-health-insurance-gaps-apra-2026/index.html',
  'dispatches/australia-farmed-animals-moral-weight-qlar-2026/index.html',
  'dispatches/nsw-planning-panels-lec-appeals-2026/index.html',
  'dispatches/australian-do-good-playbook-qlar-2026/index.html',
  'dispatches/australia-corporate-carbon-tax-global-footprint-2025/index.html',
  'dispatches/australia-road-trauma-vision-zero-2026/index.html',
  'dispatches/australia-in-global-perspective-world-bank/index.html',
  'dispatches/australia-family-violence-disadvantage-2026/index.html',
  'dispatches/dss-welfare-rent-assistance-pokies-sep2026/index.html',
  'dispatches/australia-wellbeing-inequality-atlas-seifa/index.html',
  'dispatches/asic-construction-insolvencies-housing/index.html',
  'dispatches/australia-schools-pollution-segregation-2026/index.html',
  'dispatches/pbs-drug-spending-qlar-fy26/index.html',
  'dispatches/council-squeeze-two-speed-australia/index.html',
  'dispatches/federal-mp-expenses-ipea-fy26/index.html',
  'dispatches/victoria-pokies-losses-venues/index.html',
  'dispatches/ndis-plan-budgets-thin-markets/index.html',
  'dispatches/dfat-aid-projects-iati-audit/index.html',
  'dispatches/accountability-triangle-donors-contracts-tax/index.html',
  'dispatches/medicare-bulk-billing-one-year/index.html',
  'dispatches/nsw-schools-industrial-pollution/index.html',
  'dispatches/australia-charity-tax-subsidy/index.html',
  'dispatches/australia-charity-giving-acnc/index.html',
  'dispatches/australia-aid-vs-health-qlar/index.html',
  'dispatches/industrial-pollution-deaths/index.html',
  'dispatches/nsw-rent-surge-bond-claims/index.html',
  'dispatches/hospitals-pollution-corridors/index.html',
  'dispatches/nsw-housing-hospital-crunch/index.html',
  'foi/index.html',
  'housing/index.html',
  'spend/index.html',
  'health/index.html',
  'cost/index.html',
  'environment/index.html',
  'impact/index.html',
  'crosslinks/index.html',
  'local/index.html',
  'about/index.html',
  'sitemap.xml',
  'robots.txt',
  'feed.xml',
  'llms.txt',
  'feeds.json',
  '_headers',
];

for (const rel of expectedPages) {
  const p = path.join(DIST, rel);
  assert.ok(fs.existsSync(p), `Missing production output: ${rel}`);
}
assert.ok(!fs.existsSync(path.join(DIST, 'drafts')), 'Production build MUST NOT include dist/drafts/');

/* 3. Verify every local asset/script/style reference resolves inside dist/ and no stray \$ escapes leaked */
for (const rel of expectedPages.filter((x) => x.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
  assert.ok(!html.includes('/drafts/'), `Production page ${rel} must not link to /drafts/`);
  assert.ok(!html.includes('\\$'), `Production page ${rel} contains a stray escaped dollar sign (\\$)`);
  const refs = [...html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    const clean = ref.replace(/^\//, '');
    const target = clean.endsWith('/') || clean === '' ? path.join(DIST, clean, 'index.html') : path.join(DIST, clean);
    assert.ok(fs.existsSync(target), `Broken internal link ${ref} in ${rel}`);
  }
}

/* 3b. Scan EVERY built dispatch page for stray escaped dollar signs (\$) or escaped raw HTML tags */
const dispRoot = path.join(DIST, 'dispatches');
for (const entry of fs.readdirSync(dispRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const fp = path.join(dispRoot, entry.name, 'index.html');
  if (!fs.existsSync(fp)) continue;
  const dHtml = fs.readFileSync(fp, 'utf8');
  assert.ok(!dHtml.includes('\\$'), `Dispatch ${entry.name} contains a stray escaped dollar sign (\\$)`);
  assert.ok(!/&lt;(?:div|a\s+href|strong|span)\b/i.test(dHtml), `Dispatch ${entry.name} contains escaped raw HTML tag in rendered body`);
}

/* 4. Build with drafts (INCLUDE_DRAFTS=1) and verify noindex + drafts hub */
execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs'), '--drafts'], {
  stdio: 'inherit',
});
assert.ok(fs.existsSync(path.join(DIST, 'drafts/index.html')), 'Draft build missing drafts/index.html');
const draftsHtml = fs.readFileSync(path.join(DIST, 'drafts/index.html'), 'utf8');
assert.ok(draftsHtml.includes('noindex, nofollow'), 'Drafts hub must carry noindex, nofollow');

const feedsJson = JSON.parse(fs.readFileSync(path.join(DIST, 'feeds.json'), 'utf8'));
assert.ok(Array.isArray(feedsJson.data_feeds) && feedsJson.data_feeds.length >= 40, 'feeds.json should list >= 40 public feeds');
const llmsTxt = fs.readFileSync(path.join(DIST, 'llms.txt'), 'utf8');
assert.ok(llmsTxt.includes('# Public Figures') && llmsTxt.includes('/feeds.json'), 'llms.txt missing expected header or feeds.json link');

console.log('OK: JS syntax, production build (0 drafts), all internal asset/page links, and dev drafts build verified.');
