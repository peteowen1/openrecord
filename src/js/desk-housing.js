import {
  esc,
  fetchJson,
  fmtInt,
  fmtAud,
  fmtPct,
  fmtDate,
  setText,
  initTabs,
  sortBy,
  bindSortHeaders,
} from './core.js';

let data = null;
const state = {
  councilSearch: '',
  councilSort: { sortKey: 'dwellings_approved', sortDir: 'desc' },
  majorSearch: '',
};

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
      const slow = c.median_days >= 100 ? 'cell-bad' : c.median_days <= 45 ? 'cell-good' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(c.council)}</span></td>
        <td class="num">${fmtInt(c.da_count)}</td>
        <td class="num ${slow}">${fmtInt(c.median_days)}d</td>
        <td class="num">${fmtInt(c.p90_days)}d</td>
        <td class="num">${fmtInt(c.dwellings_approved)}</td>
        <td class="num">${fmtInt(c.backlog_das)}</td>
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
  bindSortHeaders(document.getElementById('councils-table'), state.councilSort, renderCouncils);

  document.getElementById('councils-search')?.addEventListener('input', (e) => {
    state.councilSearch = e.target.value;
    renderCouncils();
  });
  document.getElementById('major-search')?.addEventListener('input', (e) => {
    state.majorSearch = e.target.value;
    renderMajor();
  });

  try {
    data = await fetchJson('aushousing/aushousing_index.json');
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
    if (f3 && biggestBacklog) {
      f3.innerHTML = `<strong>${esc(biggestBacklog.council)}</strong> holds the largest live NSW queue with <strong>${fmtInt(biggestBacklog.backlog_dwellings)} pending dwellings</strong> across ${fmtInt(biggestBacklog.backlog_das)} open DAs.`;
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

boot();
