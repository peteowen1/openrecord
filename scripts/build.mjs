import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const DRAFTS_DIR = path.join(ROOT, 'content', 'drafts');
const DISPATCHES_DIR = path.join(ROOT, 'content', 'dispatches');
const SITE_URL = 'https://openrecord.au';

const INCLUDE_DRAFTS =
  process.argv.includes('--drafts') ||
  process.env.INCLUDE_DRAFTS === '1' ||
  process.env.INCLUDE_DRAFTS === 'true';

const NAV_GROUPS = [
  {
    key: 'dispatches',
    label: 'Dispatches',
    href: '/dispatches/',
    activeKeys: ['dispatches'],
    items: [
      { label: 'All Dispatches & Investigations', sub: 'Original Australian data journalism & maps', href: '/dispatches/', dot: 'var(--accent)' },
      { label: 'The Accountability Triangle (Donors × Tax × FOI)', sub: 'A$5.98B donor-contracts, A$0-tax suppliers & 69.5% Defence FOI refusal', href: '/dispatches/accountability-triangle-donors-contracts-tax/', dot: 'var(--pillar-spend)' },
      { label: 'One Year of Universal GP Bulk Billing (506 LGAs)', sub: '+9M visits, +A$1.41B incentives (A$157/visit) & 49pp gap', href: '/dispatches/medicare-bulk-billing-one-year/', dot: 'var(--pillar-health)' },
      { label: '42,564 NSW Schoolchildren Near Polluters', sub: '2,210 public schools × NPI emitters (4.5× ICSEA gap)', href: '/dispatches/nsw-schools-industrial-pollution/', dot: 'var(--pillar-environment)' },
      { label: 'The A$3.68B Charity Tax Subsidy (ATO 2023–24)', sub: 'Top 6% capture 52% of rebates · 147 charities take A$1.82B franking', href: '/dispatches/australia-charity-tax-subsidy/', dot: 'var(--pillar-impact)' },
      { label: 'Where Australia’s A$14.2B in Charity Donations Go', sub: '54,233 ACNC charities, A$330B assets & 0.06% to EA/AMF', href: '/dispatches/australia-charity-giving-acnc/', dot: 'var(--pillar-impact)' },
      { label: 'A$55k vs A$135: Australian Aid vs Health (QLAR)', sub: 'Measuring A$203.5B health & A$5.21B aid on one yardstick', href: '/dispatches/australia-aid-vs-health-qlar/', dot: 'var(--pillar-impact)' },
      { label: "Australia's Hidden Industrial Death Toll", sub: '~920 premature deaths/yr & 2025–2040 coal closures', href: '/dispatches/industrial-pollution-deaths/', dot: 'var(--pillar-environment)' },
      { label: 'The Bond Divide: NSW Rents & Bond Claims', sub: '+50% 5-yr rent surge & 11× postcode bond-loss gap', href: '/dispatches/nsw-rent-surge-bond-claims/', dot: 'var(--pillar-housing)' },
      { label: '68 Public Hospitals Near Polluters', sub: 'Hospitals × NPI emissions × ATO corporate tax', href: '/dispatches/hospitals-pollution-corridors/', dot: 'var(--pillar-crosslinks)' },
      { label: 'NSW Housing Boom × Broken EDs', sub: '13-LHD dwelling pipeline vs 31–37% ED throughput', href: '/dispatches/nsw-housing-hospital-crunch/', dot: 'var(--pillar-health)' },
    ],
  },
  {
    key: 'gov',
    label: 'Government & Money',
    href: '/foi/',
    activeKeys: ['foi', 'spend'],
    items: [
      { label: 'FOI Commons & Agency Secrecy', sub: '228 agencies, 5,723 verified FOI tables & ANAO audits', href: '/foi/', dot: 'var(--pillar-foi)' },
      { label: 'AusTender Blowouts & Political Donors', sub: 'Federal contract overruns × 6 yrs of AEC returns', href: '/spend/', dot: 'var(--pillar-spend)' },
      { label: 'ATO 2024–25 Corporate Tax Cross-Link', sub: '4,298 entities matched to contractors & polluters', href: '/crosslinks/#tax', dot: 'var(--pillar-crosslinks)' },
      { label: 'FOI Secrecy × Contract Blowouts', sub: 'Accountability quadrant across 43 federal agencies', href: '/crosslinks/#secrecy', dot: 'var(--pillar-foi)' },
    ],
  },
  {
    key: 'housing-health',
    label: 'Housing & Health',
    href: '/health/',
    activeKeys: ['housing', 'health'],
    items: [
      { label: 'Public Hospital Wait Finder', sub: '18 AIHW metrics across 663 Australian public hospitals', href: '/health/', dot: 'var(--pillar-health)' },
      { label: 'GP Bulk Billing by Council (506 LGAs)', sub: 'AIHW monthly rates (1984–Oct 2026) & Nov 2025 reform jump', href: '/health/#bulk-billing', dot: 'var(--pillar-health)' },
      { label: 'Housing Supply & NSW Council Backlogs', sub: 'National 1.2M Accord pace & 128 NSW councils', href: '/housing/', dot: 'var(--pillar-housing)' },
      { label: 'Signed Rents & Bond Disputes (NSW & VIC)', sub: 'Real lodged leases (2021–2026) & landlord bond claims', href: '/housing/#rents', dot: 'var(--pillar-housing)' },
      { label: 'NSW Housing × Hospital Crunch', sub: 'Live 13-LHD scatter plot (Spearman ρ = −0.52)', href: '/crosslinks/#crunch', dot: 'var(--pillar-crosslinks)' },
    ],
  },
  {
    key: 'environment',
    label: 'Environment',
    href: '/environment/',
    activeKeys: ['environment'],
    items: [
      { label: 'Interactive Industrial Mortality Map', sub: '~920 est. deaths/yr, plume reach rings & coal closures', href: '/environment/', dot: 'var(--pillar-environment)' },
      { label: 'Pollution by Postcode (923)', sub: 'Look up PM2.5, SO₂, NOx, lead & mercury near you', href: '/environment/#postcodes', dot: 'var(--pillar-environment)' },
      { label: 'Heavy Metals & Carcinogens (Top 300)', sub: 'Facility lookup including Benzene, Arsenic & Lead', href: '/environment/#facilities', dot: 'var(--pillar-environment)' },
      { label: 'NSW Schools Inside Pollution Corridors', sub: '42,564 students across 127 schools within 10 km', href: '/crosslinks/#schools', dot: 'var(--pillar-crosslinks)' },
      { label: 'Hospitals in Pollution Corridors', sub: '68 public hospitals within 15 km of top emitters', href: '/crosslinks/#pollution', dot: 'var(--pillar-crosslinks)' },
    ],
  },
  {
    key: 'costs-impact',
    label: 'Costs & Impact',
    href: '/cost/',
    activeKeys: ['cost', 'impact', 'crosslinks'],
    alignRight: true,
    items: [
      { label: 'Cost of Living (Banking & Energy)', sub: 'Ad-free CDR mortgages, savings cliffs & AEMO power', href: '/cost/', dot: 'var(--pillar-cost)' },
      { label: 'QLAR Global & Australian Impact Ledger', sub: '43 issues scored on Important × Neglected × Tractable', href: '/impact/', dot: 'var(--pillar-impact)' },
      { label: 'Australian Charities Explorer (ACNC 2024)', sub: '54,233 charities: A$14.2B donations, overseas aid & KMP pay', href: '/impact/#charities', dot: 'var(--pillar-impact)' },
      { label: 'Australian Aid vs Health (A$/QLAR)', sub: 'Interactive DFAT reallocation & moral-weight calculator', href: '/dispatches/australia-aid-vs-health-qlar/', dot: 'var(--pillar-impact)' },
      { label: 'Cross-Dataset Investigations Hub', sub: 'All 4 live Australian public-data cross-joins', href: '/crosslinks/', dot: 'var(--pillar-crosslinks)' },
    ],
  },
  {
    key: 'about',
    label: 'About',
    href: '/about/',
    activeKeys: ['about'],
  },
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

function renderPage({ title, description, canonicalPath, navKey, body, script = null, noindex = false, extraHead = '', extraBodyEnd = '' }) {
  const fullTitle = canonicalPath === '/' ? 'Open Record — Australian public data & records' : `${title} — Open Record`;
  const navGroups = [
    ...NAV_GROUPS,
    ...(INCLUDE_DRAFTS ? [{ key: 'drafts', label: 'Drafts', href: '/drafts/', activeKeys: ['drafts'] }] : []),
  ];
  const navHtml = navGroups
    .map((group) => {
      const isCurrent = (group.activeKeys || []).includes(navKey);
      if (!group.items) {
        return `<div class="nav-item"><a class="nav-top-link" href="${group.href}"${isCurrent ? ' aria-current="page"' : ''}>${escHtml(group.label)}</a></div>`;
      }
      const subLinks = group.items
        .map(
          (sub) =>
            `<a class="nav-drop-link" href="${sub.href}"><span class="nav-drop-dot" style="background:${sub.dot || 'var(--accent)'}" aria-hidden="true"></span><span><strong>${escHtml(sub.label)}</strong><small>${escHtml(sub.sub || '')}</small></span></a>`
        )
        .join('\n              ');
      return `<div class="nav-item has-drop${group.alignRight ? ' is-right' : ''}${isCurrent ? ' is-active' : ''}">
            <button type="button" class="nav-top-btn" aria-expanded="false" aria-haspopup="true">${escHtml(group.label)} <span class="nav-caret" aria-hidden="true">&#9662;</span></button>
            <div class="nav-drop" role="menu">
              ${subLinks}
            </div>
          </div>`;
    })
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
  <link rel="stylesheet" href="/styles/almanac.css?v=25">
  ${extraHead}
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
  <div class="pulse-bar" role="region" aria-label="Live national indicators ticker">
    <div class="pulse-inner">
      <span class="pulse-lead"><span class="pulse-live-dot" aria-hidden="true"></span>Pulse</span>
      <a class="pulse-item" href="/foi/"><span class="pillar-dot" style="background:var(--pillar-foi)"></span>FOI <strong id="tick-foi">42.3%</strong></a>
      <a class="pulse-item" href="/housing/"><span class="pillar-dot" style="background:var(--pillar-housing)"></span>Housing <strong id="tick-housing">86.8%</strong></a>
      <a class="pulse-item" href="/spend/"><span class="pillar-dot" style="background:var(--pillar-spend)"></span>Spend <strong id="tick-spend">A$5.97B</strong></a>
      <a class="pulse-item" href="/health/"><span class="pillar-dot" style="background:var(--pillar-health)"></span>ED &le;4h <strong id="tick-health">72.0%</strong></a>
      <a class="pulse-item" href="/cost/"><span class="pillar-dot" style="background:var(--pillar-cost)"></span>Energy <strong id="tick-cost">A$16/yr</strong></a>
      <a class="pulse-item" href="/environment/"><span class="pillar-dot" style="background:var(--pillar-environment)"></span>PM2.5 <strong id="tick-env">27,151 t</strong></a>
      <a class="pulse-item" href="/impact/"><span class="pillar-dot" style="background:var(--pillar-impact)"></span>QLAR <strong id="tick-impact">3.14B/yr</strong></a>
    </div>
  </div>
  <header class="masthead">
    <div class="mast-top">
      <div class="mast-id">
        <a class="mast-wordmark" href="/">Open Record<span class="mast-dot">.</span></a>
        <span class="mast-deck">Australian public data &amp; records</span>
      </div>
      <div class="mast-controls">
        <button type="button" class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode">Dark</button>
        <button type="button" class="nav-toggle" id="nav-toggle" aria-controls="mast-nav" aria-expanded="false">Menu</button>
      </div>
    </div>
    <div class="mast-bar">
      <nav class="mast-nav" id="mast-nav" aria-label="Primary sections">
        ${navHtml}
      </nav>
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
            <li><a href="/dispatches/">Flagship Investigations &amp; Dispatches</a></li>
            <li><a href="/foi/">Freedom of Information &amp; ANAO Audits</a></li>
            <li><a href="/housing/">Housing Approvals &amp; Council Backlogs</a></li>
            <li><a href="/spend/">AusTender Spending &amp; Political Donors</a></li>
            <li><a href="/health/">Public Hospital Waits (AIHW)</a></li>
            <li><a href="/cost/">Cost of Living (CDR, AEMO, Fuel)</a></li>
            <li><a href="/environment/">Industrial Pollution (NPI)</a></li>
            <li><a href="/crosslinks/">Cross-Dataset Investigations</a></li>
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

  ${extraBodyEnd}
  <script type="module" src="/js/core.js?v=25"></script>
  ${script ? `<script type="module" src="/js/${script}?v=25"></script>` : ''}
</body>
</html>
`;
}

/* ── PAGE BODIES ── */

const HOME_BODY = `
    <div class="wrap front-main" style="padding-top:1.35rem;padding-bottom:1.6rem;">
      <section class="ql-wip-cover theme-home home-hero-cover" aria-label="Featured Open Archive Cover">
        <a href="/foi/" class="ql-wip-art" style="display:block;text-decoration:none;" aria-label="Open the FOI and Audit Desk">
          <img src="/assets/home-cover-banner.jpg" alt="Woodcut panorama of Australian civic institutions — Parliament House, archival cabinet with owl, Victorian terraces, open public ledger on a lectern, civic clocktower, power pylons, and eucalyptus trees" fetchpriority="high">
        </a>
        <div class="ql-wip-plate">
          <h1 class="home-hero-h1"><a href="/foi/">Every verified table released under Australian FOI, searchable in one register.</a></h1>
          <p class="ql-wip-byline"><strong>Featured Open Archive · Commonwealth FOI &amp; Audits</strong> &nbsp;·&nbsp; <span id="fp-foi-datasets">5,723</span> verified datasets &nbsp;·&nbsp; <span id="fp-foi-agencies">40</span> agencies &nbsp;·&nbsp; <span id="fp-foi-facts">223,161</span> facts</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Thousands of statistical spreadsheets buried inside agency disclosure-log PDFs — extracted, checked against source text and arithmetic, summarised in plain English, and paired with 43 years of OAIC secrecy statistics and ANAO performance audits.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: OAIC · ANAO · 40 Agency Disclosure Logs &nbsp;·&nbsp; Updated <span id="fp-foi-updated">live via R2</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="/foi/">Open the FOI &amp; Audit Desk &rarr;</a>
              <a class="ql-wip-btn ql-wip-btn-ghost" href="/foi/#datasets">Search Verified CSVs</a>
            </div>
          </div>
        </div>
      </section>

      <section class="cover-grid" style="margin-top:1.65rem;" aria-label="Lead FOI chart and live national index">
        <div class="cover-lead">
          <div class="cover-chart-card" style="margin-top:0;">
            <div class="cover-chart-head">
              <p class="cover-chart-title" id="fp-chart-title">Commonwealth FOI requests &amp; public-interest filings (1982–2025)</p>
              <span class="cover-chart-tag" id="fp-chart-tag">42.3% public-interest refused</span>
            </div>
            <div class="cover-chart-svg" id="fp-foi-chart">
              <svg viewBox="0 0 640 132" role="img" aria-label="43-year Commonwealth FOI trend">
                <line x1="12" y1="22" x2="628" y2="22" stroke="var(--rule)" stroke-dasharray="2,3" />
                <line x1="12" y1="64" x2="628" y2="64" stroke="var(--rule)" stroke-dasharray="2,3" />
                <line x1="12" y1="106" x2="628" y2="106" stroke="var(--rule)" />
                <polyline fill="none" stroke="var(--pillar-foi)" stroke-width="2.2" points="12,92 85,84 165,78 245,74 325,68 405,60 485,48 565,36 628,28" />
                <polyline fill="none" stroke="var(--pillar-spend)" stroke-width="1.8" points="12,102 85,100 165,98 245,95 325,90 405,86 485,80 565,74 628,68" />
                <circle cx="628" cy="28" r="3.4" fill="var(--pillar-foi)" />
                <circle cx="628" cy="68" r="3" fill="var(--pillar-spend)" />
                <text x="12" y="122" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">1982–83</text>
                <text x="320" y="122" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">2003–04</text>
                <text x="628" y="122" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">2024–25</text>
              </svg>
            </div>
            <div class="cover-chart-foot">
              <span>Source: OAIC Annual &amp; Quarterly FOI Returns (data.gov.au)</span>
              <span>Blue: total requests · Vermilion: non-personal</span>
            </div>
          </div>

          <div class="cover-lead-ledger" style="margin-top:1.1rem;">
            <div>
              <div class="ll-num" id="fp-foi-datasets-2">5,723</div>
              <div class="ll-lbl">Verified stitched FOI datasets</div>
            </div>
            <div>
              <div class="ll-num" id="fp-foi-agencies-2">40</div>
              <div class="ll-lbl">Commonwealth agencies indexed</div>
            </div>
            <div>
              <div class="ll-num" id="fp-foi-facts-2">223,161</div>
              <div class="ll-lbl">Verified statistical facts</div>
            </div>
          </div>
        </div>

        <aside class="almanac-col" aria-label="Live national indicators">
          <h2 class="col-label">Live National Index <span>7 open feeds</span></h2>

          <a class="index-entry" href="/foi/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-foi);margin-right:0.35rem"></span>01 · FOI Secrecy</span><span class="index-stat" id="fp-idx-foi">42.3% refused</span></div>
            <span class="index-title">Public-interest FOI refusals hit multi-year high</span>
            <p class="index-dek">OAIC 2024–25 full-year &amp; 2025–26 Q1–Q3 agency scorecard across 228 Commonwealth bodies.</p>
          </a>

          <a class="index-entry" href="/housing/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-housing);margin-right:0.35rem"></span>02 · Housing Supply</span><span class="index-stat" id="fp-idx-housing">86.8% of 1.2M pace</span></div>
            <span class="index-title">National dwelling approvals vs 1.2M Accord target</span>
            <p class="index-dek">Official ABS monthly approvals by state plus 128 NSW councils' DA speeds and backlog.</p>
          </a>

          <a class="index-entry" href="/spend/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-spend);margin-right:0.35rem"></span>03 · Public Spending</span><span class="index-stat" id="fp-idx-spend">A$5.97B overruns</span></div>
            <span class="index-title">AusTender contract blowouts &amp; AEC donor links</span>
            <p class="index-dek">Tracking federal contract cost increases and cross-matching suppliers against political party returns.</p>
          </a>

          <a class="index-entry" href="/health/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-health);margin-right:0.35rem"></span>04 · Public Hospitals</span><span class="index-stat" id="fp-idx-health">72.0% ED within 4h</span></div>
            <span class="index-title">Emergency crowding &amp; elective surgery waits</span>
            <p class="index-dek">AIHW MyHospitals benchmark across 351 public hospitals and 11 surgical procedures.</p>
          </a>

          <a class="index-entry" href="/cost/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-cost);margin-right:0.35rem"></span>05 · Cost of Living</span><span class="index-stat" id="fp-idx-cost">Standing-offer tax</span></div>
            <span class="index-title">Ad-free CDR mortgages, savings cliffs &amp; NEM power</span>
            <p class="index-dek">Direct Consumer Data Right banking &amp; energy rates plus 5-minute AEMO wholesale prices.</p>
          </a>

          <a class="index-entry" href="/environment/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-environment);margin-right:0.35rem"></span>06 · Environment</span><span class="index-stat" id="fp-idx-env">27,151 t PM2.5</span></div>
            <span class="index-title">Industrial air &amp; heavy-metal emissions by postcode</span>
            <p class="index-dek">National Pollutant Inventory across 2,514 facilities and 923 Australian postcodes.</p>
          </a>

          <a class="index-entry" href="/impact/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-impact);margin-right:0.35rem"></span>07 · Global &amp; AU Impact</span><span class="index-stat" id="fp-idx-impact">3.14B QLAR/yr</span></div>
            <span class="index-title">43 global &amp; Australian issues ranked against replacement</span>
            <p class="index-dek">Interactive QLAR welfare ledger scoring deaths, illness/agony, and poverty on Important × Neglected × Tractable.</p>
          </a>
        </aside>
      </section>
    </div>

    <section class="insights-band" aria-label="What the latest public records show">
      <div class="wrap">
        <div class="insights-head">
          <h2>What the Latest Records Show — Key Signals</h2>
          <span>Auto-updated from official government APIs &amp; disclosure logs</span>
        </div>
        <div class="insights-grid">
          <a class="insight-card" href="/health/" style="--card-pillar:var(--pillar-health)">
            <div class="insight-top"><span class="insight-num">01 · PUBLIC HOSPITALS</span><span class="insight-stat" id="ins-health-stat">32% ED &le;4h</span></div>
            <h3 id="ins-health-title">Major emergency departments remain well below the 4-hour benchmark</h3>
            <p id="ins-health-dek">Comparing all 351 Australian public hospitals on ED throughput, admitted patient bed-block, and Category 3 elective surgery queues.</p>
            <div class="insight-bar-wrap">
              <div class="insight-bar-track"><div class="insight-bar-fill" id="ins-health-bar" style="width:72%"></div></div>
              <div class="insight-foot"><span>AIHW MyHospitals</span><strong>Inspect 351 hospitals &rarr;</strong></div>
            </div>
          </a>

          <a class="insight-card" href="/housing/" style="--card-pillar:var(--pillar-housing)">
            <div class="insight-top"><span class="insight-num">02 · HOUSING ACCORD</span><span class="insight-stat" id="ins-housing-stat">86.8% of pace</span></div>
            <h3 id="ins-housing-title">National dwelling approvals trail the 240,000/yr Housing Accord run-rate</h3>
            <p id="ins-housing-dek">Monthly ABS building approvals tracked directly against the 1.2-million 5-year target alongside live NSW council DA determination times.</p>
            <div class="insight-bar-wrap">
              <div class="insight-bar-track"><div class="insight-bar-fill" id="ins-housing-bar" style="width:87%"></div></div>
              <div class="insight-foot"><span>ABS BA_GCCSA · NSW DA</span><strong>Explore 128 councils &rarr;</strong></div>
            </div>
          </a>

          <a class="insight-card" href="/spend/" style="--card-pillar:var(--pillar-spend)">
            <div class="insight-top"><span class="insight-num">03 · PUBLIC SPENDING</span><span class="insight-stat" id="ins-spend-stat">A$5.97B overruns</span></div>
            <h3 id="ins-spend-title">Amended federal contracts add billions above original signed values</h3>
            <p id="ins-spend-dek">AusTender OCDS amendment chains ranked by dollar and percentage blowout and cross-matched by legal entity against six years of AEC donor returns.</p>
            <div class="insight-bar-wrap">
              <div class="insight-bar-track"><div class="insight-bar-fill" id="ins-spend-bar" style="width:68%"></div></div>
              <div class="insight-foot"><span>AusTender OCDS · AEC</span><strong>Inspect top blowouts &rarr;</strong></div>
            </div>
          </a>
        </div>
      </div>
    </section>

    <div class="wrap front-main" style="padding-top:0.5rem">

      <div class="section-rule-head">
        <h2>Original Data Dispatches</h2>
        <a href="/dispatches/" style="color:var(--ink);font-weight:600;text-decoration:none;">All 10 Investigations &rarr;</a>
      </div>

      <section class="desk-trio dispatch-front-trio" aria-label="Featured Open Record Dispatches">
        <article class="desk-col">
          <a href="/dispatches/medicare-bulk-billing-one-year/" class="plate-wrap" aria-label="Read One Year of Universal Bulk Billing">
            <img class="plate-img" src="/assets/desk-health.jpg?v=2" alt="Woodcut editorial illustration of an Australian public hospital clock tower and waiting room" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-health)">Dispatch 09 · Medicare Bulk Billing (506 LGAs)</span>
          <h3><a href="/dispatches/medicare-bulk-billing-one-year/">One Year of Universal Bulk Billing: +9M Visits, +A$1.41B — and a 49-Point Divide</a></h3>
          <p>513 months of AIHW data (1984–Oct 2026) track the November 2025 reform: working-age rates jumped +8.9 pp at A$157/added visit, while ACT &amp; inner suburbs barely moved.</p>
          <div class="desk-foot"><span>6 min read · 506 councils</span><strong>Read dispatch &rarr;</strong></div>
        </article>

        <article class="desk-col">
          <a href="/dispatches/australia-charity-tax-subsidy/" class="plate-wrap" aria-label="Read The A$3.68 Billion Charity Tax Subsidy">
            <img class="plate-img" src="/assets/desk-impact.jpg?v=2" alt="Woodcut editorial illustration of four figures ascending toward a sunlit replacement horizon" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-impact)">Dispatch 07 · ATO Tax Expenditures × Charities</span>
          <h3><a href="/dispatches/australia-charity-tax-subsidy/">The A$3.68 Billion Charity Tax Subsidy</a></h3>
          <p>6.1% of taxpayers capture 52.4% of personal gift rebates, 147 mega-charities collect A$1.82B in cash franking refunds, and wealthy family foundations send 1.3% abroad.</p>
          <div class="desk-foot"><span>6 min read · ATO 2023–24</span><strong>Read dispatch &rarr;</strong></div>
        </article>

        <article class="desk-col">
          <a href="/dispatches/nsw-schools-industrial-pollution/" class="plate-wrap" aria-label="Read 42,564 NSW Public Schoolchildren Near Industrial Polluters">
            <img class="plate-img" src="/assets/desk-environment.jpg?v=2" alt="Woodcut editorial illustration of industrial smokestacks and mine strata" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-environment)">Dispatch 08 · Schools × Industrial Pollution</span>
          <h3><a href="/dispatches/nsw-schools-industrial-pollution/">42,564 NSW Schoolchildren Attend School Within 10 km of a Top-300 Polluter</a></h3>
          <p>Joining all 2,210 NSW public schools against 2024–25 NPI emissions reveals a 4.5× socio-economic exposure gap across Port Kembla, Tomago, Eraring, and Muswellbrook.</p>
          <div class="desk-foot"><span>5 min read · 2,210 schools</span><strong>Read dispatch &rarr;</strong></div>
        </article>
      </section>

      <div class="note-strip" style="margin-top:-0.4rem;margin-bottom:2.1rem;display:flex;flex-wrap:wrap;gap:0.55rem 1.4rem;align-items:center;">
        <strong>More Dispatches:</strong>
        <a href="/dispatches/accountability-triangle-donors-contracts-tax/">10 · Donors × Contracts × A$0 Tax</a>
        <a href="/dispatches/australia-charity-giving-acnc/">06 · Where A$14.2B in Charity Donations Go</a>
        <a href="/dispatches/australia-aid-vs-health-qlar/">05 · A$55k vs A$135: Aid vs Health (QLAR)</a>
        <a href="/dispatches/nsw-rent-surge-bond-claims/">04 · The Bond Divide (1.03M Leases)</a>
        <a href="/dispatches/industrial-pollution-deaths/">01 · Industrial Death Toll (~920/yr)</a>
      </div>

      <div class="section-rule-head">
        <h2>Accountability &amp; Public Institutions</h2>
        <span>Primary government records · CSV downloads</span>
      </div>

      <section class="desk-trio">
        <article class="desk-col">
          <a href="/foi/" class="plate-wrap" aria-label="FOI & Audits Desk">
            <img class="plate-img" src="/assets/desk-foi.jpg?v=2" alt="Woodcut editorial illustration of locked archival cabinets unlocked to reveal public statistical tables and an alert owl" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-foi)">Freedom of Information</span>
          <h3><a href="/foi/">FOI Commons &amp; Agency Secrecy</a></h3>
          <p>Compare public-interest refusal rates, late decisions, and FOI charges across 228 agencies, inspect 5,723 verified tables extracted from FOI PDFs, and browse ANAO performance audits.</p>
          <div class="desk-foot"><span>OAIC · ANAO · 40 logs</span><strong id="fp-foi-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/spend/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-spend.jpg?v=2" alt="Woodcut editorial illustration of a signed contract chained to escalating stacks of ledgers and coin towers" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-spend)">Public Spending</span>
          <h3><a href="/spend/">AusTender Blowouts &amp; Political Donors</a></h3>
          <p>Amended Commonwealth contracts ranked by dollar and percentage cost overrun, alongside exact legal-name cross-links to six years of AEC political party return receipts.</p>
          <div class="desk-foot"><span>AusTender OCDS · AEC</span><strong id="fp-spend-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/housing/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-housing.jpg?v=2" alt="Woodcut editorial illustration of a crane hoisting terraced houses past a tower of planning blueprints" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-housing)">Housing Supply</span>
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
            <img class="plate-img" src="/assets/desk-health.jpg?v=2" alt="Woodcut editorial illustration of a public hospital clock tower, waiting queue, and sunlit ward doorway" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-health)">Hospitals</span>
          <h3><a href="/health/">Public Hospital Wait Finder</a></h3>
          <p>Compare emergency department 4-hour performance, admitted patient bed-block, and Category 3 elective surgery waits across 351 Australian public hospitals.</p>
          <div class="desk-foot"><span>AIHW MyHospitals</span><strong id="fp-health-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/cost/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-cost.jpg?v=2" alt="Woodcut editorial illustration of a bank vault cliff, high-voltage power pylons, pressure dial, and scales" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-cost)">Cost of Living</span>
          <h3><a href="/cost/">Banking, Energy &amp; Wholesale Power</a></h3>
          <p>Ad-free tables straight from the Consumer Data Right API: variable mortgage rates across 101 banks, savings-account bonus cliffs, retail energy plans, and 5-minute AEMO NEM prices.</p>
          <div class="desk-foot"><span>CDR · AEMO · FuelWatch</span><strong id="fp-cost-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/environment/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-environment.jpg?v=2" alt="Woodcut editorial illustration of industrial smokestacks and mine strata transitioning to native Australian eucalyptus trees" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-environment)">Environment</span>
          <h3><a href="/environment/">Industrial Pollution by Postcode</a></h3>
          <p>Look up fine particulate matter (PM2.5), sulfur dioxide, nitrogen oxides, lead, and mercury reported by 2,514 industrial sites across 923 Australian postcodes.</p>
          <div class="desk-foot"><span>DCCEEW · NPI</span><strong id="fp-env-foot">Live</strong></div>
        </article>
      </section>

      <div class="section-rule-head">
        <h2>Cross-Dataset Investigations &amp; Cause Prioritization</h2>
        <span>Original live joins across Australian &amp; global public records</span>
      </div>

      <section class="impact-feature" style="background:#806686;margin-bottom:1.5rem;" aria-label="Desk 08 Cross-Dataset Investigations feature">
        <a href="/crosslinks/" class="impact-feature-art" style="background:#806686;" aria-label="Open Desk 08 Cross-Dataset Investigations">
          <img src="/assets/desk-crosslinks.jpg" alt="Woodcut editorial illustration linking an archival ledger, terraced house, hospital clocktower, and industrial smokestacks with dashed survey lines" loading="lazy">
        </a>
        <div class="impact-feature-plate" style="background:#F2E2B8;">
          <span class="impact-feature-kicker">Desk 08 · Original Live Cross-Joins</span>
          <h3><a href="/crosslinks/">Connecting Housing, Hospitals, Pollution &amp; Secrecy</a></h3>
          <hr class="ql-wip-rule">
          <p class="impact-feature-dek">Four live cross-dataset joins nobody else in Australia maintains: NSW housing pipelines vs overcrowded EDs (ρ = −0.52), 68 hospitals near top industrial polluters, agency FOI secrecy vs AusTender blowouts, and 2024–25 ATO Corporate Tax × Contractors &amp; Polluters.</p>
          <hr class="ql-wip-rule">
          <div class="impact-feature-meta">
            <span>AIHW × NSW DA × NPI × OAIC × AusTender × ATO</span>
            <strong>4 live cross-joins</strong>
          </div>
          <a class="ql-wip-btn" href="/crosslinks/">Explore Cross-Links &rarr;</a>
        </div>
      </section>

      <section class="impact-feature" aria-label="Desk 07 Impact Ledger feature">
        <a href="/impact/" class="impact-feature-art" aria-label="Open Desk 07 Impact Ledger">
          <img src="/assets/desk-impact.jpg?v=2" alt="Woodcut editorial illustration of four figures ascending from hardship to a sunlit replacement-level horizon" loading="lazy">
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

      <section class="wip-utility" aria-label="Editorial independence and open data provenance">
        <svg class="wip-utility-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <rect x="8" y="10" width="48" height="44" />
          <line x1="8" y1="20" x2="56" y2="20" />
          <line x1="22" y1="20" x2="22" y2="54" />
          <line x1="28" y1="30" x2="48" y2="30" />
          <line x1="28" y1="38" x2="44" y2="38" />
          <line x1="28" y1="46" x2="48" y2="46" />
          <circle cx="15" cy="15" r="1.5" fill="currentColor" />
          <circle cx="21" cy="15" r="1.5" fill="currentColor" />
        </svg>
        <div>
          <h2>Primary public records — zero ads, zero paywalls, zero affiliate bias.</h2>
          <p>Every desk on Open Record rebuilds automatically from official Australian government APIs, disclosure logs, and peer-reviewed global datasets, with direct links back to every source document and downloadable CSV/JSON.</p>
        </div>
        <div class="wip-utility-actions">
          <a class="btn-wip-outline" href="/about/">Methodology &amp; Sources &rarr;</a>
          <a class="btn-wip-outline" href="https://x.com/openrecordau" target="_blank" rel="noopener">Follow @openrecordau</a>
        </div>
      </section>
    </div>
`;

const FOI_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-foi">
        <div class="ql-wip-art">
          <img src="/assets/desk-foi-banner.jpg" alt="Woodcut editorial illustration of chained archival cabinets unlocked to reveal statistical tables and a perched owl" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Freedom of Information &amp; Audit Desk</h1>
          <p class="ql-wip-byline"><strong>Desk 01 · Commonwealth Transparency</strong> &nbsp;·&nbsp; 228 Agencies &nbsp;·&nbsp; 5,723 Verified FOI Tables</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Official OAIC agency secrecy metrics, 5,723 verified statistical tables extracted from Commonwealth FOI disclosure logs, and recent ANAO performance audits.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: OAIC · ANAO · 40 Agency Logs &nbsp;·&nbsp; Snapshot: <span id="foi-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#foi-tabs">Explore Scorecard &amp; CSVs &darr;</a>
            </div>
          </div>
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

      <section class="desk-findings" style="--desk-pillar:var(--pillar-foi)" aria-label="Key FOI findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from OAIC &amp; FOI Commons</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Highest Secrecy Rate</div><p class="finding-v" id="foi-find-1">Loading agency refusal rankings…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Late Decisions &amp; Volume</div><p class="finding-v" id="foi-find-2">Loading statutory turnaround data…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Latest ANAO Audit</div><p class="finding-v" id="foi-find-3">Loading Auditor-General releases…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="foi-tabs" role="tablist" aria-label="FOI Desk views">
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

        <div class="view-toggle-bar" role="group" aria-label="OAIC table view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-fview="overview" aria-pressed="true">Overview &amp; Refusals</button>
          <button type="button" class="ctl-btn" data-fview="exemptions" aria-pressed="false">Secrecy Exemptions (s34 / s47C) &amp; Cost</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="oaic-search" type="search" placeholder="Filter agency or portfolio…">
          <button type="button" class="ctl-btn" data-period="2024-25" aria-pressed="true">FY 2024–25</button>
          <button type="button" class="ctl-btn" data-period="ytd" aria-pressed="false">2025–26 Q1–Q3 YTD</button>
          <span class="ctl-count" id="oaic-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="oaic-table">
            <thead id="oaic-thead"></thead>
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
      <header class="ql-wip-cover theme-housing">
        <div class="ql-wip-art">
          <img src="/assets/desk-housing-banner.jpg" alt="Woodcut editorial illustration of a tower of blueprints beside a crane hoisting terraced houses toward a dotted target line" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Housing Supply &amp; Council Backlogs</h1>
          <p class="ql-wip-byline"><strong>Desk 02 · Housing &amp; Planning</strong> &nbsp;·&nbsp; National 1.2M Accord Tracker &nbsp;·&nbsp; 128 NSW Councils</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Official ABS national dwelling approvals measured against the 1.2-million Housing Accord target, paired with live NSW council DA turnaround speeds and pending backlogs.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: ABS BA_GCCSA · NSW OnlineDA API &nbsp;·&nbsp; Snapshot: <span id="housing-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#housing-tabs">Inspect Accord &amp; Councils &darr;</a>
            </div>
          </div>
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

      <section class="desk-findings" style="--desk-pillar:var(--pillar-housing)" aria-label="Key housing findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from ABS &amp; NSW OnlineDA</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · National Accord Pace</div><p class="finding-v" id="housing-find-1">Loading ABS national pace…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Slowest Council DA Wait</div><p class="finding-v" id="housing-find-2">Loading NSW council turnaround times…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Biggest Pending Backlog</div><p class="finding-v" id="housing-find-3">Loading pending dwelling queues…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="housing-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-abs" data-tab="national">1. National 1.2M Target (ABS)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-rents" data-tab="rents">2. Signed Rents &amp; Bond Disputes (NSW &amp; VIC)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-councils" data-tab="councils">3. NSW Council DA League Table (128)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-major" data-tab="major">4. Major NSW Projects</button>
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

      <section id="panel-rents" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Actual signed leases — not asking prices:</strong> Built directly from official statutory rental bond registries — <strong>NSW Fair Trading</strong> (801,466 bond lodgements across 2021, 2025 &amp; Jun–Nov 2026 + 229,591 Q1–Q3 2026 bond refunds) and <strong>Homes Victoria RTBA</strong> (26 years of moving annual suburb median rents through Jun 2026).
        </div>

        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Signed rents headline metrics">
          <div class="stat-cell">
            <div class="stat-k">NSW Median Signed Rent</div>
            <div class="stat-v is-bad" id="kpi-r-nsw">—</div>
            <div class="stat-sub" id="kpi-r-nsw-sub">Loading NSW Fair Trading…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Metro Melbourne Median</div>
            <div class="stat-v is-accent" id="kpi-r-vic">—</div>
            <div class="stat-sub" id="kpi-r-vic-sub">Loading Homes Victoria…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">NSW Landlord Bond Claims</div>
            <div class="stat-v" id="kpi-r-claim">—</div>
            <div class="stat-sub" id="kpi-r-claim-sub">Share of Q1–Q3 2026 refunds with agent claim</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">NSW Median Tenancy Stay</div>
            <div class="stat-v" id="kpi-r-stay">—</div>
            <div class="stat-sub" id="kpi-r-stay-sub">Typical tenancy length before refund</div>
          </div>
        </section>

        <figure class="figure-block" style="margin-bottom:1.25rem;">
          <figcaption class="figure-head">
            <h2 class="figure-title">26 Years of Signed Victorian Rents — Metro Melbourne vs Regional Victoria (2000–2026)</h2>
            <p class="figure-sub">Moving annual median weekly rent (All Properties) from official Homes Victoria RTBA quarterly records — showing the flat 2019–2021 pause followed by the post-2021 surge.</p>
          </figcaption>
          <div class="figure-svg-wrap" id="rent-vic-chart"></div>
          <div class="figure-foot">
            <span>Source: Homes Victoria Rental Report (RTBA, Mar 2000 – Jun 2026)</span>
            <span id="rent-vic-foot">146 Victorian suburbs &amp; regional towns tracked</span>
          </div>
        </figure>

        <div class="view-toggle-bar" role="group" aria-label="Rental dataset view">
          <span class="view-toggle-lbl">Dataset:</span>
          <button type="button" class="ctl-btn" data-rview="nsw_rents" aria-pressed="true">NSW Signed Rents by Postcode (2021–2026)</button>
          <button type="button" class="ctl-btn" data-rview="nsw_disputes" aria-pressed="false">NSW Landlord Bond Claims &amp; Stay</button>
          <button type="button" class="ctl-btn" data-rview="vic_suburbs" aria-pressed="false">Victoria Suburb Rents (Jun 2026)</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="rent-search" type="search" placeholder="Search postcode, suburb, or region (e.g. 2026, Bondi, Parramatta, Docklands)…">
          <span class="ctl-count" id="rent-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="rent-table">
            <thead id="rent-thead"></thead>
            <tbody id="rent-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-councils" class="tab-panel" role="tabpanel" hidden>
        <div class="view-toggle-bar" role="group" aria-label="Council table view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-hview-c="speed" aria-pressed="true">Approvals &amp; Speed</button>
          <button type="button" class="ctl-btn" data-hview-c="backlog" aria-pressed="false">Backlog Queue Age &amp; Refusals</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="councils-search" type="search" placeholder="Search NSW council…">
          <span class="ctl-count" id="councils-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="councils-table">
            <thead id="councils-thead"></thead>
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
      <header class="ql-wip-cover theme-spend">
        <div class="ql-wip-art">
          <img src="/assets/desk-spend-banner.jpg" alt="Woodcut editorial illustration of a signed contract chained to escalating stacks of ledgers, coin towers, and parliament columns" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Public Spending &amp; Political Donors</h1>
          <p class="ql-wip-byline"><strong>Desk 03 · Federal Procurement &amp; Political Finance</strong> &nbsp;·&nbsp; AusTender OCDS × AEC Cross-Link</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Commonwealth AusTender contract amendments ranked by cost increase, cross-linked against six financial years of AEC political party return receipts.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: AusTender OCDS API · AEC Transparency Register &nbsp;·&nbsp; Snapshot: <span id="spend-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#spend-tabs">Inspect Blowouts &amp; Donors &darr;</a>
            </div>
          </div>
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

      <section class="desk-findings" style="--desk-pillar:var(--pillar-spend)" aria-label="Key spending findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from AusTender OCDS &amp; AEC</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Single Largest Blowout</div><p class="finding-v" id="spend-find-1">Loading top contract overrun…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Top Donor-Contractor Match</div><p class="finding-v" id="spend-find-2">Loading AEC corporate cross-links…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Consultancy Amendments</div><p class="finding-v" id="spend-find-3">Loading consultancy share…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="spend-tabs" role="tablist">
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
                <th data-sort="supplier" data-default-dir="asc" data-tip="Contracted supplier, Commonwealth buyer agency, and AusTender CN link.">Supplier, Agency &amp; Contract</th>
                <th class="num" data-sort="original_aud" data-tip="Initial signed value on the first AusTender Contract Notice.">Original</th>
                <th class="num" data-sort="final_aud" data-tip="Total contract value after all subsequent AusTender amendments.">Latest Value</th>
                <th class="num" data-sort="overrun_aud" data-tip="Dollar increase between the original signed contract and latest amended total.">Cost Increase</th>
                <th class="num" data-sort="overrun_pct" data-tip="Percentage increase above the original signed contract value.">Increase %</th>
                <th class="num" data-sort="n_amendments" data-tip="Total number of published contract amendment notices in this chain.">Amends</th>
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
      <header class="ql-wip-cover theme-health">
        <div class="ql-wip-art">
          <img src="/assets/desk-health-banner.jpg" alt="Woodcut editorial illustration of an Australian public hospital clock tower, waiting queue along a colonnade, and sunlit ward door" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Australian Public Hospital Wait Finder</h1>
          <p class="ql-wip-byline"><strong>Desk 04 · Public Health Systems</strong> &nbsp;·&nbsp; 663 Public Hospitals &nbsp;·&nbsp; 18 AIHW Metrics &nbsp;·&nbsp; 11 Surgical Procedures</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Hospital volume (admissions, ED visits &amp; elective surgeries), emergency 4-hour &amp; 90th-percentile waits, Category 1–3 surgery delays, Golden Staph infections, hand hygiene, and cost efficiency across Australia’s public hospitals.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Source: AIHW MyHospitals Public API &nbsp;·&nbsp; Snapshot: <span id="health-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#health-tabs">Search Public Hospitals &darr;</a>
            </div>
          </div>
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

      <section class="desk-findings" style="--desk-pillar:var(--pillar-health)" aria-label="Key hospital findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from AIHW MyHospitals</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Lowest Major ED Rate</div><p class="finding-v" id="health-find-1">Loading emergency throughput…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Severe Bed-Block</div><p class="finding-v" id="health-find-2">Loading admitted patient wait times…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Longest Surgery Queue</div><p class="finding-v" id="health-find-3">Loading elective procedure waits…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="health-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-hospitals" data-tab="hospitals">1. Hospital Explorer (663)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-procedures" data-tab="procedures">2. Elective Surgery by Procedure</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-bulk-billing" data-tab="bulk-billing">3. GP Bulk Billing by Council (506)</button>
      </div>

      <div id="health-status" class="desk-status"></div>

      <section id="panel-hospitals" class="tab-panel" role="tabpanel">
        <div class="view-toggle-bar" role="group" aria-label="Hospital table metric view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-hview="overview" aria-pressed="true">Overview &amp; Size</button>
          <button type="button" class="ctl-btn" data-hview="ed" aria-pressed="false">Emergency Crowding (P90)</button>
          <button type="button" class="ctl-btn" data-hview="surgery" aria-pressed="false">Elective Surgery (Cat 1–3)</button>
          <button type="button" class="ctl-btn" data-hview="safety" aria-pressed="false">Safety &amp; Cost (AIHW)</button>
          <span class="view-toggle-hint">Hover any column header for definition · Click any row for all 18 metrics</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="health-search" type="search" placeholder="Search hospital or health network…">
          <select class="ctl-select" id="health-state" aria-label="Filter by state"><option value="">All states</option></select>
          <select class="ctl-select" id="health-peer" aria-label="Filter by peer group"><option value="">All peer groups</option></select>
          <span class="ctl-count" id="health-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="health-table">
            <thead id="health-thead"></thead>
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
                <th data-tip="Elective surgery procedure or clinical urgency category tracked by AIHW.">Procedure / Urgency Category</th>
                <th class="num" data-tip="Number of Australian public hospitals reporting median waits for this procedure.">Hospitals Reporting</th>
                <th class="num" data-tip="Typical (median) wait time in days across reporting public hospitals.">National Median</th>
                <th class="num" data-tip="Highest single-hospital median wait recorded nationally for this procedure.">Longest Hospital Median</th>
              </tr>
            </thead>
            <tbody id="proc-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-bulk-billing" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>AIHW Medicare GP Bulk Billing (506 Australian Councils · through Oct 2026):</strong> Track every Local Government Area's bulk-billing rate one year after the November 2025 universal bulk-billing expansion (+5.8 pp nationally to <strong>83.6%</strong>; +8.9 pp for ages 16–64; +A$1.41B in extra incentives). Read <a href="/dispatches/medicare-bulk-billing-one-year/">Dispatch 09 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Medicare bulk billing headline metrics">
          <div class="stat-cell">
            <div class="stat-k">National GP Rate</div>
            <div class="stat-v is-accent" id="kpi-bb-rate">—</div>
            <div class="stat-sub" id="kpi-bb-rate-sub">Loading AIHW monthly data…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Working-Age (16–64)</div>
            <div class="stat-v is-good" id="kpi-bb-adult">—</div>
            <div class="stat-sub" id="kpi-bb-adult-sub">Post-Nov 2025 rebound</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Added Incentive Spend</div>
            <div class="stat-v is-bad" id="kpi-bb-inc">—</div>
            <div class="stat-sub" id="kpi-bb-inc-sub">Extra 12m cost vs prior year</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Extra Cost / Added Visit</div>
            <div class="stat-v" id="kpi-bb-marg">—</div>
            <div class="stat-sub" id="kpi-bb-marg-sub">Inframarginal subsidy ratio</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Bulk billing quick filter">
          <span class="view-toggle-lbl">Filter:</span>
          <button type="button" class="ctl-btn" data-bb-mode="all" aria-pressed="true">All Councils (506)</button>
          <button type="button" class="ctl-btn" data-bb-mode="deserts" aria-pressed="false">Major Deserts (&lt;65%)</button>
          <button type="button" class="ctl-btn" data-bb-mode="jumpers" aria-pressed="false">Biggest Jumpers (+10 pp)</button>
          <span class="view-toggle-hint">Source: AIHW Monthly Medicare Data (Oct 2026)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="bb-search" type="search" placeholder="Search council / LGA or state (e.g. Subiaco, Bendigo, Fairfield, Darwin)…">
          <select class="ctl-select" id="bb-state" aria-label="Filter by state"><option value="">All states</option></select>
          <span class="ctl-count" id="bb-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="bb-table">
            <thead>
              <tr>
                <th data-sort="lga" data-default-dir="asc" data-tip="Australian Local Government Area (council) and state/territory.">Council (LGA) &amp; State</th>
                <th class="num" data-sort="rate_latest_pct" data-default-dir="asc" data-tip="Share of all GP attendances bulk billed in October 2026 (service date).">Oct 2026 %</th>
                <th class="num" data-sort="rate_oct25_pct" data-default-dir="asc" data-tip="Share of GP attendances bulk billed in October 2025 (final month before the Nov 2025 expansion).">Oct 2025 %</th>
                <th class="num" data-sort="delta_12m_pp" data-tip="12-month percentage-point change from October 2025 to October 2026.">12m Jump</th>
                <th class="num" data-sort="rate_16_64_pct" data-default-dir="asc" data-tip="Working-age adult (16–64) GP bulk-billing rate in October 2026.">Ages 16–64</th>
                <th class="num" data-sort="bb_services_12m" data-tip="Total bulk-billed GP attendances delivered over the 12 months Nov 2025–Oct 2026.">12m BB Visits</th>
              </tr>
            </thead>
            <tbody id="bb-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const COST_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-cost">
        <div class="ql-wip-art">
          <img src="/assets/desk-cost-banner.jpg" alt="Woodcut editorial illustration of a bank vault door on a cliff, electricity pylons with oscillating waves, pressure dial, and scales" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Ad-Free Cost of Living Register</h1>
          <p class="ql-wip-byline"><strong>Desk 05 · Consumer Data Right &amp; Energy</strong> &nbsp;·&nbsp; Zero Affiliate Links &nbsp;·&nbsp; Live AEMO &amp; CDR APIs</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Zero affiliate links or paid placements. Variable mortgages, savings bonus cliffs, retail energy standing-offer taxes, live AEMO 5-minute NEM wholesale power, and WA FuelWatch.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: CDR Banking &amp; Energy · AEMO · FuelWatch &nbsp;·&nbsp; Snapshot: <span id="cost-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#cost-tabs">Compare Live Rates &darr;</a>
            </div>
          </div>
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

      <section class="desk-findings" style="--desk-pillar:var(--pillar-cost)" aria-label="Key cost of living findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from CDR Banking, Energy &amp; AEMO</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Lowest Variable Mortgage</div><p class="finding-v" id="cost-find-1">Loading CDR mortgage rates…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Steepest Savings Cliff</div><p class="finding-v" id="cost-find-2">Loading savings bonus hoops…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Energy Standing-Offer Gap</div><p class="finding-v" id="cost-find-3">Loading retail energy plans…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="cost-tabs" role="tablist">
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
                <th data-sort="brand" data-default-dir="asc" data-tip="Authorised bank or lender publishing live rates via the Australian Consumer Data Right (CDR) API.">Lender &amp; Lowest OO P&amp;I Variable</th>
                <th class="num" data-sort="var_rate_pct" data-default-dir="asc" data-tip="Lowest advertised owner-occupier principal-and-interest variable home loan rate.">Variable</th>
                <th class="num" data-sort="comp_rate_pct" data-default-dir="asc" data-tip="Statutory comparison rate combining interest rate plus standard upfront and ongoing fees.">Comparison</th>
                <th class="num" data-sort="fixed_2y_pct" data-default-dir="asc" data-tip="Lowest 2-year fixed owner-occupier P&amp;I rate published by this lender.">2y Fixed</th>
                <th data-sort="lvr_hint" data-default-dir="asc" data-tip="Maximum Loan-to-Value Ratio tier required to qualify for this headline rate (e.g. ≤60% LVR needs 40% deposit).">LVR Hint</th>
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
      <header class="ql-wip-cover theme-environment">
        <div class="ql-wip-art">
          <img src="/assets/desk-environment-banner.jpg" alt="Woodcut editorial illustration of industrial smokestacks and layered mine strata transitioning into Australian eucalyptus trees" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Industrial Pollution &amp; Mortality Map</h1>
          <p class="ql-wip-byline"><strong>Desk 06 · Environmental Reporting</strong> &nbsp;·&nbsp; 2,514 NPI Facilities &nbsp;·&nbsp; 2,414 ABS SA2 Communities</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Official National Pollutant Inventory air emissions spatial-joined with ABS 2024 population to map estimated premature industrial PM2.5 mortality across Australia — plus postcode and facility lookup for PM2.5, SO&#8322;, NOx, lead, mercury, arsenic, and benzene.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: DCCEEW NPI &nbsp;·&nbsp; ABS 2024 SA2 ERP &nbsp;·&nbsp; WHO 2021 AQG &nbsp;·&nbsp; Updated: <span id="env-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#env-tabs">Explore Mortality Map &amp; Postcodes &darr;</a>
            </div>
          </div>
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
          <div class="stat-k">Est. Industrial Deaths / Yr</div>
          <div class="stat-v is-bad" id="kpi-e-mort">—</div>
          <div class="stat-sub" id="kpi-e-mort-sub">Loading spatial model…</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-environment)" aria-label="Key environment findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from DCCEEW NPI &amp; ABS 2024 ERP</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Estimated Premature Deaths</div><p class="finding-v" id="env-find-3">Loading calibrated mortality model…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Top PM2.5 Postcode</div><p class="finding-v" id="env-find-1">Loading postcode emissions…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Largest Single Toxin Emitter</div><p class="finding-v" id="env-find-2">Loading industrial facilities…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="env-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-mort" data-tab="mortality">1. Mortality &amp; Exposure Map</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-pc" data-tab="postcodes">2. By Postcode (Top 300)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-fac" data-tab="facilities">3. Industrial Facilities (300)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-nat" data-tab="national">4. National Pollutant Trends</button>
      </div>

      <div id="env-status" class="desk-status"></div>

      <section id="panel-mort" class="tab-panel" role="tabpanel">
        <div class="note-strip" id="env-mort-note">
          <strong>Calibrated Industrial PM2.5 Mortality Model:</strong> Combines all 2,098 active 2024/25 NPI air-emitting facilities (primary PM2.5 + secondary sulfate/nitrate from SO&#8322; and NOx) with official ABS 2024 SA2 population (27.19M people across 2,414 communities) using the WHO 2021 AQG log-linear dose-response (RR = 1.08 per 10 &micro;g/m&sup3;), calibrated so active post-Liddell coal power stations match ~665 deaths/yr (Ewald 2018 / <em>Lethal Power</em> 2020). <strong>Honest caveats:</strong> isotropic radial dispersion does not model hourly wind roses, stack exit height, or inversions (most sensitive for extreme close-range SO&#8322; emitters like Mount Isa); figures reflect <em>industrial NPI point sources only</em> and exclude road traffic, woodsmoke, and bushfires (which drive the rest of Australia's ~3,200+ total annual air-pollution deaths).
        </div>

        <div class="view-toggle-bar" role="group" aria-label="Map region zoom">
          <span class="view-toggle-lbl">Zoom:</span>
          <button type="button" class="ctl-btn" data-mzoom="all" aria-pressed="true">All Australia</button>
          <button type="button" class="ctl-btn" data-mzoom="nsw" aria-pressed="false">NSW · Hunter / Sydney</button>
          <button type="button" class="ctl-btn" data-mzoom="vic" aria-pressed="false">VIC · Latrobe / Melb</button>
          <button type="button" class="ctl-btn" data-mzoom="qld_se" aria-pressed="false">QLD · SE / Gladstone</button>
          <button type="button" class="ctl-btn" data-mzoom="mt_isa" aria-pressed="false">QLD · Mount Isa</button>
          <button type="button" class="ctl-btn" data-mzoom="wa" aria-pressed="false">WA · Perth / Collie</button>
          <button type="button" class="ctl-btn" data-mzoom="sa" aria-pressed="false">SA · Port Pirie</button>
        </div>

        <div class="view-toggle-bar" role="group" aria-label="Map view mode and overlays">
          <span class="view-toggle-lbl">Map View:</span>
          <button type="button" class="ctl-btn" data-mlayer="sources" aria-pressed="true">Primary Sources + Plumes</button>
          <button type="button" class="ctl-btn" data-mlayer="sa2" aria-pressed="false">Suburb Dots (SA2)</button>
          <button type="button" class="ctl-btn" data-mlayer="both" aria-pressed="false">Both</button>
          <button type="button" class="ctl-btn" id="env-hosp-toggle" aria-pressed="false" title="Overlay Australia's 663 public hospitals (AIHW MyHospitals) on the pollution map">+ Public Hospitals</button>
          <span class="view-toggle-lbl" id="env-metric-lbl" style="margin-left:0.5rem">Suburb Metric:</span>
          <button type="button" class="ctl-btn" data-mmetric="deaths" aria-pressed="true">Annual Deaths</button>
          <button type="button" class="ctl-btn" data-mmetric="rate" aria-pressed="false">Per-Capita (/100k)</button>
        </div>

        <div class="controls-bar env-map-jumpbar">
          <input class="ctl-input" id="env-map-jump" type="search" list="env-map-datalist" placeholder="Jump on map to facility, suburb, SA2, or hospital (e.g. Eraring, Mount Isa, Wollongong)…" autocomplete="off">
          <datalist id="env-map-datalist"></datalist>
          <button type="button" class="ctl-btn" id="env-map-jump-go">Zoom to Location</button>
          <button type="button" class="ctl-btn" id="env-map-reset">Reset Australia View</button>
        </div>

        <figure class="figure-block env-map-figure">
          <figcaption class="figure-head">
            <h2 class="figure-title" id="env-map-title">Primary Industrial Sources of Premature Air-Pollution Deaths — Australia</h2>
            <p class="figure-sub" id="env-map-sub">Proportional markers show Australia's highest-impact industrial emitters coloured by sector; click any facility to reveal its modeled 50% and 80% mortality reach rings, or switch to Suburb Dots (SA2) to inspect local communities.</p>
          </figcaption>
          <div class="env-map-wrap env-leaflet-host" id="env-mort-map" aria-label="Interactive pan-and-zoom map of estimated Australian industrial air-pollution mortality"></div>
          <div class="env-map-legend" id="env-map-legend"></div>
          <div class="figure-foot">
            <span>Sources: DCCEEW NPI (2024/25) &middot; ABS 2024 SA2 ERP &middot; WHO 2021 AQG (RR 1.08 / 10 &micro;g/m&sup3;) &middot; Basemap &copy; Esri / OSM</span>
            <span id="env-map-range">Uncertainty band: 0.65&times;&ndash;1.45&times; central estimate</span>
          </div>
        </figure>

        <figure class="figure-block" id="env-closure-block" style="margin-bottom:1.35rem;">
          <figcaption class="figure-head">
            <h2 class="figure-title">Projected Mortality Drop as Announced Coal Power Stations Retire (2025&ndash;2040)</h2>
            <p class="figure-sub">Modeled national industrial PM2.5 premature deaths/year if AEMO-announced coal retirement dates hold (holding non-coal industry constant). Every year an aging station like Eraring (144 deaths/yr) or Bayswater (106/yr) stays open carries a measurable mortality toll.</p>
          </figcaption>
          <div class="figure-svg-wrap" id="env-closure-chart"></div>
          <div class="figure-foot">
            <span>Retirement dates: AEMO 2024 ISP &amp; operator announcements (subject to state reliability extensions)</span>
            <span id="env-closure-foot">Projected saving by 2035: ~455 lives/yr (~5,235 QLARs/yr)</span>
          </div>
        </figure>

        <div class="view-toggle-bar" role="group" aria-label="Mortality breakdown table">
          <span class="view-toggle-lbl">Breakdown:</span>
          <button type="button" class="ctl-btn" data-mtab="facilities" aria-pressed="true">Top Emitting Facilities (120)</button>
          <button type="button" class="ctl-btn" data-mtab="communities" aria-pressed="false">Affected Communities (SA2)</button>
          <button type="button" class="ctl-btn" data-mtab="industries" aria-pressed="false">By Industry Sector</button>
          <button type="button" class="ctl-btn" data-mtab="states" aria-pressed="false">By State &amp; Territory</button>
          <span class="view-toggle-hint">Click any facility or community row to locate it on the map</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="env-mort-search" type="search" placeholder="Search facility, community, industry, or state…">
          <select class="ctl-select" id="env-mort-state" aria-label="Filter mortality table by state"><option value="">All states</option></select>
          <span class="ctl-count" id="env-mort-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="env-mort-table">
            <thead id="env-mort-thead"></thead>
            <tbody id="env-mort-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-pc" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="env-pc-search" type="search" placeholder="Search postcode, suburb, or emitter…">
          <select class="ctl-select" id="env-pc-state" aria-label="Filter by state"><option value="">All states</option></select>
          <span class="ctl-count" id="env-pc-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="env-pc-table">
            <thead>
              <tr>
                <th data-sort="postcode" data-default-dir="asc" data-tip="Australian postcode and suburbs containing NPI-reporting industrial sites.">Postcode &amp; Suburbs</th>
                <th data-sort="top_facility" data-default-dir="asc" data-tip="Single largest industrial emitter inside this postcode.">Largest Emitter</th>
                <th class="num" data-sort="pm25_tonnes" data-tip="Fine particulate matter ≤2.5 microns (tonnes/yr) — penetrates deep into lungs and bloodstream.">PM2.5</th>
                <th class="num" data-sort="so2_tonnes" data-tip="Sulfur dioxide emissions (tonnes/yr) — linked to coal combustion, smelting, and respiratory irritation.">SO&#8322;</th>
                <th class="num" data-sort="nox_tonnes" data-tip="Oxides of nitrogen (tonnes/yr) — industrial combustion byproduct driving smog and asthma.">NOx</th>
                <th class="num" data-sort="lead_kg" data-tip="Lead and lead compounds emitted to air/land/water (kg/yr) — neurotoxic heavy metal.">Lead</th>
                <th class="num" data-sort="mercury_kg" data-tip="Mercury and compounds emitted (kg/yr) — persistent bioaccumulative toxin.">Mercury</th>
              </tr>
            </thead>
            <tbody id="env-pc-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-fac" class="tab-panel" role="tabpanel" hidden>
        <div class="view-toggle-bar" role="group" aria-label="Facility pollutant view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-eview="air" aria-pressed="true">Air &amp; Particulates (PM2.5, PM10, SO&#8322;, NOx)</button>
          <button type="button" class="ctl-btn" data-eview="toxins" aria-pressed="false">Heavy Metals &amp; Carcinogens (Lead, Mercury, Arsenic, Benzene)</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>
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
            <thead id="env-fac-thead"></thead>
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

function renderDispatchEmbed(kind, id) {
  if (kind === 'map' && id === 'pollution-mortality') {
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Interactive Map: Primary Industrial Sources &amp; Mortality Reach Across Australia</h3>
        <p class="figure-sub">Proportional markers sized by estimated annual deaths and coloured by sector. Drag to pan, scroll to zoom, or click any facility to reveal its 50% and 80% modeled mortality reach rings.</p>
      </figcaption>
      <div class="view-toggle-bar dispatch-map-bar" role="group" aria-label="Jump to region">
        <span class="view-toggle-lbl">Jump to:</span>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-27.5" data-lon="134.2" data-z="4" aria-pressed="true">All Australia</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-33.25" data-lon="151.15" data-z="8" aria-pressed="false">NSW · Hunter &amp; Sydney</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-38.15" data-lon="146.1" data-z="8" aria-pressed="false">VIC · Latrobe Valley</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-20.73" data-lon="139.49" data-z="11" aria-pressed="false">QLD · Mount Isa</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-25.9" data-lon="151.8" data-z="7" aria-pressed="false">QLD · SE &amp; Gladstone</button>
      </div>
      <div class="env-map-wrap env-leaflet-host dispatch-leaflet-host" data-dispatch-map="pollution-mortality" aria-label="Interactive map of Australian industrial air-pollution mortality sources"></div>
      <div class="env-map-legend">
        <span class="env-leg-group">
          <strong>Primary Sources:</strong>
          <span><span class="env-leg-swatch" style="background:#96281B"></span>Coal Power</span>
          <span><span class="env-leg-swatch" style="background:#C26619"></span>Steel, Aluminium &amp; Smelters</span>
          <span><span class="env-leg-swatch" style="background:#1F4E79"></span>Refining &amp; Oil/Gas</span>
          <span><span class="env-leg-swatch" style="background:#596A47"></span>Mining</span>
          <span><span class="env-leg-swatch" style="background:#6A527A"></span>Other</span>
        </span>
        <span class="env-leg-group"><a href="/environment/" style="color:var(--accent);font-weight:600;">Open full-screen explorer &rarr;</a></span>
      </div>
    </figure>`;
  }

  if (kind === 'map' && id === 'hospitals-corridors') {
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Interactive Map: 68 Public Hospitals Inside 15 km Industrial Pollution Corridors</h3>
        <p class="figure-sub">Green <strong>+</strong> pins mark public hospitals located within 15 km of a Top-300 NPI industrial emitter (navy diamonds). Click any hospital or smokestack for distance, ED workload, and nearby emissions.</p>
      </figcaption>
      <div class="view-toggle-bar dispatch-map-bar" role="group" aria-label="Jump to corridor">
        <span class="view-toggle-lbl">Jump to:</span>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-27.5" data-lon="134.2" data-z="4" aria-pressed="true">All Australia</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-38.22" data-lon="146.42" data-z="10" aria-pressed="false">Latrobe Regional (VIC)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-23.85" data-lon="151.25" data-z="11" aria-pressed="false">Gladstone (QLD)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-34.43" data-lon="150.89" data-z="11" aria-pressed="false">Wollongong (NSW)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-20.73" data-lon="139.49" data-z="12" aria-pressed="false">Mount Isa (QLD)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-33.19" data-lon="138.01" data-z="12" aria-pressed="false">Port Pirie (SA)</button>
      </div>
      <div class="env-map-wrap env-leaflet-host dispatch-leaflet-host" data-dispatch-map="hospitals-corridors" aria-label="Interactive map of 68 Australian public hospitals near major industrial polluters"></div>
      <div class="env-map-legend">
        <span class="env-leg-group">
          <span><span class="env-leg-hosp">+</span>Public Hospital within 15 km (68)</span>
          <span><span class="env-leg-diamond"></span>Top-300 NPI Industrial Emitter</span>
        </span>
        <span class="env-leg-group"><a href="/crosslinks/#pollution" style="color:var(--accent);font-weight:600;">Inspect full 5/15/25 km table &rarr;</a></span>
      </div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'pollution-states') {
    const rows = [
      { st: 'NSW', val: 524.4, rate: '6.2 / 100k', share: '57.0%', col: '#96281B' },
      { st: 'VIC', val: 185.4, rate: '2.7 / 100k', share: '20.2%', col: '#B84B28' },
      { st: 'QLD', val: 137.8, rate: '2.5 / 100k', share: '15.0%', col: '#C96D34' },
      { st: 'WA', val: 50.4, rate: '1.7 / 100k', share: '5.5%', col: '#D4924A' },
      { st: 'SA', val: 14.9, rate: '0.8 / 100k', share: '1.6%', col: '#A89B82' },
      { st: 'TAS / ACT / NT', val: 6.6, rate: '0.3–0.6 / 100k', share: '0.7%', col: '#A89B82' },
    ];
    const W = 860, rowH = 38, padL = 132, padR = 195, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const maxV = 560;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated annual industrial PM2.5 premature deaths by Australian state">`;
    for (const t of [0, 100, 200, 300, 400, 500]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const bw = Math.max(4, x(r.val) - x(0));
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="12" font-weight="700" fill="var(--ink)">${r.st}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 10).toFixed(1)}" width="${bw.toFixed(1)}" height="20" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="var(--ink)">${r.val.toFixed(1)}/yr <tspan fill="var(--ink-muted)" font-weight="400">(${r.share} · ${r.rate})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">New South Wales Bears 57% of Australia's Industrial Air-Pollution Mortality</h3>
        <p class="figure-sub">Estimated annual premature deaths (central estimate), national share, and per-capita rate per 100,000 residents across all 2,414 ABS SA2 communities.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Open Record Spatial Model (2024/25 NPI × ABS 2024 SA2 ERP)</span><span>National total: ~920/yr (598–1,333)</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'coal-closure') {
    const rows = [
      { yr: '2025 · Baseline', note: 'All 23 active coal units operating', val: 920, lo: 598, hi: 1333, saved: '(baseline)', col: '#96281B' },
      { yr: '2028 · Eraring & Yallourn', note: 'Eraring (2027), Collie (2027), Yallourn (2028)', val: 740, lo: 481, hi: 1073, saved: '−180/yr saved', col: '#B84B28' },
      { yr: '2033 · Vales Pt & Bayswater', note: 'Adds Vales Point, Bayswater & Muja D', val: 536, lo: 348, hi: 777, saved: '−383/yr saved', col: '#B84B28' },
      { yr: '2035 · Loy Yang A & Gladstone', note: 'Cuts national industrial toll in half', val: 464, lo: 302, hi: 673, saved: '−455/yr saved', col: '#2C6E58' },
      { yr: '2040 · Tarong & Mount Piper', note: 'Nearly all mainland coal retired', val: 342, lo: 222, hi: 496, saved: '−578/yr (−63%)', col: '#1A5C44' },
    ];
    const W = 940, rowH = 48, padL = 305, padR = 160, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const maxV = 1380;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Projected drop in industrial air-pollution deaths 2025 to 2040 as coal stations retire">`;
    for (const t of [0, 250, 500, 750, 1000, 1250]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}/yr</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 3).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.yr}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${r.note}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${(x(r.val) - x(0)).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<line x1="${x(r.lo).toFixed(1)}" y1="${ym.toFixed(1)}" x2="${x(r.hi).toFixed(1)}" y2="${ym.toFixed(1)}" stroke="var(--ink)" stroke-width="1.4" stroke-opacity="0.65"/>`;
      svg += `<line x1="${x(r.lo).toFixed(1)}" y1="${(ym - 4).toFixed(1)}" x2="${x(r.lo).toFixed(1)}" y2="${(ym + 4).toFixed(1)}" stroke="var(--ink)" stroke-width="1.4" stroke-opacity="0.65"/>`;
      svg += `<line x1="${x(r.hi).toFixed(1)}" y1="${(ym - 4).toFixed(1)}" x2="${x(r.hi).toFixed(1)}" y2="${(ym + 4).toFixed(1)}" stroke="var(--ink)" stroke-width="1.4" stroke-opacity="0.65"/>`;
      svg += `<text x="${(x(r.hi) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="${i === 0 ? 'var(--bad)' : 'var(--good)'}">${r.val}/yr ${r.saved}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Scheduled Coal Retirements Could Cut Australia's Industrial Death Toll in Half by 2035</h3>
        <p class="figure-sub">Modeled annual industrial PM2.5 premature deaths (bars) and 0.65×–1.45× uncertainty bands (whiskers) if AEMO 2024 ISP retirement dates hold.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AEMO 2024 ISP retirement schedule × Open Record NPI Mortality Model</span><span>Holds non-coal industry constant</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'hospitals-pm25') {
    const pmRows = [
      { h: 'Latrobe Regional (VIC)', v: 1964.6, sub: '5 sites · Yallourn 12.4 km', col: '#96281B' },
      { h: 'Gladstone Hospital (QLD)', v: 813.6, sub: '8 sites · Power Stn 3.1 km', col: '#B84B28' },
      { h: 'Muswellbrook (NSW)', v: 519.6, sub: '5 coal mines · Mt Arthur 8.8 km', col: '#C96D34' },
      { h: 'Singleton Hospital (NSW)', v: 267.9, sub: 'Hunter coal corridor', col: '#D48A45' },
      { h: 'Collie Hospital (WA)', v: 264.4, sub: 'Bluewaters Power 6.8 km', col: '#D48A45' },
      { h: 'Whyalla Hospital (SA)', v: 223.6, sub: 'Whyalla Steelworks 2.8 km', col: '#D48A45' },
      { h: 'Wollongong (NSW)', v: 189.1, sub: 'BlueScope 4.3 km · 42.6t Benzene', col: '#7A3E65' },
    ];
    const W = 880, rowH = 40, padL = 210, padR = 175, padT = 18, padB = 26;
    const H = padT + pmRows.length * rowH + padB;
    const maxV = 2100;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top Australian public hospitals by industrial PM2.5 emitted within 15 km">`;
    for (const t of [0, 500, 1000, 1500, 2000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t.toLocaleString('en-AU')} t</text>`;
    }
    pmRows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.h}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">${r.sub}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${Math.max(4, x(r.v) - x(0)).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.v) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="var(--ink)">${r.v.toLocaleString('en-AU', { maximumFractionDigits: 1 })} t PM2.5</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Public Hospitals Surrounded by the Heaviest Industrial PM2.5 Emissions (15 km Radius)</h3>
        <p class="figure-sub">Combined annual PM2.5 emitted by Top-300 NPI facilities within 15 km of each public hospital. Separate smelter outliers: <strong>Mount Isa Base</strong> sits 1.1 km from <strong>92.7 t Lead + 44.0 t Arsenic</strong>; <strong>Port Pirie</strong> sits 1.9 km from <strong>92.2 t Lead</strong>.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW MyHospitals exact coordinates × DCCEEW NPI 2024/25 Top-300 emitters</span><span>Emissions mass ≠ ambient µg/m³</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ato-polluters-tax') {
    const rows = [
      { name: 'Ichthys LNG Pty Ltd', inc: 9.68, note: '546 t Benzene · A$0 tax & PRRT', col: '#96281B' },
      { name: 'EnergyAustralia Holdings', inc: 7.49, note: 'Yallourn (12.4 km) · A$0 tax', col: '#96281B' },
      { name: 'Boyne Smelters Ltd', inc: 1.48, note: 'Gladstone (32.5 t Benzene) · A$0 tax', col: '#B84B28' },
      { name: 'Queensland Alumina Ltd', inc: 0.93, note: 'Gladstone corridor · A$0 tax', col: '#C96D34' },
    ];
    const W = 920, rowH = 44, padL = 210, padR = 315, padT = 46, padB = 24;
    const H = padT + rows.length * rowH + padB;
    const maxV = 10.5;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Matched Top-300 NPI polluters reporting A$0 corporate income tax in ATO 2024-25">`;
    // Top proportional split strip: 23 of 42 (55%) at A$0 tax
    const barW = W - padL - 24;
    const zeroW = barW * (23 / 42);
    svg += `<text x="${padL - 12}" y="22" text-anchor="end" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink-muted)">42 MATCHED POLLUTERS</text>`;
    svg += `<rect x="${padL}" y="10" width="${zeroW.toFixed(1)}" height="18" fill="#96281B"/>`;
    svg += `<rect x="${(padL + zeroW).toFixed(1)}" y="10" width="${(barW - zeroW).toFixed(1)}" height="18" fill="#2C6E58" fill-opacity="0.72"/>`;
    svg += `<text x="${(padL + zeroW / 2).toFixed(1)}" y="22.5" text-anchor="middle" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#FFFFFF">23 paid A$0 tax (55%)</text>`;
    svg += `<text x="${(padL + zeroW + (barW - zeroW) / 2).toFixed(1)}" y="22.5" text-anchor="middle" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="#FFFFFF">19 paid tax (45%)</text>`;
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.inc) - x(0)).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.86"/>`;
      svg += `<text x="${(x(r.inc) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="var(--ink)">A$${r.inc.toFixed(2)}B income <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">55% of Matched Top-300 Industrial Polluters Paid A$0 Federal Corporate Tax in FY 2024–25</h3>
        <p class="figure-sub">Total disclosed income for notable A$0-tax NPI operators in the ATO 2024–25 Corporate Tax Transparency dataset (corporate tax is levied on net profit after capex write-offs and prior-year losses).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO 2024–25 Report of Entity Tax Information × DCCEEW NPI</span><span><a href="/crosslinks/#tax">Explore all 42 matches &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-crunch-scatter') {
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Live Data Chart: NSW Dwelling Pipeline vs Public Hospital ED 4-Hour Performance (13 LHDs)</h3>
        <p class="figure-sub">Each bubble is a NSW Local Health District joining live NSW OnlineDA council dwelling pipelines (60-day approvals + pending backlog) against presentation-weighted AIHW ED ≤4h completion rates (Spearman ρ = −0.522).</p>
      </figcaption>
      <div class="figure-svg-wrap" data-dispatch-chart="nsw-crunch-scatter">
        <p style="padding:1.5rem;text-align:center;color:var(--ink-muted);font-family:var(--font-meta);font-size:0.8rem;">Loading live 13-LHD AIHW × NSW OnlineDA scatter chart…</p>
      </div>
      <div class="figure-foot"><span>Sources: AIHW MyHospitals × NSW Planning Portal OnlineDA (auto-updated)</span><span><a href="/crosslinks/#crunch">Explore full interactive table &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-bedblock') {
    const rows = [
      { h: 'Westmead Hospital', lhd: 'Western Sydney', ed4: 31, adm4: 17, p90: '22.2h P90' },
      { h: 'Maitland Hospital', lhd: 'Hunter New England', ed4: 32, adm4: 15, p90: '17.5h P90' },
      { h: 'Gosford Hospital', lhd: 'Central Coast', ed4: 34, adm4: 12, p90: 'Worst LHD (37.9%)' },
      { h: 'Nepean Hospital', lhd: 'Nepean Blue Mtns', ed4: 35, adm4: 15, p90: '16.1h P90' },
      { h: 'Liverpool Hospital', lhd: 'South Western Syd', ed4: 37, adm4: 17, p90: '15.1h P90' },
    ];
    const W = 860, rowH = 50, padL = 195, padR = 130, padT = 26, padB = 28;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 100) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Emergency department 4-hour throughput versus admitted patient bed-block across 5 NSW growth-corridor hospitals">`;
    for (const t of [0, 20, 40, 60, 80, 100]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 6}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    // National median reference line at 72%
    const xMed = x(72).toFixed(1);
    svg += `<line x1="${xMed}" y1="${padT - 8}" x2="${xMed}" y2="${H - padB}" stroke="#1A5C44" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    svg += `<text x="${xMed}" y="${padT - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1A5C44">National median (72%)</text>`;

    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.h}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">${r.lhd}</text>`;
      // Upper bar: All ED <=4h
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 12).toFixed(1)}" width="${(x(r.ed4) - x(0)).toFixed(1)}" height="11" fill="#C96D34"/>`;
      svg += `<text x="${(x(r.ed4) + 6).toFixed(1)}" y="${(ym - 3).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">${r.ed4}% all ED</text>`;
      // Lower bar: Admitted <=4h
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym + 2).toFixed(1)}" width="${(x(r.adm4) - x(0)).toFixed(1)}" height="11" fill="#96281B"/>`;
      svg += `<text x="${(x(r.adm4) + 6).toFixed(1)}" y="${(ym + 11).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#96281B">${r.adm4}% admitted ≤4h</text>`;
      // Right callout: P90
      svg += `<text x="${W - 10}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="var(--bad)">${r.p90}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Inside the Choke Point: Fewer Than 1 in 5 Admitted Patients Gets a Ward Bed Within 4 Hours</h3>
        <p class="figure-sub">Comparing overall ED 4-hour throughput (ochre) against admitted-patient 4-hour bed-block (crimson) and 90th-percentile ED stay across NSW's five growth-corridor anchor hospitals.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW MyHospitals API (Open Record Hospitals Desk)</span><span><a href="/health/">Inspect all 663 public hospitals &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-bond-divide') {
    const rows = [
      { lbl: '2144 · Auburn', any: 62.8, full: 29.5, high: true },
      { lbl: '2770 · Mount Druitt / Bidwill', any: 58.9, full: 36.2, high: true },
      { lbl: '2166 · Cabramatta', any: 57.9, full: 35.4, high: true },
      { lbl: '2199 · Yagoona', any: 57.1, full: 35.7, high: true },
      { lbl: '2195 · Lakemba / Wiley Park', any: 55.7, full: 27.2, high: true },
      { lbl: '2008 · Chippendale (students)', any: 55.2, full: 6.9, student: true },
      { lbl: '2095 · Manly', any: 22.9, full: 4.2, high: false },
      { lbl: '2088 · Mosman', any: 21.8, full: 4.1, high: false },
      { lbl: '2066 · Lane Cove', any: 21.4, full: 3.2, high: false },
      { lbl: '2090 · Cremorne', any: 17.5, full: 4.2, high: false },
    ];
    const W = 900, rowH = 34, padL = 225, padR = 165, padT = 30, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 70) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Highest and lowest NSW postcode landlord bond-claim and full-forfeiture rates in 2026">`;
    for (const t of [0, 15, 30, 45, 60]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 6}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    const xAvg = x(37.5).toFixed(1);
    svg += `<line x1="${xAvg}" y1="${padT - 8}" x2="${xAvg}" y2="${H - padB}" stroke="var(--ink)" stroke-width="1.3" stroke-dasharray="4 3" stroke-opacity="0.65"/>`;
    svg += `<text x="${xAvg}" y="${padT - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="var(--ink-soft)">NSW avg: 37.5% any claim</text>`;
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const bgCol = r.high ? '#D97236' : r.student ? '#3F7A8C' : '#6A9B85';
      const fgCol = r.high ? '#96281B' : r.student ? '#1F4E79' : '#1A5C44';
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.high ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      // Outer bar = Any landlord claim
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${(x(r.any) - x(0)).toFixed(1)}" height="18" fill="${bgCol}" fill-opacity="0.45"/>`;
      // Inner darker bar = Taken in FULL (A$0 to tenant)
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${(x(r.full) - x(0)).toFixed(1)}" height="18" fill="${fgCol}" fill-opacity="0.92"/>`;
      svg += `<text x="${(x(r.any) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="600" fill="${fgCol}">${r.any.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">(${r.full.toFixed(1)}% full)</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Two Sydneys at Lease End: Up to 36% Full Bond Forfeiture in the West vs 3–4% on the North Shore</h3>
        <p class="figure-sub">Light bar = share of Q1–Q3 2026 refunded bonds with <em>any</em> landlord claim; dark bar = share taken <em>in full</em> (A$0 returned to tenant). Filtered to postcodes with 300+ refunds.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NSW Fair Trading Rental Bond Refunds (Q1–Q3 2026, n = 229,591)</span><span><a href="/housing/#rents">Search all 427 NSW postcodes &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-rent-surge') {
    const rows = [
      { lbl: '2133 · Croydon Park (NSW)', v21: 400, v26: 750, pct: '+87.5%', st: 'NSW' },
      { lbl: 'CBD–St Kilda Rd (VIC)', v21: 370, v26: 680, pct: '+83.8%', st: 'VIC' },
      { lbl: '2036 · Chifley / Eastgardens', v21: 600, v26: 1100, pct: '+83.3%', st: 'NSW' },
      { lbl: '2195 · Lakemba / Wiley Park', v21: 300, v26: 550, pct: '+83.3%', st: 'NSW' },
      { lbl: 'Docklands (VIC)', v21: 400, v26: 730, pct: '+82.5%', st: 'VIC' },
      { lbl: '2032 · Daceyville / Kingsford', v21: 450, v26: 819, pct: '+82.0%', st: 'NSW' },
      { lbl: '2008 · Chippendale / Darlington', v21: 500, v26: 880, pct: '+76.0%', st: 'NSW' },
      { lbl: '2017 · Waterloo / Zetland', v21: 610, v26: 1050, pct: '+72.1%', st: 'NSW' },
      { lbl: 'Morwell (Regional VIC)', v21: 250, v26: 400, pct: '+60.0%', st: 'VIC' },
    ];
    const W = 900, rowH = 34, padL = 225, padR = 165, padT = 26, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 1200) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="2021 versus 2026 actual signed weekly median rents in top surging NSW and Victoria suburbs">`;
    for (const t of [0, 300, 600, 900, 1200]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 6}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const col = r.st === 'NSW' ? '#96281B' : '#1F4E79';
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="600" fill="var(--ink)">${r.lbl}</text>`;
      // Dumbbell connector from 2021 to 2026
      svg += `<line x1="${x(r.v21).toFixed(1)}" y1="${ym.toFixed(1)}" x2="${x(r.v26).toFixed(1)}" y2="${ym.toFixed(1)}" stroke="${col}" stroke-width="3.2" stroke-opacity="0.75"/>`;
      svg += `<circle cx="${x(r.v21).toFixed(1)}" cy="${ym.toFixed(1)}" r="4.5" fill="var(--bg)" stroke="var(--ink-muted)" stroke-width="2"/>`;
      svg += `<circle cx="${x(r.v26).toFixed(1)}" cy="${ym.toFixed(1)}" r="5.5" fill="${col}"/>`;
      svg += `<text x="${(x(r.v26) + 10).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${col}">A$${r.v21} → A$${r.v26} <tspan font-weight="600">(${r.pct})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The Five-Year Rent Leap: Actual Signed Weekly Medians (2021 vs 2026)</h3>
        <p class="figure-sub">Hollow dot = 2021 baseline median weekly rent; solid dot = 2026 median signed rent (crimson = NSW Fair Trading; navy = Homes Victoria RTBA).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Sources: NSW Fair Trading (2021 vs Jun–Nov 2026) · Homes Victoria (Jun 2021 vs Jun 2026)</span><span><a href="/housing/#rents">Explore full table &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'aus-qlar-ladder') {
    const rows = [
      { lbl: 'AU Life Saving Drugs (LSDP)', val: 350000, tag: '~A$350,000 / QLAR', grp: 'dom' },
      { lbl: 'AU PBS Specialty Drugs (PBAC)', val: 55000, tag: '~A$55,000 / QLAR', grp: 'dom' },
      { lbl: 'AU Public Hospitals (Marginal)', val: 22000, tag: '~A$22,000 / QLAR', grp: 'dom' },
      { lbl: 'DFAT Bilateral Contractors / Infra', val: 5500, tag: '~A$5,500 / QLAR', grp: 'dfat' },
      { lbl: 'Current DFAT Aid (Blended Est.)', val: 2400, tag: '~A$2,400 / QLAR', grp: 'dfat' },
      { lbl: 'DFAT Health Security (A$648M)', val: 380, tag: '~A$380 / QLAR', grp: 'dfat' },
      { lbl: 'Pacific Cyclone Insurance (#52)', val: 320, tag: '~A$320 / QLAR', grp: 'ea' },
      { lbl: 'Zero-Dose Child Vaccines (Gavi)', val: 165, tag: '~A$165 / QLAR', grp: 'ea' },
      { lbl: 'Malaria Control (AMF / PNG)', val: 135, tag: '~A$135 / QLAR', grp: 'ea' },
      { lbl: 'Cataract Surgery (Fred Hollows)', val: 95, tag: '~A$95 / QLAR', grp: 'ea' },
      { lbl: 'Lead Paint & Battery Abatement', val: 80, tag: '~A$80 / QLAR', grp: 'ea' },
    ];
    const W = 920, rowH = 33, padL = 240, padR = 148, padT = 30, padB = 30;
    const H = padT + rows.length * rowH + padB;
    const minLog = Math.log10(30);
    const maxLog = Math.log10(600000);
    const x = (v) => padL + ((Math.log10(v) - minLog) / (maxLog - minLog)) * (W - padL - padR);
    const cols = { dom: '#1F4E79', dfat: '#C26619', ea: '#1A5C44' };
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Logarithmic comparison of Australian dollars per QLAR across domestic health, current DFAT foreign aid, and top global health interventions">`;
    for (const t of [100, 1000, 10000, 100000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 8}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
      svg += `<text x="${xt}" y="${H - 10}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t >= 1000 ? `${t / 1000}k` : t}</text>`;
    }
    svg += `<text x="${padL}" y="14" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1A5C44">&#9632; Top Global / Indo-Pacific Health</text>`;
    svg += `<text x="${padL + 225}" y="14" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#C26619">&#9632; Current DFAT Aid</text>`;
    svg += `<text x="${padL + 375}" y="14" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1F4E79">&#9632; Domestic Australian Health</text>`;
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const bw = Math.max(8, x(r.val) - padL);
      const col = cols[r.grp];
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.grp === 'ea' ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${bw.toFixed(1)}" height="18" fill="${col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${col}">${r.tag}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The 400-Fold Gap: Indicative Cost per Life-Year Gained (A$ / QLAR, Log Scale)</h3>
        <p class="figure-sub">Each grid step multiplies cost by <strong>10×</strong>. Shorter green bars mean more life-years saved per Australian dollar. Note: domestic healthcare provides universal social insurance and DFAT bilateral aid serves strategic diplomacy alongside welfare.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Sources: AIHW 2024–25 · PBAC literature · DFAT 2026–27 ODA · GiveWell &amp; impactverse models</span><span>Logarithmic X-axis (A$30 → A$600k)</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'aus-aid-simulator') {
    return `<figure class="figure-block dispatch-figure aid-sim-card" data-dispatch-chart="aus-aid-simulator">
      <figcaption class="figure-head">
        <h3 class="figure-title">Interactive Simulator: Reallocate Australia's Foreign Aid &amp; Set Your Own Domestic Priority Weight</h3>
        <p class="figure-sub">Adjust how much of DFAT's existing A$5.21B budget goes into verified high-impact Indo-Pacific &amp; global health (~A$145/QLAR), test lifting ODA/GNI from 0.17%, and choose how much higher you weight an Australian life-year.</p>
      </figcaption>
      <div class="aid-sim-controls">
        <div class="aid-sim-slider">
          <label for="sim-realloc"><strong>1. Shift Inside Existing A$5.21B DFAT Budget:</strong> <span id="sim-realloc-val" class="aid-sim-badge">10% (A$521M/yr)</span></label>
          <input type="range" id="sim-realloc" class="ql-range" min="0" max="25" step="1" value="10">
          <small>Moves funds from general bilateral/contractor lines (~A$4,500/QLAR) into evidence-first global &amp; Indo-Pacific health (~A$145/QLAR), keeping 75–100% of Pacific diplomacy untouched.</small>
        </div>
        <div class="aid-sim-slider">
          <label for="sim-gni"><strong>2. Total Australian ODA (% of GNI):</strong> <span id="sim-gni-val" class="aid-sim-badge">0.17% (Current A$5.21B)</span></label>
          <input type="range" id="sim-gni" class="ql-range" min="17" max="35" step="1" value="17">
          <small>Australia currently sits at 0.17% of GNI (24th of 33 OECD DAC donors). Lifting to 0.25% adds ~A$2.45B/yr (~A$3.10/wk per taxpayer).</small>
        </div>
        <div class="aid-sim-weights">
          <span class="view-toggle-lbl" style="display:block;margin-bottom:0.35rem;">3. Your Domestic Priority Weight (How many overseas QLARs equal 1 Australian QLAR?):</span>
          <div class="ql-btn-row" role="group" aria-label="Domestic priority moral weight">
            <button type="button" class="ctl-btn" data-au-weight="1" aria-pressed="false">1× Equal Global</button>
            <button type="button" class="ctl-btn" data-au-weight="5" aria-pressed="false">5× AU Priority</button>
            <button type="button" class="ctl-btn" data-au-weight="10" aria-pressed="true">10× AU Priority</button>
            <button type="button" class="ctl-btn" data-au-weight="50" aria-pressed="false">50× AU Priority</button>
            <button type="button" class="ctl-btn" data-au-weight="100" aria-pressed="false">100× AU Priority</button>
          </div>
        </div>
      </div>
      <div class="stat-ledger aid-sim-out">
        <div class="stat-cell">
          <div class="stat-k">Extra QLARs Gained / Yr</div>
          <div class="stat-v is-good" id="sim-out-qlars">—</div>
          <div class="stat-sub" id="sim-out-qlars-sub">Healthy life-years restored/saved</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Approx. Lives Saved / Yr</div>
          <div class="stat-v is-accent" id="sim-out-lives">—</div>
          <div class="stat-sub">Equivalent premature deaths averted (~35 QLARs/death)</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">PBS Cost For Same QLARs</div>
          <div class="stat-v is-bad" id="sim-out-pbs">—</div>
          <div class="stat-sub">At PBAC ~A$55,000/QLAR benchmark</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Extra Cost / Taxpayer</div>
          <div class="stat-v" id="sim-out-tax">A$0 / wk</div>
          <div class="stat-sub" id="sim-out-tax-sub">Zero budget increase via reallocation</div>
        </div>
      </div>
      <div class="note-strip" id="sim-verdict" style="margin-top:0.85rem;margin-bottom:0;">Calculating moral-weight verdict…</div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'acnc-donations-sectors') {
    const rows = [
      { lbl: 'Philanthropy, Trusts & Civic', val: 2.86, pct: '20.2%', col: '#586071' },
      { lbl: 'Health & Medical Research', val: 2.49, pct: '17.5%', col: '#1F4E79' },
      { lbl: 'International Aid & Overseas', val: 2.07, pct: '14.6%', col: '#1A5C44' },
      { lbl: 'Social & Public Welfare', val: 2.00, pct: '14.1%', col: '#3F7A8C' },
      { lbl: 'Religion & Faith (15,944)', val: 1.92, pct: '13.5%', col: '#806686' },
      { lbl: 'Universities & Higher Ed', val: 0.65, pct: '4.6%', col: '#C26619' },
      { lbl: 'Schools & Early Learning', val: 0.60, pct: '4.2%', col: '#C26619' },
      { lbl: 'Arts, Culture & Sport', val: 0.50, pct: '3.5%', col: '#A89B82' },
      { lbl: 'Education & Training', val: 0.42, pct: '3.0%', col: '#A89B82' },
      { lbl: 'Environment & Conservation', val: 0.36, pct: '2.6%', col: '#596A47' },
      { lbl: 'Animal Welfare', val: 0.32, pct: '2.3%', col: '#96281B' },
    ];
    const W = 900, rowH = 31, padL = 225, padR = 140, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 3.1) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Where Australia's A$14.20 billion in annual charitable donations goes by ACNC sector">`;
    for (const t of [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t.toFixed(1)}B</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.lbl.includes('International') ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(6, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="600" fill="var(--ink)">A$${r.val.toFixed(2)}B <tspan fill="var(--ink-muted)" font-weight="400">(${r.pct})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where Australia's A$14.20 Billion in Annual Charitable Donations Goes (ACNC 2024)</h3>
        <p class="figure-sub">Public donations and bequests across all 54,233 reporting charities. Dedicated international aid receives 14.6% (A$2.07B); Effective Altruism Australia + Against Malaria Foundation combined receive A$8.92M (0.06%).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ACNC 2024 Annual Information Statement &amp; Charity Register (data.gov.au)</span><span><a href="/impact/#charities">Explore all charities &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'acnc-net-assets') {
    const rows = [
      { lbl: 'Universities & Higher Ed (197)', val: 80.6, col: '#1F4E79' },
      { lbl: 'Philanthropy, Trusts & Civic', val: 59.2, col: '#586071' },
      { lbl: 'Schools & Early Learning (5,114)', val: 48.2, col: '#C26619' },
      { lbl: 'Social & Public Welfare', val: 42.2, col: '#3F7A8C' },
      { lbl: 'Health & Medical Research', val: 39.3, col: '#2C6E58' },
      { lbl: 'Religion & Faith (15,944)', val: 35.8, col: '#806686' },
      { lbl: 'Education, Arts, Env & Animals', val: 21.7, col: '#A89B82' },
      { lbl: 'International Aid & Overseas (260)', val: 3.4, col: '#96281B' },
    ];
    const W = 900, rowH = 34, padL = 235, padR = 115, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 86) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net assets held by Australian charity sectors in ACNC 2024 totalling A$330.45 billion">`;
    for (const t of [0, 20, 40, 60, 80]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}B</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.lbl.includes('International') || r.lbl.includes('Universities') ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="700" fill="${r.col}">A$${r.val.toFixed(1)}B</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The A$330.45 Billion Balance Sheet: Net Assets Held Across Australian Charity Sectors</h3>
        <p class="figure-sub">Universities (A$80.6B) and private schools (A$48.2B) hold A$128.8B in combined net assets — nearly 38× the entire international aid sector (A$3.4B).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ACNC 2024 AIS (net assets/liabilities across 54,233 reporting charities)</span><span>Gross assets: A$505.45B</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'dgr-subsidy-brackets') {
    const rows = [
      { lbl: '$180,001 or more (47%)', tp: 6.1, sub: 52.4, aud: 'A$796.9M', note: 'incl. 11,933 millionaires (A$343M)', hi: true },
      { lbl: '$120,001 – $180,000 (39%)', tp: 10.7, sub: 14.4, aud: 'A$219.8M', note: '704k claimants', hi: false },
      { lbl: '$45,001 – $120,000 (34.5%)', tp: 45.6, sub: 28.8, aud: 'A$438.8M', note: '2.57M claimants', hi: false },
      { lbl: '$18,201 – $45,000 (20%)', tp: 24.2, sub: 4.4, aud: 'A$66.2M', note: '782k claimants', hi: false },
      { lbl: '$18,200 or less (0%)', tp: 13.4, sub: 0.0, aud: 'A$0*', note: 'non-taxable threshold', hi: false },
    ];
    const W = 920, rowH = 52, padL = 215, padR = 235, padT = 36, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 60) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of Australian taxpayers versus share of charitable gift tax subsidy by income bracket in 2023-24">`;
    // Legend
    svg += `<rect x="${padL}" y="10" width="12" height="10" fill="#B6AD9B"/>`;
    svg += `<text x="${padL + 17}" y="19" font-family="var(--font-meta)" font-size="10" fill="var(--ink-soft)">% of all 16.38M taxpayers</text>`;
    svg += `<rect x="${padL + 185}" y="10" width="12" height="10" fill="#96281B"/>`;
    svg += `<text x="${padL + 202}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">% of A$1.52B personal gift tax rebate</text>`;
    for (const t of [0, 15, 30, 45, 60]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const yt = padT + i * rowH + 8;
      svg += `<text x="${padL - 12}" y="${(yt + 15).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="${r.hi ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<text x="${padL - 12}" y="${(yt + 29).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">${r.note}</text>`;
      // Top thin bar: taxpayer share
      const wTp = Math.max(3, x(r.tp) - padL);
      svg += `<rect x="${padL}" y="${yt.toFixed(1)}" width="${wTp.toFixed(1)}" height="12" fill="#B6AD9B"/>`;
      svg += `<text x="${(padL + wTp + 6).toFixed(1)}" y="${(yt + 9.5).toFixed(1)}" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${r.tp.toFixed(1)}% of taxpayers</text>`;
      // Bottom thick bar: subsidy share
      const wSub = r.sub > 0 ? Math.max(4, x(r.sub) - padL) : 2;
      const barCol = r.hi ? '#96281B' : '#1F4E79';
      svg += `<rect x="${padL}" y="${(yt + 15).toFixed(1)}" width="${wSub.toFixed(1)}" height="15" fill="${barCol}" fill-opacity="0.9"/>`;
      svg += `<text x="${(padL + wSub + 6).toFixed(1)}" y="${(yt + 26.5).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${barCol}">${r.sub.toFixed(1)}% rebate (${r.aud})</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">6.1% of Taxpayers Capture 52.4% of Australia's Charitable Gift Tax Rebates</h3>
        <p class="figure-sub">Share of all individual income-tax lodgers (grey) vs share of the A$1.52B personal D9 gift tax subsidy (bars) across 2023–24 statutory brackets (including 2% Medicare levy). *Non-taxable returns counted at A$0 lower bound.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO Taxation Statistics 2023–24, Individuals Table 3A (data.gov.au)</span><span>4.63M claimants · A$4.31B gifts deducted</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ancillary-causes') {
    const rows = [
      { lbl: 'Welfare & Rights', val: 589.8, pct: '38.6%', col: '#1F4E79' },
      { lbl: 'Multi-Purpose DGRs', val: 266.4, pct: '17.5%', col: '#586071' },
      { lbl: 'Cultural Organisations (Arts)', val: 153.8, pct: '10.1%', col: '#C26619' },
      { lbl: 'Health', val: 140.7, pct: '9.2%', col: '#2C6E58' },
      { lbl: 'Specifically Listed (Legislated)', val: 110.6, pct: '7.2%', col: '#806686' },
      { lbl: 'Environment', val: 70.3, pct: '4.6%', col: '#596A47' },
      { lbl: 'Non-DGR / Charitable Trusts', val: 60.1, pct: '3.9%', col: '#A89B82' },
      { lbl: 'Education', val: 52.6, pct: '3.4%', col: '#A89B82' },
      { lbl: 'Research', val: 47.2, pct: '3.1%', col: '#A89B82' },
      { lbl: 'International Affairs (Aid)', val: 20.5, pct: '1.34%', col: '#96281B' },
    ];
    const W = 900, rowH = 32, padL = 225, padR = 160, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 640) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Where Australian Private and Public Ancillary Funds distributed A$1.53 billion in 2023-24 by cause">`;
    for (const t of [0, 150, 300, 450, 600]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const emph = r.lbl.includes('International') || r.lbl.includes('Cultural');
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${emph ? '700' : '500'}" fill="${r.lbl.includes('International') ? '#96281B' : 'var(--ink)'}">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(6, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${emph ? r.col : 'var(--ink)'}">A$${r.val.toFixed(1)}M <tspan fill="var(--ink-muted)" font-weight="400">(${r.pct})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where Australia's A$17.53 Billion Family &amp; Public Foundations Send Money (2023–24)</h3>
        <p class="figure-sub">Combined Private Ancillary Fund (A$914.4M) and Public Ancillary Fund (A$612.8M) distributions across 3,714 funds. Arts &amp; culture received 7.5× more than developing-country international affairs.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO Taxation Statistics 2023–24, Charities Table 4A (data.gov.au)</span><span><a href="/impact/#charities">Inspect DGRs &amp; Postcodes &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'schools-icsea-gradient') {
    const rows = [
      { lbl: '<900 (Most Disadvantaged)', n: 361, exp: 20, pct: 5.5, pm: 9.1, col: '#96281B' },
      { lbl: '900–999 (Below Average)', n: 936, exp: 71, pct: 7.6, pm: 8.3, col: '#B84B28' },
      { lbl: '1000–1099 (Above Average)', n: 603, exp: 29, pct: 4.8, pm: 6.2, col: '#3F7A8C' },
      { lbl: '1100+ (Most Advantaged)', n: 259, exp: 4, pct: 1.5, pm: 2.4, col: '#1A5C44' },
    ];
    const W = 900, rowH = 48, padL = 225, padR = 235, padT = 18, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 9.0) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of NSW public schools within 10 km of a Top-300 NPI industrial polluter by ICSEA socio-educational advantage band">`;
    for (const t of [0, 2, 4, 6, 8]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="${i <= 1 || i === 3 ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">${r.exp} of ${r.n} NSW schools</text>`;
      svg += `<rect x="${padL}" y="${(ym - 10).toFixed(1)}" width="${Math.max(8, x(r.pct) - padL).toFixed(1)}" height="20" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.pct) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.4" font-weight="700" fill="${r.col}">${r.pct.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">· avg ${r.pm.toFixed(1)} t PM2.5 within 10 km</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Disadvantaged NSW Public Schools Are 4.5× More Likely to Sit Near Major Industrial Polluters</h3>
        <p class="figure-sub">Share of NSW public schools within 10 km of a Top-300 NPI emitter (bars) and mean nearby industrial PM2.5 across official ACARA ICSEA bands (7.0% below 1,000 vs 1.5% at 1,100+).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NSW Dept of Education (2,210 schools) × DCCEEW NPI 2024/25</span><span>Median ICSEA: 944 (≤5 km) vs 978 (&gt;10 km)</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'schools-corridors') {
    const rows = [
      { lbl: 'Port Kembla / Illawarra Steel', sub: '46 schools · BlueScope (42.6 t Benzene)', val: 15197, icsea: 'ICSEA 992', col: '#96281B' },
      { lbl: 'Newcastle / Tomago Smelter', sub: '32 schools · Tomago Aluminium (10.6k t SO₂)', val: 11176, icsea: 'ICSEA 906–965', col: '#B84B28' },
      { lbl: 'Lake Macq & Central Coast Coal', sub: '25 schools · Eraring & Vales Pt (58k t SO₂)', val: 9366, icsea: 'ICSEA 927–952', col: '#C96D34' },
      { lbl: 'Upper Hunter Coal Basin', sub: '11 schools · 519.6 t PM2.5 + 757 kg Lead', val: 3757, icsea: 'ICSEA 869–900', col: '#7A3E65' },
      { lbl: 'Wingecarribee / Berrima Cement', sub: '5 schools · Berrima Cement Works', val: 2438, icsea: 'ICSEA 1,015', col: '#586071' },
      { lbl: 'Lithgow / Mount Piper Coal', sub: '3 schools · 31.3k t SO₂ (lowest ICSEA)', val: 397, icsea: 'ICSEA 845', col: '#4A3870' },
    ];
    const W = 940, rowH = 44, padL = 265, padR = 195, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 16500) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Number of NSW public schoolchildren within 10 km of Top-300 industrial polluters by industrial corridor">`;
    for (const t of [0, 4000, 8000, 12000, 16000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t.toLocaleString('en-AU')}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="700" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.1" fill="var(--ink-muted)">${r.sub}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9.5).toFixed(1)}" width="${Math.max(6, x(r.val) - padL).toFixed(1)}" height="19" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${r.col}">${r.val.toLocaleString('en-AU')} students <tspan fill="var(--ink-muted)" font-weight="400">(${r.icsea})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Six Industrial Corridors Account for 93% of Exposed NSW Public Schoolchildren (≤10 km)</h3>
        <p class="figure-sub">Enrolled FTE public-school students within 10 km of a Top-300 NPI facility, paired with each corridor's median school ICSEA and dominant pollutant source.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Open Record Spatial Join (NSW Education × NPI 2024/25)</span><span><a href="/crosslinks/#schools">Search all 230 exposed schools &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'medicare-bb-states') {
    const rows = [
      { st: 'ACT', pre: 51.4, cur: 56.7, pk: 69.7, delta: '+5.3 pp', a16: '50.2%' },
      { st: 'WA', pre: 69.7, cur: 75.7, pk: 87.2, delta: '+6.0 pp', a16: '66.2%' },
      { st: 'Tas', pre: 72.8, cur: 80.8, pk: 79.7, delta: '+8.0 pp', a16: '74.6%' },
      { st: 'Qld', pre: 75.7, cur: 81.7, pk: 88.1, delta: '+6.0 pp', a16: '75.7%' },
      { st: 'SA', pre: 75.0, cur: 82.1, pk: 87.9, delta: '+7.1 pp', a16: '75.7%' },
      { st: 'Australia', pre: 77.8, cur: 83.6, pk: 88.8, delta: '+5.8 pp', a16: '78.7%', hi: true },
      { st: 'Vic', pre: 79.3, cur: 85.4, pk: 89.1, delta: '+6.1 pp', a16: '81.7%' },
      { st: 'NSW', pre: 82.2, cur: 87.0, pk: 90.9, delta: '+4.8 pp', a16: '83.8%' },
      { st: 'NT', pre: 78.7, cur: 90.7, pk: 91.2, delta: '+12.0 pp', a16: '89.1%' },
    ];
    const W = 900, rowH = 34, padL = 110, padR = 175, padT = 36, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + ((v - 45) / 52) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australian state GP bulk-billing rates in October 2025 vs October 2026 and June 2021 peak">`;
    // Legend
    svg += `<circle cx="${padL + 6}" cy="15" r="5" fill="#9A9080"/>`;
    svg += `<text x="${padL + 16}" y="19" font-family="var(--font-meta)" font-size="10" fill="var(--ink-soft)">Oct 2025 (Pre-Reform)</text>`;
    svg += `<circle cx="${padL + 172}" cy="15" r="6" fill="#1A5C44"/>`;
    svg += `<text x="${padL + 183}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="var(--ink)">Oct 2026 (Month 12)</text>`;
    svg += `<line x1="${padL + 332}" y1="9" x2="${padL + 332}" y2="21" stroke="#96281B" stroke-width="2"/>`;
    svg += `<text x="${padL + 340}" y="19" font-family="var(--font-meta)" font-size="10" fill="#96281B">Jun 2021 Peak</text>`;
    for (const t of [50, 60, 70, 80, 90]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      if (r.hi) svg += `<rect x="${padL}" y="${(ym - 14).toFixed(1)}" width="${W - padL - padR}" height="28" fill="var(--accent)" fill-opacity="0.06"/>`;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="${r.hi || r.st === 'ACT' || r.st === 'NT' ? '700' : '500'}" fill="var(--ink)">${r.st}</text>`;
      svg += `<line x1="${x(r.pre).toFixed(1)}" y1="${ym.toFixed(1)}" x2="${x(r.cur).toFixed(1)}" y2="${ym.toFixed(1)}" stroke="${r.st === 'ACT' ? '#96281B' : '#1A5C44'}" stroke-width="3.5" stroke-opacity="0.85"/>`;
      svg += `<circle cx="${x(r.pre).toFixed(1)}" cy="${ym.toFixed(1)}" r="4.5" fill="#9A9080"/>`;
      svg += `<circle cx="${x(r.cur).toFixed(1)}" cy="${ym.toFixed(1)}" r="5.5" fill="${r.st === 'ACT' ? '#96281B' : '#1A5C44'}"/>`;
      svg += `<line x1="${x(r.pk).toFixed(1)}" y1="${(ym - 7).toFixed(1)}" x2="${x(r.pk).toFixed(1)}" y2="${(ym + 7).toFixed(1)}" stroke="#96281B" stroke-width="2" stroke-opacity="0.75"/>`;
      const lblX = Math.max(x(r.cur), x(r.pk)) + 10;
      svg += `<text x="${lblX.toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${r.st === 'ACT' ? '#96281B' : '#1A5C44'}">${r.cur.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">(${r.delta} · 16–64: ${r.a16})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Every State Rebounded After November 2025 — Yet ACT Remains Stuck at 56.7%</h3>
        <p class="figure-sub">GP bulk-billing rate in October 2025 (grey dot) vs October 2026 (solid dot) against each jurisdiction's June 2021 peak (red tick). Tasmania is the only state to surpass its 2021 peak.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW Monthly Medicare Bulk Billing Data (Table 2, Oct 2026)</span><span>NT jumped +12.0 pp to 90.7%</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'medicare-bb-lgas') {
    const rows = [
      { lbl: 'Subiaco (WA)', val: 50.3, note: '+1.5 pp · 16–64: 40.9%', col: '#96281B' },
      { lbl: 'Mosman Park (WA)', val: 51.2, note: '+2.2 pp · 16–64: 41.6%', col: '#96281B' },
      { lbl: 'Mosman (NSW)', val: 54.0, note: '+4.4 pp · 16–64: 50.2%', col: '#96281B' },
      { lbl: 'Woollahra (NSW)', val: 57.4, note: '+4.3 pp · 16–64: 51.7%', col: '#B84B28' },
      { lbl: 'Queanbeyan-Palerang (NSW)', val: 59.3, note: '+5.0 pp · 16–64: 51.1%', col: '#B84B28' },
      { lbl: 'Mount Isa (Qld) — Big Jumper', val: 85.4, note: '+16.9 pp since Oct 2025', col: '#1F4E79' },
      { lbl: 'Kalgoorlie-Boulder (WA) — #1 Jump', val: 88.8, note: '+18.1 pp since Oct 2025', col: '#1F4E79' },
      { lbl: 'Greater Bendigo (Vic) — Big Jump', val: 91.8, note: '+14.7 pp since Oct 2025', col: '#1F4E79' },
      { lbl: 'Blacktown (NSW)', val: 97.9, note: '+2.2 pp · Westmead ED 32%', col: '#1A5C44' },
      { lbl: 'Fairfield (NSW) — #1 Highest', val: 99.0, note: '+1.7 pp · 16–64: 98.6%', col: '#1A5C44' },
    ];
    const W = 920, rowH = 33, padL = 245, padR = 205, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 100) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Lowest, biggest-jumping, and highest Australian Local Government Areas by GP bulk-billing rate in October 2026">`;
    for (const t of [0, 25, 50, 75, 100]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i === 0 || i === 6 || i === 9 ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.val.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">(${r.note})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">A 49-Point Divide Across Australia's 506 Councils — Lowest, Biggest Jumpers, and Highest</h3>
        <p class="figure-sub">October 2026 GP bulk-billing rates for major LGAs (≥20,000 annual bulk-billed visits). Red = persistent bulk-billing deserts; blue = biggest regional post-reform jumpers; green = near-universal outer-metro councils.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW Monthly Medicare Bulk Billing Data (Table 3, Oct 2026)</span><span><a href="/health/#bulk-billing">Look up your council &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'donor-party-hedge') {
    const rows = [
      { name: 'Raytheon Australia', lab: 120.0, coa: 463.4, tot: 583.4 },
      { name: 'KPMG', lab: 264.9, coa: 286.4, tot: 551.3 },
      { name: 'Ernst & Young', lab: 316.9, coa: 49.8, tot: 366.7 },
      { name: 'Deloitte Touche Tohmatsu', lab: 178.4, coa: 175.0, tot: 353.4 },
      { name: 'Optus Networks', lab: 185.2, coa: 147.5, tot: 332.7 },
      { name: 'Telstra Limited', lab: 173.1, coa: 117.6, tot: 290.6 },
      { name: 'Built Pty Ltd', lab: 94.8, coa: 95.0, tot: 189.8 },
      { name: 'Sparke Helmore', lab: 0.0, coa: 160.9, tot: 160.9 },
      { name: 'Hanwha Defense AU (+A$67M ovr)', lab: 88.0, coa: 0.0, tot: 88.0 },
    ];
    const W = 900, rowH = 33, padL = 220, padR = 135, padT = 34, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 620) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="AEC political party receipts split between Labor and Coalition across top matched AusTender contractors">`;
    svg += `<rect x="${padL}" y="10" width="12" height="10" fill="#B52B27"/>`;
    svg += `<text x="${padL + 17}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">Labor (A$1.70M / 53% total)</text>`;
    svg += `<rect x="${padL + 205}" y="10" width="12" height="10" fill="#1F4E79"/>`;
    svg += `<text x="${padL + 222}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">Coalition (A$1.51M / 47% total)</text>`;
    for (const t of [0, 150, 300, 450, 600]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}k</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const wL = x(r.lab) - padL;
      const wC = x(r.coa) - padL;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 1 || i === 8 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      if (wL > 0) svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${wL.toFixed(1)}" height="17" fill="#B52B27" fill-opacity="0.9"/>`;
      if (wC > 0) svg += `<rect x="${(padL + wL).toFixed(1)}" y="${(ym - 8.5).toFixed(1)}" width="${wC.toFixed(1)}" height="17" fill="#1F4E79" fill-opacity="0.9"/>`;
      svg += `<text x="${(padL + wL + wC + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="var(--ink)">A$${r.tot.toFixed(0)}k</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Bipartisan Hedging: Top Federal Contractors Split A$3.21M Almost Evenly Between Labor &amp; Coalition</h3>
        <p class="figure-sub">Disclosed AEC Transparency Register party receipts (FY 2019–20 to FY 2024–25) among the 22 AusTender suppliers matched to A$5.98B in amended Commonwealth contracts.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AEC Transparency Register × AusTender OCDS (Open Record exact-entity join)</span><span><a href="/spend/">Explore AusTender × AEC &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'contractors-ato-tax') {
    const rows = [
      { name: 'Team Global Express (AEC donor)', inc: 2987, tax: 0, note: 'A$0 tax · A$11k AEC', col: '#96281B' },
      { name: 'NTT Australia (Home Affairs / APRA)', inc: 1472, tax: 0, note: 'A$0 tax · +A$1.0M overrun', col: '#96281B' },
      { name: 'Fujitsu Australia (Defence)', inc: 916, tax: 0, note: 'A$0 tax · +A$4.5M overrun', col: '#96281B' },
      { name: 'Capgemini Australia (Health)', inc: 833, tax: 0, note: 'A$0 tax · +A$4.9M overrun', col: '#96281B' },
      { name: 'Hanwha Defense AU (AEC donor)', inc: 295, tax: 0, note: 'A$0 tax · +A$66.7M overrun · A$88k AEC', col: '#96281B' },
      { name: 'Unisys Australia (Home Affairs)', inc: 219, tax: 0, note: 'A$0 tax · +A$5.5M overrun', col: '#B84B28' },
      { name: 'Omni Executive (AEC donor)', inc: 102, tax: 0.02, note: 'A$18k tax (0.02%) · +A$16.0M overrun', col: '#C96D34' },
    ];
    const W = 920, rowH = 38, padL = 240, padR = 250, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 3200) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ATO 2024-25 total income for major federal contractors paying zero or minimal Australian corporate income tax">`;
    for (const t of [0, 750, 1500, 2250, 3000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t === 0 ? 'A$0' : `A$${(t / 1000).toFixed(2)}B`}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${r.name.includes('Hanwha') || r.name.includes('Omni') ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.inc) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      const incLbl = r.inc >= 1000 ? `A$${(r.inc / 1000).toFixed(2)}B` : `A$${r.inc}M`;
      svg += `<text x="${(x(r.inc) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${incLbl} <tspan fill="var(--ink-muted)" font-weight="400">(${r.note})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Zero- &amp; Ultra-Low-Tax Federal Contractors in the ATO 2024–25 Register</h3>
        <p class="figure-sub">Total reported ATO 2024–25 income (bars) for exact-ABN-matched AusTender contractors paying A$0 (or 0.02% for Omni Executive) in federal corporate income tax. Tax is levied on net profit after deductions and capital write-offs.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO 2024–25 Entity Tax Information × AusTender OCDS × AEC</span><span><a href="/crosslinks/#tax">Explore all 4,298 ATO entities &rarr;</a></span></div>
    </figure>`;
  }

  return '';
}

function mdToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let inList = false;
  let inTable = false;
  let tableRows = [];

  const inline = (s) =>
    escHtml(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  const flushList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  const flushTable = () => {
    if (!inTable || !tableRows.length) return;
    const parseCells = (row) =>
      row
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());
    const headers = parseCells(tableRows[0]);
    const bodyStart = tableRows.length > 1 && /^[\s|:-]+$/.test(tableRows[1]) ? 2 : 1;
    const bodyRows = tableRows.slice(bodyStart).map(parseCells);
    out.push(
      `<div class="table-wrap dispatch-table-wrap"><table class="almanac-table"><thead><tr>${headers
        .map((h) => `<th>${inline(h)}</th>`)
        .join('')}</tr></thead><tbody>${bodyRows
        .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`
    );
    inTable = false;
    tableRows = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      flushTable();
      continue;
    }
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushList();
      inTable = true;
      tableRows.push(trimmed);
      continue;
    }
    flushTable();

    const embedMatch = trimmed.match(/^\{\{(map|chart):([a-z0-9-]+)\}\}$/);
    if (embedMatch) {
      flushList();
      flushTable();
      out.push(renderDispatchEmbed(embedMatch[1], embedMatch[2]));
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushList();
      out.push(`<h2>${inline(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith('### ')) {
      flushList();
      out.push(`<h3>${inline(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith('> ')) {
      flushList();
      out.push(`<blockquote class="dispatch-callout">${inline(trimmed.slice(2))}</blockquote>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
    } else {
      flushList();
      out.push(`<p>${inline(trimmed)}</p>`);
    }
  }
  flushList();
  flushTable();
  return out.join('\n');
}

function buildDispatches() {
  if (!fs.existsSync(DISPATCHES_DIR)) return [];
  const preferredOrder = [
    'accountability-triangle-donors-contracts-tax.md',
    'medicare-bulk-billing-one-year.md',
    'nsw-schools-industrial-pollution.md',
    'australia-charity-tax-subsidy.md',
    'australia-charity-giving-acnc.md',
    'australia-aid-vs-health-qlar.md',
    'nsw-rent-surge-bond-claims.md',
    'industrial-pollution-deaths.md',
    'hospitals-pollution-corridors.md',
    'nsw-housing-hospital-crunch.md',
  ];
  const allFiles = fs.readdirSync(DISPATCHES_DIR).filter((f) => f.endsWith('.md'));
  const files = [
    ...preferredOrder.filter((f) => allFiles.includes(f)),
    ...allFiles.filter((f) => !preferredOrder.includes(f)).sort(),
  ];

  const items = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(DISPATCHES_DIR, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const slug = meta.slug || file.replace(/\.md$/, '');
    items.push({ slug, meta, body });
  }

  // Render individual dispatch essay pages
  for (const d of items) {
    const m = d.meta;
    const kpis = [1, 2, 3, 4]
      .filter((n) => m[`kpi${n}_k`] && m[`kpi${n}_v`])
      .map(
        (n) => `<div class="stat-cell">
          <div class="stat-k">${escHtml(m[`kpi${n}_k`])}</div>
          <div class="stat-v${n === 1 ? ' is-bad' : n === 4 ? ' is-accent' : ''}">${escHtml(m[`kpi${n}_v`])}</div>
          <div class="stat-sub">${escHtml(m[`kpi${n}_sub`] || '')}</div>
        </div>`
      )
      .join('');

    const others = items
      .filter((x) => x.slug !== d.slug)
      .map(
        (x) => `<a class="index-entry" href="/dispatches/${escHtml(x.slug)}/">
          <div class="index-meta"><span>${escHtml(x.meta.kicker || 'Dispatch')}</span><span>${escHtml(x.meta.read_time || '')}</span></div>
          <span class="index-title">${escHtml(x.meta.title)}</span>
          <p class="index-dek">${escHtml(x.meta.subtitle || '')}</p>
        </a>`
      )
      .join('');

    const essayBody = `
      <div class="wrap desk-main">
        <header class="ql-wip-cover ${escHtml(m.theme || 'theme-environment')}">
          <div class="ql-wip-art">
            <img src="${escHtml(m.banner || '/assets/home-cover-banner.jpg')}" alt="${escHtml(m.title)}" fetchpriority="high">
          </div>
          <div class="ql-wip-plate">
            <h1>${escHtml(m.title)}</h1>
            <p class="ql-wip-byline"><strong>${escHtml(m.kicker || 'Open Record Dispatch')}</strong> &nbsp;·&nbsp; ${escHtml(m.date || '')} &nbsp;·&nbsp; ${escHtml(m.read_time || '5 min read')} &nbsp;·&nbsp; By Pete Owen</p>
            <hr class="ql-wip-rule">
            <p class="ql-wip-dek">${escHtml(m.subtitle || '')}</p>
            <hr class="ql-wip-rule">
            <div class="ql-wip-foot">
              <span class="ql-wip-sources">Sources: ${escHtml(m.sources || 'Australian public records')}</span>
              <div class="ql-wip-actions">
                ${m.cta_href ? `<a class="ql-wip-btn" href="${escHtml(m.cta_href)}">${escHtml(m.cta_label || 'Explore Live Data')} &rarr;</a>` : ''}
                <a class="ql-wip-btn ql-wip-btn-ghost" href="/dispatches/">All Dispatches</a>
              </div>
            </div>
          </div>
        </header>

        ${kpis ? `<section class="stat-ledger" aria-label="Dispatch headline figures">${kpis}</section>` : ''}

        <article class="dispatch-article">
          <div class="dispatch-prose">
            ${mdToHtml(d.body)}
          </div>

          <aside class="dispatch-cta-band">
            <div>
              <div class="finding-k">Inspect the Underlying Primary Data</div>
              <p style="margin:0.25rem 0 0;color:var(--ink-soft);">Every table, map, and statistic in this dispatch updates automatically from primary government feeds on Open Record.</p>
            </div>
            ${m.cta_href ? `<a class="ql-wip-btn" href="${escHtml(m.cta_href)}">${escHtml(m.cta_label || 'Open Interactive Desk')} &rarr;</a>` : ''}
          </aside>

          <section class="dispatch-more" aria-label="More Open Record Dispatches">
            <div class="section-rule-head" style="margin-top:2rem;">
              <h2>More Open Record Dispatches</h2>
              <a href="/dispatches/" style="color:var(--ink);font-weight:600;text-decoration:none;">View all &rarr;</a>
            </div>
            <div class="dispatch-more-grid">${others}</div>
          </section>
        </article>
      </div>`;

    const needsMap = /\{\{map:[a-z0-9-]+\}\}/.test(d.body);
    const needsLiveChart = /\{\{chart:(nsw-crunch-scatter|aus-aid-simulator)\}\}/.test(d.body);
    writeOut(
      `dispatches/${d.slug}/index.html`,
      renderPage({
        title: m.title,
        description: m.subtitle || m.title,
        canonicalPath: `/dispatches/${d.slug}/`,
        navKey: 'dispatches',
        body: essayBody,
        script: needsMap || needsLiveChart ? 'dispatch-visuals.js' : null,
        extraHead: needsMap ? '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css?v=1">' : '',
        extraBodyEnd: needsMap ? '<script src="/vendor/leaflet/leaflet.js?v=1"></script>' : '',
      })
    );
  }

  // Render /dispatches/ index page
  const lead = items[0];
  const leadHtml = lead
    ? `<header class="ql-wip-cover ${escHtml(lead.meta.theme || 'theme-environment')}">
        <a href="/dispatches/${escHtml(lead.slug)}/" class="ql-wip-art" style="display:block;text-decoration:none;">
          <img src="${escHtml(lead.meta.banner || '/assets/home-cover-banner.jpg')}" alt="${escHtml(lead.meta.title)}" fetchpriority="high">
        </a>
        <div class="ql-wip-plate">
          <h1><a href="/dispatches/${escHtml(lead.slug)}/" style="color:inherit;text-decoration:none;">${escHtml(lead.meta.title)}</a></h1>
          <p class="ql-wip-byline"><strong>Lead Investigation · ${escHtml(lead.meta.kicker || '')}</strong> &nbsp;·&nbsp; ${escHtml(lead.meta.date || '')} &nbsp;·&nbsp; ${escHtml(lead.meta.read_time || '')}</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">${escHtml(lead.meta.subtitle || '')}</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: ${escHtml(lead.meta.sources || '')}</span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="/dispatches/${escHtml(lead.slug)}/">Read Full Investigation &rarr;</a>
              ${lead.meta.cta_href ? `<a class="ql-wip-btn ql-wip-btn-ghost" href="${escHtml(lead.meta.cta_href)}">Open Live Map</a>` : ''}
            </div>
          </div>
        </div>
      </header>`
    : '';

  const cardsHtml = items
    .map(
      (d) => `<article class="desk-col">
        <a href="/dispatches/${escHtml(d.slug)}/" class="plate-wrap">
          <img class="plate-img" src="${escHtml(d.meta.card_img || d.meta.banner)}" alt="${escHtml(d.meta.title)}" loading="lazy">
        </a>
        <span class="kicker">${escHtml(d.meta.kicker || 'Dispatch')}</span>
        <h3><a href="/dispatches/${escHtml(d.slug)}/">${escHtml(d.meta.title)}</a></h3>
        <p>${escHtml(d.meta.subtitle || '')}</p>
        <div class="desk-foot"><span>${escHtml(d.meta.date || '')} · ${escHtml(d.meta.read_time || '')}</span><strong>Read dispatch &rarr;</strong></div>
      </article>`
    )
    .join('\n');

  writeOut(
    'dispatches/index.html',
    renderPage({
      title: 'Dispatches & Investigations',
      description: 'Original Australian public-data investigations from Open Record: industrial air-pollution mortality, public hospitals in pollution corridors, and NSW housing vs hospital capacity.',
      canonicalPath: '/dispatches/',
      navKey: 'dispatches',
      body: `<div class="wrap desk-main">
        ${leadHtml}
        <div class="section-rule-head" style="margin-top:2rem;">
          <h2>All Published Dispatches (${items.length})</h2>
          <span>Reproducible methods · Primary government sources · Honest caveats</span>
        </div>
        <section class="desk-trio">${cardsHtml}</section>
      </div>`,
    })
  );

  return items;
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

const CROSSLINKS_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-crosslinks">
        <div class="ql-wip-art">
          <img src="/assets/desk-crosslinks-banner.jpg" alt="Woodcut editorial illustration linking an archival ledger, terraced house, hospital clocktower, and industrial smokestacks with dashed survey lines" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Cross-Dataset Australian Investigations</h1>
          <p class="ql-wip-byline"><strong>Desk 08 · Original Live Cross-Joins</strong> &nbsp;·&nbsp; Housing × Hospitals &nbsp;·&nbsp; Pollution × Hospitals &nbsp;·&nbsp; FOI × Blowouts &nbsp;·&nbsp; ATO Tax × Contractors</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Live, auto-updating joins across official government datasets that agencies publish in separate silos — computed directly from Open Record’s primary AIHW, NSW OnlineDA, NPI, OAIC, AusTender, AEC, and 2024–25 ATO Corporate Tax feeds.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: AIHW · NSW OnlineDA · NPI · OAIC · AusTender · AEC · ATO 2024–25</span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#cl-tabs">Explore 4 Live Cross-Joins &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Cross-dataset headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Housing × ED Correlation</div>
          <div class="stat-v is-bad" id="kpi-cl-rho">—</div>
          <div class="stat-sub" id="kpi-cl-rho-sub">Loading NSW LHD join…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Hospitals Near Polluters</div>
          <div class="stat-v is-accent" id="kpi-cl-poll">—</div>
          <div class="stat-sub" id="kpi-cl-poll-sub">Loading 15 km spatial join…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Defence Overruns</div>
          <div class="stat-v is-bad" id="kpi-cl-def">—</div>
          <div class="stat-sub" id="kpi-cl-def-sub">Loading FOI × AusTender…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Agencies Cross-Matched</div>
          <div class="stat-v" id="kpi-cl-matched">—</div>
          <div class="stat-sub" id="kpi-cl-matched-sub">OAIC FOI × AusTender OCDS</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-crosslinks)" aria-label="Key cross-dataset findings">
        <div class="desk-findings-head">
          <h2>What the Cross-Joins Reveal</h2>
          <span>Computed live across 5 government APIs</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Growth Corridor Crunch</div><p class="finding-v" id="cl-find-1">Joining NSW councils to Local Health Districts…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Toxic Hospital Corridors</div><p class="finding-v" id="cl-find-2">Running Haversine spatial join (663 hospitals × 300 emitters)…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Secrecy × Blowouts Hotspot</div><p class="finding-v" id="cl-find-3">Joining OAIC FOI refusals to AusTender overruns…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="cl-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-crunch" data-tab="crunch">1. NSW Housing × Hospitals</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-poll" data-tab="pollution">2. Hospitals × Pollution</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-sec" data-tab="secrecy">3. FOI Secrecy × Blowouts</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-ato" data-tab="tax">4. ATO Corporate Tax (2024–25)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-schools" data-tab="schools">5. NSW Schools × Pollution (127)</button>
      </div>

      <div id="cl-status" class="desk-status"></div>

      <section id="panel-crunch" class="tab-panel" role="tabpanel">
        <div class="note-strip">
          <strong>Honest caveat:</strong> Metro hospitals also treat higher-acuity patients than regional towns, so housing approvals did not cause today’s ED waits. The policy insight is forward-looking: NSW is queuing tens of thousands of new households directly into hospital catchments already operating at 31–43% ED ≤4h.
        </div>
        <div class="figure-block">
          <h2 class="figure-title">NSW Housing Pipeline vs Local Health District Emergency Throughput</h2>
          <p class="figure-sub">Bubble area = annual LHD emergency presentations. Top-left quadrant flags high-growth catchments whose hospitals are already most overcrowded.</p>
          <div class="figure-svg-wrap" id="cl-crunch-svg"></div>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-crunch-table">
            <thead>
              <tr>
                <th data-sort="lhd" data-default-dir="asc" data-tip="Official NSW Health Local Health District mapped to its constituent councils.">NSW Local Health District</th>
                <th class="num" data-sort="approved" data-tip="New dwellings approved by constituent councils in the recent 60-day NSW OnlineDA window.">Approved (60d)</th>
                <th class="num" data-sort="backlog" data-tip="Proposed dwellings currently sitting in undecided council DA backlogs.">Backlog Homes</th>
                <th class="num" data-sort="pipeline" data-tip="Combined recent approvals + undecided backlog dwellings entering this hospital catchment.">Total Pipeline</th>
                <th class="num" data-sort="w_ed4" data-default-dir="asc" data-tip="Presentation-weighted share of emergency patients departing within 4 hours across all LHD public hospitals.">Weighted ED &le;4h</th>
                <th data-tip="Most overcrowded anchor hospital inside this Local Health District.">Most Stretched Hospital</th>
              </tr>
            </thead>
            <tbody id="cl-crunch-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-poll" class="tab-panel" role="tabpanel" hidden>
        <div class="view-toggle-bar" role="group" aria-label="Spatial join radius">
          <span class="view-toggle-lbl">Search Radius:</span>
          <button type="button" class="ctl-btn" data-radius="5" aria-pressed="false">Within 5 km</button>
          <button type="button" class="ctl-btn" data-radius="15" aria-pressed="true">Within 15 km</button>
          <button type="button" class="ctl-btn" data-radius="25" aria-pressed="false">Within 25 km</button>
          <span class="view-toggle-hint">Exact Haversine distance (663 public hospitals × Top 300 NPI facilities)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-poll-search" type="search" placeholder="Search hospital, state, or nearby emitter…">
          <select class="ctl-select" id="cl-poll-state" aria-label="Filter by state"><option value="">All states</option></select>
          <span class="ctl-count" id="cl-poll-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-poll-table">
            <thead>
              <tr>
                <th data-sort="hospital_name" data-default-dir="asc" data-tip="Public hospital and closest Top-300 NPI industrial facility within the selected radius.">Hospital &amp; Nearest Major Emitter</th>
                <th class="num" data-sort="ed_presentations" data-tip="Annual emergency department presentations at this public hospital.">ED Visits/yr</th>
                <th class="num" data-sort="pm25_t" data-tip="Combined annual PM2.5 fine particulate emissions (tonnes) from Top-300 industrial sites within radius.">PM2.5</th>
                <th class="num" data-sort="so2_t" data-tip="Combined annual sulfur dioxide emissions (tonnes) within radius.">SO&#8322;</th>
                <th class="num" data-sort="lead_kg" data-tip="Combined annual lead emissions (kg) within radius.">Lead</th>
                <th class="num" data-sort="benzene_kg" data-tip="Combined annual carcinogenic benzene emissions (kg) within radius.">Benzene</th>
                <th class="num" data-sort="arsenic_kg" data-tip="Combined annual carcinogenic arsenic emissions (kg) within radius.">Arsenic</th>
              </tr>
            </thead>
            <tbody id="cl-poll-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-sec" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Honest statistical finding:</strong> Across all 43 matched agencies, FOI refusal rate does <em>not</em> correlate linearly with overrun size (ρ = 0.00) because small regulators like ASIC refuse heavily despite tiny procurement budgets. Instead, risk concentrates sharply in top-right outliers led by <strong>Defence</strong> (72% of all federal blowouts, 69.5% YTD PI refusal) and <strong>Home Affairs</strong> (63.5% late decisions, #1 in Cabinet &amp; Deliberative secrecy).
        </div>
        <div class="view-toggle-bar" role="group" aria-label="FOI reporting period">
          <span class="view-toggle-lbl">FOI Period:</span>
          <button type="button" class="ctl-btn" data-sec-period="ytd" aria-pressed="true">FY 2025–26 Q1–Q3 YTD</button>
          <button type="button" class="ctl-btn" data-sec-period="full" aria-pressed="false">FY 2024–25 Full Year</button>
          <span class="view-toggle-hint">Bubble size = matched AEC political donor-contractors</span>
        </div>
        <div class="figure-block">
          <h2 class="figure-title">Accountability Quadrant — Public-Interest FOI Refusals vs AusTender Overruns</h2>
          <p class="figure-sub">Each dot is a Commonwealth agency matched across OAIC FOI statistics and AusTender OCDS contract amendments.</p>
          <div class="figure-svg-wrap" id="cl-secrecy-svg"></div>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-sec-search" type="search" placeholder="Search Commonwealth agency or top supplier…">
          <span class="ctl-count" id="cl-sec-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-sec-table">
            <thead>
              <tr>
                <th data-sort="agency" data-default-dir="asc" data-tip="Commonwealth agency matched across OAIC FOI scorecard and AusTender OCDS.">Commonwealth Agency &amp; Top Supplier</th>
                <th class="num" data-sort="overrun_aud" data-tip="Combined upward contract amendments in AusTender OCDS window.">Overruns</th>
                <th class="num" data-sort="ref_pct" data-tip="Share of decided public-interest FOI requests refused in full.">PI Refused %</th>
                <th class="num" data-sort="late_pct" data-tip="Share of FOI decisions finalised past statutory deadlines.">Late %</th>
                <th class="num" data-sort="s34_cab" data-tip="Section 34 Cabinet secrecy / Section 47C Deliberative exemptions cited (FY 2024–25).">Cab s34 / s47C</th>
                <th class="num" data-sort="donors" data-tip="Amended AusTender contractors for this agency matched to AEC political party donor returns.">AEC Donors</th>
              </tr>
            </thead>
            <tbody id="cl-sec-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-ato" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Important accounting context:</strong> Corporate income tax is levied on net taxable profit (30%), not gross revenue — companies with major capital write-offs, prior-year losses, or low margins can legally record A$0 tax payable in a given year. Below are exact ABN matches to AusTender federal contractors and canonical matches to Top-300 NPI industrial polluters from the official <strong>ATO 2024–25 Report of Entity Tax Information</strong> (4,298 corporations ≥ A$100M income; 1,149 / 26.7% recorded A$0 tax payable).
        </div>
        <div class="view-toggle-bar" role="group" aria-label="ATO corporate tax cross-link view">
          <span class="view-toggle-lbl">Dataset View:</span>
          <button type="button" class="ctl-btn" data-atoview="polluters" aria-pressed="true">ATO × Top Polluters (42)</button>
          <button type="button" class="ctl-btn" data-atoview="contractors" aria-pressed="false">ATO × AusTender Contractors (28)</button>
          <button type="button" class="ctl-btn" data-atoview="zero" aria-pressed="false">Largest A$0-Tax Entities (250)</button>
          <button type="button" class="ctl-btn" data-atoview="top" aria-pressed="false">Top Corporate Taxpayers (150)</button>
          <span class="view-toggle-hint">Source: ATO 2024–25 Entity Tax &amp; PRRT (data.gov.au)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-ato-search" type="search" placeholder="Search company, ABN, agency, or state…">
          <span class="ctl-count" id="cl-ato-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-ato-table">
            <thead id="cl-ato-thead"></thead>
            <tbody id="cl-ato-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-schools" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>NSW Public Schools × Top-300 Industrial Polluters (2,210 schools joined):</strong> <strong>42,564 students across 127 public schools</strong> sit within 10 km of a Top-300 NPI emitter (9,379 within 5 km · 80,878 within 15 km), and below-average ICSEA schools (&lt;1,000) face <strong>4.5×</strong> the exposure rate of advantaged schools (1,100+). Read <a href="/dispatches/nsw-schools-industrial-pollution/">Dispatch 08 &rarr;</a>
        </div>
        <div class="view-toggle-bar" role="group" aria-label="School pollution radius">
          <span class="view-toggle-lbl">Radius:</span>
          <button type="button" class="ctl-btn" data-sch-radius="5" aria-pressed="false">Within 5 km (31)</button>
          <button type="button" class="ctl-btn" data-sch-radius="10" aria-pressed="true">Within 10 km (127)</button>
          <button type="button" class="ctl-btn" data-sch-radius="15" aria-pressed="false">Within 15 km (230)</button>
          <span class="view-toggle-hint">NSW Education Master CSV × NPI 2024/25</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-sch-search" type="search" placeholder="Search school, suburb, LGA, or emitter…">
          <select class="ctl-select" id="cl-sch-lga" aria-label="Filter by LGA"><option value="">All LGAs</option></select>
          <span class="ctl-count" id="cl-sch-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-sch-table">
            <thead>
              <tr>
                <th data-sort="name" data-default-dir="asc" data-tip="NSW public school, suburb, LGA, and nearest Top-300 NPI industrial facility.">Public School &amp; Nearest Emitter</th>
                <th class="num" data-sort="enrol" data-tip="Latest annual full-time equivalent (FTE) student enrolments.">Students</th>
                <th class="num" data-sort="icsea" data-default-dir="asc" data-tip="ACARA Index of Community Socio-Educational Advantage (1,000 = Australian average; lower = greater disadvantage).">ICSEA</th>
                <th class="num" data-sort="min_km" data-default-dir="asc" data-tip="Exact Haversine distance (km) to the nearest Top-300 NPI industrial facility.">Dist.</th>
                <th class="num" data-sort="pm25" data-tip="Combined annual PM2.5 (tonnes) emitted by Top-300 NPI facilities within the active radius.">PM2.5 (t)</th>
                <th class="num" data-sort="so2" data-tip="Combined annual Sulphur Dioxide (SO₂, tonnes) emitted within the active radius.">SO&#8322; (t)</th>
                <th class="num" data-sort="tox" data-tip="Combined Lead (kg) and carcinogenic Benzene (kg) emitted within the active radius.">Lead / Benzene</th>
              </tr>
            </thead>
            <tbody id="cl-sch-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const IMPACT_BODY = `
    <div class="wrap desk-main ql-desk-main">
      <header class="ql-wip-cover theme-impact">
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

      <section class="desk-findings" style="--desk-pillar:var(--pillar-impact)" aria-label="Key QLAR findings">
        <div class="desk-findings-head">
          <h2>What the Active Weights &amp; Baseline Show</h2>
          <span>Live recalculation across active lens</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Biggest Welfare Shortfall</div><p class="finding-v" id="qlar-find-1">Calculating active lens…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Top Overall INT Priority</div><p class="finding-v" id="qlar-find-2">Calculating INT score…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Highest Marginal Return</div><p class="finding-v" id="qlar-find-3">Calculating QLAR per $1k…</p></div>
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
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-charities" data-tab="charities">3. Australian Charities (ACNC 2024)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-method" data-tab="method">4. Methodology &amp; Caveats</button>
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
                <th data-tip="Rank under active sort order and moral weights.">#</th>
                <th data-key="name" data-tip="Welfare or health issue paired with its highest-leverage marginal intervention.">Cause &amp; Best Marginal Intervention</th>
                <th data-tip="Share of annual QLAR lost from Premature Death (blue), Illness &amp; Severe Agony (coral), and Poverty/Deprivation (ochre).">3-Pillar Mix</th>
                <th class="num" data-key="qlar_total_m" data-tip="Total annual Quality-of-Life-Years lost below your selected Replacement Baseline (millions/yr).">Size (QLAR/yr)</th>
                <th class="num" data-key="usd_per_qlar" data-tip="Current global aid and public spending per QLAR lost — lower numbers mean a more neglected problem.">$/QLAR</th>
                <th class="num" data-key="marg_qlar_per_1k" data-tip="Estimated marginal QLAR gained per US$1,000 spent on the best proven intervention (GiveWell &amp; impactverse models).">QLAR/$1k</th>
                <th class="num" data-key="int_score" aria-sort="descending" data-tip="Composite 0–100 priority score combining Importance (25%), Neglectedness (30%), and Tractability (45%).">INT</th>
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

      <section id="panel-charities" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official ACNC 2024 Register &amp; ATO 2023–24 Tax Subsidies:</strong> Search <strong>54,233 reporting charities</strong> (A$14.20B donations · A$2.44B overseas grants · A$330.45B net assets), all <strong>34,197 DGR tax categories</strong>, and the <strong>Top 150 postcodes by charitable tax rebates</strong>. Read <a href="/dispatches/australia-charity-giving-acnc/">Dispatch 06</a> &amp; <a href="/dispatches/australia-charity-tax-subsidy/">Dispatch 07 &rarr;</a>
        </div>

        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="ACNC 2024 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Reporting Charities</div>
            <div class="stat-v is-accent" id="kpi-acnc-n">—</div>
            <div class="stat-sub" id="kpi-acnc-n-sub">Loading ACNC 2024 AIS…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Public Donations</div>
            <div class="stat-v" id="kpi-acnc-don">—</div>
            <div class="stat-sub" id="kpi-acnc-don-sub">Donations &amp; bequests (2024)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Grants Sent Overseas</div>
            <div class="stat-v is-good" id="kpi-acnc-os">—</div>
            <div class="stat-sub" id="kpi-acnc-os-sub">Share of donations sent abroad</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Total Net Assets</div>
            <div class="stat-v" id="kpi-acnc-net">—</div>
            <div class="stat-sub" id="kpi-acnc-net-sub">Across all reporting charities</div>
          </div>
        </section>

        <div class="view-toggle-bar" role="group" aria-label="ACNC charity explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-acnc-view="donations" aria-pressed="true">Top 200 by Donations</button>
          <button type="button" class="ctl-btn" data-acnc-view="overseas" aria-pressed="false">Top 150 Overseas Aid</button>
          <button type="button" class="ctl-btn" data-acnc-view="assets" aria-pressed="false">Top 150 Net Assets</button>
          <button type="button" class="ctl-btn" data-acnc-view="kmp" aria-pressed="false">Top 150 Exec (KMP) Pay</button>
          <button type="button" class="ctl-btn" data-acnc-view="dgr" aria-pressed="false">DGR Categories (34,197)</button>
          <button type="button" class="ctl-btn" data-acnc-view="postcodes" aria-pressed="false">Top 150 Postcodes (Tax Rebates)</button>
          <span class="view-toggle-hint">Sources: ACNC 2024 AIS &amp; ATO 2023–24</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="acnc-search" type="search" placeholder="Search charity, ABN, sector, or state…">
          <span class="ctl-count" id="acnc-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="acnc-table">
            <thead id="acnc-thead"></thead>
            <tbody id="acnc-tbody"></tbody>
          </table>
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
copyDir(path.join(SRC, 'vendor'), path.join(DIST, 'vendor'));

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
    description: 'Interactive Australian industrial air-pollution mortality map and National Pollutant Inventory emissions across 2,514 facilities and 2,414 ABS SA2 communities.',
    navKey: 'environment',
    body: ENV_BODY,
    script: 'desk-environment.js',
    extraHead: '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css?v=1">',
    extraBodyEnd: '<script src="/vendor/leaflet/leaflet.js?v=1"></script>',
  },
  {
    out: 'crosslinks/index.html',
    canonicalPath: '/crosslinks/',
    title: 'Cross-Dataset Investigations',
    description: 'Live cross-dataset Australian public data joins: NSW housing pipelines vs hospital ED crowding, 68 public hospitals near top industrial polluters, and agency FOI secrecy vs AusTender blowouts.',
    navKey: 'crosslinks',
    body: CROSSLINKS_BODY,
    script: 'desk-crosslinks.js',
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

const dispatches = buildDispatches();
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
const allSitemapPaths = [
  ...PAGES.map((p) => p.canonicalPath),
  '/dispatches/',
  ...dispatches.map((d) => `/dispatches/${d.slug}/`),
];
writeOut(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allSitemapPaths
    .map((cp) => `  <url><loc>${SITE_URL}${cp}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`
);

const rssItems = dispatches
  .map(
    (d) => `    <item>
      <title>${escHtml(d.meta.title)}</title>
      <link>${SITE_URL}/dispatches/${escHtml(d.slug)}/</link>
      <guid>${SITE_URL}/dispatches/${escHtml(d.slug)}/</guid>
      <description>${escHtml(d.meta.subtitle || '')}</description>
    </item>`
  )
  .join('\n');

writeOut(
  'feed.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Open Record</title>
    <link>${SITE_URL}/</link>
    <description>Australian public data &amp; records — FOI, housing, public spending, hospitals, cost of living, environment, and original data dispatches.</description>
    <language>en-AU</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`
);

const ms = (performance.now() - t0).toFixed(0);
console.log(
  `Built Open Record -> dist/ in ${ms}ms (${PAGES.length + dispatches.length + 1} pages${INCLUDE_DRAFTS ? ` + ${draftCount} dev draft(s)` : ', production — 0 drafts'})`
);
