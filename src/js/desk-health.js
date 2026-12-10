import {
  esc,
  fetchJson,
  fmtInt,
  fmtPct,
  fmtDate,
  setText,
  initTabs,
  sortBy,
  bindSortHeaders,
} from './core.js';

let data = null;
const state = {
  search: '',
  stateFilter: '',
  peerFilter: '',
  sort: { sortKey: 'ed_within_4h_pct', sortDir: 'asc' },
};

function renderHospitals() {
  if (!data?.hospitals) return;
  const q = state.search.trim().toLowerCase();
  let rows = data.hospitals;
  if (state.stateFilter) rows = rows.filter((h) => h.state === state.stateFilter);
  if (state.peerFilter) rows = rows.filter((h) => h.peer_group === state.peerFilter);
  if (q) {
    rows = rows.filter((h) =>
      `${h.hospital_name} ${h.lhn} ${h.state} ${h.peer_group}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.sort.sortKey, state.sort.sortDir);
  setText('health-count', `${fmtInt(sorted.length)} of ${fmtInt(data.hospitals.length)} public hospitals`);

  const tbody = document.getElementById('health-tbody');
  tbody.innerHTML = sorted
    .slice(0, 180)
    .map((h) => {
      const edCls =
        h.ed_within_4h_pct !== null && h.ed_within_4h_pct !== undefined
          ? h.ed_within_4h_pct < 50
            ? 'cell-bad'
            : h.ed_within_4h_pct >= 75
            ? 'cell-good'
            : ''
          : '';
      const admCls =
        h.ed_admitted_within_4h_pct !== null && h.ed_admitted_within_4h_pct !== undefined && h.ed_admitted_within_4h_pct < 30
          ? 'cell-bad'
          : '';
      return `<tr>
        <td>
          <span class="cell-primary">${esc(h.hospital_name)}</span>
          <span class="cell-sub">${esc(h.lhn || '')} · ${esc(h.peer_group || '')}</span>
        </td>
        <td class="cell-mono">${esc(h.state)}</td>
        <td class="num ${edCls}">${fmtPct(h.ed_within_4h_pct, 0)}</td>
        <td class="num ${admCls}">${fmtPct(h.ed_admitted_within_4h_pct, 0)}</td>
        <td class="num">${h.ed_median_mins ? `${fmtInt(h.ed_median_mins)}m` : '—'}</td>
        <td class="num">${h.es_median_days ? `${fmtInt(h.es_median_days)}d` : '—'}</td>
        <td class="num">${h.es_over_365d_pct !== null && h.es_over_365d_pct !== undefined ? fmtPct(h.es_over_365d_pct, 0) : '—'}</td>
      </tr>`;
    })
    .join('');
}

function renderProcedures() {
  const proc = data?.procedures_summary;
  if (!proc) return;
  const items = Object.entries(proc)
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => (b.median_days || 0) - (a.median_days || 0));

  const maxV = Math.max(...items.map((p) => p.longest_wait_days || p.median_days || 1), 1);
  const svgEl = document.getElementById('health-proc-svg');
  if (svgEl) {
    const rowH = 30, L = 250, R = 64, T = 16, B = 24;
    const W = 760, H = T + items.length * rowH + B;
    const x = (v) => L + (v / maxV) * (W - L - R);
    svgEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Elective surgery median and longest hospital wait days by procedure">
      ${items
        .map((p, i) => {
          const y = T + i * rowH + 15;
          const shortName = p.name.length > 34 ? `${p.name.slice(0, 32)}…` : p.name;
          return `<text x="${L - 10}" y="${y + 4}" text-anchor="end" fill="var(--ink)" font-family="var(--font-ui)" font-size="11.5">${esc(shortName)}</text>
            <line x1="${L}" x2="${x(p.longest_wait_days).toFixed(1)}" y1="${y}" y2="${y}" stroke="var(--rule)" stroke-width="4" />
            <line x1="${L}" x2="${x(p.median_days).toFixed(1)}" y1="${y}" y2="${y}" stroke="var(--accent)" stroke-width="5" />
            <circle cx="${x(p.longest_wait_days).toFixed(1)}" cy="${y}" r="3.5" fill="var(--brass)" />
            <text x="${(x(p.longest_wait_days) + 7).toFixed(1)}" y="${y + 4}" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="10">${fmtInt(p.median_days)}d / max ${fmtInt(p.longest_wait_days)}d</text>`;
        })
        .join('')}
    </svg>`;
  }

  const tbody = document.getElementById('proc-tbody');
  if (tbody) {
    tbody.innerHTML = items
      .map(
        (p) => `<tr>
          <td class="cell-primary">${esc(p.name)}</td>
          <td class="num">${fmtInt(p.hospitals)}</td>
          <td class="num cell-primary">${fmtInt(p.median_days)} days</td>
          <td class="num cell-bad">${fmtInt(p.longest_wait_days)} days</td>
        </tr>`
      )
      .join('');
  }
}

async function boot() {
  initTabs(document);
  bindSortHeaders(document.getElementById('health-table'), state.sort, renderHospitals);

  document.getElementById('health-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderHospitals();
  });
  document.getElementById('health-state')?.addEventListener('change', (e) => {
    state.stateFilter = e.target.value;
    renderHospitals();
  });
  document.getElementById('health-peer')?.addEventListener('change', (e) => {
    state.peerFilter = e.target.value;
    renderHospitals();
  });

  try {
    data = await fetchJson('aushealth/aushealth_index.json');
    const t = data.totals || {};
    const worst = (data.worst_10_ed_4h || [])[0];
    setText('health-updated', fmtDate(data.built_at));
    setText('kpi-he-total', fmtInt(t.hospitals_with_metrics));
    setText('kpi-he-total-sub', `${fmtInt(t.hospitals_with_ed_4h)} with ED 4h · ${fmtInt(t.hospitals_with_elective_surgery)} with elective surgery`);
    setText('kpi-he-ed', fmtPct(t.median_ed_within_4h_pct));
    setText('kpi-he-ed-sub', 'National hospital median (all ED patients within 4 hours)');
    setText('kpi-he-worst', worst ? fmtPct(worst.ed_within_4h_pct, 0) : '—');
    setText('kpi-he-worst-sub', worst ? `${worst.hospital_name} (${worst.state}) — lowest major ED rate` : '');
    setText('kpi-he-surg', t.median_es_wait_days ? `${fmtInt(t.median_es_wait_days)} days` : '—');
    setText('kpi-he-surg-sub', `Median Cat 3 non-urgent wait across ${fmtInt(t.procedure_rows)} procedure rows`);

    const states = [...new Set(data.hospitals.map((h) => h.state).filter(Boolean))].sort();
    const peers = [...new Set(data.hospitals.map((h) => h.peer_group).filter(Boolean))].sort();
    const stSel = document.getElementById('health-state');
    const prSel = document.getElementById('health-peer');
    if (stSel) stSel.innerHTML = `<option value="">All states</option>` + states.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    if (prSel) prSel.innerHTML = `<option value="">All peer groups</option>` + peers.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join('');

    renderHospitals();
    renderProcedures();
  } catch (err) {
    const s = document.getElementById('health-status');
    if (s) {
      s.classList.add('is-error');
      s.textContent = `Error loading AIHW MyHospitals feed: ${err.message}`;
    }
  }
}

boot();
