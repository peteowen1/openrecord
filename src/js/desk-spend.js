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

let ipeaData = null;
const ipeaState = {
  mode: 'all',
  party: 'ALL',
  search: '',
  sortKey: 'total_aud',
  sortDir: 'desc',
};

function renderIpea() {
  const tbody = document.getElementById('ipea-tbody');
  if (!tbody) return;
  if (!ipeaData) {
    tbody.innerHTML = '<tr><td colspan="7" style="color:var(--ink-muted)">Loading IPEA FY 2025–26 expenditure ledger…</td></tr>';
    return;
  }

  let rows = ipeaData.parliamentarians || [];
  if (ipeaState.mode === 'former') rows = rows.filter((m) => m.is_former);
  if (ipeaState.party !== 'ALL') rows = rows.filter((m) => m.party === ipeaState.party);
  const q = ipeaState.search.trim().toLowerCase();
  if (q) {
    rows = rows.filter((m) => `${m.name} ${m.party} ${m.electorate} ${m.state}`.toLowerCase().includes(q));
  }

  const sorted = sortBy(rows, ipeaState.sortKey, ipeaState.sortDir);
  setText('ipea-count', `Showing ${fmtInt(sorted.length)} of ${fmtInt((ipeaData.parliamentarians || []).length)} offices`);

  if (!sorted.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="color:var(--ink-muted)">No matching parliamentarians found.</td></tr>';
    return;
  }

  tbody.innerHTML = sorted
    .map((m) => `<tr>
      <td>
        <span class="cell-primary">${esc(m.name)}</span>
        <span class="cell-sub">${esc(m.party)} · ${esc(m.electorate)}${m.state ? ` (${esc(m.state)})` : ''} · ${fmtInt(m.tx_count)} claims</span>
      </td>
      <td class="num cell-mono"><strong>${fmtAud(m.total_aud)}</strong></td>
      <td class="num cell-mono">${fmtAud(m.office_fac_aud)}</td>
      <td class="num cell-mono" style="${m.printing_aud >= 250000 ? 'color:var(--bad);font-weight:700' : ''}">${fmtAud(m.printing_aud)}</td>
      <td class="num cell-mono">${fmtAud(m.emp_travel_aud + m.flights_aud + m.intl_aud)}</td>
      <td class="num cell-mono" style="color:var(--ink-muted)">${fmtAud(m.comcar_aud)}</td>
      <td class="num cell-mono" style="color:var(--ink-muted)">${fmtAud(m.family_aud + m.charter_aud)}</td>
    </tr>`)
    .join('');
}

async function bootIpea() {
  document.querySelectorAll('[data-ipea-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.ipeaMode;
      ipeaState.mode = m;
      if (m === 'printing') {
        ipeaState.sortKey = 'printing_aud';
        ipeaState.sortDir = 'desc';
      } else if (m === 'family') {
        ipeaState.sortKey = 'family_aud';
        ipeaState.sortDir = 'desc';
      } else {
        ipeaState.sortKey = 'total_aud';
        ipeaState.sortDir = 'desc';
      }
      document.querySelectorAll('[data-ipea-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderIpea();
    });
  });

  document.getElementById('ipea-search')?.addEventListener('input', (e) => {
    ipeaState.search = e.target.value;
    renderIpea();
  });
  document.getElementById('ipea-party')?.addEventListener('change', (e) => {
    ipeaState.party = e.target.value;
    renderIpea();
  });

  const tbl = document.getElementById('ipea-table');
  if (tbl) {
    bindSortHeaders(tbl, ipeaState, () => renderIpea());
  }

  try {
    ipeaData = await fetchJson('ausspend/ipea_mp_expenses.json');
    const s = ipeaData.summary || {};
    setText('kpi-ipea-tot', fmtAud(s.total_aud));
    setText('kpi-ipea-tot-sub', `${fmtInt(s.transactions)} claims across ${fmtInt(s.parliamentarians)} offices (FY ${ipeaData.fy || '2025-26'})`);
    setText('kpi-ipea-print', fmtAud(s.printing_comms_aud));
    setText('kpi-ipea-print-sub', `Top: ${s.top_printer_name} (${fmtAud(s.top_printer_aud)})`);
    setText('kpi-ipea-trv', fmtAud(s.employee_travel_aud + s.flights_aud + s.intl_travel_aud));
    setText('kpi-ipea-trv-sub', `COMCAR ${fmtAud(s.comcar_aud)} · Family ${fmtAud(s.family_travel_aud)} · Charter ${fmtAud(s.charter_aud)}`);
    setText('kpi-ipea-pm', fmtAud(s.former_mps_aud));
    setText('kpi-ipea-pm-sub', `${fmtInt(s.former_mps_count)} former PMs & MPs (Turnbull, Abbott, Howard, Keating, Rudd, Gillard)`);

    const sel = document.getElementById('ipea-party');
    if (sel) {
      const parties = (ipeaData.parties || []).map((p) => p.party);
      sel.innerHTML = '<option value="ALL">All parties</option>' + parties.map((p) => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
    }
    renderIpea();
  } catch (err) {
    const tbody = document.getElementById('ipea-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load IPEA feed: ${esc(err.message)}</td></tr>`;
    setText('ipea-count', 'Unavailable');
  }
}

boot();
bootIpea();

// --- Tab 4: 2026 Federal Hansard x AEC Donors & QLAR Attention Gap ---
let hanData = null;
const hanState = { view: 'topics', search: '' };

function renderHansard() {
  const thead = document.getElementById('han-thead');
  const tbody = document.getElementById('han-tbody');
  if (!thead || !tbody || !hanData) return;
  const q = hanState.search.trim().toLowerCase();

  if (hanState.view === 'donors') {
    const stanceMap = new Map((hanData.llm_donor_stance || []).map((r) => [r.sector, r]));
    const rows = (hanData.aec_donor_sectors || []).filter((r) => !q || `${r.sector} ${(r.top_donors || []).map((d) => d.name).join(' ')}`.toLowerCase().includes(q));
    setText('han-count', `Showing ${fmtInt(rows.length)} AEC donor sectors paired with local Qwen2.5-7B stance audit`);
    thead.innerHTML = `<tr>
      <th data-tip="Industry sector matched across AEC Transparency Register receipts (includes affiliated industry unions where noted).">Donor Sector &amp; Top Disclosed Entities</th>
      <th class="num" data-tip="Total disclosed AEC receipts matched to this sector (A$M).">AEC Receipts</th>
      <th class="num" data-tip="Share of 30 audited 2026 parliamentary speeches classified Pro-Industry / Deregulation / Subsidies by Qwen2.5-7B.">Pro-Industry %</th>
      <th class="num" data-tip="Share of audited 2026 speeches classified Pro-Reform / Stronger Regulation / Tax.">Pro-Reform %</th>
      <th class="num" data-tip="Share of audited 2026 speeches explicitly citing consumer or public harm.">Cites Harm %</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => {
      const st = stanceMap.get(r.sector);
      const topTxt = (r.top_donors || []).slice(0, 3).map((d) => `${d.name} (A$${Math.round(d.aud_k)}k)`).join(' · ');
      return `<tr>
        <td><span class="cell-primary">${esc(r.sector)}</span><span class="cell-sub">${esc(topTxt)}</span></td>
        <td class="num cell-mono"><strong>A$${fmtDec(r.total_aud_m, 2)}M</strong></td>
        <td class="num cell-mono" style="${st && st.pro_industry_pct >= 20 ? 'color:var(--bad);font-weight:700' : ''}">${st ? fmtPct(st.pro_industry_pct, 1) : '—'}</td>
        <td class="num cell-mono" style="color:var(--good)">${st ? fmtPct(st.pro_reform_pct, 1) : '—'}</td>
        <td class="num cell-mono">${st ? fmtPct(st.mentions_public_harm_pct, 1) : '—'}</td>
      </tr>`;
    }).join('');
    return;
  }

  if (hanState.view === 'samples') {
    const rows = (hanData.sample_audited_speeches || []).filter((r) => !q || `${r.sector} ${r.speaker} ${r.stance} ${r.summary}`.toLowerCase().includes(q));
    setText('han-count', `Showing ${fmtInt(rows.length)} sample LLM-audited 2026 Federal speeches`);
    thead.innerHTML = `<tr>
      <th data-tip="MP or Senator, chamber, and sitting date from Federal Hansard XML.">Speaker &amp; Date</th>
      <th data-tip="Donor industry sector referenced in the speech.">Sector</th>
      <th data-tip="Policy stance scored strictly from the speech excerpt by local Qwen2.5-7B-Instruct.">LLM Stance</th>
      <th data-tip="One-line impartial summary extracted by local Qwen2.5-7B-Instruct.">Summary</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => {
      const proInd = String(r.stance || '').includes('Pro-Industry');
      return `<tr>
        <td><span class="cell-primary">${esc(r.speaker)}</span><span class="cell-sub">${esc(r.chamber)} · ${esc(r.date)}</span></td>
        <td>${esc(r.sector)}</td>
        <td style="${proInd ? 'color:var(--bad);font-weight:700' : 'color:var(--good)'}">${esc(r.stance)}</td>
        <td>${esc(r.summary)}</td>
      </tr>`;
    }).join('');
    return;
  }

  const rows = (hanData.topic_airtime || []).filter((r) => !q || String(r.topic || '').toLowerCase().includes(q));
  setText('han-count', `Showing ${fmtInt(rows.length)} policy topics across 11,048 speeches (3,838 Question Time)`);
  thead.innerHTML = `<tr>
    <th data-tip="Semantic policy topic classified across all 11,048 Federal Hansard speeches using GPU BAAI/bge-small embeddings.">Parliamentary Topic (2026 Federal Hansard)</th>
    <th class="num" data-tip="Number of Question Time speeches classified into this topic.">QT Speeches</th>
    <th class="num" data-tip="Percentage of all 3,838 Question Time speeches.">QT Share</th>
    <th class="num" data-tip="Total speeches across both House and Senate (including non-QT debates).">All Speeches</th>
    <th class="num" data-tip="Share of all 11,048 Federal speeches.">All Share</th>
  </tr>`;
  tbody.innerHTML = rows.map((r) => {
    const neglected = /Foreign Aid|Gambling|Road Safety/i.test(r.topic);
    return `<tr>
      <td><span class="cell-primary" style="${neglected ? 'color:var(--bad)' : ''}">${esc(r.topic)}</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.qt_speeches)}</strong></td>
      <td class="num cell-mono" style="${neglected ? 'color:var(--bad);font-weight:700' : ''}">${fmtPct(r.qt_share_pct, 1)}</td>
      <td class="num cell-mono">${fmtInt(r.all_speeches)}</td>
      <td class="num cell-mono" style="color:var(--ink-muted)">${fmtPct(r.all_share_pct, 1)}</td>
    </tr>`;
  }).join('');
}

async function bootHansard() {
  document.querySelectorAll('[data-han-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hanState.view = btn.dataset.hanView;
      document.querySelectorAll('[data-han-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderHansard();
    });
  });
  document.getElementById('han-search')?.addEventListener('input', (e) => {
    hanState.search = e.target.value;
    renderHansard();
  });
  try {
    hanData = await fetchJson('ausspend/hansard_donors_qlar_2026.json');
    const s = hanData.summary || {};
    setText('kpi-han-sp', fmtInt(s.speeches_analyzed));
    setText('kpi-han-sp-sub', `${fmtInt(s.question_time_speeches)} Question Time · ${fmtInt(s.unique_mps_senators)} MPs/Senators`);
    const part = (hanData.topic_airtime || []).find((x) => /Partisan/i.test(x.topic));
    setText('kpi-han-part', part ? fmtPct(part.qt_share_pct, 1) : '33.1%');
    setText('kpi-han-neg', '1.0% combined');
    setText('kpi-han-ind', 'Fossil Fuels (26.7%)');
    renderHansard();
  } catch (err) {
    const tbody = document.getElementById('han-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load Hansard feed: ${esc(err.message)}</td></tr>`;
  }
}

// --- Tab 5: ANAO Audits (50), Federal FOI Themes (12,320) & GiveWell Grants (230) ---
let anData = null;
const anState = { view: 'anao', search: '' };

function renderAnaoFoi() {
  const thead = document.getElementById('an-thead');
  const tbody = document.getElementById('an-tbody');
  if (!thead || !tbody || !anData) return;
  const q = anState.search.trim().toLowerCase();

  if (anState.view === 'foi') {
    const rows = (anData.foi_semantic?.themes || []).filter((r) => !q || String(r.theme || '').toLowerCase().includes(q));
    setText('an-count', `Showing ${fmtInt(rows.length)} semantic themes across ${fmtInt(anData.foi_semantic?.total_requests)} federal FOI requests`);
    thead.innerHTML = `<tr>
      <th data-tip="Semantic topic cluster generated on GPU with BAAI/bge-small across federal FOI disclosure logs.">Federal FOI Semantic Theme</th>
      <th class="num" data-tip="Total FOI requests classified into this theme.">Requests</th>
      <th class="num" data-tip="Share of all 12,320 federal FOI disclosure requests.">Share %</th>
      <th class="num" data-tip="Total documents released across requests in this theme.">Docs Released</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.theme)}</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.requests)}</strong></td>
      <td class="num cell-mono">${fmtPct(r.share_pct, 1)}</td>
      <td class="num cell-mono" style="color:var(--ink-muted)">${fmtInt(r.total_docs)}</td>
    </tr>`).join('');
    return;
  }

  if (anState.view === 'givewell') {
    const rows = (anData.givewell?.by_category || []).filter((r) => !q || String(r.category || '').toLowerCase().includes(q));
    setText('an-count', `Showing ${fmtInt(rows.length)} GiveWell grant categories (US$${anData.givewell?.total_usd_millions}M across ${anData.givewell?.total_pages} grants)`);
    thead.innerHTML = `<tr>
      <th data-tip="Global health or poverty intervention category parsed from GiveWell grant pages.">GiveWell Cause Category</th>
      <th class="num" data-tip="Number of GiveWell grant pages in this category.">Grants</th>
      <th class="num" data-tip="Total grant funding committed across audited pages (US$M).">Total Funding (US$M)</th>
      <th class="num" data-tip="Median modelled cost-effectiveness multiple vs unconditional cash transfers (where published).">Median ×Cash</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.category)}</span></td>
      <td class="num cell-mono">${fmtInt(r.n_grants)}</td>
      <td class="num cell-mono"><strong>US$${fmtDec(r.total_usd_m, 1)}M</strong></td>
      <td class="num cell-mono" style="color:var(--good);font-weight:700">${r.median_x_cash != null ? `${fmtDec(r.median_x_cash, 1)}×` : '—'}</td>
    </tr>`).join('');
    return;
  }

  const rows = (anData.anao?.records || []).filter((r) => !q || `${r.title || ''} ${r.agency || ''} ${r.verdict || ''} ${r.failure_mode || ''} ${r.plain_english_verdict || ''}`.toLowerCase().includes(q));
  setText('an-count', `Showing ${fmtInt(rows.length)} of ${fmtInt((anData.anao?.records || []).length)} live ANAO performance audits`);
  thead.innerHTML = `<tr>
    <th data-tip="Official ANAO performance audit title (links directly to anao.gov.au), agency, and publication date.">ANAO Audit &amp; Commonwealth Agency</th>
    <th data-tip="Auditor-General conclusion extracted verbatim by Qwen2.5-14B (0/50 unqualified Effective).">Verdict</th>
    <th data-tip="Primary systemic weakness identified in the audit conclusion.">Failure Mode</th>
    <th class="num" data-tip="Number of formal Auditor-General recommendations issued in this report.">Recs</th>
  </tr>`;
  tbody.innerHTML = rows.map((r) => {
    const vCol = r.verdict === 'Ineffective' ? 'color:var(--bad);font-weight:700' : r.verdict === 'Partly Effective' ? 'color:#B84B28;font-weight:700' : 'color:var(--ink)';
    return `<tr>
      <td>
        <span class="cell-primary"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a></span>
        <span class="cell-sub">${esc(r.agency)} · FY ${esc(r.fy)} (${esc(r.published_date)}) · ${esc(r.plain_english_verdict || '')}</span>
      </td>
      <td style="${vCol}">${esc(r.verdict)}</td>
      <td>${esc(r.failure_mode)}</td>
      <td class="num cell-mono">${r.n_recommendations != null ? fmtInt(r.n_recommendations) : '—'}</td>
    </tr>`;
  }).join('');
}

async function bootAnaoFoi() {
  document.querySelectorAll('[data-an-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      anState.view = btn.dataset.anView;
      document.querySelectorAll('[data-an-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderAnaoFoi();
    });
  });
  document.getElementById('an-search')?.addEventListener('input', (e) => {
    anState.search = e.target.value;
    renderAnaoFoi();
  });
  try {
    anData = await fetchJson('ausspend/llm_anao_foi_audit_2026.json');
    const vc = anData.anao?.verdict_counts || {};
    setText('kpi-an-eff', `0 / ${anData.anao?.total_audits || 50}`);
    setText('kpi-an-eff-sub', `${vc['Partly Effective'] || 32} Partly · ${vc['Largely Effective'] || 17} Largely · ${vc['Ineffective'] || 1} Ineffective`);
    setText('kpi-an-recs', fmtInt(anData.anao?.total_recommendations || 151));
    setText('kpi-an-foi', fmtInt(anData.foi_semantic?.total_requests || 12320));
    setText('kpi-an-gw', `57.8% (133/230)`);
    renderAnaoFoi();
  } catch (err) {
    const tbody = document.getElementById('an-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="4">Failed to load ANAO/FOI audit feed: ${esc(err.message)}</td></tr>`;
  }
}

bootHansard();
bootAnaoFoi();
