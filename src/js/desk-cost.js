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
  bindSortHeaders,
} from './core.js';

let data = null;
const state = {
  mortSearch: '',
  mortSort: { sortKey: 'var_rate_pct', sortDir: 'asc' },
  savSearch: '',
  savSort: { sortKey: 'cliff_pp', sortDir: 'desc' },
  engSearch: '',
  engType: '',
  engSort: { sortKey: 'est_4000kwh_aud', sortDir: 'asc' },
};

function renderMortgages() {
  const rows0 = data?.tables?.mortgages_by_lender || [];
  const q = state.mortSearch.trim().toLowerCase();
  const rows = q ? rows0.filter((m) => `${m.brand} ${m.product}`.toLowerCase().includes(q)) : rows0;
  const sorted = sortBy(rows, state.mortSort.sortKey, state.mortSort.sortDir);
  setText('mort-count', `${fmtInt(sorted.length)} CDR lenders`);
  const tbody = document.getElementById('mort-tbody');
  tbody.innerHTML = sorted
    .map(
      (m) => `<tr>
        <td><span class="cell-primary">${esc(m.brand)}</span><span class="cell-sub">${esc(m.product)}</span></td>
        <td class="num cell-primary">${fmtPct(m.var_rate_pct, 2)}</td>
        <td class="num">${m.comp_rate_pct ? fmtPct(m.comp_rate_pct, 2) : '—'}</td>
        <td class="num">${m.fixed_2y_pct ? fmtPct(m.fixed_2y_pct, 2) : '—'}</td>
        <td class="cell-mono">${esc(m.lvr_hint || '—')}</td>
      </tr>`
    )
    .join('');
}

function renderSavings() {
  const rows0 = data?.tables?.savings_accounts || [];
  const q = state.savSearch.trim().toLowerCase();
  const rows = q ? rows0.filter((s) => `${s.brand} ${s.product} ${s.condition}`.toLowerCase().includes(q)) : rows0;
  const sorted = sortBy(rows, state.savSort.sortKey, state.savSort.sortDir);
  setText('sav-count', `${fmtInt(sorted.length)} savings products`);
  const tbody = document.getElementById('sav-tbody');
  tbody.innerHTML = sorted
    .slice(0, 120)
    .map(
      (s) => `<tr>
        <td><span class="cell-primary">${esc(s.brand)}</span><span class="cell-sub">${esc(s.product)}</span></td>
        <td class="num">${fmtPct(s.base_pct, 2)}</td>
        <td class="num cell-primary">${fmtPct(s.headline_pct, 2)}</td>
        <td class="num ${s.cliff_pp >= 4 ? 'cell-bad' : ''}">${fmtDec(s.cliff_pp, 2)} pp</td>
        <td style="max-inline-size:28ch">${esc((s.condition || 'No bonus condition listed').slice(0, 110))}</td>
      </tr>`
    )
    .join('');
}

function renderEnergy() {
  const rows0 = data?.tables?.energy_plans || [];
  const q = state.engSearch.trim().toLowerCase();
  let rows = rows0;
  if (state.engType) rows = rows.filter((e) => e.type === state.engType);
  if (q) rows = rows.filter((e) => `${e.brand} ${e.plan} ${e.distributor}`.toLowerCase().includes(q));
  const sorted = sortBy(rows, state.engSort.sortKey, state.engSort.sortDir);
  setText('eng-count', `${fmtInt(sorted.length)} retail plans`);
  const tbody = document.getElementById('eng-tbody');
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map(
      (e) => `<tr>
        <td><span class="cell-primary">${esc(e.brand)}</span><span class="cell-sub">${esc(e.plan)} · ${esc(e.distributor || '')}</span></td>
        <td class="cell-mono">${esc(e.type)}</td>
        <td class="num">${fmtAud(e.est_4000kwh_aud)}/yr</td>
        <td class="num">${e.daily_supply_aud ? `A$${fmtDec(e.daily_supply_aud, 2)}/d` : '—'}</td>
        <td class="num">${e.usage_cents_kwh ? `${fmtDec(e.usage_cents_kwh, 1)}c` : '—'}</td>
        <td class="num">${e.solar_fit_cents ? `${fmtDec(e.solar_fit_cents, 1)}c` : '—'}</td>
      </tr>`
    )
    .join('');
}

function renderAemoAndFuel() {
  const regions = data?.aemo?.regions || {};
  const strip = document.getElementById('aemo-regions');
  if (strip) {
    strip.innerHTML = ['NSW1', 'VIC1', 'QLD1', 'SA1', 'TAS1']
      .map((code) => {
        const r = regions[code];
        if (!r) return '';
        return `<div>
          <div class="stat-k">${esc(code)} wholesale</div>
          <div class="stat-v" style="font-size:1.38rem">A$${fmtDec(r.mean_24h_aud_mwh, 1)}<span style="font-size:0.75rem;color:var(--ink-muted)">/MWh</span></div>
          <div class="stat-sub">Now ${fmtDec(r.latest_cents_kwh, 1)}c/kWh · ${fmtPct(r.negative_price_pct_24h, 0)} negative intervals</div>
        </div>`;
      })
      .join('');
  }

  const ulp = data?.fuel?.products?.ULP?.today;
  const diesel = data?.fuel?.products?.Diesel?.today;
  const fuelEl = document.getElementById('fuel-summary');
  if (fuelEl && ulp) {
    fuelEl.innerHTML = `
      <div>
        <span class="kicker">WA FuelWatch · Perth ULP (${esc(ulp.date)})</span>
        <div class="stat-v" style="margin:0.25rem 0">${fmtDec(ulp.median_cpl, 1)} c/L <span style="font-size:0.9rem;font-weight:400;color:var(--ink-muted)">median (${fmtInt(ulp.count)} stations)</span></div>
        <div class="cell-sub">Cheapest: <strong>${fmtDec(ulp.min_cpl, 1)}c</strong> (${esc(ulp.cheapest_5?.[0]?.station || '')}) · P90–P10 spread: ${fmtDec(ulp.spread_p90_p10_cpl, 1)}c/L</div>
      </div>
      ${
        diesel
          ? `<div>
              <span class="kicker">WA FuelWatch · Perth Diesel (${esc(diesel.date)})</span>
              <div class="stat-v" style="margin:0.25rem 0">${fmtDec(diesel.median_cpl, 1)} c/L <span style="font-size:0.9rem;font-weight:400;color:var(--ink-muted)">median (${fmtInt(diesel.count)} stations)</span></div>
              <div class="cell-sub">Cheapest: <strong>${fmtDec(diesel.min_cpl, 1)}c</strong> (${esc(diesel.cheapest_5?.[0]?.station || '')}) · P90–P10 spread: ${fmtDec(diesel.spread_p90_p10_cpl, 1)}c/L</div>
            </div>`
          : ''
      }
    `;
  }
}

async function boot() {
  initTabs(document);
  bindSortHeaders(document.getElementById('mort-table'), state.mortSort, renderMortgages);
  bindSortHeaders(document.getElementById('sav-table'), state.savSort, renderSavings);
  bindSortHeaders(document.getElementById('eng-table'), state.engSort, renderEnergy);

  document.getElementById('mort-search')?.addEventListener('input', (e) => {
    state.mortSearch = e.target.value;
    renderMortgages();
  });
  document.getElementById('sav-search')?.addEventListener('input', (e) => {
    state.savSearch = e.target.value;
    renderSavings();
  });
  document.getElementById('eng-search')?.addEventListener('input', (e) => {
    state.engSearch = e.target.value;
    renderEnergy();
  });
  document.getElementById('eng-type')?.addEventListener('change', (e) => {
    state.engType = e.target.value;
    renderEnergy();
  });

  try {
    data = await fetchJson('auscost/auscost_index.json');
    const oo = data.banking?.oo_pi_variable || {};
    const cliff = data.banking?.savings_loyalty_cliff || {};
    const en = data.energy || {};
    setText('cost-updated', fmtDate(data.built_at));
    setText('kpi-c-mort', fmtPct(oo.median_pct, 2));
    setText('kpi-c-mort-sub', `Median OO P&I variable across ${fmtInt(oo.brands_count)} CDR banks (spread ${fmtDec(oo.brand_spread_pp, 2)} pp)`);
    setText('kpi-c-cliff', fmtInt(cliff.products_with_big_bonus_cliff));
    setText('kpi-c-cliff-sub', `Savings products with steep bonus-condition cliffs (up to ${fmtDec(cliff.top_cliffs_10?.[0]?.cliff_pp, 2)} pp)`);
    setText('kpi-c-energy', `${fmtAud(en.est_standing_loyalty_tax_aud)}/yr`);
    setText('kpi-c-energy-sub', `Standing (${fmtAud(en.median_standing_4000kwh_aud)}) vs market (${fmtAud(en.median_market_4000kwh_aud)}) @ 4,000 kWh`);
    const nsw = data.aemo?.regions?.NSW1;
    setText('kpi-c-aemo', nsw ? `A$${fmtDec(nsw.mean_24h_aud_mwh, 1)}/MWh` : '—');
    setText('kpi-c-aemo-sub', `NSW1 24h AEMO NEMWEB wholesale mean (${fmtInt(en.plans_extracted)} retail plans indexed)`);
    if (en.est_standing_loyalty_tax_aud) setText('tick-cost', `${fmtAud(en.est_standing_loyalty_tax_aud)}/yr`);

    const bestMort = [...(data.tables?.mortgages_by_lender || [])].filter((m) => m.var_rate_pct > 0).sort((a, b) => a.var_rate_pct - b.var_rate_pct)[0];
    const f1 = document.getElementById('cost-find-1');
    if (f1 && bestMort) {
      f1.innerHTML = `<strong>${esc(bestMort.brand)}</strong> posts the lowest CDR OO P&amp;I variable rate at <strong>${fmtPct(bestMort.var_rate_pct, 2)}</strong> vs the <strong>${fmtPct(oo.median_pct, 2)}</strong> lender median.`;
    }
    const topCliff = (cliff.top_cliffs_10 || [])[0] || [...(data.tables?.savings_accounts || [])].sort((a, b) => (b.cliff_pp || 0) - (a.cliff_pp || 0))[0];
    const f2 = document.getElementById('cost-find-2');
    if (f2 && topCliff) {
      f2.innerHTML = `<strong>${esc(topCliff.brand)}</strong> (${esc(topCliff.product)}) drops <strong>${fmtDec(topCliff.cliff_pp, 2)} pp</strong> if a monthly hoop is missed (${fmtPct(topCliff.headline_pct, 2)} down to ${fmtPct(topCliff.base_pct, 2)}).`;
    }
    const f3 = document.getElementById('cost-find-3');
    if (f3 && en.est_standing_loyalty_tax_aud) {
      f3.innerHTML = `Default standing electricity offers cost <strong>${fmtAud(en.est_standing_loyalty_tax_aud)}/yr more</strong> than median market plans at 4,000 kWh (${fmtAud(en.median_standing_4000kwh_aud)} vs ${fmtAud(en.median_market_4000kwh_aud)}).`;
    }

    renderMortgages();
    renderSavings();
    renderEnergy();
    renderAemoAndFuel();
  } catch (err) {
    const s = document.getElementById('cost-status');
    if (s) {
      s.classList.add('is-error');
      s.textContent = `Error loading Cost of Living feed: ${err.message}`;
    }
  }
}

let pokiesData = null;
const pokiesState = {
  view: 'venues',
  search: '',
  typeFilter: 'ALL',
  sortKey: 'loss_2425',
  sortDir: 'desc',
};

const POKIES_VIEWS = {
  venues: {
    unit: 'Victorian venues',
    defaultSort: 'loss_2425',
    cols: [
      { key: 'name', label: 'Venue, Council (LGA) & Type', dir: 'asc', tip: 'Licensed Victorian pub (Hotel) or community club (RSL/sporting/bowling) reporting EGM losses to VGCCC.' },
      { key: 'egms', label: 'Machines', num: true, tip: 'Average number of Electronic Gaming Machines (pokies) operating at this venue in June 2025.' },
      { key: 'loss_2425', label: 'FY 2024–25 Loss', num: true, tip: 'Total net player losses (venue gaming expenditure) during FY 2024–25 (excl. Crown Casino).' },
      { key: 'loss_per_egm', label: 'Loss / Machine', num: true, tip: 'Average annual player loss extracted per individual pokies machine at this venue.' },
      { key: 'yoy_pct', label: 'YoY %', num: true, tip: 'Year-on-year percentage change in player losses vs FY 2023–24.' },
    ],
  },
  lgas: {
    unit: 'Victorian councils',
    defaultSort: 'loss_2425',
    cols: [
      { key: 'lga', label: 'Council (LGA) & Region', dir: 'asc', tip: 'Victorian Local Government Area hosting licensed pub/club pokies venues (excludes Crown Melbourne).' },
      { key: 'venues', label: 'Venues', num: true, tip: 'Number of licensed pokies pubs and clubs operating inside this council.' },
      { key: 'egms', label: 'Machines', num: true, tip: 'Total operating Electronic Gaming Machines (EGMs) across this council.' },
      { key: 'loss_2425', label: 'FY 2024–25 Loss', num: true, tip: 'Total net player losses across all pubs and clubs in this LGA during FY 2024–25.' },
      { key: 'loss_per_egm', label: 'Loss / Machine', num: true, tip: 'Average annual player loss extracted per pokies machine in this LGA.' },
    ],
  },
};

function renderPokies() {
  const thead = document.getElementById('pokies-thead');
  const tbody = document.getElementById('pokies-tbody');
  if (!thead || !tbody) return;
  if (!pokiesData) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--ink-muted)">Loading VGCCC Victorian pokies register…</td></tr>';
    return;
  }

  const cfg = POKIES_VIEWS[pokiesState.view] || POKIES_VIEWS.venues;
  const raw = pokiesState.view === 'venues' ? pokiesData.venues || [] : pokiesData.lgas || [];
  const typeSel = document.getElementById('pokies-type');
  if (typeSel) typeSel.style.display = pokiesState.view === 'venues' ? '' : 'none';

  const q = pokiesState.search.trim().toLowerCase();
  const filtered = raw.filter((r) => {
    if (pokiesState.view === 'venues' && pokiesState.typeFilter !== 'ALL' && r.type !== pokiesState.typeFilter) return false;
    if (!q) return true;
    return `${r.name || ''} ${r.lga || ''} ${r.region || ''} ${r.type || ''}`.toLowerCase().includes(q);
  });
  const rows = sortBy(filtered, pokiesState.sortKey, pokiesState.sortDir);
  setText('pokies-count', `Showing ${fmtInt(Math.min(rows.length, 250))} of ${fmtInt(filtered.length)} ${cfg.unit}`);

  thead.innerHTML = `<tr>${cfg.cols
    .map((c) => {
      const isActive = pokiesState.sortKey === c.key;
      const arrow = isActive ? (pokiesState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      const sortAttr = isActive ? ` aria-sort="${pokiesState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-pokies-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;

  thead.querySelectorAll('th[data-pokies-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.pokiesSort;
      if (pokiesState.sortKey === k) {
        pokiesState.sortDir = pokiesState.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        pokiesState.sortKey = k;
        pokiesState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderPokies();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cfg.cols.length}" style="color:var(--ink-muted)">No matching Victorian pokies records.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .slice(0, 250)
    .map((r) => {
      if (pokiesState.view === 'venues') {
        const yTxt = r.yoy_pct != null ? `${r.yoy_pct >= 0 ? '+' : ''}${fmtDec(r.yoy_pct, 1)}%` : '—';
        return `<tr>
          <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.lga)} · ${esc(r.type)} · ${esc(r.region)}</span></td>
          <td class="num cell-mono">${fmtInt(r.egms)}</td>
          <td class="num cell-mono"><strong style="color:var(--bad)">${fmtAud(r.loss_2425)}</strong></td>
          <td class="num cell-mono">${fmtAud(r.loss_per_egm)}</td>
          <td class="num cell-mono" style="color:${r.yoy_pct > 5 ? 'var(--bad)' : 'var(--ink-muted)'}">${yTxt}</td>
        </tr>`;
      }
      return `<tr>
        <td><span class="cell-primary">${esc(r.lga)}</span><span class="cell-sub">${esc(r.region)} · ${fmtInt(r.hotels)} hotels, ${fmtInt(r.clubs)} clubs · ${fmtAud(r.loss_per_day)}/day</span></td>
        <td class="num cell-mono">${fmtInt(r.venues)}</td>
        <td class="num cell-mono">${fmtInt(r.egms)}</td>
        <td class="num cell-mono"><strong style="color:var(--bad)">${fmtAud(r.loss_2425)}</strong></td>
        <td class="num cell-mono">${fmtAud(r.loss_per_egm)}</td>
      </tr>`;
    })
    .join('');
}

async function bootPokies() {
  document.querySelectorAll('[data-pokies-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nv = btn.dataset.pokiesView;
      if (!POKIES_VIEWS[nv]) return;
      pokiesState.view = nv;
      pokiesState.sortKey = POKIES_VIEWS[nv].defaultSort;
      pokiesState.sortDir = 'desc';
      document.querySelectorAll('[data-pokies-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPokies();
    });
  });
  document.getElementById('pokies-search')?.addEventListener('input', (e) => {
    pokiesState.search = e.target.value;
    renderPokies();
  });
  document.getElementById('pokies-type')?.addEventListener('change', (e) => {
    pokiesState.typeFilter = e.target.value;
    renderPokies();
  });

  try {
    pokiesData = await fetchJson('ausspend/vic_pokies.json');
    const s = pokiesData.summary || {};
    setText('kpi-pok-tot', fmtAud(s.total_loss_2425_aud));
    setText('kpi-pok-tot-sub', `+${fmtDec(s.yoy_pct, 1)}% YoY · ${fmtAud(s.loss_per_day_aud)} lost/day`);
    setText('kpi-pok-egm', fmtAud(s.avg_loss_per_egm_aud));
    setText('kpi-pok-egm-sub', `${fmtInt(s.venues_count)} venues · ${fmtInt(s.egms_count)} machines`);
    setText('kpi-pok-hot', fmtPct(s.hotel_share_pct, 1));
    setText('kpi-pok-hot-sub', `Hotels ${fmtAud(s.hotel_loss_per_egm)}/EGM vs Clubs ${fmtAud(s.club_loss_per_egm)}/EGM`);
    setText('kpi-pok-top', fmtAud(s.top_venue_loss_aud));
    setText('kpi-pok-top-sub', `#1 Venue: ${s.top_venue} · #1 LGA: ${s.top_lga} (${fmtAud(s.top_lga_loss_aud)})`);
    renderPokies();
  } catch (err) {
    const tbody = document.getElementById('pokies-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load VGCCC pokies feed: ${esc(err.message)}</td></tr>`;
    setText('pokies-count', 'Unavailable');
  }
}

let dssData = null;
const dssState = {
  view: 'lgas',
  search: '',
  sortKey: 'cra',
  sortDir: 'desc',
};

const DSS_VIEWS = {
  lgas: {
    unit: 'Australian councils',
    defaultSort: 'cra',
    cols: [
      { key: 'lga', label: 'Council (LGA), State & SEIFA', dir: 'asc', tip: 'Official DSS Payment Recipient Demographics by LGA (September 2026).' },
      { key: 'cra', label: 'Rent Assist', num: true, tip: 'Commonwealth Rent Assistance (CRA) recipients as at September 2026.' },
      { key: 'cra_pct', label: 'CRA % Pop', num: true, tip: 'CRA recipients as a share of ABS Usual Resident Population.' },
      { key: 'jobseeker', label: 'JobSeeker', num: true, tip: 'JobSeeker Payment recipients as at September 2026.' },
      { key: 'jobseeker_pct', label: 'JS % Pop', num: true, tip: 'JobSeeker recipients as a share of Usual Resident Population.' },
      { key: 'dsp', label: 'DSP', num: true, tip: 'Disability Support Pension (DSP) recipients as at September 2026.' },
    ],
  },
  electorates: {
    unit: 'Federal Electorates',
    defaultSort: 'cra',
    cols: [
      { key: 'electorate', label: 'Federal Electorate & Sitting MP', dir: 'asc', tip: 'Commonwealth Electoral Division joined with sitting House MP FY 2025–26 IPEA expenses.' },
      { key: 'cra', label: 'Rent Assist', num: true, tip: 'Commonwealth Rent Assistance (CRA) recipients (Sep 2026).' },
      { key: 'jobseeker', label: 'JobSeeker', num: true, tip: 'JobSeeker Payment recipients (Sep 2026).' },
      { key: 'dsp', label: 'DSP', num: true, tip: 'Disability Support Pension recipients (Sep 2026).' },
      { key: 'age_pension', label: 'Age Pension', num: true, tip: 'Age Pension recipients (Sep 2026).' },
      { key: 'mp_expenses_fy26', label: 'MP FY26 IPEA', num: true, tip: 'Total FY 2025–26 parliamentary work expenses billed by this electorate’s sitting MP.' },
    ],
  },
};

function renderDss() {
  const thead = document.getElementById('dss-thead');
  const tbody = document.getElementById('dss-tbody');
  if (!thead || !tbody) return;
  if (!dssData) {
    tbody.innerHTML = '<tr><td colspan="6" style="color:var(--ink-muted)">Loading DSS September 2026 welfare register…</td></tr>';
    return;
  }

  const cfg = DSS_VIEWS[dssState.view] || DSS_VIEWS.lgas;
  const raw = dssState.view === 'lgas' ? dssData.lgas || [] : dssData.electorates || [];
  const q = dssState.search.trim().toLowerCase();
  const filtered = q
    ? raw.filter((r) => `${r.lga || ''} ${r.electorate || ''} ${r.state || ''} ${r.mp_name || ''} ${r.mp_party || ''}`.toLowerCase().includes(q))
    : raw;
  const rows = sortBy(filtered, dssState.sortKey, dssState.sortDir);
  setText('dss-count', `Showing ${fmtInt(Math.min(rows.length, 250))} of ${fmtInt(filtered.length)} ${cfg.unit}`);

  thead.innerHTML = `<tr>${cfg.cols
    .map((c) => {
      const isActive = dssState.sortKey === c.key;
      const arrow = isActive ? (dssState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      const sortAttr = isActive ? ` aria-sort="${dssState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-dss-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;

  thead.querySelectorAll('th[data-dss-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.dssSort;
      if (dssState.sortKey === k) dssState.sortDir = dssState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        dssState.sortKey = k;
        dssState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderDss();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cfg.cols.length}" style="color:var(--ink-muted)">No matching DSS records.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .slice(0, 250)
    .map((r) => {
      if (dssState.view === 'electorates') {
        return `<tr>
          <td>
            <span class="cell-primary">${esc(r.electorate)} (${esc(r.state)})</span>
            <span class="cell-sub">${r.mp_name ? `${esc(r.mp_name)} · ${esc(r.mp_party)}` : 'MP not matched'}</span>
          </td>
          <td class="num cell-mono"><strong>${fmtInt(r.cra)}</strong></td>
          <td class="num cell-mono">${fmtInt(r.jobseeker)}</td>
          <td class="num cell-mono">${fmtInt(r.dsp)}</td>
          <td class="num cell-mono" style="color:var(--ink-muted)">${fmtInt(r.age_pension)}</td>
          <td class="num cell-mono">${r.mp_expenses_fy26 ? fmtAud(r.mp_expenses_fy26) : '—'}</td>
        </tr>`;
      }
      return `<tr>
        <td>
          <span class="cell-primary">${esc(r.lga)} (${esc(r.state)})</span>
          <span class="cell-sub">${r.decile ? `SEIFA Decile ${r.decile}/10 · ` : ''}Pop ${r.pop ? fmtInt(r.pop) : '—'} · Age Pension ${fmtInt(r.age_pension)}</span>
        </td>
        <td class="num cell-mono"><strong>${fmtInt(r.cra)}</strong></td>
        <td class="num cell-mono" style="${(r.cra_pct || 0) >= 10 ? 'color:var(--bad);font-weight:700' : ''}">${r.cra_pct != null ? `${r.cra_pct.toFixed(1)}%` : '—'}</td>
        <td class="num cell-mono">${fmtInt(r.jobseeker)}</td>
        <td class="num cell-mono" style="${(r.jobseeker_pct || 0) >= 6 ? 'color:var(--bad);font-weight:700' : ''}">${r.jobseeker_pct != null ? `${r.jobseeker_pct.toFixed(1)}%` : '—'}</td>
        <td class="num cell-mono" style="color:var(--ink-muted)">${fmtInt(r.dsp)}</td>
      </tr>`;
    })
    .join('');
}

async function bootDss() {
  document.querySelectorAll('[data-dss-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nv = btn.dataset.dssView;
      if (!DSS_VIEWS[nv]) return;
      dssState.view = nv;
      dssState.sortKey = DSS_VIEWS[nv].defaultSort;
      dssState.sortDir = 'desc';
      document.querySelectorAll('[data-dss-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderDss();
    });
  });
  document.getElementById('dss-search')?.addEventListener('input', (e) => {
    dssState.search = e.target.value;
    renderDss();
  });

  try {
    dssData = await fetchJson('ausspend/dss_welfare_sep2026.json');
    const s = dssData.summary || {};
    setText('kpi-dss-cra', `${(s.cra / 1e6).toFixed(2)}M`);
    setText('kpi-dss-cra-sub', `+${fmtDec(s.cra_yoy_pct, 1)}% YoY · #1 LGA: ${s.top_cra_rate_lga} (${s.top_cra_rate_pct}%)`);
    setText('kpi-dss-js', fmtInt(s.jobseeker));
    setText('kpi-dss-js-sub', `+${fmtDec(s.jobseeker_yoy_pct, 1)}% YoY · #1 town: ${s.top_js_rate_lga} (${s.top_js_rate_pct}%)`);
    setText('kpi-dss-dsp', fmtInt(s.dsp));
    setText('kpi-dss-dsp-sub', `+${fmtDec(s.dsp_yoy_pct, 1)}% YoY · Age Pension ${(s.age_pension / 1e6).toFixed(2)}M`);
    setText('kpi-dss-rho', `ρ = +${s.rho_vic_pokies_vs_cra_pct.toFixed(2)}`);
    setText('kpi-dss-rho-sub', `VIC pokies/res vs Rent Assistance % (JobSeeker ρ = +${s.rho_vic_pokies_vs_jobseeker_pct.toFixed(2)})`);
    renderDss();
  } catch (err) {
    const tbody = document.getElementById('dss-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load DSS welfare feed: ${esc(err.message)}</td></tr>`;
    setText('dss-count', 'Unavailable');
  }
}

let solarData = null;
const solarState = {
  view: 'top_subsidy',
  search: '',
  sortKey: 'batt_sub_aud',
  sortDir: 'desc',
};

const SOLAR_VIEWS = {
  top_subsidy: {
    unit: 'postcodes (pop ≥ 5,000)',
    defaultSort: 'batt_sub_aud',
    listKey: 'top_battery_postcodes',
  },
  top_rate: {
    unit: 'postcodes (highest batteries / 1k residents)',
    defaultSort: 'batt_per_1k',
    listKey: 'top_battery_rate_postcodes',
  },
  deserts: {
    unit: 'lowest-solar postcodes (pop ≥ 5,000)',
    defaultSort: 'solar_per_1k',
    listKey: 'solar_desert_postcodes',
  },
};

const SOLAR_COLS = [
  { key: 'postcode', label: 'Postcode & Suburb', dir: 'asc', tip: '4-digit Australian postcode joined with ABS SEIFA 2021 & ACARA suburb/LGA crosswalk.' },
  { key: 'ier_d', label: 'IER Dec', num: true, tip: 'ABS SEIFA Index of Economic Resources decile (1 = highest renters/lowest resources, 10 = highest detached homeownership/wealth).' },
  { key: 'mean_inc', label: 'Mean Inc', num: true, tip: 'ATO FY 2023–24 mean individual taxable income in this postcode.' },
  { key: 'solar_per_1k', label: 'Solar /1k', num: true, tip: 'Cumulative rooftop solar PV installations per 1,000 usual residents (CER through Oct 2026).' },
  { key: 'batt_n', label: 'Batteries', num: true, tip: 'Subsidised home batteries installed under the federal Cheaper Home Batteries Program (Jul 2025 – Oct 2026).' },
  { key: 'batt_sub_aud', label: 'Est. Subsidy', num: true, tip: 'Estimated federal battery subsidy (validated CER STCs × A$38/STC clearing price).' },
  { key: 'batt_sub_pc', label: 'Sub / Res', num: true, tip: 'Estimated federal home-battery subsidy per usual resident (ABS 2021 population).' },
];

function renderSolar() {
  const thead = document.getElementById('solar-thead');
  const tbody = document.getElementById('solar-tbody');
  if (!thead || !tbody) return;
  if (!solarData) {
    tbody.innerHTML = '<tr><td colspan="7" style="color:var(--ink-muted)">Loading CER Solar &amp; Cheaper Home Batteries dataset…</td></tr>';
    return;
  }

  const cfg = SOLAR_VIEWS[solarState.view] || SOLAR_VIEWS.top_subsidy;
  const raw = solarData[cfg.listKey] || [];
  const q = solarState.search.trim().toLowerCase();
  const filtered = q
    ? raw.filter((r) => `${r.postcode} ${r.label} ${r.lga} ${r.state} ${r.sa4}`.toLowerCase().includes(q))
    : raw;
  const rows = sortBy(filtered, solarState.sortKey, solarState.sortDir);
  setText('solar-count', `Showing ${fmtInt(rows.length)} of ${fmtInt(filtered.length)} ${cfg.unit}`);

  thead.innerHTML = `<tr>${SOLAR_COLS.map((c) => {
    const isActive = solarState.sortKey === c.key;
    const arrow = isActive ? (solarState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    const sortAttr = isActive ? ` aria-sort="${solarState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sol-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-sol-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.solSort;
      if (solarState.sortKey === k) solarState.sortDir = solarState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        solarState.sortKey = k;
        solarState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderSolar();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="color:var(--ink-muted)">No matching postcodes found.</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .map((r) => `<tr>
      <td>
        <span class="cell-primary">${esc(r.postcode)} · ${esc(r.label)} (${esc(r.state)})</span>
        <span class="cell-sub">${r.lga ? `${esc(r.lga)} · ` : ''}Pop ${fmtInt(r.pop)} · IRSD D${r.irsd_d || '—'} · ${fmtDec(r.batt_kwh / 1000, 1)} MWh batt</span>
      </td>
      <td class="num cell-mono" style="${(r.ier_d || 5) >= 9 ? 'color:var(--accent);font-weight:700' : (r.ier_d || 5) <= 2 ? 'color:var(--bad);font-weight:700' : ''}">D${r.ier_d || '—'}</td>
      <td class="num cell-mono">${r.mean_inc ? fmtAud(r.mean_inc) : '—'}</td>
      <td class="num cell-mono">${fmtDec(r.solar_per_1k, 1)}</td>
      <td class="num cell-mono"><strong>${fmtInt(r.batt_n)}</strong></td>
      <td class="num cell-mono" style="color:var(--good);font-weight:700">${r.batt_sub_aud >= 1e6 ? `A$${(r.batt_sub_aud / 1e6).toFixed(2)}M` : fmtAud(r.batt_sub_aud)}</td>
      <td class="num cell-mono" style="${(r.batt_sub_pc || 0) >= 350 ? 'color:var(--bad);font-weight:700' : ''}">A$${fmtInt(Math.round(r.batt_sub_pc || 0))}</td>
    </tr>`)
    .join('');
}

async function bootSolar() {
  document.querySelectorAll('[data-solar-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nv = btn.dataset.solarView;
      if (!SOLAR_VIEWS[nv]) return;
      solarState.view = nv;
      solarState.sortKey = SOLAR_VIEWS[nv].defaultSort;
      solarState.sortDir = nv === 'deserts' ? 'asc' : 'desc';
      document.querySelectorAll('[data-solar-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderSolar();
    });
  });
  document.getElementById('solar-search')?.addEventListener('input', (e) => {
    solarState.search = e.target.value;
    renderSolar();
  });

  try {
    solarData = await fetchJson('ausenv/solar_energy_equity_2026.json');
    const s = solarData.summary || {};
    setText('kpi-sol-sub', `A$${(s.national_battery_subsidy_aud / 1e9).toFixed(2)}B`);
    setText('kpi-sol-sub-sub', `${fmtInt(s.national_battery_installs)} batteries (${s.national_battery_gwh} GWh) · avg A$${fmtInt(s.avg_battery_subsidy_aud)} each`);
    setText('kpi-sol-gap', `${s.gaps?.ier_batt_sub_pc?.ratio || 2.54}× gap`);
    setText('kpi-sol-gap-sub', `IER D9–10 A$${fmtInt(Math.round(s.gaps?.ier_batt_sub_pc?.d9_10 || 287))}/res vs D1–2 A$${fmtInt(Math.round(s.gaps?.ier_batt_sub_pc?.d1_2 || 113))}/res (D10 vs D1: 3.53×)`);
    setText('kpi-sol-rho', `ρ = +${(s.correlations?.batt_rate_vs_ier || 0.47).toFixed(2)}`);
    setText('kpi-sol-rho-sub', `Battery rate vs ABS Economic Resources (${fmtInt(s.cohort_postcodes_2k)} postcodes)`);
    setText('kpi-sol-pv', `${(s.national_solar_installs / 1e6).toFixed(2)}M`);
    setText('kpi-sol-pv-sub', `${s.national_solar_gw} GW rooftop solar PV nationwide (${s.latest_month})`);

    // Render compact IER Decile 1..10 bar strip
    const barHost = document.getElementById('solar-ier-bars');
    if (barHost && solarData.ier_deciles?.length) {
      const maxPc = Math.max(...solarData.ier_deciles.map((d) => d.batt_sub_pc || 0), 1);
      barHost.innerHTML = `<div style="display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:0.35rem;align-items:end;height:96px;padding-top:0.5rem;">
        ${solarData.ier_deciles.map((d) => {
          const pct = Math.max(8, (d.batt_sub_pc / maxPc) * 100);
          const col = d.decile >= 9 ? '#96281B' : d.decile <= 2 ? '#586B85' : '#1F6B4E';
          return `<div style="display:flex;flex-direction:column;align-items:center;gap:0.2rem;cursor:help;" data-tip-title="ABS IER Decile ${d.decile}" data-tip="A$${d.batt_sub_pc.toFixed(0)}/resident in federal battery subsidies (A$${(d.batt_sub_aud / 1e6).toFixed(1)}M total · ${d.batt_per_1k.toFixed(1)} batteries per 1,000 residents · ${d.solar_per_1k.toFixed(0)} rooftop solar/1k).">
            <span class="cell-mono" style="font-size:0.68rem;font-weight:700;color:${col}">$${Math.round(d.batt_sub_pc)}</span>
            <div style="width:100%;height:${(pct * 0.62).toFixed(0)}px;background:${col};opacity:0.9;"></div>
            <span class="cell-mono" style="font-size:0.68rem;color:var(--ink-muted)">D${d.decile}</span>
          </div>`;
        }).join('')}
      </div>`;
    }
    renderSolar();
  } catch (err) {
    const tbody = document.getElementById('solar-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load CER solar &amp; battery feed: ${esc(err.message)}</td></tr>`;
    setText('solar-count', 'Unavailable');
  }
}

let superData = null;
const superState = {
  filter: 'all',
  search: '',
  sortKey: 'net_10_pct',
  sortDir: 'desc',
};

const SUPER_COLS = [
  { key: 'rse', label: 'Super Fund & MySuper Product', dir: 'asc', tip: 'The super fund and its default MySuper account (where your 12% employer super goes if you don’t pick a custom option). Data from APRA as at 30 June 2026.' },
  { key: 'net_10_pct', label: '10-Yr Net Return', num: true, tip: 'Average annual return over 10 years after all fees and tax on a A$50,000 balance. For age-based lifecycle funds, shows the main growth stage for workers under 50.' },
  { key: 'pt_bps', label: 'APRA Test (vs Index)', num: true, tip: 'APRA (Australia’s super regulator) compares each fund’s 10-year returns and fees against what a basic index fund with the same mix of shares & bonds would have earned. Positive (+%/yr) = beat the benchmark; below −0.50%/yr = FAIL (the fund must notify members, and failing twice bans it from taking new members).' },
  { key: 'fee_50k_aud', label: 'Fee (A$50k)', num: true, dir: 'asc', tip: 'Total annual admin + investment fees deducted from a A$50,000 super balance each year (lower is cheaper).' },
  { key: 'growth_pct', label: 'Growth %', num: true, tip: 'Share of your money invested in growth assets like shares, property & infrastructure (the rest is cash/bonds). Higher growth usually earns more over decades, with bumpier short-term swings.' },
  { key: 'bal_30yr_aud', label: '30-Yr Est.', num: true, tip: 'Roughly what A$50,000 + A$10,000/yr in employer super would grow to in 30 years if this fund’s 10-year net return continued (illustrative only, not a forecast).' },
  { key: 'accounts', label: 'Accounts', num: true, tip: 'Number of Australian member accounts currently inside this default MySuper product.' },
];

function renderSuper() {
  const thead = document.getElementById('super-thead');
  const tbody = document.getElementById('super-tbody');
  if (!thead || !tbody) return;
  if (!superData) {
    tbody.innerHTML = '<tr><td colspan="7" style="color:var(--ink-muted)">Loading APRA August 2026 MySuper dataset…</td></tr>';
    return;
  }

  let raw = superData.products || [];
  if (superState.filter === 'public') raw = raw.filter((r) => (r.public_offer || '').toLowerCase() === 'public offer');
  else if (superState.filter === 'neg_pt') raw = raw.filter((r) => r.pt_bps != null && r.pt_bps < 0);
  else if (superState.filter === 'low_fee') raw = raw.filter((r) => r.fee_50k_aud != null && r.fee_50k_aud <= 360);

  const q = superState.search.trim().toLowerCase();
  const filtered = q ? raw.filter((r) => `${r.rse} ${r.product} ${r.rep_stage} ${r.pt_status}`.toLowerCase().includes(q)) : raw;
  const rows = sortBy(filtered, superState.sortKey, superState.sortDir);
  setText('super-count', `Showing ${fmtInt(rows.length)} of ${fmtInt(filtered.length)} MySuper products`);

  thead.innerHTML = `<tr>${SUPER_COLS.map((c) => {
    const isActive = superState.sortKey === c.key;
    const arrow = isActive ? (superState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    const sortAttr = isActive ? ` aria-sort="${superState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sup-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-sup-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.supSort;
      if (superState.sortKey === k) superState.sortDir = superState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        superState.sortKey = k;
        superState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderSuper();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="color:var(--ink-muted)">No matching MySuper products found.</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .map((r) => {
      const isFail = r.pt_status === 'Fail';
      const isNeg = r.pt_bps != null && r.pt_bps < 0;
      const ptStyle = isFail ? 'color:var(--bad);font-weight:700' : isNeg ? 'color:#C85A32;font-weight:700' : 'color:var(--good);font-weight:600';
      const feeStyle = (r.fee_50k_aud || 0) >= 500 ? 'color:var(--bad);font-weight:700' : (r.fee_50k_aud || 999) <= 340 ? 'color:var(--good);font-weight:700' : '';
      return `<tr>
        <td>
          <span class="cell-primary">${esc(r.rse)}${isFail ? ' <span class="ql-scope-tag" style="color:var(--bad);border-color:var(--bad);">FAIL</span>' : ''}</span>
          <span class="cell-sub">${esc(r.product)}${r.rep_stage ? ` · ${esc(r.rep_stage)}` : ''} · ${esc(r.public_offer)} · A$${(r.assets_aud / 1e9).toFixed(1)}B</span>
        </td>
        <td class="num cell-mono"><strong>${r.net_10_pct != null ? `${r.net_10_pct.toFixed(2)}%` : '—'}</strong></td>
        <td class="num cell-mono" style="${ptStyle}">${r.pt_bps != null ? `${r.pt_bps >= 0 ? '+' : '−'}${(Math.abs(r.pt_bps) / 100).toFixed(2)}%/yr` : 'N/A'}</td>
        <td class="num cell-mono" style="${feeStyle}">${r.fee_50k_aud != null ? `A$${fmtInt(r.fee_50k_aud)}` : '—'}</td>
        <td class="num cell-mono">${r.growth_pct != null ? `${r.growth_pct.toFixed(0)}%` : '—'}</td>
        <td class="num cell-mono">${r.bal_30yr_aud != null ? `A$${(r.bal_30yr_aud / 1e6).toFixed(2)}M` : '—'}</td>
        <td class="num cell-mono" style="color:var(--ink-muted)">${r.accounts >= 1e6 ? `${(r.accounts / 1e6).toFixed(2)}M` : `${Math.round(r.accounts / 1000)}k`}</td>
      </tr>`;
    })
    .join('');
}

async function bootSuper() {
  document.querySelectorAll('[data-super-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      superState.filter = btn.dataset.superFilter;
      document.querySelectorAll('[data-super-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderSuper();
    });
  });
  document.getElementById('super-search')?.addEventListener('input', (e) => {
    superState.search = e.target.value;
    renderSuper();
  });

  try {
    superData = await fetchJson('ausspend/apra_super_2026.json');
    const s = superData.summary || {};
    setText('kpi-sup-assets', `A$${(s.total_assets_aud / 1e12).toFixed(2)}T`);
    setText('kpi-sup-assets-sub', `${(s.total_accounts / 1e6).toFixed(2)}M MySuper accounts · ~A$${(s.est_annual_fees_aud / 1e9).toFixed(2)}B/yr fees`);
    setText('kpi-sup-idx', `${s.trail_simple_index_count} / ${s.trail_simple_index_count + s.beat_simple_index_count}`);
    setText('kpi-sup-idx-sub', `80.4% trailed APRA's passive Simple Reference Portfolio over 10 yrs`);
    setText('kpi-sup-neg', `${(s.negative_pt_accounts / 1e6).toFixed(2)}M accts`);
    setText('kpi-sup-neg-sub', `A$${(s.negative_pt_assets_aud / 1e9).toFixed(0)}B across ${s.negative_pt_margin_count} negative-margin funds (${s.fail_count} Fail: BUSSQ)`);
    setText('kpi-sup-fee', `${s.fee_ratio_max_to_min}× fee gap`);
    setText('kpi-sup-fee-sub', `A$${s.cheapest_fee_50k_aud}/yr (${s.cheapest_fee_name}) vs A$${s.priciest_fee_50k_aud}/yr (${s.priciest_fee_name.split(' ')[0]})`);
    renderSuper();
  } catch (err) {
    const tbody = document.getElementById('super-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load APRA Super feed: ${esc(err.message)}</td></tr>`;
    setText('super-count', 'Unavailable');
  }
}

/* ── Tab 8: Australian Child Care Subsidy & SA3 Fee-Cap Explorer (Sep Q 2026) ── */
let ccData = null;
const ccState = { view: 'sa3', search: '', sortKey: 'cbdc_fee_hr', sortDir: 'desc' };

const CC_VIEWS = {
  sa3: {
    defaultSort: 'cbdc_fee_hr',
    cols: [
      { key: 'sa3_name', label: 'SA3 Region & State', num: false, dir: 'asc', tip: 'ABS Statistical Area Level 3 (SA3) region, parent SA4, and state.' },
      { key: 'cbdc_fee_hr', label: 'CBDC Fee / hr', num: true, dir: 'desc', tip: 'Mean Centre-Based Day Care hourly fee in Sep Quarter 2026 (10-hour daily cost shown below).' },
      { key: 'cbdc_yoy_pct', label: 'YoY Growth', num: true, dir: 'desc', tip: 'Percentage increase in mean CBDC hourly fee from Sep Quarter 2025 to Sep Quarter 2026.' },
      { key: 'above_cap_pct', label: '% Above Cap', num: true, dir: 'desc', tip: 'Share of local CBDC centres charging ABOVE the federal CCS hourly cap (parents pay 100% of excess out of pocket).' },
      { key: 'cbdc_services', label: 'Centres', num: true, dir: 'desc', tip: 'Approved Centre-Based Day Care services operating in this SA3 (Sep Quarter 2026).' },
      { key: 'children_per_cbdc', label: '0–5 Kids / Ctr', num: true, dir: 'desc', tip: 'Children aged 0–5 using approved care divided by local CBDC service count (supply crowding indicator).' },
    ],
  },
  states: {
    defaultSort: 'cbdc_above_cap_pct',
    cols: [
      { key: 'state', label: 'State / Territory', num: false, dir: 'asc', tip: 'Australian state or territory.' },
      { key: 'children', label: 'Children', num: true, dir: 'desc', tip: 'Total children using approved childcare in Sep Quarter 2026.' },
      { key: 'services', label: 'Services', num: true, dir: 'desc', tip: 'Total approved childcare services (CBDC, FDC, OSHC).' },
      { key: 'ccs_q_m', label: 'Sep Q CCS', num: true, dir: 'desc', tip: 'Federal Child Care Subsidy + ACCS paid in September Quarter 2026 (A$ millions).' },
      { key: 'cbdc_fee_hr', label: 'CBDC / hr', num: true, dir: 'desc', tip: 'Statewide mean Centre-Based Day Care hourly fee (Sep Quarter 2026).' },
      { key: 'cbdc_above_cap_pct', label: '% Above Cap', num: true, dir: 'desc', tip: 'Share of CBDC services charging above the federal CCS hourly cap.' },
    ],
  },
  quarterly: {
    defaultSort: 'quarter',
    cols: [
      { key: 'quarter', label: 'Reporting Quarter', num: false, dir: 'asc', tip: 'Department of Education quarterly Child Care Subsidy reporting window.' },
      { key: 'subsidy_m', label: 'Quarterly CCS', num: true, dir: 'desc', tip: 'Total federal CCS + ACCS paid across Australia in the quarter (A$ millions).' },
      { key: 'avg_hourly_fee', label: 'Mean Fee / hr', num: true, dir: 'desc', tip: 'National mean hourly fee across all approved care types (excluding In Home Care).' },
      { key: 'services', label: 'Services', num: true, dir: 'desc', tip: 'Total approved childcare services operating nationally.' },
      { key: 'children', label: 'Children', num: true, dir: 'desc', tip: 'Total children attending approved childcare during the quarter.' },
      { key: 'families', label: 'Families', num: true, dir: 'desc', tip: 'Total families using approved childcare during the quarter.' },
    ],
  },
};

function renderChildcare() {
  const thead = document.getElementById('cc-thead');
  const tbody = document.getElementById('cc-tbody');
  if (!thead || !tbody || !ccData) return;
  const view = CC_VIEWS[ccState.view];
  thead.innerHTML = `<tr>${view.cols.map((c) => {
    const active = ccState.sortKey === c.key;
    const arrow = active ? (ccState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-cc-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-cc-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.ccSort;
      if (ccState.sortKey === k) ccState.sortDir = ccState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        ccState.sortKey = k;
        ccState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderChildcare();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  const q = ccState.search.trim().toLowerCase();
  if (ccState.view === 'states') {
    let rows = (ccData.states || []).filter((r) => !q || r.state.toLowerCase().includes(q));
    rows = sortBy(rows, ccState.sortKey, ccState.sortDir);
    setText('cc-count', `Showing ${rows.length} states & territories (Sep Q 2026)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.state)}</span><span class="cell-sub">${fmtInt(r.families)} families · ~A$${fmtInt(r.ccs_per_family_q)}/family/qtr · OSHC A$${r.oshc_fee_hr.toFixed(2)}/hr</span></td>
      <td class="num cell-mono">${fmtInt(r.children)}</td>
      <td class="num cell-mono">${fmtInt(r.services)}</td>
      <td class="num cell-mono"><strong>A$${r.ccs_q_m.toFixed(1)}M</strong></td>
      <td class="num cell-mono" style="${r.cbdc_fee_hr >= 15.2 ? 'color:var(--bad);font-weight:700' : ''}">A$${r.cbdc_fee_hr.toFixed(2)}</td>
      <td class="num cell-mono" style="${r.cbdc_above_cap_pct >= 45 ? 'color:var(--bad);font-weight:700' : r.cbdc_above_cap_pct <= 25 ? 'color:var(--good);font-weight:700' : ''}">${r.cbdc_above_cap_pct.toFixed(1)}% <span class="cell-sub">(${r.cbdc_above_cap_n}/${r.cbdc_sa3_services})</span></td>
    </tr>`).join('');
    return;
  }

  if (ccState.view === 'quarterly') {
    const rows = ccData.quarterly || [];
    setText('cc-count', `Showing ${rows.length} federal reporting quarters (Sep 2025 – Sep 2026)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.quarter)}</span></td>
      <td class="num cell-mono"><strong>A$${(r.subsidy_m / 1000).toFixed(2)}B</strong></td>
      <td class="num cell-mono">A$${r.avg_hourly_fee.toFixed(2)}/hr</td>
      <td class="num cell-mono">${fmtInt(r.services)}</td>
      <td class="num cell-mono">${fmtInt(r.children)}</td>
      <td class="num cell-mono">${fmtInt(r.families)}</td>
    </tr>`).join('');
    return;
  }

  let rows = (ccData.sa3_regions || []).filter((r) => !q || `${r.sa3_name} ${r.sa4_name} ${r.state}`.toLowerCase().includes(q));
  rows = sortBy(rows, ccState.sortKey, ccState.sortDir);
  setText('cc-count', `Showing ${rows.length} of ${(ccData.sa3_regions || []).length} Australian SA3 regions`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.sa3_name)} (${esc(r.state)})</span><span class="cell-sub">${esc(r.sa4_name)} · ${fmtInt(r.children_0_5)} kids 0–5 · ${fmtInt(r.families)} families</span></td>
    <td class="num cell-mono" style="${r.cbdc_fee_hr >= 16.5 ? 'color:var(--bad);font-weight:700' : ''}"><strong>A$${r.cbdc_fee_hr.toFixed(2)}</strong><span class="cell-sub">A$${r.cbdc_day_10h.toFixed(0)}/10h</span></td>
    <td class="num cell-mono" style="${(r.cbdc_yoy_pct || 0) >= 7 ? 'color:var(--bad);font-weight:700' : ''}">${r.cbdc_yoy_pct != null ? `${r.cbdc_yoy_pct >= 0 ? '+' : ''}${r.cbdc_yoy_pct.toFixed(1)}%` : '—'}</td>
    <td class="num cell-mono" style="${r.above_cap_pct >= 75 ? 'color:var(--bad);font-weight:700' : r.above_cap_pct <= 15 ? 'color:var(--good);font-weight:700' : ''}">${r.above_cap_pct.toFixed(1)}% <span class="cell-sub">(${r.above_cap_n}/${r.cbdc_services})</span></td>
    <td class="num cell-mono">${fmtInt(r.cbdc_services)}</td>
    <td class="num cell-mono">${r.children_per_cbdc != null ? r.children_per_cbdc.toFixed(1) : '—'}</td>
  </tr>`).join('');
}

async function bootChildcare() {
  document.querySelectorAll('[data-cc-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ccState.view = btn.dataset.ccView;
      ccState.sortKey = CC_VIEWS[ccState.view].defaultSort;
      ccState.sortDir = ccState.view === 'quarterly' ? 'asc' : 'desc';
      document.querySelectorAll('[data-cc-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderChildcare();
    });
  });
  document.getElementById('cc-search')?.addEventListener('input', (e) => {
    ccState.search = e.target.value;
    renderChildcare();
  });
  try {
    ccData = await fetchJson('auscost/childcare_ccs_sep2026.json');
    const s = ccData.summary || {};
    setText('kpi-cc-ccs', `A$${s.ccs_rolling_12m_b}B/yr`);
    setText('kpi-cc-ccs-sub', `A$${s.ccs_sep26_q_b}B in Sep Q 2026 · ${fmtInt(s.families_total)} families`);
    setText('kpi-cc-cap', `${s.cbdc_above_cap_pct}% above cap`);
    setText('kpi-cc-cap-sub', `${fmtInt(s.cbdc_above_cap_n)} of ${fmtInt(s.cbdc_above_cap_denom)} centres (${s.sa3_ge_80pct_above_cap} SA3s ≥80%)`);
    setText('kpi-cc-fee', `A$${Number(s.avg_hourly_fee_cbdc).toFixed(2)}/hr`);
    setText('kpi-cc-fee-sub', `+${s.yoy_fee_growth_pct}% YoY · ACT A$16.85 vs NT A$13.60`);
    setText('kpi-cc-top', `A$19.42/hr (100%)`);
    setText('kpi-cc-top-sub', `Eastern Suburbs North (61/61 above cap) vs NT A$5.39`);
    renderChildcare();
  } catch (err) {
    const tbody = document.getElementById('cc-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Childcare CCS feed: ${esc(err.message)}</td></tr>`;
  }
}

boot();
bootPokies();
bootDss();
bootSolar();
bootSuper();
bootChildcare();
