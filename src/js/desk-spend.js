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

/* ── Tab 6: Services Australia — Centrelink Phone Waits, Backlogs, Service Centres & Councils ── */
let saData = null;
const saState = {
  view: 'telephony',
  search: '',
  sortKey: 'failed',
  sortDir: 'desc',
};

const SA_VIEW_CONFIG = {
  telephony: {
    defaultSort: 'failed',
    cols: [
      { key: 'line', label: 'Phone Queue / Service Line', num: false, dir: 'asc', tip: 'Official Services Australia telephony line (Q1 2026–27, Jul–Sep 2026).' },
      { key: 'handled', label: 'Handled Calls', num: true, dir: 'desc', tip: 'Total calls entering this line during Q1 2026–27.' },
      { key: 'congestion', label: 'Robot-Blocked', num: true, dir: 'desc', tip: 'Congestion messages played telling callers the queue is full and disconnecting them.' },
      { key: 'terminated', label: 'Hung Up on Hold', num: true, dir: 'desc', tip: 'Calls terminated by the customer while waiting in the queue.' },
      { key: 'fail_pct', label: 'Fail Rate', num: true, dir: 'desc', tip: 'Share of handled calls either robot-blocked (congestion) or terminated by customer on hold.' },
      { key: 'asa_sec', label: 'Avg Wait (ASA)', num: true, dir: 'desc', tip: 'Average Speed of Answer (mm:ss) for calls answered by a Service Officer.' },
    ],
  },
  claims: {
    defaultSort: 'over_std',
    cols: [
      { key: 'programme', label: 'Payment / Workstream', num: false, dir: 'asc', tip: 'Social Security, Child Support, or Health claim/work category (Q1 2026–27).' },
      { key: 'received', label: 'Received (Q1)', num: true, dir: 'desc', tip: 'New claims or work items lodged during Jul–Sep 2026.' },
      { key: 'on_hand', label: 'On Hand', num: true, dir: 'desc', tip: 'Unfinished claims/items still awaiting determination at quarter end.' },
      { key: 'over_std', label: 'Over Standard', num: true, dir: 'desc', tip: 'On-hand claims exceeding Services Australia official timeliness standard.' },
      { key: 'pct_over_std', label: '% Over Std', num: true, dir: 'desc', tip: 'Percentage of on-hand claims currently past official timeliness standard.' },
      { key: 'over_200d', label: '>200 Days', num: true, dir: 'desc', tip: 'Claims waiting more than 200 days (Social Security sheet; — for Child Support/Health).' },
    ],
  },
  centres: {
    defaultSort: 'abandon_pct',
    cols: [
      { key: 'centre', label: 'Service Centre (318 Offices)', num: false, dir: 'asc', tip: 'Services Australia walk-in Service Centre (Q1 2026–27 face-to-face contacts).' },
      { key: 'daily_avg', label: 'Avg / Day', num: true, dir: 'desc', tip: 'Average daily face-to-face customer contacts during Q1 2026–27.' },
      { key: 'total_contacts', label: 'Total Visits', num: true, dir: 'desc', tip: 'Total walk-in visits handled in Jul–Sep 2026 (Social Security + Health).' },
      { key: 'ss_contacts', label: 'Centrelink Visits', num: true, dir: 'desc', tip: 'Face-to-face contacts for Social Security & Welfare.' },
      { key: 'abandoned', label: 'Walkouts', num: true, dir: 'desc', tip: 'Customers who left the Service Centre before being served (abandoned contacts).' },
      { key: 'abandon_pct', label: 'Walkout %', num: true, dir: 'desc', tip: 'Percentage of total face-to-face visitors who walked out unserved (AU avg: 2.35%).' },
    ],
  },
  lgas: {
    defaultSort: 'avg_days',
    cols: [
      { key: 'lga', label: 'Council (LGA) & State', num: false, dir: 'asc', tip: 'Local Government Area matched against ABS SEIFA 2021 disadvantage & DSS Age Pension share.' },
      { key: 'seifa_decile', label: 'SEIFA', num: true, dir: 'asc', tip: 'ABS SEIFA 2021 IRSD decile (D1 = most disadvantaged, D10 = most advantaged).' },
      { key: 'received', label: 'Claims (Q1)', num: true, dir: 'desc', tip: 'Social Security claims received from residents of this council in Q1 2026–27.' },
      { key: 'claims_per_1k', label: 'Per 1k Pop', num: true, dir: 'desc', tip: 'Quarterly claims received per 1,000 residents (correlates ρ = −0.71 with SEIFA).' },
      { key: 'pct_over_std', label: '% Over Std', num: true, dir: 'desc', tip: 'Share of on-hand claims in this LGA exceeding official timeliness standard.' },
      { key: 'avg_days', label: 'Avg Days', num: true, dir: 'desc', tip: 'Average days to process completed claims (higher in Age Pension–heavy councils, ρ = +0.46).' },
    ],
  },
  trend: {
    defaultSort: 'idx',
    cols: [
      { key: 'idx', label: 'Quarter & Period', num: false, dir: 'desc', tip: 'Services Australia quarterly operational reporting window (Q3 2023–24 to Q1 2026–27).' },
      { key: 'agency_congestion', label: 'Blocked Calls', num: true, dir: 'desc', tip: 'Robot congestion messages disconnecting callers (3.82M peak → 295k trough → 1.33M rebound).' },
      { key: 'ssw_asa_min', label: 'SSW Wait (min)', num: true, dir: 'desc', tip: 'Centrelink Social Security & Welfare Average Speed of Answer in minutes (blank where sub-line was folded into Agency).' },
      { key: 'ss_on_hand', label: 'SS On Hand', num: true, dir: 'desc', tip: 'Social Security claims on hand at quarter end.' },
      { key: 'ss_over_std', label: 'SS Over Std', num: true, dir: 'desc', tip: 'Social Security claims exceeding timeliness standard at quarter end.' },
      { key: 'csp_over_std', label: 'CSP Over Std', num: true, dir: 'desc', tip: 'Child Support work items exceeding timeliness standard at quarter end.' },
    ],
  },
};

function renderServicesAustralia() {
  if (!saData) return;
  const thead = document.getElementById('sa-thead');
  const tbody = document.getElementById('sa-tbody');
  if (!thead || !tbody) return;
  const cfg = SA_VIEW_CONFIG[saState.view] || SA_VIEW_CONFIG.telephony;
  const q = saState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = saState.sortKey === c.key;
    const arrow = active ? (saState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sa-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-sa-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.saSort;
      if (saState.sortKey === k) saState.sortDir = saState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        saState.sortKey = k;
        saState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderServicesAustralia();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  if (saState.view === 'telephony') {
    let rows = (saData.telephony_lines_q1_2627 || []).filter((r) => !q || r.line.toLowerCase().includes(q));
    rows = sortBy(rows, saState.sortKey, saState.sortDir);
    setText('sa-count', `Showing ${rows.length} telephony lines (Q1 2026–27)`);
    tbody.innerHTML = rows.map((r) => {
      const failCls = r.fail_pct >= 30 ? 'color:var(--bad);font-weight:700' : r.fail_pct >= 15 ? 'color:var(--warn);font-weight:700' : '';
      const asaCls = r.asa_sec >= 1800 ? 'color:var(--bad);font-weight:700' : r.asa_sec <= 180 && r.asa_sec > 0 ? 'color:var(--good);font-weight:700' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(r.line)}</span><span class="cell-sub">${fmtInt(r.answered_officer)} answered by officer · ${fmtInt(r.self_managed)} self-managed</span></td>
        <td class="num cell-mono">${fmtInt(r.handled)}</td>
        <td class="num cell-mono" style="${r.congestion >= 50000 ? 'color:var(--bad);font-weight:700' : ''}">${fmtInt(r.congestion)}</td>
        <td class="num cell-mono">${fmtInt(r.terminated)}</td>
        <td class="num cell-mono" style="${failCls}">${r.fail_pct.toFixed(1)}%</td>
        <td class="num cell-mono" style="${asaCls}">${esc(r.asa_str)}</td>
      </tr>`;
    }).join('');
    return;
  }

  if (saState.view === 'claims') {
    const ss = (saData.social_security_claims_q1_2627 || []).map((r) => ({ ...r, stream: 'Social Security' }));
    const csp = (saData.child_support_work_q1_2627 || []).map((r) => ({
      programme: `Child Support — ${r.category}`,
      received: r.received,
      on_hand: r.on_hand,
      over_std: r.over_std,
      pct_over_std: r.pct_over_std,
      over_200d: null,
      stream: 'Child Support',
    }));
    const hlth = (saData.health_claims_q1_2627 || []).map((r) => ({ ...r, over_200d: null, stream: 'Health / Aged Care' }));
    let rows = [...ss, ...csp, ...hlth].filter((r) => !q || r.programme.toLowerCase().includes(q) || r.stream.toLowerCase().includes(q));
    rows = sortBy(rows, saState.sortKey, saState.sortDir);
    setText('sa-count', `Showing ${rows.length} claim & workstream queues (Q1 2026–27)`);
    tbody.innerHTML = rows.map((r) => {
      const pctCls = (r.pct_over_std || 0) >= 40 ? 'color:var(--bad);font-weight:700' : (r.pct_over_std || 0) >= 25 ? 'color:var(--warn);font-weight:700' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(r.programme)}</span><span class="cell-sub">${esc(r.stream)}</span></td>
        <td class="num cell-mono">${fmtInt(r.received)}</td>
        <td class="num cell-mono">${fmtInt(r.on_hand)}</td>
        <td class="num cell-mono" style="${r.over_std >= 2000 ? 'color:var(--bad);font-weight:700' : ''}">${fmtInt(r.over_std)}</td>
        <td class="num cell-mono" style="${pctCls}">${r.pct_over_std != null ? `${r.pct_over_std.toFixed(1)}%` : '—'}</td>
        <td class="num cell-mono" style="${(r.over_200d || 0) >= 100 ? 'color:var(--bad);font-weight:700' : ''}">${r.over_200d != null ? fmtInt(r.over_200d) : '—'}</td>
      </tr>`;
    }).join('');
    return;
  }

  if (saState.view === 'centres') {
    let rows = (saData.f2f_centres_q1_2627 || []).filter((r) => !q || r.centre.toLowerCase().includes(q));
    rows = sortBy(rows, saState.sortKey, saState.sortDir);
    setText('sa-count', `Showing ${rows.length} Services Australia Service Centres (Q1 2026–27)`);
    tbody.innerHTML = rows.slice(0, 200).map((r) => {
      const wCls = r.abandon_pct >= 5 ? 'color:var(--bad);font-weight:700' : r.abandon_pct >= 3 ? 'color:var(--warn);font-weight:700' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(r.centre)}</span><span class="cell-sub">${fmtInt(r.health_contacts)} health/Medicare visits</span></td>
        <td class="num cell-mono">${fmtInt(r.daily_avg)}</td>
        <td class="num cell-mono">${fmtInt(r.total_contacts)}</td>
        <td class="num cell-mono">${fmtInt(r.ss_contacts)}</td>
        <td class="num cell-mono">${fmtInt(r.abandoned)}</td>
        <td class="num cell-mono" style="${wCls}">${r.abandon_pct.toFixed(2)}%</td>
      </tr>`;
    }).join('');
    return;
  }

  if (saState.view === 'lgas') {
    let rows = (saData.lgas_q1_2627 || []).filter((r) => !q || `${r.lga} ${r.state}`.toLowerCase().includes(q));
    rows = sortBy(rows, saState.sortKey, saState.sortDir);
    setText('sa-count', `Showing ${Math.min(rows.length, 200)} of ${rows.length} councils (ρ = −0.71 demand vs SEIFA · ρ = +0.46 days vs Age Pension %)`);
    tbody.innerHTML = rows.slice(0, 200).map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.lga)} (${esc(r.state)})</span><span class="cell-sub">${fmtInt(r.on_hand)} on hand · ${fmtInt(r.completed)} completed${r.age_pct != null ? ` · ${r.age_pct.toFixed(1)}% Age Pension` : ''}</span></td>
      <td class="num cell-mono">${r.seifa_decile != null ? `D${r.seifa_decile}` : '—'}</td>
      <td class="num cell-mono">${fmtInt(r.received)}</td>
      <td class="num cell-mono">${r.claims_per_1k != null ? r.claims_per_1k.toFixed(1) : '—'}</td>
      <td class="num cell-mono" style="${(r.pct_over_std || 0) >= 20 ? 'color:var(--bad);font-weight:700' : ''}">${r.pct_over_std != null ? `${r.pct_over_std.toFixed(1)}%` : '—'}</td>
      <td class="num cell-mono" style="${r.avg_days >= 21 ? 'color:var(--bad);font-weight:700' : ''}">${r.avg_days.toFixed(1)}d</td>
    </tr>`).join('');
    return;
  }

  let rows = (saData.quarterly_trend || []).map((r, i) => ({ ...r, idx: i })).filter((r) => !q || `${r.quarter} ${r.period}`.toLowerCase().includes(q));
  rows = sortBy(rows, saState.sortKey, saState.sortDir);
  setText('sa-count', `Showing ${rows.length} consecutive quarters (Jan 2024 – Sep 2026)`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.quarter)}</span><span class="cell-sub">${esc(r.period)}</span></td>
    <td class="num cell-mono" style="${r.agency_congestion >= 1000000 ? 'color:var(--bad);font-weight:700' : r.agency_congestion <= 350000 ? 'color:var(--good);font-weight:700' : ''}">${fmtInt(r.agency_congestion)}</td>
    <td class="num cell-mono">${r.ssw_asa_min > 0 ? `${r.ssw_asa_min.toFixed(1)}m` : '—'}</td>
    <td class="num cell-mono">${fmtInt(r.ss_on_hand)}</td>
    <td class="num cell-mono" style="${r.ss_over_std >= 40000 ? 'color:var(--bad);font-weight:700' : ''}">${fmtInt(r.ss_over_std)}</td>
    <td class="num cell-mono">${fmtInt(r.csp_over_std)}</td>
  </tr>`).join('');
}

async function bootServicesAustralia() {
  document.querySelectorAll('[data-sa-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      saState.view = btn.dataset.saView;
      saState.sortKey = SA_VIEW_CONFIG[saState.view].defaultSort;
      saState.sortDir = 'desc';
      document.querySelectorAll('[data-sa-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderServicesAustralia();
    });
  });
  document.getElementById('sa-search')?.addEventListener('input', (e) => {
    saState.search = e.target.value;
    renderServicesAustralia();
  });
  try {
    saData = await fetchJson('ausspend/services_australia_q1_2627.json');
    const s = saData.summary || {};
    setText('kpi-sa-fail', `${(s.agency_failed / 1e6).toFixed(2)}M`);
    setText('kpi-sa-fail-sub', `${s.agency_fail_pct}% of 12.7M calls (${s.ssw_fail_pct}% Centrelink)`);
    setText('kpi-sa-cong', `${s.congestion_surge_vs_q2_2526_x}×`);
    setText('kpi-sa-cong-sub', `${(s.agency_congestion / 1e6).toFixed(2)}M blocked vs 295k trough`);
    setText('kpi-sa-back', `${s.csp_over_std_pct}% CSP`);
    setText('kpi-sa-back-sub', `${fmtInt(s.csp_over_std)} Child Support · ${fmtInt(s.ss_over_std)} SS (${fmtInt(s.ss_over_200d)} >200d)`);
    setText('kpi-sa-f2f', fmtInt(s.f2f_abandoned));
    setText('kpi-sa-f2f-sub', `${s.f2f_abandon_pct}% of 2.52M visits · Alice Springs 6.6%`);
    renderServicesAustralia();
  } catch (err) {
    const tbody = document.getElementById('sa-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Services Australia feed: ${esc(err.message)}</td></tr>`;
  }
}

/* ── Tab 7: NSW Ministerial Diaries (2025-26) × AEC Political Donors ── */
let ndData = null;
const ndState = { view: 'donors', search: '', sortKey: 'meetings', sortDir: 'desc' };

const ND_VIEWS = {
  donors: {
    defaultSort: 'meetings',
    cols: [
      { key: 'org', label: 'Verified AEC Donor Organisation', num: false, dir: 'asc', tip: 'External organisation verified by Qwen2.5-7B-Instruct against AEC 6-year party receipt returns.' },
      { key: 'sector', label: 'Lobby Sector', num: false, dir: 'asc', tip: 'Industry / stakeholder sector classified via GPU Qwen2.5-7B-Instruct + BAAI/bge-small.' },
      { key: 'meetings', label: 'Meetings', num: true, dir: 'desc', tip: 'Total scheduled NSW cabinet ministerial meetings (Q1 2025 – Q3 2026).' },
      { key: 'ministers', label: 'Ministers', num: true, dir: 'desc', tip: 'Number of distinct NSW cabinet ministers met.' },
      { key: 'aec_total_aud', label: '6-Yr AEC Total', num: true, dir: 'desc', tip: 'Total declared political party receipts over 6 financial years (AEC Transparency Register).' },
      { key: 'aec_labor_aud', label: 'Labor / Coalition', num: true, dir: 'desc', tip: 'Breakdown of AEC receipts to Labor vs Coalition branches.' },
    ],
  },
  ministers: {
    defaultSort: 'generic_purpose_pct',
    cols: [
      { key: 'minister', label: 'NSW Cabinet Minister', num: false, dir: 'asc', tip: 'Minister and portfolio across Q1 2025 – Q3 2026 diary disclosures.' },
      { key: 'meetings', label: 'Meetings', num: true, dir: 'desc', tip: 'Total scheduled external meetings disclosed across 2025–2026.' },
      { key: 'donor_pct', label: 'Donor Share', num: true, dir: 'desc', tip: 'Percentage of meetings involving a verified AEC political donor.' },
      { key: 'generic_purpose_pct', label: 'Generic Dodge %', num: true, dir: 'desc', tip: 'Share of meetings listing generic boilerplate (e.g. "Discussion on portfolio related matters") instead of specific topics.' },
      { key: 'top_sector', label: 'Top Sector', num: false, dir: 'asc', tip: 'Most frequent stakeholder sector in this minister’s diary.' },
      { key: 'top_org', label: '#1 Most-Met Org', num: false, dir: 'asc', tip: 'Single external organisation with the most face-to-face meetings.' },
    ],
  },
  sectors: {
    defaultSort: 'meetings',
    cols: [
      { key: 'sector', label: 'Stakeholder / Lobby Sector', num: false, dir: 'asc', tip: 'One of 12 lobby sectors classified across 7,152 external organisations.' },
      { key: 'meetings', label: 'Meetings', num: true, dir: 'desc', tip: 'Total NSW cabinet meetings involving at least one organisation from this sector.' },
      { key: 'share_pct', label: 'Diary Share', num: true, dir: 'desc', tip: 'Share of all 6,616 cabinet meetings.' },
      { key: 'unique_orgs', label: 'Unique Orgs', num: true, dir: 'desc', tip: 'Distinct external organisations classified in this sector.' },
      { key: 'donor_share_pct', label: 'Donor Mtg %', num: true, dir: 'desc', tip: 'Share of sector meetings involving a verified AEC political donor.' },
      { key: 'donor_aud', label: 'Matched AEC $', num: true, dir: 'desc', tip: 'Combined 6-year AEC political receipts of matched organisations in this sector.' },
    ],
  },
  orgs: {
    defaultSort: 'meetings',
    cols: [
      { key: 'org', label: 'External Organisation (Top 250)', num: false, dir: 'asc', tip: 'Most-frequent external organisations across 164 NSW Ministerial Diary PDFs.' },
      { key: 'sector', label: 'Lobby Sector', num: false, dir: 'asc', tip: 'GPU-classified industry or stakeholder sector.' },
      { key: 'meetings', label: 'Meetings', num: true, dir: 'desc', tip: 'Total NSW cabinet meetings across Q1 2025 – Q3 2026.' },
      { key: 'ministers', label: 'Ministers', num: true, dir: 'desc', tip: 'Distinct NSW cabinet ministers met.' },
      { key: 'quarters', label: 'Quarters', num: true, dir: 'desc', tip: 'Number of quarters (out of 7) with disclosed cabinet meetings.' },
      { key: 'aec_total_aud', label: 'AEC Receipts', num: true, dir: 'desc', tip: 'Verified 6-year AEC political party receipts (— if not a matched donor).' },
    ],
  },
};

function renderNswDiaries() {
  if (!ndData) return;
  const thead = document.getElementById('nd-thead');
  const tbody = document.getElementById('nd-tbody');
  if (!thead || !tbody) return;
  const cfg = ND_VIEWS[ndState.view] || ND_VIEWS.donors;
  const q = ndState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = ndState.sortKey === c.key;
    const arrow = active ? (ndState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-nd-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-nd-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.ndSort;
      if (ndState.sortKey === k) ndState.sortDir = ndState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        ndState.sortKey = k;
        ndState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderNswDiaries();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  if (ndState.view === 'donors') {
    let rows = (ndData.verified_donors || []).filter((r) => !q || `${r.org} ${r.sector} ${r.aec_canonical || ''}`.toLowerCase().includes(q));
    rows = sortBy(rows, ndState.sortKey, ndState.sortDir);
    setText('nd-count', `Showing ${rows.length} matched diary orgs (${ndData.summary?.unique_verified_aec_donors || 199} unique AEC donors)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.org)}</span><span class="cell-sub">AEC match: ${esc(r.aec_canonical || '')} · ${esc((r.sample_purpose || '').slice(0, 72))}</span></td>
      <td>${esc(r.sector)}</td>
      <td class="num cell-mono" style="${r.meetings >= 20 ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}">${fmtInt(r.meetings)}</td>
      <td class="num cell-mono">${fmtInt(r.ministers)}</td>
      <td class="num cell-mono" style="${r.aec_total_aud >= 500000 ? 'color:var(--bad);font-weight:700' : ''}">${fmtAud(r.aec_total_aud)}</td>
      <td class="num cell-mono"><span style="color:var(--bad)">L ${fmtAud(r.aec_labor_aud)}</span> <span class="cell-sub">C ${fmtAud(r.aec_coalition_aud)}</span></td>
    </tr>`).join('');
    return;
  }

  if (ndState.view === 'ministers') {
    let rows = (ndData.ministers || []).filter((r) => !q || `${r.minister} ${r.top_sector} ${r.top_org}`.toLowerCase().includes(q));
    rows = sortBy(rows, ndState.sortKey, ndState.sortDir);
    setText('nd-count', `Showing ${rows.length} NSW cabinet ministers (2025–2026)`);
    tbody.innerHTML = rows.map((r) => {
      const gCls = r.generic_purpose_pct >= 70 ? 'color:var(--bad);font-weight:700' : r.generic_purpose_pct >= 25 ? 'color:var(--warn);font-weight:700' : 'color:var(--good);font-weight:700';
      const dCls = r.donor_pct >= 20 ? 'color:var(--bad);font-weight:700' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(r.minister)}</span></td>
        <td class="num cell-mono">${fmtInt(r.meetings)}</td>
        <td class="num cell-mono" style="${dCls}">${r.donor_pct.toFixed(1)}% <span class="cell-sub">${fmtInt(r.donor_meetings)} mtgs</span></td>
        <td class="num cell-mono" style="${gCls}">${r.generic_purpose_pct.toFixed(1)}%</td>
        <td>${esc(r.top_sector)}</td>
        <td>${esc(r.top_org)}</td>
      </tr>`;
    }).join('');
    return;
  }

  if (ndState.view === 'sectors') {
    let rows = (ndData.sectors || []).filter((r) => !q || r.sector.toLowerCase().includes(q));
    rows = sortBy(rows, ndState.sortKey, ndState.sortDir);
    setText('nd-count', `Showing ${rows.length} stakeholder & lobby sectors`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.sector)}</span><span class="cell-sub">${fmtInt(r.matched_donors)} verified AEC donors in sector</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.meetings)}</strong></td>
      <td class="num cell-mono">${r.share_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${fmtInt(r.unique_orgs)}</td>
      <td class="num cell-mono" style="${r.donor_share_pct >= 25 ? 'color:var(--bad);font-weight:700' : ''}">${r.donor_share_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${fmtAud(r.donor_aud)}</td>
    </tr>`).join('');
    return;
  }

  let rows = (ndData.top_orgs || []).filter((r) => !q || `${r.org} ${r.sector}`.toLowerCase().includes(q));
  rows = sortBy(rows, ndState.sortKey, ndState.sortDir);
  setText('nd-count', `Showing ${rows.length} most-active external organisations`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.org)}</span><span class="cell-sub">${esc((r.sample_purpose || '').slice(0, 80))}</span></td>
    <td>${esc(r.sector)}</td>
    <td class="num cell-mono"><strong>${fmtInt(r.meetings)}</strong></td>
    <td class="num cell-mono">${fmtInt(r.ministers)}</td>
    <td class="num cell-mono">${fmtInt(r.quarters)} / 7</td>
    <td class="num cell-mono" style="${r.aec_total_aud > 0 ? 'color:var(--bad);font-weight:700' : 'color:var(--ink-muted)'}">${r.aec_total_aud > 0 ? fmtAud(r.aec_total_aud) : '—'}</td>
  </tr>`).join('');
}

async function bootNswDiaries() {
  document.querySelectorAll('[data-nd-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ndState.view = btn.dataset.ndView;
      ndState.sortKey = ND_VIEWS[ndState.view].defaultSort;
      ndState.sortDir = 'desc';
      document.querySelectorAll('[data-nd-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderNswDiaries();
    });
  });
  document.getElementById('nd-search')?.addEventListener('input', (e) => {
    ndState.search = e.target.value;
    renderNswDiaries();
  });
  try {
    ndData = await fetchJson('ausspend/nsw_ministerial_diaries_2026.json');
    const s = ndData.summary || {};
    setText('kpi-nd-mtgs', fmtInt(s.total_meetings));
    setText('kpi-nd-mtgs-sub', `${s.total_pdfs} PDFs · ${s.ministers_tracked} ministers · ${fmtInt(s.unique_external_orgs)} orgs`);
    setText('kpi-nd-donors', `${fmtInt(s.unique_verified_aec_donors)} (${fmtAud(s.matched_aec_donor_aud)})`);
    setText('kpi-nd-donors-sub', `${fmtInt(s.donor_meetings)} cabinet meetings (${s.donor_meeting_pct}%)`);
    setText('kpi-nd-gen', `${s.generic_purpose_pct}%`);
    setText('kpi-nd-sec', 'Tech 40.8% / Unions 32.9%');
    setText('kpi-nd-sec-sub', 'Mining/Energy 23.6% · Transport 22.1%');
    renderNswDiaries();
  } catch (err) {
    const tbody = document.getElementById('nd-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load NSW Ministerial Diaries feed: ${esc(err.message)}</td></tr>`;
  }
}

// ── Tab 8: Australian Universities 2025 × ACNC 2024 Finances & Exec Pay ──
let uniData = null;
const uniState = {
  view: 'all',
  search: '',
  sortKey: 'total_students',
  sortDir: 'desc',
};

const UNI_VIEWS = {
  all: {
    defaultSort: 'total_students',
    cols: [
      { key: 'name', label: 'University & Group', dir: 'asc', tip: 'Australian university, state, and university grouping (Go8, ATN, IRU, RUN).' },
      { key: 'total_students', label: '2025 Students', num: true, dir: 'desc', tip: 'Total enrolled students in 2025 (Dept of Education Table 2.5).' },
      { key: 'intl_share_pct', label: 'Intl %', num: true, dir: 'desc', tip: 'Overseas students as % of all students (Table 2.5 minus Table 2.6; includes offshore campuses).' },
      { key: 'dom_attrition_2024', label: 'Dom Dropout', num: true, dir: 'desc', tip: '2024 first-year domestic commencing bachelor sector attrition rate (Table 15.1).' },
      { key: 'completion_6yr_pct', label: '6-Yr Compl.', num: true, dir: 'desc', tip: 'Share of commencing bachelor cohort completing within 6 years (2020–2025, Table 17.3).' },
      { key: 'revenue_m', label: '2024 Revenue', num: true, dir: 'desc', tip: 'Total annual revenue reported in ACNC 2024 AIS (A$M).' },
      { key: 'net_surplus_m', label: 'Surplus / Def.', num: true, dir: 'desc', tip: 'Net operating surplus or deficit in ACNC 2024 AIS (A$M).' },
    ],
  },
  intl: {
    defaultSort: 'intl_share_pct',
    cols: [
      { key: 'name', label: 'University', dir: 'asc', tip: 'Australian university and state.' },
      { key: 'intl_students', label: 'Intl Students', num: true, dir: 'desc', tip: 'Overseas student headcount in 2025 (All minus Domestic).' },
      { key: 'intl_share_pct', label: 'Total Intl %', num: true, dir: 'desc', tip: 'Overseas share of all enrolled students (2025).' },
      { key: 'pg_cw_intl_share_pct', label: 'PG Coursework Intl %', num: true, dir: 'desc', tip: 'Overseas share of postgraduate coursework degrees (Masters/GradDip).' },
      { key: 'external_pct', label: 'Online / Ext %', num: true, dir: 'desc', tip: 'Share of students enrolled externally/online (Table 2.7).' },
      { key: 'dom_attrition_2024', label: 'Dom Dropout', num: true, dir: 'desc', tip: '2024 domestic commencing bachelor attrition rate (%).' },
      { key: 'completion_6yr_pct', label: '6-Yr Compl.', num: true, dir: 'desc', tip: '6-year domestic bachelor completion rate (2020–2025 cohort).' },
    ],
  },
  fin: {
    defaultSort: 'revenue_m',
    cols: [
      { key: 'name', label: 'University (ACNC 2024)', dir: 'asc', tip: 'Matched ACNC 2024 Annual Information Statement charity entity (42 of 43 unis).' },
      { key: 'revenue_m', label: 'Revenue (A$M)', num: true, dir: 'desc', tip: 'Total annual revenue in ACNC 2024 AIS (A$M).' },
      { key: 'gov_rev_pct', label: 'Gov Share %', num: true, dir: 'desc', tip: 'Share of total revenue coming from Australian government grants.' },
      { key: 'net_surplus_m', label: 'Surplus / Def.', num: true, dir: 'desc', tip: 'Net surplus (+) or deficit (−) in ACNC 2024 AIS (A$M).' },
      { key: 'net_assets_m', label: 'Net Assets', num: true, dir: 'desc', tip: 'Total net assets / equity reported in ACNC 2024 AIS (A$M).' },
      { key: 'kmp_pay_m', label: 'Exec (KMP) Pay', num: true, dir: 'desc', tip: 'Total paid to Key Management Personnel (executives & reportable officers) in 2024.' },
      { key: 'kmp_avg_k', label: 'Avg / KMP', num: true, dir: 'desc', tip: 'Average pay per reported KMP (note: some unis include council members in KMP count).' },
    ],
  },
  groups: {
    defaultSort: 'revenue_b',
    cols: [
      { key: 'group', label: 'University Group', dir: 'asc', tip: 'Peak Australian university grouping (Go8, ATN, IRU, Regional RUN, Other Public, Private).' },
      { key: 'total_students', label: '2025 Students', num: true, dir: 'desc', tip: 'Total enrolled students across all universities in group (2025).' },
      { key: 'intl_share_pct', label: 'Intl %', num: true, dir: 'desc', tip: 'Overseas share of group enrolments.' },
      { key: 'pg_cw_intl_share_pct', label: 'PG CW Intl %', num: true, dir: 'desc', tip: 'Overseas share of postgraduate coursework enrolments.' },
      { key: 'revenue_b', label: '2024 Revenue', num: true, dir: 'desc', tip: 'Combined ACNC 2024 annual revenue (A$B).' },
      { key: 'avg_dom_attrition_2024', label: 'Avg Dom Dropout', num: true, dir: 'desc', tip: 'Mean 2024 domestic commencing bachelor attrition rate across group.' },
      { key: 'avg_completion_6yr_pct', label: 'Avg 6-Yr Compl.', num: true, dir: 'desc', tip: 'Mean 6-year bachelor completion rate (2020–2025 cohort).' },
    ],
  },
};

function fmtUniM(v, signed = false) {
  if (v == null || Number.isNaN(v)) return '—';
  const sign = signed ? (v > 0 ? '+' : v < 0 ? '−' : '') : (v < 0 ? '−' : '');
  const av = Math.abs(v);
  return av >= 1000 ? `${sign}A$${(av / 1000).toFixed(2)}B` : `${sign}A$${av.toFixed(1)}M`;
}

function renderUniversities() {
  if (!uniData) return;
  const thead = document.getElementById('uni-thead');
  const tbody = document.getElementById('uni-tbody');
  if (!thead || !tbody) return;
  const cfg = UNI_VIEWS[uniState.view];
  const q = uniState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = uniState.sortKey === c.key;
    const arrow = active ? (uniState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-uni-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-uni-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.uniSort;
      if (uniState.sortKey === k) uniState.sortDir = uniState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        uniState.sortKey = k;
        uniState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderUniversities();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  if (uniState.view === 'groups') {
    let rows = (uniData.by_group || []).filter((r) => !q || r.group.toLowerCase().includes(q));
    rows = sortBy(rows, uniState.sortKey, uniState.sortDir);
    setText('uni-count', `Showing ${rows.length} Australian university groupings (43 institutions)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.group)}</span><span class="cell-sub">${r.n_unis} universities · Gov funding ${r.gov_rev_pct != null ? r.gov_rev_pct + '%' : '—'} · Avg KMP A$${r.kmp_avg_k != null ? Math.round(r.kmp_avg_k) + 'k' : '—'}</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.total_students)}</strong></td>
      <td class="num cell-mono" style="${r.intl_share_pct >= 40 ? 'color:var(--bad);font-weight:700' : ''}">${r.intl_share_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${r.pg_cw_intl_share_pct.toFixed(1)}%</td>
      <td class="num cell-mono"><strong>A$${r.revenue_b.toFixed(2)}B</strong></td>
      <td class="num cell-mono" style="${r.avg_dom_attrition_2024 >= 15 ? 'color:var(--bad);font-weight:700' : r.avg_dom_attrition_2024 <= 6 ? 'color:var(--good);font-weight:700' : ''}">${r.avg_dom_attrition_2024 != null ? r.avg_dom_attrition_2024.toFixed(1) + '%' : '—'}</td>
      <td class="num cell-mono" style="${r.avg_completion_6yr_pct < 55 ? 'color:var(--bad);font-weight:700' : r.avg_completion_6yr_pct >= 72 ? 'color:var(--good);font-weight:700' : ''}">${r.avg_completion_6yr_pct != null ? r.avg_completion_6yr_pct.toFixed(1) + '%' : '—'}</td>
    </tr>`).join('');
    return;
  }

  let rows = (uniData.universities || []).filter((r) =>
    !q || `${r.name} ${r.state} ${r.group} ${r.abn || ''}`.toLowerCase().includes(q)
  );
  rows = sortBy(rows, uniState.sortKey, uniState.sortDir);
  setText('uni-count', `Showing ${rows.length} of ${uniData.universities?.length || 43} Australian universities`);

  if (uniState.view === 'intl') {
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.state)} · ${esc(r.group)} · ${fmtInt(r.total_students)} total</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.intl_students)}</strong></td>
      <td class="num cell-mono" style="${r.intl_share_pct >= 45 ? 'color:var(--bad);font-weight:700' : ''}">${r.intl_share_pct.toFixed(1)}%</td>
      <td class="num cell-mono" style="${(r.pg_cw_intl_share_pct || 0) >= 65 ? 'color:var(--bad);font-weight:700' : ''}">${r.pg_cw_intl_share_pct != null ? r.pg_cw_intl_share_pct.toFixed(1) + '%' : '—'}</td>
      <td class="num cell-mono">${r.external_pct != null ? r.external_pct.toFixed(1) + '%' : '—'}</td>
      <td class="num cell-mono" style="${(r.dom_attrition_2024 || 0) >= 16 ? 'color:var(--bad);font-weight:700' : (r.dom_attrition_2024 || 99) <= 5 ? 'color:var(--good);font-weight:700' : ''}">${r.dom_attrition_2024 != null ? r.dom_attrition_2024.toFixed(1) + '%' : '—'}</td>
      <td class="num cell-mono" style="${(r.completion_6yr_pct || 99) < 52 ? 'color:var(--bad);font-weight:700' : (r.completion_6yr_pct || 0) >= 75 ? 'color:var(--good);font-weight:700' : ''}">${r.completion_6yr_pct != null ? r.completion_6yr_pct.toFixed(1) + '%' : '—'}</td>
    </tr>`).join('');
    return;
  }

  if (uniState.view === 'fin') {
    tbody.innerHTML = rows.map((r) => {
      const sCls = r.net_surplus_m == null ? '' : r.net_surplus_m < 0 ? 'color:var(--bad);font-weight:700' : r.net_surplus_m >= 100 ? 'color:var(--good);font-weight:700' : '';
      return `<tr>
        <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.state)} · ${esc(r.group)}${r.abn ? ` · ABN ${esc(r.abn)}` : ' · Private (non-ACNC)'}${r.staff_casual ? ` · ${fmtInt(r.staff_casual)} casual staff` : ''}</span></td>
        <td class="num cell-mono"><strong>${fmtUniM(r.revenue_m)}</strong></td>
        <td class="num cell-mono">${r.gov_rev_pct != null ? r.gov_rev_pct.toFixed(1) + '%' : '—'}</td>
        <td class="num cell-mono" style="${sCls}">${fmtUniM(r.net_surplus_m, true)}</td>
        <td class="num cell-mono">${fmtUniM(r.net_assets_m)}</td>
        <td class="num cell-mono">${r.kmp_pay_m != null ? `A$${r.kmp_pay_m.toFixed(2)}M` : '—'}${r.kmp_count ? ` <span class="cell-sub">(${r.kmp_count})</span>` : ''}</td>
        <td class="num cell-mono" style="${(r.kmp_avg_k || 0) >= 450 ? 'color:var(--bad);font-weight:700' : ''}">${r.kmp_avg_k != null ? `A$${Math.round(r.kmp_avg_k)}k` : '—'}</td>
      </tr>`;
    }).join('');
    return;
  }

  tbody.innerHTML = rows.map((r) => {
    const sCls = r.net_surplus_m == null ? '' : r.net_surplus_m < 0 ? 'color:var(--bad);font-weight:700' : r.net_surplus_m >= 100 ? 'color:var(--good);font-weight:700' : '';
    return `<tr>
      <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.state)} · ${esc(r.group)} · ${fmtInt(r.intl_students)} intl (${r.pg_cw_intl_share_pct != null ? r.pg_cw_intl_share_pct.toFixed(0) + '% PG CW' : '—'})</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.total_students)}</strong></td>
      <td class="num cell-mono" style="${r.intl_share_pct >= 45 ? 'color:var(--bad);font-weight:700' : ''}">${r.intl_share_pct.toFixed(1)}%</td>
      <td class="num cell-mono" style="${(r.dom_attrition_2024 || 0) >= 16 ? 'color:var(--bad);font-weight:700' : (r.dom_attrition_2024 || 99) <= 5 ? 'color:var(--good);font-weight:700' : ''}">${r.dom_attrition_2024 != null ? r.dom_attrition_2024.toFixed(1) + '%' : '—'}</td>
      <td class="num cell-mono" style="${(r.completion_6yr_pct || 99) < 52 ? 'color:var(--bad);font-weight:700' : (r.completion_6yr_pct || 0) >= 75 ? 'color:var(--good);font-weight:700' : ''}">${r.completion_6yr_pct != null ? r.completion_6yr_pct.toFixed(1) + '%' : '—'}</td>
      <td class="num cell-mono">${fmtUniM(r.revenue_m)}</td>
      <td class="num cell-mono" style="${sCls}">${fmtUniM(r.net_surplus_m, true)}</td>
    </tr>`;
  }).join('');
}

async function bootUniversities() {
  document.querySelectorAll('[data-uni-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      uniState.view = btn.dataset.uniView;
      uniState.sortKey = UNI_VIEWS[uniState.view].defaultSort;
      uniState.sortDir = 'desc';
      document.querySelectorAll('[data-uni-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderUniversities();
    });
  });
  document.getElementById('uni-search')?.addEventListener('input', (e) => {
    uniState.search = e.target.value;
    renderUniversities();
  });
  try {
    uniData = await fetchJson('ausspend/universities_2025.json');
    const s = uniData.summary || {};
    setText('kpi-uni-tot', fmtInt(s.uni_total_students));
    setText('kpi-uni-tot-sub', `${fmtInt(s.uni_domestic_students)} domestic · ${fmtInt(s.uni_intl_students)} overseas (${s.n_universities} unis)`);
    setText('kpi-uni-intl', `${s.uni_intl_share_pct}% (PG ${s.uni_pg_cw_intl_share_pct}%)`);
    setText('kpi-uni-rev', `A$${s.total_revenue_b}B (${s.n_in_deficit} deficits)`);
    setText('kpi-uni-rev-sub', `A$${s.total_gov_rev_b}B gov · +A$${(s.total_net_surplus_m / 1000).toFixed(2)}B net (USyd +A$545M)`);
    setText('kpi-uni-kmp', `A$${s.total_kmp_pay_m}M (${fmtInt(s.total_kmp_count)} KMP)`);
    renderUniversities();
  } catch (err) {
    const tbody = document.getElementById('uni-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Australian Universities 2025 feed: ${esc(err.message)}</td></tr>`;
  }
}

// ── Tab 9: Queensland Ministerial Diaries (617 PDFs, 2025–2026) × NSW Head-to-Head × AEC Donors ──
let qdData = null;
const qdState = { view: 'ministers', search: '', sortKey: 'generic_purpose_pct', sortDir: 'desc' };

const QD_VIEWS = {
  ministers: {
    defaultSort: 'generic_purpose_pct',
    cols: [
      { key: 'minister', label: 'QLD Minister & Portfolio', dir: 'asc', tip: 'Crisafulli LNP Cabinet or Assistant Minister tracked across Jan 2025 – Oct 2026 monthly diary PDFs.' },
      { key: 'meetings', label: 'Ext. Meetings', num: true, dir: 'desc', tip: 'External stakeholder meetings (excluding pure Parliament Sitting, Cabinet, and internal staff rows).' },
      { key: 'generic_purpose_pct', label: 'Generic Dodge %', num: true, dir: 'desc', tip: 'Share of external meetings hiding behind non-answer purposes like "Portfolio Matters" or "Meeting" (NSW avg = 16.9%).' },
      { key: 'donor_meetings', label: 'AEC Donor Mtgs', num: true, dir: 'desc', tip: 'External meetings attended by at least one Qwen2.5-14B verified AEC political donor.' },
      { key: 'donor_pct', label: 'Donor Share', num: true, dir: 'desc', tip: 'Share of external meetings involving a verified federal AEC donor (excludes state ECQ-only donors).' },
      { key: 'top_sector', label: 'Top Lobby Sector', dir: 'asc', tip: 'Most frequent external stakeholder sector in this minister’s diary.' },
    ],
  },
  showdown: {
    defaultSort: 'diff_pp',
    cols: [
      { key: 'sector', label: 'Stakeholder Sector (12-Sector Taxonomy)', dir: 'asc', tip: 'Identical 12-sector classification applied to both QLD (617 PDFs) and NSW (164 PDFs) diaries.' },
      { key: 'qld_share_pct', label: 'QLD LNP Share', num: true, dir: 'desc', tip: 'Share of QLD external stakeholder meetings touching this sector (%).' },
      { key: 'nsw_share_pct', label: 'NSW Labor Share', num: true, dir: 'desc', tip: 'Share of NSW external stakeholder meetings touching this sector (%).' },
      { key: 'diff_pp', label: 'QLD − NSW Gap', num: true, dir: 'desc', tip: 'Percentage-point difference in Cabinet airtime between QLD LNP and NSW Labor.' },
      { key: 'qld_meetings', label: 'QLD Mtgs', num: true, dir: 'desc', tip: 'Total QLD external meetings touching this sector.' },
      { key: 'nsw_meetings', label: 'NSW Mtgs', num: true, dir: 'desc', tip: 'Total NSW external meetings touching this sector.' },
    ],
  },
  donors: {
    defaultSort: 'meetings',
    cols: [
      { key: 'org', label: 'Verified AEC Donor & Matched Entity', dir: 'asc', tip: 'Organisation from QLD Ministerial Diaries verified by Qwen2.5-14B against AEC federal party receipts (>=A$5k).' },
      { key: 'sector', label: 'Sector', dir: 'asc', tip: 'Assigned lobby/stakeholder sector.' },
      { key: 'meetings', label: 'QLD Mtgs', num: true, dir: 'desc', tip: 'External meetings with QLD ministers (Jan 2025 – Oct 2026).' },
      { key: 'ministers', label: 'Ministers', num: true, dir: 'desc', tip: 'Distinct QLD Cabinet & Assistant Ministers met.' },
      { key: 'aec_total_aud', label: 'AEC 6-Yr Receipts', num: true, dir: 'desc', tip: 'Total federal AEC political party receipts across 6 FYs (excludes local council admin receipts).' },
      { key: 'aec_coalition_aud', label: 'To Coalition', num: true, dir: 'desc', tip: 'Share of AEC 6-year receipts directed to Liberal / LNP / Nationals parties.' },
    ],
  },
  orgs: {
    defaultSort: 'meetings',
    cols: [
      { key: 'org', label: 'Organisation & Sample Purpose', dir: 'asc', tip: 'Most active external organisations across all 617 QLD Ministerial Diary PDFs.' },
      { key: 'sector', label: 'Sector', dir: 'asc', tip: 'Assigned lobby/stakeholder sector.' },
      { key: 'meetings', label: 'QLD Mtgs', num: true, dir: 'desc', tip: 'External stakeholder meetings logged (Jan 2025 – Oct 2026).' },
      { key: 'ministers', label: 'Ministers', num: true, dir: 'desc', tip: 'Distinct QLD ministers met.' },
      { key: 'quarters', label: 'Quarters', num: true, dir: 'desc', tip: 'Active quarters across 2025–2026 (max 8).' },
      { key: 'aec_total_aud', label: 'AEC Receipts', num: true, dir: 'desc', tip: 'Verified federal AEC 6-year party receipts (if matched).' },
    ],
  },
};

function renderQldDiaries() {
  if (!qdData) return;
  const thead = document.getElementById('qd-thead');
  const tbody = document.getElementById('qd-tbody');
  if (!thead || !tbody) return;
  const cfg = QD_VIEWS[qdState.view];
  const q = qdState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = qdState.sortKey === c.key;
    const arrow = active ? (qdState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-qd-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-qd-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.qdSort;
      if (qdState.sortKey === k) qdState.sortDir = qdState.sortDir === 'asc' ? 'desc' : 'asc';
      else { qdState.sortKey = k; qdState.sortDir = th.dataset.defaultDir || 'desc'; }
      renderQldDiaries();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  if (qdState.view === 'ministers') {
    let rows = (qdData.ministers || []).filter((r) => !q || `${r.minister} ${r.portfolio} ${r.top_sector} ${r.top_org}`.toLowerCase().includes(q));
    rows = sortBy(rows, qdState.sortKey, qdState.sortDir);
    setText('qd-count', `Showing ${rows.length} Queensland Ministers & Assistant Ministers (Jan 2025 – Oct 2026)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.minister)}</span><span class="cell-sub">${esc((r.portfolio || '').slice(0, 78))} · Top: ${esc(r.top_org)}</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.meetings)}</strong><span class="cell-sub">${fmtInt(r.total_logged)} total rows</span></td>
      <td class="num cell-mono" style="${r.generic_purpose_pct >= 65 ? 'color:var(--bad);font-weight:700' : r.generic_purpose_pct <= 15 ? 'color:var(--good);font-weight:700' : ''}"><strong>${r.generic_purpose_pct.toFixed(1)}%</strong></td>
      <td class="num cell-mono">${fmtInt(r.donor_meetings)}</td>
      <td class="num cell-mono">${r.donor_pct.toFixed(1)}%</td>
      <td>${esc(r.top_sector)}</td>
    </tr>`).join('');
    return;
  }

  if (qdState.view === 'showdown') {
    let rows = (qdData.vs_nsw_sectors || []).filter((r) => !q || r.sector.toLowerCase().includes(q));
    rows = sortBy(rows, qdState.sortKey, qdState.sortDir);
    setText('qd-count', `Comparing QLD LNP (16,014 ext. mtgs) vs NSW Labor (6,616 mtgs) across 12 lobby sectors`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.sector)}</span></td>
      <td class="num cell-mono"><strong>${r.qld_share_pct.toFixed(1)}%</strong></td>
      <td class="num cell-mono">${r.nsw_share_pct.toFixed(1)}%</td>
      <td class="num cell-mono" style="${r.diff_pp >= 2.5 ? 'color:var(--accent);font-weight:700' : r.diff_pp <= -2.5 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.diff_pp >= 0 ? '+' : ''}${r.diff_pp.toFixed(1)} pp</strong></td>
      <td class="num cell-mono">${fmtInt(r.qld_meetings)}</td>
      <td class="num cell-mono">${fmtInt(r.nsw_meetings)}</td>
    </tr>`).join('');
    return;
  }

  if (qdState.view === 'donors') {
    let rows = (qdData.verified_donors || []).filter((r) => !q || `${r.org} ${r.aec_canonical} ${r.sector}`.toLowerCase().includes(q));
    rows = sortBy(rows, qdState.sortKey, qdState.sortDir);
    setText('qd-count', `Showing ${rows.length} Qwen2.5-14B verified AEC political donors in QLD diaries`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.org)}</span><span class="cell-sub">AEC: ${esc(r.aec_canonical || '')}</span></td>
      <td>${esc(r.sector)}</td>
      <td class="num cell-mono"><strong>${fmtInt(r.meetings)}</strong></td>
      <td class="num cell-mono">${fmtInt(r.ministers)}</td>
      <td class="num cell-mono" style="color:var(--bad);font-weight:700">${fmtAud(r.aec_total_aud)}</td>
      <td class="num cell-mono">${fmtAud(r.aec_coalition_aud)}</td>
    </tr>`).join('');
    return;
  }

  let rows = (qdData.top_orgs || []).filter((r) => !q || `${r.org} ${r.sector}`.toLowerCase().includes(q));
  rows = sortBy(rows, qdState.sortKey, qdState.sortDir);
  setText('qd-count', `Showing ${rows.length} most-active external organisations in QLD diaries`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.org)}</span><span class="cell-sub">${esc((r.sample_purpose || '').slice(0, 82))}</span></td>
    <td>${esc(r.sector)}</td>
    <td class="num cell-mono"><strong>${fmtInt(r.meetings)}</strong></td>
    <td class="num cell-mono">${fmtInt(r.ministers)}</td>
    <td class="num cell-mono">${fmtInt(r.quarters)} / 8</td>
    <td class="num cell-mono" style="${r.aec_total_aud > 0 ? 'color:var(--bad);font-weight:700' : 'color:var(--ink-muted)'}">${r.aec_total_aud > 0 ? fmtAud(r.aec_total_aud) : '—'}</td>
  </tr>`).join('');
}

async function bootQldDiaries() {
  document.querySelectorAll('[data-qd-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      qdState.view = btn.dataset.qdView;
      qdState.sortKey = QD_VIEWS[qdState.view].defaultSort;
      qdState.sortDir = 'desc';
      document.querySelectorAll('[data-qd-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderQldDiaries();
    });
  });
  document.getElementById('qd-search')?.addEventListener('input', (e) => {
    qdState.search = e.target.value;
    renderQldDiaries();
  });
  try {
    qdData = await fetchJson('ausspend/qld_ministerial_diaries_2026.json');
    const s = qdData.summary || {};
    setText('kpi-qd-dodge', `${s.generic_purpose_pct}%`);
    setText('kpi-qd-dodge-sub', `3.0× worse than NSW (${s.nsw_comparison?.nsw_generic_purpose_pct || 16.9}%) · Nicholls 89.4%`);
    setText('kpi-qd-mtgs', fmtInt(s.external_meetings));
    setText('kpi-qd-mtgs-sub', `From ${fmtInt(s.total_logged_rows)} rows · ${s.total_pdfs} PDFs · ${s.ministers_tracked} ministers`);
    setText('kpi-qd-donors', `${fmtInt(s.unique_verified_aec_donors)} (${fmtAud(s.matched_aec_donor_aud)})`);
    setText('kpi-qd-donors-sub', `${fmtInt(s.donor_meetings)} meetings (${s.donor_meeting_pct}% · excl. ECQ-only donors)`);
    setText('kpi-qd-gap', '+9.2pp Councils · +3.6pp Gambling');
    setText('kpi-qd-gap-sub', 'QLD LNP vs NSW Labor sector airtime gap');
    renderQldDiaries();
  } catch (err) {
    const tbody = document.getElementById('qd-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Queensland Ministerial Diaries feed: ${esc(err.message)}</td></tr>`;
  }
}

// ── Tab 10: Commonwealth GrantConnect Awards (147,750 Grants · A$59.34B) × AEC 2025 Margins ──
let gcData = null;
const gcState = { view: 'electorates', band: 'ALL', search: '', sortKey: 'grants_local_disc_m', sortDir: 'desc' };

const GC_VIEWS = {
  electorates: {
    defaultSort: 'grants_local_disc_m',
    cols: [
      { key: 'electorate', label: 'Electorate & Sitting MP (AEC 2025)', dir: 'asc', tip: 'Official AEC 2025 Federal Electorate, state, sitting MP, and largest single recipient.' },
      { key: 'party_group', label: 'Party', dir: 'asc', tip: 'Sitting MP party (AEC 2025 Final Results).' },
      { key: 'margin_pct', label: '2CP Margin', num: true, dir: 'asc', tip: 'AEC 2025 Two-Candidate-Preferred margin above 50% (<4% = Marginal).' },
      { key: 'grants_local_m', label: 'Local Grants', num: true, dir: 'desc', tip: '2025–26 localised single-postcode grants (<=A$50M per grant, A$M).' },
      { key: 'grants_local_disc_m', label: 'Discretionary', num: true, dir: 'desc', tip: 'Closed Non-Competitive & Ad-Hoc local grants (<=A$50M per grant, A$M).' },
      { key: 'grants_n', label: 'Awards', num: true, dir: 'desc', tip: 'Total localised GrantConnect awards mapped to this electorate.' },
    ],
  },
  agencies: {
    defaultSort: 'total_b',
    cols: [
      { key: 'agency', label: 'Commonwealth Agency', dir: 'asc', tip: 'Federal department or agency publishing grant awards on GrantConnect.' },
      { key: 'grants_n', label: 'Grants', num: true, dir: 'desc', tip: 'Total grant awards published Jan 2025 – Dec 2026.' },
      { key: 'total_b', label: 'Total Value', num: true, dir: 'desc', tip: 'Total published grant value (A$B).' },
      { key: 'disc_b', label: 'Non-Comp / Ad-Hoc', num: true, dir: 'desc', tip: 'Closed Non-Competitive & Ad-Hoc value (A$B).' },
      { key: 'disc_pct', label: 'Non-Comp %', num: true, dir: 'desc', tip: 'Share of agency grant dollars bypassing open competition (%).' },
    ],
  },
  bands: {
    defaultSort: 'median_disc_m',
    cols: [
      { key: 'band', label: 'AEC 2025 Margin Band', dir: 'asc', tip: 'Seat competitiveness band based on AEC 2025 2CP margin.' },
      { key: 'seats', label: 'Seats', num: true, dir: 'desc', tip: 'Number of federal electorates in band.' },
      { key: 'median_local_m', label: 'Median Local', num: true, dir: 'desc', tip: 'Median localised grants per seat (<=A$50M/grant, removes CBD skew).' },
      { key: 'mean_local_m', label: 'Mean Local', num: true, dir: 'desc', tip: 'Mean localised grants per seat (pulled up by capital-city CBD headquarters).' },
      { key: 'median_disc_m', label: 'Median Disc.', num: true, dir: 'desc', tip: 'Median non-competitive/ad-hoc grants per seat (A$M).' },
      { key: 'mean_disc_m', label: 'Mean Disc.', num: true, dir: 'desc', tip: 'Mean non-competitive/ad-hoc grants per seat (A$M).' },
    ],
  },
  top_grants: {
    defaultSort: 'value_m',
    cols: [
      { key: 'recipient', label: 'Recipient & Grant Program', dir: 'asc', tip: 'Largest localised Closed Non-Competitive / Ad-Hoc Commonwealth grants (Jan 2025 – Dec 2026).' },
      { key: 'agency', label: 'Agency', dir: 'asc', tip: 'Awarding Commonwealth department.' },
      { key: 'electorate', label: 'Electorate', dir: 'asc', tip: 'Mapped federal electorate & 2025 sitting party/margin.' },
      { key: 'pub_date', label: 'Published', dir: 'desc', tip: 'GrantConnect publish date.' },
      { key: 'value_m', label: 'Value (A$M)', num: true, dir: 'desc', tip: 'Award value (A$ millions).' },
    ],
  },
};

function renderGrantsPork() {
  if (!gcData) return;
  const thead = document.getElementById('gc-thead');
  const tbody = document.getElementById('gc-tbody');
  if (!thead || !tbody) return;
  const cfg = GC_VIEWS[gcState.view];
  const q = gcState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = gcState.sortKey === c.key;
    const arrow = active ? (gcState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-gc-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-gc-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.gcSort;
      if (gcState.sortKey === k) gcState.sortDir = gcState.sortDir === 'asc' ? 'desc' : 'asc';
      else { gcState.sortKey = k; gcState.sortDir = th.dataset.defaultDir || 'desc'; }
      renderGrantsPork();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  if (gcState.view === 'agencies') {
    let rows = (gcData.agencies || []).filter((r) => !q || r.agency.toLowerCase().includes(q));
    rows = sortBy(rows, gcState.sortKey, gcState.sortDir);
    setText('gc-count', `Showing ${rows.length} top Commonwealth grant-making agencies (Jan 2025 – Dec 2026)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.agency)}</span></td>
      <td class="num cell-mono">${fmtInt(r.grants_n)}</td>
      <td class="num cell-mono"><strong>A$${r.total_b.toFixed(2)}B</strong></td>
      <td class="num cell-mono" style="${r.disc_b >= 1 ? 'color:var(--bad);font-weight:700' : ''}">A$${r.disc_b.toFixed(2)}B</td>
      <td class="num cell-mono" style="${r.disc_pct >= 40 ? 'color:var(--bad);font-weight:700' : r.disc_pct <= 5 ? 'color:var(--good);font-weight:700' : ''}"><strong>${r.disc_pct.toFixed(1)}%</strong></td>
    </tr>`).join('');
    return;
  }

  if (gcState.view === 'bands') {
    let rows = sortBy([...(gcData.by_margin_band || [])], gcState.sortKey, gcState.sortDir);
    setText('gc-count', `Comparing Marginal (<4%), Fairly Safe (4–10%), and Safe (≥10%) seats (local grants ≤A$50M)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.band)}</span></td>
      <td class="num cell-mono"><strong>${r.seats}</strong></td>
      <td class="num cell-mono"><strong>A$${r.median_local_m.toFixed(1)}M</strong></td>
      <td class="num cell-mono">A$${r.mean_local_m.toFixed(1)}M</td>
      <td class="num cell-mono" style="color:var(--accent);font-weight:700">A$${r.median_disc_m.toFixed(1)}M</td>
      <td class="num cell-mono">A$${r.mean_disc_m.toFixed(1)}M</td>
    </tr>`).join('');
    return;
  }

  if (gcState.view === 'top_grants') {
    let rows = (gcData.top_discretionary_grants || []).filter((r) => !q || `${r.recipient} ${r.agency} ${r.program} ${r.electorate} ${r.state}`.toLowerCase().includes(q));
    rows = sortBy(rows, gcState.sortKey, gcState.sortDir);
    setText('gc-count', `Showing ${rows.length} largest localised Closed Non-Competitive / Ad-Hoc Commonwealth grants`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.recipient)}</span><span class="cell-sub">${esc(r.program)} · ${esc(r.selection)}${r.is_adhoc ? ' · Ad-Hoc' : ''}</span></td>
      <td>${esc(r.agency)}</td>
      <td><span class="cell-primary">${esc(r.electorate)} (${esc(r.state)})</span><span class="cell-sub">${esc(r.party_group)} · ${r.margin_pct != null ? r.margin_pct.toFixed(1) + '% margin' : ''}</span></td>
      <td class="cell-mono">${esc(r.pub_date)}</td>
      <td class="num cell-mono" style="color:var(--bad);font-weight:700">A$${r.value_m.toFixed(2)}M</td>
    </tr>`).join('');
    return;
  }

  let rows = (gcData.electorates || []).filter((r) => {
    if (gcState.band !== 'ALL' && r.margin_band !== gcState.band) return false;
    if (q && !`${r.electorate} ${r.state} ${r.mp} ${r.party_group} ${r.top_grant_recipient}`.toLowerCase().includes(q)) return false;
    return true;
  });
  rows = sortBy(rows, gcState.sortKey, gcState.sortDir);
  setText('gc-count', `Showing ${rows.length} of ${(gcData.electorates || []).length} Federal Electorates (click electorate link for full Report Card)`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary"><a href="/electorates/?seat=${esc(r.slug)}">${esc(r.electorate)} (${esc(r.state)})</a></span><span class="cell-sub">${esc(r.mp)} · Top: ${esc(r.top_grant_recipient || '—')} (A$${r.top_grant_m.toFixed(1)}M)</span></td>
    <td>${esc(r.party_group)}</td>
    <td class="num cell-mono" style="${(r.margin_pct ?? 99) < 4 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.margin_pct != null ? r.margin_pct.toFixed(2) + '%' : '—'}</strong></td>
    <td class="num cell-mono"><strong>A$${r.grants_local_m.toFixed(1)}M</strong></td>
    <td class="num cell-mono" style="${r.grants_local_disc_m >= 100 ? 'color:var(--bad);font-weight:700' : ''}"><strong>A$${r.grants_local_disc_m.toFixed(1)}M</strong><span class="cell-sub">${r.grants_disc_pct.toFixed(0)}% disc</span></td>
    <td class="num cell-mono">${fmtInt(r.grants_n)}</td>
  </tr>`).join('');
}

async function bootGrantsPork() {
  document.querySelectorAll('[data-gc-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gcState.view = btn.dataset.gcView;
      gcState.sortKey = GC_VIEWS[gcState.view].defaultSort;
      gcState.sortDir = 'desc';
      document.querySelectorAll('[data-gc-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderGrantsPork();
    });
  });
  document.getElementById('gc-band-filter')?.addEventListener('change', (e) => {
    gcState.band = e.target.value;
    renderGrantsPork();
  });
  document.getElementById('gc-search')?.addEventListener('input', (e) => {
    gcState.search = e.target.value;
    renderGrantsPork();
  });
  try {
    gcData = await fetchJson('ausspend/grantconnect_electorates_2026.json');
    const s = gcData.summary || {};
    setText('kpi-gc-tot', `A$${s.total_value_b.toFixed(2)}B`);
    setText('kpi-gc-tot-sub', `${fmtInt(s.total_grants)} grants · ${s.window}`);
    setText('kpi-gc-disc', `A$${s.discretionary_value_b.toFixed(2)}B (${s.discretionary_share_pct}%)`);
    setText('kpi-gc-disc-sub', `Closed Non-Comp A$24.56B = 2.9× Open Competitive`);
    setText('kpi-gc-surge', `35,024 in Q1 25`);
    setText('kpi-gc-surge-sub', `3.1× pre-election surge vs Q4 25 (11,283)`);
    setText('kpi-gc-ag', `Health 84.2% non-comp`);
    setText('kpi-gc-ag-sub', `A$20.71B · NIAA 44.2% · Infra 43.2% · ARC 0%`);
    renderGrantsPork();
  } catch (err) {
    const tbody = document.getElementById('gc-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load GrantConnect feed: ${esc(err.message)}</td></tr>`;
  }
}

bootHansard();
bootAnaoFoi();
bootServicesAustralia();
bootNswDiaries();
bootUniversities();
bootQldDiaries();
bootGrantsPork();

/* ── Tab 11: Multi-State Australian Lobbyists × AEC Donors × Ministerial Diaries (Dispatch 53) ── */
let lobData = null;
const lobState = { view: 'firms', search: '', sortKey: 'n_clients', sortDir: 'desc' };

const LOB_VIEWS = {
  firms: {
    defaultSort: 'n_clients',
    cols: [
      { key: 'firm', label: 'Registered Lobbying Firm & Sample Clients', dir: 'asc', tip: 'Official registered third-party lobbying firm across NSW Electoral Commission & Victorian Lobbyists Registers.' },
      { key: 'jurisdictions', label: 'Register', dir: 'asc', tip: 'NSW, VIC, or NSW+VIC dual-state registration.' },
      { key: 'n_clients', label: 'Clients', num: true, dir: 'desc', tip: 'Disclosed corporate/industry clients listed on the register.' },
      { key: 'n_lobbyists', label: 'Lobbyists', num: true, dir: 'desc', tip: 'Registered individual lobbyists/employees at this firm.' },
      { key: 'client_donor_aud', label: 'Client AEC $', num: true, dir: 'desc', tip: 'Combined 6-year AEC political donations made by this firm’s disclosed clients (exact canonical match).' },
      { key: 'client_diary_mtgs', label: 'Client Mtgs', num: true, dir: 'desc', tip: 'Combined NSW & QLD Cabinet Ministerial Diary meetings held by this firm’s clients (2025–26).' },
    ],
  },
  triple: {
    defaultSort: 'total_mtgs',
    cols: [
      { key: 'client', label: 'Triple-Crown Client & Hired Lobbyists', dir: 'asc', tip: 'Organisations that simultaneously hire registered lobbyists, donate to political parties (AEC), and hold NSW/QLD Cabinet Minister meetings.' },
      { key: 'n_firms', label: 'Firms', num: true, dir: 'desc', tip: 'Number of distinct third-party lobbying firms hired simultaneously.' },
      { key: 'aec_aud', label: 'AEC Donors $', num: true, dir: 'desc', tip: 'Verified 6-year federal AEC political party return receipts.' },
      { key: 'nsw_mtgs', label: 'NSW Mtgs', num: true, dir: 'desc', tip: '2025–26 NSW Cabinet Minister diary meetings.' },
      { key: 'qld_mtgs', label: 'QLD Mtgs', num: true, dir: 'desc', tip: '2025–26 QLD Ministerial diary meetings.' },
      { key: 'total_mtgs', label: 'Total Mtgs', num: true, dir: 'desc', tip: 'Combined NSW + QLD Ministerial meetings (2025–26).' },
    ],
  },
  multi: {
    defaultSort: 'n_firms',
    cols: [
      { key: 'client', label: 'Multi-Firm Client & Hired Lobbyists', dir: 'asc', tip: 'Organisations retaining 2 or more third-party lobbying firms simultaneously.' },
      { key: 'n_firms', label: 'Lobby Firms', num: true, dir: 'desc', tip: 'Distinct registered lobbying firms representing this client.' },
      { key: 'aec_aud', label: 'AEC Donors $', num: true, dir: 'desc', tip: 'Verified 6-year federal AEC donations (A$).' },
      { key: 'total_mtgs', label: 'Cabinet Mtgs', num: true, dir: 'desc', tip: 'NSW + QLD Ministerial diary meetings (2025–26).' },
      { key: 'austender_m', label: 'AusTender $', num: true, dir: 'desc', tip: 'Amended federal contract value in AusTender blowouts index (A$M).' },
    ],
  },
  gads: {
    defaultSort: 'aec_aud',
    cols: [
      { key: 'organisation', label: 'In-House Gov Affairs Organisation (VIC)', dir: 'asc', tip: 'Corporations & peak bodies with registered in-house Government Affairs Directors on the Victorian Register.' },
      { key: 'n_directors', label: 'Directors', num: true, dir: 'desc', tip: 'Registered in-house Government Affairs Directors.' },
      { key: 'aec_aud', label: 'AEC Donors $', num: true, dir: 'desc', tip: 'Verified 6-year federal AEC donations (A$).' },
      { key: 'diary_mtgs', label: 'NSW/QLD Mtgs', num: true, dir: 'desc', tip: 'Combined NSW + QLD Ministerial diary meetings (2025–26).' },
      { key: 'last_updated', label: 'Updated', dir: 'desc', tip: 'Latest Victorian register update date.' },
    ],
  },
};

function renderLobbyistsGraph() {
  if (!lobData) return;
  const thead = document.getElementById('lob-thead');
  const tbody = document.getElementById('lob-tbody');
  if (!thead || !tbody) return;
  const cfg = LOB_VIEWS[lobState.view];
  const q = lobState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = lobState.sortKey === c.key;
    const arrow = active ? (lobState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-lob-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-lob-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.lobSort;
      if (lobState.sortKey === k) lobState.sortDir = lobState.sortDir === 'asc' ? 'desc' : 'asc';
      else { lobState.sortKey = k; lobState.sortDir = th.dataset.defaultDir || 'desc'; }
      renderLobbyistsGraph();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  if (lobState.view === 'triple') {
    let rows = (lobData.clients || []).filter((r) => r.triple_crown && (!q || `${r.client} ${(r.firms || []).join(' ')} ${r.top_party}`.toLowerCase().includes(q)));
    rows = sortBy(rows, lobState.sortKey, lobState.sortDir);
    setText('lob-count', `Showing ${rows.length} Triple-Crown organisations (Lobbyist + AEC Donor + Cabinet Diary Access)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.client)}</span><span class="cell-sub">Lobbyists: ${esc((r.firms || []).join(' · '))}${r.top_party ? ` · Top AEC party: ${esc(r.top_party)}` : ''}</span></td>
      <td class="num cell-mono"><strong>${r.n_firms}</strong></td>
      <td class="num cell-mono" style="color:var(--bad);font-weight:700">${fmtAud(r.aec_aud)}</td>
      <td class="num cell-mono">${fmtInt(r.nsw_mtgs)}</td>
      <td class="num cell-mono">${fmtInt(r.qld_mtgs)}</td>
      <td class="num cell-mono" style="color:var(--accent);font-weight:700"><strong>${fmtInt(r.total_mtgs)}</strong></td>
    </tr>`).join('');
    return;
  }

  if (lobState.view === 'multi') {
    let rows = (lobData.multi_firm || []).filter((r) => !q || `${r.client} ${(r.firms || []).join(' ')}`.toLowerCase().includes(q));
    rows = sortBy(rows, lobState.sortKey, lobState.sortDir);
    setText('lob-count', `Showing ${rows.length} top multi-firm clients (out of ${fmtInt(lobData.summary?.clients_multi_firm)} hiring ≥2 lobbying firms)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.client)}</span><span class="cell-sub">${esc((r.firms || []).join(' · '))}</span></td>
      <td class="num cell-mono" style="${r.n_firms >= 5 ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}"><strong>${r.n_firms} firms</strong></td>
      <td class="num cell-mono">${r.aec_aud > 0 ? fmtAud(r.aec_aud) : '—'}</td>
      <td class="num cell-mono">${r.total_mtgs > 0 ? fmtInt(r.total_mtgs) : '—'}</td>
      <td class="num cell-mono">${r.austender_m > 0 ? 'A$' + r.austender_m.toFixed(1) + 'M' : '—'}</td>
    </tr>`).join('');
    return;
  }

  if (lobState.view === 'gads') {
    let rows = (lobData.gads || []).filter((r) => !q || `${r.organisation} ${(r.directors || []).join(' ')}`.toLowerCase().includes(q));
    rows = sortBy(rows, lobState.sortKey, lobState.sortDir);
    setText('lob-count', `Showing ${rows.length} Victorian registered in-house Government Affairs Directors`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.organisation)}</span><span class="cell-sub">${esc((r.directors || []).join(', '))}</span></td>
      <td class="num cell-mono">${fmtInt(r.n_directors)}</td>
      <td class="num cell-mono" style="${r.aec_aud > 0 ? 'color:var(--bad);font-weight:700' : ''}">${r.aec_aud > 0 ? fmtAud(r.aec_aud) : '—'}</td>
      <td class="num cell-mono">${r.diary_mtgs > 0 ? fmtInt(r.diary_mtgs) : '—'}</td>
      <td class="cell-mono">${esc(r.last_updated || '—')}</td>
    </tr>`).join('');
    return;
  }

  let rows = (lobData.firms || []).filter((r) => !q || `${r.firm} ${r.abn} ${r.jurisdictions} ${(r.sample_clients || []).join(' ')}`.toLowerCase().includes(q));
  rows = sortBy(rows, lobState.sortKey, lobState.sortDir);
  setText('lob-count', `Showing ${rows.length} of ${fmtInt(lobData.summary?.total_firms)} registered NSW & VIC third-party lobbying firms`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td>
      <span class="cell-primary">${esc(r.firm)}</span>
      ${r.sample_clients?.length ? `<span class="cell-sub">Clients incl.: ${esc(r.sample_clients.slice(0, 4).join(' · '))}</span>` : ''}
      ${r.firm_aec_aud > 0 ? `<span class="cell-sub" style="color:var(--bad);font-weight:600">Firm itself donated ${fmtAud(r.firm_aec_aud)} to AEC parties</span>` : ''}
    </td>
    <td class="cell-mono" style="${r.jurisdictions.includes('+') ? 'color:var(--accent);font-weight:700' : ''}">${esc(r.jurisdictions)}</td>
    <td class="num cell-mono"><strong>${fmtInt(r.n_clients)}</strong></td>
    <td class="num cell-mono">${fmtInt(r.n_lobbyists)}</td>
    <td class="num cell-mono" style="${r.client_donor_aud >= 1e6 ? 'color:var(--bad);font-weight:700' : ''}">${r.client_donor_aud > 0 ? fmtAud(r.client_donor_aud) : '—'}${r.client_donor_n > 0 ? `<span class="cell-sub">${r.client_donor_n} donor clients</span>` : ''}</td>
    <td class="num cell-mono" style="${r.client_diary_mtgs >= 50 ? 'color:var(--accent);font-weight:700' : ''}"><strong>${r.client_diary_mtgs > 0 ? fmtInt(r.client_diary_mtgs) : '—'}</strong></td>
  </tr>`).join('');
}

async function bootLobbyistsGraph() {
  document.querySelectorAll('[data-lob-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      lobState.view = btn.dataset.lobView;
      lobState.sortKey = LOB_VIEWS[lobState.view].defaultSort;
      lobState.sortDir = 'desc';
      document.querySelectorAll('[data-lob-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderLobbyistsGraph();
    });
  });
  document.getElementById('lob-search')?.addEventListener('input', (e) => {
    lobState.search = e.target.value;
    renderLobbyistsGraph();
  });
  try {
    lobData = await fetchJson('ausspend/lobbyists_influence_graph_2026.json');
    const s = lobData.summary || {};
    setText('kpi-lob-firms', fmtInt(s.total_firms));
    setText('kpi-lob-firms-sub', `${fmtInt(s.nsw_firms)} NSW · ${fmtInt(s.vic_firms)} VIC (${s.dual_state_firms} dual-state) + ${s.vic_gads} GADs`);
    setText('kpi-lob-clients', fmtInt(s.unique_clients));
    setText('kpi-lob-clients-sub', `${fmtInt(s.clients_multi_firm)} hire ≥2 lobbying firms at once`);
    setText('kpi-lob-triple', `${fmtInt(s.triple_crown_clients)} Triple-Crown`);
    setText('kpi-lob-triple-sub', `Lobbyist + AEC Donor + Cabinet Diary access`);
    setText('kpi-lob-aec', `A$${s.clients_aec_aud_m}M`);
    setText('kpi-lob-aec-sub', `${fmtInt(s.clients_with_aec)} donor clients · ${fmtInt(s.clients_total_diary_mtgs)} NSW/QLD mtgs`);
    renderLobbyistsGraph();
  } catch (err) {
    const tbody = document.getElementById('lob-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Lobbyists Influence Graph: ${esc(err.message)}</td></tr>`;
  }
}

bootLobbyistsGraph();

/* ── Tab 12: Australian Parliamentary Committee Inquiry Submissions GPU Audit (Dispatch 56) ── */
let inqData = null;
const inqState = { view: 'inquiries', inquiry: 'ALL', stance: 'ALL', search: '', sortKey: 'anti_reg_pct', sortDir: 'desc' };

const INQ_VIEWS = {
  inquiries: {
    defaultSort: 'anti_reg_pct',
    cols: [
      { key: 'inquiry', label: 'Parliamentary Inquiry (10 Flagship)', dir: 'asc', tip: 'Official Australian Senate or House Committee Inquiry (aph.gov.au).' },
      { key: 'n_docs', label: 'Audited', num: true, dir: 'desc', tip: 'Official submission PDFs extracted and audited via open-weights Qwen2.5-7B GPU.' },
      { key: 'industry_pct', label: 'Industry %', num: true, dir: 'desc', tip: 'Share of submissions filed by corporations or industry peak bodies.' },
      { key: 'pro_reform_pct', label: 'Pro-Reform %', num: true, dir: 'desc', tip: 'Share arguing for stronger rules, caps, transparency, or consumer protections.' },
      { key: 'anti_reg_pct', label: 'Anti-Reg %', num: true, dir: 'desc', tip: 'Share arguing against new laws/caps or defending industry self-regulation.' },
      { key: 'self_interest_pct', label: 'Self-Interest %', num: true, dir: 'desc', tip: 'Share primarily defending their own commercial sector revenue or seeking sector breaks.' },
    ],
  },
  types: {
    defaultSort: 'n_docs',
    cols: [
      { key: 'submitter_type', label: 'Submitter Category', dir: 'asc', tip: 'Submitter role classified directly from full-text PDF submission.' },
      { key: 'n_docs', label: 'Submissions', num: true, dir: 'desc', tip: 'Number of audited submissions in this group.' },
      { key: 'share_pct', label: 'Share %', num: true, dir: 'desc', tip: 'Percentage of all audited submissions.' },
      { key: 'pro_reform_pct', label: 'Pro-Reform %', num: true, dir: 'desc', tip: 'Share calling for stronger laws or public-interest reform.' },
      { key: 'anti_reg_pct', label: 'Anti-Reg %', num: true, dir: 'desc', tip: 'Share opposing new regulation or defending status quo.' },
      { key: 'self_interest_pct', label: 'Self-Interest %', num: true, dir: 'desc', tip: 'Share defending commercial/sector self-interest.' },
    ],
  },
  submissions: {
    defaultSort: 'aec_aud',
    cols: [
      { key: 'submitter', label: 'Submitter & Plain-English Core Ask (PDF Link)', dir: 'asc', tip: 'Official submitter name linking straight to their APH DocumentStore PDF + GPU-extracted policy ask.' },
      { key: 'inquiry', label: 'Inquiry', dir: 'asc', tip: 'Parliamentary committee inquiry.' },
      { key: 'submitter_type', label: 'Type', dir: 'asc', tip: 'Submitter category.' },
      { key: 'stance', label: 'Stance', dir: 'asc', tip: 'Pro-Reform vs Anti-Regulation vs Mixed.' },
      { key: 'aec_aud', label: 'AEC / Lobby', num: true, dir: 'desc', tip: 'Verified 6-year AEC political donations and registered lobbyist client flag.' },
    ],
  },
};

function renderSenateInquiries() {
  if (!inqData) return;
  const thead = document.getElementById('inq-thead');
  const tbody = document.getElementById('inq-tbody');
  if (!thead || !tbody) return;
  const cfg = INQ_VIEWS[inqState.view];
  const q = inqState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = inqState.sortKey === c.key;
    const arrow = active ? (inqState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-inq-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-inq-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.inqSort;
      if (inqState.sortKey === k) inqState.sortDir = inqState.sortDir === 'asc' ? 'desc' : 'asc';
      else { inqState.sortKey = k; inqState.sortDir = th.dataset.defaultDir || 'desc'; }
      renderSenateInquiries();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  if (inqState.view === 'types') {
    let rows = (inqData.by_type || []).filter((r) => !q || r.submitter_type.toLowerCase().includes(q));
    rows = sortBy(rows, inqState.sortKey, inqState.sortDir);
    setText('inq-count', `Comparing ${rows.length} submitter groups across ${fmtInt(inqData.summary?.n_audited)} official APH submissions`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.submitter_type)}</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.n_docs)}</strong></td>
      <td class="num cell-mono">${r.share_pct.toFixed(1)}%</td>
      <td class="num cell-mono" style="${r.pro_reform_pct >= 65 ? 'color:var(--good);font-weight:700' : ''}">${r.pro_reform_pct.toFixed(1)}%</td>
      <td class="num cell-mono" style="${r.anti_reg_pct >= 25 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.anti_reg_pct.toFixed(1)}%</strong></td>
      <td class="num cell-mono" style="${r.self_interest_pct >= 40 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.self_interest_pct.toFixed(1)}%</strong></td>
    </tr>`).join('');
    return;
  }

  if (inqState.view === 'submissions') {
    let rows = (inqData.submissions || []).filter((r) => {
      if (inqState.inquiry !== 'ALL' && r.inquiry !== inqState.inquiry) return false;
      if (inqState.stance !== 'ALL' && r.stance !== inqState.stance) return false;
      if (q && !`${r.submitter} ${r.inquiry} ${r.submitter_type} ${r.core_ask}`.toLowerCase().includes(q)) return false;
      return true;
    });
    rows = sortBy(rows, inqState.sortKey, inqState.sortDir);
    setText('inq-count', `Showing ${rows.length} of ${fmtInt(inqData.summary?.n_audited)} official APH Parliamentary Inquiry PDFs`);
    tbody.innerHTML = rows.map((r) => {
      const stCol = r.stance === 'Anti-Regulation' ? 'color:var(--bad);font-weight:700' : r.stance === 'Pro-Reform' ? 'color:var(--good);font-weight:700' : '';
      return `<tr>
        <td>
          <span class="cell-primary"><a href="${esc(r.pdf_url)}" target="_blank" rel="noopener">${esc(r.submitter)} ↗</a></span>
          <span class="cell-sub">${esc(r.core_ask)}</span>
          <span class="cell-sub cell-mono">Sub #${esc(r.sub_no)} · ${fmtInt(r.pages)} pp${r.self_interest ? ' · Commercial self-interest' : ''}</span>
        </td>
        <td>${esc(r.inquiry)}</td>
        <td>${esc(r.submitter_type)}</td>
        <td class="cell-mono" style="${stCol}">${esc(r.stance)}</td>
        <td class="num cell-mono">${r.aec_aud > 0 ? fmtAud(r.aec_aud) : '—'}${r.hires_lobbyist ? '<span class="cell-sub" style="color:var(--bad)">Lobby client</span>' : ''}</td>
      </tr>`;
    }).join('');
    return;
  }

  let rows = (inqData.inquiries || []).filter((r) => !q || r.inquiry.toLowerCase().includes(q));
  rows = sortBy(rows, inqState.sortKey, inqState.sortDir);
  setText('inq-count', `Showing ${rows.length} Australian Parliamentary Inquiries (${fmtInt(inqData.summary?.n_audited)} audited PDFs)`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.inquiry)}</span><span class="cell-sub">${r.donors_n} AEC donors · ${r.lobby_clients_n} lobbyist clients</span></td>
    <td class="num cell-mono">${fmtInt(r.n_docs)}</td>
    <td class="num cell-mono">${r.industry_pct.toFixed(1)}%</td>
    <td class="num cell-mono" style="${r.pro_reform_pct >= 65 ? 'color:var(--good);font-weight:700' : ''}">${r.pro_reform_pct.toFixed(1)}%</td>
    <td class="num cell-mono" style="${r.anti_reg_pct >= 20 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.anti_reg_pct.toFixed(1)}%</strong></td>
    <td class="num cell-mono" style="${r.self_interest_pct >= 35 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${r.self_interest_pct.toFixed(1)}%</strong></td>
  </tr>`).join('');
}

async function bootSenateInquiries() {
  document.querySelectorAll('[data-inq-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inqState.view = btn.dataset.inqView;
      inqState.sortKey = INQ_VIEWS[inqState.view].defaultSort;
      inqState.sortDir = 'desc';
      document.querySelectorAll('[data-inq-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderSenateInquiries();
    });
  });
  document.getElementById('inq-filter')?.addEventListener('change', (e) => {
    inqState.inquiry = e.target.value;
    if (inqState.inquiry !== 'ALL') {
      inqState.view = 'submissions';
      document.querySelectorAll('[data-inq-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.inqView === 'submissions')));
    }
    renderSenateInquiries();
  });
  document.getElementById('inq-stance')?.addEventListener('change', (e) => {
    inqState.stance = e.target.value;
    if (inqState.stance !== 'ALL') {
      inqState.view = 'submissions';
      document.querySelectorAll('[data-inq-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.inqView === 'submissions')));
    }
    renderSenateInquiries();
  });
  document.getElementById('inq-search')?.addEventListener('input', (e) => {
    inqState.search = e.target.value;
    renderSenateInquiries();
  });
  try {
    inqData = await fetchJson('ausspend/senate_inquiries_audit_2026.json');
    const s = inqData.summary || {};
    setText('kpi-inq-tot', `${fmtInt(s.n_audited)} PDFs`);
    setText('kpi-inq-tot-sub', `${s.n_inquiries} flagship APH inquiries · Qwen2.5-7B ($0 API)`);
    setText('kpi-inq-ind', `${s.industry_anti_reg_pct}% vs ${s.civil_anti_reg_pct}%`);
    setText('kpi-inq-ind-sub', `Industry vs Civil Society anti-regulation rate`);
    setText('kpi-inq-self', `${s.industry_self_interest_pct}% vs ${s.civil_self_interest_pct}%`);
    setText('kpi-inq-self-sub', `Industry vs Civil Society commercial self-interest`);
    setText('kpi-inq-don', `${fmtInt(s.donors_n)} donors`);
    setText('kpi-inq-don-sub', `${fmtInt(s.lobby_clients_n)} also hire registered lobbyists`);

    const sel = document.getElementById('inq-filter');
    if (sel && inqData.inquiries) {
      sel.innerHTML = '<option value="ALL">All 10 inquiries</option>' + inqData.inquiries.map((q) => `<option value="${esc(q.inquiry)}">${esc(q.inquiry)} (${q.n_docs})</option>`).join('');
    }
    renderSenateInquiries();
  } catch (err) {
    const tbody = document.getElementById('inq-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Parliamentary Inquiries Audit: ${esc(err.message)}</td></tr>`;
  }
}

bootSenateInquiries();

/* ── Tab 13: Australia's East Coast Pokies Poverty Tax (NSW + QLD + VIC × ABS SEIFA × AEC & Diaries · Dispatch 58) ── */
let pokData = null;
const pokState = { view: 'lgas', state: 'ALL', decile: 'ALL', search: '', sortKey: 'loss_per_adult', sortDir: 'desc' };

const POK_VIEWS = {
  lgas: {
    defaultSort: 'loss_per_adult',
    cols: [
      { key: 'lga', label: 'Council (LGA) & State', tip: 'Official Local Government Area across NSW (FY25–26), QLD (Dec 2025–Nov 2026) and VIC (FY23–24).' },
      { key: 'decile', label: 'SEIFA Decile', num: true, tip: 'ABS 2021 IRSD national decile: 1 = most disadvantaged, 10 = least disadvantaged.' },
      { key: 'loss_aud', label: 'Annual Losses', num: true, tip: 'Total annual poker-machine net player losses (Clubs + Hotels in NSW; Metered Win in QLD; Net Expenditure in VIC).' },
      { key: 'loss_per_adult', label: 'Loss / Adult', num: true, tip: 'Annual poker-machine losses divided by resident adults aged 18+.' },
      { key: 'egms', label: 'Machines', num: true, tip: 'Active / operational electronic gaming machines (EGMs).' },
      { key: 'egms_per_1k_adults', label: 'EGMs / 1k Adults', num: true, tip: 'Poker machine density per 1,000 adult residents.' },
    ],
  },
  deciles: {
    defaultSort: 'decile',
    cols: [
      { key: 'decile', label: 'ABS SEIFA IRSD Decile', tip: '1 = most disadvantaged councils nationally; 10 = wealthiest.' },
      { key: 'lgas', label: 'Councils', num: true },
      { key: 'loss_per_adult', label: 'All-3-States / Adult', num: true, tip: 'Population-weighted annual pokies loss per adult across NSW, QLD & VIC.' },
      { key: 'egms_per_1k_adults', label: 'EGMs / 1k Adults', num: true },
      { key: 'nsw_per_adult', label: 'NSW / Adult', num: true },
      { key: 'vic_per_adult', label: 'VIC / Adult', num: true },
      { key: 'qld_per_adult', label: 'QLD / Adult', num: true },
    ],
  },
  donors: {
    defaultSort: 'total_aud',
    cols: [
      { key: 'donor', label: 'Gambling / Club / Hotel Lobby Group' },
      { key: 'total_aud', label: 'Total AEC Receipts', num: true },
      { key: 'labor_aud', label: 'To Labor', num: true },
      { key: 'coalition_aud', label: 'To Coalition', num: true },
      { key: 'n_receipts', label: 'Disclosures', num: true },
      { key: 'years', label: 'Years' },
    ],
  },
  diaries: {
    defaultSort: 'meetings',
    cols: [
      { key: 'org', label: 'Gambling / Club / Hotel Organisation' },
      { key: 'state', label: 'State' },
      { key: 'meetings', label: 'Cabinet Meetings', num: true },
      { key: 'ministers', label: 'Unique Ministers', num: true },
      { key: 'aec_total_aud', label: 'Linked AEC Receipts', num: true },
    ],
  },
};

function renderPokies() {
  if (!pokData) return;
  const cfg = POK_VIEWS[pokState.view];
  const thead = document.getElementById('pok-thead');
  const tbody = document.getElementById('pok-tbody');
  if (!thead || !tbody) return;

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const ar = pokState.sortKey === c.key ? ` aria-sort="${pokState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
    const tip = c.tip ? ` data-tip="${esc(c.tip)}"` : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sort="${c.key}"${ar}${tip}>${esc(c.label)}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (pokState.sortKey === k) pokState.sortDir = pokState.sortDir === 'asc' ? 'desc' : 'asc';
      else { pokState.sortKey = k; pokState.sortDir = k === 'decile' ? 'asc' : 'desc'; }
      renderPokies();
    });
  });

  const q = pokState.search.trim().toLowerCase();
  if (pokState.view === 'deciles') {
    let rows = [...(pokData.decile_curve || [])];
    rows = sortBy(rows, pokState.sortKey, pokState.sortDir);
    setText('pok-count', `SEIFA National Deciles 1 (Poorest) to 10 (Wealthiest) across ${fmtInt(pokData.summary?.total_lgas)} East Coast councils`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><strong>${esc(r.label)}</strong></td>
      <td class="num cell-mono">${fmtInt(r.lgas)}</td>
      <td class="num cell-mono" style="${r.decile <= 2 ? 'color:var(--bad);font-weight:700' : (r.decile >= 9 ? 'color:var(--good);font-weight:700' : 'font-weight:700')}">A$${fmtInt(Math.round(r.loss_per_adult))}</td>
      <td class="num cell-mono">${r.egms_per_1k_adults.toFixed(2)}</td>
      <td class="num cell-mono">${r.nsw_per_adult != null ? `A$${fmtInt(Math.round(r.nsw_per_adult))}` : '—'}</td>
      <td class="num cell-mono">${r.vic_per_adult != null ? `A$${fmtInt(Math.round(r.vic_per_adult))}` : '—'}</td>
      <td class="num cell-mono">${r.qld_per_adult != null ? `A$${fmtInt(Math.round(r.qld_per_adult))}` : '—'}</td>
    </tr>`).join('');
    return;
  }

  if (pokState.view === 'donors') {
    let rows = (pokData.aec_donors || []).filter((r) => !q || r.donor.toLowerCase().includes(q));
    rows = sortBy(rows, pokState.sortKey, pokState.sortDir);
    setText('pok-count', `Showing ${rows.length} consolidated gambling, club & hotel AEC political donors (Total: ${fmtAud(pokData.summary?.aec_gambling_total_aud)})`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.donor)}</span></td>
      <td class="num cell-mono" style="color:var(--bad);font-weight:700">${fmtAud(r.total_aud)}</td>
      <td class="num cell-mono">${fmtAud(r.labor_aud)}</td>
      <td class="num cell-mono">${fmtAud(r.coalition_aud)}</td>
      <td class="num cell-mono">${fmtInt(r.n_receipts)}</td>
      <td class="cell-mono">${esc(r.years)}</td>
    </tr>`).join('');
    return;
  }

  if (pokState.view === 'diaries') {
    let rows = (pokData.diary_meetings || []).filter((r) => {
      if (pokState.state !== 'ALL' && r.state !== pokState.state) return false;
      if (q && !`${r.org} ${r.state} ${r.sample_purpose}`.toLowerCase().includes(q)) return false;
      return true;
    });
    rows = sortBy(rows, pokState.sortKey, pokState.sortDir);
    setText('pok-count', `Showing ${rows.length} gambling/club/hotel organisations in NSW & QLD Cabinet Ministerial Diaries (${fmtInt(pokData.summary?.cabinet_diary_meetings_n)} total meetings)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.org)}</span>${r.sample_purpose ? `<span class="cell-sub">${esc(r.sample_purpose)}</span>` : ''}</td>
      <td class="cell-mono">${esc(r.state)}</td>
      <td class="num cell-mono" style="color:var(--bad);font-weight:700">${fmtInt(r.meetings)}</td>
      <td class="num cell-mono">${fmtInt(r.ministers)}</td>
      <td class="num cell-mono">${r.aec_total_aud > 0 ? fmtAud(r.aec_total_aud) : '—'}</td>
    </tr>`).join('');
    return;
  }

  let rows = (pokData.lgas || []).filter((r) => {
    if (pokState.state !== 'ALL' && r.state !== pokState.state) return false;
    if (pokState.decile === 'POOR' && r.decile > 3) return false;
    if (pokState.decile === 'MID' && (r.decile < 4 || r.decile > 7)) return false;
    if (pokState.decile === 'RICH' && r.decile < 8) return false;
    if (q && !`${r.lga} ${r.state} decile ${r.decile}`.toLowerCase().includes(q)) return false;
    return true;
  });
  rows = sortBy(rows, pokState.sortKey, pokState.sortDir);
  setText('pok-count', `Showing ${fmtInt(rows.length)} of ${fmtInt(pokData.summary?.total_lgas)} East Coast LGAs (${fmtAud(rows.reduce((a, b) => a + b.loss_aud, 0))} combined annual losses)`);
  tbody.innerHTML = rows.map((r) => {
    const decCol = r.decile <= 2 ? 'color:var(--bad);font-weight:700' : (r.decile >= 9 ? 'color:var(--good);font-weight:700' : '');
    const subParts = [r.state, r.period, `Pop ${fmtInt(r.pop)}`];
    if (r.tax_aud > 0) subParts.push(`State tax ${fmtAud(r.tax_aud)}`);
    if (r.allocated_cluster) subParts.push('NSW <5-venue cluster*');
    return `<tr>
      <td><span class="cell-primary">${esc(r.lga)}</span><span class="cell-sub">${esc(subParts.join(' · '))}</span></td>
      <td class="num cell-mono" style="${decCol}">D${r.decile} <span class="cell-sub">IRSD ${r.irsd}</span></td>
      <td class="num cell-mono"><strong>${fmtAud(r.loss_aud)}</strong></td>
      <td class="num cell-mono" style="${r.loss_per_adult >= 2000 ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}">A$${fmtInt(Math.round(r.loss_per_adult))}</td>
      <td class="num cell-mono">${fmtInt(r.egms)}</td>
      <td class="num cell-mono">${r.egms_per_1k_adults.toFixed(1)}</td>
    </tr>`;
  }).join('');
}

async function bootPokies() {
  document.querySelectorAll('[data-pok-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pokState.view = btn.dataset.pokView;
      pokState.sortKey = POK_VIEWS[pokState.view].defaultSort;
      pokState.sortDir = pokState.view === 'deciles' ? 'asc' : 'desc';
      document.querySelectorAll('[data-pok-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPokies();
    });
  });
  document.getElementById('pok-state')?.addEventListener('change', (e) => { pokState.state = e.target.value; renderPokies(); });
  document.getElementById('pok-decile')?.addEventListener('change', (e) => { pokState.decile = e.target.value; renderPokies(); });
  document.getElementById('pok-search')?.addEventListener('input', (e) => { pokState.search = e.target.value; renderPokies(); });

  try {
    pokData = await fetchJson('ausspend/pokies_seifa_donors_2026.json');
    const s = pokData.summary || {};
    setText('kpi-pok-tot', `A$${(s.total_loss_aud / 1e9).toFixed(2)}B / yr`);
    setText('kpi-pok-tot-sub', `NSW A$${(s.nsw_loss_aud / 1e9).toFixed(2)}B · QLD A$${(s.qld_loss_aud / 1e9).toFixed(2)}B · VIC A$${(s.vic_loss_aud / 1e9).toFixed(2)}B`);
    setText('kpi-pok-ratio', `${s.poverty_ratio_d12_vs_d10}× heavier`);
    setText('kpi-pok-ratio-sub', `Deciles 1–2 A$${fmtInt(Math.round(s.poorest_d12_per_adult))} vs D10 A$${fmtInt(Math.round(s.wealthiest_d10_per_adult))}/adult`);
    setText('kpi-pok-top', `A$4,589 / adult`);
    setText('kpi-pok-top-sub', `Fairfield NSW (D1): A$751.1M lost in 1 yr`);
    setText('kpi-pok-lobby', `${fmtAud(s.aec_gambling_total_aud)} · ${fmtInt(s.cabinet_diary_meetings_n)} mtgs`);
    setText('kpi-pok-lobby-sub', `72% Labor / 28% Coalition · ${s.cabinet_diary_orgs_n} diary lobbies`);
    renderPokies();
  } catch (err) {
    const tbody = document.getElementById('pok-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Pokies Poverty Tax feed: ${esc(err.message)}</td></tr>`;
  }
}

bootPokies();
