import { esc, fetchJson, fmtInt, fmtAud, fmtPct, fmtDate, setText } from './core.js';

function renderFrontFoiChart(history) {
  const wrap = document.getElementById('fp-foi-chart');
  if (!wrap || !history?.length) return;
  const rows = history.filter((h) => h.total_requests > 0);
  if (!rows.length) return;
  const W = 640, H = 132, L = 44, R = 14, T = 14, B = 24;
  const maxV = Math.max(...rows.map((r) => r.total_requests), 1);
  const x = (i) => L + (i / Math.max(1, rows.length - 1)) * (W - L - R);
  const y = (v) => T + (1 - v / maxV) * (H - T - B);
  const totalPts = rows.map((r, i) => `${x(i).toFixed(1)},${y(r.total_requests).toFixed(1)}`).join(' ');
  const otherRows = rows.map((r, i) => ({ i, v: r.other })).filter((p) => p.v !== null && p.v !== undefined);
  const otherPts = otherRows.map((p) => `${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  const last = rows[rows.length - 1];
  const lastOther = otherRows[otherRows.length - 1];
  const mid = rows[Math.floor(rows.length / 2)];
  const ticks = [0, 0.5, 1].map((t) => Math.round(maxV * t));

  wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="43-year Commonwealth FOI request volume">
    ${ticks
      .map(
        (tv) => `<line x1="${L}" x2="${W - R}" y1="${y(tv).toFixed(1)}" y2="${y(tv).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${tv === 0 ? 'none' : '2,3'}" />
      <text x="${L - 6}" y="${(y(tv) + 3.5).toFixed(1)}" text-anchor="end" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="9.5">${tv >= 1000 ? `${Math.round(tv / 1000)}k` : tv}</text>`
      )
      .join('')}
    <polyline fill="none" stroke="var(--pillar-foi)" stroke-width="2.2" points="${totalPts}" />
    ${otherPts ? `<polyline fill="none" stroke="var(--pillar-spend)" stroke-width="1.8" points="${otherPts}" />` : ''}
    <circle cx="${x(rows.length - 1).toFixed(1)}" cy="${y(last.total_requests).toFixed(1)}" r="3.4" fill="var(--pillar-foi)" />
    <text x="${(x(rows.length - 1) - 6).toFixed(1)}" y="${Math.max(11, y(last.total_requests) - 6).toFixed(1)}" text-anchor="end" fill="var(--pillar-foi)" font-family="var(--font-meta)" font-size="9.5" font-weight="600">${fmtInt(last.total_requests)} total</text>
    ${
      lastOther
        ? `<circle cx="${x(lastOther.i).toFixed(1)}" cy="${y(lastOther.v).toFixed(1)}" r="3" fill="var(--pillar-spend)" />
           <text x="${(x(lastOther.i) - 6).toFixed(1)}" y="${(y(lastOther.v) - 6).toFixed(1)}" text-anchor="end" fill="var(--pillar-spend)" font-family="var(--font-meta)" font-size="9.5" font-weight="600">${fmtInt(lastOther.v)} non-personal</text>`
        : ''
    }
    <text x="${L}" y="${H - 6}" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="9.5">${esc(rows[0].fy)}</text>
    <text x="${x(Math.floor(rows.length / 2)).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="9.5">${esc(mid.fy)}</text>
    <text x="${W - R}" y="${H - 6}" text-anchor="end" fill="var(--ink-muted)" font-family="var(--font-meta)" font-size="9.5">${esc(last.fy)}</text>
  </svg>`;
}

async function hydrateFront() {
  const results = await Promise.allSettled([
    fetchJson('foicommons/manifest.json'),
    fetchJson('foicommons/oaic_scorecard.json'),
    fetchJson('aushousing/aushousing_index.json'),
    fetchJson('ausspend/ausspend_index.json'),
    fetchJson('aushealth/aushealth_index.json'),
    fetchJson('auscost/auscost_index.json'),
    fetchJson('ausenv/ausenv_index.json'),
  ]);

  const [foiM, oaic, housing, spend, health, cost, env] = results.map((r) =>
    r.status === 'fulfilled' ? r.value : null
  );

  if (foiM?.totals) {
    setText('fp-foi-datasets', fmtInt(foiM.totals.verified_datasets));
    setText('fp-foi-agencies', fmtInt(foiM.totals.agencies_with_verified));
    setText('fp-foi-facts', fmtInt(foiM.totals.verified_facts));
    setText('fp-foi-datasets-2', fmtInt(foiM.totals.verified_datasets));
    setText('fp-foi-agencies-2', fmtInt(foiM.totals.agencies_with_verified));
    setText('fp-foi-facts-2', fmtInt(foiM.totals.verified_facts));
    setText('fp-foi-updated', fmtDate(foiM.built_at));
  }
  if (oaic?.ytd_totals) {
    const refPct = fmtPct(oaic.ytd_totals.other_refused_pct);
    setText('fp-idx-foi', `${refPct} refused (${oaic.ytd_fy})`);
    setText('fp-foi-foot', `${refPct} public-interest refusal`);
    setText('tick-foi', refPct);
    setText('fp-chart-tag', `${refPct} public-interest refused (${oaic.ytd_fy})`);
  }
  if (oaic?.history?.length) {
    renderFrontFoiChart(oaic.history);
  }
  if (housing?.abs_national?.accord_target) {
    const t = housing.abs_national.accord_target;
    const pace = fmtPct(t.rolling_12m_pace_pct);
    setText('fp-idx-housing', `${pace} of 1.2M pace`);
    setText('fp-housing-foot', `${fmtInt(t.rolling_12m_actual)} / 240,000 yr`);
    setText('tick-housing', pace);
    setText('ins-housing-stat', `${pace} of pace`);
    setText('ins-housing-title', `Australia is ${fmtInt(Math.abs(t.cumulative_gap))} dwellings behind its 1.2M Accord target`);
    setText(
      'ins-housing-dek',
      `Rolling 12-month approvals sit at ${fmtInt(t.rolling_12m_actual)} vs the 240,000/yr run-rate across ${fmtInt(housing.totals?.councils_tracked || 128)} tracked NSW councils.`
    );
    const hbar = document.getElementById('ins-housing-bar');
    if (hbar) hbar.style.width = `${Math.max(8, Math.min(100, Number(t.rolling_12m_pace_pct) || 85))}%`;
  }
  if (spend?.summary) {
    const totAud = fmtAud(spend.summary.total_cost_increase_aud);
    setText('fp-idx-spend', `${totAud} overruns`);
    setText('fp-spend-foot', `${fmtInt(spend.summary.contracts_with_cost_increase)} amended contracts`);
    setText('tick-spend', totAud);
    setText('ins-spend-stat', `${totAud} added`);
    const topB = (spend.blowouts || [])[0];
    if (topB) {
      setText('ins-spend-title', `${topB.supplier} leads ${fmtInt(spend.summary.contracts_with_cost_increase)} federal contract blowouts (+${fmtAud(topB.overrun_aud)})`);
      setText(
        'ins-spend-dek',
        `${topB.agency} amended ${topB.base_cn} from ${fmtAud(topB.original_aud)} to ${fmtAud(topB.final_aud)} — alongside ${fmtInt(spend.aec_crosslink?.n_matched_contractors)} AEC donor-contractor cross-links.`
      );
    }
  }
  if (health?.totals) {
    const medEd = fmtPct(health.totals.median_ed_within_4h_pct);
    setText('fp-idx-health', `${medEd} ED within 4h`);
    setText('fp-health-foot', `${fmtInt(health.totals.hospitals_with_metrics)} public hospitals`);
    setText('tick-health', medEd);
    const worst = (health.worst_10_ed_4h || [])[0];
    if (worst) {
      setText('ins-health-stat', `${fmtPct(worst.ed_within_4h_pct, 0)} ED ≤4h`);
      setText('ins-health-title', `${worst.hospital_name} (${worst.state}) logs lowest major ED 4-hour rate at ${fmtPct(worst.ed_within_4h_pct, 0)}`);
      setText(
        'ins-health-dek',
        `National median sits at ${medEd} across ${fmtInt(health.totals.hospitals_with_metrics)} public hospitals, with Category 3 elective surgery median waits at ${fmtInt(health.totals.median_es_wait_days)} days.`
      );
      const ebar = document.getElementById('ins-health-bar');
      if (ebar) ebar.style.width = `${Math.max(10, Math.min(100, Number(worst.ed_within_4h_pct) || 32))}%`;
    }
  }
  if (cost?.energy) {
    const tax = `${fmtAud(cost.energy.est_standing_loyalty_tax_aud)}/yr`;
    setText('fp-idx-cost', `${tax} loyalty tax`);
    setText('fp-cost-foot', `${fmtInt(cost.banking?.brands_harvested)} banks · ${fmtInt(cost.energy.plans_extracted)} plans`);
    setText('tick-cost', tax);
  }
  if (env?.totals) {
    const pm = (env.pollutants_national || []).find((p) => p.substance.includes('PM2.5'));
    setText('fp-idx-env', pm ? `${fmtInt(pm.latest_tonnes)} t PM2.5 (${env.latest_year})` : `${fmtInt(env.totals.facilities_latest_year)} facilities`);
    setText('fp-env-foot', `${fmtInt(env.totals.facilities_latest_year)} facilities · ${fmtInt(env.totals.postcodes_with_emitters)} postcodes`);
    if (pm) setText('tick-env', `${fmtInt(pm.latest_tonnes)} t`);
  }
}

hydrateFront();
