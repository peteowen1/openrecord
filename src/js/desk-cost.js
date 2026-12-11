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

boot();
