import { fetchJson, fmtInt, fmtAud, fmtPct, fmtDate, setText } from './core.js';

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
    setText('fp-foi-plate-num', fmtInt(foiM.totals.verified_datasets));
    setText('fp-foi-updated', fmtDate(foiM.built_at));
  }
  if (oaic?.ytd_totals) {
    setText('fp-idx-foi', `${fmtPct(oaic.ytd_totals.other_refused_pct)} refused (${oaic.ytd_fy})`);
    setText('fp-foi-foot', `${fmtPct(oaic.ytd_totals.other_refused_pct)} public-interest refusal`);
  }
  if (housing?.abs_national?.accord_target) {
    const t = housing.abs_national.accord_target;
    setText('fp-idx-housing', `${fmtPct(t.rolling_12m_pace_pct)} of 1.2M pace`);
    setText('fp-housing-foot', `${fmtInt(t.rolling_12m_actual)} / 240,000 yr`);
  }
  if (spend?.summary) {
    setText('fp-idx-spend', `${fmtAud(spend.summary.total_cost_increase_aud)} overruns`);
    setText('fp-spend-foot', `${fmtInt(spend.summary.contracts_with_cost_increase)} amended contracts`);
  }
  if (health?.totals) {
    setText('fp-idx-health', `${fmtPct(health.totals.median_ed_within_4h_pct)} ED within 4h`);
    setText('fp-health-foot', `${fmtInt(health.totals.hospitals_with_metrics)} public hospitals`);
  }
  if (cost?.energy) {
    setText('fp-idx-cost', `${fmtAud(cost.energy.est_standing_loyalty_tax_aud)}/yr loyalty tax`);
    setText('fp-cost-foot', `${fmtInt(cost.banking?.brands_harvested)} banks · ${fmtInt(cost.energy.plans_extracted)} plans`);
  }
  if (env?.totals) {
    const pm = (env.pollutants_national || []).find((p) => p.substance.includes('PM2.5'));
    setText('fp-idx-env', pm ? `${fmtInt(pm.latest_tonnes)} t PM2.5 (${env.latest_year})` : `${fmtInt(env.totals.facilities_latest_year)} facilities`);
    setText('fp-env-foot', `${fmtInt(env.totals.facilities_latest_year)} facilities · ${fmtInt(env.totals.postcodes_with_emitters)} postcodes`);
  }
}

hydrateFront();
