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
const state = {
  view: 'overview',
  search: '',
  stateFilter: '',
  peerFilter: '',
  expandedCode: null,
  sort: { sortKey: 'ed_within_4h_pct', sortDir: 'asc' },
};

const fmtMins = (m) => {
  if (m === null || m === undefined) return '—';
  const v = Math.round(Number(m));
  if (v >= 180) return `${(v / 60).toFixed(1)}h`;
  return `${fmtInt(v)}m`;
};

const fmtDays = (d) => (d === null || d === undefined ? '—' : `${fmtInt(d)}d`);

const VIEWS = {
  overview: {
    defaultSort: { sortKey: 'ed_within_4h_pct', sortDir: 'asc' },
    cols: [
      {
        key: 'hospital_name',
        label: 'Hospital & Peer Group',
        defaultDir: 'asc',
        tip: 'Public hospital name, Local Hospital Network (LHN), and AIHW peer group. Click any row to open its full 18-metric scorecard.',
        render: (h) => `<span class="cell-primary">${esc(h.hospital_name)}</span><span class="cell-sub">${esc(h.lhn || '')}${h.lhn && h.peer_group ? ' · ' : ''}${esc(h.peer_group || '')}</span>`,
      },
      {
        key: 'state',
        label: 'State',
        defaultDir: 'asc',
        cls: 'cell-mono',
        tip: 'Australian state or territory.',
        render: (h) => esc(h.state),
      },
      {
        key: 'total_admissions',
        label: 'Admissions/yr',
        num: true,
        tip: 'Total annual inpatient admissions (AIHW MYH0024) — the clearest indicator of overall hospital size.',
        render: (h) => (h.total_admissions != null ? fmtInt(h.total_admissions) : '—'),
      },
      {
        key: 'ed_presentations',
        label: 'ED Visits/yr',
        num: true,
        tip: 'Total annual emergency department presentations (AIHW MYH0012).',
        render: (h) => (h.ed_presentations != null ? fmtInt(h.ed_presentations) : '—'),
      },
      {
        key: 'ed_within_4h_pct',
        label: 'ED ≤4h',
        num: true,
        defaultDir: 'asc',
        tip: 'Share of all emergency patients departing within 4 hours of arrival (AIHW MYH0005). Higher is better; below 50% signals severe crowding.',
        cellClass: (h) => (h.ed_within_4h_pct != null ? (h.ed_within_4h_pct < 50 ? 'cell-bad' : h.ed_within_4h_pct >= 75 ? 'cell-good' : '') : ''),
        render: (h) => fmtPct(h.ed_within_4h_pct, 0),
      },
      {
        key: 'ed_admitted_within_4h_pct',
        label: 'Admitted ≤4h',
        num: true,
        defaultDir: 'asc',
        tip: 'Share of ED patients needing a hospital ward bed who were admitted within 4 hours — the sharpest measure of hospital bed-block.',
        cellClass: (h) => (h.ed_admitted_within_4h_pct != null && h.ed_admitted_within_4h_pct < 30 ? 'cell-bad' : ''),
        render: (h) => fmtPct(h.ed_admitted_within_4h_pct, 0),
      },
      {
        key: 'es_median_days',
        label: 'Cat 3 Med',
        num: true,
        tip: 'Median waiting time (days) for Category 3 non-urgent elective surgery (clinically recommended within 365 days).',
        render: (h) => fmtDays(h.es_median_days),
      },
    ],
  },
  ed: {
    defaultSort: { sortKey: 'ed_p90_mins', sortDir: 'desc' },
    cols: [
      {
        key: 'hospital_name',
        label: 'Hospital & Peer Group',
        defaultDir: 'asc',
        tip: 'Public hospital name, Local Hospital Network, and AIHW peer group. Click any row for all 18 metrics.',
        render: (h) => `<span class="cell-primary">${esc(h.hospital_name)}</span><span class="cell-sub">${esc(h.lhn || '')}${h.lhn && h.peer_group ? ' · ' : ''}${esc(h.peer_group || '')}</span>`,
      },
      {
        key: 'state',
        label: 'State',
        defaultDir: 'asc',
        cls: 'cell-mono',
        tip: 'Australian state or territory.',
        render: (h) => esc(h.state),
      },
      {
        key: 'ed_presentations',
        label: 'ED Visits/yr',
        num: true,
        tip: 'Annual emergency department presentations (AIHW MYH0012).',
        render: (h) => (h.ed_presentations != null ? fmtInt(h.ed_presentations) : '—'),
      },
      {
        key: 'ed_within_4h_pct',
        label: 'ED ≤4h',
        num: true,
        defaultDir: 'asc',
        tip: 'Share of all ED patients who departed within 4 hours of arrival.',
        cellClass: (h) => (h.ed_within_4h_pct != null ? (h.ed_within_4h_pct < 50 ? 'cell-bad' : h.ed_within_4h_pct >= 75 ? 'cell-good' : '') : ''),
        render: (h) => fmtPct(h.ed_within_4h_pct, 0),
      },
      {
        key: 'ed_admitted_within_4h_pct',
        label: 'Admitted ≤4h',
        num: true,
        defaultDir: 'asc',
        tip: 'Share of ED patients requiring admission to a ward bed who were moved within 4 hours (bed-block indicator).',
        cellClass: (h) => (h.ed_admitted_within_4h_pct != null && h.ed_admitted_within_4h_pct < 30 ? 'cell-bad' : ''),
        render: (h) => fmtPct(h.ed_admitted_within_4h_pct, 0),
      },
      {
        key: 'ed_median_mins',
        label: 'ED Median',
        num: true,
        tip: 'Typical (50th percentile) total time spent in the emergency department from arrival to departure (AIHW MYH0036).',
        render: (h) => fmtMins(h.ed_median_mins),
      },
      {
        key: 'ed_p90_mins',
        label: 'ED 90th %ile',
        num: true,
        tip: '90th-percentile ED stay (AIHW MYH0013): 1 in 10 emergency patients spent at least this long in ED before departing or getting a bed.',
        cellClass: (h) => (h.ed_p90_mins != null && h.ed_p90_mins >= 720 ? 'cell-bad' : ''),
        render: (h) => fmtMins(h.ed_p90_mins),
      },
    ],
  },
  surgery: {
    defaultSort: { sortKey: 'elective_surgeries', sortDir: 'desc' },
    cols: [
      {
        key: 'hospital_name',
        label: 'Hospital & Peer Group',
        defaultDir: 'asc',
        tip: 'Public hospital name, Local Hospital Network, and AIHW peer group. Click any row for full scorecard.',
        render: (h) => `<span class="cell-primary">${esc(h.hospital_name)}</span><span class="cell-sub">${esc(h.lhn || '')}${h.lhn && h.peer_group ? ' · ' : ''}${esc(h.peer_group || '')}</span>`,
      },
      {
        key: 'elective_surgeries',
        label: 'Elective Ops/yr',
        num: true,
        tip: 'Annual non-emergency surgical admissions (AIHW MYH0024) — shows how large each hospital’s planned surgery program is.',
        render: (h) => (h.elective_surgeries != null ? fmtInt(h.elective_surgeries) : '—'),
      },
      {
        key: 'es_urgent_median_days',
        label: 'Cat 1 Med',
        num: true,
        tip: 'Category 1 (Urgent) surgery median wait in days — clinically recommended within 30 days.',
        render: (h) => fmtDays(h.es_urgent_median_days),
      },
      {
        key: 'es_urgent_within_time_pct',
        label: 'Cat 1 On-Time',
        num: true,
        defaultDir: 'asc',
        tip: 'Share of Category 1 Urgent surgeries performed within the clinically recommended 30 days.',
        cellClass: (h) => (h.es_urgent_within_time_pct != null && h.es_urgent_within_time_pct < 95 ? 'cell-bad' : ''),
        render: (h) => fmtPct(h.es_urgent_within_time_pct, 0),
      },
      {
        key: 'es_semiurgent_median_days',
        label: 'Cat 2 Med',
        num: true,
        tip: 'Category 2 (Semi-urgent) surgery median wait in days — clinically recommended within 90 days.',
        render: (h) => fmtDays(h.es_semiurgent_median_days),
      },
      {
        key: 'es_semiurgent_within_time_pct',
        label: 'Cat 2 On-Time',
        num: true,
        defaultDir: 'asc',
        tip: 'Share of Category 2 Semi-urgent surgeries performed within the recommended 90 days.',
        cellClass: (h) => (h.es_semiurgent_within_time_pct != null && h.es_semiurgent_within_time_pct < 75 ? 'cell-bad' : ''),
        render: (h) => fmtPct(h.es_semiurgent_within_time_pct, 0),
      },
      {
        key: 'es_median_days',
        label: 'Cat 3 Med',
        num: true,
        tip: 'Category 3 (Non-urgent) surgery median wait in days — recommended within 365 days.',
        render: (h) => fmtDays(h.es_median_days),
      },
      {
        key: 'es_over_365d_pct',
        label: '>365d %',
        num: true,
        tip: 'Share of Category 3 Non-urgent patients who waited longer than 1 full year (365 days) for surgery.',
        cellClass: (h) => (h.es_over_365d_pct != null && h.es_over_365d_pct >= 20 ? 'cell-bad' : ''),
        render: (h) => fmtPct(h.es_over_365d_pct, 0),
      },
    ],
  },
  safety: {
    defaultSort: { sortKey: 'staph_rate_per_10k', sortDir: 'desc' },
    cols: [
      {
        key: 'hospital_name',
        label: 'Hospital & Peer Group',
        defaultDir: 'asc',
        tip: 'Public hospital name, Local Hospital Network, and AIHW peer group. Click any row for full scorecard.',
        render: (h) => `<span class="cell-primary">${esc(h.hospital_name)}</span><span class="cell-sub">${esc(h.lhn || '')}${h.lhn && h.peer_group ? ' · ' : ''}${esc(h.peer_group || '')}</span>`,
      },
      {
        key: 'state',
        label: 'State',
        defaultDir: 'asc',
        cls: 'cell-mono',
        tip: 'Australian state or territory.',
        render: (h) => esc(h.state),
      },
      {
        key: 'total_admissions',
        label: 'Admissions/yr',
        num: true,
        tip: 'Total annual inpatient admissions (AIHW MYH0024).',
        render: (h) => (h.total_admissions != null ? fmtInt(h.total_admissions) : '—'),
      },
      {
        key: 'staph_rate_per_10k',
        label: 'Golden Staph',
        num: true,
        tip: 'Healthcare-associated Staphylococcus aureus bloodstream infections per 10,000 patient bed-days (AIHW MYH0023). Lower is safer; national benchmark is ≤1.0.',
        cellClass: (h) => (h.staph_rate_per_10k != null ? (h.staph_rate_per_10k > 1.0 ? 'cell-bad' : h.staph_rate_per_10k <= 0.5 ? 'cell-good' : '') : ''),
        render: (h) => (h.staph_rate_per_10k != null ? fmtDec(h.staph_rate_per_10k, 2) : '—'),
      },
      {
        key: 'hand_hygiene_pct',
        label: 'Hand Hygiene',
        num: true,
        defaultDir: 'asc',
        tip: 'Audited staff hand hygiene compliance rate across observed clinical moments (AIHW MYH0019). National benchmark is ≥80%.',
        cellClass: (h) => (h.hand_hygiene_pct != null ? (h.hand_hygiene_pct < 80 ? 'cell-bad' : h.hand_hygiene_pct >= 90 ? 'cell-good' : '') : ''),
        render: (h) => fmtPct(h.hand_hygiene_pct, 1),
      },
      {
        key: 'cost_per_nwau_aud',
        label: 'Cost / NWAU',
        num: true,
        tip: 'Average hospital cost per National Weighted Activity Unit (AIHW MYH0032) — a complexity-adjusted measure of how efficiently a hospital delivers acute care.',
        render: (h) => (h.cost_per_nwau_aud != null ? fmtAud(h.cost_per_nwau_aud) : '—'),
      },
      {
        key: 'private_patient_pct',
        label: 'Private %',
        num: true,
        tip: 'Share of acute admitted patients in this public hospital treated using private health insurance (AIHW MYH0033).',
        render: (h) => fmtPct(h.private_patient_pct, 0),
      },
    ],
  },
};

function renderHeader() {
  const thead = document.getElementById('health-thead');
  if (!thead) return;
  const spec = VIEWS[state.view];
  thead.innerHTML = `<tr>${spec.cols
    .map((c) => {
      const active = state.sort.sortKey === c.key;
      const arrow = active ? (state.sort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      const ariaSort = active ? ` aria-sort="${state.sort.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0"${ariaSort}>${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;

  thead.querySelectorAll('th[data-sort]').forEach((th) => {
    const toggle = () => {
      const k = th.dataset.sort;
      if (state.sort.sortKey === k) {
        state.sort.sortDir = state.sort.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sort.sortKey = k;
        state.sort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderHeader();
      renderHospitals();
    };
    th.addEventListener('click', toggle);
    th.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}

function renderDrawerHtml(h) {
  return `<div class="hosp-drawer-grid">
    <div>
      <div class="ql-d-head">Hospital Size &amp; Activity</div>
      <dl>
        <dt>Total Admissions / yr</dt><dd>${h.total_admissions != null ? fmtInt(h.total_admissions) : '—'}</dd>
        <dt>Emergency Visits / yr</dt><dd>${h.ed_presentations != null ? fmtInt(h.ed_presentations) : '—'}</dd>
        <dt>Elective Surgeries / yr</dt><dd>${h.elective_surgeries != null ? fmtInt(h.elective_surgeries) : '—'}</dd>
        <dt>Emergency Surgeries / yr</dt><dd>${h.emergency_surgeries != null ? fmtInt(h.emergency_surgeries) : '—'}</dd>
        <dt>Private Patients Share</dt><dd>${fmtPct(h.private_patient_pct, 0)}</dd>
      </dl>
    </div>
    <div>
      <div class="ql-d-head">Emergency Department Throughput</div>
      <dl>
        <dt>Departed within 4 hours</dt><dd>${fmtPct(h.ed_within_4h_pct, 0)}</dd>
        <dt>Admitted to ward ≤4h</dt><dd>${fmtPct(h.ed_admitted_within_4h_pct, 0)}</dd>
        <dt>Median ED stay (50%)</dt><dd>${h.ed_median_mins != null ? `${fmtInt(h.ed_median_mins)}m (${(h.ed_median_mins / 60).toFixed(1)}h)` : '—'}</dd>
        <dt>90th-percentile ED stay</dt><dd>${h.ed_p90_mins != null ? `${fmtInt(h.ed_p90_mins)}m (${(h.ed_p90_mins / 60).toFixed(1)}h)` : '—'}</dd>
        <dt>AIHW Hospital Code</dt><dd>${esc(h.hospital_code)}</dd>
      </dl>
    </div>
    <div>
      <div class="ql-d-head">Surgery Waits &amp; Clinical Safety</div>
      <dl>
        <dt>Cat 1 Urgent (≤30d)</dt><dd>${fmtDays(h.es_urgent_median_days)} · ${fmtPct(h.es_urgent_within_time_pct, 0)} on time</dd>
        <dt>Cat 2 Semi-urgent (≤90d)</dt><dd>${fmtDays(h.es_semiurgent_median_days)} · ${fmtPct(h.es_semiurgent_within_time_pct, 0)} on time</dd>
        <dt>Cat 3 Non-urgent (≤365d)</dt><dd>${fmtDays(h.es_median_days)} · ${fmtPct(h.es_over_365d_pct, 0)} &gt;1yr</dd>
        <dt>Golden Staph (per 10k days)</dt><dd>${h.staph_rate_per_10k != null ? fmtDec(h.staph_rate_per_10k, 2) : '—'}</dd>
        <dt>Hand Hygiene · Cost/NWAU</dt><dd>${fmtPct(h.hand_hygiene_pct, 1)} · ${h.cost_per_nwau_aud != null ? fmtAud(h.cost_per_nwau_aud) : '—'}</dd>
      </dl>
    </div>
  </div>`;
}

function renderHospitals() {
  if (!data?.hospitals) return;
  const spec = VIEWS[state.view];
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
  tbody.innerHTML = '';
  sorted.slice(0, 200).forEach((h) => {
    const tr = document.createElement('tr');
    tr.className = 'is-clickable';
    tr.innerHTML = spec.cols
      .map((c) => {
        const dyn = c.cellClass ? c.cellClass(h) : '';
        const cls = [c.num ? 'num' : '', c.cls || '', dyn].filter(Boolean).join(' ');
        return `<td${cls ? ` class="${cls}"` : ''}>${c.render(h)}</td>`;
      })
      .join('');
    tr.addEventListener('click', () => {
      state.expandedCode = state.expandedCode === h.hospital_code ? null : h.hospital_code;
      renderHospitals();
    });
    tbody.appendChild(tr);

    if (state.expandedCode === h.hospital_code) {
      const dtr = document.createElement('tr');
      dtr.className = 'drawer-row';
      dtr.innerHTML = `<td colspan="${spec.cols.length}">${renderDrawerHtml(h)}</td>`;
      tbody.appendChild(dtr);
    }
  });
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

  document.querySelectorAll('[data-hview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.hview;
      if (!VIEWS[next]) return;
      state.view = next;
      state.sort = { ...VIEWS[next].defaultSort };
      document.querySelectorAll('[data-hview]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderHeader();
      renderHospitals();
    });
  });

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

  renderHeader();

  try {
    data = await fetchJson('aushealth/aushealth_index.json');
    const t = data.totals || {};
    const worst = (data.worst_10_ed_4h || [])[0];
    setText('health-updated', fmtDate(data.built_at));
    setText('kpi-he-total', fmtInt(t.hospitals_with_metrics));
    setText(
      'kpi-he-total-sub',
      t.total_admissions
        ? `${(t.total_admissions / 1e6).toFixed(2)}M admissions · ${(t.total_ed_presentations / 1e6).toFixed(2)}M ED visits/yr`
        : `${fmtInt(t.hospitals_with_ed_4h)} with ED 4h · ${fmtInt(t.hospitals_with_elective_surgery)} with elective surgery`
    );
    setText('kpi-he-ed', fmtPct(t.median_ed_within_4h_pct));
    setText('kpi-he-ed-sub', `National median across ${fmtInt(t.hospitals_with_ed_4h)} EDs`);
    setText('kpi-he-worst', worst ? fmtPct(worst.ed_within_4h_pct, 0) : '—');
    setText('kpi-he-worst-sub', worst ? `${worst.hospital_name} (${worst.state}) — lowest major ED rate` : '');
    setText('kpi-he-surg', t.median_es_wait_days ? `${fmtInt(t.median_es_wait_days)} days` : '—');
    setText(
      'kpi-he-surg-sub',
      t.total_elective_surgeries
        ? `${fmtInt(t.total_elective_surgeries)} elective surgeries/yr · ${fmtInt(t.hospitals_with_elective_surgery)} hospitals`
        : `Median Cat 3 non-urgent wait across ${fmtInt(t.procedure_rows)} procedure rows`
    );
    setText('tick-health', fmtPct(t.median_ed_within_4h_pct));

    const f1 = document.getElementById('health-find-1');
    if (f1 && worst) {
      const p90 = worst.ed_p90_mins ? ` (1 in 10 waited ${(worst.ed_p90_mins / 60).toFixed(1)}+ hrs)` : '';
      f1.innerHTML = `<strong>${esc(worst.hospital_name)} (${esc(worst.state)})</strong> completed just <strong>${fmtPct(worst.ed_within_4h_pct, 0)}</strong> of ED visits within 4 hours${p90}.`;
    }
    const withBed = (data.hospitals || []).filter(
      (h) => h.ed_admitted_within_4h_pct !== null && h.ed_admitted_within_4h_pct !== undefined
    );
    const majorBed = withBed.filter((h) => /principal|major/i.test(h.peer_group || ''));
    const worstBed = [...(majorBed.length ? majorBed : withBed)].sort(
      (a, b) => a.ed_admitted_within_4h_pct - b.ed_admitted_within_4h_pct
    )[0];
    const f2 = document.getElementById('health-find-2');
    if (f2 && worstBed) {
      f2.innerHTML = `<strong>${esc(worstBed.hospital_name)} (${esc(worstBed.state)})</strong> admitted only <strong>${fmtPct(worstBed.ed_admitted_within_4h_pct, 0)}</strong> of patients needing a ward bed within 4 hours (${worstBed.ed_presentations ? `${fmtInt(worstBed.ed_presentations)} ED visits/yr` : 'major public hospital'}).`;
    }
    const procItems = Object.entries(data.procedures_summary || {}).map(([name, v]) => ({ name, ...v })).sort((a, b) => (b.median_days || 0) - (a.median_days || 0));
    const f3 = document.getElementById('health-find-3');
    if (f3 && procItems[0]) {
      f3.innerHTML = `<strong>${esc(procItems[0].name)}</strong> has the longest national median wait at <strong>${fmtInt(procItems[0].median_days)} days</strong> (up to <strong>${fmtInt(procItems[0].longest_wait_days)}d</strong> at peak hospital).`;
    }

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

  loadBulkBilling();
}

let bbData = null;
const bbState = {
  mode: 'all',
  stateFilter: '',
  search: '',
  sortKey: 'rate_latest_pct',
  sortDir: 'asc',
};

function renderBulkBilling() {
  const tbody = document.getElementById('bb-tbody');
  if (!tbody || !bbData) return;
  const all = bbData.lgas || [];
  const q = bbState.search.trim().toLowerCase();
  const filtered = all.filter((l) => {
    if (bbState.stateFilter && l.state !== bbState.stateFilter) return false;
    if (bbState.mode === 'deserts' && !((l.bb_services_12m || 0) >= 20000 && l.rate_latest_pct < 65)) return false;
    if (bbState.mode === 'jumpers' && !((l.bb_services_12m || 0) >= 20000 && (l.delta_12m_pp || 0) >= 10)) return false;
    if (q && !`${l.lga} ${l.state} ${l.code}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const sorted = sortBy(filtered, bbState.sortKey, bbState.sortDir);
  setText('bb-count', `Showing ${fmtInt(sorted.length)} of ${fmtInt(all.length)} councils`);

  if (!sorted.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--ink-muted)">No councils match this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted
    .map((l) => {
      const rateCls = l.rate_latest_pct < 65 ? 'cell-bad' : l.rate_latest_pct >= 90 ? 'cell-good' : '';
      const dCls = l.delta_12m_pp != null ? (l.delta_12m_pp >= 10 ? 'cell-good' : l.delta_12m_pp < 2 ? 'cell-bad' : '') : '';
      const dStr = l.delta_12m_pp != null ? `${l.delta_12m_pp >= 0 ? '+' : ''}${fmtDec(l.delta_12m_pp, 1)} pp` : '—';
      return `<tr>
        <td>
          <span class="cell-primary">${esc(l.lga)}</span>
          <span class="cell-sub">${esc(l.state)} · LGA ${esc(l.code)}${l.rate_2021_pct != null ? ` · Jun 2021 peak: ${fmtPct(l.rate_2021_pct, 1)}` : ''}</span>
        </td>
        <td class="num cell-mono ${rateCls}"><strong>${fmtPct(l.rate_latest_pct, 1)}</strong></td>
        <td class="num cell-mono">${fmtPct(l.rate_oct25_pct, 1)}</td>
        <td class="num cell-mono ${dCls}"><strong>${dStr}</strong></td>
        <td class="num cell-mono">${fmtPct(l.rate_16_64_pct, 1)}</td>
        <td class="num cell-mono">${fmtInt(l.bb_services_12m)}</td>
      </tr>`;
    })
    .join('');
}

async function loadBulkBilling() {
  document.querySelectorAll('[data-bb-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bbState.mode = btn.dataset.bbMode;
      if (bbState.mode === 'jumpers') {
        bbState.sortKey = 'delta_12m_pp';
        bbState.sortDir = 'desc';
      } else {
        bbState.sortKey = 'rate_latest_pct';
        bbState.sortDir = 'asc';
      }
      document.querySelectorAll('[data-bb-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderBulkBilling();
    });
  });
  document.getElementById('bb-search')?.addEventListener('input', (e) => {
    bbState.search = e.target.value;
    renderBulkBilling();
  });
  document.getElementById('bb-state')?.addEventListener('change', (e) => {
    bbState.stateFilter = e.target.value;
    renderBulkBilling();
  });

  const table = document.getElementById('bb-table');
  const ths = table ? Array.from(table.querySelectorAll('thead th[data-sort]')) : [];
  const paintSort = () => {
    ths.forEach((th) => {
      const k = th.dataset.sort;
      const base = th.dataset.baseLabel || th.textContent.replace(/[▲▼]\s*$/, '').trim();
      th.dataset.baseLabel = base;
      if (k === bbState.sortKey) {
        th.textContent = `${base} ${bbState.sortDir === 'asc' ? '▲' : '▼'}`;
        th.setAttribute('aria-sort', bbState.sortDir === 'asc' ? 'ascending' : 'descending');
      } else {
        th.textContent = base;
        th.removeAttribute('aria-sort');
      }
    });
  };
  ths.forEach((th) => {
    th.classList.add('is-sortable');
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (bbState.sortKey === k) {
        bbState.sortDir = bbState.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        bbState.sortKey = k;
        bbState.sortDir = th.dataset.defaultDir || 'desc';
      }
      paintSort();
      renderBulkBilling();
    });
  });
  paintSort();

  try {
    bbData = await fetchJson('aushealth/medicare_bulk_billing.json');
    const s = bbData.summary || {};
    setText('kpi-bb-rate', fmtPct(s.latest_rate_pct, 1));
    setText('kpi-bb-rate-sub', `Up +${fmtDec(s.delta_12m_pp, 1)} pp vs Oct 2025 (${fmtPct(s.pre_reform_rate_pct, 1)})`);
    setText('kpi-bb-adult', fmtPct(s.adult_16_64_latest_pct, 1));
    setText('kpi-bb-adult-sub', `Up +${fmtDec(s.adult_16_64_delta_pp, 1)} pp vs Oct 2025 (${fmtPct(s.adult_16_64_oct25_pct, 1)})`);
    setText('kpi-bb-inc', `+${fmtAud(s.added_incentive_12m_aud)}`);
    setText('kpi-bb-inc-sub', `${fmtAud(s.pre_12m_incentive_aud)} → ${fmtAud(s.post_12m_incentive_aud)} (+${fmtDec(s.added_bb_services_12m / 1e6, 2)}M visits)`);
    setText('kpi-bb-marg', `A$${fmtDec(s.incentive_per_added_bb_visit_aud, 2)}`);
    setText('kpi-bb-marg-sub', `${fmtInt(s.lgas_tracked)} councils · ${fmtInt(s.major_lgas_under_65_pct)} major deserts (<65%)`);

    const states = [...new Set((bbData.lgas || []).map((l) => l.state).filter(Boolean))].sort();
    const sel = document.getElementById('bb-state');
    if (sel) sel.innerHTML = `<option value="">All states</option>` + states.map((st) => `<option value="${esc(st)}">${esc(st)}</option>`).join('');
    renderBulkBilling();
  } catch (err) {
    const tbody = document.getElementById('bb-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load AIHW Bulk Billing feed: ${esc(err.message)}</td></tr>`;
    setText('bb-count', 'Unavailable');
  }
}

let ndisData = null;
const ndisState = {
  view: 'districts',
  search: '',
  sortKey: 'util_pct',
  sortDir: 'asc',
};

const NDIS_VIEWS = {
  districts: {
    unit: 'Service Districts',
    defaultSort: 'util_pct',
    defaultDir: 'asc',
    cols: [
      { key: 'district', label: 'NDIS Service District & State', dir: 'asc', tip: 'Official NDIA Service District (30 September 2026).' },
      { key: 'util_pct', label: 'Utilisation %', num: true, dir: 'asc', tip: 'Share of committed plan budgets actually spent — low rates signal thin regional/remote provider markets.' },
      { key: 'participants', label: 'Participants', num: true, tip: 'Active NDIS participants as at 30 September 2026.' },
      { key: 'avg_budget_aud', label: 'Avg Plan', num: true, tip: 'Average annualised committed support budget per participant.' },
      { key: 'unspent_aud', label: 'Est. Unspent / yr', num: true, tip: 'Estimated annualised committed plan budget left unspent in this district.' },
    ],
  },
  lgas: {
    unit: 'Australian LGAs',
    defaultSort: 'participants',
    defaultDir: 'desc',
    cols: [
      { key: 'lga', label: 'Council (LGA), State & District', dir: 'asc', tip: 'Local Government Area with ≥50 active NDIS participants (30 September 2026).' },
      { key: 'participants', label: 'Sep 2026', num: true, tip: 'Active NDIS participants in this LGA as at 30 September 2026.' },
      { key: 'participants_dec21', label: 'Dec 2021', num: true, tip: 'Active NDIS participants in this LGA in December 2021 (20 quarters earlier).' },
      { key: 'growth_5yr_pct', label: '5-Yr Growth', num: true, tip: 'Percentage growth in active NDIS participants from Dec 2021 to Sep 2026.' },
      { key: 'district_util_pct', label: 'District Util %', num: true, dir: 'asc', tip: 'Plan budget utilisation rate for this council’s enclosing NDIS Service District.' },
    ],
  },
  disabilities: {
    unit: 'disability groups',
    defaultSort: 'committed_aud',
    defaultDir: 'desc',
    cols: [
      { key: 'disability', label: 'Primary Disability Group', dir: 'asc', tip: 'Official NDIA primary disability classification (30 September 2026).' },
      { key: 'participants', label: 'Participants', num: true, tip: 'Active NDIS participants with this primary disability.' },
      { key: 'avg_budget_aud', label: 'Avg Plan', num: true, tip: 'Average annualised committed support budget per participant.' },
      { key: 'committed_aud', label: 'Total Committed', num: true, tip: 'Total annualised committed plan budgets (participants × average plan).' },
      { key: 'util_pct', label: 'Utilisation %', num: true, tip: 'Share of committed plan budgets utilised by this disability group.' },
    ],
  },
  ages: {
    unit: 'age bands',
    defaultSort: 'committed_aud',
    defaultDir: 'desc',
    cols: [
      { key: 'age_band', label: 'Participant Age Band', dir: 'asc', tip: 'Official NDIA participant age cohort (30 September 2026).' },
      { key: 'participants', label: 'Participants', num: true, tip: 'Active NDIS participants in this age band.' },
      { key: 'participant_share_pct', label: '% of People', num: true, tip: 'Share of all 792,304 active NDIS participants.' },
      { key: 'avg_budget_aud', label: 'Avg Plan', num: true, tip: 'Average annualised committed support budget per participant.' },
      { key: 'committed_aud', label: 'Total Committed', num: true, tip: 'Total annualised committed plan budgets for this age cohort.' },
    ],
  },
};

function renderNdis() {
  const thead = document.getElementById('ndis-thead');
  const tbody = document.getElementById('ndis-tbody');
  if (!thead || !tbody) return;
  if (!ndisData) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--ink-muted)">Loading NDIS September 2026 dataset…</td></tr>';
    return;
  }

  const cfg = NDIS_VIEWS[ndisState.view] || NDIS_VIEWS.districts;
  let raw = [];
  if (ndisState.view === 'districts') raw = ndisData.districts || [];
  else if (ndisState.view === 'lgas') raw = ndisData.lgas || [];
  else if (ndisState.view === 'disabilities') raw = ndisData.disabilities || [];
  else raw = ndisData.age_bands || [];

  const q = ndisState.search.trim().toLowerCase();
  const filtered = q
    ? raw.filter((r) => `${r.district || ''} ${r.lga || ''} ${r.state || ''} ${r.disability || ''} ${r.age_band || ''}`.toLowerCase().includes(q))
    : raw;
  const rows = sortBy(filtered, ndisState.sortKey, ndisState.sortDir);
  setText('ndis-count', `Showing ${fmtInt(Math.min(rows.length, 250))} of ${fmtInt(filtered.length)} ${cfg.unit}`);

  thead.innerHTML = `<tr>${cfg.cols
    .map((c) => {
      const isActive = ndisState.sortKey === c.key;
      const arrow = isActive ? (ndisState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      const sortAttr = isActive ? ` aria-sort="${ndisState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-ndis-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;

  thead.querySelectorAll('th[data-ndis-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.ndisSort;
      if (ndisState.sortKey === k) {
        ndisState.sortDir = ndisState.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        ndisState.sortKey = k;
        ndisState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderNdis();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cfg.cols.length}" style="color:var(--ink-muted)">No matching records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .slice(0, 250)
    .map((r) => {
      if (ndisState.view === 'districts') {
        const uCls = r.util_pct != null && r.util_pct < 65 ? 'color:var(--bad);font-weight:700' : r.util_pct >= 78 ? 'color:var(--good);font-weight:700' : '';
        return `<tr>
          <td><span class="cell-primary">${esc(r.district)}</span><span class="cell-sub">${esc(r.state)} · Committed ${fmtAud(r.committed_aud)}</span></td>
          <td class="num cell-mono" style="${uCls}">${r.util_pct != null ? fmtPct(r.util_pct, 0) : '—'}</td>
          <td class="num cell-mono">${fmtInt(r.participants)}</td>
          <td class="num cell-mono">${fmtAud(r.avg_budget_aud)}</td>
          <td class="num cell-mono" style="color:var(--ink-muted)">${r.unspent_aud != null ? fmtAud(r.unspent_aud) : '—'}</td>
        </tr>`;
      }
      if (ndisState.view === 'lgas') {
        const gCls = r.growth_5yr_pct != null && r.growth_5yr_pct >= 80 ? 'color:var(--bad);font-weight:700' : '';
        return `<tr>
          <td><span class="cell-primary">${esc(r.lga)}</span><span class="cell-sub">${esc(r.state)} · ${esc(r.district)}</span></td>
          <td class="num cell-mono"><strong>${fmtInt(r.participants)}</strong></td>
          <td class="num cell-mono" style="color:var(--ink-muted)">${r.participants_dec21 != null ? fmtInt(r.participants_dec21) : '—'}</td>
          <td class="num cell-mono" style="${gCls}">${r.growth_5yr_pct != null ? `+${fmtDec(r.growth_5yr_pct, 1)}%` : '—'}</td>
          <td class="num cell-mono">${r.district_util_pct != null ? fmtPct(r.district_util_pct, 0) : '—'}</td>
        </tr>`;
      }
      if (ndisState.view === 'disabilities') {
        return `<tr>
          <td><span class="cell-primary">${esc(r.disability)}</span><span class="cell-sub">${fmtPct(r.participant_share_pct, 1)} of participants · ${fmtPct(r.budget_share_pct, 1)} of budgets</span></td>
          <td class="num cell-mono">${fmtInt(r.participants)}</td>
          <td class="num cell-mono">${fmtAud(r.avg_budget_aud)}</td>
          <td class="num cell-mono"><strong>${fmtAud(r.committed_aud)}</strong></td>
          <td class="num cell-mono">${r.util_pct != null ? fmtPct(r.util_pct, 0) : '—'}</td>
        </tr>`;
      }
      return `<tr>
        <td><span class="cell-primary">${esc(r.age_band)}</span><span class="cell-sub">${fmtPct(r.budget_share_pct, 1)} of committed budgets</span></td>
        <td class="num cell-mono">${fmtInt(r.participants)}</td>
        <td class="num cell-mono">${fmtPct(r.participant_share_pct, 1)}</td>
        <td class="num cell-mono">${fmtAud(r.avg_budget_aud)}</td>
        <td class="num cell-mono"><strong>${fmtAud(r.committed_aud)}</strong></td>
      </tr>`;
    })
    .join('');
}

async function bootNdis() {
  document.querySelectorAll('[data-ndis-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nv = btn.dataset.ndisView;
      if (!NDIS_VIEWS[nv]) return;
      ndisState.view = nv;
      ndisState.sortKey = NDIS_VIEWS[nv].defaultSort;
      ndisState.sortDir = NDIS_VIEWS[nv].defaultDir || 'desc';
      document.querySelectorAll('[data-ndis-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderNdis();
    });
  });
  document.getElementById('ndis-search')?.addEventListener('input', (e) => {
    ndisState.search = e.target.value;
    renderNdis();
  });

  try {
    ndisData = await fetchJson('aushealth/ndis_index.json');
    const s = ndisData.summary || {};
    setText('kpi-ndis-ppl', fmtInt(s.active_participants));
    setText('kpi-ndis-ppl-sub', `+${fmtDec(s.growth_since_dec21_pct, 1)}% since Dec 2021 (${ndisData.report_label || 'Sep 2026'})`);
    setText('kpi-ndis-bud', fmtAud(s.total_committed_aud));
    setText('kpi-ndis-bud-sub', `Avg ${fmtAud(s.avg_plan_budget_aud)} · ~${fmtAud(s.est_annual_spend_aud)} spent (${fmtPct(s.utilisation_pct, 0)})`);
    setText('kpi-ndis-kids', fmtPct(s.kids_0_14_share_pct, 1));
    setText('kpi-ndis-kids-sub', `${fmtInt(s.kids_0_14_participants)} children 0–14 · Autism+DD ${fmtPct(s.autism_dd_share_pct, 1)}`);
    setText('kpi-ndis-gap', `${fmtDec(s.util_gap_pp, 0)} pp`);
    setText('kpi-ndis-gap-sub', `${s.lowest_util_district} (${fmtPct(s.lowest_util_pct, 0)}) vs ${s.highest_util_district} (${fmtPct(s.highest_util_pct, 0)})`);
    renderNdis();
  } catch (err) {
    const tbody = document.getElementById('ndis-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load NDIS feed: ${esc(err.message)}</td></tr>`;
    setText('ndis-count', 'Unavailable');
  }
}

let pbsData = null;
const pbsState = {
  view: 'drugs',
  search: '',
  sortKey: 'govt_aud',
  sortDir: 'desc',
};

const PBS_VIEWS = {
  drugs: {
    unit: 'PBS medicines',
    defaultSort: 'govt_aud',
    cols: [
      { key: 'drug', label: 'Medicine, Brand Note & ATC Class', dir: 'asc', tip: 'Official PBS generic drug name, brand context, and WHO ATC therapeutic class (FY 2025–26).' },
      { key: 'govt_aud', label: 'Taxpayer Cost', num: true, tip: 'Published PBS Government Contribution (FY 2025–26 list price prior to confidential SPA rebates).' },
      { key: 'yoy_govt_pct', label: 'YoY %', num: true, tip: 'Year-on-year percentage change in published government cost vs FY 2024–25.' },
      { key: 'scripts', label: 'Scripts', num: true, tip: 'Total subsidised prescriptions dispensed during FY 2025–26.' },
      { key: 'govt_per_script', label: 'Govt / Script', num: true, tip: 'Average published taxpayer cost per prescription.' },
    ],
  },
  surgers: {
    unit: 'fastest dollar surgers',
    defaultSort: 'yoy_govt_aud',
    cols: [
      { key: 'drug', label: 'Medicine & Clinical Use', dir: 'asc', tip: 'Medicines with the largest absolute dollar increase in published PBS taxpayer outlays from FY 2024–25 to FY 2025–26.' },
      { key: 'yoy_govt_aud', label: '+YoY Dollar Jump', num: true, tip: 'One-year increase in published taxpayer spending (FY 2025–26 minus FY 2024–25).' },
      { key: 'yoy_govt_pct', label: 'YoY %', num: true, tip: 'One-year percentage growth rate.' },
      { key: 'govt_aud', label: 'FY 2025–26 Total', num: true, tip: 'Total FY 2025–26 published government cost.' },
      { key: 'scripts', label: 'Scripts', num: true, tip: 'Total FY 2025–26 prescriptions dispensed.' },
    ],
  },
  atc: {
    unit: 'WHO ATC therapeutic classes',
    defaultSort: 'govt_aud',
    cols: [
      { key: 'name', label: 'WHO ATC Therapeutic Class', dir: 'asc', tip: 'Anatomical Therapeutic Chemical Level-1 drug category.' },
      { key: 'govt_aud', label: 'Taxpayer Cost', num: true, tip: 'Published FY 2025–26 PBS government contribution across all medicines in this class.' },
      { key: 'share_pct', label: 'Share of PBS', num: true, tip: 'Percentage of Australia’s A$14.17B published PBS taxpayer spend.' },
      { key: 'scripts', label: 'Total Scripts', num: true, tip: 'Total prescriptions dispensed in FY 2025–26.' },
      { key: 'avg_per_script', label: 'Avg / Script', num: true, tip: 'Average published taxpayer cost per script across this class.' },
    ],
  },
};

function renderPbs() {
  const thead = document.getElementById('pbs-thead');
  const tbody = document.getElementById('pbs-tbody');
  if (!thead || !tbody) return;
  if (!pbsData) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--ink-muted)">Loading PBS FY 2025–26 Date of Supply dataset…</td></tr>';
    return;
  }

  const cfg = PBS_VIEWS[pbsState.view] || PBS_VIEWS.drugs;
  let raw = [];
  if (pbsState.view === 'drugs') raw = pbsData.top_drugs || [];
  else if (pbsState.view === 'surgers') raw = pbsData.fastest_surgers || [];
  else raw = pbsData.atc_classes || [];

  const q = pbsState.search.trim().toLowerCase();
  const filtered = q
    ? raw.filter((r) => `${r.drug || ''} ${r.note || ''} ${r.atc || ''} ${r.atc_group || ''} ${r.name || ''}`.toLowerCase().includes(q))
    : raw;
  const rows = sortBy(filtered, pbsState.sortKey, pbsState.sortDir);
  setText('pbs-count', `Showing ${fmtInt(rows.length)} of ${fmtInt(raw.length)} ${cfg.unit}`);

  thead.innerHTML = `<tr>${cfg.cols
    .map((c) => {
      const isActive = pbsState.sortKey === c.key;
      const arrow = isActive ? (pbsState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      const sortAttr = isActive ? ` aria-sort="${pbsState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-pbs-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;

  thead.querySelectorAll('th[data-pbs-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.pbsSort;
      if (pbsState.sortKey === k) pbsState.sortDir = pbsState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        pbsState.sortKey = k;
        pbsState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderPbs();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cfg.cols.length}" style="color:var(--ink-muted)">No matching PBS medicines found.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((r) => {
      if (pbsState.view === 'atc') {
        return `<tr>
          <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">ATC Class ${esc(r.code)} · Patient co-pays ${fmtAud(r.pat_aud)}</span></td>
          <td class="num cell-mono"><strong>${fmtAud(r.govt_aud)}</strong></td>
          <td class="num cell-mono">${fmtPct(r.share_pct, 1)}</td>
          <td class="num cell-mono">${fmtInt(r.scripts)}</td>
          <td class="num cell-mono">${fmtAud(r.avg_per_script)}</td>
        </tr>`;
      }
      const yTxt = r.yoy_govt_pct != null ? `${r.yoy_govt_pct >= 0 ? '+' : ''}${fmtDec(r.yoy_govt_pct, 1)}%` : '—';
      const yCls = r.yoy_govt_pct >= 25 ? 'color:var(--bad);font-weight:700' : '';
      const sub = [r.note, r.atc ? `ATC ${r.atc}` : '', r.atc_group].filter(Boolean).join(' · ');
      if (pbsState.view === 'surgers') {
        return `<tr>
          <td><span class="cell-primary">${esc(r.drug)}</span><span class="cell-sub">${esc(sub)}</span></td>
          <td class="num cell-mono" style="color:var(--bad)"><strong>+${fmtAud(r.yoy_govt_aud)}</strong></td>
          <td class="num cell-mono" style="${yCls}">${yTxt}</td>
          <td class="num cell-mono">${fmtAud(r.govt_aud)}</td>
          <td class="num cell-mono">${fmtInt(r.scripts)}</td>
        </tr>`;
      }
      return `<tr>
        <td><span class="cell-primary">${esc(r.drug)}</span><span class="cell-sub">${esc(sub)}</span></td>
        <td class="num cell-mono"><strong>${fmtAud(r.govt_aud)}</strong></td>
        <td class="num cell-mono" style="${yCls}">${yTxt}</td>
        <td class="num cell-mono">${fmtInt(r.scripts)}</td>
        <td class="num cell-mono" style="${r.govt_per_script >= 3000 ? 'color:var(--bad);font-weight:700' : ''}">${fmtAud(r.govt_per_script)}</td>
      </tr>`;
    })
    .join('');
}

async function bootPbs() {
  document.querySelectorAll('[data-pbs-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nv = btn.dataset.pbsView;
      if (!PBS_VIEWS[nv]) return;
      pbsState.view = nv;
      pbsState.sortKey = PBS_VIEWS[nv].defaultSort;
      pbsState.sortDir = 'desc';
      document.querySelectorAll('[data-pbs-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPbs();
    });
  });
  document.getElementById('pbs-search')?.addEventListener('input', (e) => {
    pbsState.search = e.target.value;
    renderPbs();
  });

  try {
    pbsData = await fetchJson('aushealth/pbs_drugs.json');
    const s = pbsData.summary || {};
    setText('kpi-pbs-govt', fmtAud(s.govt_cost_aud));
    setText('kpi-pbs-govt-sub', `+${fmtDec(s.yoy_govt_pct, 1)}% YoY · +${fmtAud(s.patient_contrib_aud)} patient co-pays`);
    setText('kpi-pbs-scripts', `${fmtDec(s.total_scripts / 1e6, 1)}M`);
    setText('kpi-pbs-scripts-sub', `Across ${fmtInt(s.unique_drugs)} drugs (avg A$${fmtDec(s.avg_govt_per_script, 2)}/script)`);
    setText('kpi-pbs-high', fmtPct(s.ultra_high_cost_share_pct, 1));
    setText('kpi-pbs-high-sub', `${fmtInt(s.ultra_high_cost_drugs_n)} drugs ≥A$3k/script take ${fmtAud(s.ultra_high_cost_aud)}`);
    setText('kpi-pbs-adhd', `${fmtDec(s.adhd_scripts / 1e6, 2)}M`);
    setText('kpi-pbs-adhd-sub', `ADHD scripts (+${fmtDec(s.adhd_yoy_scripts_pct, 1)}% YoY) · Semaglutide ${fmtDec(s.semaglutide_scripts / 1e6, 2)}M`);
    renderPbs();
  } catch (err) {
    const tbody = document.getElementById('pbs-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load PBS dataset: ${esc(err.message)}</td></tr>`;
    setText('pbs-count', 'Unavailable');
  }
}

boot();
bootNdis();
bootPbs();

// --- Tab 6: Private Health Insurance & Medical Gaps (APRA Sep 2026 x AIHW) ---
let phiData = null;
const phiState = { view: 'states', search: '' };

function renderPhi() {
  const thead = document.getElementById('phi-thead');
  const tbody = document.getElementById('phi-tbody');
  if (!thead || !tbody || !phiData) return;
  const q = phiState.search.trim().toLowerCase();

  if (phiState.view === 'states') {
    const rows = (phiData.states || []).filter((r) => !q || String(r.state || '').toLowerCase().includes(q));
    setText('phi-count', `Showing ${rows.length} states/territories (APRA Sep 2026 × AIHW Public Hospitals)`);
    thead.innerHTML = `<tr>
      <th data-tip="Australian state or territory.">State</th>
      <th class="num" data-tip="Share of state population with private hospital treatment cover (APRA Sep 2026).">Hospital Cover %</th>
      <th class="num" data-tip="Share of private hospital policies with reduced cover or lifetime exclusions (APRA Sep 2026).">Excluded / Reduced</th>
      <th class="num" data-tip="Patient out-of-pocket medical gap dollars as a % of total in-hospital specialist charges (YE Sep 2026).">Gap OOP %</th>
      <th class="num" data-tip="Total in-hospital specialist out-of-pocket gap fees paid by insured patients (YE Sep 2026) and average per service.">Total OOP (Avg)</th>
      <th class="num" data-tip="Share of insured in-hospital medical services billed under a No Gap Agreement (A$0 OOP).">No-Gap %</th>
      <th class="num" data-tip="Median public hospital elective surgery wait (days) across reporting AIHW public hospitals in this state.">AIHW Public Wait</th>
    </tr>`;
    tbody.innerHTML = rows
      .map(
        (r) => `<tr>
        <td><span class="cell-primary">${esc(r.state)}</span><span class="cell-sub">${fmtDec(r.insured_k, 0)}k insured · ${fmtDec(r.services_m, 2)}M services</span></td>
        <td class="num cell-mono"><strong>${fmtPct(r.coverage_pct, 1)}</strong></td>
        <td class="num cell-mono" style="${(r.restricted_excl_pct || 0) >= 75 ? 'color:var(--bad);font-weight:700' : ''}">${fmtPct(r.restricted_excl_pct, 1)}</td>
        <td class="num cell-mono" style="${(r.oop_share_pct || 0) >= 22 ? 'color:var(--bad);font-weight:700' : (r.oop_share_pct || 99) <= 16 ? 'color:var(--good);font-weight:700' : ''}"><strong>${fmtPct(r.oop_share_pct, 1)}</strong></td>
        <td class="num cell-mono">A$${fmtDec(r.oop_m, 1)}M <span class="cell-sub">A$${fmtDec(r.avg_oop_aud, 1)}/serv</span></td>
        <td class="num cell-mono">${fmtPct(r.no_gap_pct, 1)}</td>
        <td class="num cell-mono">${r.aihw_public_es_median_days != null ? `${fmtInt(r.aihw_public_es_median_days)}d` : '—'} <span class="cell-sub">ED ≤4h: ${r.aihw_public_ed4h_median_pct != null ? fmtPct(r.aihw_public_ed4h_median_pct, 0) : '—'}</span></td>
      </tr>`
      )
      .join('');
    return;
  }

  if (phiState.view === 'tiers') {
    const rows = (phiData.gap_tiers || []).filter((r) => !q || `${r.gap_type} ${r.mbs_tier}`.toLowerCase().includes(q));
    setText('phi-count', `Showing ${rows.length} MBS fee & gap agreement tiers (YE Sep 2026)`);
    thead.innerHTML = `<tr>
      <th data-tip="Insurer-specialist gap agreement type and billed fee bracket relative to the Medicare Benefits Schedule (MBS) Fee.">Gap Agreement &amp; MBS Fee Tier</th>
      <th class="num" data-tip="Number of insured in-hospital medical services billed in this bracket (YE Sep 2026).">Services</th>
      <th class="num" data-tip="Total specialist fees charged (A$M).">Total Billed</th>
      <th class="num" data-tip="Total patient out-of-pocket medical gap dollars (A$M).">Patient OOP</th>
      <th class="num" data-tip="Average patient out-of-pocket cost per billed service in this tier.">Avg OOP / Serv</th>
      <th class="num" data-tip="Share of Australia's entire A$1.74B in-hospital medical gap bill.">% of All OOP</th>
    </tr>`;
    tbody.innerHTML = rows
      .map(
        (r) => `<tr>
        <td><span class="cell-primary">${esc(r.gap_type)}</span><span class="cell-sub">${esc(r.mbs_tier)}</span></td>
        <td class="num cell-mono">${fmtInt(r.services)}</td>
        <td class="num cell-mono">A$${fmtDec(r.charged_m, 1)}M</td>
        <td class="num cell-mono" style="${r.oop_m >= 500 ? 'color:var(--bad);font-weight:700' : ''}"><strong>A$${fmtDec(r.oop_m, 1)}M</strong></td>
        <td class="num cell-mono" style="${r.avg_oop_aud >= 500 ? 'color:var(--bad);font-weight:700' : ''}">A$${fmtDec(r.avg_oop_aud, 0)}</td>
        <td class="num cell-mono" style="${r.share_of_all_oop_pct >= 30 ? 'color:var(--bad);font-weight:700' : ''}">${fmtPct(r.share_of_all_oop_pct, 1)}</td>
      </tr>`
      )
      .join('');
    return;
  }

  const rows = (phiData.exclusion_trend || []).filter((r) => !q || String(r.period || '').toLowerCase().includes(q));
  setText('phi-count', `Showing ${rows.length} annual snapshots (Jun 2007 – Sep 2026 APRA register)`);
  thead.innerHTML = `<tr>
    <th data-tip="APRA quarterly reporting snapshot (June 2007 baseline + September each year through 2026).">Snapshot</th>
    <th class="num" data-tip="Total active Australian private hospital policies (millions).">Hospital Policies</th>
    <th class="num" data-tip="Percentage of policies offering Full Cover with no exclusions or restrictions.">Full Cover %</th>
    <th class="num" data-tip="Percentage of policies carrying reduced cover and/or lifetime exclusions.">Excluded / Reduced %</th>
  </tr>`;
  tbody.innerHTML = [...rows]
    .reverse()
    .map(
      (r) => `<tr>
      <td><span class="cell-primary cell-mono">${esc(r.period)}</span></td>
      <td class="num cell-mono">${fmtDec(r.total_policies_m, 2)}M</td>
      <td class="num cell-mono" style="${r.full_cover_pct <= 30 ? 'color:var(--bad);font-weight:700' : r.full_cover_pct >= 55 ? 'color:var(--good);font-weight:700' : ''}">${fmtPct(r.full_cover_pct, 1)}</td>
      <td class="num cell-mono" style="${r.restricted_or_excl_pct >= 70 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${fmtPct(r.restricted_or_excl_pct, 1)}</strong></td>
    </tr>`
    )
    .join('');
}

async function bootPhi() {
  document.querySelectorAll('[data-phi-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      phiState.view = btn.dataset.phiView;
      document.querySelectorAll('[data-phi-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPhi();
    });
  });
  document.getElementById('phi-search')?.addEventListener('input', (e) => {
    phiState.search = e.target.value;
    renderPhi();
  });
  try {
    phiData = await fetchJson('aushealth/apra_phi_sep2026.json');
    const k = phiData.kpis || {};
    setText('kpi-phi-rev', `A$${fmtDec(k.insurance_revenue_b, 2)}B`);
    setText('kpi-phi-rev-sub', `Hosp payout ${fmtPct(k.hospital_payout_pct, 1)} · Extras ${fmtPct(k.extras_payout_pct, 1)} · Profit A$${fmtDec(k.profit_after_tax_ye26_b, 2)}B (3y: A$${fmtDec(k.profit_after_tax_3y_cum_b, 2)}B)`);
    setText('kpi-phi-excl', fmtPct(k.restricted_excl_2026_pct, 1));
    setText('kpi-phi-excl-sub', `Up from ${fmtPct(k.restricted_excl_2007_pct, 1)} in 2007 (Full cover fell 63.6% → 27.2%)`);
    setText('kpi-phi-oop', `A$${fmtDec(k.total_oop_ye26_b, 2)}B`);
    setText('kpi-phi-oop-sub', `${fmtPct(k.over200_share_of_oop_pct, 1)} from >200% MBS · 2.0% of bills = A$${fmtDec(k.over200_noagree_oop_m, 0)}M (56.6%)`);
    setText('kpi-phi-cov', fmtPct(k.aus_hospital_coverage_pct, 1));
    setText('kpi-phi-cov-sub', `${fmtDec(k.aus_insured_m, 2)}M insured · ACT 38.7% OOP vs SA 15.0% (2.6× gap)`);
    renderPhi();
  } catch (err) {
    const tbody = document.getElementById('phi-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load APRA PHI dataset: ${esc(err.message)}</td></tr>`;
  }
}

/* ── Tab 7: Australian Aged Care Homes (June 2026) × NPI Polluters × ACQSC Banning Orders ── */
let acData = null;
const acState = { view: 'npi', search: '', sortKey: 'npi_pm25_t', sortDir: 'desc' };

const AC_VIEWS = {
  npi: {
    defaultSort: 'npi_pm25_t',
    cols: [
      { key: 'name', label: 'Aged Care Home & Suburb', num: false, dir: 'asc', tip: 'Residential aged care home within 10 km of a Top-300 NPI industrial emitter (AIHW June 2026).' },
      { key: 'owner', label: 'Ownership', num: false, dir: 'asc', tip: 'For-Profit, Not-for-Profit (religious/charitable/community), or Government operator.' },
      { key: 'beds', label: 'Beds', num: true, dir: 'desc', tip: 'Operational residential aged care beds at 30 June 2026.' },
      { key: 'closest_npi_km', label: 'Dist (km)', num: true, dir: 'asc', tip: 'Straight-line distance to the nearest Top-300 NPI industrial facility.' },
      { key: 'npi_pm25_t', label: '10km PM2.5 (t)', num: true, dir: 'desc', tip: 'Combined annual PM2.5 tonnes emitted by Top-300 NPI facilities within 10 km.' },
      { key: 'npi_lead_kg', label: '10km Lead (kg)', num: true, dir: 'desc', tip: 'Combined annual Lead (kg) emitted by Top-300 NPI facilities within 10 km.' },
    ],
  },
  providers: {
    defaultSort: 'beds',
    cols: [
      { key: 'provider', label: 'Registered Provider (Top 100 of 661)', num: false, dir: 'asc', tip: 'Approved aged care provider entity (AIHW GEN 30 June 2026).' },
      { key: 'owner', label: 'Ownership', num: false, dir: 'asc', tip: 'For-Profit, Not-for-Profit, or Government classification.' },
      { key: 'homes', label: 'Homes', num: true, dir: 'desc', tip: 'Number of residential aged care homes operated across Australia.' },
      { key: 'beds', label: 'Operational Beds', num: true, dir: 'desc', tip: 'Total operational residential beds at 30 June 2026.' },
      { key: 'share_pct', label: 'AU Bed Share', num: true, dir: 'desc', tip: 'Percentage of Australia’s 226,165 operational aged care beds.' },
      { key: 'npi_homes', label: '10km NPI Homes', num: true, dir: 'desc', tip: 'Number of this provider’s homes sitting within 10 km of a Top-300 NPI polluter.' },
    ],
  },
  states: {
    defaultSort: 'bans_per_10k_beds',
    cols: [
      { key: 'state', label: 'State / Territory', num: false, dir: 'asc', tip: 'Australian state or territory.' },
      { key: 'homes', label: 'Homes', num: true, dir: 'desc', tip: 'Residential aged care homes (30 June 2026).' },
      { key: 'beds', label: 'Beds', num: true, dir: 'desc', tip: 'Operational residential beds (30 June 2026).' },
      { key: 'fp_pct', label: 'For-Profit %', num: true, dir: 'desc', tip: 'Share of state beds operated by For-Profit companies.' },
      { key: 'npi_beds', label: '10km NPI Beds', num: true, dir: 'desc', tip: 'Operational beds located within 10 km of a Top-300 industrial emitter.' },
      { key: 'bans', label: 'Worker Bans', num: true, dir: 'desc', tip: 'Total ACQSC Code of Conduct worker banning orders on the live register (2023–2026).' },
      { key: 'bans_per_10k_beds', label: 'Bans / 10k Beds', num: true, dir: 'desc', tip: 'ACQSC banning orders normalised per 10,000 operational beds.' },
    ],
  },
  seifa: {
    defaultSort: 'decile',
    cols: [
      { key: 'decile', label: 'ABS SEIFA Wealth Decile', num: false, dir: 'asc', tip: 'ABS SEIFA 2021 IRSD national decile (D1 = most disadvantaged, D10 = most advantaged).' },
      { key: 'homes', label: 'Homes', num: true, dir: 'desc', tip: 'Residential aged care homes in councils of this SEIFA decile.' },
      { key: 'beds', label: 'Operational Beds', num: true, dir: 'desc', tip: 'Total operational beds in this SEIFA decile.' },
      { key: 'fp_pct', label: 'For-Profit Bed %', num: true, dir: 'desc', tip: 'Share of beds run by For-Profit operators (peaks at 48.2% in D9 vs 18.4% in D5).' },
      { key: 'npi_pct', label: '10km NPI Exposed %', num: true, dir: 'desc', tip: 'Share of beds within 10 km of a Top-300 industrial polluter (0.0% in D10).' },
    ],
  },
};

function renderAgedCare() {
  if (!acData) return;
  const thead = document.getElementById('ac-thead');
  const tbody = document.getElementById('ac-tbody');
  if (!thead || !tbody) return;
  const cfg = AC_VIEWS[acState.view] || AC_VIEWS.npi;
  const q = acState.search.trim().toLowerCase();

  thead.innerHTML = `<tr>${cfg.cols.map((c) => {
    const active = acState.sortKey === c.key;
    const arrow = active ? (acState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-ac-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-ac-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.acSort;
      if (acState.sortKey === k) acState.sortDir = acState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        acState.sortKey = k;
        acState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderAgedCare();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  if (acState.view === 'npi') {
    let rows = (acData.npi_exposed_homes || []).filter((r) => !q || `${r.name} ${r.suburb} ${r.state} ${r.provider} ${r.closest_npi || ''}`.toLowerCase().includes(q));
    rows = sortBy(rows, acState.sortKey, acState.sortDir);
    setText('ac-count', `Showing ${rows.length} nursing homes within 10 km of a Top-300 NPI polluter`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.suburb)}, ${esc(r.state)} ${esc(r.postcode)} · ${esc(r.provider)} · Near ${esc(r.closest_npi || '')}</span></td>
      <td>${esc(r.owner)}</td>
      <td class="num cell-mono"><strong>${fmtInt(r.beds)}</strong></td>
      <td class="num cell-mono">${r.closest_npi_km != null ? `${r.closest_npi_km.toFixed(1)} km` : '—'}</td>
      <td class="num cell-mono" style="${r.npi_pm25_t >= 200 ? 'color:var(--bad);font-weight:700' : ''}">${fmtDec(r.npi_pm25_t, 1)} t</td>
      <td class="num cell-mono" style="${r.npi_lead_kg >= 500 ? 'color:var(--bad);font-weight:700' : ''}">${fmtInt(Math.round(r.npi_lead_kg))} kg</td>
    </tr>`).join('');
    return;
  }

  if (acState.view === 'providers') {
    let rows = (acData.top_providers || []).filter((r) => !q || `${r.provider} ${r.owner} ${(r.states || []).join(' ')}`.toLowerCase().includes(q));
    rows = sortBy(rows, acState.sortKey, acState.sortDir);
    setText('ac-count', `Showing ${rows.length} largest aged care providers (Top 10 = 30.4% of AU beds)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.provider)}</span><span class="cell-sub">Operating in ${(r.states || []).join(', ')}</span></td>
      <td style="${r.owner === 'For-Profit' ? 'color:var(--bad);font-weight:600' : ''}">${esc(r.owner)}</td>
      <td class="num cell-mono">${fmtInt(r.homes)}</td>
      <td class="num cell-mono"><strong>${fmtInt(r.beds)}</strong></td>
      <td class="num cell-mono">${r.share_pct.toFixed(2)}%</td>
      <td class="num cell-mono">${fmtInt(r.npi_homes)}</td>
    </tr>`).join('');
    return;
  }

  if (acState.view === 'states') {
    let rows = (acData.by_state || []).filter((r) => !q || r.state.toLowerCase().includes(q));
    rows = sortBy(rows, acState.sortKey, acState.sortDir);
    setText('ac-count', `Showing ${rows.length} states & territories`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.state)}</span><span class="cell-sub">NFP ${r.nfp_pct.toFixed(1)}% · Gov ${r.gov_pct.toFixed(1)}%</span></td>
      <td class="num cell-mono">${fmtInt(r.homes)}</td>
      <td class="num cell-mono">${fmtInt(r.beds)}</td>
      <td class="num cell-mono" style="${r.fp_pct >= 40 ? 'color:var(--bad);font-weight:700' : ''}">${r.fp_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${fmtInt(r.npi_beds)} <span class="cell-sub">${r.npi_homes} homes</span></td>
      <td class="num cell-mono"><strong>${fmtInt(r.bans)}</strong></td>
      <td class="num cell-mono" style="${r.bans_per_10k_beds >= 35 ? 'color:var(--bad);font-weight:700' : ''}">${r.bans_per_10k_beds.toFixed(1)}</td>
    </tr>`).join('');
    return;
  }

  let rows = (acData.by_seifa_decile || []).filter((r) => !q || `d${r.decile}`.includes(q));
  rows = sortBy(rows, acState.sortKey, acState.sortDir);
  setText('ac-count', `Showing ${rows.length} ABS SEIFA wealth deciles (D1 most disadvantaged → D10 most advantaged)`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">SEIFA Decile ${r.decile}</span><span class="cell-sub">${r.decile <= 3 ? 'Most disadvantaged councils' : r.decile >= 8 ? 'Most advantaged councils' : 'Middle socioeconomic councils'}</span></td>
    <td class="num cell-mono">${fmtInt(r.homes)}</td>
    <td class="num cell-mono"><strong>${fmtInt(r.beds)}</strong></td>
    <td class="num cell-mono" style="${r.fp_pct >= 40 ? 'color:var(--bad);font-weight:700' : r.fp_pct <= 25 ? 'color:var(--good);font-weight:700' : ''}">${r.fp_pct.toFixed(1)}%</td>
    <td class="num cell-mono" style="${r.npi_pct >= 10 ? 'color:var(--bad);font-weight:700' : r.npi_pct === 0 ? 'color:var(--good);font-weight:700' : ''}">${r.npi_pct.toFixed(1)}%</td>
  </tr>`).join('');
}

async function bootAgedCare() {
  document.querySelectorAll('[data-ac-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      acState.view = btn.dataset.acView;
      acState.sortKey = AC_VIEWS[acState.view].defaultSort;
      acState.sortDir = acState.view === 'seifa' ? 'asc' : 'desc';
      document.querySelectorAll('[data-ac-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderAgedCare();
    });
  });
  document.getElementById('ac-search')?.addEventListener('input', (e) => {
    acState.search = e.target.value;
    renderAgedCare();
  });
  try {
    acData = await fetchJson('aushealth/aged_care_homes_2026.json');
    const s = acData.summary || {};
    setText('kpi-ac-homes', fmtInt(s.total_homes));
    setText('kpi-ac-homes-sub', `${fmtInt(s.total_beds)} beds · ${s.nfp_bed_pct}% NFP · ${s.for_profit_bed_pct}% For-Profit`);
    setText('kpi-ac-bans', `${s.banning_orders_by_year?.['2026'] || 288} (+110%)`);
    setText('kpi-ac-bans-sub', `${fmtInt(s.banning_orders_total)} total since 2023 · ${s.banning_orders_perm_pct}% permanent`);
    setText('kpi-ac-npi', `${fmtInt(s.npi_10km_beds)} beds`);
    setText('kpi-ac-npi-sub', `${s.npi_10km_homes} nursing homes (${s.npi_10km_bed_pct}% of AU)`);
    setText('kpi-ac-top10', `${s.top10_provider_bed_share_pct}%`);
    setText('kpi-ac-top10-sub', `Top 20 = ${s.top20_provider_bed_share_pct}% across ${s.total_providers} providers`);
    renderAgedCare();
  } catch (err) {
    const tbody = document.getElementById('ac-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Aged Care dataset: ${esc(err.message)}</td></tr>`;
  }
}

bootPhi();
bootAgedCare();
