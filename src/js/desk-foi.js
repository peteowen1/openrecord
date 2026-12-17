import {
  DATA_BASE,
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

const state = {
  period: '2024-25',
  oaicView: 'overview',
  oaicSearch: '',
  oaicSort: { sortKey: 'received_total', sortDir: 'desc' },
  dsSearch: '',
  dsAgency: '',
  dsLimit: 80,
  openDatasetId: null,
  anaoSearch: '',
  anaoFy: '',
};

let oaicData = null;
let catalogData = null;
let anaoData = null;
const datasetCache = new Map();

function renderHistorySvg(history) {
  const el = document.getElementById('foi-history-svg');
  if (!el || !history?.length) return;
  const rows = history.filter((h) => h.total_requests > 0);
  const W = 760, H = 210, L = 58, R = 18, T = 18, B = 32;
  const maxV = Math.max(...rows.map((r) => r.total_requests), 1);
  const x = (i) => L + (i / Math.max(1, rows.length - 1)) * (W - L - R);
  const y = (v) => T + (1 - v / maxV) * (H - T - B);
  const totalPts = rows.map((r, i) => `${x(i).toFixed(1)},${y(r.total_requests).toFixed(1)}`).join(' ');
  const otherRows = rows.map((r, i) => ({ i, v: r.other })).filter((p) => p.v !== null && p.v !== undefined);
  const otherPts = otherRows.map((p) => `${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxV * t));
  const grid = ticks
    .map(
      (tv) => `<line x1="${L}" x2="${W - R}" y1="${y(tv).toFixed(1)}" y2="${y(tv).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="2,3" />
      <text x="${L - 8}" y="${(y(tv) + 4).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="10">${fmtInt(tv)}</text>`
    )
    .join('');

  const xLabels = rows
    .filter((_, i) => i === 0 || i === rows.length - 1 || i % 7 === 0)
    .map((r) => {
      const idx = rows.indexOf(r);
      return `<text x="${x(idx).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="10">${esc(r.fy.slice(0, 4))}</text>`;
    })
    .join('');

  const last = rows[rows.length - 1];
  const lastOther = otherRows[otherRows.length - 1];

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="43-year Commonwealth FOI request volume">
    ${grid}
    ${xLabels}
    <polyline fill="none" stroke="var(--accent)" stroke-width="2.2" points="${totalPts}" />
    ${otherPts ? `<polyline fill="none" stroke="var(--brass)" stroke-width="1.9" points="${otherPts}" />` : ''}
    <circle cx="${x(rows.length - 1).toFixed(1)}" cy="${y(last.total_requests).toFixed(1)}" r="3.5" fill="var(--accent)" />
    <text x="${(x(rows.length - 1) - 6).toFixed(1)}" y="${(y(last.total_requests) - 7).toFixed(1)}" text-anchor="end" fill="var(--accent)" font-family="var(--font-meta)" font-size="10.5" font-weight="600">Total: ${fmtInt(last.total_requests)}</text>
    ${
      lastOther
        ? `<circle cx="${x(lastOther.i).toFixed(1)}" cy="${y(lastOther.v).toFixed(1)}" r="3.2" fill="var(--brass)" />
           <text x="${(x(lastOther.i) - 6).toFixed(1)}" y="${(y(lastOther.v) - 7).toFixed(1)}" text-anchor="end" fill="var(--brass)" font-family="var(--font-meta)" font-size="10.5" font-weight="600">Non-personal: ${fmtInt(lastOther.v)}</text>`
        : ''
    }
  </svg>`;
}

function renderOaicHeader() {
  const thead = document.getElementById('oaic-thead');
  if (!thead) return;
  const cols =
    state.oaicView === 'exemptions'
      ? [
          { key: 'agency', label: 'Agency & Portfolio', defaultDir: 'asc', tip: 'Commonwealth agency and parent portfolio.' },
          { key: 'received_other', label: 'Public-Interest', num: true, tip: 'Non-personal FOI requests received in the full reporting year.' },
          { key: 'exemptions_cabinet_s34', label: 'Cabinet (s34)', num: true, tip: 'FOI refusals/redactions citing Section 34 Cabinet document secrecy.' },
          { key: 'exemptions_deliberative_s47c', label: 'Deliberative (s47C)', num: true, tip: 'Refusals citing Section 47C deliberative processes ("frank and fearless" advice).' },
          { key: 'practical_refusals', label: 'Practical Refusals', num: true, tip: 'Requests refused as an "unreasonable diversion of resources" under Section 24.' },
          { key: 'staff_years', label: 'Staff-Years', num: true, tip: 'Reported full-time-equivalent staff years spent administering FOI.' },
          { key: 'cost_per_request_aud', label: 'Cost / Req', num: true, tip: 'Reported agency administrative cost per FOI request processed.' },
        ]
      : [
          { key: 'agency', label: 'Agency & Portfolio', defaultDir: 'asc', tip: 'Commonwealth agency or statutory authority and its parent ministerial portfolio.' },
          { key: 'received_total', label: 'Requests', num: true, tip: 'Total Freedom of Information requests received (personal + non-personal).' },
          { key: 'received_other', label: 'Public-Interest', num: true, tip: 'Non-personal / public-interest FOI requests (policy, contracts, statistics, and agency records).' },
          { key: 'other_refused_pct', label: 'PI Refused %', num: true, tip: 'Share of decided public-interest FOI requests refused in full (higher means more secretive).' },
          { key: 'late_pct', label: 'Late %', num: true, tip: 'Share of FOI decisions finalised past the statutory 30-day deadline.' },
          { key: 'charges_collected_aud', label: 'Charges', num: true, tip: 'Total FOI processing fees collected from applicants.' },
          { key: 'admin_cost_aud', label: 'Admin Cost', num: true, tip: 'Reported internal agency cost of administering the FOI Act.' },
        ];
  thead.innerHTML = `<tr>${cols
    .map((c) => {
      const active = state.oaicSort.sortKey === c.key;
      const arrow = active ? (state.oaicSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;
  thead.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (state.oaicSort.sortKey === k) {
        state.oaicSort.sortDir = state.oaicSort.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.oaicSort.sortKey = k;
        state.oaicSort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderOaicHeader();
      renderOaicTable();
    });
  });
}

function renderOaicTable() {
  if (!oaicData) return;
  const q = state.oaicSearch.trim().toLowerCase();
  let rows = oaicData.agencies || [];
  if (q) {
    rows = rows.filter(
      (a) =>
        (a.agency || '').toLowerCase().includes(q) ||
        (a.portfolio || '').toLowerCase().includes(q)
    );
  }
  const sortKey =
    state.oaicView === 'overview' && state.period === 'ytd' && state.oaicSort.sortKey === 'received_total'
      ? 'ytd_2526_requests'
      : state.oaicView === 'overview' && state.period === 'ytd' && state.oaicSort.sortKey === 'other_refused_pct'
      ? 'ytd_2526_other_refused_pct'
      : state.oaicView === 'overview' && state.period === 'ytd' && state.oaicSort.sortKey === 'late_pct'
      ? 'ytd_2526_late_pct'
      : state.oaicSort.sortKey;

  const sorted = sortBy(rows, sortKey, state.oaicSort.sortDir);
  setText('oaic-count', `${fmtInt(sorted.length)} of ${fmtInt(oaicData.agencies.length)} agencies`);

  const tbody = document.getElementById('oaic-tbody');
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map((a) => {
      if (state.oaicView === 'exemptions') {
        const cabCls = (a.exemptions_cabinet_s34 || 0) >= 10 ? 'cell-bad' : '';
        const delCls = (a.exemptions_deliberative_s47c || 0) >= 20 ? 'cell-bad' : '';
        return `<tr>
          <td><span class="cell-primary">${esc(a.agency)}</span><span class="cell-sub">${esc(a.portfolio || 'Independent / Statutory')}</span></td>
          <td class="num">${fmtInt(a.received_other)}</td>
          <td class="num ${cabCls}">${fmtInt(a.exemptions_cabinet_s34 || 0)}</td>
          <td class="num ${delCls}">${fmtInt(a.exemptions_deliberative_s47c || 0)}</td>
          <td class="num">${fmtInt(a.practical_refusals || 0)}</td>
          <td class="num">${a.staff_years != null ? Number(a.staff_years).toFixed(1) : '—'}</td>
          <td class="num">${a.cost_per_request_aud > 0 ? fmtAud(a.cost_per_request_aud) : '—'}</td>
        </tr>`;
      }
      const reqs = state.period === 'ytd' ? a.ytd_2526_requests : a.received_total;
      const refPct = state.period === 'ytd' ? a.ytd_2526_other_refused_pct : a.other_refused_pct;
      const latePct = state.period === 'ytd' ? a.ytd_2526_late_pct : a.late_pct;
      const refCls = refPct >= 40 ? 'cell-bad' : refPct <= 15 && refPct !== null ? 'cell-good' : '';
      const lateCls = latePct >= 30 ? 'cell-bad' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(a.agency)}</span><span class="cell-sub">${esc(a.portfolio || 'Independent / Statutory')}</span></td>
        <td class="num">${fmtInt(reqs)}</td>
        <td class="num">${fmtInt(a.received_other)}</td>
        <td class="num ${refCls}">${fmtPct(refPct)}</td>
        <td class="num ${lateCls}">${fmtPct(latePct)}</td>
        <td class="num">${a.charges_collected_aud > 0 ? fmtAud(a.charges_collected_aud) : '—'}</td>
        <td class="num">${a.admin_cost_aud > 0 ? fmtAud(a.admin_cost_aud) : '—'}</td>
      </tr>`;
    })
    .join('');
}

function renderFeatured() {
  const wrap = document.getElementById('foi-featured-list');
  if (!wrap || !catalogData?.featured) return;
  wrap.innerHTML = catalogData.featured
    .slice(0, 6)
    .map(
      (f) => `<article class="featured-item" data-inspect="${esc(f.id)}">
        <span class="kicker">${esc(f.tag || f.agency)}</span>
        <h3>${esc(f.headline)}</h3>
        <p>${esc(f.blurb)}</p>
        <div class="cell-sub" style="margin-top:0.45rem;font-family:var(--font-meta)">${esc(f.agency)} · ${fmtInt(f.rows)} rows × ${fmtInt(f.cols)} cols · click to inspect</div>
      </article>`
    )
    .join('');
  wrap.querySelectorAll('[data-inspect]').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.inspect;
      const dsTab = document.querySelector('[data-tab="datasets"]');
      if (dsTab) dsTab.click();
      state.dsSearch = '';
      state.dsAgency = '';
      const inp = document.getElementById('ds-search');
      const sel = document.getElementById('ds-agency');
      if (inp) inp.value = '';
      if (sel) sel.value = '';
      openDatasetInspector(id, true);
    });
  });
}

async function openDatasetInspector(id, scrollIntoView = false) {
  if (state.openDatasetId === id && !scrollIntoView) {
    state.openDatasetId = null;
    renderDatasets();
    return;
  }
  state.openDatasetId = id;
  renderDatasets();
  const slot = document.getElementById(`drawer-${id}`);
  if (!slot) return;
  if (scrollIntoView) slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
  slot.innerHTML = '<div class="desk-status">Loading verified dataset rows from R2…</div>';
  try {
    let ds = datasetCache.get(id);
    if (!ds) {
      ds = await fetchJson(`foicommons/datasets/${id}.json`);
      datasetCache.set(id, ds);
    }
    const cols = ds.cols || [];
    const rows = ds.rows || [];
    const csvUrl = ds.csv ? `${DATA_BASE}/foicommons/${ds.csv}` : `${DATA_BASE}/foicommons/verified_csv/${id}.csv`;
    const pdfUrl = ds.pdf_page_url || ds.doc_url || '';
    slot.innerHTML = `
      <div class="drawer-head">
        <div>
          <span class="kicker">${esc(ds.agency)} · ${esc(ds.ref || '')}</span>
          <div class="cell-primary" style="margin-top:0.2rem">${esc(ds.title)}</div>
          ${ds.takeaway ? `<div class="cell-sub" style="margin-top:0.2rem">${esc(ds.takeaway)}</div>` : ''}
          ${ds.units ? `<div class="cell-sub">Units: ${esc(ds.units)}</div>` : ''}
        </div>
        <div class="drawer-actions">
          <a href="${esc(csvUrl)}" download>Download CSV</a>
          ${pdfUrl ? `<a href="${esc(pdfUrl)}" target="_blank" rel="noopener">Source PDF (p.${esc(ds.pages || '1')}) ↗</a>` : ''}
        </div>
      </div>
      <div class="mini-table-wrap">
        <table class="mini-table">
          <thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>
            ${rows
              .slice(0, 60)
              .map(
                (r) =>
                  `<tr>${(Array.isArray(r) ? r : cols.map((c) => r[c]))
                    .map((cell) => `<td>${esc(cell)}</td>`)
                    .join('')}</tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
      ${rows.length > 60 ? `<div class="cell-sub" style="margin-top:0.45rem">Showing first 60 of ${fmtInt(rows.length)} verified rows — download CSV for the full table.</div>` : ''}
    `;
  } catch (err) {
    slot.innerHTML = `<div class="desk-status is-error">Could not load dataset preview: ${esc(err.message)}</div>`;
  }
}

function renderDatasets() {
  if (!catalogData) return;
  const q = state.dsSearch.trim().toLowerCase();
  const ag = state.dsAgency;
  let rows = catalogData.tables || [];
  if (ag) rows = rows.filter((t) => t.agency === ag);
  if (q) {
    rows = rows.filter((t) => {
      const hay = `${t.title || ''} ${t.takeaway || ''} ${t.agency || ''} ${t.ref || ''} ${(t.topics || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }
  if (state.openDatasetId && !rows.slice(0, state.dsLimit).some((r) => r.id === state.openDatasetId)) {
    const pinned = (catalogData.tables || []).find((t) => t.id === state.openDatasetId);
    if (pinned) rows = [pinned, ...rows.filter((r) => r.id !== state.openDatasetId)];
  }
  setText('ds-count', `${fmtInt(rows.length)} verified datasets`);

  const tbody = document.getElementById('ds-tbody');
  const slice = rows.slice(0, state.dsLimit);
  tbody.innerHTML = slice
    .map((t) => {
      const isOpen = state.openDatasetId === t.id;
      const csvUrl = t.csv ? `${DATA_BASE}/foicommons/${t.csv}` : `${DATA_BASE}/foicommons/verified_csv/${t.id}.csv`;
      return `<tr class="is-clickable" data-ds-id="${esc(t.id)}">
        <td>
          <span class="cell-primary">${esc(t.title)}</span>
          ${t.takeaway ? `<span class="cell-sub">${esc(t.takeaway)}</span>` : ''}
          <span class="cell-sub cell-mono">${esc(t.agency)} · ${esc(t.ref || '')} · ${esc(t.date || '')}</span>
        </td>
        <td class="num cell-mono">${fmtInt(t.rows)}×${fmtInt(t.cols)}</td>
        <td class="num">${fmtInt(t.facts)}</td>
        <td class="num cell-mono">
          <a href="${esc(csvUrl)}" download onclick="event.stopPropagation()">CSV</a>
        </td>
      </tr>
      ${isOpen ? `<tr class="drawer-row"><td colspan="4"><div class="drawer-inner" id="drawer-${esc(t.id)}"></div></td></tr>` : ''}`;
    })
    .join('');

  tbody.querySelectorAll('tr[data-ds-id]').forEach((tr) => {
    tr.addEventListener('click', () => openDatasetInspector(tr.dataset.dsId));
  });

  const moreBtn = document.getElementById('ds-more');
  if (moreBtn) {
    moreBtn.hidden = rows.length <= state.dsLimit;
    moreBtn.textContent = `Show more (${fmtInt(rows.length - state.dsLimit)} remaining)`;
  }
}

function renderAnao() {
  if (!anaoData) return;
  const q = state.anaoSearch.trim().toLowerCase();
  let rows = anaoData.audits || [];
  if (state.anaoFy) rows = rows.filter((a) => a.fy === state.anaoFy);
  if (q) {
    rows = rows.filter(
      (a) =>
        (a.title || '').toLowerCase().includes(q) ||
        (a.summary || '').toLowerCase().includes(q)
    );
  }
  setText('anao-count', `${fmtInt(rows.length)} performance audits`);
  const tbody = document.getElementById('anao-tbody');
  tbody.innerHTML = rows
    .map(
      (a) => `<tr>
        <td class="cell-mono" style="white-space:nowrap">No. ${esc(a.report_no)}<span class="cell-sub">${esc(a.fy)}</span></td>
        <td>
          <a class="cell-primary" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.title)} ↗</a>
          ${a.summary ? `<span class="cell-sub">${esc(a.summary)}</span>` : ''}
        </td>
        <td class="num cell-mono" style="white-space:nowrap">${esc(fmtDate(a.published_date))}</td>
      </tr>`
    )
    .join('');
}

async function loadCatalogOnce() {
  if (catalogData) return;
  const status = document.getElementById('ds-status');
  if (status) status.textContent = 'Loading 5,723 verified FOI datasets from R2…';
  try {
    catalogData = await fetchJson('foicommons/catalog_slim.json');
    if (status) status.textContent = '';
    const sel = document.getElementById('ds-agency');
    if (sel) {
      const agencies = [...new Set((catalogData.tables || []).map((t) => t.agency).filter(Boolean))].sort();
      sel.innerHTML = `<option value="">All ${agencies.length} agencies</option>` + agencies.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
    }
    renderFeatured();
    renderDatasets();
  } catch (err) {
    if (status) {
      status.classList.add('is-error');
      status.textContent = `Could not load verified dataset catalog: ${err.message}`;
    }
  }
}

async function boot() {
  initTabs(document, (panelId) => {
    if (panelId === 'panel-datasets') loadCatalogOnce();
  });

  renderOaicHeader();

  document.querySelectorAll('[data-fview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.oaicView = btn.dataset.fview;
      state.oaicSort =
        state.oaicView === 'exemptions'
          ? { sortKey: 'exemptions_deliberative_s47c', sortDir: 'desc' }
          : { sortKey: 'received_total', sortDir: 'desc' };
      document.querySelectorAll('[data-fview]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderOaicHeader();
      renderOaicTable();
    });
  });

  document.getElementById('oaic-search')?.addEventListener('input', (e) => {
    state.oaicSearch = e.target.value;
    renderOaicTable();
  });
  document.querySelectorAll('[data-period]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.period = btn.dataset.period;
      document.querySelectorAll('[data-period]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderOaicTable();
    });
  });

  document.getElementById('ds-search')?.addEventListener('input', (e) => {
    state.dsSearch = e.target.value;
    state.dsLimit = 80;
    renderDatasets();
  });
  document.getElementById('ds-agency')?.addEventListener('change', (e) => {
    state.dsAgency = e.target.value;
    state.dsLimit = 80;
    renderDatasets();
  });
  document.getElementById('ds-more')?.addEventListener('click', () => {
    state.dsLimit += 100;
    renderDatasets();
  });

  document.getElementById('anao-search')?.addEventListener('input', (e) => {
    state.anaoSearch = e.target.value;
    renderAnao();
  });
  document.getElementById('anao-fy')?.addEventListener('change', (e) => {
    state.anaoFy = e.target.value;
    renderAnao();
  });

  try {
    const [manifest, oaic, anao] = await Promise.all([
      fetchJson('foicommons/manifest.json'),
      fetchJson('foicommons/oaic_scorecard.json'),
      fetchJson('foicommons/anao_audits.json'),
    ]);
    oaicData = oaic;
    anaoData = anao;

    setText('foi-updated', fmtDate(manifest.built_at));
    setText('kpi-foi-datasets', fmtInt(manifest.totals?.verified_datasets));
    setText('kpi-foi-datasets-sub', `Across ${fmtInt(manifest.totals?.agencies_with_verified)} agencies · ${fmtInt(manifest.totals?.verified_facts)} verified facts`);
    setText('kpi-foi-refusal', fmtPct(oaic.ytd_totals?.other_refused_pct));
    setText('kpi-foi-refusal-sub', `${oaic.ytd_fy} public-interest refusal (up from ${fmtPct(oaic.totals?.other_refused_pct)} in ${oaic.fy})`);
    setText('kpi-foi-late', fmtPct(oaic.ytd_totals?.late_pct));
    setText('kpi-foi-late-sub', `${fmtInt(oaic.totals?.requests_total)} total requests in ${oaic.fy}`);
    setText('kpi-foi-cost', fmtAud(oaic.totals?.admin_cost_aud));
    setText('kpi-foi-cost-sub', `${fmtAud(oaic.totals?.cost_per_request_aud)} avg cost / request · ${fmtAud(oaic.totals?.charges_collected_aud)} collected`);
    setText('tick-foi', fmtPct(oaic.ytd_totals?.other_refused_pct));

    const majorAgencies = (oaic.agencies || []).filter((a) => (a.received_other || 0) >= 25 && a.other_refused_pct !== null);
    const worstRef = [...majorAgencies].sort((a, b) => (b.other_refused_pct || 0) - (a.other_refused_pct || 0))[0];
    const f1 = document.getElementById('foi-find-1');
    if (f1 && worstRef) {
      f1.innerHTML = `<strong>${esc(worstRef.agency)}</strong> refused <strong>${fmtPct(worstRef.other_refused_pct)}</strong> of non-personal FOI requests (${fmtInt(worstRef.received_other)} public-interest filings in ${esc(oaic.fy)}).`;
    }
    const f2 = document.getElementById('foi-find-2');
    if (f2) {
      f2.innerHTML = `<strong>${fmtPct(oaic.ytd_totals?.late_pct)}</strong> of statutory decisions missed deadlines in ${esc(oaic.ytd_fy)}, while agencies spent <strong>${fmtAud(oaic.totals?.admin_cost_aud)}</strong> administering FOI.`;
    }
    const latestAudit = (anao.audits || [])[0];
    const f3 = document.getElementById('foi-find-3');
    if (f3 && latestAudit) {
      f3.innerHTML = `<strong>${esc(latestAudit.title)}</strong> (${esc(latestAudit.published || latestAudit.fy || '')}) — one of ${fmtInt(anao.total_harvested)} Auditor-General reports indexed.`;
    }

    renderHistorySvg(oaic.history);
    renderOaicTable();

    const fySel = document.getElementById('anao-fy');
    if (fySel && anao.by_fy) {
      const fys = Object.keys(anao.by_fy).sort().reverse();
      fySel.innerHTML = `<option value="">All years (${anao.total_harvested})</option>` + fys.map((f) => `<option value="${esc(f)}">${esc(f)} (${anao.by_fy[f]})</option>`).join('');
    }
    renderAnao();

    /* Warm verified catalog in background so Datasets tab opens instantaneously */
    loadCatalogOnce();
  } catch (err) {
    const s = document.getElementById('oaic-status');
    if (s) {
      s.classList.add('is-error');
      s.textContent = `Error loading FOI data from R2: ${err.message}`;
    }
  }
}

/* ── Tab 4: 18,077-PDF Federal FOI Secrecy & Exemption Audit (Colab GPU Qwen2.5-7B) ── */
let pdfAuditData = null;
const pdfState = {
  view: 'agencies',
  agency: 'ALL',
  redaction: 'ALL',
  search: '',
  sortKey: 'any_exemption_pct',
  sortDir: 'desc',
};

const PDF_VIEWS = {
  agencies: {
    defaultSort: 'any_exemption_pct',
    cols: [
      { key: 'agency', label: 'Commonwealth Agency', dir: 'asc', tip: 'Federal agency from the 18,077-PDF FOI Commons disclosure log archive.' },
      { key: 'corpus_pdfs', label: 'PDFs on Log', num: true, dir: 'desc', tip: 'Total disclosure PDFs downloaded from this agency disclosure log.' },
      { key: 'sampled_pdfs', label: 'Text Audited', num: true, dir: 'desc', tip: 'Stratified text-rich PDFs audited for statutory FOI Act 1982 exemptions.' },
      { key: 'any_exemption_pct', label: 'Any Exempt %', num: true, dir: 'desc', tip: 'Share of audited disclosure PDFs citing at least one FOI Act 1982 exemption.' },
      { key: 's47c_pct', label: 's47C Delib %', num: true, dir: 'desc', tip: 'Share citing Section 47C deliberative processes (internal advice).' },
      { key: 's47g_pct', label: 's47G Comm %', num: true, dir: 'desc', tip: 'Share citing Section 47G / s47 commercial-in-confidence or business affairs.' },
      { key: 'heavy_redaction_pct', label: 'Heavy Redact %', num: true, dir: 'desc', tip: 'Share of GPU-audited disclosures rated Heavy redaction by Qwen2.5-7B.' },
    ],
  },
  exemptions: {
    defaultSort: 'docs',
    cols: [
      { key: 'code', label: 'FOI Act Section', dir: 'asc', tip: 'Statutory exemption section under Australia’s Freedom of Information Act 1982.' },
      { key: 'label', label: 'Plain-English Meaning', dir: 'asc', tip: 'What the agency is withholding under this section.' },
      { key: 'docs', label: 'PDFs Citing', num: true, dir: 'desc', tip: 'Number of audited text-rich federal FOI PDFs citing this exemption.' },
      { key: 'share_pct', label: 'Share of Corpus', num: true, dir: 'desc', tip: 'Percentage of all audited text-rich federal FOI PDFs citing this section.' },
    ],
  },
  docs: {
    defaultSort: 'public_interest',
    cols: [
      { key: 'topic', label: 'FOI Disclosure Topic & Plain-English Finding', dir: 'asc', tip: 'Structured finding extracted directly from the federal disclosure PDF via Colab GPU Qwen2.5-7B.' },
      { key: 'agency', label: 'Agency', dir: 'asc', tip: 'Releasing Commonwealth agency & disclosure category.' },
      { key: 'redaction', label: 'Redaction', dir: 'asc', tip: 'Redaction severity tier (Heavy / Moderate / Light / None).' },
      { key: 'key_dollar_aud', label: 'Key Amount', num: true, dir: 'desc', tip: 'Headline Australian dollar figure cited inside the disclosure PDF.' },
      { key: 'public_interest', label: 'PI Score', num: true, dir: 'desc', tip: 'Public-interest significance score (1–5) from open-weights LLM extraction.' },
    ],
  },
};

function renderFoiPdfAudit() {
  if (!pdfAuditData) return;
  const thead = document.getElementById('fpdf-thead');
  const tbody = document.getElementById('fpdf-tbody');
  if (!thead || !tbody) return;
  const cfg = PDF_VIEWS[pdfState.view];
  const q = pdfState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = pdfState.sortKey === c.key;
    const arrow = active ? (pdfState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-fpdf-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-fpdf-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.fpdfSort;
      if (pdfState.sortKey === k) pdfState.sortDir = pdfState.sortDir === 'asc' ? 'desc' : 'asc';
      else { pdfState.sortKey = k; pdfState.sortDir = th.dataset.defaultDir || 'desc'; }
      renderFoiPdfAudit();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  if (pdfState.view === 'exemptions') {
    let rows = (pdfAuditData.exemptions || []).filter((r) => !q || `${r.code} ${r.label}`.toLowerCase().includes(q));
    rows = sortBy(rows, pdfState.sortKey, pdfState.sortDir);
    setText('fpdf-count', `Showing ${rows.length} statutory FOI Act 1982 exemptions across ${fmtInt(pdfAuditData.summary?.sampled_pdfs)} text-rich PDFs`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary cell-mono">${esc(r.code)}</span></td>
      <td>${esc(r.label)}</td>
      <td class="num cell-mono"><strong>${fmtInt(r.docs)}</strong></td>
      <td class="num cell-mono" style="${r.share_pct >= 20 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.share_pct.toFixed(1)}%</strong></td>
    </tr>`).join('');
    return;
  }

  if (pdfState.view === 'docs') {
    let rows = (pdfAuditData.docs || []).filter((d) => {
      if (pdfState.agency !== 'ALL' && d.agency !== pdfState.agency) return false;
      if (pdfState.redaction !== 'ALL' && !String(d.redaction || '').toLowerCase().startsWith(pdfState.redaction.toLowerCase())) return false;
      if (q && !`${d.topic || ''} ${d.finding || ''} ${d.agency || ''} ${d.category || ''} ${(d.exemptions || []).join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    rows = sortBy(rows, pdfState.sortKey, pdfState.sortDir);
    setText('fpdf-count', `Showing ${Math.min(rows.length, 250)} of ${fmtInt(rows.length)} GPU-audited federal FOI disclosures`);
    tbody.innerHTML = rows.slice(0, 250).map((d) => {
      const red = String(d.redaction || 'Unknown');
      const redCls = red.toLowerCase().startsWith('heavy') ? 'color:var(--bad);font-weight:700' : red.toLowerCase().startsWith('none') ? 'color:var(--good);font-weight:600' : '';
      const exStr = (d.exemptions || []).map((e) => e.split('_')[0]).join(', ');
      return `<tr>
        <td>
          <span class="cell-primary">${esc(d.topic || d.filename || 'FOI Disclosure')}</span>
          <span class="cell-sub">${esc(d.finding || '')}</span>
          ${exStr ? `<span class="cell-sub cell-mono">Exemptions: ${esc(exStr)} · ${fmtInt(d.pages || 0)} pp</span>` : `<span class="cell-sub cell-mono">${fmtInt(d.pages || 0)} pp</span>`}
        </td>
        <td><span class="cell-primary">${esc(d.agency)}</span><span class="cell-sub">${esc(d.category || '')}</span></td>
        <td class="cell-mono" style="${redCls}">${esc(red)}</td>
        <td class="num cell-mono">${d.key_dollar_aud > 0 ? fmtAud(d.key_dollar_aud) : '—'}</td>
        <td class="num cell-mono" style="${(d.public_interest || 0) >= 4 ? 'color:var(--accent);font-weight:700' : ''}"><strong>${d.public_interest || '—'}/5</strong></td>
      </tr>`;
    }).join('');
    return;
  }

  let rows = (pdfAuditData.agencies || []).filter((r) => !q || r.agency.toLowerCase().includes(q));
  rows = sortBy(rows, pdfState.sortKey, pdfState.sortDir);
  setText('fpdf-count', `Showing ${rows.length} major Commonwealth agencies audited from ${fmtInt(pdfAuditData.summary?.total_corpus_pdfs)} federal FOI PDFs`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.agency)}</span><span class="cell-sub">Avg ${r.avg_pages} pp/PDF · ${r.dollars_pct}% cite $ · ${fmtInt(r.consultants_n)} Big-4/consultant mentions</span></td>
    <td class="num cell-mono">${fmtInt(r.corpus_pdfs)}</td>
    <td class="num cell-mono">${fmtInt(r.sampled_pdfs)}</td>
    <td class="num cell-mono" style="${r.any_exemption_pct >= 70 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.any_exemption_pct.toFixed(1)}%</strong></td>
    <td class="num cell-mono" style="${r.s47c_pct >= 15 ? 'color:var(--bad);font-weight:700' : ''}">${r.s47c_pct.toFixed(1)}%</td>
    <td class="num cell-mono">${r.s47g_pct.toFixed(1)}%</td>
    <td class="num cell-mono" style="${r.heavy_redaction_pct >= 40 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.heavy_redaction_pct.toFixed(1)}%</strong></td>
  </tr>`).join('');
}

async function bootFoiPdfAudit() {
  document.querySelectorAll('[data-fpdf-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pdfState.view = btn.dataset.fpdfView;
      pdfState.sortKey = PDF_VIEWS[pdfState.view].defaultSort;
      pdfState.sortDir = 'desc';
      document.querySelectorAll('[data-fpdf-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderFoiPdfAudit();
    });
  });
  document.getElementById('fpdf-agency')?.addEventListener('change', (e) => {
    pdfState.agency = e.target.value;
    renderFoiPdfAudit();
  });
  document.getElementById('fpdf-redaction')?.addEventListener('change', (e) => {
    pdfState.redaction = e.target.value;
    renderFoiPdfAudit();
  });
  document.getElementById('fpdf-search')?.addEventListener('input', (e) => {
    pdfState.search = e.target.value;
    renderFoiPdfAudit();
  });
  try {
    pdfAuditData = await fetchJson('foicommons/foi_pdfs_audit_2026.json');
    const s = pdfAuditData.summary || {};
    setText('kpi-fpdf-tot', fmtInt(s.total_corpus_pdfs));
    setText('kpi-fpdf-tot-sub', `${fmtInt(s.sampled_pdfs)} text-rich audited · ${fmtInt(s.llm_audited_pdfs)} GPU-extracted`);
    setText('kpi-fpdf-ex', `${s.any_exemption_pct}%`);
    setText('kpi-fpdf-ex-sub', `Top clause: ${s.top_exemption || 's22'}`);
    setText('kpi-fpdf-heavy', `${s.heavy_redaction_pct}%`);
    setText('kpi-fpdf-heavy-sub', `${fmtInt(s.high_pi_docs)} high-public-interest disclosures (PI ≥ 4/5)`);
    setText('kpi-fpdf-aud', fmtInt(s.docs_with_dollars));
    setText('kpi-fpdf-aud-sub', `${fmtInt(s.docs_with_consultants)} PDFs name Big-4 / major consultants`);

    const agSel = document.getElementById('fpdf-agency');
    if (agSel) {
      const ags = (pdfAuditData.agencies || []).map((a) => a.agency).sort();
      agSel.innerHTML = `<option value="ALL">All ${ags.length} agencies</option>` + ags.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
    }
    renderFoiPdfAudit();
  } catch (err) {
    const tbody = document.getElementById('fpdf-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Federal FOI PDF Audit: ${esc(err.message)}</td></tr>`;
  }
}

boot();
bootFoiPdfAudit();
