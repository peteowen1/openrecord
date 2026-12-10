import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const DRAFTS_DIR = path.join(ROOT, 'content', 'drafts');
const SITE_URL = 'https://openrecord.au';

const INCLUDE_DRAFTS =
  process.argv.includes('--drafts') ||
  process.env.INCLUDE_DRAFTS === '1' ||
  process.env.INCLUDE_DRAFTS === 'true';

const NAV = [
  { key: 'foi', label: 'FOI', href: '/foi/' },
  { key: 'housing', label: 'Housing', href: '/housing/' },
  { key: 'spend', label: 'Spending', href: '/spend/' },
  { key: 'health', label: 'Hospitals', href: '/health/' },
  { key: 'cost', label: 'Cost of Living', href: '/cost/' },
  { key: 'environment', label: 'Environment', href: '/environment/' },
  { key: 'impact', label: 'Impact', href: '/impact/' },
  { key: 'about', label: 'About', href: '/about/' },
];

function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function writeOut(relPath, content) {
  const full = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const srcPath = path.join(from, entry.name);
    const dstPath = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, dstPath);
    else fs.copyFileSync(srcPath, dstPath);
  }
}

function renderPage({ title, description, canonicalPath, navKey, body, script = null, noindex = false }) {
  const fullTitle = canonicalPath === '/' ? 'Open Record — Australian public data & records' : `${title} — Open Record`;
  const navLinks = [
    ...NAV,
    ...(INCLUDE_DRAFTS ? [{ key: 'drafts', label: 'Drafts', href: '/drafts/' }] : []),
  ]
    .map(
      (item) =>
        `<a href="${item.href}"${navKey === item.key ? ' aria-current="page"' : ''}>${escHtml(item.label)}</a>`
    )
    .join('\n          ');

  return `<!DOCTYPE html>
<html lang="en-AU" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escHtml(fullTitle)}</title>
  <meta name="description" content="${escHtml(description)}">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="${SITE_URL}${canonicalPath}">`}
  <meta property="og:site_name" content="Open Record">
  <meta property="og:title" content="${escHtml(fullTitle)}">
  <meta property="og:description" content="${escHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE_URL}${canonicalPath}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@openrecordau">
  <link rel="alternate" type="application/rss+xml" title="Open Record" href="/feed.xml">
  <link rel="preload" href="/fonts/source-serif-4-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/libre-franklin-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles/fonts.css">
  <link rel="stylesheet" href="/styles/almanac.css">
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('openrecord-theme');
        if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
      } catch (_) {}
    })();
  </script>
</head>
<body>
  ${
    INCLUDE_DRAFTS
      ? `<div class="draft-ribbon">
    <div class="wrap">
      <span><strong>DEV PREVIEW BUILD</strong> — includes unpublished working notes (excluded from production openrecord.au).</span>
      <a href="/drafts/">Working notes &rarr;</a>
    </div>
  </div>`
      : ''
  }
  <header class="masthead">
    <div class="mast-inner">
      <div class="mast-id">
        <a class="mast-wordmark" href="/">Open Record<span class="mast-dot">.</span></a>
        <span class="mast-deck">Australian public data &amp; records</span>
      </div>
      <nav class="mast-nav" id="mast-nav" aria-label="Primary navigation">
        ${navLinks}
      </nav>
      <div class="mast-controls">
        <button type="button" class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode">Dark</button>
        <button type="button" class="nav-toggle" id="nav-toggle" aria-controls="mast-nav" aria-expanded="false">Menu</button>
      </div>
    </div>
  </header>

  <main>
${body}
  </main>

  <footer class="colophon">
    <div class="wrap">
      <div class="colophon-grid">
        <div>
          <h2>Open Record</h2>
          <p style="margin:0;line-height:1.55">Independent Australian public-data almanac and Freedom of Information archive. Every table, indicator, and chart is rebuilt automatically from primary government releases and open APIs, with source links and downloadable CSVs.</p>
        </div>
        <div>
          <h2>Data Desks</h2>
          <ul>
            <li><a href="/foi/">Freedom of Information &amp; ANAO Audits</a></li>
            <li><a href="/housing/">Housing Approvals &amp; Council Backlogs</a></li>
            <li><a href="/spend/">AusTender Spending &amp; Political Donors</a></li>
            <li><a href="/health/">Public Hospital Waits (AIHW)</a></li>
            <li><a href="/cost/">Cost of Living (CDR, AEMO, Fuel)</a></li>
            <li><a href="/environment/">Industrial Pollution (NPI)</a></li>
            <li><a href="/impact/">Global &amp; Australian Impact Ledger (QLAR)</a></li>
          </ul>
        </div>
        <div>
          <h2>Colophon &amp; Links</h2>
          <ul>
            <li><a href="/about/">Methodology &amp; Data Provenance</a></li>
            <li><a href="https://x.com/openrecordau" target="_blank" rel="noopener">X / @openrecordau</a></li>
            <li><a href="https://www.instagram.com/openrecordau/" target="_blank" rel="noopener">Instagram / @openrecordau</a></li>
            <li><a href="https://inthegame.blog/" target="_blank" rel="noopener">Companion site: In The Game (Sports &amp; Elections)</a></li>
            <li><a href="/feed.xml">RSS Feed</a></li>
          </ul>
        </div>
      </div>
      <div class="colophon-base">
        <span>Published by Pete Owen · Primary source data © Commonwealth of Australia &amp; State agencies (CC BY 4.0 where applicable).</span>
        <span>openrecord.au</span>
      </div>
    </div>
  </footer>

  <script type="module" src="/js/core.js"></script>
  ${script ? `<script type="module" src="/js/${script}"></script>` : ''}
</body>
</html>
`;
}

/* ── PAGE BODIES ── */

const HOME_BODY = `
    <div class="wrap front-main">
      <section class="cover-grid" aria-label="Lead archive and live national index">
        <div class="cover-lead">
          <span class="kicker">Featured Open Archive · Commonwealth FOI &amp; Audits</span>
          <h1 class="cover-h1"><a href="/foi/">Every verified table released under Australian FOI, searchable in one register.</a></h1>
          <p class="cover-dek">Thousands of statistical spreadsheets buried inside agency disclosure-log PDFs — extracted, checked against source text and arithmetic, summarised in plain English, and paired with 43 years of OAIC secrecy statistics and ANAO performance audits.</p>

          <div class="cover-lead-ledger">
            <div>
              <div class="ll-num" id="fp-foi-datasets">5,723</div>
              <div class="ll-lbl">Verified stitched FOI datasets</div>
            </div>
            <div>
              <div class="ll-num" id="fp-foi-agencies">40</div>
              <div class="ll-lbl">Commonwealth agencies indexed</div>
            </div>
            <div>
              <div class="ll-num" id="fp-foi-facts">223,161</div>
              <div class="ll-lbl">Verified statistical facts</div>
            </div>
          </div>

          <div class="cover-actions">
            <a class="btn-ink" href="/foi/">Open the FOI &amp; Audit Desk &rarr;</a>
            <a href="/foi/#datasets">Search 5,723 verified CSVs</a>
            <span style="font-family:var(--font-meta);font-size:0.75rem;color:var(--ink-muted)">Updated <span id="fp-foi-updated">live via R2</span></span>
          </div>
        </div>

        <aside class="almanac-col" aria-label="Live national indicators">
          <h2 class="col-label">Live National Index <span>7 open feeds</span></h2>

          <a class="index-entry" href="/foi/">
            <div class="index-meta"><span>01 · FOI Secrecy</span><span class="index-stat" id="fp-idx-foi">42.3% refused</span></div>
            <span class="index-title">Public-interest FOI refusals hit multi-year high</span>
            <p class="index-dek">OAIC 2024–25 full-year &amp; 2025–26 Q1–Q3 agency scorecard across 228 Commonwealth bodies.</p>
          </a>

          <a class="index-entry" href="/housing/">
            <div class="index-meta"><span>02 · Housing Supply</span><span class="index-stat" id="fp-idx-housing">86.8% of 1.2M pace</span></div>
            <span class="index-title">National dwelling approvals vs 1.2M Accord target</span>
            <p class="index-dek">Official ABS monthly approvals by state plus 128 NSW councils' DA speeds and backlog.</p>
          </a>

          <a class="index-entry" href="/spend/">
            <div class="index-meta"><span>03 · Public Spending</span><span class="index-stat" id="fp-idx-spend">A$6.27B overruns</span></div>
            <span class="index-title">AusTender contract blowouts &amp; AEC donor links</span>
            <p class="index-dek">Tracking federal contract cost increases and cross-matching suppliers against political party returns.</p>
          </a>

          <a class="index-entry" href="/health/">
            <div class="index-meta"><span>04 · Public Hospitals</span><span class="index-stat" id="fp-idx-health">72.0% ED within 4h</span></div>
            <span class="index-title">Emergency crowding &amp; elective surgery waits</span>
            <p class="index-dek">AIHW MyHospitals benchmark across 351 public hospitals and 11 surgical procedures.</p>
          </a>

          <a class="index-entry" href="/cost/">
            <div class="index-meta"><span>05 · Cost of Living</span><span class="index-stat" id="fp-idx-cost">Standing-offer tax</span></div>
            <span class="index-title">Ad-free CDR mortgages, savings cliffs &amp; NEM power</span>
            <p class="index-dek">Direct Consumer Data Right banking &amp; energy rates plus 5-minute AEMO wholesale prices.</p>
          </a>

          <a class="index-entry" href="/environment/">
            <div class="index-meta"><span>06 · Environment</span><span class="index-stat" id="fp-idx-env">27,151 t PM2.5</span></div>
            <span class="index-title">Industrial air &amp; heavy-metal emissions by postcode</span>
            <p class="index-dek">National Pollutant Inventory across 2,514 facilities and 923 Australian postcodes.</p>
          </a>

          <a class="index-entry" href="/impact/">
            <div class="index-meta"><span>07 · Global &amp; AU Impact</span><span class="index-stat" id="fp-idx-impact">3.14B QLAR/yr</span></div>
            <span class="index-title">43 global &amp; Australian issues ranked against replacement</span>
            <p class="index-dek">Interactive QLAR welfare ledger scoring deaths, illness/agony, and poverty on Important × Neglected × Tractable.</p>
          </a>
        </aside>
      </section>

      <div class="section-rule-head">
        <h2>Accountability &amp; Public Institutions</h2>
        <span>Primary government records · CSV downloads</span>
      </div>

      <section class="desk-trio">
        <article class="desk-col">
          <a href="/foi/" class="plate-wrap" aria-label="FOI & Audits Desk">
            <div class="plate-typo">
              <span class="kicker">FOI COMMONS · OAIC · ANAO</span>
              <div>
                <div class="plate-typo-num" id="fp-foi-plate-num">5,723</div>
                <div class="plate-typo-sub">verified disclosure-log tables · 228 agencies scored</div>
              </div>
            </div>
          </a>
          <span class="kicker">Freedom of Information</span>
          <h3><a href="/foi/">FOI Commons &amp; Agency Secrecy</a></h3>
          <p>Compare public-interest refusal rates, late decisions, and FOI charges across 228 agencies, inspect 5,723 verified tables extracted from FOI PDFs, and browse ANAO performance audits.</p>
          <div class="desk-foot"><span>OAIC · ANAO · 40 logs</span><strong id="fp-foi-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/spend/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-spend.jpg" alt="Editorial illustration for Australian federal contract spending" loading="lazy">
          </a>
          <span class="kicker">Public Spending</span>
          <h3><a href="/spend/">AusTender Blowouts &amp; Political Donors</a></h3>
          <p>Amended Commonwealth contracts ranked by dollar and percentage cost overrun, alongside exact legal-name cross-links to six years of AEC political party return receipts.</p>
          <div class="desk-foot"><span>AusTender OCDS · AEC</span><strong id="fp-spend-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/housing/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-housing.jpg" alt="Editorial illustration for Australian housing approvals and planning" loading="lazy">
          </a>
          <span class="kicker">Housing Supply</span>
          <h3><a href="/housing/">National 1.2M Target &amp; Council Backlogs</a></h3>
          <p>Official ABS monthly dwelling approvals tracked against the National Housing Accord's 240,000/year run-rate, paired with live NSW council DA determination times and backlogs.</p>
          <div class="desk-foot"><span>ABS BA_GCCSA · NSW DA</span><strong id="fp-housing-foot">Live</strong></div>
        </article>
      </section>

      <div class="section-rule-head">
        <h2>Public Services, Household Costs &amp; Environment</h2>
        <span>Zero ads · Zero affiliate rankings</span>
      </div>

      <section class="desk-trio">
        <article class="desk-col">
          <a href="/health/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-health.jpg" alt="Editorial illustration for Australian public hospital waits" loading="lazy">
          </a>
          <span class="kicker">Hospitals</span>
          <h3><a href="/health/">Public Hospital Wait Finder</a></h3>
          <p>Compare emergency department 4-hour performance, admitted patient bed-block, and Category 3 elective surgery waits across 351 Australian public hospitals.</p>
          <div class="desk-foot"><span>AIHW MyHospitals</span><strong id="fp-health-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/cost/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-cost.jpg" alt="Editorial illustration for Australian banking and energy loyalty taxes" loading="lazy">
          </a>
          <span class="kicker">Cost of Living</span>
          <h3><a href="/cost/">Banking, Energy &amp; Wholesale Power</a></h3>
          <p>Ad-free tables straight from the Consumer Data Right API: variable mortgage rates across 101 banks, savings-account bonus cliffs, retail energy plans, and 5-minute AEMO NEM prices.</p>
          <div class="desk-foot"><span>CDR · AEMO · FuelWatch</span><strong id="fp-cost-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/environment/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-environment.jpg" alt="Editorial illustration for Australian industrial air emissions" loading="lazy">
          </a>
          <span class="kicker">Environment</span>
          <h3><a href="/environment/">Industrial Pollution by Postcode</a></h3>
          <p>Look up fine particulate matter (PM2.5), sulfur dioxide, nitrogen oxides, lead, and mercury reported by 2,514 industrial sites across 923 Australian postcodes.</p>
          <div class="desk-foot"><span>DCCEEW · NPI</span><strong id="fp-env-foot">Live</strong></div>
        </article>
      </section>

      <div class="section-rule-head">
        <h2>Global &amp; Australian Cause Prioritization</h2>
        <span>QLAR · Replacement-level welfare ledger · 43 issues</span>
      </div>

      <section class="impact-feature" aria-label="Desk 07 Impact Ledger feature">
        <a href="/impact/" class="impact-feature-art" aria-label="Open Desk 07 Impact Ledger">
          <img src="/assets/desk-impact.jpg" alt="Woodcut editorial illustration of four figures ascending from hardship to a sunlit replacement-level horizon" loading="lazy">
        </a>
        <div class="impact-feature-plate">
          <span class="impact-feature-kicker">Desk 07 · Global &amp; Australian Welfare Ledger</span>
          <h3><a href="/impact/">QLAR — Sizing &amp; Ranking Issues Against Replacement</a></h3>
          <hr class="ql-wip-rule">
          <p class="impact-feature-dek">Like WAR in sports analytics, Quality-of-Life-Years Against Replacement measures preventable shortfall below a healthy, non-poor baseline across deaths, illness/agony, and deprivation — then ranks 43 global and Australian issues quantitatively on Important × Neglected × Tractable.</p>
          <hr class="ql-wip-rule">
          <div class="impact-feature-meta">
            <span>GBD 2021 · WHO · World Bank PIP · AIHW · GiveWell · impactverse</span>
            <strong>3.14B global QLAR/yr · 43 issues</strong>
          </div>
          <a class="ql-wip-btn" href="/impact/">Open the Impact Ledger &rarr;</a>
        </div>
      </section>
    </div>
`;

const FOI_BODY = `
    <div class="wrap desk-main">
      <header class="desk-head">
        <div>
          <span class="kicker">Desk 01 · Commonwealth Transparency</span>
          <h1>Freedom of Information &amp; Audit Desk</h1>
          <p class="standfirst">Official OAIC agency secrecy metrics, 5,723 verified statistical tables extracted from Commonwealth FOI disclosure logs, and recent ANAO performance audits.</p>
        </div>
        <div class="desk-provenance">
          <div>Sources: OAIC · ANAO · 40 Agency Logs</div>
          <div>Snapshot: <span id="foi-updated">Loading…</span></div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="FOI headline statistics">
        <div class="stat-cell">
          <div class="stat-k">Verified FOI Datasets</div>
          <div class="stat-v is-accent" id="kpi-foi-datasets">—</div>
          <div class="stat-sub" id="kpi-foi-datasets-sub">Loading manifest…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Public-Interest Refusal</div>
          <div class="stat-v is-bad" id="kpi-foi-refusal">—</div>
          <div class="stat-sub" id="kpi-foi-refusal-sub">Loading OAIC scorecard…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Late Decisions</div>
          <div class="stat-v" id="kpi-foi-late">—</div>
          <div class="stat-sub" id="kpi-foi-late-sub">Loading OAIC scorecard…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Annual Admin Cost</div>
          <div class="stat-v" id="kpi-foi-cost">—</div>
          <div class="stat-sub" id="kpi-foi-cost-sub">Loading OAIC scorecard…</div>
        </div>
      </section>

      <div class="desk-tabs" role="tablist" aria-label="FOI Desk views">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-scorecard" data-tab="scorecard">1. OAIC Secrecy Scorecard</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-datasets" data-tab="datasets">2. Verified FOI Datasets (5,723)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-anao" data-tab="anao">3. ANAO Performance Audits</button>
      </div>

      <div id="oaic-status" class="desk-status"></div>

      <section id="panel-scorecard" class="tab-panel" role="tabpanel">
        <div class="figure-block">
          <h2 class="figure-title">43 Years of Commonwealth FOI Requests (1982–83 to 2024–25)</h2>
          <p class="figure-sub">Total requests received (ultramarine) vs non-personal / public-interest requests (brass). Personal requests are dominated by Home Affairs visa &amp; Services Australia records.</p>
          <div class="figure-svg-wrap" id="foi-history-svg"></div>
          <div class="figure-source">
            <span>Source: Office of the Australian Information Commissioner (OAIC) via data.gov.au</span>
            <span>Click column headers below to rank all 228 agencies</span>
          </div>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="oaic-search" type="search" placeholder="Filter agency or portfolio…">
          <button type="button" class="ctl-btn" data-period="2024-25" aria-pressed="true">FY 2024–25</button>
          <button type="button" class="ctl-btn" data-period="ytd" aria-pressed="false">2025–26 Q1–Q3 YTD</button>
          <span class="ctl-count" id="oaic-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="oaic-table">
            <thead>
              <tr>
                <th data-sort="agency" data-default-dir="asc">Agency &amp; Portfolio</th>
                <th class="num" data-sort="received_total">Requests</th>
                <th class="num" data-sort="received_other">Public-Interest</th>
                <th class="num" data-sort="other_refused_pct">PI Refused %</th>
                <th class="num" data-sort="late_pct">Late %</th>
                <th class="num" data-sort="charges_collected_aud">Charges Collected</th>
                <th class="num" data-sort="admin_cost_aud">Admin Cost</th>
              </tr>
            </thead>
            <tbody id="oaic-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-datasets" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Verification standard:</strong> Every table below passed automated OCR/text-layer and arithmetic verification. Click any featured find or row to preview its rows inline, download clean CSV, or jump straight to the exact source PDF page.
        </div>

        <div class="featured-list" id="foi-featured-list"></div>

        <div class="controls-bar">
          <input class="ctl-input" id="ds-search" type="search" placeholder="Search titles, takeaways, topics, or agencies…">
          <select class="ctl-select" id="ds-agency" aria-label="Filter by agency">
            <option value="">All agencies</option>
          </select>
          <span class="ctl-count" id="ds-count">Loading…</span>
        </div>
        <div id="ds-status" class="desk-status"></div>

        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th>Verified Dataset &amp; Plain-English Summary</th>
                <th class="num">Shape</th>
                <th class="num">Facts</th>
                <th class="num">Data</th>
              </tr>
            </thead>
            <tbody id="ds-tbody"></tbody>
          </table>
        </div>
        <button type="button" class="ctl-btn" id="ds-more" hidden>Show more</button>
      </section>

      <section id="panel-anao" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="anao-search" type="search" placeholder="Search Auditor-General reports…">
          <select class="ctl-select" id="anao-fy" aria-label="Filter by financial year">
            <option value="">All years</option>
          </select>
          <span class="ctl-count" id="anao-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th>Report</th>
                <th>Audit Title &amp; Objective</th>
                <th class="num">Published</th>
              </tr>
            </thead>
            <tbody id="anao-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const HOUSING_BODY = `
    <div class="wrap desk-main">
      <header class="desk-head">
        <div>
          <span class="kicker">Desk 02 · Housing &amp; Planning</span>
          <h1>Housing Supply &amp; Council Backlogs</h1>
          <p class="standfirst">Official ABS national dwelling approvals measured against the 1.2-million Housing Accord target, paired with live NSW council DA turnaround speeds and pending backlogs.</p>
        </div>
        <div class="desk-provenance">
          <div>Sources: ABS BA_GCCSA · NSW OnlineDA API</div>
          <div>Snapshot: <span id="housing-updated">Loading…</span></div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Housing headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Rolling 12m Approvals</div>
          <div class="stat-v is-accent" id="kpi-h-rolling">—</div>
          <div class="stat-sub" id="kpi-h-rolling-sub">Loading ABS series…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Accord Cumulative Gap</div>
          <div class="stat-v is-bad" id="kpi-h-gap">—</div>
          <div class="stat-sub" id="kpi-h-gap-sub">Target 20,000/month since Jul 2024</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Attached &amp; Units Share</div>
          <div class="stat-v" id="kpi-h-units">—</div>
          <div class="stat-sub" id="kpi-h-units-sub">Share of rolling 12m approvals</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">NSW Live DA Backlog</div>
          <div class="stat-v" id="kpi-h-nsw">—</div>
          <div class="stat-sub" id="kpi-h-nsw-sub">Loading NSW Planning Portal…</div>
        </div>
      </section>

      <div class="desk-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-abs" data-tab="national">1. National 1.2M Target (ABS)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-councils" data-tab="councils">2. NSW Council DA League Table (128)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-major" data-tab="major">3. Major NSW Projects</button>
      </div>

      <div id="housing-status" class="desk-status"></div>

      <section id="panel-abs" class="tab-panel" role="tabpanel">
        <div class="figure-block">
          <h2 class="figure-title">Australian Monthly Dwelling Approvals vs National Housing Accord Pace</h2>
          <p class="figure-sub">Detached houses (ultramarine) and attached/apartments (brass), last 48 months. Darker bars mark the Housing Accord window starting July 2024.</p>
          <div class="figure-svg-wrap" id="housing-accord-svg"></div>
          <div class="figure-source">
            <span>Source: Australian Bureau of Statistics (ABS) Building Approvals, Australia (BA_GCCSA, Original)</span>
            <span>Target line: 20,000 dwellings/month = 1.2M over 5 years</span>
          </div>
        </div>

        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th>State / Territory</th>
                <th class="num">Rolling 12m</th>
                <th class="num">Houses</th>
                <th class="num">Units / Other</th>
                <th class="num">Units %</th>
                <th class="num">YoY %</th>
                <th class="num">Latest Month</th>
              </tr>
            </thead>
            <tbody id="states-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-councils" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="councils-search" type="search" placeholder="Search NSW council…">
          <span class="ctl-count" id="councils-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="councils-table">
            <thead>
              <tr>
                <th data-sort="council" data-default-dir="asc">Council</th>
                <th class="num" data-sort="da_count">DAs (60d)</th>
                <th class="num" data-sort="median_days">Median Wait</th>
                <th class="num" data-sort="p90_days">P90 Wait</th>
                <th class="num" data-sort="dwellings_approved">Dwellings Approved</th>
                <th class="num" data-sort="backlog_das">Backlog DAs</th>
                <th class="num" data-sort="backlog_dwellings">Backlog Dwellings</th>
                <th class="num" data-sort="approved_cost_aud">Approved Value</th>
              </tr>
            </thead>
            <tbody id="councils-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-major" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="major-search" type="search" placeholder="Search suburb, council, PAN ID, or development type…">
          <span class="ctl-count" id="major-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th>Location &amp; Council</th>
                <th>Development</th>
                <th class="num">Dwellings</th>
                <th class="num">Est. Cost</th>
                <th class="num">Wait</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody id="major-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const SPEND_BODY = `
    <div class="wrap desk-main">
      <header class="desk-head">
        <div>
          <span class="kicker">Desk 03 · Federal Procurement &amp; Political Finance</span>
          <h1>Public Spending &amp; Political Donors</h1>
          <p class="standfirst">Commonwealth AusTender contract amendments ranked by cost increase, cross-linked against six financial years of AEC political party return receipts.</p>
        </div>
        <div class="desk-provenance">
          <div>Sources: AusTender OCDS API · AEC Transparency Register</div>
          <div>Snapshot: <span id="spend-updated">Loading…</span></div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Spending headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Total Cost Increases</div>
          <div class="stat-v is-bad" id="kpi-sp-total">—</div>
          <div class="stat-sub" id="kpi-sp-total-sub">Loading AusTender…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Consultancy Overruns</div>
          <div class="stat-v" id="kpi-sp-consult">—</div>
          <div class="stat-sub" id="kpi-sp-consult-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Matched Donor-Contractors</div>
          <div class="stat-v is-accent" id="kpi-sp-aec-n">—</div>
          <div class="stat-sub" id="kpi-sp-aec-n-sub">Loading AEC cross-link…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Matched Party Receipts</div>
          <div class="stat-v" id="kpi-sp-aec-aud">—</div>
          <div class="stat-sub" id="kpi-sp-aec-aud-sub">Loading…</div>
        </div>
      </section>

      <div class="desk-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-blowouts" data-tab="blowouts">1. Contract Cost Overruns (400)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-aec" data-tab="donors">2. AEC Donors × AusTender</button>
      </div>

      <div id="spend-status" class="desk-status"></div>

      <section id="panel-blowouts" class="tab-panel" role="tabpanel">
        <div class="controls-bar">
          <input class="ctl-input" id="spend-search" type="search" placeholder="Search supplier, agency, or CN…">
          <button type="button" class="ctl-btn" id="spend-consult" aria-pressed="false">Consultancies only</button>
          <span class="ctl-count" id="spend-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="spend-table">
            <thead>
              <tr>
                <th data-sort="supplier" data-default-dir="asc">Supplier, Agency &amp; Contract</th>
                <th class="num" data-sort="original_aud">Original</th>
                <th class="num" data-sort="final_aud">Latest Value</th>
                <th class="num" data-sort="overrun_aud">Cost Increase</th>
                <th class="num" data-sort="overrun_pct">Increase %</th>
                <th class="num" data-sort="n_amendments">Amends</th>
              </tr>
            </thead>
            <tbody id="spend-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-aec" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Methodology note:</strong> <span id="aec-method-note">Exact canonical corporate-name matches between AusTender OCDS amended suppliers and AEC Political Party Return detailed receipts.</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="aec-search" type="search" placeholder="Search matched contractor or agency…">
          <span class="ctl-count" id="aec-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="aec-table">
            <thead>
              <tr>
                <th data-sort="supplier_display" data-default-dir="asc">Contractor &amp; Agencies</th>
                <th class="num" data-sort="aec_total_aud">AEC Total</th>
                <th class="num" data-sort="labor_aud">Labor</th>
                <th class="num" data-sort="coalition_aud">Coalition</th>
                <th class="num" data-sort="contract_final_aud">Contract Value</th>
                <th class="num" data-sort="contract_overrun_aud">Contract Overrun</th>
              </tr>
            </thead>
            <tbody id="aec-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const HEALTH_BODY = `
    <div class="wrap desk-main">
      <header class="desk-head">
        <div>
          <span class="kicker">Desk 04 · Public Health Systems</span>
          <h1>Australian Public Hospital Wait Finder</h1>
          <p class="standfirst">Emergency department 4-hour throughput, admitted patient bed-block, and Category 3 elective surgery wait times across 351 Australian public hospitals.</p>
        </div>
        <div class="desk-provenance">
          <div>Source: AIHW MyHospitals Public API</div>
          <div>Snapshot: <span id="health-updated">Loading…</span></div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Hospital headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Public Hospitals</div>
          <div class="stat-v is-accent" id="kpi-he-total">—</div>
          <div class="stat-sub" id="kpi-he-total-sub">Loading AIHW…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Median ED Within 4h</div>
          <div class="stat-v" id="kpi-he-ed">—</div>
          <div class="stat-sub" id="kpi-he-ed-sub">All-hospital median</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Lowest Major ED 4h</div>
          <div class="stat-v is-bad" id="kpi-he-worst">—</div>
          <div class="stat-sub" id="kpi-he-worst-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Cat 3 Surgery Median</div>
          <div class="stat-v" id="kpi-he-surg">—</div>
          <div class="stat-sub" id="kpi-he-surg-sub">Loading…</div>
        </div>
      </section>

      <div class="desk-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-hospitals" data-tab="hospitals">1. Hospital Explorer (351)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-procedures" data-tab="procedures">2. Elective Surgery by Procedure</button>
      </div>

      <div id="health-status" class="desk-status"></div>

      <section id="panel-hospitals" class="tab-panel" role="tabpanel">
        <div class="controls-bar">
          <input class="ctl-input" id="health-search" type="search" placeholder="Search hospital or health network…">
          <select class="ctl-select" id="health-state" aria-label="Filter by state"><option value="">All states</option></select>
          <select class="ctl-select" id="health-peer" aria-label="Filter by peer group"><option value="">All peer groups</option></select>
          <span class="ctl-count" id="health-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="health-table">
            <thead>
              <tr>
                <th data-sort="hospital_name" data-default-dir="asc">Hospital &amp; Peer Group</th>
                <th data-sort="state" data-default-dir="asc">State</th>
                <th class="num" data-sort="ed_within_4h_pct" data-default-dir="asc">ED &le;4h</th>
                <th class="num" data-sort="ed_admitted_within_4h_pct" data-default-dir="asc">Admitted &le;4h</th>
                <th class="num" data-sort="ed_median_mins">ED Median</th>
                <th class="num" data-sort="es_median_days">Surgery Med</th>
                <th class="num" data-sort="es_over_365d_pct">&gt;365d %</th>
              </tr>
            </thead>
            <tbody id="health-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-procedures" class="tab-panel" role="tabpanel" hidden>
        <div class="figure-block">
          <h2 class="figure-title">Elective Surgery Wait Spread Across Australian Public Hospitals</h2>
          <p class="figure-sub">Ultramarine bar shows national hospital median wait days; brass dot marks the longest hospital median recorded by AIHW.</p>
          <div class="figure-svg-wrap" id="health-proc-svg"></div>
          <div class="figure-source">
            <span>Source: AIHW MyHospitals Elective Surgery Waiting Times (2024–25)</span>
            <span>Median vs longest hospital wait (days)</span>
          </div>
        </div>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th>Procedure / Urgency Category</th>
                <th class="num">Hospitals Reporting</th>
                <th class="num">National Median</th>
                <th class="num">Longest Hospital Median</th>
              </tr>
            </thead>
            <tbody id="proc-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const COST_BODY = `
    <div class="wrap desk-main">
      <header class="desk-head">
        <div>
          <span class="kicker">Desk 05 · Consumer Data Right &amp; Energy</span>
          <h1>Ad-Free Cost of Living Register</h1>
          <p class="standfirst">Zero affiliate links or paid placements. Variable mortgages, savings bonus cliffs, retail energy standing-offer taxes, live AEMO 5-minute NEM wholesale power, and WA FuelWatch.</p>
        </div>
        <div class="desk-provenance">
          <div>Sources: CDR Banking &amp; Energy · AEMO · FuelWatch</div>
          <div>Snapshot: <span id="cost-updated">Loading…</span></div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Cost of living metrics">
        <div class="stat-cell">
          <div class="stat-k">Median Variable Mortgage</div>
          <div class="stat-v is-accent" id="kpi-c-mort">—</div>
          <div class="stat-sub" id="kpi-c-mort-sub">Loading CDR Banking…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Savings Loyalty Cliffs</div>
          <div class="stat-v is-bad" id="kpi-c-cliff">—</div>
          <div class="stat-sub" id="kpi-c-cliff-sub">Loading CDR Savings…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Energy Standing-Offer Tax</div>
          <div class="stat-v is-bad" id="kpi-c-energy">—</div>
          <div class="stat-sub" id="kpi-c-energy-sub">Loading CDR Energy…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">NSW1 Wholesale Power</div>
          <div class="stat-v" id="kpi-c-aemo">—</div>
          <div class="stat-sub" id="kpi-c-aemo-sub">Loading AEMO NEMWEB…</div>
        </div>
      </section>

      <div class="desk-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-mort" data-tab="mortgages">1. Variable Mortgages (CDR)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-sav" data-tab="savings">2. Savings Bonus Cliffs (150)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-energy" data-tab="energy">3. Energy Plans, NEM &amp; Fuel</button>
      </div>

      <div id="cost-status" class="desk-status"></div>

      <section id="panel-mort" class="tab-panel" role="tabpanel">
        <div class="controls-bar">
          <input class="ctl-input" id="mort-search" type="search" placeholder="Search lender or mortgage product…">
          <span class="ctl-count" id="mort-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="mort-table">
            <thead>
              <tr>
                <th data-sort="brand" data-default-dir="asc">Lender &amp; Lowest OO P&amp;I Variable</th>
                <th class="num" data-sort="var_rate_pct" data-default-dir="asc">Variable</th>
                <th class="num" data-sort="comp_rate_pct" data-default-dir="asc">Comparison</th>
                <th class="num" data-sort="fixed_2y_pct" data-default-dir="asc">2y Fixed</th>
                <th data-sort="lvr_hint" data-default-dir="asc">LVR Hint</th>
              </tr>
            </thead>
            <tbody id="mort-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-sav" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>What is the savings loyalty cliff?</strong> Miss a single monthly hoop (deposit threshold, card transactions, or balance growth) and headline bonus rates collapse to the base rate — often by more than 5 percentage points.
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="sav-search" type="search" placeholder="Search bank, savings account, or hoop condition…">
          <span class="ctl-count" id="sav-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="sav-table">
            <thead>
              <tr>
                <th data-sort="brand" data-default-dir="asc">Bank &amp; Account</th>
                <th class="num" data-sort="base_pct">Base Rate</th>
                <th class="num" data-sort="headline_pct">Headline</th>
                <th class="num" data-sort="cliff_pp">Bonus Cliff</th>
                <th>Monthly Condition</th>
              </tr>
            </thead>
            <tbody id="sav-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-energy" class="tab-panel" role="tabpanel" hidden>
        <div class="split-grid-5" id="aemo-regions"></div>
        <div class="split-grid-2 note-strip" id="fuel-summary" style="border-left-color:var(--brass)"></div>

        <div class="controls-bar">
          <input class="ctl-input" id="eng-search" type="search" placeholder="Search retailer, plan name, or network distributor…">
          <select class="ctl-select" id="eng-type" aria-label="Filter offer type">
            <option value="">All offer types</option>
            <option value="MARKET">Market offers</option>
            <option value="STANDING">Standing offers</option>
          </select>
          <span class="ctl-count" id="eng-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="eng-table">
            <thead>
              <tr>
                <th data-sort="brand" data-default-dir="asc">Retailer, Plan &amp; Network</th>
                <th data-sort="type" data-default-dir="asc">Offer</th>
                <th class="num" data-sort="est_4000kwh_aud" data-default-dir="asc">Est. 4,000 kWh</th>
                <th class="num" data-sort="daily_supply_aud" data-default-dir="asc">Supply</th>
                <th class="num" data-sort="usage_cents_kwh" data-default-dir="asc">Usage</th>
                <th class="num" data-sort="solar_fit_cents">Solar FiT</th>
              </tr>
            </thead>
            <tbody id="eng-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const ENV_BODY = `
    <div class="wrap desk-main">
      <header class="desk-head">
        <div>
          <span class="kicker">Desk 06 · Environmental Reporting</span>
          <h1>Industrial Pollution by Postcode</h1>
          <p class="standfirst">Official National Pollutant Inventory emissions reported by 2,514 Australian industrial facilities across 923 postcodes — PM2.5, sulfur dioxide, nitrogen oxides, lead, and mercury.</p>
        </div>
        <div class="desk-provenance">
          <div>Source: DCCEEW National Pollutant Inventory</div>
          <div>Reporting Year: <span id="env-updated">Loading…</span></div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Environment headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Industrial Facilities</div>
          <div class="stat-v is-accent" id="kpi-e-fac">—</div>
          <div class="stat-sub" id="kpi-e-fac-sub">Loading NPI…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">National PM2.5</div>
          <div class="stat-v" id="kpi-e-pm25">—</div>
          <div class="stat-sub" id="kpi-e-pm25-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">National SO&#8322;</div>
          <div class="stat-v" id="kpi-e-so2">—</div>
          <div class="stat-sub" id="kpi-e-so2-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Emission Records</div>
          <div class="stat-v" id="kpi-e-rows">—</div>
          <div class="stat-sub" id="kpi-e-rows-sub">Loading…</div>
        </div>
      </section>

      <div class="desk-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-pc" data-tab="postcodes">1. By Postcode (Top 300)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-fac" data-tab="facilities">2. Industrial Facilities (300)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-nat" data-tab="national">3. National Pollutant Trends</button>
      </div>

      <div id="env-status" class="desk-status"></div>

      <section id="panel-pc" class="tab-panel" role="tabpanel">
        <div class="controls-bar">
          <input class="ctl-input" id="env-pc-search" type="search" placeholder="Search postcode, suburb, or emitter…">
          <select class="ctl-select" id="env-pc-state" aria-label="Filter by state"><option value="">All states</option></select>
          <span class="ctl-count" id="env-pc-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="env-pc-table">
            <thead>
              <tr>
                <th data-sort="postcode" data-default-dir="asc">Postcode &amp; Suburbs</th>
                <th data-sort="top_facility" data-default-dir="asc">Largest Emitter</th>
                <th class="num" data-sort="pm25_tonnes">PM2.5</th>
                <th class="num" data-sort="so2_tonnes">SO&#8322;</th>
                <th class="num" data-sort="nox_tonnes">NOx</th>
                <th class="num" data-sort="lead_kg">Lead</th>
                <th class="num" data-sort="mercury_kg">Mercury</th>
              </tr>
            </thead>
            <tbody id="env-pc-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-fac" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="env-fac-search" type="search" placeholder="Search facility, company, industry, or town…">
          <button type="button" class="ctl-btn" data-fac-focus="all" aria-pressed="true">All Top 300</button>
          <button type="button" class="ctl-btn" data-fac-focus="pm25" aria-pressed="false">Top PM2.5</button>
          <button type="button" class="ctl-btn" data-fac-focus="so2" aria-pressed="false">Top SO&#8322;</button>
          <button type="button" class="ctl-btn" data-fac-focus="metals" aria-pressed="false">Heavy Metals</button>
          <span class="ctl-count" id="env-fac-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="env-fac-table">
            <thead>
              <tr>
                <th data-sort="facility" data-default-dir="asc">Facility, Company &amp; Industry</th>
                <th class="num" data-sort="pm25_kg">PM2.5</th>
                <th class="num" data-sort="so2_kg">SO&#8322;</th>
                <th class="num" data-sort="nox_kg">NOx</th>
                <th class="num" data-sort="lead_kg">Lead</th>
                <th class="num" data-sort="mercury_kg">Mercury</th>
              </tr>
            </thead>
            <tbody id="env-fac-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-nat" class="tab-panel" role="tabpanel" hidden>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th>Pollutant</th>
                <th class="num">Latest Year</th>
                <th class="num">Previous Year</th>
                <th class="num">YoY Change</th>
              </tr>
            </thead>
            <tbody id="env-national-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const ABOUT_BODY = `
    <div class="wrap prose-main">
      <header class="prose-head">
        <span class="kicker">Charter &amp; Provenance</span>
        <h1>About Open Record</h1>
        <p class="prose-standfirst">An independent Australian public-data register built so journalists, researchers, and citizens can inspect official government records without hunting through broken PDFs or ad-funded comparison tables.</p>
      </header>

      <div class="prose-body">
        <p>Australia publishes an extraordinary amount of public-interest data — inside agency Freedom of Information disclosure logs, quarterly statutory returns, procurement feeds, hospital scorecards, and open banking registries — yet most of it remains fragmented, inconsistently formatted, or locked inside scanned documents. Open Record collects, verifies, and publishes these primary sources in one fast, citation-ready register.</p>

        <h2>Editorial independence</h2>
        <p>Open Record is independently built and maintained by Pete Owen. It carries no display advertising, no sponsored placements, no referral commissions on mortgages or energy plans, and no government or corporate funding. Every number links back to its original official document or API release so readers can verify claims directly at the source.</p>

        <h2>Data pipelines &amp; update cadence</h2>
        <ul>
          <li><strong>FOI Commons &amp; Audits (<code>/foi/</code>):</strong> Harvests Commonwealth agency disclosure logs, extracts tables via high-resolution document vision with automated text-layer and arithmetic verification (quarantining noisy parses), refreshes OAIC quarterly statistics, and tracks weekly ANAO performance audits.</li>
          <li><strong>Housing Supply (<code>/housing/</code>):</strong> Daily sync from the NSW Planning Portal OnlineDA Open Data API paired with monthly ABS Building Approvals (<code>BA_GCCSA</code>) tracked against the National Housing Accord's 1.2-million target.</li>
          <li><strong>Public Spending (<code>/spend/</code>):</strong> Daily AusTender Open Contracting Data Standard (OCDS) amendment analysis cross-matched by canonical corporate entity against the AEC Transparency Register.</li>
          <li><strong>Public Hospitals (<code>/health/</code>):</strong> Weekly sync from the AIHW MyHospitals public API covering 351 public hospitals and 11 elective surgery categories.</li>
          <li><strong>Cost of Living (<code>/cost/</code>):</strong> Daily Consumer Data Right (CDR) banking and energy product reference data, AEMO NEMWEB 5-minute wholesale dispatch prices, and WA Government FuelWatch RSS.</li>
          <li><strong>Environment (<code>/environment/</code>):</strong> Annual National Pollutant Inventory (NPI) facility-level air and heavy-metal emissions from DCCEEW via data.gov.au.</li>
          <li><strong>Impact Ledger (<code>/impact/</code>):</strong> Interactive Quality-of-Life-Years Against Replacement (QLAR) cause-prioritization ledger covering 30 global human welfare issues, 8 Australian domestic issues, and 5 optional frontier causes — calibrated against GBD 2021, WHO, World Bank PIP, AIHW, GiveWell, and 12 <code>impactverse</code> models.</li>
        </ul>

        <h2>Corrections &amp; contact</h2>
        <p>Spotted an upstream agency data error, a mis-matched corporate entity, or a broken source link? Reach out on X (<a href="https://x.com/openrecordau" target="_blank" rel="noopener">@openrecordau</a>) or Instagram (<a href="https://www.instagram.com/openrecordau/" target="_blank" rel="noopener">@openrecordau</a>). Corrections are logged transparently and fixed upstream in the automated pipelines.</p>
      </div>
    </div>
`;

/* ── SIMPLE MARKDOWN RENDERER FOR DEV-ONLY WORKING NOTES ── */
function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (kv) meta[kv[1].trim()] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: m[2] };
}

function mdToHtml(md) {
  const lines = md.split(/\r?\n/);
  let out = [];
  let inList = false;
  const inline = (s) =>
    escHtml(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) {
        out.push('</ul>');
        inList = false;
      }
      continue;
    }
    if (trimmed.startsWith('## ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h2>${inline(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith('### ')) {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<h3>${inline(trimmed.slice(4))}</h3>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      out.push(`<p>${inline(trimmed)}</p>`);
    }
  }
  if (inList) out.push('</ul>');
  return out.join('\n');
}

function buildDrafts() {
  if (!INCLUDE_DRAFTS || !fs.existsSync(DRAFTS_DIR)) return 0;
  const files = fs.readdirSync(DRAFTS_DIR).filter((f) => f.endsWith('.md')).sort();
  const items = [];
  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(DRAFTS_DIR, file), 'utf8'));
    const title = meta.title || slug;
    const dek = meta.description || 'Unpublished working notes (bullet findings & caveats — Pete writes all final prose).';
    const date = meta.date || '';
    items.push({ slug, title, dek, date, desk: meta.desk || 'Working Notes' });

    const pageBody = `
      <div class="wrap prose-main">
        <header class="prose-head">
          <span class="kicker kicker-brass">DRAFT WORKING NOTES · UNPUBLISHED · ${escHtml(meta.desk || '')}</span>
          <h1>${escHtml(title)}</h1>
          <p class="prose-standfirst">${escHtml(dek)}</p>
        </header>
        <div class="prose-body">
          ${mdToHtml(body)}
        </div>
      </div>`;

    writeOut(
      `drafts/${slug}/index.html`,
      renderPage({
        title: `[Draft] ${title}`,
        description: dek,
        canonicalPath: `/drafts/${slug}/`,
        navKey: 'drafts',
        body: pageBody,
        noindex: true,
      })
    );
  }

  const listHtml = items.length
    ? items
        .map(
          (d) => `<a class="index-entry" href="/drafts/${escHtml(d.slug)}/">
            <div class="index-meta"><span>${escHtml(d.desk)}</span><span>${escHtml(d.date)}</span></div>
            <span class="index-title">${escHtml(d.title)}</span>
            <p class="index-dek">${escHtml(d.dek)}</p>
          </a>`
        )
        .join('\n')
    : '<p class="desk-status">No working notes in content/drafts/ yet.</p>';

  writeOut(
    'drafts/index.html',
    renderPage({
      title: 'Working Notes (Dev Only)',
      description: 'Unpublished research bullet notes for Pete — excluded from production builds.',
      canonicalPath: '/drafts/',
      navKey: 'drafts',
      body: `<div class="wrap prose-main">
        <header class="prose-head">
          <span class="kicker kicker-brass">DEV PREVIEW ONLY · EXCLUDED FROM OPENRECORD.AU</span>
          <h1>Working Notes &amp; Story Ideas</h1>
          <p class="prose-standfirst">Structured bullet findings, verified stats, and caveats for Pete to turn into essays in his own voice. Never shipped to production.</p>
        </header>
        <div style="max-inline-size:46rem">${listHtml}</div>
      </div>`,
      noindex: true,
    })
  );
  return items.length;
}

/* ── MAIN BUILD ── */
const t0 = performance.now();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const IMPACT_BODY = `
    <div class="wrap desk-main ql-desk-main">
      <header class="ql-wip-cover">
        <div class="ql-wip-art">
          <img src="/assets/desk-impact-banner.jpg" alt="Woodcut editorial illustration of four figures ascending from a stormy pit up stone steps through a classical arch to a sunlit plateau aligned with a dotted replacement horizon" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <div class="ql-wip-title-row">
            <h1>QLAR — Sizing &amp; Ranking Issues Against Replacement</h1>
            <p class="ql-wip-byline"><strong>Desk 07 · Global &amp; Australian Welfare Ledger</strong> &nbsp;·&nbsp; 43 Issues &nbsp;·&nbsp; 12 impactverse Models</p>
          </div>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Like WAR in sports analytics, Quality-of-Life-Years Against Replacement (QLAR) measures preventable life-years lost below a healthy, non-poor baseline across premature death, illness/agony, and deprivation — then ranks issues quantitatively on Important &times; Neglected &times; Tractable.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: GBD 2021 · WHO · World Bank PIP · AIHW · GiveWell · impactverse</span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#ql-controls">Adjust Weights &amp; Baselines &darr;</a>
              <a class="ql-wip-btn ql-wip-btn-ghost" href="/assets/qlar_causes_v1.json" download>Download JSON (43 causes)</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="QLAR headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Total Burden (Active Lens)</div>
          <div class="stat-v" id="kpi-q-total">—</div>
          <div class="stat-sub" id="kpi-q-total-sub">Annual replacement life-years lost</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">#1 Problem by Scale (I)</div>
          <div class="stat-v" id="kpi-q-scale">—</div>
          <div class="stat-sub" id="kpi-q-scale-sub">—</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">#1 Overall INT Priority</div>
          <div class="stat-v is-accent" id="kpi-q-int">—</div>
          <div class="stat-sub" id="kpi-q-int-sub">—</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Top Marginal Dollar (T)</div>
          <div class="stat-v is-good" id="kpi-q-marg">—</div>
          <div class="stat-sub" id="kpi-q-marg-sub">—</div>
        </div>
      </section>

      <section class="ql-control-panel" id="ql-controls" aria-label="Lens, Replacement Baseline and Moral Weight Controls">
        <div>
          <div class="ql-ctl-lbl">0. Cause Universe / Lens</div>
          <div class="ql-btn-row" id="lens-group" role="group" aria-label="Cause Universe">
            <button type="button" class="ctl-btn" data-lens="global_human" aria-pressed="true">Global Human (30)</button>
            <button type="button" class="ctl-btn" data-lens="global_plus_au" aria-pressed="false">+ Australia Domestic (38)</button>
            <button type="button" class="ctl-btn" data-lens="global_plus_ea" aria-pressed="false">+ Animal &amp; X-Risk (35)</button>
            <button type="button" class="ctl-btn" data-lens="all" aria-pressed="false">All 43 Issues</button>
            <button type="button" class="ctl-btn" data-lens="australia_only" aria-pressed="false">Australia Only (8)</button>
          </div>
          <p class="ql-ctl-desc" id="lens-desc">Core 30 global human welfare &amp; health causes (cleanest WHO/GBD/World Bank data).</p>
        </div>

        <div class="ql-ctl-row">
          <div>
            <div class="ql-ctl-lbl">1. Replacement Baseline</div>
            <div class="ql-btn-row" id="baseline-group" role="group" aria-label="Replacement Baseline">
              <button type="button" class="ctl-btn" data-baseline="oecd_frontier" aria-pressed="true">OECD Frontier (86.5 yr)</button>
              <button type="button" class="ctl-btn" data-baseline="decent_floor" aria-pressed="false">Decent Floor (75 yr)</button>
              <button type="button" class="ctl-btn" data-baseline="global_median" aria-pressed="false">Global Median (73 yr)</button>
            </div>
            <p class="ql-ctl-desc" id="baseline-desc">Preventable shortfall vs healthy high-income living standard (~86.5 yr LE, 7.2/10 Cantril Ladder).</p>
          </div>
          <div>
            <div class="ql-ctl-lbl">2. Moral-Weight Presets</div>
            <div class="ql-btn-row" id="preset-group" role="group" aria-label="Moral Weight Presets">
              <button type="button" class="ctl-btn" data-preset="balanced" aria-pressed="true">Balanced QLAR</button>
              <button type="button" class="ctl-btn" data-preset="daly" aria-pressed="false">Standard DALY</button>
              <button type="button" class="ctl-btn" data-preset="suffering" aria-pressed="false">Suffering-Focused</button>
              <button type="button" class="ctl-btn" data-preset="wellby" aria-pressed="false">Flourishing / WELLBY</button>
            </div>
            <p class="ql-ctl-desc" id="preset-desc">Weights death, illness, and material deprivation 1:1 on the Replacement scale, with a 1.5× lift for excruciating agony.</p>
          </div>
        </div>

        <div class="ql-sliders">
          <div>
            <div class="ql-sl-head"><label for="sl-mort">Premature Death (YLL)</label><span class="ql-sl-val" id="val-mort">1.0×</span></div>
            <input type="range" class="ql-range" id="sl-mort" min="0" max="2.5" step="0.1" value="1.0">
          </div>
          <div>
            <div class="ql-sl-head"><label for="sl-health">Illness &amp; Disability (YLD)</label><span class="ql-sl-val" id="val-health">1.0×</span></div>
            <input type="range" class="ql-range" id="sl-health" min="0" max="3.0" step="0.1" value="1.0">
          </div>
          <div>
            <div class="ql-sl-head"><label for="sl-agony">Severe Agony Multiplier</label><span class="ql-sl-val" id="val-agony">1.5×</span></div>
            <input type="range" class="ql-range" id="sl-agony" min="1.0" max="5.0" step="0.25" value="1.5">
          </div>
          <div>
            <div class="ql-sl-head"><label for="sl-dep">Poverty &amp; Deprivation (QOL)</label><span class="ql-sl-val" id="val-dep">1.0×</span></div>
            <input type="range" class="ql-range" id="sl-dep" min="0" max="2.5" step="0.1" value="1.0">
          </div>
        </div>
      </section>

      <div class="figure-block" style="margin-top:1.1rem;margin-bottom:0.5rem;">
        <div class="figure-svg-wrap" id="qlar-shortfall-svg"></div>
      </div>

      <div class="desk-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-leaderboard" data-tab="leaderboard">1. Cause Leaderboard</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-matrix" data-tab="matrix">2. INT Priority Matrix</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-method" data-tab="method">3. Methodology &amp; Caveats</button>
      </div>

      <section id="panel-leaderboard" class="tab-panel" role="tabpanel">
        <div class="controls-bar">
          <input class="ctl-input" id="qlar-search" type="search" placeholder="Search cause, intervention, or category…">
          <select class="ctl-select" id="qlar-cat" aria-label="Filter by category"><option value="ALL">All categories</option></select>
          <select class="ctl-select" id="qlar-ev" aria-label="Filter by evidence">
            <option value="ALL">All evidence tiers</option>
            <option value="High">High (RCT / GiveWell)</option>
            <option value="Medium">Medium (Pilots / Policy)</option>
            <option value="Speculative">Speculative</option>
          </select>
          <label style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer;">
            <input type="checkbox" id="qlar-iv-only"> impactverse models only
          </label>
          <span class="ctl-count" id="qlar-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="qlar-table">
            <thead>
              <tr>
                <th>#</th>
                <th data-key="name">Cause &amp; Best Marginal Intervention</th>
                <th>3-Pillar Mix</th>
                <th class="num" data-key="qlar_total_m">Size (QLAR/yr)</th>
                <th class="num" data-key="usd_per_qlar">$/QLAR</th>
                <th class="num" data-key="marg_qlar_per_1k">QLAR/$1k</th>
                <th class="num" data-key="int_score" aria-sort="descending">INT</th>
              </tr>
            </thead>
            <tbody id="qlar-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-matrix" class="tab-panel" role="tabpanel" hidden>
        <div class="figure-block">
          <h2 class="figure-title">Quantitative INT Priority Matrix — Neglectedness vs Empirical Tractability</h2>
          <p class="figure-sub">Bubble area = annual QLAR lost under active weights. Reversed log X-axis puts ultra-neglected causes on the right; top-right quadrant is the donor sweet spot. Click any bubble to inspect its full breakdown.</p>
          <div class="figure-svg-wrap" id="qlar-matrix-svg"></div>
          <div class="ql-legend-row" id="qlar-cat-legend"></div>
        </div>
      </section>

      <section id="panel-method" class="tab-panel" role="tabpanel" hidden>
        <div class="ql-method-grid">
          <div class="ql-method-item">
            <h3>1. Why Replacement Level (WAR for Welfare)?</h3>
            <p>In sports analytics, Wins Above Replacement measures performance against a freely available baseline. For global welfare, QLAR flips the sign to measure preventable shortfall below a healthy, non-poor baseline — defaulting to the <strong>OECD Frontier (86.5 yr LE, 7.2/10 Cantril Ladder)</strong> with live toggles for <strong>Decent Floor (75 yr)</strong> and <strong>Global Median (73 yr)</strong>.</p>
          </div>
          <div class="ql-method-item">
            <h3>2. Three Non-Double-Counted Pillars</h3>
            <p><strong>Premature Death (YLL)</strong> multiplies annual deaths by remaining replacement life expectancy at age of death. <strong>Illness &amp; Severe Agony (YLD)</strong> splits GBD clinical disability to apply an explicit agony multiplier. <strong>Material Deprivation (QOL)</strong> captures chronic poverty, displacement, and illiteracy via Gallup WELLBYs — with zero mortality assigned to poverty rows so deaths are never double-counted.</p>
          </div>
          <div class="ql-method-item">
            <h3>3. Quantitative INT Scoring (0–100)</h3>
            <p><strong>Importance (25%)</strong> log-scales annual QLAR lost. <strong>Neglectedness (30%)</strong> log-inverts real annual global aid &amp; public spend per QLAR lost (<code>$/QLAR</code>). <strong>Tractability (45%)</strong> measures marginal QLAR gained per $1,000 via the best proven intervention — linked directly to GiveWell Oct 2026 CEAs and 12 verified <code>impactverse</code> models.</p>
          </div>
          <div class="ql-method-item">
            <h3>4. Honest Caveats</h3>
            <p>High-leverage policy advocacy (tobacco taxes, lead paint regulation, morphine reform) carries real political failure risk compared to RCT-backed bednets; check the Evidence Confidence badge on every row. Frontier Animal &amp; Catastrophic Risk lenses depend heavily on subjective moral weights and tail probabilities and are strictly opt-in.</p>
          </div>
        </div>
      </section>
    </div>
    <div class="ql-tooltip" id="qlar-tooltip" role="tooltip"></div>
`;

copyDir(path.join(SRC, 'fonts'), path.join(DIST, 'fonts'));
copyDir(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
copyDir(path.join(SRC, 'styles'), path.join(DIST, 'styles'));
copyDir(path.join(SRC, 'js'), path.join(DIST, 'js'));

const PAGES = [
  {
    out: 'index.html',
    canonicalPath: '/',
    title: 'Open Record',
    description: 'Independent Australian public data & records: FOI archive, housing approvals, AusTender spending, public hospitals, cost of living, and industrial pollution.',
    navKey: 'home',
    body: HOME_BODY,
    script: 'front.js',
  },
  {
    out: 'foi/index.html',
    canonicalPath: '/foi/',
    title: 'FOI & Audits',
    description: 'OAIC agency secrecy scorecard across 228 Commonwealth agencies, 5,723 verified FOI disclosure-log datasets, and ANAO performance audits.',
    navKey: 'foi',
    body: FOI_BODY,
    script: 'desk-foi.js',
  },
  {
    out: 'housing/index.html',
    canonicalPath: '/housing/',
    title: 'Housing Supply',
    description: 'Official ABS national dwelling approvals vs the 1.2M Housing Accord target, plus live NSW council DA determination times and backlogs.',
    navKey: 'housing',
    body: HOUSING_BODY,
    script: 'desk-housing.js',
  },
  {
    out: 'spend/index.html',
    canonicalPath: '/spend/',
    title: 'Public Spending',
    description: 'AusTender federal contract cost overruns cross-linked against six years of AEC political party return receipts.',
    navKey: 'spend',
    body: SPEND_BODY,
    script: 'desk-spend.js',
  },
  {
    out: 'health/index.html',
    canonicalPath: '/health/',
    title: 'Public Hospitals',
    description: 'AIHW MyHospitals emergency department 4-hour performance, admitted bed-block, and elective surgery wait times across 351 Australian public hospitals.',
    navKey: 'health',
    body: HEALTH_BODY,
    script: 'desk-health.js',
  },
  {
    out: 'cost/index.html',
    canonicalPath: '/cost/',
    title: 'Cost of Living',
    description: 'Ad-free Australian CDR variable mortgages, savings bonus cliffs, retail energy standing-offer taxes, AEMO wholesale prices, and WA FuelWatch.',
    navKey: 'cost',
    body: COST_BODY,
    script: 'desk-cost.js',
  },
  {
    out: 'environment/index.html',
    canonicalPath: '/environment/',
    title: 'Environment',
    description: 'National Pollutant Inventory industrial air and heavy-metal emissions across 2,514 Australian facilities and 923 postcodes.',
    navKey: 'environment',
    body: ENV_BODY,
    script: 'desk-environment.js',
  },
  {
    out: 'impact/index.html',
    canonicalPath: '/impact/',
    title: 'Impact Ledger (QLAR)',
    description: 'Interactive global and Australian cause-prioritization ledger measuring 43 welfare and health issues by Quality-of-Life-Years Against Replacement (QLAR) and quantitative INT scoring.',
    navKey: 'impact',
    body: IMPACT_BODY,
    script: 'desk-impact.js',
  },
  {
    out: 'about/index.html',
    canonicalPath: '/about/',
    title: 'About & Methodology',
    description: 'Editorial charter, open-data provenance, and automated update schedules for Open Record.',
    navKey: 'about',
    body: ABOUT_BODY,
  },
];

for (const page of PAGES) {
  writeOut(page.out, renderPage(page));
}

const draftCount = buildDrafts();

/* Cloudflare Pages headers, robots.txt, sitemap.xml, minimal RSS */
writeOut(
  '_headers',
  `/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=604800
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`
);

writeOut(
  'robots.txt',
  INCLUDE_DRAFTS
    ? `User-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`
);

const today = new Date().toISOString().slice(0, 10);
writeOut(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(
    (p) => `  <url><loc>${SITE_URL}${p.canonicalPath}</loc><lastmod>${today}</lastmod></url>`
  ).join('\n')}\n</urlset>\n`
);

writeOut(
  'feed.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Open Record</title>
    <link>${SITE_URL}/</link>
    <description>Australian public data &amp; records — FOI, housing, public spending, hospitals, cost of living, and environment.</description>
    <language>en-AU</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
  </channel>
</rss>
`
);

const ms = (performance.now() - t0).toFixed(0);
console.log(
  `Built Open Record -> dist/ in ${ms}ms (${PAGES.length} pages${INCLUDE_DRAFTS ? ` + ${draftCount} dev draft(s)` : ', production — 0 drafts'})`
);
