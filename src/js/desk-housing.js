import {
  esc,
  fetchJson,
  fmtInt,
  fmtDec,
  fmtAud,
  fmtPct,
  fmtDate,
  setText,
  initTabs,
  sortBy,
} from './core.js';

let data = null;
let rent = null;

const state = {
  councilView: 'speed',
  councilSearch: '',
  councilSort: { sortKey: 'dwellings_approved', sortDir: 'desc' },
  majorSearch: '',
  rentView: 'nsw_rents',
  rentSearch: '',
  rentSort: { sortKey: 'chg_5y_pct', sortDir: 'desc' },
};

const RENT_VIEWS = {
  nsw_rents: {
    defaultSort: { sortKey: 'chg_5y_pct', sortDir: 'desc' },
    cols: [
      {
        key: 'postcode',
        label: 'NSW Postcode & Suburbs',
        defaultDir: 'asc',
        tip: 'NSW postcode and localities from official NSW Fair Trading rental bond lodgements (Jun–Nov 2026 vs 2021).',
        render: (r) => `<span class="cell-primary cell-mono">${esc(r.postcode)}</span> <span class="cell-primary">${esc(r.suburb)}</span><span class="cell-sub">${esc(r.region || 'NSW')} · ${fmtInt(r.leases_2026)} signed leases (6m)</span>`,
      },
      {
        key: 'median_2026',
        label: '2026 Median',
        num: true,
        tip: 'Median weekly signed rent (all dwellings) lodged with NSW Fair Trading Jun–Nov 2026.',
        render: (r) => `<strong>A$${fmtInt(r.median_2026)}/wk</strong>`,
      },
      {
        key: 'median_2021',
        label: '2021 Base',
        num: true,
        tip: 'Baseline median weekly signed rent in calendar year 2021.',
        render: (r) => (r.median_2021 != null ? `A$${fmtInt(r.median_2021)}` : '—'),
      },
      {
        key: 'chg_5y_pct',
        label: '5-Yr Surge %',
        num: true,
        tip: 'Percentage jump in actual median signed weekly rent from 2021 to 2026.',
        cellClass: (r) => ((r.chg_5y_pct || 0) >= 55 ? 'cell-bad' : ''),
        render: (r) => (r.chg_5y_pct != null ? `<strong>${r.chg_5y_pct > 0 ? '+' : ''}${fmtPct(r.chg_5y_pct, 1)}</strong>` : '—'),
      },
      {
        key: 'chg_5y_aud',
        label: '5-Yr +$/wk',
        num: true,
        tip: 'Weekly dollar increase in median signed rent since 2021 (multiply by 52 for annual extra rent).',
        render: (r) => (r.chg_5y_aud != null ? `${r.chg_5y_aud > 0 ? '+' : ''}A$${fmtInt(r.chg_5y_aud)}` : '—'),
      },
      {
        key: 'house_2026',
        label: 'House / Flat',
        num: true,
        tip: '2026 median weekly rent split between Houses/Townhouses vs Flats/Units.',
        render: (r) => `${r.house_2026 ? `A$${fmtInt(r.house_2026)}` : '—'} <span class="cell-sub">Flat: ${r.flat_2026 ? `A$${fmtInt(r.flat_2026)}` : '—'}</span>`,
      },
    ],
  },
  nsw_disputes: {
    defaultSort: { sortKey: 'agent_claim_pct', sortDir: 'desc' },
    cols: [
      {
        key: 'postcode',
        label: 'NSW Postcode & Suburbs',
        defaultDir: 'asc',
        tip: 'NSW postcode matched to Q1–Q3 2026 Fair Trading rental bond refund records.',
        render: (r) => `<span class="cell-primary cell-mono">${esc(r.postcode)}</span> <span class="cell-primary">${esc(r.suburb)}</span><span class="cell-sub">${esc(r.region || 'NSW')} · ${fmtInt(r.refunds_2026)} refunds</span>`,
      },
      {
        key: 'agent_claim_pct',
        label: 'Any Agent Claim %',
        num: true,
        tip: 'Share of refunded bonds where any dollar amount was paid to the landlord/agent (NSW statewide avg: 37.5%).',
        cellClass: (r) => ((r.agent_claim_pct || 0) >= 48 ? 'cell-bad' : (r.agent_claim_pct || 100) <= 28 ? 'cell-good' : ''),
        render: (r) => (r.agent_claim_pct != null ? `<strong>${fmtPct(r.agent_claim_pct, 1)}</strong>` : '—'),
      },
      {
        key: 'agent_full_pct',
        label: 'Taken In Full %',
        num: true,
        tip: 'Share of refunded bonds where 100% of the bond was paid to the landlord/agent and A$0 returned to the tenant.',
        cellClass: (r) => ((r.agent_full_pct || 0) >= 20 ? 'cell-bad' : ''),
        render: (r) => (r.agent_full_pct != null ? fmtPct(r.agent_full_pct, 1) : '—'),
      },
      {
        key: 'agent_dollar_pct',
        label: '% Bond $ Kept',
        num: true,
        tip: 'Total bond dollars paid to landlords/agents as a percentage of all bond dollars refunded in this postcode.',
        render: (r) => (r.agent_dollar_pct != null ? fmtPct(r.agent_dollar_pct, 1) : '—'),
      },
      {
        key: 'median_months',
        label: 'Median Stay',
        num: true,
        tip: 'Median tenancy duration (months) from bond lodgement to refund.',
        render: (r) => (r.median_months != null ? `${fmtDec(r.median_months, 1)} mo` : '—'),
      },
      {
        key: 'median_2026',
        label: '2026 Rent',
        num: true,
        tip: '2026 median weekly signed rent in this postcode.',
        render: (r) => `A$${fmtInt(r.median_2026)}/wk`,
      },
    ],
  },
  vic_suburbs: {
    defaultSort: { sortKey: 'chg_5y_pct', sortDir: 'desc' },
    cols: [
      {
        key: 'suburb',
        label: 'Victoria Suburb / Town',
        defaultDir: 'asc',
        tip: 'Suburb or regional town from Homes Victoria RTBA Moving Annual Median Rents (Jun 2026).',
        render: (r) => `<span class="cell-primary">${esc(r.suburb)}</span><span class="cell-sub">${esc(r.region)} · ${fmtInt(r.count_2026)} annual lettings</span>`,
      },
      {
        key: 'median_2026',
        label: 'Jun 2026 Median',
        num: true,
        tip: 'Moving annual median weekly rent (All Properties) for year ending June 2026.',
        render: (r) => `<strong>A$${fmtInt(r.median_2026)}/wk</strong>`,
      },
      {
        key: 'median_2021',
        label: 'Jun 2021',
        num: true,
        tip: 'Baseline moving annual median weekly rent in June 2021.',
        render: (r) => (r.median_2021 != null ? `A$${fmtInt(r.median_2021)}` : '—'),
      },
      {
        key: 'chg_5y_pct',
        label: '5-Yr Surge %',
        num: true,
        tip: '5-year percentage surge from June 2021 to June 2026.',
        cellClass: (r) => ((r.chg_5y_pct || 0) >= 50 ? 'cell-bad' : ''),
        render: (r) => (r.chg_5y_pct != null ? `<strong>${r.chg_5y_pct > 0 ? '+' : ''}${fmtPct(r.chg_5y_pct, 1)}</strong>` : '—'),
      },
      {
        key: 'chg_1y_pct',
        label: '1-Yr YoY %',
        num: true,
        tip: '1-year change from June 2025 to June 2026.',
        render: (r) => (r.chg_1y_pct != null ? `${r.chg_1y_pct > 0 ? '+' : ''}${fmtPct(r.chg_1y_pct, 1)}` : '—'),
      },
      {
        key: 'house_3br_2026',
        label: '3br House / 2br Flat',
        num: true,
        tip: 'Jun 2026 median weekly rent for 3-bedroom houses vs 2-bedroom flats.',
        render: (r) => `${r.house_3br_2026 ? `A$${fmtInt(r.house_3br_2026)}` : '—'} <span class="cell-sub">2br Flat: ${r.flat_2br_2026 ? `A$${fmtInt(r.flat_2br_2026)}` : '—'}</span>`,
      },
    ],
  },
};

function renderVicRentChart(history) {
  const wrap = document.getElementById('rent-vic-chart');
  if (!wrap || !history?.length) return;
  const W = 880, H = 250, L = 58, R = 108, T = 22, B = 34;
  const maxV = Math.max(...history.map((r) => r.metro_melbourne || 0), 650) * 1.1;
  const minV = 100;
  const x = (i) => L + (i / Math.max(1, history.length - 1)) * (W - L - R);
  const y = (v) => T + (1 - (v - minV) / (maxV - minV)) * (H - T - B);

  const ticks = [150, 300, 450, 600, 700].filter((t) => t <= maxV);
  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="26-year Victorian moving annual median rent: Metro Melbourne versus Regional Victoria 2000 to 2026">`;
  for (const t of ticks) {
    out += `<line x1="${L}" x2="${W - R}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
    out += `<text x="${L - 8}" y="${(y(t) + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}</text>`;
  }

  // Highlight post-2021 surge window
  const idx21 = history.findIndex((r) => r.quarter.includes('2021'));
  if (idx21 >= 0) {
    out += `<rect x="${x(idx21).toFixed(1)}" y="${T}" width="${(W - R - x(idx21)).toFixed(1)}" height="${(H - T - B).toFixed(1)}" fill="var(--bad)" fill-opacity="0.06"/>`;
    out += `<text x="${(x(idx21) + 6).toFixed(1)}" y="${T + 13}" font-family="var(--font-meta)" font-size="9.5" font-weight="600" fill="var(--bad)">2021–2026 SURGE</text>`;
  }

  const ptsMetro = history.map((r, i) => `${x(i).toFixed(1)},${y(r.metro_melbourne).toFixed(1)}`).join(' ');
  const ptsReg = history
    .map((r, i) => (r.regional_vic != null ? `${x(i).toFixed(1)},${y(r.regional_vic).toFixed(1)}` : null))
    .filter(Boolean)
    .join(' ');

  out += `<polyline fill="none" stroke="var(--pillar-housing)" stroke-width="2.4" points="${ptsMetro}"/>`;
  if (ptsReg) out += `<polyline fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 3" points="${ptsReg}"/>`;

  const last = history[history.length - 1];
  const lx = x(history.length - 1);
  out += `<circle cx="${lx.toFixed(1)}" cy="${y(last.metro_melbourne).toFixed(1)}" r="4" fill="var(--pillar-housing)"/>`;
  out += `<text x="${(lx + 8).toFixed(1)}" y="${(y(last.metro_melbourne) + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="700" fill="var(--pillar-housing)">Melb A$${last.metro_melbourne}/wk</text>`;
  if (last.regional_vic != null) {
    out += `<circle cx="${lx.toFixed(1)}" cy="${y(last.regional_vic).toFixed(1)}" r="3.5" fill="var(--accent)"/>`;
    out += `<text x="${(lx + 8).toFixed(1)}" y="${(y(last.regional_vic) + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="700" fill="var(--accent)">Reg A$${last.regional_vic}/wk</text>`;
  }

  // X-axis milestone years
  const milestoneYrs = ['2000', '2005', '2010', '2015', '2021', '2026'];
  for (const yr of milestoneYrs) {
    const idx = history.findIndex((r) => r.quarter.includes(yr));
    if (idx >= 0) {
      out += `<text x="${x(idx).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${yr}</text>`;
    }
  }
  out += '</svg>';
  wrap.innerHTML = out;
}

function renderRentHeader() {
  const thead = document.getElementById('rent-thead');
  if (!thead) return;
  const spec = RENT_VIEWS[state.rentView];
  thead.innerHTML = `<tr>${spec.cols
    .map((c) => {
      const active = state.rentSort.sortKey === c.key;
      const arrow = active ? (state.rentSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-rsort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;
  thead.querySelectorAll('th[data-rsort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.rsort;
      if (state.rentSort.sortKey === k) {
        state.rentSort.sortDir = state.rentSort.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.rentSort.sortKey = k;
        state.rentSort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderRentHeader();
      renderRentTable();
    });
  });
}

function renderRentTable() {
  if (!rent) return;
  const spec = RENT_VIEWS[state.rentView];
  let rows =
    state.rentView === 'vic_suburbs'
      ? rent.vic_suburbs || []
      : state.rentView === 'nsw_disputes'
      ? (rent.nsw_postcodes || []).filter((r) => r.agent_claim_pct != null)
      : rent.nsw_postcodes || [];

  const q = state.rentSearch.trim().toLowerCase();
  if (q) {
    rows = rows.filter((r) =>
      `${r.postcode || ''} ${r.suburb || ''} ${r.region || ''}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.rentSort.sortKey, state.rentSort.sortDir);
  const unit = state.rentView === 'vic_suburbs' ? 'Victorian suburbs' : 'NSW postcodes';
  setText('rent-count', `${fmtInt(sorted.length)} ${unit}`);
  const tbody = document.getElementById('rent-tbody');
  if (!tbody) return;
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map(
      (r) => `<tr>${spec.cols
        .map((c) => {
          const dyn = c.cellClass ? c.cellClass(r) : '';
          const cls = [c.num ? 'num' : '', dyn].filter(Boolean).join(' ');
          return `<td${cls ? ` class="${cls}"` : ''}>${c.render(r)}</td>`;
        })
        .join('')}</tr>`
    )
    .join('');
}

function renderAccordSvg(monthly, targetMonthly) {
  const el = document.getElementById('housing-accord-svg');
  if (!el || !monthly?.length) return;
  const rows = monthly.slice(-48);
  const W = 760, H = 235, L = 54, R = 18, T = 20, B = 34;
  const maxV = Math.max(targetMonthly * 1.15, ...rows.map((r) => r.total));
  const bw = (W - L - R) / rows.length;
  const y = (v) => T + (1 - v / maxV) * (H - T - B);
  const yTarget = y(targetMonthly);

  const ticks = [0, 5000, 10000, 15000, 20000, 25000].filter((t) => t <= maxV * 1.02);
  const grid = ticks
    .map(
      (tv) => `<line x1="${L}" x2="${W - R}" y1="${y(tv).toFixed(1)}" y2="${y(tv).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="2,3" />
      <text x="${L - 7}" y="${(y(tv) + 4).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="10">${fmtInt(tv)}</text>`
    )
    .join('');

  const bars = rows
    .map((r, i) => {
      const bx = L + i * bw + 1;
      const w = Math.max(2, bw - 2.2);
      const yTot = y(r.total);
      const yH = y(r.houses);
      const y0 = y(0);
      const inAccord = r.month >= '2024-07';
      const op = inAccord ? '0.95' : '0.45';
      return `<rect x="${bx.toFixed(1)}" y="${yH.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, y0 - yH).toFixed(1)}" fill="var(--accent)" opacity="${op}"><title>${r.month}: ${fmtInt(r.total)} total (${fmtInt(r.houses)} houses, ${fmtInt(r.other_residential)} units/other)</title></rect>
      <rect x="${bx.toFixed(1)}" y="${yTot.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, yH - yTot).toFixed(1)}" fill="var(--brass)" opacity="${op}"><title>${r.month}: ${fmtInt(r.other_residential)} attached/apartments</title></rect>`;
    })
    .join('');

  const xLabels = rows
    .filter((_, i) => i === 0 || i === rows.length - 1 || i % 6 === 0)
    .map((r) => {
      const idx = rows.indexOf(r);
      return `<text x="${(L + idx * bw + bw / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="10">${esc(r.month)}</text>`;
    })
    .join('');

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly Australian dwelling approvals versus 20,000/month Accord target">
    ${grid}
    ${bars}
    <line x1="${L}" x2="${W - R}" y1="${yTarget.toFixed(1)}" y2="${yTarget.toFixed(1)}" stroke="var(--bad)" stroke-width="1.6" stroke-dasharray="5,4" />
    <text x="${W - R - 4}" y="${(yTarget - 6).toFixed(1)}" text-anchor="end" fill="var(--bad)" font-family="var(--font-meta)" font-size="10.5" font-weight="600">Accord pace: 20,000 / month (240k/yr)</text>
    ${xLabels}
  </svg>`;
}

function renderStates() {
  const states = data?.abs_national?.states || [];
  const tbody = document.getElementById('states-tbody');
  if (!tbody) return;
  tbody.innerHTML = states
    .map((s) => {
      const yoyCls = s.yoy_pct > 0 ? 'cell-good' : s.yoy_pct < 0 ? 'cell-bad' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(s.state)}</span> <span class="cell-mono" style="color:var(--ink-muted)">(${esc(s.abbr)})</span></td>
        <td class="num">${fmtInt(s.rolling_12m)}</td>
        <td class="num">${fmtInt(s.rolling_12m_houses)}</td>
        <td class="num">${fmtInt(s.rolling_12m_other)}</td>
        <td class="num">${fmtPct(s.other_share_pct)}</td>
        <td class="num ${yoyCls}">${s.yoy_pct > 0 ? '+' : ''}${fmtPct(s.yoy_pct)}</td>
        <td class="num">${fmtInt(s.latest_month_dwellings)}</td>
      </tr>`;
    })
    .join('');
}

function renderCouncilsHeader() {
  const thead = document.getElementById('councils-thead');
  if (!thead) return;
  const cols =
    state.councilView === 'backlog'
      ? [
          { key: 'council', label: 'Council', defaultDir: 'asc', tip: 'NSW Local Government Area (council) planning authority.' },
          { key: 'backlog_das', label: 'Backlog DAs', num: true, tip: 'Open Development Applications currently lodged and awaiting a decision.' },
          { key: 'backlog_dwellings', label: 'Backlog Homes', num: true, tip: 'Proposed new dwellings currently sitting in the undecided DA queue.' },
          { key: 'backlog_median_age_days', label: 'Queue Med Age', num: true, tip: 'Median age (calendar days) of open undecided DAs still waiting in the backlog.' },
          { key: 'approval_rate_pct', label: 'Approval %', num: true, defaultDir: 'asc', tip: 'Share of determined DAs approved versus refused.' },
          { key: 'dwellings_refused', label: 'Homes Refused', num: true, tip: 'Proposed residential dwellings refused in the tracked window.' },
          { key: 'backlog_cost_aud', label: 'Backlog Value', num: true, tip: 'Estimated construction value of undecided applications currently sitting in the council queue.' },
        ]
      : [
          { key: 'council', label: 'Council', defaultDir: 'asc', tip: 'NSW Local Government Area (council) planning authority.' },
          { key: 'da_count', label: 'DAs (60d)', num: true, tip: 'Development Applications determined over the past 60 days.' },
          { key: 'median_days', label: 'Median Wait', num: true, tip: 'Typical (median) calendar days from DA lodgement to determination.' },
          { key: 'p90_days', label: 'P90 Wait', num: true, tip: '90th-percentile wait: 1 in 10 applicants waited at least this long.' },
          { key: 'dwellings_approved', label: 'Homes Approved', num: true, tip: 'New residential dwellings approved in the tracked period.' },
          { key: 'backlog_dwellings', label: 'Backlog Homes', num: true, tip: 'Proposed new homes sitting in the undecided queue.' },
          { key: 'approved_cost_aud', label: 'Approved Value', num: true, tip: 'Estimated construction value of recently approved DAs.' },
        ];
  thead.innerHTML = `<tr>${cols
    .map((c) => {
      const active = state.councilSort.sortKey === c.key;
      const arrow = active ? (state.councilSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;
  thead.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (state.councilSort.sortKey === k) {
        state.councilSort.sortDir = state.councilSort.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.councilSort.sortKey = k;
        state.councilSort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderCouncilsHeader();
      renderCouncils();
    });
  });
}

function renderCouncils() {
  if (!data?.councils) return;
  const q = state.councilSearch.trim().toLowerCase();
  let rows = data.councils;
  if (q) rows = rows.filter((c) => (c.council || '').toLowerCase().includes(q));
  const sorted = sortBy(rows, state.councilSort.sortKey, state.councilSort.sortDir);
  setText('councils-count', `${fmtInt(sorted.length)} NSW councils`);
  const tbody = document.getElementById('councils-tbody');
  tbody.innerHTML = sorted
    .map((c) => {
      if (state.councilView === 'backlog') {
        const oldCls = (c.backlog_median_age_days || 0) >= 90 ? 'cell-bad' : '';
        return `<tr>
          <td><span class="cell-primary">${esc(c.council)}</span></td>
          <td class="num">${fmtInt(c.backlog_das)}</td>
          <td class="num cell-primary">${fmtInt(c.backlog_dwellings)}</td>
          <td class="num ${oldCls}">${c.backlog_median_age_days != null ? `${fmtInt(c.backlog_median_age_days)}d` : '—'}</td>
          <td class="num">${fmtPct(c.approval_rate_pct)}</td>
          <td class="num">${fmtInt(c.dwellings_refused || 0)}</td>
          <td class="num">${fmtAud(c.backlog_cost_aud)}</td>
        </tr>`;
      }
      const slow = c.median_days >= 100 ? 'cell-bad' : c.median_days <= 45 ? 'cell-good' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(c.council)}</span></td>
        <td class="num">${fmtInt(c.da_count)}</td>
        <td class="num ${slow}">${fmtInt(c.median_days)}d</td>
        <td class="num">${fmtInt(c.p90_days)}d</td>
        <td class="num cell-primary">${fmtInt(c.dwellings_approved)}</td>
        <td class="num">${fmtInt(c.backlog_dwellings)}</td>
        <td class="num">${fmtAud(c.approved_cost_aud)}</td>
      </tr>`;
    })
    .join('');
}

function renderMajor() {
  if (!data?.major_housing_projects) return;
  const q = state.majorSearch.trim().toLowerCase();
  let rows = data.major_housing_projects;
  if (q) {
    rows = rows.filter((p) =>
      `${p.council} ${p.suburb} ${p.dev_type} ${p.pan}`.toLowerCase().includes(q)
    );
  }
  setText('major-count', `${fmtInt(rows.length)} major projects`);
  const tbody = document.getElementById('major-tbody');
  tbody.innerHTML = rows
    .slice(0, 80)
    .map(
      (p) => `<tr>
        <td><span class="cell-primary">${esc(p.suburb)} (${esc(p.postcode)})</span><span class="cell-sub">${esc(p.council)} · ${esc(p.pan)}</span></td>
        <td>${esc(p.dev_type)}<span class="cell-sub">${esc(p.authority || '')}</span></td>
        <td class="num">${fmtInt(p.new_dwellings)}</td>
        <td class="num">${fmtAud(p.cost_aud)}</td>
        <td class="num">${p.days_to_determine ? `${fmtInt(p.days_to_determine)}d` : '—'}</td>
        <td class="cell-mono">${esc(p.outcome || p.status)}</td>
      </tr>`
    )
    .join('');
}

async function boot() {
  initTabs(document);
  renderCouncilsHeader();
  renderRentHeader();

  document.querySelectorAll('[data-rview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.rview;
      if (!RENT_VIEWS[next]) return;
      state.rentView = next;
      state.rentSort = { ...RENT_VIEWS[next].defaultSort };
      document.querySelectorAll('[data-rview]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderRentHeader();
      renderRentTable();
    });
  });
  document.getElementById('rent-search')?.addEventListener('input', (e) => {
    state.rentSearch = e.target.value;
    renderRentTable();
  });

  document.querySelectorAll('[data-hview-c]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.councilView = btn.dataset.hviewC;
      state.councilSort =
        state.councilView === 'backlog'
          ? { sortKey: 'backlog_dwellings', sortDir: 'desc' }
          : { sortKey: 'dwellings_approved', sortDir: 'desc' };
      document.querySelectorAll('[data-hview-c]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderCouncilsHeader();
      renderCouncils();
    });
  });

  document.getElementById('councils-search')?.addEventListener('input', (e) => {
    state.councilSearch = e.target.value;
    renderCouncils();
  });
  document.getElementById('major-search')?.addEventListener('input', (e) => {
    state.majorSearch = e.target.value;
    renderMajor();
  });

  try {
    const [hRes, rRes] = await Promise.all([
      fetchJson('aushousing/aushousing_index.json'),
      fetchJson('aushousing/ausrent_index.json').catch(() => null),
    ]);
    data = hRes;
    rent = rRes;

    const acc = data.abs_national?.accord_target;
    setText('housing-updated', fmtDate(data.built_at));
    if (acc) {
      setText('kpi-h-rolling', fmtInt(acc.rolling_12m_actual));
      setText('kpi-h-rolling-sub', `${fmtPct(acc.rolling_12m_pace_pct)} of 240,000/yr Accord target (${acc.rolling_12m_yoy_pct >= 0 ? '+' : ''}${fmtPct(acc.rolling_12m_yoy_pct)} YoY)`);
      setText('kpi-h-gap', fmtInt(acc.cumulative_gap));
      setText('kpi-h-gap-sub', `Cumulative shortfall over ${acc.months_elapsed} months since ${acc.start_month}`);
      setText('kpi-h-units', fmtPct(acc.rolling_12m_other_share_pct));
      setText('kpi-h-units-sub', `Apartments & attached share (latest ABS month: ${data.abs_national.latest_month})`);
      renderAccordSvg(data.abs_national.monthly_aus, acc.monthly_target);
    }
    if (data.totals) {
      setText('kpi-h-nsw', fmtInt(data.totals.live_backlog_dwellings || data.totals.live_backlog_das));
      setText('kpi-h-nsw-sub', `${fmtInt(data.totals.councils_tracked)} NSW councils · ${fmtInt(data.totals.nsw_median_days)}d median DA wait`);
    }
    if (acc) {
      setText('tick-housing', fmtPct(acc.rolling_12m_pace_pct));
      const f1 = document.getElementById('housing-find-1');
      if (f1) {
        f1.innerHTML = `Australia approved <strong>${fmtInt(acc.rolling_12m_actual)} dwellings</strong> over the past 12 months (<strong>${fmtPct(acc.rolling_12m_pace_pct)}</strong> of the 240,000/yr Accord pace), leaving a cumulative gap of <strong>${fmtInt(Math.abs(acc.cumulative_gap))}</strong>.`;
      }
    }
    const councils = data.councils || [];
    const slowest = [...councils].filter((c) => (c.da_count || 0) >= 15 && c.median_days).sort((a, b) => b.median_days - a.median_days)[0];
    const biggestBacklog = [...councils].sort((a, b) => (b.backlog_dwellings || 0) - (a.backlog_dwellings || 0))[0];
    const f2 = document.getElementById('housing-find-2');
    if (f2 && slowest) {
      f2.innerHTML = `<strong>${esc(slowest.council)}</strong> averages <strong>${fmtInt(slowest.median_days)} days</strong> median DA determination (P90: ${fmtInt(slowest.p90_days)}d across ${fmtInt(slowest.da_count)} recent DAs).`;
    }
    const f3 = document.getElementById('housing-find-3');
    if (f3 && rent?.summary) {
      const rs = rent.summary;
      f3.innerHTML = `NSW median signed rent hit <strong>A$${fmtInt(rs.nsw_median_2026)}/wk</strong> (<strong>+${fmtPct(rs.nsw_5y_pct, 0)} / +A$${fmtInt(rs.nsw_5y_aud)}/wk</strong> since 2021), while landlords claimed part or all of <strong>${fmtPct(rs.nsw_agent_claim_pct, 1)}</strong> of refunded bonds.`;
    } else if (f3 && biggestBacklog) {
      f3.innerHTML = `<strong>${esc(biggestBacklog.council)}</strong> holds the largest live NSW queue with <strong>${fmtInt(biggestBacklog.backlog_dwellings)} pending dwellings</strong> across ${fmtInt(biggestBacklog.backlog_das)} open DAs.`;
    }

    if (rent?.summary) {
      const rs = rent.summary;
      setText('kpi-r-nsw', `A$${fmtInt(rs.nsw_median_2026)}/wk`);
      setText('kpi-r-nsw-sub', `+A$${fmtInt(rs.nsw_5y_aud)}/wk (+${fmtPct(rs.nsw_5y_pct, 1)}) vs 2021 · ${fmtInt(rs.nsw_leases_2026)} leases`);
      setText('kpi-r-vic', rs.vic_metro_median_2026 ? `A$${fmtInt(rs.vic_metro_median_2026)}/wk` : '—');
      setText('kpi-r-vic-sub', `Regional VIC: A$${fmtInt(rs.vic_regional_median_2026)}/wk (${rs.vic_latest_quarter})`);
      setText('kpi-r-claim', fmtPct(rs.nsw_agent_claim_pct, 1));
      setText('kpi-r-claim-sub', `${fmtPct(rs.nsw_agent_full_pct, 1)} taken in full · ${fmtInt(rs.nsw_refunds_2026)} Q1–Q3 refunds`);
      setText('kpi-r-stay', `${fmtDec(rs.nsw_median_months, 1)} mos`);
      setText('kpi-r-stay-sub', `Median tenancy duration before bond refund (NSW 2026)`);
      renderVicRentChart(rent.vic_history || []);
      renderRentTable();
    }

    renderStates();
    renderCouncils();
    renderMajor();
  } catch (err) {
    const s = document.getElementById('housing-status');
    if (s) {
      s.classList.add('is-error');
      s.textContent = `Error loading Housing feed from R2: ${err.message}`;
    }
  }
}

let asicData = null;
const asicState = {
  view: 'industries',
  search: '',
  sortKey: 'fy26',
  sortDir: 'desc',
};

function renderAsic() {
  const thead = document.getElementById('asic-thead');
  const tbody = document.getElementById('asic-tbody');
  if (!thead || !tbody) return;
  if (!asicData) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--ink-muted)">Loading ASIC Dec 2026 insolvency data…</td></tr>';
    return;
  }

  const isInd = asicState.view === 'industries';
  const raw = isInd ? asicData.industries || [] : asicData.states || [];
  const q = asicState.search.trim().toLowerCase();
  const filtered = q ? raw.filter((r) => `${r.industry || ''} ${r.state || ''}`.toLowerCase().includes(q)) : raw;
  const rows = sortBy(filtered, asicState.sortKey, asicState.sortDir);
  setText('asic-count', `Showing ${fmtInt(rows.length)} ${isInd ? 'industries' : 'states/territories'}`);

  thead.innerHTML = isInd
    ? `<tr>
        <th data-tip="Official ASIC ANZSIC industry division classification of insolvent companies.">ANZSIC Industry Division</th>
        <th class="num" data-tip="Total Australian companies entering external administration or controller appointment in FY 2025–26.">FY 2025–26</th>
        <th class="num" data-tip="Share of all Australian corporate insolvencies occurring in this industry.">Share %</th>
        <th class="num" data-tip="Companies entering insolvency in FY 2026–27 year-to-date (through Dec 2026).">FY 2026–27 YTD</th>
        <th class="num" data-tip="Percentage change in annual insolvencies compared with FY 2021–22 baseline.">vs FY22</th>
      </tr>`
    : `<tr>
        <th data-tip="Australian state or territory of registered company headquarters.">State / Territory</th>
        <th class="num" data-tip="Total corporate insolvencies recorded in FY 2025–26.">FY 2025–26</th>
        <th class="num" data-tip="Share of all national corporate insolvencies.">Share %</th>
        <th class="num" data-tip="Total corporate insolvencies recorded in FY 2024–25.">FY 2024–25</th>
        <th class="num" data-tip="Corporate insolvencies recorded in FY 2026–27 year-to-date.">FY 2026–27 YTD</th>
      </tr>`;

  tbody.innerHTML = rows
    .map((r) =>
      isInd
        ? `<tr>
            <td><span class="cell-primary" style="${r.industry === 'Construction' ? 'color:var(--bad)' : ''}">${esc(r.industry)}</span><span class="cell-sub">FY25: ${fmtInt(r.fy25)} · FY22: ${fmtInt(r.fy22)}</span></td>
            <td class="num cell-mono"><strong>${fmtInt(r.fy26)}</strong></td>
            <td class="num cell-mono">${fmtPct(r.share_fy26_pct, 1)}</td>
            <td class="num cell-mono">${fmtInt(r.fy27_ytd)}</td>
            <td class="num cell-mono" style="${(r.vs_fy22_mult || 0) >= 3 ? 'color:var(--bad);font-weight:700' : ''}">${r.vs_fy22_mult != null ? `${r.vs_fy22_mult.toFixed(2)}×` : '—'}</td>
          </tr>`
        : `<tr>
            <td><span class="cell-primary">${esc(r.state)}</span></td>
            <td class="num cell-mono"><strong>${fmtInt(r.fy26)}</strong></td>
            <td class="num cell-mono">${fmtPct(r.share_fy26_pct, 1)}</td>
            <td class="num cell-mono" style="color:var(--ink-muted)">${fmtInt(r.fy25)}</td>
            <td class="num cell-mono">${fmtInt(r.fy27_ytd)}</td>
          </tr>`
    )
    .join('');
}

async function bootAsic() {
  document.querySelectorAll('[data-asic-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      asicState.view = btn.dataset.asicView;
      document.querySelectorAll('[data-asic-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderAsic();
    });
  });
  document.getElementById('asic-search')?.addEventListener('input', (e) => {
    asicState.search = e.target.value;
    renderAsic();
  });

  try {
    asicData = await fetchJson('aushousing/asic_insolvencies.json');
    const s = asicData.summary || {};
    setText('kpi-asic-fy26', fmtInt(s.fy26_total));
    setText('kpi-asic-fy26-sub', `${s.fy26_vs_fy22_mult}× FY22 (${fmtInt(s.fy22_total)}) · FY25 peak ${fmtInt(s.fy25_total)}`);
    setText('kpi-asic-const', fmtInt(s.construction_since_fy22));
    setText('kpi-asic-const-sub', `Construction firms lost since Jul 2021 (${fmtInt(s.construction_fy26)} in FY26 = ${fmtPct(s.construction_share_pct, 1)})`);
    setText('kpi-asic-ytd', fmtInt(s.fy27_ytd_total));
    setText('kpi-asic-ytd-sub', `Jul–22 Nov 2026 · Peak month: ${s.peak_month?.label || 'Aug 2026'} (${fmtInt(s.peak_month?.companies)})`);
    setText('kpi-asic-hosp', fmtInt(s.hospitality_fy26));
    setText('kpi-asic-hosp-sub', `Hospitality collapses in FY26 (${fmtPct(s.hospitality_share_pct, 1)} of all failures)`);
    renderAsic();
  } catch (err) {
    const tbody = document.getElementById('asic-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load ASIC insolvencies feed: ${esc(err.message)}</td></tr>`;
  }
}

boot();
bootAsic();

// --- Tab 6: Satellite Ghost Housing Approvals Audit (327 NSW DAs) ---
let ghData = null;
const ghState = { view: 'councils', search: '' };

function renderGhostHousing() {
  const thead = document.getElementById('gh-thead');
  const tbody = document.getElementById('gh-tbody');
  if (!thead || !tbody || !ghData) return;
  const q = ghState.search.trim().toLowerCase();

  if (ghState.view === 'councils') {
    const rows = (ghData.by_council || []).filter((r) => !q || String(r.council || '').toLowerCase().includes(q));
    setText('gh-count', `Showing ${fmtInt(rows.length)} NSW councils audited by 10m Sentinel-2`);
    thead.innerHTML = `<tr>
      <th data-tip="NSW Local Government Area (council) with audited ≥10-dwelling 2021–2023 approvals.">NSW Council</th>
      <th class="num" data-tip="Number of cloud-free approved ≥10-dwelling DA sites audited.">Sites</th>
      <th class="num" data-tip="Total approved dwellings across audited sites in this council.">Approved Dw.</th>
      <th class="num" data-tip="Approved dwellings showing >P95 unmistakable construction/earthworks change (2021 vs 2026).">Confirmed (&gt;P95)</th>
      <th class="num" data-tip="Approved dwellings showing ≤P80 unchanged satellite signal (upper bound including finished dense infill).">Unchanged (≤P80)</th>
      <th class="num" data-tip="Share of audited dwellings with ≤P80 unchanged macro-signal.">≤P80 Share</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.council)}</span><span class="cell-sub">Declared DA cost: A$${fmtDec(r.total_cost_aud_m, 1)}M</span></td>
      <td class="num cell-mono">${fmtInt(r.sites)}</td>
      <td class="num cell-mono"><strong>${fmtInt(r.dwellings)}</strong></td>
      <td class="num cell-mono" style="color:var(--good);font-weight:700">${fmtInt(r.built_dwellings)}</td>
      <td class="num cell-mono">${fmtInt(r.ghost_dwellings)}</td>
      <td class="num cell-mono" style="${r.ghost_dwellings_pct >= 75 ? 'color:var(--bad);font-weight:700' : ''}">${fmtPct(r.ghost_dwellings_pct, 1)}</td>
    </tr>`).join('');
    return;
  }

  const raw = ghState.view === 'built' ? (ghData.top_confirmed_built || []) : (ghData.top_ghost_projects || []);
  const rows = raw.filter((r) => !q || `${r.council || ''} ${r.suburb || ''} ${r.pan_id || ''} ${r.dev_type || ''}`.toLowerCase().includes(q));
  setText('gh-count', `Showing ${fmtInt(rows.length)} audited sites (${ghState.view === 'built' ? 'Confirmed >P95 Construction' : 'Largest Unchanged ≤P80 Sites'})`);
  thead.innerHTML = `<tr>
    <th data-tip="Suburb, NSW council, and Planning Portal Application Number (PAN).">Location, Council &amp; PAN</th>
    <th class="num" data-tip="Year the DA was approved on NSW OnlineDA.">Year</th>
    <th class="num" data-tip="Number of approved dwellings in this DA.">Dwellings</th>
    <th class="num" data-tip="Declared estimated construction cost (A$M).">Est. Cost</th>
    <th class="num" data-tip="Combined Siamese DINOv2 + spectral change Z-score vs 137 unchanged control lots (P80=0.68, P95=1.72).">Change Score</th>
    <th data-tip="Satellite classification tier calibrated against 137 unchanged controls.">Satellite Status</th>
  </tr>`;
  tbody.innerHTML = rows.map((r) => {
    const isBuilt = String(r.status || '').includes('Built') || (r.change_score || 0) > 1.715;
    return `<tr>
      <td><span class="cell-primary">${esc(r.suburb || r.council)}</span><span class="cell-sub">${esc(r.council)} · ${esc(r.pan_id || '')}</span></td>
      <td class="num cell-mono">${esc(r.year || r.approval_year || '—')}</td>
      <td class="num cell-mono"><strong>${fmtInt(r.dwellings)}</strong></td>
      <td class="num cell-mono">${r.cost_aud_m != null ? `A$${fmtDec(r.cost_aud_m, 1)}M` : '—'}</td>
      <td class="num cell-mono"><strong>${fmtDec(r.change_score, 2)}</strong></td>
      <td style="${isBuilt ? 'color:var(--good);font-weight:700' : 'color:var(--bad)'}">${esc(r.status || (isBuilt ? 'Confirmed Built/Active' : 'No Macro-Change (≤P80)'))}</td>
    </tr>`;
  }).join('');
}

async function bootGhostHousing() {
  document.querySelectorAll('[data-gh-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ghState.view = btn.dataset.ghView;
      document.querySelectorAll('[data-gh-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderGhostHousing();
    });
  });
  document.getElementById('gh-search')?.addEventListener('input', (e) => {
    ghState.search = e.target.value;
    renderGhostHousing();
  });
  try {
    ghData = await fetchJson('aushousing/ghost_housing_approvals_2026.json');
    const s = ghData.summary || {};
    setText('kpi-gh-dw', fmtInt(s.approved_dwellings_audited));
    setText('kpi-gh-dw-sub', `${fmtInt(s.approved_sites_audited)} sites (A$${s.approved_value_aud_b}B) · ${fmtInt(s.control_sites)} controls`);
    setText('kpi-gh-built', `${fmtPct(s.confirmed_built_dwellings_pct, 1)} (${fmtInt(s.confirmed_built_dwellings)})`);
    setText('kpi-gh-part', `${fmtPct(s.partial_change_dwellings_pct, 1)} (${fmtInt(s.partial_change_dwellings)})`);
    setText('kpi-gh-ghost', `${fmtPct(s.ghost_unbuilt_dwellings_pct, 1)} (${fmtInt(s.ghost_unbuilt_dwellings)})`);
    renderGhostHousing();
  } catch (err) {
    const tbody = document.getElementById('gh-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Ghost Housing feed: ${esc(err.message)}</td></tr>`;
  }
}

bootGhostHousing();

// --- Tab 7: NSW Planning Panels & LEC Class 1 Appeals (2,577 Matters + 44 Live Projects) ---
let ppData = null;
const ppState = {
  view: 'live',
  search: '',
  sortKey: 'p_refused_pct',
  sortDir: 'desc',
};

function renderPanelsTable() {
  const thead = document.getElementById('pp-thead');
  const tbody = document.getElementById('pp-tbody');
  if (!thead || !tbody || !ppData) return;
  const q = ppState.search.trim().toLowerCase();

  if (ppState.view === 'live') {
    const raw = (ppData.live_projects || []).filter(
      (r) =>
        !q ||
        `${r.panel_ref || ''} ${r.lga || ''} ${r.panel_name || ''} ${r.title || ''} ${r.gis_zone || ''}`
          .toLowerCase()
          .includes(q)
    );
    const rows = sortBy(raw, ppState.sortKey, ppState.sortDir);
    setText('pp-count', `Showing ${fmtInt(rows.length)} of ${fmtInt((ppData.live_projects || []).length)} live pending NSW Panel projects`);
    const cols = [
      { key: 'title', label: 'Project, Council & Panel', dir: 'asc', tip: 'Live pending NSW Planning Panel project with direct link to the NSW Planning Portal.' },
      { key: 'civ_m', label: 'Est. CIV', num: true, dir: 'desc', tip: 'Declared Capital Investment Value in A$ millions (— where modification or undisclosed).' },
      { key: 'p_refused_pct', label: 'Refusal Risk', num: true, dir: 'desc', tip: 'Calibrated pre-vote refusal probability from 18 Gemini Decision-2 PDF rubrics + GIS + panel priors (0.817 OOS AUC).' },
      { key: 'pred_days_p50', label: 'Pred. Wait (P50 / P90)', num: true, dir: 'desc', tip: 'Predicted median (P50) and 90th-percentile (P90) determination time in days.' },
      { key: 'lec_win_pct', label: 'Council LEC Win %', num: true, dir: 'desc', tip: 'Applicant win rate against this council in NSW Land & Environment Court Class 1 appeals (statewide avg 88.2%).' },
    ];
    thead.innerHTML = `<tr>${cols
      .map((c) => {
        const active = ppState.sortKey === c.key;
        const arrow = active ? (ppState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
        return `<th class="${c.num ? 'num ' : ''}is-sortable" data-ppsort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
      })
      .join('')}</tr>`;
    thead.querySelectorAll('th[data-ppsort]').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.dataset.ppsort;
        if (ppState.sortKey === k) ppState.sortDir = ppState.sortDir === 'asc' ? 'desc' : 'asc';
        else {
          ppState.sortKey = k;
          ppState.sortDir = th.dataset.defaultDir || 'desc';
        }
        renderPanelsTable();
      });
    });
    tbody.innerHTML = rows
      .map((r) => {
        const riskCls = (r.p_refused_pct || 0) >= 50 ? 'cell-bad' : (r.p_refused_pct || 0) >= 20 ? '' : 'cell-good';
        const link = r.portal_url
          ? `<a href="${esc(r.portal_url)}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline;text-underline-offset:2px;">${esc(r.title)}</a>`
          : esc(r.title);
        return `<tr>
          <td>
            <span class="cell-primary">${link}</span>
            <span class="cell-sub"><span class="cell-mono">${esc(r.panel_ref)}</span> · ${esc(r.lga)} · ${esc(r.doc_tier)} · Zone ${esc(r.gis_zone || '—')} · Lodged ${esc(r.lodged_date || '—')}</span>
          </td>
          <td class="num cell-mono">${r.civ_m != null && r.civ_m > 0 ? `A$${fmtDec(r.civ_m, 1)}M` : '—'}</td>
          <td class="num cell-mono ${riskCls}"><strong>${fmtPct(r.p_refused_pct, 1)}</strong></td>
          <td class="num cell-mono">${r.pred_days_p50 != null ? `${fmtInt(r.pred_days_p50)}d` : '—'} <span class="cell-sub">P90: ${r.pred_days_p90 != null ? `${fmtInt(r.pred_days_p90)}d` : '—'}</span></td>
          <td class="num cell-mono">${r.lec_win_pct != null ? fmtPct(r.lec_win_pct, 1) : '—'}</td>
        </tr>`;
      })
      .join('');
    return;
  }

  if (ppState.view === 'panels') {
    const rows = (ppData.panels || []).filter((r) => !q || String(r.panel || '').toLowerCase().includes(q));
    setText('pp-count', `Showing ${fmtInt(rows.length)} statutory NSW Regional & Sydney Planning Panels (2019–2026)`);
    thead.innerHTML = `<tr>
      <th data-tip="Statutory NSW Sydney or Regional Planning Panel determining regionally significant DAs.">NSW Planning Panel</th>
      <th class="num" data-tip="Total binary determined matters (approved or refused, excluding withdrawn/deferred).">Determined</th>
      <th class="num" data-tip="Total matters approved by this panel (2019–2026).">Approved</th>
      <th class="num" data-tip="Total matters refused by this panel (2019–2026).">Refused</th>
      <th class="num" data-tip="Share of binary determinations ending in refusal (statewide average: 11.8%).">Refusal Rate</th>
    </tr>`;
    tbody.innerHTML = rows
      .map(
        (r) => `<tr>
        <td><span class="cell-primary">${esc(r.panel)}</span></td>
        <td class="num cell-mono">${fmtInt(r.n_binary)}</td>
        <td class="num cell-mono">${fmtInt(r.approved)}</td>
        <td class="num cell-mono" style="color:var(--bad);font-weight:700">${fmtInt(r.refused)}</td>
        <td class="num cell-mono" style="${r.refusal_rate_pct >= 15 ? 'color:var(--bad);font-weight:700' : r.refusal_rate_pct <= 6 ? 'color:var(--good);font-weight:700' : 'font-weight:700'}">${fmtPct(r.refusal_rate_pct, 2)}</td>
      </tr>`
      )
      .join('');
    return;
  }

  const rows = (ppData.lec_councils || []).filter((r) => !q || String(r.council || '').toLowerCase().includes(q));
  setText('pp-count', `Showing ${fmtInt(rows.length)} highest-volume NSW councils in LEC Class 1 appeals (Jul–Dec 2026)`);
  thead.innerHTML = `<tr>
    <th data-tip="NSW Local Government Area appearing as respondent in Land &amp; Environment Court Class 1 DA merit appeals.">NSW Council</th>
    <th class="num" data-tip="Decided Class 1 DA appeals in Jul–Dec 2026 NSW Caselaw corpus.">Decided Appeals</th>
    <th class="num" data-tip="Appeals upheld / development consent granted to the applicant.">Applicant Wins</th>
    <th class="num" data-tip="Appeals dismissed (council refusal upheld).">Dismissed</th>
    <th class="num" data-tip="Percentage of decided Class 1 appeals ending with development consent granted.">Applicant Win %</th>
    <th class="num" data-tip="Share of appeals settled via Section 34 conciliation agreement rather than contested merit hearing.">Settled via s34 %</th>
  </tr>`;
  tbody.innerHTML = rows
    .map(
      (r) => `<tr>
      <td><span class="cell-primary">${esc(r.council)}</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.n_appeals)}</strong></td>
      <td class="num cell-mono" style="color:var(--bad);font-weight:700">${fmtInt(r.upheld)}</td>
      <td class="num cell-mono" style="color:var(--good)">${fmtInt(r.dismissed)}</td>
      <td class="num cell-mono" style="${r.applicant_win_pct >= 85 ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}">${fmtPct(r.applicant_win_pct, 1)}</td>
      <td class="num cell-mono">${fmtPct(r.s34_share_pct, 1)}</td>
    </tr>`
    )
    .join('');
}

async function bootPanels() {
  document.querySelectorAll('[data-pp-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ppState.view = btn.dataset.ppView;
      document.querySelectorAll('[data-pp-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPanelsTable();
    });
  });
  document.getElementById('pp-search')?.addEventListener('input', (e) => {
    ppState.search = e.target.value;
    renderPanelsTable();
  });
  try {
    ppData = await fetchJson('aushousing/nsw_planning_panels_2026.json');
    const k = ppData.kpis || {};
    setText('kpi-pp-matters', fmtInt(k.total_matters));
    setText('kpi-pp-matters-sub', `${fmtInt(k.binary_determined)} binary · ${fmtInt(k.refused_count)} refused (${fmtPct(k.refusal_rate_pct, 1)})`);
    setText('kpi-pp-auc', `${Number(k.oos_25_26_auc_m5 || 0).toFixed(3)} OOS`);
    setText('kpi-pp-auc-sub', `Up from ${Number(k.oos_25_26_auc_m0 || 0).toFixed(3)} tabular · ${fmtInt(k.pdfs_scored)} PDFs (US$${k.pdf_audit_cost_usd})`);
    setText('kpi-pp-lec', fmtPct(k.lec_win_pct, 1));
    setText('kpi-pp-lec-sub', `${fmtInt(k.lec_n)} appeals · ${fmtPct(k.lec_s34_pct, 1)} s34 consent · ${fmtPct(k.lec_contested_win_pct, 1)} contested`);
    setText('kpi-pp-wait', `${fmtInt(k.median_days_all)}d`);
    setText('kpi-pp-wait-sub', `Refused median ${fmtInt(k.median_days_refused)}d · P90 ${fmtInt(k.p90_days_all)}d`);
    renderPanelsTable();
  } catch (err) {
    const tbody = document.getElementById('pp-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load NSW Planning Panels feed: ${esc(err.message)}</td></tr>`;
  }
}

// ── Tab 8: Australian Migration & Population Reshuffle (ABS June 2026) ──
let migData = null;
const migState = {
  view: 'sa3',
  search: '',
  sortKey: 'total_net_4yr',
  sortDir: 'desc',
};

const MIG_VIEWS = {
  sa3: {
    defaultSort: 'total_net_4yr',
    cols: [
      { key: 'sa3_name', label: 'SA3 Region & State', dir: 'asc', tip: 'ASGS Edition 3 Statistical Area Level 3 (all 340 Australian SA3 regions).' },
      { key: 'nom_4yr', label: '4-Yr Overseas', num: true, dir: 'desc', tip: 'Cumulative Net Overseas Migration into this SA3 (2022–2025, ABS RIME_ROME).' },
      { key: 'nim_4yr', label: '4-Yr Domestic', num: true, dir: 'desc', tip: 'Cumulative Net Internal (domestic) Migration into/out of this SA3 (2022–2025).' },
      { key: 'total_net_4yr', label: '4-Yr Total Net', num: true, dir: 'desc', tip: 'Combined 4-year net migration (Overseas + Domestic, 2022–2025).' },
      { key: 'net_4yr_pct_pop', label: '4-Yr % of Pop', num: true, dir: 'desc', tip: '4-year total net migration as a % of 2024 resident population (318 matched SA3s).' },
      { key: 'childcare_fee_hr', label: 'Childcare $/hr', num: true, dir: 'desc', tip: 'Cross-linked Sep Q 2026 mean long-day-care hourly fee (Dept of Education).' },
    ],
  },
  states: {
    defaultSort: 'growth_pct_1y',
    cols: [
      { key: 'state', label: 'State / Territory', dir: 'asc', tip: 'Australian state or territory (ABS ERP_COMP_Q through June 2026).' },
      { key: 'pop', label: 'Jun 2026 Pop', num: true, dir: 'desc', tip: 'Estimated Resident Population as at 30 June 2026.' },
      { key: 'growth_pct_1y', label: '1-Yr Growth %', num: true, dir: 'desc', tip: 'Annual population growth rate in FY 2025–26 (%).' },
      { key: 'nom_1y', label: 'FY26 Overseas', num: true, dir: 'desc', tip: 'FY 2025–26 Net Overseas Migration.' },
      { key: 'nim_1y', label: 'FY26 Interstate', num: true, dir: 'desc', tip: 'FY 2025–26 Net Interstate Migration.' },
      { key: 'nom_4y', label: '4-Yr Overseas', num: true, dir: 'desc', tip: '4-year cumulative Net Overseas Migration (2022-Q3 to 2026-Q2).' },
      { key: 'nim_4y', label: '4-Yr Interstate', num: true, dir: 'desc', tip: '4-year cumulative Net Interstate Migration (2022-Q3 to 2026-Q2).' },
    ],
  },
  corridors: {
    defaultSort: 'net_flow',
    cols: [
      { key: 'corridor', label: 'Interstate Corridor (FY 2025–26)', dir: 'asc', tip: 'Directional state-to-state net migration corridor over the 4 quarters ending June 2026.' },
      { key: 'gross_to', label: 'Moved To Dest.', num: true, dir: 'desc', tip: 'Total people moving from origin state to destination state in FY 2025–26.' },
      { key: 'gross_back', label: 'Moved Back', num: true, dir: 'desc', tip: 'Total people moving in the reverse direction in FY 2025–26.' },
      { key: 'net_flow', label: 'Net Flow', num: true, dir: 'desc', tip: 'Net population gain for the destination state from this corridor.' },
    ],
  },
  visas: {
    defaultSort: 'net',
    cols: [
      { key: 'visa', label: 'Visa / Citizenship Stream (2026)', dir: 'asc', tip: 'ABS OMAD_VISA overseas migrant stream (excluding rolled-up totals).' },
      { key: 'arrivals', label: '2026 Arrivals', num: true, dir: 'desc', tip: 'Long-term overseas migrant arrivals on this visa stream in 2026.' },
      { key: 'departures', label: '2026 Departures', num: true, dir: 'desc', tip: 'Long-term overseas migrant departures on this visa stream in 2026.' },
      { key: 'net', label: '2026 Net', num: true, dir: 'desc', tip: 'Arrivals minus departures in 2026.' },
      { key: 'yoy_delta', label: 'YoY Change', num: true, dir: 'desc', tip: 'Change in net arrivals vs 2025.' },
    ],
  },
};

function fmtSignedInt(v) {
  if (v == null || Number.isNaN(v)) return '—';
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmtInt(Math.abs(v))}`;
}

function renderMigration() {
  if (!migData) return;
  const thead = document.getElementById('mig-thead');
  const tbody = document.getElementById('mig-tbody');
  if (!thead || !tbody) return;
  const cfg = MIG_VIEWS[migState.view];
  const q = migState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = migState.sortKey === c.key;
    const arrow = active ? (migState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-mig-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-mig-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.migSort;
      if (migState.sortKey === k) migState.sortDir = migState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        migState.sortKey = k;
        migState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderMigration();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  if (migState.view === 'states') {
    let rows = (migData.states || []).filter((r) => !q || r.state.toLowerCase().includes(q));
    rows = sortBy(rows, migState.sortKey, migState.sortDir);
    setText('mig-count', `Showing ${rows.length} Australian states & territories (through June 2026)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.state)}</span><span class="cell-sub">FY26 growth ${fmtSignedInt(r.growth_1y)} · Nat. increase ${fmtSignedInt(r.nat_inc_1y)}</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.pop)}</strong></td>
      <td class="num cell-mono" style="${r.growth_pct_1y >= 1.6 ? 'color:var(--good);font-weight:700' : ''}">${r.growth_pct_1y.toFixed(2)}%</td>
      <td class="num cell-mono">${fmtSignedInt(r.nom_1y)}</td>
      <td class="num cell-mono" style="${r.nim_1y < -5000 ? 'color:var(--bad);font-weight:700' : r.nim_1y > 5000 ? 'color:var(--good);font-weight:700' : ''}">${fmtSignedInt(r.nim_1y)}</td>
      <td class="num cell-mono">${fmtSignedInt(r.nom_4y)}</td>
      <td class="num cell-mono" style="${r.nim_4y < -20000 ? 'color:var(--bad);font-weight:700' : r.nim_4y > 20000 ? 'color:var(--good);font-weight:700' : ''}">${fmtSignedInt(r.nim_4y)}</td>
    </tr>`).join('');
    return;
  }

  if (migState.view === 'corridors') {
    let rows = (migData.corridors || []).filter((r) => !q || r.corridor.toLowerCase().includes(q));
    rows = sortBy(rows, migState.sortKey, migState.sortDir);
    setText('mig-count', `Showing ${rows.length} interstate migration corridors (FY 2025–26)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.corridor)}</span><span class="cell-sub">Net shift from ${esc(r.from_state)} into ${esc(r.to_state)}</span></td>
      <td class="num cell-mono">${fmtInt(r.gross_to)}</td>
      <td class="num cell-mono">${fmtInt(r.gross_back)}</td>
      <td class="num cell-mono" style="${r.net_flow >= 4000 ? 'color:var(--good);font-weight:700' : 'font-weight:700'}">+${fmtInt(r.net_flow)}</td>
    </tr>`).join('');
    return;
  }

  if (migState.view === 'visas') {
    let rows = (migData.visas || []).filter((r) => !q || r.visa.toLowerCase().includes(q));
    rows = sortBy(rows, migState.sortKey, migState.sortDir);
    setText('mig-count', `Showing ${rows.length} overseas migrant visa & citizenship streams (2026)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.visa)}</span></td>
      <td class="num cell-mono">${fmtInt(r.arrivals)}</td>
      <td class="num cell-mono">${fmtInt(r.departures)}</td>
      <td class="num cell-mono" style="${r.net >= 30000 ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}">${fmtSignedInt(r.net)}</td>
      <td class="num cell-mono" style="${r.yoy_delta < 0 ? 'color:var(--good)' : 'color:var(--bad)'}">${fmtSignedInt(r.yoy_delta)}</td>
    </tr>`).join('');
    return;
  }

  let rows = (migData.sa3s || []).filter((r) =>
    !q || `${r.sa3_name} ${r.state} ${r.sa3_code}`.toLowerCase().includes(q)
  );
  rows = sortBy(rows, migState.sortKey, migState.sortDir);
  setText('mig-count', `Showing ${Math.min(rows.length, 150)} of ${rows.length} Australian SA3 regions (2022–2025)`);
  tbody.innerHTML = rows.slice(0, 150).map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.sa3_name)}</span><span class="cell-sub">${esc(r.state)} · SA3 ${esc(r.sa3_code)}${r.pop_2024 ? ` · Pop ${fmtInt(r.pop_2024)}` : ''}${r.childcare_above_cap_pct != null ? ` · ${r.childcare_above_cap_pct}% childcare >cap` : ''}</span></td>
    <td class="num cell-mono" style="${r.nom_4yr >= 20000 ? 'color:var(--accent);font-weight:700' : ''}">${fmtSignedInt(r.nom_4yr)}</td>
    <td class="num cell-mono" style="${r.nim_4yr <= -8000 ? 'color:var(--bad);font-weight:700' : r.nim_4yr >= 10000 ? 'color:var(--good);font-weight:700' : ''}">${fmtSignedInt(r.nim_4yr)}</td>
    <td class="num cell-mono"><strong>${fmtSignedInt(r.total_net_4yr)}</strong></td>
    <td class="num cell-mono" style="${(r.net_4yr_pct_pop || 0) >= 12 ? 'color:var(--bad);font-weight:700' : ''}">${r.net_4yr_pct_pop != null ? `${r.net_4yr_pct_pop > 0 ? '+' : ''}${r.net_4yr_pct_pop.toFixed(1)}%` : '—'}</td>
    <td class="num cell-mono">${r.childcare_fee_hr != null ? `A$${Number(r.childcare_fee_hr).toFixed(2)}` : '—'}</td>
  </tr>`).join('');
}

async function bootMigration() {
  document.querySelectorAll('[data-mig-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      migState.view = btn.dataset.migView;
      migState.sortKey = MIG_VIEWS[migState.view].defaultSort;
      migState.sortDir = 'desc';
      document.querySelectorAll('[data-mig-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderMigration();
    });
  });
  document.getElementById('mig-search')?.addEventListener('input', (e) => {
    migState.search = e.target.value;
    renderMigration();
  });
  try {
    migData = await fetchJson('aushousing/migration_2026.json');
    const s = migData.summary || {};
    setText('kpi-mig-pop', `${(s.aus_pop / 1e6).toFixed(2)}M`);
    setText('kpi-mig-pop-sub', `+${fmtInt(s.aus_growth_1y)} in FY26 (+${s.aus_growth_pct_1y}%) · Nat. +${fmtInt(s.aus_nat_inc_1y)}`);
    setText('kpi-mig-nom', `+${fmtInt(s.aus_nom_1y)}`);
    setText('kpi-mig-nim', `NSW ${fmtSignedInt(s.nsw_nim_4y)}`);
    setText('kpi-mig-top', `${s.top_corridor} (+${fmtInt(s.top_corridor_net)})`);
    setText('kpi-mig-top-sub', `Fastest state: WA +${s.wa_growth_pct_1y}% · ${s.n_sa3s} SA3s (${s.n_sa3_cc_matched} w/ Childcare)`);
    renderMigration();
  } catch (err) {
    const tbody = document.getElementById('mig-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Australian Migration feed: ${esc(err.message)}</td></tr>`;
  }
}

bootPanels();
bootMigration();
