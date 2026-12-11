import {
  esc,
  fetchJson,
  fmtInt,
  fmtDec,
  fmtPct,
  fmtDate,
  setText,
  initTabs,
  sortBy,
  bindSortHeaders,
} from './core.js';

let data = null;
const state = {
  pcSearch: '',
  pcState: '',
  pcSort: { sortKey: 'pm25_tonnes', sortDir: 'desc' },
  facSearch: '',
  facFocus: 'all',
  facView: 'air',
  facSort: { sortKey: 'pm25_kg', sortDir: 'desc' },
};

const FAC_VIEWS = {
  air: {
    defaultSort: { sortKey: 'pm25_kg', sortDir: 'desc' },
    cols: [
      {
        key: 'facility',
        label: 'Facility, Company & Industry',
        defaultDir: 'asc',
        tip: 'NPI-reporting industrial facility, operator, location, and ANZSIC industry sector.',
        render: (f) => `<span class="cell-primary">${esc(f.facility)}</span><span class="cell-sub">${esc(f.company)} · ${esc(f.suburb)}, ${esc(f.state)} ${esc(f.postcode)}</span><span class="cell-sub">${esc(f.industry)}</span>`,
      },
      {
        key: 'pm25_kg',
        label: 'PM2.5',
        num: true,
        tip: 'Fine particulate matter ≤2.5 microns (tonnes/yr) — penetrates deep into lungs and bloodstream.',
        render: (f) => `${fmtDec((f.pm25_kg || 0) / 1000, 1)} t`,
      },
      {
        key: 'pm10_kg',
        label: 'PM10',
        num: true,
        tip: 'Coarse inhalable particulate matter ≤10 microns (tonnes/yr) — dust, mining, and combustion aerosols.',
        render: (f) => `${fmtInt((f.pm10_kg || 0) / 1000)} t`,
      },
      {
        key: 'so2_kg',
        label: 'SO₂',
        num: true,
        tip: 'Sulfur dioxide emissions (tonnes/yr) — primarily from coal power stations and metal smelters.',
        render: (f) => `${fmtInt((f.so2_kg || 0) / 1000)} t`,
      },
      {
        key: 'nox_kg',
        label: 'NOx',
        num: true,
        tip: 'Oxides of nitrogen (tonnes/yr) — industrial combustion byproduct driving smog and asthma.',
        render: (f) => `${fmtInt((f.nox_kg || 0) / 1000)} t`,
      },
    ],
  },
  toxins: {
    defaultSort: { sortKey: 'benzene_kg', sortDir: 'desc' },
    cols: [
      {
        key: 'facility',
        label: 'Facility, Company & Industry',
        defaultDir: 'asc',
        tip: 'NPI-reporting industrial facility, operator, location, and industry.',
        render: (f) => `<span class="cell-primary">${esc(f.facility)}</span><span class="cell-sub">${esc(f.company)} · ${esc(f.suburb)}, ${esc(f.state)} ${esc(f.postcode)}</span><span class="cell-sub">${esc(f.industry)}</span>`,
      },
      {
        key: 'lead_kg',
        label: 'Lead',
        num: true,
        tip: 'Lead & lead compounds emitted (kg/yr) — neurotoxic heavy metal.',
        cellClass: (f) => ((f.lead_kg || 0) >= 1000 ? 'cell-bad' : ''),
        render: (f) => `${fmtInt(f.lead_kg || 0)} kg`,
      },
      {
        key: 'mercury_kg',
        label: 'Mercury',
        num: true,
        tip: 'Mercury & compounds emitted (kg/yr) — persistent bioaccumulative neurotoxin.',
        cellClass: (f) => ((f.mercury_kg || 0) >= 50 ? 'cell-bad' : ''),
        render: (f) => `${fmtDec(f.mercury_kg || 0, 1)} kg`,
      },
      {
        key: 'arsenic_kg',
        label: 'Arsenic',
        num: true,
        tip: 'Arsenic & compounds emitted (kg/yr) — Group 1 human carcinogen from smelting and gold mining.',
        cellClass: (f) => ((f.arsenic_kg || 0) >= 1000 ? 'cell-bad' : ''),
        render: (f) => `${fmtInt(f.arsenic_kg || 0)} kg`,
      },
      {
        key: 'benzene_kg',
        label: 'Benzene',
        num: true,
        tip: 'Benzene emitted (kg/yr) — Group 1 carcinogen linked to leukaemia, concentrated in LNG, refining, and steelworks.',
        cellClass: (f) => ((f.benzene_kg || 0) >= 10000 ? 'cell-bad' : ''),
        render: (f) => `${fmtInt(f.benzene_kg || 0)} kg`,
      },
    ],
  },
};

function renderNationalTrends() {
  const rows = data?.pollutants_national || [];
  const tbody = document.getElementById('env-national-tbody');
  if (!tbody) return;
  tbody.innerHTML = rows
    .map((p) => {
      const cls = p.yoy_pct > 2 ? 'cell-bad' : p.yoy_pct < -2 ? 'cell-good' : '';
      return `<tr>
        <td class="cell-primary">${esc(p.substance)}</td>
        <td class="num">${fmtInt(p.latest_tonnes)} t</td>
        <td class="num">${fmtInt(p.prev_tonnes)} t</td>
        <td class="num ${cls}">${p.yoy_pct > 0 ? '+' : ''}${fmtPct(p.yoy_pct)}</td>
      </tr>`;
    })
    .join('');
}

function renderPostcodes() {
  if (!data?.postcodes_top300) return;
  const q = state.pcSearch.trim().toLowerCase();
  let rows = data.postcodes_top300;
  if (state.pcState) rows = rows.filter((p) => p.state === state.pcState);
  if (q) {
    rows = rows.filter((p) =>
      `${p.postcode} ${p.suburbs} ${p.state} ${p.top_facility}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.pcSort.sortKey, state.pcSort.sortDir);
  setText('env-pc-count', `${fmtInt(sorted.length)} postcodes`);
  const tbody = document.getElementById('env-pc-tbody');
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map(
      (p) => `<tr>
        <td>
          <span class="cell-primary cell-mono">${esc(p.postcode)}</span> <span class="cell-mono" style="color:var(--ink-muted)">${esc(p.state)}</span>
          <span class="cell-sub">${esc((p.suburbs || '').slice(0, 90))}</span>
        </td>
        <td>${esc(p.top_facility)}<span class="cell-sub">${fmtInt(p.facilities)} reporting facilities</span></td>
        <td class="num cell-primary">${fmtDec(p.pm25_tonnes, 1)} t</td>
        <td class="num">${fmtDec(p.so2_tonnes, 1)} t</td>
        <td class="num">${fmtDec(p.nox_tonnes, 1)} t</td>
        <td class="num">${fmtInt(p.lead_kg)} kg</td>
        <td class="num">${fmtDec(p.mercury_kg, 1)} kg</td>
      </tr>`
    )
    .join('');
}

function renderFacHeader() {
  const thead = document.getElementById('env-fac-thead');
  if (!thead) return;
  const spec = FAC_VIEWS[state.facView];
  thead.innerHTML = `<tr>${spec.cols
    .map((c) => {
      const active = state.facSort.sortKey === c.key;
      const arrow = active ? (state.facSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;
  thead.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (state.facSort.sortKey === k) {
        state.facSort.sortDir = state.facSort.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.facSort.sortKey = k;
        state.facSort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderFacHeader();
      renderFacilities();
    });
  });
}

function renderFacilities() {
  if (!data) return;
  const spec = FAC_VIEWS[state.facView];
  let rows =
    state.facFocus === 'pm25'
      ? data.top_pm25_facilities || []
      : state.facFocus === 'so2'
      ? data.top_so2_facilities || []
      : state.facFocus === 'metals'
      ? data.top_heavy_metal_facilities || []
      : data.facilities_top300 || [];

  const q = state.facSearch.trim().toLowerCase();
  if (q) {
    rows = rows.filter((f) =>
      `${f.facility} ${f.company} ${f.industry} ${f.suburb} ${f.state} ${f.postcode}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.facSort.sortKey, state.facSort.sortDir);
  setText('env-fac-count', `${fmtInt(sorted.length)} industrial facilities`);
  const tbody = document.getElementById('env-fac-tbody');
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map(
      (f) => `<tr>${spec.cols
        .map((c) => {
          const dyn = c.cellClass ? c.cellClass(f) : '';
          const cls = [c.num ? 'num' : '', dyn].filter(Boolean).join(' ');
          return `<td${cls ? ` class="${cls}"` : ''}>${c.render(f)}</td>`;
        })
        .join('')}</tr>`
    )
    .join('');
}

async function boot() {
  initTabs(document);
  bindSortHeaders(document.getElementById('env-pc-table'), state.pcSort, renderPostcodes);
  renderFacHeader();

  document.querySelectorAll('[data-eview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.eview;
      if (!FAC_VIEWS[next]) return;
      state.facView = next;
      state.facSort = { ...FAC_VIEWS[next].defaultSort };
      document.querySelectorAll('[data-eview]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderFacHeader();
      renderFacilities();
    });
  });

  document.getElementById('env-pc-search')?.addEventListener('input', (e) => {
    state.pcSearch = e.target.value;
    renderPostcodes();
  });
  document.getElementById('env-pc-state')?.addEventListener('change', (e) => {
    state.pcState = e.target.value;
    renderPostcodes();
  });
  document.getElementById('env-fac-search')?.addEventListener('input', (e) => {
    state.facSearch = e.target.value;
    renderFacilities();
  });
  document.querySelectorAll('[data-fac-focus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.facFocus = btn.dataset.facFocus;
      document.querySelectorAll('[data-fac-focus]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (state.facFocus === 'pm25') { state.facView = 'air'; state.facSort = { sortKey: 'pm25_kg', sortDir: 'desc' }; }
      else if (state.facFocus === 'so2') { state.facView = 'air'; state.facSort = { sortKey: 'so2_kg', sortDir: 'desc' }; }
      else if (state.facFocus === 'metals') { state.facView = 'toxins'; state.facSort = { sortKey: 'lead_kg', sortDir: 'desc' }; }
      document.querySelectorAll('[data-eview]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.eview === state.facView)));
      renderFacHeader();
      renderFacilities();
    });
  });

  try {
    data = await fetchJson('ausenv/ausenv_index.json');
    const t = data.totals || {};
    const pm = (data.pollutants_national || []).find((p) => p.substance.includes('PM2.5'));
    const so2 = (data.pollutants_national || []).find((p) => p.substance.includes('Sulfur'));
    setText('env-updated', `${data.latest_year} · ${fmtDate(data.built_at)}`);
    setText('kpi-e-fac', fmtInt(t.facilities_latest_year));
    setText('kpi-e-fac-sub', `Reporting industrial sites across ${fmtInt(t.postcodes_with_emitters)} postcodes`);
    setText('kpi-e-pm25', pm ? `${fmtInt(pm.latest_tonnes)} t` : '—');
    setText('kpi-e-pm25-sub', pm ? `National industrial PM2.5 (${pm.yoy_pct > 0 ? '+' : ''}${fmtPct(pm.yoy_pct)} vs ${data.prev_year})` : '');
    setText('kpi-e-so2', so2 ? `${fmtInt(so2.latest_tonnes)} t` : '—');
    setText('kpi-e-so2-sub', so2 ? `National SO₂ (${so2.yoy_pct > 0 ? '+' : ''}${fmtPct(so2.yoy_pct)} YoY)` : '');
    setText('kpi-e-rows', fmtInt(t.emission_rows_latest_year));
    setText('kpi-e-rows-sub', `Verified NPI substance-facility emission records (${data.latest_year})`);
    if (pm) setText('tick-env', `${fmtInt(pm.latest_tonnes)} t`);

    const topPc = [...(data.postcodes_top300 || [])].sort((a, b) => (b.pm25_tonnes || 0) - (a.pm25_tonnes || 0))[0];
    const f1 = document.getElementById('env-find-1');
    if (f1 && topPc) {
      f1.innerHTML = `Postcode <strong>${esc(topPc.postcode)} (${esc(topPc.state)})</strong> leads Australia at <strong>${fmtDec(topPc.pm25_tonnes, 1)} t PM2.5</strong> across ${fmtInt(topPc.facilities)} facilities (led by ${esc(topPc.top_facility)}).`;
    }
    const topBenz = [...(data.facilities_top300 || [])].sort((a, b) => (b.benzene_kg || 0) - (a.benzene_kg || 0))[0];
    const f2 = document.getElementById('env-find-2');
    if (f2 && topBenz) {
      f2.innerHTML = `<strong>${esc(topBenz.facility)}</strong> (${esc(topBenz.company)}, ${esc(topBenz.state)}) emitted <strong>${fmtDec((topBenz.benzene_kg || 0) / 1000, 1)} t of carcinogenic benzene</strong> in ${esc(data.latest_year)}.`;
    }
    const f3 = document.getElementById('env-find-3');
    if (f3 && pm) {
      const dir = pm.yoy_pct > 0 ? 'rose' : 'fell';
      f3.innerHTML = `National industrial PM2.5 ${dir} <strong>${pm.yoy_pct > 0 ? '+' : ''}${fmtPct(pm.yoy_pct)} YoY</strong> to <strong>${fmtInt(pm.latest_tonnes)} t</strong> across ${fmtInt(t.facilities_latest_year)} sites.`;
    }

    const states = [...new Set((data.postcodes_top300 || []).map((p) => p.state).filter(Boolean))].sort();
    const stSel = document.getElementById('env-pc-state');
    if (stSel) stSel.innerHTML = `<option value="">All states</option>` + states.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

    renderNationalTrends();
    renderPostcodes();
    renderFacilities();
  } catch (err) {
    const s = document.getElementById('env-status');
    if (s) {
      s.classList.add('is-error');
      s.textContent = `Error loading NPI Environment feed: ${err.message}`;
    }
  }
}

boot();
