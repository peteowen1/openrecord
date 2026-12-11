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
  search: '',
  consultOnly: false,
  sort: { sortKey: 'overrun_aud', sortDir: 'desc' },
  aecSearch: '',
  aecSort: { sortKey: 'aec_total_aud', sortDir: 'desc' },
};

function renderBlowouts() {
  if (!data?.blowouts) return;
  const q = state.search.trim().toLowerCase();
  let rows = data.blowouts;
  if (state.consultOnly) rows = rows.filter((b) => b.is_consultancy);
  if (q) {
    rows = rows.filter((b) =>
      `${b.agency} ${b.supplier} ${b.description} ${b.base_cn}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.sort.sortKey, state.sort.sortDir);
  setText('spend-count', `${fmtInt(sorted.length)} amended contracts`);
  const tbody = document.getElementById('spend-tbody');
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map(
      (b) => `<tr>
        <td>
          <span class="cell-primary">${esc(b.supplier)}</span>
          <span class="cell-sub">${esc(b.agency)} · <a href="${esc(b.austender_url)}" target="_blank" rel="noopener">${esc(b.base_cn)} ↗</a>${b.is_consultancy ? ' · Consultancy' : ''}</span>
          <span class="cell-sub">${esc((b.description || '').slice(0, 120))}</span>
        </td>
        <td class="num">${fmtAud(b.original_aud)}</td>
        <td class="num">${fmtAud(b.final_aud)}</td>
        <td class="num cell-bad">+${fmtAud(b.overrun_aud)}</td>
        <td class="num cell-mono">+${fmtPct(b.overrun_pct, 0)}</td>
        <td class="num">${fmtInt(b.n_amendments)}</td>
      </tr>`
    )
    .join('');
}

function renderAec() {
  const aec = data?.aec_crosslink;
  if (!aec) return;
  const q = state.aecSearch.trim().toLowerCase();
  let rows = aec.matches || [];
  if (q) {
    rows = rows.filter((m) =>
      `${m.supplier_display} ${(m.agencies || []).join(' ')} ${(m.aec_donor_names || []).join(' ')}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.aecSort.sortKey, state.aecSort.sortDir);
  setText('aec-count', `${fmtInt(sorted.length)} matched contractors`);
  const tbody = document.getElementById('aec-tbody');
  tbody.innerHTML = sorted
    .map(
      (m) => `<tr>
        <td>
          <span class="cell-primary">${esc(m.supplier_display)}</span>
          <span class="cell-sub">${esc((m.agencies || []).join(', '))}${m.top_cn_url ? ` · <a href="${esc(m.top_cn_url)}" target="_blank" rel="noopener">${esc(m.top_cn)} ↗</a>` : ''}</span>
        </td>
        <td class="num cell-primary">${fmtAud(m.aec_total_aud)}</td>
        <td class="num">${fmtAud(m.labor_aud)}</td>
        <td class="num">${fmtAud(m.coalition_aud)}</td>
        <td class="num">${fmtAud(m.contract_final_aud)}</td>
        <td class="num cell-bad">+${fmtAud(m.contract_overrun_aud)}</td>
      </tr>`
    )
    .join('');
}

async function boot() {
  initTabs(document);
  bindSortHeaders(document.getElementById('spend-table'), state.sort, renderBlowouts);
  bindSortHeaders(document.getElementById('aec-table'), state.aecSort, renderAec);

  document.getElementById('spend-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderBlowouts();
  });
  document.getElementById('spend-consult')?.addEventListener('click', (e) => {
    state.consultOnly = !state.consultOnly;
    e.currentTarget.setAttribute('aria-pressed', String(state.consultOnly));
    renderBlowouts();
  });
  document.getElementById('aec-search')?.addEventListener('input', (e) => {
    state.aecSearch = e.target.value;
    renderAec();
  });

  try {
    data = await fetchJson('ausspend/ausspend_index.json');
    const s = data.summary || {};
    const aec = data.aec_crosslink || {};
    setText('spend-updated', fmtDate(data.built_at));
    setText('kpi-sp-total', fmtAud(s.total_cost_increase_aud));
    setText('kpi-sp-total-sub', `${fmtInt(s.contracts_with_cost_increase)} contracts increased in last ${s.window_days || 60} days`);
    setText('kpi-sp-consult', fmtAud(s.consultancy_cost_increase_aud));
    setText('kpi-sp-consult-sub', `Explicitly flagged consultancy overruns (${fmtInt(s.amended_contracts_analyzed)} amended contracts)`);
    setText('kpi-sp-aec-n', fmtInt(aec.n_matched_contractors));
    setText('kpi-sp-aec-n-sub', `Amended contractors matched to AEC receipts (${aec.fy_range || '2019–25'})`);
    setText('kpi-sp-aec-aud', fmtAud(aec.matched_contractors_aec_aud));
    setText('kpi-sp-aec-aud-sub', `Declared party receipts across ${fmtAud(aec.matched_contractors_final_aud)} in contracts`);

    if (aec.methodology_note) setText('aec-method-note', aec.methodology_note);
    setText('tick-spend', fmtAud(s.total_cost_increase_aud));

    const topBlow = (data.blowouts || [])[0];
    const f1 = document.getElementById('spend-find-1');
    if (f1 && topBlow) {
      f1.innerHTML = `<strong>${esc(topBlow.supplier)}</strong> (${esc(topBlow.agency)}) jumped <strong>+${fmtAud(topBlow.overrun_aud)}</strong> (+${fmtPct(topBlow.overrun_pct, 0)}) across ${fmtInt(topBlow.n_amendments)} amendments.`;
    }
    const topDonor = [...(aec.matches || [])].sort((a, b) => (b.aec_total_aud || 0) - (a.aec_total_aud || 0))[0];
    const f2 = document.getElementById('spend-find-2');
    if (f2 && topDonor) {
      f2.innerHTML = `<strong>${esc(topDonor.supplier_display)}</strong> declared <strong>${fmtAud(topDonor.aec_total_aud)}</strong> in AEC party receipts alongside <strong>${fmtAud(topDonor.contract_final_aud)}</strong> in amended federal contracts.`;
    }
    const f3 = document.getElementById('spend-find-3');
    if (f3) {
      const share = s.total_cost_increase_aud ? (s.consultancy_cost_increase_aud / s.total_cost_increase_aud) * 100 : 0;
      f3.innerHTML = `Flagged consultancy contracts added <strong>${fmtAud(s.consultancy_cost_increase_aud)}</strong> (<strong>${fmtPct(share)}</strong> of all tracked upward revisions in the ${s.window_days || 60}-day window).`;
    }
    renderBlowouts();
    renderAec();
  } catch (err) {
    const s = document.getElementById('spend-status');
    if (s) {
      s.classList.add('is-error');
      s.textContent = `Error loading AusSpend feed: ${err.message}`;
    }
  }
}

boot();
