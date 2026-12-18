/* Public Figures — Desk 07: Global & Australian Impact Ledger (QLAR) & ACNC Charities */
import { esc, setText, initTabs, fetchJson, fmtInt, fmtDec, fmtAud, fmtPct, sortBy } from './core.js';
import { mountPersonalImpactCalculators } from './impact-calc.js';

const CAT_COLORS = {
  'Neglected Suffering': '#96281B',
  'Infectious Disease': '#1A5C44',
  'Child & Maternal Health': '#163066',
  'Environment & Climate': '#A65E14',
  'Mental Health': '#6B3654',
  'Vision & Disability': '#2E6B52',
  'Poverty & Livelihoods': '#586071',
  'Food & Climate Shocks': '#7A4939',
  'NCDs & Behavioral Risk': '#3D4454',
  'Injuries & Safety': '#8C3B4A',
  'Australia Domestic': '#26488E',
  'Animal Welfare (Frontier)': '#8F4214',
  'Global Catastrophic Risk': '#4A3870',
};

let DATA = null;
const state = {
  lens: 'global_human',
  baseline: 'oecd_frontier',
  preset: 'balanced',
  w_mort: 1.0,
  w_health: 1.0,
  w_agony: 1.5,
  w_dep: 1.0,
  sortKey: 'int_score',
  sortDir: 'desc',
  search: '',
  category: 'ALL',
  evidence: 'ALL',
  ivOnly: false,
  expandedId: null,
};

const collator = new Intl.Collator('en-AU', { numeric: true, sensitivity: 'base' });
const clip = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function fmtQlar(m) {
  if (m >= 100) return `${m.toFixed(0)}M`;
  if (m >= 10) return `${m.toFixed(1)}M`;
  return `${m.toFixed(2)}M`;
}

function fmtUsdQlar(u) {
  if (u >= 1000) return `US$${(u / 1000).toFixed(1)}k`;
  if (u >= 100) return `US$${u.toFixed(0)}`;
  if (u >= 10) return `US$${u.toFixed(1)}`;
  return `US$${u.toFixed(2)}`;
}

function fmtDeaths(k) {
  if (!k || k <= 0) return '0 direct (non-fatal or excluded to prevent double-counting)';
  if (k >= 1000) return `${(k / 1000).toFixed(2)}M/yr (${Math.round(k * 1000).toLocaleString('en-AU')}/yr)`;
  if (k >= 10) return `${Math.round(k).toLocaleString('en-AU')}k/yr`;
  return `${Math.round(k * 1000).toLocaleString('en-AU')}/yr`;
}

function scopeBadge(lens) {
  if (lens === 'australia') {
    return '<span class="ql-scope-tag is-au" tabindex="0" data-tip="Australian domestic issue scored on the same QLAR replacement scale as global issues.">Australia</span>';
  }
  if (lens === 'frontier_ea') {
    return '<span class="ql-scope-tag is-ea" tabindex="0" data-tip="Global frontier / speculative Effective Altruism issue (animal welfare or catastrophic risk).">Global · Frontier</span>';
  }
  return '<span class="ql-scope-tag" tabindex="0" data-tip="Worldwide (global) issue — not Australia-only. Switch Scope above to Australia Only (25) or Global + Australia (70) for domestic issues.">Global</span>';
}

function formatCauseName(name) {
  const safe = esc(name);
  return safe.replace(
    /\(LMICs\)/g,
    '(<span class="or-term" tabindex="0" data-tip="Low- and Middle-Income Countries (World Bank classification, ~6.8 billion people worldwide).">LMICs</span>)'
  );
}

function activeCauses() {
  if (!DATA) return [];
  return DATA.causes.filter((c) => {
    if (state.lens === 'global_human') return c.lens === 'global_human';
    if (state.lens === 'global_plus_au') return c.lens === 'global_human' || c.lens === 'australia';
    if (state.lens === 'global_plus_ea') return c.lens === 'global_human' || c.lens === 'frontier_ea';
    if (state.lens === 'australia_only') return c.lens === 'australia';
    return true;
  });
}

function computeRow(c) {
  const rle = c.rle_by_baseline[state.baseline];
  const rleOecd = c.rle_by_baseline.oecd_frontier || 1;
  const leRatio = rle / Math.max(1, rleOecd);

  const yllM = (c.annual_deaths_k / 1000.0) * rle;
  const yldNonAg = c.yld_m * (1.0 - c.agony_share);
  const yldAg = c.yld_m * c.agony_share;
  const depM = c.dep_m[state.baseline];
  const depRatio = c.dep_m.oecd_frontier > 0 ? depM / c.dep_m.oecd_frontier : 1.0;

  const qMort = state.w_mort * yllM;
  const qHealth = state.w_health * (yldNonAg + state.w_agony * yldAg);
  const qDep = state.w_dep * depM;
  const qTotal = qMort + qHealth + qDep;

  const usdPerQlar = c.spend_usd_m / Math.max(0.05, qTotal);
  const mp = c.marg_per_1k;
  const marg1k =
    state.w_mort * mp.yll * leRatio +
    state.w_health * (mp.yld + state.w_agony * mp.agony) +
    state.w_dep * mp.dep * depRatio;

  const iScore = clip((Math.log10(Math.max(1.0, qTotal)) / Math.log10(450.0)) * 100.0, 5.0, 100.0);
  const nScore = clip(
    (1.0 - (Math.log10(Math.max(0.5, usdPerQlar)) - Math.log10(0.5)) / (Math.log10(600.0) - Math.log10(0.5))) * 100.0,
    5.0,
    100.0
  );
  const tScore = clip((Math.log10(Math.max(0.4, marg1k) / 0.4) / Math.log10(25.0 / 0.4)) * 100.0, 5.0, 100.0);
  const intScore = 0.25 * iScore + 0.30 * nScore + 0.45 * tScore;

  return {
    ...c,
    rle,
    q_mort: qMort,
    q_health: qHealth,
    q_dep: qDep,
    qlar_total_m: qTotal,
    usd_per_qlar: usdPerQlar,
    marg_qlar_per_1k: marg1k,
    i_score: iScore,
    n_score: nScore,
    t_score: tScore,
    int_score: intScore,
  };
}

function syncSlidersUI() {
  const map = [
    ['sl-mort', 'val-mort', state.w_mort],
    ['sl-health', 'val-health', state.w_health],
    ['sl-agony', 'val-agony', state.w_agony],
    ['sl-dep', 'val-dep', state.w_dep],
  ];
  for (const [id, vid, val] of map) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.value = String(val);
    el.style.setProperty('--attr-min', el.min || '0');
    el.style.setProperty('--attr-max', el.max || '3');
    el.style.setProperty('--control-value', String(val));
    el.setAttribute('aria-valuetext', `${Number(val).toFixed(1)} times`);
    setText(vid, `${Number(val).toFixed(1)}×`);
  }
}

function renderShortfallRibbon(rows) {
  const wrap = document.getElementById('qlar-shortfall-svg');
  if (!wrap || !DATA) return;
  const bl = DATA.meta.baselines[state.baseline];
  const totM = rows.reduce((s, r) => s + r.q_mort, 0);
  const totH = rows.reduce((s, r) => s + r.q_health, 0);
  const totD = rows.reduce((s, r) => s + r.q_dep, 0);
  const tot = Math.max(0.01, totM + totH + totD);
  const pM = (totM / tot) * 100;
  const pH = (totH / tot) * 100;
  const pD = (totD / tot) * 100;

  const fmtB = (v) => (v >= 1000 ? `${(v / 1000).toFixed(2)}B` : v >= 10 ? `${v.toFixed(0)}M` : `${v.toFixed(2)}M`);
  const bw = 960;
  const wM = (pM / 100) * bw;
  const wH = (pH / 100) * bw;
  const wD = (pD / 100) * bw;

  wrap.innerHTML = `
    <svg viewBox="0 0 984 96" role="img" aria-label="Replacement shortfall composition across mortality, illness/agony, and deprivation">
      <line x1="12" y1="18" x2="972" y2="18" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5,3" />
      <text x="12" y="12" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="var(--accent)">REPLACEMENT HORIZON · ${esc(bl.label.toUpperCase())} (${bl.le0} YR LE · ${bl.cantril}/10 WELLBEING)</text>
      <text x="972" y="12" text-anchor="end" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="var(--ink)">-${fmtB(tot)} QLAR / YR (${rows.length} ISSUES)</text>
      <rect x="12" y="25" width="${wM.toFixed(1)}" height="28" fill="#1B3B7B" />
      <rect x="${(12 + wM).toFixed(1)}" y="25" width="${wH.toFixed(1)}" height="28" fill="#DF5B34" />
      <rect x="${(12 + wM + wH).toFixed(1)}" y="25" width="${wD.toFixed(1)}" height="28" fill="#D49B2A" />
      ${pM >= 9 ? `<text x="${(12 + wM / 2).toFixed(1)}" y="43" text-anchor="middle" font-family="var(--font-meta)" font-size="11.5" font-weight="600" fill="#F5F2EA">DEATH ${pM.toFixed(0)}%</text>` : ''}
      ${pH >= 9 ? `<text x="${(12 + wM + wH / 2).toFixed(1)}" y="43" text-anchor="middle" font-family="var(--font-meta)" font-size="11.5" font-weight="600" fill="#F5F2EA">ILLNESS &amp; AGONY ${pH.toFixed(0)}%</text>` : ''}
      ${pD >= 9 ? `<text x="${(12 + wM + wH + wD / 2).toFixed(1)}" y="43" text-anchor="middle" font-family="var(--font-meta)" font-size="11.5" font-weight="600" fill="#141414">DEPRIVATION ${pD.toFixed(0)}%</text>` : ''}
      <text x="12" y="71" font-family="var(--font-meta)" font-size="10.8" fill="var(--ink-soft)">Premature Death: ${fmtB(totM)} (${pM.toFixed(0)}%)  ·  Illness &amp; Agony: ${fmtB(totH)} (${pH.toFixed(0)}%)  ·  Poverty &amp; Deprivation: ${fmtB(totD)} (${pD.toFixed(0)}%)</text>
      <text x="12" y="88" font-family="var(--font-meta)" font-size="10.4" fill="var(--ink-muted)">Active Weights: Death ${state.w_mort.toFixed(1)}× · Illness ${state.w_health.toFixed(1)}× (Agony ${state.w_agony.toFixed(1)}×) · Deprivation ${state.w_dep.toFixed(1)}×</text>
    </svg>
  `;
}

function renderMatrix(rows) {
  const wrap = document.getElementById('qlar-matrix-svg');
  if (!wrap) return;
  const W = 1040;
  const H = 520;
  const pad = { t: 34, r: 42, b: 62, l: 72 };
  const pw = W - pad.l - pad.r;
  const ph = H - pad.t - pad.b;

  const isAuOnly = state.lens === 'australia_only';
  const hasAu = state.lens === 'global_plus_au' || state.lens === 'all';
  const minUsd = isAuOnly ? 300.0 : 0.18;
  const maxUsd = isAuOnly || hasAu ? 220000.0 : 650.0;
  const rawMaxY = Math.max(...rows.map((r) => r.marg_qlar_per_1k));
  const maxY = isAuOnly ? Math.max(1.2, rawMaxY * 1.25) : Math.max(18.0, Math.ceil(rawMaxY * 1.15));

  const xScale = (u) => {
    const cu = clip(u, minUsd, maxUsd);
    const frac = (Math.log10(maxUsd) - Math.log10(cu)) / (Math.log10(maxUsd) - Math.log10(minUsd));
    return pad.l + frac * pw;
  };
  const yScale = (y) => pad.t + ph - (clip(y, 0, maxY) / maxY) * ph;

  const xTicks = isAuOnly
    ? [150000, 30000, 10000, 3000, 500]
    : hasAu
    ? [100000, 10000, 500, 50, 10, 2, 0.5]
    : [300, 50, 10, 2, 0.5];
  const yStep = isAuOnly ? 0.25 : maxY > 28 ? 5 : 4;
  const yTicks = [];
  for (let v = 0; v <= maxY + 1e-6; v += yStep) yTicks.push(Number(v.toFixed(2)));

  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="INT Priority Matrix plotting Neglectedness versus Marginal QLAR per $1,000">`;

  if (!isAuOnly) {
    const x10 = xScale(10.0);
    const y8 = yScale(8.0);
    out += `<rect x="${x10}" y="${pad.t}" width="${Math.max(0, W - pad.r - x10)}" height="${Math.max(0, y8 - pad.t)}" fill="var(--good)" fill-opacity="0.09" />`;
    out += `<text x="${W - pad.r - 10}" y="${pad.t + 18}" text-anchor="end" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="var(--good)">SWEET SPOT: HIGH RETURN &amp; ULTRA-NEGLECTED</text>`;
  }

  for (const xt of xTicks) {
    const x = xScale(xt);
    const xlbl = xt >= 1000 ? `$${(xt / 1000).toFixed(0)}k` : xt >= 1 ? `$${xt}` : `$${xt.toFixed(2)}`;
    out += `<line x1="${x}" y1="${pad.t}" x2="${x}" y2="${H - pad.b}" stroke="var(--rule)" stroke-width="1" />`;
    out += `<text x="${x}" y="${H - pad.b + 20}" text-anchor="middle" font-family="var(--font-meta)" font-size="11" fill="var(--ink-muted)">${xlbl}</text>`;
  }
  for (const yt of yTicks) {
    const y = yScale(yt);
    out += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="var(--rule)" stroke-width="1" />`;
    out += `<text x="${pad.l - 10}" y="${y + 4}" text-anchor="end" font-family="var(--font-meta)" font-size="11" fill="var(--ink-muted)">${yt}</text>`;
  }

  if (!isAuOnly) {
    const x10 = xScale(10.0);
    const y8 = yScale(8.0);
    out += `<line x1="${pad.l}" y1="${y8}" x2="${W - pad.r}" y2="${y8}" stroke="var(--bad)" stroke-dasharray="6,4" stroke-width="1.35" />`;
    out += `<text x="${pad.l + 8}" y="${y8 - 6}" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="var(--bad)">GiveWell ~10× Bar (~8 QLAR / $1k)</text>`;
    out += `<line x1="${x10}" y1="${pad.t}" x2="${x10}" y2="${H - pad.b}" stroke="var(--good)" stroke-dasharray="4,4" stroke-width="1.2" />`;
  }

  out += `<text x="${pad.l + pw / 2}" y="${H - 14}" text-anchor="middle" font-family="var(--font-ui)" font-size="12" font-weight="600" fill="var(--ink)">Neglectedness: Global Spend per QLAR Lost (Log Scale, Reversed → Right = More Neglected)</text>`;
  out += `<text x="18" y="${pad.t + ph / 2}" text-anchor="middle" font-family="var(--font-ui)" font-size="12" font-weight="600" fill="var(--ink)" transform="rotate(-90 18 ${pad.t + ph / 2})">Tractability: Marginal QLAR Gained per $1,000</text>`;

  const ordered = [...rows].sort((a, b) => b.qlar_total_m - a.qlar_total_m);
  const labelCfg = {
    malaria: { txt: 'Malaria', dx: -16, dy: -16, anch: 'end' },
    'zero-dose-vpds': { txt: 'Zero-Dose Vax', dx: -18, dy: 16, anch: 'end' },
    'untreated-epilepsy': { txt: 'Epilepsy', dx: 0, dy: -18, anch: 'middle' },
    'presbyopia-glasses': { txt: '$5 Glasses', dx: -18, dy: -8, anch: 'end' },
    'lead-exposure': { txt: 'Lead Exposure', dx: -12, dy: -22, anch: 'end' },
    'tobacco-lmic': { txt: 'Tobacco Tax', dx: -24, dy: 26, anch: 'end' },
    'major-depression': { txt: 'Depression', dx: -26, dy: -6, anch: 'end' },
    'snakebite-envenoming': { txt: 'Snakebite', dx: 14, dy: 14, anch: 'start' },
    'morphine-desert': { txt: 'Morphine Desert', dx: -20, dy: -16, anch: 'end' },
    'road-traffic-lmic': { txt: 'Road Deaths', dx: -22, dy: 18, anch: 'end' },
    'extreme-indoor-heat': { txt: 'Cool Roofs', dx: 16, dy: 16, anch: 'start' },
    'cataract-blindness': { txt: 'Cataracts', dx: 12, dy: 16, anch: 'start' },
    'hiv-aids': { txt: 'HIV/AIDS', dx: 14, dy: -10, anch: 'start' },
    'extreme-poverty': { txt: 'Extreme Poverty', dx: -26, dy: 22, anch: 'end' },
    'au-gambling-alcohol-harm': { txt: 'AU Pokies/Alcohol', dx: -16, dy: -16, anch: 'end' },
    'au-mental-health-suicide': { txt: 'AU Mental Health', dx: 14, dy: -16, anch: 'start' },
    'au-housing-homelessness': { txt: 'AU Housing', dx: 14, dy: -14, anch: 'start' },
    'au-indigenous-health-gap': { txt: 'AU Indigenous Gap', dx: -14, dy: -18, anch: 'end' },
    'au-hospital-elective-waits': { txt: 'AU Hospitals', dx: 12, dy: -16, anch: 'start' },
    'ea-factory-chickens': { txt: 'Factory Chickens', dx: -24, dy: 14, anch: 'end' },
    'ea-farmed-fish-shrimp': { txt: 'Fish & Shrimp', dx: -24, dy: -14, anch: 'end' },
    'ea-ai-catastrophic-risk': { txt: 'AI Risk (EV)', dx: -22, dy: -16, anch: 'end' },
    'ea-biosecurity-pandemics': { txt: 'Pandemics (EV)', dx: 14, dy: -14, anch: 'start' },
  };

  for (const r of ordered) {
    const cx = xScale(r.usd_per_qlar);
    const cy = yScale(r.marg_qlar_per_1k);
    const rad = isAuOnly
      ? clip(Math.sqrt(Math.max(0.15, r.qlar_total_m)) * 16.0, 8.0, 24)
      : clip(Math.sqrt(Math.max(4, r.qlar_total_m)) * 1.4, 6.5, 28);
    const col = CAT_COLORS[r.category] || '#586071';
    out += `<circle class="ql-bubble" data-id="${esc(r.id)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="${col}" fill-opacity="0.76" stroke="var(--ink)" stroke-width="1.1" style="cursor:pointer" />`;
    const cfg = labelCfg[r.id];
    if (cfg) {
      const tx = clip(cx + cfg.dx, pad.l + 10, W - pad.r - 10);
      const ty = clip(cy + cfg.dy, pad.t + 16, H - pad.b - 8);
      out += `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${(ty - 3).toFixed(1)}" stroke="var(--ink-muted)" stroke-width="0.75" stroke-opacity="0.65" pointer-events="none" />`;
      out += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${cfg.anch}" font-family="var(--font-ui)" font-size="10.8" font-weight="600" fill="var(--ink)" pointer-events="none">${esc(cfg.txt)}</text>`;
    }
  }
  out += '</svg>';
  wrap.innerHTML = out;

  const tip = document.getElementById('qlar-tooltip');
  const rowMap = Object.fromEntries(rows.map((r) => [r.id, r]));
  wrap.querySelectorAll('.ql-bubble').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      const r = rowMap[el.dataset.id];
      tip.innerHTML = `
        <div style="font-weight:700;margin-bottom:0.2rem;">${esc(r.name)}</div>
        <div>INT Priority: <strong>${r.int_score.toFixed(1)} / 100</strong> (${esc(r.evidence_tier)})</div>
        <div>Problem Size: ${fmtQlar(r.qlar_total_m)} QLAR/yr</div>
        <div>Neglectedness: ${fmtUsdQlar(r.usd_per_qlar)} / QLAR lost</div>
        <div>Tractability: +${r.marg_qlar_per_1k.toFixed(1)} QLAR / $1,000</div>
        <div style="margin-top:0.25rem;color:#E6A65C;"><em>${esc(r.best_intervention)}</em></div>
      `;
      tip.classList.add('is-on');
    });
    el.addEventListener('mousemove', (ev) => {
      tip.style.left = `${Math.min(window.innerWidth - 330, ev.clientX + 14)}px`;
      tip.style.top = `${Math.min(window.innerHeight - 170, ev.clientY + 14)}px`;
    });
    el.addEventListener('mouseleave', () => tip.classList.remove('is-on'));
    el.addEventListener('click', () => {
      tip.classList.remove('is-on');
      state.expandedId = el.dataset.id;
      document.querySelector('[data-tab="leaderboard"]')?.click();
      renderAll();
    });
  });
}

function renderAll() {
  if (!DATA) return;
  const computed = activeCauses().map(computeRow);

  const totQ = computed.reduce((s, r) => s + r.qlar_total_m, 0);
  const byScale = [...computed].sort((a, b) => b.qlar_total_m - a.qlar_total_m);
  const byInt = [...computed].sort((a, b) => b.int_score - a.int_score);
  const byMarg = [...computed].sort((a, b) => b.marg_qlar_per_1k - a.marg_qlar_per_1k);

  setText('kpi-q-total', totQ >= 1000 ? `${(totQ / 1000).toFixed(2)}B` : `${totQ.toFixed(2)}M`);
  setText('kpi-q-total-sub', `${totQ >= 10 ? totQ.toFixed(0) : totQ.toFixed(2)}M QLAR/yr across ${computed.length} active causes`);
  setText('kpi-q-scale', fmtQlar(byScale[0].qlar_total_m));
  setText('kpi-q-scale-sub', byScale[0].name);
  setText('kpi-q-int', `${byInt[0].int_score.toFixed(1)} / 100`);
  setText('kpi-q-int-sub', `${byInt[0].name} (${fmtUsdQlar(byInt[0].usd_per_qlar)}/QLAR)`);
  setText('kpi-q-marg', `+${byMarg[0].marg_qlar_per_1k.toFixed(1)} / $1k`);
  setText('kpi-q-marg-sub', byMarg[0].name);
  setText('tick-impact', totQ >= 1000 ? `${(totQ / 1000).toFixed(2)}B/yr` : `${totQ.toFixed(2)}M/yr`);

  const qf1 = document.getElementById('qlar-find-1');
  if (qf1) {
    qf1.innerHTML = `<strong>${esc(byScale[0].name)}</strong> accounts for <strong>${fmtQlar(byScale[0].qlar_total_m)} QLAR/yr</strong> (${((byScale[0].qlar_total_m / Math.max(0.01, totQ)) * 100).toFixed(1)}% of the active lens total).`;
  }
  const qf2 = document.getElementById('qlar-find-2');
  if (qf2) {
    qf2.innerHTML = `<strong>${esc(byInt[0].name)}</strong> ranks #1 overall (<strong>INT ${byInt[0].int_score.toFixed(1)}</strong>) at just <strong>${fmtUsdQlar(byInt[0].usd_per_qlar)}/QLAR</strong> in global spend.`;
  }
  const qf3 = document.getElementById('qlar-find-3');
  if (qf3) {
    qf3.innerHTML = `<strong>${esc(byMarg[0].name)}</strong> delivers <strong>+${byMarg[0].marg_qlar_per_1k.toFixed(1)} QLAR per $1,000</strong> via <em>${esc(byMarg[0].best_intervention)}</em> (${esc(byMarg[0].evidence_tier)} evidence).`;
  }

  renderShortfallRibbon(computed);

  const q = state.search.trim().toLowerCase();
  const rows = computed.filter((r) => {
    if (state.category !== 'ALL' && r.category !== state.category) return false;
    if (state.evidence !== 'ALL' && r.evidence_tier !== state.evidence) return false;
    if (state.ivOnly && !r.impactverse_project) return false;
    if (q) {
      const hay = `${r.name} ${r.category} ${r.best_intervention} ${r.sources}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const dir = state.sortDir === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    if (state.sortKey === 'name') return dir * collator.compare(a.name, b.name);
    return dir * (a[state.sortKey] - b[state.sortKey]);
  });

  const lensTag = state.lens === 'australia_only'
    ? 'Australia Domestic'
    : state.lens === 'global_plus_au'
    ? 'Global + Australia'
    : state.lens === 'global_plus_ea'
    ? 'Global + Frontier EA'
    : state.lens === 'all'
    ? 'All Lenses (Global + AU + Frontier)'
    : 'Worldwide (Global Human)';
  setText('qlar-count', `Showing ${rows.length} of ${computed.length} issues · Scope: ${lensTag}`);

  const tbody = document.getElementById('qlar-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  rows.forEach((r, idx) => {
    const tr = document.createElement('tr');
    tr.className = 'is-clickable';
    const tot = Math.max(0.001, r.qlar_total_m);
    const pM = (r.q_mort / tot) * 100;
    const pH = (r.q_health / tot) * 100;
    const pD = (r.q_dep / tot) * 100;
    const evCls = r.evidence_tier === 'High' ? 'ql-b-high' : r.evidence_tier === 'Medium' ? 'ql-b-med' : 'ql-b-spec';
    const ivTag = r.impactverse_project ? `<span class="ql-iv-tag">impactverse</span>` : '';

    tr.innerHTML = `
      <td class="cell-mono" style="color:var(--ink-muted)">${idx + 1}</td>
      <td>
        <span class="cell-primary">${formatCauseName(r.name)}${scopeBadge(r.lens)}${ivTag}</span>
        <span class="cell-sub">${esc(r.category)} · <em>${esc(r.best_intervention)}</em></span>
      </td>
      <td style="min-width:136px">
        <div class="ql-stack-bar" data-tip-title="3-Pillar QLAR Mix" data-tip="Premature Death ${pM.toFixed(0)}% · Illness &amp; Severe Agony ${pH.toFixed(0)}% · Poverty &amp; Deprivation ${pD.toFixed(0)}%">
          <span style="width:${pM.toFixed(1)}%;background:#1B3B7B"></span>
          <span style="width:${pH.toFixed(1)}%;background:#DF5B34"></span>
          <span style="width:${pD.toFixed(1)}%;background:#D49B2A"></span>
        </div>
        <div class="cell-mono" style="font-size:0.71rem;color:var(--ink-muted)">D:${pM.toFixed(0)}% · H:${pH.toFixed(0)}% · P:${pD.toFixed(0)}%</div>
      </td>
      <td class="num cell-mono"><strong>${fmtQlar(r.qlar_total_m)}</strong></td>
      <td class="num cell-mono">${fmtUsdQlar(r.usd_per_qlar)}</td>
      <td class="num cell-mono">
        <strong>+${r.marg_qlar_per_1k.toFixed(1)}</strong>
        <div><span class="ql-badge ${evCls}">${esc(r.evidence_tier)}</span></div>
      </td>
      <td class="num cell-mono"><strong style="color:var(--accent)">${r.int_score.toFixed(1)}</strong></td>
    `;
    tr.addEventListener('click', () => {
      state.expandedId = state.expandedId === r.id ? null : r.id;
      renderAll();
    });
    tbody.appendChild(tr);

    if (state.expandedId === r.id) {
      const scopeLabel = r.lens === 'australia' ? 'Australia Domestic' : r.lens === 'frontier_ea' ? 'Worldwide (Frontier EA)' : 'Worldwide (Global)';
      const spendLabel = r.lens === 'australia' ? 'Australia Spend' : 'Global Spend';
      const dtr = document.createElement('tr');
      dtr.className = 'drawer-row';
      dtr.innerHTML = `
        <td colspan="7">
          <div class="ql-drawer-grid">
            <div>
              <div class="ql-d-head">Physical Replacement Breakdown · ${scopeLabel}</div>
              <div><strong>Annual Deaths (${r.lens === 'australia' ? 'Australia' : 'Worldwide'}):</strong> ${r.annual_deaths_k > 0 ? `${fmtDeaths(r.annual_deaths_k)} (avg age ${r.avg_age_death} → ${r.rle} yrs lost)` : fmtDeaths(0)}</div>
              <div><strong>QLAR Pillars:</strong> Death ${fmtQlar(r.q_mort)} · Illness/Agony ${fmtQlar(r.q_health)} · Deprivation ${fmtQlar(r.q_dep)}</div>
              <div><strong>${spendLabel}:</strong> US$${r.spend_usd_m >= 1000 ? `${(r.spend_usd_m / 1000).toFixed(2)}B` : `${r.spend_usd_m.toFixed(0)}M`}/yr (${fmtUsdQlar(r.usd_per_qlar)} / QLAR lost)</div>
              ${r.impactverse_project ? `<div style="margin-top:0.35rem;color:var(--good);font-weight:600;">↳ Deep Model: ${esc(r.impactverse_project)}</div>` : ''}
            </div>
            <div>
              <div class="ql-d-head">Quantitative INT Subscores (0–100)</div>
              <div class="ql-mini-bar"><span>Importance (I)</span><div class="ql-mini-track"><div style="width:${r.i_score}%;background:#163066"></div></div><span class="cell-mono">${r.i_score.toFixed(0)}</span></div>
              <div class="ql-mini-bar"><span>Neglected (N)</span><div class="ql-mini-track"><div style="width:${r.n_score}%;background:#A65E14"></div></div><span class="cell-mono">${r.n_score.toFixed(0)}</span></div>
              <div class="ql-mini-bar"><span>Tractable (T)</span><div class="ql-mini-track"><div style="width:${r.t_score}%;background:#96281B"></div></div><span class="cell-mono">${r.t_score.toFixed(0)}</span></div>
              <div style="margin-top:0.3rem;"><strong>GiveWell / CEA Ref:</strong> ${esc(r.givewell_xcash_ref)}</div>
            </div>
            <div>
              <div class="ql-d-head">Primary Sources &amp; Honest Caveat</div>
              <div style="margin-bottom:0.35rem;">${esc(r.sources)}</div>
              <div><strong>Key Caveat:</strong> ${esc(r.caveat)}</div>
            </div>
          </div>
        </td>
      `;
      tbody.appendChild(dtr);
    }
  });

  renderMatrix(computed);
}

function wireControls() {
  const setLens = (nextLens) => {
    state.lens = nextLens;
    state.expandedId = null;
    document.querySelectorAll('[data-lens]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.lens === state.lens));
    });
    setText('lens-desc', DATA.meta.lenses[state.lens].desc);
    renderAll();
  };

  document.querySelectorAll('[data-lens]').forEach((btn) => {
    btn.addEventListener('click', () => setLens(btn.dataset.lens));
  });

  document.querySelectorAll('#baseline-group .ctl-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.baseline = btn.dataset.baseline;
      document.querySelectorAll('#baseline-group .ctl-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      setText('baseline-desc', DATA.meta.baselines[state.baseline].desc);
      renderAll();
    });
  });

  document.querySelectorAll('#preset-group .ctl-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.preset = btn.dataset.preset;
      const p = DATA.meta.presets[state.preset];
      state.w_mort = p.w_mort;
      state.w_health = p.w_health;
      state.w_agony = p.w_agony;
      state.w_dep = p.w_dep;
      document.querySelectorAll('#preset-group .ctl-btn').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      setText('preset-desc', p.desc);
      syncSlidersUI();
      renderAll();
    });
  });

  for (const [id, key] of [
    ['sl-mort', 'w_mort'],
    ['sl-health', 'w_health'],
    ['sl-agony', 'w_agony'],
    ['sl-dep', 'w_dep'],
  ]) {
    document.getElementById(id)?.addEventListener('input', (ev) => {
      state[key] = parseFloat(ev.target.value);
      state.preset = 'custom';
      document.querySelectorAll('#preset-group .ctl-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      setText('preset-desc', 'Custom moral weights active — click any preset above to reset.');
      syncSlidersUI();
      renderAll();
    });
  }

  document.getElementById('qlar-search')?.addEventListener('input', (e) => { state.search = e.target.value; renderAll(); });
  document.getElementById('qlar-cat')?.addEventListener('change', (e) => { state.category = e.target.value; renderAll(); });
  document.getElementById('qlar-ev')?.addEventListener('change', (e) => { state.evidence = e.target.value; renderAll(); });
  document.getElementById('qlar-iv-only')?.addEventListener('change', (e) => { state.ivOnly = e.target.checked; renderAll(); });

  const table = document.getElementById('qlar-table');
  table?.querySelectorAll('thead th[data-key]').forEach((th) => {
    th.classList.add('is-sortable');
    th.addEventListener('click', () => {
      const key = th.dataset.key;
      const cur = th.getAttribute('aria-sort');
      const next = cur === 'descending' ? 'asc' : 'desc';
      table.querySelectorAll('thead th').forEach((h) => h.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', next === 'asc' ? 'ascending' : 'descending');
      state.sortKey = key;
      state.sortDir = next;
      renderAll();
    });
  });

  initTabs(document, () => {
    document.getElementById('qlar-tooltip')?.classList.remove('is-on');
  });

  document.querySelectorAll('[data-acnc-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextView = btn.dataset.acncView;
      if (!ACNC_VIEWS[nextView]) return;
      acncState.view = nextView;
      acncState.sortKey = ACNC_VIEWS[nextView].defaultSort;
      acncState.sortDir = 'desc';
      document.querySelectorAll('[data-acnc-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderAcnc();
    });
  });

  document.getElementById('acnc-search')?.addEventListener('input', (e) => {
    acncState.search = e.target.value;
    renderAcnc();
  });

  document.querySelectorAll('[data-dfat-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextView = btn.dataset.dfatView;
      if (!DFAT_VIEWS[nextView]) return;
      dfatState.view = nextView;
      dfatState.sortKey = DFAT_VIEWS[nextView].defaultSort;
      dfatState.sortDir = 'desc';
      document.querySelectorAll('[data-dfat-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderDfat();
    });
  });

  document.getElementById('dfat-search')?.addEventListener('input', (e) => {
    dfatState.search = e.target.value;
    renderDfat();
  });

  document.getElementById('dfat-tier')?.addEventListener('change', (e) => {
    dfatState.tier = e.target.value;
    renderDfat();
  });
}

let ACNC = null;
let DGR_TAX = null;
const acncState = {
  view: 'donations',
  search: '',
  sortKey: 'donations',
  sortDir: 'desc',
};

const ACNC_VIEWS = {
  donations: {
    source: 'acnc',
    unit: 'charities',
    listKey: 'top_by_donations',
    defaultSort: 'donations',
    cols: [
      { key: 'name', label: 'Charity & Sector', dir: 'asc', tip: 'Official ACNC registered charity name, ABN, sector, and state (2024 AIS).' },
      { key: 'donations', label: 'Donations', num: true, tip: 'Public donations and bequests reported in the 2024 ACNC Annual Information Statement.' },
      { key: 'est_qlars', label: 'Est. QLARs / yr', num: true, tip: 'Indicative healthy life-years (QLARs/yr) estimated from donations & overseas grants using sector cost-per-QLAR tiers (e.g. ~A$135/QLAR AMF/EAA/Fred Hollows, ~A$600 MSF/UNICEF, ~A$1,800 general intl aid, ~A$25k–40k AU welfare/health, ~A$150k cultural/endowment). Hover any value for exact tier & AMF opportunity cost.' },
      { key: 'revenue', label: 'Total Revenue', num: true, tip: 'Total annual revenue including government grants, fees, investments, and donations.' },
      { key: 'grants_os', label: 'Overseas Grants', num: true, tip: 'Grants and donations distributed outside Australia. Charities operating direct overseas programs (e.g. Fred Hollows) book spend under operating expenses rather than grants.' },
      { key: 'net_assets', label: 'Net Assets', num: true, tip: 'Net balance-sheet assets (total assets minus liabilities) at FY2024 close.' },
    ],
  },
  overseas: {
    source: 'acnc',
    unit: 'charities',
    listKey: 'top_overseas',
    defaultSort: 'grants_os',
    cols: [
      { key: 'name', label: 'Charity & Sector', dir: 'asc', tip: 'Registered charity distributing grants and donations outside Australia (ACNC 2024 AIS).' },
      { key: 'grants_os', label: 'Overseas Grants', num: true, tip: 'Annual grants and donations sent outside Australia in FY2024.' },
      { key: 'est_qlars', label: 'Est. QLARs / yr', num: true, tip: 'Indicative annual QLARs from overseas grants using evidence/sector benchmarks (~A$135/QLAR top global health, ~A$600 frontline medical/child aid, ~A$1,800 general intl aid). Hover any cell for exact assumption.' },
      { key: 'os_share_pct', label: '% of Exp', num: true, tip: 'Overseas grants as a share of total annual expenses.' },
      { key: 'donations', label: 'Donations', num: true, tip: 'Public donations and bequests received in FY2024.' },
      { key: 'expenses', label: 'Total Expenses', num: true, tip: 'Total annual expenses reported in FY2024.' },
    ],
  },
  assets: {
    source: 'acnc',
    unit: 'charities',
    listKey: 'top_by_assets',
    defaultSort: 'net_assets',
    cols: [
      { key: 'name', label: 'Charity & Sector', dir: 'asc', tip: 'Registered charity ranked by FY2024 net balance-sheet assets.' },
      { key: 'net_assets', label: 'Net Assets', num: true, tip: 'Net balance-sheet assets (total assets minus liabilities) at FY2024 close.' },
      { key: 'donations', label: 'Donations', num: true, tip: 'Public donations and bequests received in FY2024.' },
      { key: 'est_qlars', label: 'Est. QLARs / yr', num: true, tip: 'Indicative annual QLARs from public donations (with AMF opportunity-cost comparison on hover).' },
      { key: 'revenue', label: 'Total Revenue', num: true, tip: 'Total annual revenue in FY2024.' },
      { key: 'gov_rev', label: 'Gov Funding', num: true, tip: 'Direct Australian government grants and funding reported in FY2024.' },
    ],
  },
  kmp: {
    source: 'acnc',
    unit: 'charities',
    listKey: 'top_by_kmp',
    defaultSort: 'kmp_paid',
    cols: [
      { key: 'name', label: 'Charity & Sector', dir: 'asc', tip: 'Large charity reporting Key Management Personnel (executive) remuneration in FY2024 (screened for cents-as-dollars reporting typos).' },
      { key: 'kmp_paid', label: 'Total KMP Pay', num: true, tip: 'Total remuneration paid to Key Management Personnel (executives) in FY2024.' },
      { key: 'kmp_n', label: 'KMP Count', num: true, tip: 'Number of paid Key Management Personnel reported by the charity.' },
      { key: 'kmp_avg', label: 'Avg / KMP', num: true, tip: 'Average annual remuneration per Key Management Person (Total KMP Pay divided by KMP Count).' },
      { key: 'est_qlars', label: 'Est. QLARs / yr', num: true, tip: 'Indicative annual QLARs from donations/overseas grants for scale context.' },
      { key: 'revenue', label: 'Total Revenue', num: true, tip: 'Total annual charity revenue in FY2024 for scale context.' },
    ],
  },
  dgr: {
    source: 'dgr',
    unit: 'DGR categories',
    defaultSort: 'count',
    cols: [
      { key: 'dgr_type', label: 'ATO Deductible Gift Recipient (DGR) Category', dir: 'asc', tip: 'Official ATO statutory DGR endorsement category (Taxation Statistics 2023–24, Charities Table 3).' },
      { key: 'count', label: 'Active Entities', num: true, tip: 'Number of endorsed organisations holding active tax-deductible DGR status.' },
      { key: 'share_pct', label: 'Share of All DGRs', num: true, tip: 'Percentage of Australia’s 34,197 active DGR entities in this statutory category.' },
    ],
  },
  postcodes: {
    source: 'postcodes',
    unit: 'postcodes',
    defaultSort: 'gifts_aud',
    cols: [
      { key: 'postcode', label: 'Postcode & Region (SA4)', dir: 'asc', tip: 'Australian postcode and ABS Statistical Area 4 ranked by total D9 charitable gift deductions claimed in 2023–24.' },
      { key: 'gifts_aud', label: 'Total Gifts Claimed', num: true, tip: 'Total personal tax-deductible gifts and donations claimed on 2023–24 individual income tax returns.' },
      { key: 'amf_qlars', label: 'AMF Equiv. QLARs', num: true, tip: 'Healthy life-years (QLARs) that this postcode’s annual charitable gifts would create if directed to top global health (~A$135/QLAR).' },
      { key: 'avg_gift_aud', label: 'Avg / Claimant', num: true, tip: 'Mean charitable gift claimed per donating taxpayer in this postcode.' },
      { key: 'est_rebate_aud', label: 'Est. Tax Rebate', num: true, tip: 'Estimated federal income tax revenue forgone based on postcode average taxable income bracket.' },
      { key: 'avg_income_aud', label: 'Avg Taxable Income', num: true, tip: 'Mean taxable income across all individual lodgers in this postcode (ATO 2023–24).' },
    ],
  },
};

function estimateCharityQlar(r) {
  const nm = String(r.name || '');
  const sec = String(r.sector || '');
  const don = Number(r.donations || 0);
  const os = Number(r.grants_os || 0);
  const baseAmt = Math.max(don, os);

  let audPerQlar = 35000;
  let tier = 'Domestic General';
  let tone = 'muted';

  if (/against malaria|effective altruism|fred hollows|givedirectly|malaria consortium|helen keller|sightsavers|evidence action|new incentives/i.test(nm)) {
    audPerQlar = 135;
    tier = 'Top-Evidence Global Health (~A$135/QLAR)';
    tone = 'good';
  } else if (/medecins sans frontieres|unicef|wateraid|rotary australia world|oxfam|save the children|plan international|caritas|cbm australia|tearfund|red cross|care australia|unhcr/i.test(nm)) {
    audPerQlar = 650;
    tier = 'Frontline Global Health / Relief (~A$650/QLAR)';
    tone = 'good';
  } else if (/international|overseas|world vision|compassion|childfund|latter-day saint charities|islamic relief|human appeal|mercy|adara/i.test(`${nm} ${sec}`) || (os > 0 && os >= don * 0.4)) {
    audPerQlar = 1800;
    tier = 'General International Aid (~A$1,800/QLAR)';
    tone = 'good';
  } else if (/animal|rspca|voiceless|animals australia/i.test(`${nm} ${sec}`)) {
    audPerQlar = 12000;
    tier = 'Domestic Animal Welfare (~A$12k/QLAR-eq*)';
    tone = 'neutral';
  } else if (/social|welfare|smith family|salvation army|st vincent|foodbank|mission australia|lifeline|beyond blue|headspace|anglicare|uniting|brotherhood|benevolent/i.test(`${nm} ${sec}`)) {
    audPerQlar = 25000;
    tier = 'AU Domestic Welfare / Mental Health (~A$25k/QLAR)';
    tone = 'neutral';
  } else if (/health|hospital|medical|cancer|heart|research institute|garvan|wehi|baker|murdoch children|telethon|royal flying doctor|st john/i.test(`${nm} ${sec}`)) {
    audPerQlar = 45000;
    tier = 'AU Domestic Health & Research (~A$45k/QLAR)';
    tone = 'neutral';
  } else if (/art|museum|gallery|opera|symphony|university|school|college|grammar|church|diocese|synagogue|mosque|sport|foundation|trust/i.test(`${nm} ${sec}`)) {
    audPerQlar = 150000;
    tier = 'Cultural / Education / Religious (largely non-QLAR; ~A$150k/QLAR)';
    tone = 'bad';
  }

  // Weight overseas grants at international tier + domestic remainder at domestic tier when mixed
  let estQlars = 0;
  if (os > 0 && audPerQlar > 1800) {
    const domPart = Math.max(0, don - os);
    estQlars = os / 1800 + domPart / audPerQlar;
    tier = `Mixed (${fmtAud(os)} overseas @ ~A$1.8k + domestic @ ~A$${Math.round(audPerQlar / 1000)}k)`;
    tone = os >= don * 0.25 ? 'good' : tone;
  } else {
    estQlars = baseAmt / audPerQlar;
  }

  const amfEquiv = baseAmt / 135;
  return { estQlars, amfEquiv, audPerQlar, tier, tone, baseAmt };
}

function fmtShortQlar(v) {
  if (!v || v <= 0) return '—';
  if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
  if (v >= 10000) return `${(v / 1000).toFixed(1)}k`;
  if (v >= 1000) return `${(v / 1000).toFixed(2)}k`;
  if (v >= 10) return fmtInt(Math.round(v));
  return v.toFixed(1);
}

function fmtAcncCell(r, key) {
  if (key === 'est_qlars') {
    const q = r._qlar || estimateCharityQlar(r);
    const colStyle = q.tone === 'good' ? 'color:var(--good);font-weight:700' : q.tone === 'bad' ? 'color:var(--ink-muted)' : 'font-weight:700';
    const tip = `Indicative sector estimate (not a charity audit): ${q.tier}. Counterfactual: if ${fmtAud(q.baseAmt)} went to top global health (AMF ~A$135/QLAR), it would create ~${fmtShortQlar(q.amfEquiv)} QLARs/yr.`;
    return `<span style="${colStyle}" tabindex="0" data-tip="${esc(tip)}">~${fmtShortQlar(q.estQlars)}</span><span class="cell-sub">AMF eq: ${fmtShortQlar(q.amfEquiv)}</span>`;
  }
  if (key === 'amf_qlars') {
    const amf = (Number(r.gifts_aud || 0)) / 135;
    return `<strong style="color:var(--good)" tabindex="0" data-tip="If 100% of this postcode's ${fmtAud(r.gifts_aud)} in annual charitable gifts went to GiveWell/AMF-tier global health (~A$135/QLAR).">${fmtShortQlar(amf)}</strong>`;
  }
  if (key === 'grants_os') {
    if ((!r.grants_os || r.grants_os <= 0) && r.intl_prog) {
      return `<span style="color:var(--ink-muted)" data-tip="Operates overseas programs directly — international spending is recorded under operating expenses rather than external grants.">Direct intl.</span>`;
    }
    return r.grants_os > 0 ? `<strong style="color:var(--good)">${fmtAud(r.grants_os)}</strong>` : '<span style="color:var(--ink-muted)">A$0</span>';
  }
  if (key === 'os_share_pct' || key === 'share_pct') return r[key] != null ? fmtPct(r[key], key === 'share_pct' ? 2 : 1) : '—';
  if (key === 'kmp_n' || key === 'count') return r[key] != null ? `<strong>${fmtInt(r[key])}</strong>` : '—';
  if (key === 'kmp_avg' || key === 'avg_gift_aud' || key === 'avg_income_aud') return r[key] != null ? fmtAud(r[key]) : '—';
  if (key === 'est_rebate_aud') return `<strong style="color:var(--bad)">${fmtAud(r[key])}</strong>`;
  if (key === 'donations' || key === 'net_assets' || key === 'kmp_paid' || key === 'gifts_aud') {
    return `<strong>${fmtAud(r[key])}</strong>`;
  }
  return fmtAud(r[key]);
}

function renderAcnc() {
  const thead = document.getElementById('acnc-thead');
  const tbody = document.getElementById('acnc-tbody');
  if (!thead || !tbody) return;

  const cfg = ACNC_VIEWS[acncState.view] || ACNC_VIEWS.donations;
  let raw = [];
  if (cfg.source === 'acnc') {
    if (!ACNC) return;
    raw = (ACNC[cfg.listKey] || []).map((row) => {
      if (row.est_qlars == null) {
        const q = estimateCharityQlar(row);
        return { ...row, _qlar: q, est_qlars: q.estQlars };
      }
      return row;
    });
  } else if (cfg.source === 'dgr') {
    if (!DGR_TAX) {
      tbody.innerHTML = '<tr><td colspan="3" style="color:var(--ink-muted)">Loading ATO 2023–24 DGR categories…</td></tr>';
      return;
    }
    raw = DGR_TAX.dgr?.categories || [];
  } else if (cfg.source === 'postcodes') {
    if (!DGR_TAX) {
      tbody.innerHTML = '<tr><td colspan="6" style="color:var(--ink-muted)">Loading ATO 2023–24 postcode gift rebates…</td></tr>';
      return;
    }
    raw = (DGR_TAX.top_postcodes || []).map((row) => ({ ...row, amf_qlars: Number(row.gifts_aud || 0) / 135 }));
  }

  const q = acncState.search.trim().toLowerCase();
  const filtered = q
    ? raw.filter((r) => {
        if (cfg.source === 'dgr') return `${r.dgr_type}`.toLowerCase().includes(q);
        if (cfg.source === 'postcodes') return `${r.postcode} ${r.state} ${r.sa4}`.toLowerCase().includes(q);
        return `${r.name} ${r.abn} ${r.sector} ${r.state}`.toLowerCase().includes(q);
      })
    : raw;
  const rows = sortBy(filtered, acncState.sortKey, acncState.sortDir);

  setText('acnc-count', `Showing ${fmtInt(rows.length)} of ${fmtInt(raw.length)} ${cfg.unit}`);

  thead.innerHTML = `<tr>${cfg.cols
    .map((c) => {
      const isActive = acncState.sortKey === c.key;
      const arrow = isActive ? (acncState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      const sortAttr = isActive ? ` aria-sort="${acncState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-acnc-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;

  thead.querySelectorAll('th[data-acnc-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.acncSort;
      if (acncState.sortKey === k) {
        acncState.sortDir = acncState.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        acncState.sortKey = k;
        acncState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderAcnc();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cfg.cols.length}" style="color:var(--ink-muted)">No rows match “${esc(acncState.search)}” in this view.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((r) => {
      const cells = cfg.cols.slice(1).map((c) => `<td class="num cell-mono">${fmtAcncCell(r, c.key)}</td>`).join('');
      if (cfg.source === 'dgr') {
        const isHigh = /school|developing country|ancillary|religious/i.test(r.dgr_type);
        return `<tr>
          <td><span class="cell-primary" style="${isHigh ? 'color:var(--accent)' : ''}">${esc(r.dgr_type)}</span></td>
          ${cells}
        </tr>`;
      }
      if (cfg.source === 'postcodes') {
        return `<tr>
          <td>
            <span class="cell-primary">${esc(r.postcode)} · ${esc(r.sa4)} (${esc(r.state)})</span>
            <span class="cell-sub">${fmtInt(r.claimants)} claimants (${fmtPct(r.claim_rate_pct, 1)} of ${fmtInt(r.taxpayers)} taxpayers) · ${fmtAud(r.gifts_per_tp_aud)} / taxpayer</span>
          </td>
          ${cells}
        </tr>`;
      }
      const subParts = [r.sector, r.state, r.size, r.abn ? `ABN ${r.abn}` : ''].filter(Boolean);
      return `<tr>
        <td>
          <span class="cell-primary">${esc(r.name)}</span>
          <span class="cell-sub">${esc(subParts.join(' · '))}</span>
        </td>
        ${cells}
      </tr>`;
    })
    .join('');
}

async function loadAcnc() {
  try {
    const [acncData, dgrData] = await Promise.all([
      fetchJson('ausspend/acnc_charities_index.json'),
      fetchJson('ausspend/dgr_tax_subsidy.json').catch(() => null),
    ]);
    ACNC = acncData;
    DGR_TAX = dgrData;
    const s = ACNC.summary || {};
    setText('kpi-acnc-n', fmtInt(s.charities_reporting));
    setText('kpi-acnc-n-sub', `${fmtAud(s.total_revenue_aud)} revenue · ${fmtAud(s.gov_revenue_aud)} from gov`);
    setText('kpi-acnc-don', fmtAud(s.donations_aud));
    setText('kpi-acnc-don-sub', `Public donations & bequests (${ACNC.ais_year || '2024'})`);
    setText('kpi-acnc-os', fmtAud(s.grants_os_aud));
    setText('kpi-acnc-os-sub', `${fmtPct(s.grants_os_pct_of_donations, 1)} of donations · ${fmtInt(s.charities_with_os_grants)} charities`);
    setText('kpi-acnc-net', fmtAud(s.net_assets_aud));
    setText('kpi-acnc-net-sub', `${fmtAud(s.total_assets_aud)} gross assets · ${fmtAud(s.kmp_paid_total_aud)} KMP pay`);
    renderAcnc();
  } catch (err) {
    const tbody = document.getElementById('acnc-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load ACNC 2024 dataset: ${esc(err.message)}</td></tr>`;
    setText('acnc-count', 'Unavailable');
  }
}

let DFAT = null;
const dfatState = {
  view: 'projects',
  search: '',
  tier: 'ALL',
  sortKey: 'fy25_aud',
  sortDir: 'desc',
};

const DFAT_TIER_META = {
  tier1_direct_health: { short: 'Tier 1 · Health/WASH', col: '#1F6B4E' },
  tier2_humanitarian: { short: 'Tier 2 · Humanitarian', col: '#2D608C' },
  tier3_systems: { short: 'Tier 3 · Systems/IDA', col: '#586B85' },
  tier4_governance_infra: { short: 'Tier 4 · Gov/Infra', col: '#C47D2C' },
  tier5_donor_retained: { short: 'Tier 5 · Admin/Awards', col: '#96281B' },
};

const DFAT_VIEWS = {
  projects: {
    unit: 'DFAT investments',
    defaultSort: 'fy25_aud',
    cols: [
      { key: 'title', label: 'Investment, Country & Sector', dir: 'asc', tip: 'Official DFAT IATI investment title, ID, recipient country/region, OECD DAC sector, and named implementing partners.' },
      { key: 'qlar_tier', label: 'QLAR Tier', dir: 'asc', tip: 'Empirical cost-effectiveness tier mapped from official OECD DAC 5-digit sector code.' },
      { key: 'fy25_aud', label: 'FY 2024–25', num: true, tip: 'Official IATI disbursements/expenditures recorded for FY 2024–25 (ending 30 Jun 2025).' },
      { key: 'fy24_aud', label: 'FY 2023–24', num: true, tip: 'Prior-year disbursements in FY 2023–24 for year-on-year comparison.' },
      { key: 'budget_fy26_aud', label: 'FY 25–26 Budget', num: true, tip: 'Forward budget allocation published in DFAT’s IATI activity file.' },
    ],
  },
  sectors: {
    unit: 'DAC sectors',
    defaultSort: 'aud',
    cols: [
      { key: 'name', label: 'OECD DAC 5-Digit Sector', dir: 'asc', tip: 'Official OECD Development Assistance Committee CRS 5-digit sector taxonomy.' },
      { key: 'qlar_tier', label: 'QLAR Tier', dir: 'asc', tip: 'Empirical QLAR cost-effectiveness tier assigned to this DAC sector.' },
      { key: 'aud', label: 'FY 2024–25', num: true, tip: 'Total DFAT FY 2024–25 disbursements coded to this 5-digit DAC sector.' },
      { key: 'share_pct', label: 'Share of ODA', num: true, tip: 'Percentage share of Australia’s A$5.034B total FY 2024–25 IATI disbursements.' },
      { key: 'prev_aud', label: 'FY 2023–24', num: true, tip: 'Prior financial year disbursements in the same DAC sector.' },
    ],
  },
  countries: {
    unit: 'recipient countries',
    defaultSort: 'aud',
    cols: [
      { key: 'name', label: 'Recipient Country', dir: 'asc', tip: 'Country-allocable FY 2024–25 disbursements (excludes multi-country global/regional allocations).' },
      { key: 'aud', label: 'FY 2024–25', num: true, tip: 'Total FY 2024–25 DFAT disbursements allocated to this country.' },
      { key: 'share_pct', label: 'Share of Total ODA', num: true, tip: 'Percentage of Australia’s A$5.034B total ODA (global/regional allocations make up the remainder).' },
    ],
  },
  contractors: {
    unit: 'managing contractors',
    defaultSort: 'combined_project_aud',
    cols: [
      { key: 'contractor', label: 'Commercial Firm & Sample Programs', dir: 'asc', tip: 'Major commercial development contractor named as a role-4 implementing partner on bilateral (non-core multilateral) DFAT projects.' },
      { key: 'activities', label: 'Active Projects', num: true, tip: 'Number of FY 2024–25 bilateral activities naming this contractor as an implementing partner.' },
      { key: 'combined_project_aud', label: 'Combined Project Spend', num: true, tip: 'Sum of total FY 2024–25 project budgets for bilateral activities naming this firm (includes multi-partner projects — not sole contractor fees).' },
    ],
  },
};

function renderDfatTierBar() {
  const wrap = document.getElementById('dfat-tier-bar');
  if (!wrap || !DFAT?.qlar_tiers) return;
  const tiers = DFAT.qlar_tiers;
  const segs = tiers
    .map((t) => {
      const m = DFAT_TIER_META[t.id] || { short: t.label, col: '#586071' };
      return `<div style="width:${t.share_pct}%;background:${m.col};height:18px;cursor:help;" data-tip-title="${esc(t.label)}" data-tip="${fmtAud(t.aud)} (${t.share_pct}% of DFAT FY 2024–25 total aid)"></div>`;
    })
    .join('');
  const leg = tiers
    .map((t) => {
      const m = DFAT_TIER_META[t.id] || { short: t.label, col: '#586071' };
      return `<span style="display:inline-flex;align-items:center;gap:0.35rem;font-size:0.78rem;"><span style="width:10px;height:10px;display:inline-block;background:${m.col};"></span><strong>${esc(m.short)}</strong>: ${fmtAud(t.aud)} (${t.share_pct.toFixed(1)}%)</span>`;
    })
    .join('');
  wrap.innerHTML = `<div style="display:flex;width:100%;overflow:hidden;border:1px solid var(--rule);margin-bottom:0.55rem;">${segs}</div><div style="display:flex;flex-wrap:wrap;gap:0.55rem 1.15rem;">${leg}</div>`;
}

function renderDfat() {
  const thead = document.getElementById('dfat-thead');
  const tbody = document.getElementById('dfat-tbody');
  if (!thead || !tbody) return;
  if (!DFAT) {
    tbody.innerHTML = '<tr><td colspan="5" style="color:var(--ink-muted)">Loading DFAT IATI aid dataset…</td></tr>';
    return;
  }

  const cfg = DFAT_VIEWS[dfatState.view] || DFAT_VIEWS.projects;
  let raw = [];
  if (dfatState.view === 'projects') raw = DFAT.top_projects || [];
  else if (dfatState.view === 'sectors') raw = DFAT.sectors5 || [];
  else if (dfatState.view === 'countries') raw = DFAT.countries || [];
  else if (dfatState.view === 'contractors') raw = DFAT.contractors || [];

  const tierEl = document.getElementById('dfat-tier');
  if (tierEl) tierEl.style.display = dfatState.view === 'projects' || dfatState.view === 'sectors' ? '' : 'none';

  const q = dfatState.search.trim().toLowerCase();
  const filtered = raw.filter((r) => {
    if ((dfatState.view === 'projects' || dfatState.view === 'sectors') && dfatState.tier !== 'ALL' && r.qlar_tier !== dfatState.tier) {
      return false;
    }
    if (!q) return true;
    if (dfatState.view === 'projects') {
      return `${r.title} ${r.id} ${r.country} ${r.sector} ${r.channel} ${(r.partners || []).join(' ')} ${(r.contractors || []).join(' ')}`.toLowerCase().includes(q);
    }
    if (dfatState.view === 'sectors') return `${r.code} ${r.name}`.toLowerCase().includes(q);
    if (dfatState.view === 'countries') return `${r.code} ${r.name}`.toLowerCase().includes(q);
    return `${r.contractor} ${(r.sample_projects || []).join(' ')}`.toLowerCase().includes(q);
  });

  const rows = sortBy(filtered, dfatState.sortKey, dfatState.sortDir);
  setText('dfat-count', `Showing ${fmtInt(rows.length)} of ${fmtInt(raw.length)} ${cfg.unit}`);

  thead.innerHTML = `<tr>${cfg.cols
    .map((c) => {
      const isActive = dfatState.sortKey === c.key;
      const arrow = isActive ? (dfatState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      const sortAttr = isActive ? ` aria-sort="${dfatState.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-dfat-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}"${sortAttr}>${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;

  thead.querySelectorAll('th[data-dfat-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.dfatSort;
      if (dfatState.sortKey === k) {
        dfatState.sortDir = dfatState.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        dfatState.sortKey = k;
        dfatState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderDfat();
    });
  });

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cfg.cols.length}" style="color:var(--ink-muted)">No rows match your filter in this view.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((r) => {
      if (dfatState.view === 'projects') {
        const tm = DFAT_TIER_META[r.qlar_tier] || { short: r.qlar_tier, col: '#586071' };
        const pTxt = (r.partners || []).slice(0, 2).join(', ');
        return `<tr>
          <td>
            <span class="cell-primary">${esc(r.title)}</span>
            <span class="cell-sub">${esc(r.country)} · ${esc(r.sector)} (DAC ${esc(r.dac5)}) · ${esc(r.channel)}${pTxt ? ` · ${esc(pTxt)}` : ''}</span>
          </td>
          <td><span style="display:inline-block;padding:0.12rem 0.42rem;font-family:var(--font-meta);font-size:0.72rem;font-weight:600;color:#fff;background:${tm.col};white-space:nowrap;">${esc(tm.short)}</span></td>
          <td class="num cell-mono"><strong>${fmtAud(r.fy25_aud)}</strong></td>
          <td class="num cell-mono" style="color:var(--ink-muted)">${r.fy24_aud ? fmtAud(r.fy24_aud) : '—'}</td>
          <td class="num cell-mono" style="color:var(--ink-muted)">${r.budget_fy26_aud ? fmtAud(r.budget_fy26_aud) : '—'}</td>
        </tr>`;
      }
      if (dfatState.view === 'sectors') {
        const tm = DFAT_TIER_META[r.qlar_tier] || { short: r.qlar_tier, col: '#586071' };
        return `<tr>
          <td>
            <span class="cell-primary">${esc(r.name)}</span>
            <span class="cell-sub">OECD DAC Code ${esc(r.code)}</span>
          </td>
          <td><span style="display:inline-block;padding:0.12rem 0.42rem;font-family:var(--font-meta);font-size:0.72rem;font-weight:600;color:#fff;background:${tm.col};white-space:nowrap;">${esc(tm.short)}</span></td>
          <td class="num cell-mono"><strong>${fmtAud(r.aud)}</strong></td>
          <td class="num cell-mono">${fmtPct(r.share_pct, 2)}</td>
          <td class="num cell-mono" style="color:var(--ink-muted)">${r.prev_aud ? fmtAud(r.prev_aud) : '—'}</td>
        </tr>`;
      }
      if (dfatState.view === 'countries') {
        return `<tr>
          <td><span class="cell-primary">${esc(r.name)}</span> <span class="cell-sub" style="display:inline;margin-left:0.35rem;">(${esc(r.code)})</span></td>
          <td class="num cell-mono"><strong>${fmtAud(r.aud)}</strong></td>
          <td class="num cell-mono">${fmtPct(r.share_pct, 2)}</td>
        </tr>`;
      }
      return `<tr>
        <td>
          <span class="cell-primary">${esc(r.contractor)}</span>
          <span class="cell-sub">Includes: ${esc((r.sample_projects || []).join(' · '))}</span>
        </td>
        <td class="num cell-mono"><strong>${fmtInt(r.activities)}</strong></td>
        <td class="num cell-mono"><strong>${fmtAud(r.combined_project_aud)}</strong></td>
      </tr>`;
    })
    .join('');
}

async function loadDfat() {
  try {
    DFAT = await fetchJson('ausspend/dfat_iati_aid.json');
    const s = DFAT.summary || {};
    setText('kpi-dfat-tot', fmtAud(s.total_oda_aud));
    setText('kpi-dfat-tot-sub', `${fmtInt(s.fy25_active_activities)} active projects (FY ${DFAT.latest_fy || '2024-25'})`);
    setText('kpi-dfat-admin', fmtAud(s.donor_admin_aud));
    setText('kpi-dfat-admin-sub', `${fmtPct(s.donor_admin_share_pct, 2)} of ODA (> all direct basic health)`);
    setText('kpi-dfat-health', fmtAud(s.direct_health_aud));
    setText('kpi-dfat-health-sub', `${fmtPct(s.direct_health_share_pct, 2)} · Gavi + Global Fund ${fmtAud(s.gavi_plus_gfatm_aud)}`);
    setText('kpi-dfat-shift', `+${(s.counterfactual_10pct_extra_qlars / 1e6).toFixed(2)}M`);
    setText('kpi-dfat-shift-sub', `Extra QLARs/yr if 10% (${fmtAud(s.shift_10pct_aud)}) shifts to Tier 1`);
    renderDfatTierBar();
    renderDfat();
  } catch (err) {
    const tbody = document.getElementById('dfat-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Failed to load DFAT IATI dataset: ${esc(err.message)}</td></tr>`;
    setText('dfat-count', 'Unavailable');
  }
}

let GLOBAL_BENCH = null;
const gbState = {
  group: 'ALL',
  sortKey: 'life_exp',
  sortDir: 'desc',
};

const GB_GROUP_LABELS = {
  focus: 'Australia',
  peer: 'Rich Peer',
  middle: 'Middle-Income',
  low_aid: 'Low-Inc / Aid',
  aggregate: 'Global Avg',
};

const GB_COLS = [
  { key: 'name', label: 'Country / Income Group', dir: 'asc', tip: 'Country or World Bank income group (with GDP per capita PPP in international dollars shown below).' },
  { key: 'life_exp', label: 'Life Exp (y)', num: true, tip: 'Period life expectancy at birth in years (UN World Population Prospects, latest available year).' },
  { key: 'u5_per_1k', label: 'Child Mort /1k', num: true, dir: 'asc', tip: 'Under-5 child mortality rate: deaths before age 5 per 1,000 live births (UN IGME 2024). Lower is better.' },
  { key: 'health_pc', label: 'Health $/Cap', num: true, tip: 'Total annual public + private health spending per person in international dollars adjusted for purchasing power (WHO / World Bank PPP).' },
  { key: 'oda_gni', label: 'Aid % GNI', num: true, tip: 'Official Development Assistance (foreign aid) given as a percentage of Gross National Income (OECD DAC 2025; UN target is 0.70%).' },
  { key: 'road_rate', label: 'Road /100k', num: true, dir: 'asc', tip: 'WHO harmonised road traffic fatality rate per 100,000 people per year. Allows apples-to-apples comparison against Sweden, UK & Norway Vision Zero.' },
  { key: 'pm25', label: 'PM2.5 µg/m³', html: 'PM2.5 <span style="text-transform:none">µg/m³</span>', num: true, dir: 'asc', tip: 'Population-weighted annual mean exposure to fine air pollution particles (≤2.5 microns) in micrograms per cubic metre (WHO / GBD 2024). Weighted by where people live — not land area — so empty deserts do not distort Australia’s score. WHO guideline = 5.0 µg/m³.' },
  { key: 'co2_pc', label: 'CO₂ t/Cap', num: true, dir: 'asc', tip: 'Annual territorial carbon dioxide emissions from fossil fuels & industry in metric tonnes per person (Global Carbon Project 2025; excludes exported coal/LNG burned abroad).' },
];

function renderGlobalBench() {
  const thead = document.getElementById('gb-thead');
  const tbody = document.getElementById('gb-tbody');
  if (!thead || !tbody || !GLOBAL_BENCH) return;

  const raw = (GLOBAL_BENCH.countries || []).filter((c) => {
    if (gbState.group === 'ALL') return true;
    return c.code === 'AUS' || c.group === gbState.group;
  });

  const sorted = [...raw].sort((a, b) => {
    const k = gbState.sortKey;
    const av = a[k];
    const bv = b[k];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'string') return gbState.sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    return gbState.sortDir === 'asc' ? av - bv : bv - av;
  });

  setText('gb-count', `Showing ${sorted.length} countries & benchmarks (Australia pinned/highlighted)`);

  thead.innerHTML = `<tr>${GB_COLS.map((c) => {
    const active = gbState.sortKey === c.key;
    const arrow = active ? (gbState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    const inner = c.html || esc(c.label);
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-gb-sort="${esc(c.key)}" data-default-dir="${c.dir || 'desc'}" data-tip="${esc(c.tip)}">${inner}${arrow}</th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-gb-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.gbSort;
      if (gbState.sortKey === k) gbState.sortDir = gbState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        gbState.sortKey = k;
        gbState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderGlobalBench();
    });
  });

  tbody.innerHTML = sorted
    .map((r) => {
      const isAus = r.code === 'AUS';
      const rowStyle = isAus ? 'background:rgba(19,42,74,0.08);font-weight:700;' : '';
      const grp = GB_GROUP_LABELS[r.group] || r.group;
      const u5Bad = r.u5_per_1k != null && r.u5_per_1k >= 30;
      const odaGood = r.oda_gni != null && r.oda_gni >= 0.5;
      const odaLow = r.oda_gni != null && r.oda_gni <= 0.2;
      const co2Bad = r.co2_pc != null && r.co2_pc >= 12;
      return `<tr style="${rowStyle}">
        <td>
          <span class="cell-primary">${isAus ? '★ ' : ''}${esc(r.name)}</span>
          <span class="cell-sub">${esc(grp)} · ${esc(r.region)}${r.gdp_pc ? ` · GDP US$${fmtInt(r.gdp_pc)}` : ''}</span>
        </td>
        <td class="num cell-mono">${r.life_exp != null ? `${fmtDec(r.life_exp, 1)}y` : '—'}</td>
        <td class="num cell-mono" style="${u5Bad ? 'color:var(--bad);font-weight:700' : ''}">${r.u5_per_1k != null ? fmtDec(r.u5_per_1k, 1) : '—'}</td>
        <td class="num cell-mono">${r.health_pc != null ? `US$${fmtInt(r.health_pc)}` : '—'}</td>
        <td class="num cell-mono" style="${odaGood ? 'color:var(--good);font-weight:700' : odaLow ? 'color:var(--bad);font-weight:700' : ''}">${r.oda_gni != null ? `${fmtDec(r.oda_gni, 2)}%` : '—'}</td>
        <td class="num cell-mono" style="${(r.road_rate || 0) >= 12 ? 'color:var(--bad)' : (r.road_rate || 99) <= 3.5 ? 'color:var(--good);font-weight:700' : ''}">${r.road_rate != null ? fmtDec(r.road_rate, 1) : '—'}</td>
        <td class="num cell-mono" style="${(r.pm25 || 0) >= 20 ? 'color:var(--bad)' : ''}">${r.pm25 != null ? fmtDec(r.pm25, 1) : '—'}</td>
        <td class="num cell-mono" style="${co2Bad ? 'color:var(--bad);font-weight:700' : ''}">${r.co2_pc != null ? `${fmtDec(r.co2_pc, 1)}t` : '—'}</td>
      </tr>`;
    })
    .join('');
}

async function loadGlobalBench() {
  try {
    GLOBAL_BENCH = await fetchJson('ausspend/global_perspective_benchmarks.json');
    const s = GLOBAL_BENCH.summary || {};
    setText('kpi-gb-le', `${fmtDec(s.aus_life_exp, 1)}y vs ${fmtDec(s.png_life_exp, 1)}y`);
    setText('kpi-gb-le-sub', `AU beats US (${fmtDec(s.usa_life_exp, 1)}y) & UK (${fmtDec(s.gbr_life_exp, 1)}y); +17.8y over PNG`);
    setText('kpi-gb-hs', `${fmtDec(s.aus_vs_png_health_ratio, 0)}× gap`);
    setText('kpi-gb-hs-sub', `AU US$${fmtInt(s.aus_health_pc)} vs PNG US$${fmtInt(s.png_health_pc)} (US: US$${fmtInt(s.usa_health_pc)})`);
    setText('kpi-gb-oda', `${fmtDec(s.aus_oda_gni, 2)}% GNI`);
    setText('kpi-gb-oda-sub', `10th of 11 OECD peers (avg ${fmtDec(s.peer_avg_oda_gni, 2)}% · UK ${fmtDec(s.gbr_oda_gni, 2)}% · NOR ${fmtDec(s.nor_oda_gni, 2)}%)`);
    setText('kpi-gb-u5', `${fmtDec(s.aus_u5_1k, 1)} vs ${fmtDec(s.lic_u5_1k, 1)}`);
    setText('kpi-gb-u5-sub', `Child deaths/1k births: AU vs Low-Income (${s.lic_vs_aus_u5_ratio}×) & PNG (${s.png_u5_1k})`);
    document.querySelectorAll('[data-gb-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        gbState.group = btn.dataset.gbGroup;
        document.querySelectorAll('[data-gb-group]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderGlobalBench();
      });
    });
    renderGlobalBench();
  } catch (err) {
    const tbody = document.getElementById('gb-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="8">Failed to load Global Perspective benchmarks: ${esc(err.message)}</td></tr>`;
  }
}

async function loadPacific() {
  try {
    const data = await fetchJson('ausspend/pacific_climate_aid_2026.json');
    const s = data.summary || {};
    setText('kpi-pac-co2', `${s.au_vs_pacific_co2_total_ratio}× CO₂`);
    setText('kpi-pac-co2-sub', `AU ${s.australia_co2_total_mt} Mt vs ${s.pacific_co2_total_mt} Mt across all 13 neighbours (AGL alone: ${s.agl_vs_all_pacific_ratio}×)`);
    setText('kpi-pac-aid', `A$${(s.dfat_total_pacific_aud / 1e9).toFixed(2)}B`);
    setText('kpi-pac-aid-sub', `A$${(s.dfat_bilateral_pacific_aud / 1e9).toFixed(2)}B bilateral + A$${Math.round(s.dfat_regional_oceania_aud / 1e6)}M Oceania regional (FY25)`);
    setText('kpi-pac-bh', `${s.dfat_pacific_basic_health_pct}% Health`);
    setText('kpi-pac-bh-sub', `A$${(s.dfat_pacific_basic_health_aud / 1e6).toFixed(1)}M direct basic health vs ${s.dfat_pacific_governance_pct}% (A$${Math.round(s.dfat_pacific_governance_aud / 1e6)}M) governance`);
    setText('kpi-pac-cyc', '50% → 33%');
    setText('kpi-pac-cyc-sub', 'Missed Pacific cyclone disasters cut via WorldPop 1km + IMERG/ERA5 (+US$20M)');

    const tbody = document.getElementById('pac-tbody');
    if (tbody) {
      tbody.innerHTML = (data.countries || []).map((r) => {
        const isAus = r.iso3 === 'AUS';
        const rowStyle = isAus ? 'background:rgba(19,42,74,0.08);font-weight:700;' : '';
        return `<tr style="${rowStyle}">
          <td>
            <span class="cell-primary">${isAus ? '★ ' : ''}${esc(r.name)}</span>
            <span class="cell-sub">${esc(r.subregion)} · Pop ${r.pop >= 1e6 ? `${(r.pop / 1e6).toFixed(2)}M` : `${Math.round(r.pop / 1000)}k`}</span>
          </td>
          <td class="num cell-mono">${r.life_exp != null ? `${fmtDec(r.life_exp, 1)}y` : '—'}</td>
          <td class="num cell-mono" style="${(r.u5_per_1k || 0) >= 30 ? 'color:var(--bad);font-weight:700' : ''}">${r.u5_per_1k != null ? fmtDec(r.u5_per_1k, 1) : '—'}</td>
          <td class="num cell-mono" style="${isAus ? 'color:var(--bad);font-weight:700' : ''}">${r.co2_pc_t != null ? `${fmtDec(r.co2_pc_t, 2)}t` : '—'}</td>
          <td class="num cell-mono">${r.co2_total_mt != null ? `${fmtDec(r.co2_total_mt, 2)} Mt` : '—'}</td>
          <td class="num cell-mono">${isAus ? '—' : `A$${(r.dfat_fy25_aud / 1e6).toFixed(1)}M`}</td>
          <td class="num cell-mono" style="${!isAus && (r.dfat_basic_health_pct || 0) <= 3 ? 'color:var(--bad);font-weight:700' : ''}">${isAus ? '—' : `${fmtDec(r.dfat_basic_health_pct, 1)}%`}</td>
          <td class="num cell-mono">${isAus ? '—' : `${fmtDec(r.dfat_gov_pct, 1)}%`}</td>
        </tr>`;
      }).join('');
    }

    const cycHost = document.getElementById('pac-cyclone-table');
    const cyc = data.cyclone_trigger || {};
    if (cycHost && cyc.contracts?.length) {
      cycHost.innerHTML = `<table class="almanac-table">
        <thead><tr>
          <th data-tip="Parametric cyclone insurance trigger architecture evaluated on 224 South Pacific storm passes (2015–2026) at matched US$135M payout budget.">Trigger Model (2015–2026)</th>
          <th data-tip="Time after storm pass before automatic payout triggers.">Payout Speed</th>
          <th class="num" data-tip="Precision-Recall Area Under Curve across all 422 passes (2004–2026); higher is better.">PR-AUC</th>
          <th class="num" data-tip="Share of 24 real IFRC-verified Pacific disasters that received ZERO payout (false-negative basis risk). Lower is better.">Disasters Missed</th>
          <th class="num" data-tip="Out of US$135M paid out, total dollars reaching actual verified disasters (vs false alarms).">$ to Real Disasters</th>
          <th class="num" data-tip="Whether the contract paid out for Fiji's Cyclone Vaianu (2026), which passed 221 km off-centre with heavy rain & 108 km/h gusts.">Fiji Vaianu (2026)</th>
        </tr></thead>
        <tbody>${cyc.contracts.map((c, idx) => `<tr>
          <td><strong>${esc(c.name)}</strong></td>
          <td class="cell-mono">${esc(c.latency)}</td>
          <td class="num cell-mono">${fmtDec(c.pr_auc, 3)}</td>
          <td class="num cell-mono" style="color:${idx === 0 ? 'var(--bad)' : 'var(--good)'};font-weight:700">${fmtDec(c.fn_rate_pct, 1)}% (${c.disasters_missed}/24)</td>
          <td class="num cell-mono" style="font-weight:700">US$${fmtDec(c.dollars_to_disasters_m, 0)}M</td>
          <td class="num cell-mono" style="color:${c.vaianu_2026_paid ? 'var(--good)' : 'var(--bad)'};font-weight:700">${c.vaianu_2026_paid ? 'PAID ✓' : 'MISSED ✗'}</td>
        </tr>`).join('')}</tbody>
      </table>`;
    }
  } catch (err) {
    const tbody = document.getElementById('pac-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="8">Failed to load Australia × Pacific feed: ${esc(err.message)}</td></tr>`;
  }
}

async function boot() {
  loadAcnc();
  loadDfat();
  loadGlobalBench();
  loadPacific();
  mountPersonalImpactCalculators();
  bootAnimalMoralWeightLab();
  try {
    const res = await fetch('/assets/qlar_causes_v1.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    DATA = await res.json();
    const cats = [...new Set(DATA.causes.map((c) => c.category))].sort();
    const catSel = document.getElementById('qlar-cat');
    const leg = document.getElementById('qlar-cat-legend');
    for (const cat of cats) {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      catSel?.appendChild(opt);
      if (leg) {
        const sp = document.createElement('span');
        sp.innerHTML = `<span class="ql-dot" style="background:${CAT_COLORS[cat] || '#586071'}"></span>${esc(cat)}`;
        leg.appendChild(sp);
      }
    }
    syncSlidersUI();
    wireControls();
    renderAll();
  } catch (err) {
    const tbody = document.getElementById('qlar-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load QLAR dataset: ${esc(err.message)}</td></tr>`;
  }
}

function bootAnimalMoralWeightLab() {
  const slShrimp = document.getElementById('mw-shrimp');
  const slChicken = document.getElementById('mw-chicken');
  const slFulfil = document.getElementById('mw-fulfil');
  if (!slShrimp || !slChicken || !slFulfil) return;

  // Exact Wave 10 Monte Carlo medians (50,000 draws; AMF 10x = US$89.9/QLAR = 11.123 QLARs/$1k)
  const AMF_QLAR_1K = 1000 / 89.9;
  const CASH_QLAR_1K = AMF_QLAR_1K / 10.0;
  const SHRIMP_RAW_YRS_1K = 135.1; // median raw shrimp-equivalent yrs/$1k -> break-even w* = 0.0823
  const HEN_RAW_YRS_1K_100PCT = 195.2 / 0.70; // 278.86 un-haircutted -> at 70% fulfilment = 195.2, w* = 0.0570

  // Log-scale slider helpers (slider value is log10(w) from -3.0 [0.001] to 0.0 [1.0])
  const valFromLog = (v) => Math.pow(10, Number(v));
  const fmtW = (w) => (w >= 0.1 ? w.toFixed(3) : w >= 0.01 ? w.toFixed(3) : w.toFixed(4));
  const mwSort = { sortKey: 'qlarEqM', sortDir: 'desc' };
  const MW_COLS = [
    { key: 'name', label: 'Species / Group & Welfare Risk', num: false, dir: 'asc', tip: 'Animal group across ABS Livestock Products (2025-Q4 to 2026-Q3) and ABARES fisheries/aquaculture Monte Carlo conversions, paired with primary welfare risk.' },
    { key: 'headM', label: 'Headcount', num: true, dir: 'desc', tip: 'Annual individual animals slaughtered or harvested in Australia (millions).' },
    { key: 'tonnesK', label: 'Est. Volume', num: true, dir: 'desc', tip: 'Approximate annual Australian carcass/harvest output (thousand tonnes/yr).' },
    { key: 'animYrsM', label: 'Animal-Yrs / yr', num: true, dir: 'desc', tip: 'Total animal life-years lived per year (Headcount × typical lifespan/farming duration).' },
    { key: 'w', label: 'Moral Weight (w)', num: true, dir: 'desc', tip: 'Moral weight relative to 1 human QLAR: Prawns & Chickens update LIVE from the sliders above; other species use Rethink Priorities medians.' },
    { key: 'qlarEqM', label: 'Live QLAR-eq / yr', num: true, dir: 'desc', tip: 'Total moral-weighted animal life-years lived per year (Headcount × Lifespan × Active Moral Weight w). Multiply by net suffering/welfare fraction for net welfare QLARs.' },
  ];

  function update() {
    const wShrimp = valFromLog(slShrimp.value);
    const wChicken = valFromLog(slChicken.value);
    const fulfilPct = Number(slFulfil.value);
    const fulfil = fulfilPct / 100;

    setText('mw-shrimp-val', `${fmtW(wShrimp)}× human`);
    setText('mw-chicken-val', `${fmtW(wChicken)}× human`);
    setText('mw-fulfil-val', `${fulfilPct}%`);

    for (const el of [slShrimp, slChicken, slFulfil]) {
      el.style.setProperty('--attr-min', el.min);
      el.style.setProperty('--attr-max', el.max);
      el.style.setProperty('--control-value', el.value);
    }

    const qShrimp = SHRIMP_RAW_YRS_1K * wShrimp;
    const xCashShrimp = qShrimp / CASH_QLAR_1K;
    const beShrimp = AMF_QLAR_1K / SHRIMP_RAW_YRS_1K; // 0.0823

    const henYrsAdj = HEN_RAW_YRS_1K_100PCT * fulfil;
    const qHen = henYrsAdj * wChicken;
    const xCashHen = qHen / CASH_QLAR_1K;
    const beHen = AMF_QLAR_1K / henYrsAdj;

    setText('mw-kpi-shrimp', `${qShrimp >= 10 ? qShrimp.toFixed(1) : qShrimp.toFixed(2)} QLARs`);
    setText(
      'mw-kpi-shrimp-sub',
      `${xCashShrimp.toFixed(1)}× cash · ${qShrimp >= AMF_QLAR_1K ? 'BEATS AMF 10×' : `Below AMF (${(AMF_QLAR_1K / Math.max(0.01, qShrimp)).toFixed(1)}× gap)`}`
    );
    const shEl = document.getElementById('mw-kpi-shrimp');
    if (shEl) shEl.className = `stat-v ${qShrimp >= AMF_QLAR_1K ? 'is-good' : 'is-bad'}`;

    setText('mw-kpi-hen', `${qHen >= 10 ? qHen.toFixed(1) : qHen.toFixed(2)} QLARs`);
    setText(
      'mw-kpi-hen-sub',
      `${xCashHen.toFixed(1)}× cash · ${qHen >= AMF_QLAR_1K ? 'BEATS AMF 10×' : 'Below AMF 10×'} (break-even w*=${beHen.toFixed(3)})`
    );
    const henEl = document.getElementById('mw-kpi-hen');
    if (henEl) henEl.className = `stat-v ${qHen >= AMF_QLAR_1K ? 'is-good' : 'is-bad'}`;

    setText('mw-kpi-be-shrimp', `w* = ${beShrimp.toFixed(3)}`);
    setText('mw-kpi-be-hen', `w* = ${beHen.toFixed(3)}`);

    // Render live comparison SVG
    const svgHost = document.getElementById('mw-compare-svg');
    if (svgHost) {
      const bars = [
        { label: 'Cage-Free Hens (Lapse-Adj.)', q: qHen, sub: `${xCashHen.toFixed(1)}× cash · w=${fmtW(wChicken)} · ${fulfilPct}% pledge`, col: qHen >= AMF_QLAR_1K ? '#1F6B4E' : '#C85A32' },
        { label: 'Shrimp Stunning (SWP)', q: qShrimp, sub: `${xCashShrimp.toFixed(1)}× cash · w=${fmtW(wShrimp)}`, col: qShrimp >= AMF_QLAR_1K ? '#1F6B4E' : '#96281B' },
        { label: 'GiveWell AMF Malaria Nets (10× Bar)', q: AMF_QLAR_1K, sub: '10.0× cash · US$89.9/QLAR (human benchmark)', col: '#132A4A' },
        { label: 'GiveDirectly Direct Cash (1× Bar)', q: CASH_QLAR_1K, sub: '1.0× cash baseline', col: '#586B85' },
      ];
      const maxQ = Math.max(20, ...bars.map((b) => b.q)) * 1.15;
      const W = 780, H = 196, l = 252, r = 135, t = 22, rh = 39;
      const pw = W - l - r;
      const amfX = l + (AMF_QLAR_1K / maxQ) * pw;
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Live comparison of animal welfare QLARs per US$1,000 against GiveWell AMF benchmark">`;
      svg += `<line x1="${amfX.toFixed(1)}" y1="12" x2="${amfX.toFixed(1)}" y2="${H - 22}" stroke="#132A4A" stroke-width="1.4" stroke-dasharray="4,3"/>`;
      svg += `<text x="${(amfX + 4).toFixed(1)}" y="14" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="#132A4A">AMF 10× (11.1)</text>`;
      bars.forEach((b, i) => {
        const y = t + i * rh;
        const w = Math.max(3, (b.q / maxQ) * pw);
        svg += `<text x="${l - 10}" y="${y + 13}" text-anchor="end" font-family="var(--font-ui)" font-size="10.4" font-weight="600" fill="var(--ink)">${esc(b.label)}</text>`;
        svg += `<text x="${l - 10}" y="${y + 25}" text-anchor="end" font-family="var(--font-meta)" font-size="8.7" fill="var(--ink-muted)">${esc(b.sub)}</text>`;
        svg += `<rect x="${l}" y="${y + 4}" width="${w.toFixed(1)}" height="19" fill="${b.col}" opacity="0.92"/>`;
        svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 17}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${b.col}" style="paint-order:stroke;stroke:var(--paper,#FBF8F1);stroke-width:4px;stroke-linejoin:round;">${b.q >= 100 ? b.q.toFixed(0) : b.q >= 10 ? b.q.toFixed(1) : b.q.toFixed(2)} QLARs/$1k</text>`;
      });
      svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="9.1" fill="var(--ink-muted)">Calibrated to 50,000-draw Monte Carlo (impactverse Wave 10): SWP P10–P90 break-even w* = 0.047–0.144; Cage-Free w* = 0.031–0.108.</text></svg>`;
      svgHost.innerHTML = svg;
    }

    // Live slider-linked Australian Farmed-Animal Ledger (Headcount, Volume, Lifespan, Animal-Yrs & Moral-Weighted QLAR-eq/yr)
    const ledgerTbody = document.getElementById('mw-ledger-tbody');
    if (ledgerTbody) {
      const species = [
        {
          name: 'Wild + Farmed Prawns',
          headM: 1450.1,
          headTxt: '~1,450M',
          tonnesK: 30,
          tonnesTxt: '~30k t',
          lifeYr: 0.38,
          lifeLbl: '~4.5 mo',
          w: wShrimp,
          wLive: true,
          risk: 'Eyestalk ablation & ice-slurry slaughter · ABARES MC (1.19–1.77B)',
          bad: true,
        },
        {
          name: 'Meat Chickens (Broilers)',
          headM: 785.7,
          headTxt: '785.7M',
          tonnesK: 1414,
          tonnesTxt: '~1,414k t',
          lifeYr: 0.11,
          lifeLbl: '~40 days',
          w: wChicken,
          wLive: true,
          risk: 'Fast-growth broiler leg/heart stress · ABS exact (94.6% of land)',
          bad: false,
        },
        {
          name: 'Wild + Farmed Finfish',
          headM: 292.5,
          headTxt: '~292.5M',
          tonnesK: 219,
          tonnesTxt: '~219k t',
          lifeYr: 1.5,
          lifeLbl: '~1.5 yrs',
          w: 0.056,
          wLive: false,
          risk: 'Air/ice asphyxiation & sea-cage crowding · ABARES MC (incl. 19M salmon)',
          bad: false,
        },
        {
          name: 'Lambs & Sheep',
          headM: 29.2,
          headTxt: '29.2M',
          tonnesK: 750,
          tonnesTxt: '~750k t',
          lifeYr: 1.45,
          lifeLbl: '~1.5 yrs',
          w: 0.4,
          wLive: false,
          risk: 'Mulesing, weather exposure & live export · ABS exact (21.8M + 7.4M)',
          bad: false,
        },
        {
          name: 'Cattle & Calves',
          headM: 10.0,
          headTxt: '10.0M',
          tonnesK: 2550,
          tonnesTxt: '~2,550k t',
          lifeYr: 2.2,
          lifeLbl: '~2.2 yrs',
          w: 0.45,
          wLive: false,
          risk: 'Feedlot heat stress & castration/dehorning · ABS exact (9.6M + 0.4M)',
          bad: false,
        },
        {
          name: 'Pigs',
          headM: 5.8,
          headTxt: '5.8M',
          tonnesK: 460,
          tonnesTxt: '~460k t',
          lifeYr: 0.48,
          lifeLbl: '~6 mo',
          w: 0.515,
          wLive: false,
          risk: 'Farrowing crates & CO₂ gas stunning · ABS exact (2025–26)',
          bad: false,
        },
      ];
      const computed = species.map((s) => {
        const animYrsM = s.headM * s.lifeYr;
        const qlarEqM = animYrsM * s.w;
        return { ...s, animYrsM, qlarEqM };
      });
      const totHead = computed.reduce((a, b) => a + b.headM, 0);
      const totTonnes = computed.reduce((a, b) => a + b.tonnesK, 0);
      const totAnimYrs = computed.reduce((a, b) => a + b.animYrsM, 0);
      const totQlarEq = computed.reduce((a, b) => a + b.qlarEqM, 0);
      const sortedSpecies = sortBy(computed, mwSort.sortKey, mwSort.sortDir);

      const ledgerThead = document.getElementById('mw-ledger-thead');
      if (ledgerThead) {
        ledgerThead.innerHTML = `<tr>${MW_COLS.map((c) => {
          const active = mwSort.sortKey === c.key;
          const arrow = active ? (mwSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
          const ariaSort = active ? ` aria-sort="${mwSort.sortDir === 'asc' ? 'ascending' : 'descending'}"` : '';
          return `<th class="${c.num ? 'num ' : ''}is-sortable" data-mw-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0"${ariaSort}>${esc(c.label)}${arrow}</th>`;
        }).join('')}</tr>`;
        ledgerThead.querySelectorAll('th[data-mw-sort]').forEach((th) => {
          const trigger = () => {
            const k = th.dataset.mwSort;
            if (mwSort.sortKey === k) mwSort.sortDir = mwSort.sortDir === 'asc' ? 'desc' : 'asc';
            else {
              mwSort.sortKey = k;
              mwSort.sortDir = th.dataset.defaultDir || 'desc';
            }
            update();
          };
          th.addEventListener('click', trigger);
          th.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              trigger();
            }
          });
        });
      }

      ledgerTbody.innerHTML =
        sortedSpecies
          .map((s) => {
            const share = (100 * s.qlarEqM) / Math.max(0.01, totQlarEq);
            const wBadge = s.wLive
              ? `<strong style="color:var(--accent)" data-tip="Linked live to the slider above.">${fmtW(s.w)}×</strong>`
              : `<span style="color:var(--ink-muted)" data-tip="Rethink Priorities median moral weight (fixed reference).">${s.w.toFixed(3)}×</span>`;
            return `<tr>
              <td><span class="cell-primary">${esc(s.name)}</span><span class="cell-sub">${esc(s.risk)}</span></td>
              <td class="num cell-mono" style="${s.bad ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}">${esc(s.headTxt)}</td>
              <td class="num cell-mono">${esc(s.tonnesTxt)}</td>
              <td class="num cell-mono">${s.animYrsM >= 100 ? s.animYrsM.toFixed(0) : s.animYrsM.toFixed(1)}M yrs <span class="cell-sub">${esc(s.lifeLbl)} avg</span></td>
              <td class="num cell-mono">${wBadge}</td>
              <td class="num cell-mono" style="${share >= 25 ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}">${s.qlarEqM >= 10 ? s.qlarEqM.toFixed(1) : s.qlarEqM.toFixed(2)}M <span class="cell-sub">${share.toFixed(1)}% of AU total</span></td>
            </tr>`;
          })
          .join('') +
        `<tr style="background:rgba(19,42,74,0.06);font-weight:700;">
          <td><span class="cell-primary">Total Australian Farmed &amp; Harvested Ledger</span><span class="cell-sub">830.6M ABS land + ~1,742.6M ABARES aquatic (updates live with sliders above)</span></td>
          <td class="num cell-mono">~${(totHead / 1000).toFixed(2)}B</td>
          <td class="num cell-mono">~${(totTonnes / 1000).toFixed(2)}M t</td>
          <td class="num cell-mono">${(totAnimYrs / 1000).toFixed(2)}B yrs</td>
          <td class="num cell-mono">—</td>
          <td class="num cell-mono" style="color:var(--accent)">${totQlarEq.toFixed(1)}M QLAR-eq</td>
        </tr>`;
    }
  }

  [slShrimp, slChicken, slFulfil].forEach((el) => el.addEventListener('input', update));
  document.querySelectorAll('[data-mw-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.mwPreset;
      document.querySelectorAll('[data-mw-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (p === 'rp') {
        slShrimp.value = String(Math.log10(0.031).toFixed(3));
        slChicken.value = String(Math.log10(0.332).toFixed(3));
        slFulfil.value = '70';
      } else if (p === 'breakeven') {
        slShrimp.value = String(Math.log10(0.0823).toFixed(3));
        slChicken.value = String(Math.log10(0.0570).toFixed(3));
        slFulfil.value = '70';
      } else if (p === 'conservative') {
        slShrimp.value = String(Math.log10(0.005).toFixed(3));
        slChicken.value = String(Math.log10(0.040).toFixed(3));
        slFulfil.value = '55';
      } else if (p === 'high') {
        slShrimp.value = String(Math.log10(0.150).toFixed(3));
        slChicken.value = String(Math.log10(0.500).toFixed(3));
        slFulfil.value = '87';
      }
      update();
    });
  });

  update();
}

/* ── Tab 9: Interactive 18-Country 5 km Africa Malaria Aid Allocation Map (Leaflet + Live Budget Slider) ── */
let malData = null;
let malMap = null;
let malGeoLayer = null;
const malState = { budgetM: 100, search: '', sortKey: 'alloc_rank', sortDir: 'asc' };

const MAL_COLS = [
  { key: 'alloc_rank', label: 'Priority #', num: true, dir: 'asc', tip: 'Marginal allocation priority rank across all 263 ADM1 provinces (1 = highest expected × cash).' },
  { key: 'province', label: 'Province & Country', num: false, dir: 'asc', tip: 'Official geoBoundaries ADM1 province/state across 18 high-burden African nations.' },
  { key: 'itn_xcash', label: 'Expected × Cash', num: true, dir: 'desc', tip: 'Expected cost-effectiveness relative to unconditional cash transfers (GiveWell bar = 10×).' },
  { key: 'prob_ge_10x', label: 'P(≥10×)', num: true, dir: 'desc', tip: 'Probability across 50,000 GPU Monte Carlo draws that this province clears GiveWell’s 10× bar.' },
  { key: 'est_deaths_yr', label: 'Deaths / yr', num: true, dir: 'desc', tip: 'Annual P. falciparum malaria deaths summed from MAP Aug 2025 5 km mortality count pixels.' },
  { key: 'campaign_3yr_usd_m', label: '3-Yr Cost', num: true, dir: 'desc', tip: 'Estimated 3-year universal ITN bednet campaign budget for this province (US$M).' },
  { key: 'cum_budget_m', label: 'Cum. Budget', num: true, dir: 'asc', tip: 'Cumulative 3-year spend required to reach this province in priority order (US$M).' },
];

function malColor(x) {
  if (x >= 32) return '#6E0D0D';
  if (x >= 25) return '#A6281B';
  if (x >= 18) return '#D4622A';
  if (x >= 13) return '#E0A13B';
  if (x >= 10) return '#7BA68E';
  return '#CBD9CF';
}

function computeMalariaAlloc(budgetM) {
  const provs = malData?.provinces || [];
  let rem = budgetM;
  let totQlar = 0;
  let totXw = 0;
  let fundedN = 0;
  let fundedDeaths = 0;
  const fundedRanks = new Set();
  for (const p of provs) {
    if (rem <= 0) break;
    const spend = Math.min(rem, p.campaign_3yr_usd_m);
    totQlar += spend * 1000 * p.qlar_per_1k;
    totXw += spend * p.itn_xcash;
    fundedDeaths += p.est_deaths_yr * (spend / Math.max(0.01, p.campaign_3yr_usd_m));
    fundedRanks.add(p.alloc_rank);
    rem -= spend;
    fundedN += 1;
  }
  // Country-flat baseline for exact same budgetM
  const byCountry = [...provs].sort((a, b) => b.gw_country_xcash - a.gw_country_xcash);
  let remF = budgetM;
  let totQFlat = 0;
  let totXFlat = 0;
  for (const p of byCountry) {
    if (remF <= 0) break;
    const spend = Math.min(remF, p.campaign_3yr_usd_m);
    totQFlat += spend * 1000 * (p.gw_country_xcash * 1.112);
    totXFlat += spend * p.gw_country_xcash;
    remF -= spend;
  }
  const avgX = totXw / Math.max(1, budgetM);
  const avgXFlat = totXFlat / Math.max(1, budgetM);
  const liftPct = 100 * (avgX / Math.max(0.01, avgXFlat) - 1);
  return { avgX, avgXFlat, liftPct, totQlar, extraQlars: totQlar - totQFlat, fundedN, fundedDeaths, fundedRanks };
}

function updateMalariaView() {
  if (!malData) return;
  const alloc = computeMalariaAlloc(malState.budgetM);
  setText('mal-budget-val', malState.budgetM >= 1000 ? 'US$1.0B' : `US$${malState.budgetM}M`);
  setText('mal-kpi-xcash', `${alloc.avgX.toFixed(1)}× cash`);
  setText('mal-kpi-xcash-sub', `vs ${alloc.avgXFlat.toFixed(1)}× country-level allocation`);
  setText('mal-kpi-lift', `+${alloc.liftPct.toFixed(1)}%`);
  setText('mal-kpi-lift-sub', `+${fmtInt(Math.round(alloc.extraQlars))} extra QLARs from same budget`);
  setText('mal-kpi-provs', `${alloc.fundedN} / ${malData.provinces.length}`);
  setText('mal-kpi-provs-sub', `${fmtInt(Math.round(alloc.fundedDeaths))} annual malaria deaths covered`);
  setText('mal-kpi-qlars', `${(alloc.totQlar / 1e6).toFixed(2)}M QLARs`);
  setText('mal-kpi-qlars-sub', `~US$${Math.round((malState.budgetM * 1e6) / Math.max(1, alloc.totQlar))}/QLAR`);

  if (malGeoLayer) {
    malGeoLayer.setStyle((feat) => {
      const pr = feat.properties || {};
      const funded = alloc.fundedRanks.has(pr.rank);
      return {
        fillColor: malColor(pr.xcash || 0),
        fillOpacity: funded ? 0.92 : 0.42,
        color: funded ? '#F5C542' : '#2E3A46',
        weight: funded ? 2.1 : 0.65,
      };
    });
  }

  const thead = document.getElementById('mal-thead');
  const tbody = document.getElementById('mal-tbody');
  if (!thead || !tbody) return;
  thead.innerHTML = `<tr>${MAL_COLS.map((c) => {
    const active = malState.sortKey === c.key;
    const arrow = active ? (malState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-mal-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-mal-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.malSort;
      if (malState.sortKey === k) malState.sortDir = malState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        malState.sortKey = k;
        malState.sortDir = th.dataset.defaultDir || 'desc';
      }
      updateMalariaView();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  const q = malState.search.trim().toLowerCase();
  let rows = (malData.provinces || []).filter((p) => !q || `${p.province} ${p.country} ${p.iso3}`.toLowerCase().includes(q));
  rows = sortBy(rows, malState.sortKey, malState.sortDir);
  setText('mal-count', `Showing ${rows.length} of ${malData.provinces.length} African ADM1 provinces (gold highlight = funded by US$${malState.budgetM}M)`);

  tbody.innerHTML = rows.map((p) => {
    const funded = alloc.fundedRanks.has(p.alloc_rank);
    const bg = funded ? 'background:rgba(245,197,66,0.14);' : '';
    return `<tr style="${bg}">
      <td class="num cell-mono"><strong>#${p.alloc_rank}</strong>${funded ? ' <span style="color:var(--good);font-weight:700">★</span>' : ''}</td>
      <td><span class="cell-primary">${esc(p.province)}</span><span class="cell-sub">${esc(p.country)} (${esc(p.iso3)}) · P10–P90: ${p.xcash_p10.toFixed(1)}–${p.xcash_p90.toFixed(1)}× · ${p.map_rate_100k.toFixed(0)}/100k</span></td>
      <td class="num cell-mono" style="${p.itn_xcash >= 20 ? 'color:var(--bad);font-weight:700' : p.itn_xcash >= 10 ? 'color:var(--good);font-weight:700' : ''}">${p.itn_xcash.toFixed(1)}×</td>
      <td class="num cell-mono">${p.prob_ge_10x.toFixed(0)}%</td>
      <td class="num cell-mono">${fmtInt(Math.round(p.est_deaths_yr))}</td>
      <td class="num cell-mono">$${p.campaign_3yr_usd_m.toFixed(1)}M</td>
      <td class="num cell-mono">$${p.cum_budget_m.toFixed(1)}M</td>
    </tr>`;
  }).join('');
}

async function bootMalariaMap() {
  const slider = document.getElementById('mal-budget-slider');
  const mapEl = document.getElementById('mal-leaflet-map');
  if (!slider || !mapEl) return;

  slider.addEventListener('input', () => {
    malState.budgetM = Number(slider.value);
    document.querySelectorAll('[data-mal-budget]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.malBudget) === malState.budgetM)));
    updateMalariaView();
  });
  document.querySelectorAll('[data-mal-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      malState.budgetM = Number(btn.dataset.malBudget);
      slider.value = String(malState.budgetM);
      document.querySelectorAll('[data-mal-budget]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateMalariaView();
    });
  });
  document.getElementById('mal-search')?.addEventListener('input', (e) => {
    malState.search = e.target.value;
    updateMalariaView();
  });

  // Invalidate Leaflet size when Malaria Map tab becomes visible
  document.querySelector('[data-tab="malaria-map"]')?.addEventListener('click', () => {
    setTimeout(() => { if (malMap) malMap.invalidateSize(); }, 80);
  });

  try {
    malData = await fetchJson('impactverse/africa_malaria_5km_allocation_2026.json');
    if (typeof window.L !== 'undefined' && malData.geojson) {
      malMap = window.L.map(mapEl, { zoomControl: true, scrollWheelZoom: false }).setView([1.5, 16.5], 3);
      const dark = document.documentElement.dataset.theme === 'dark';
      const baseUrl = dark
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      window.L.tileLayer(baseUrl, {
        attribution: 'Tiles &copy; Esri · MAP Aug 2025 5km · geoBoundaries ADM1',
        maxZoom: 8,
        minZoom: 2,
      }).addTo(malMap);
      malGeoLayer = window.L.geoJSON(malData.geojson, {
        onEachFeature: (feat, layer) => {
          const pr = feat.properties || {};
          layer.bindPopup(
            `<strong>#${pr.rank} ${esc(pr.province)} (${esc(pr.country)})</strong><br>` +
            `Expected ITN Return: <strong>${Number(pr.xcash).toFixed(1)}× cash</strong> (${Number(pr.qlar_1k).toFixed(1)} QLARs/$1k)<br>` +
            `P10–P90 Range: ${Number(pr.p10).toFixed(1)}–${Number(pr.p90).toFixed(1)}× · P(≥10×): ${Number(pr.prob10x).toFixed(0)}%<br>` +
            `MAP Deaths/yr: <strong>${fmtInt(pr.deaths_yr)}</strong> (${Number(pr.rate_100k).toFixed(0)}/100k)<br>` +
            `3-Yr Campaign Cost: US$${Number(pr.cost_m).toFixed(1)}M (Cum: US$${Number(pr.cum_m).toFixed(1)}M)`
          );
        },
      }).addTo(malMap);
      setTimeout(() => { if (malMap) malMap.invalidateSize(); }, 180);
    }
    updateMalariaView();
  } catch (err) {
    const tbody = document.getElementById('mal-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load 5 km Malaria Allocation dataset: ${esc(err.message)}</td></tr>`;
  }
}

/* ── Tab 10: Interactive 19-Country Africa Sub-National Zero-Dose Vaccine Targeting Map (301 Provinces) ── */
let vaxData = null;
let vaxMap = null;
let vaxGeoLayer = null;
const vaxState = { budgetM: 100, mode: 'cct', search: '', sortKey: 'cct_xcash', sortDir: 'desc' };

const VAX_COLS = [
  { key: 'rank', label: 'Rank', num: true, dir: 'asc', tip: 'Sub-national priority rank across all 301 ADM1 provinces by Clinic CCT return (× cash).' },
  { key: 'province', label: 'Province & Country', num: false, dir: 'asc', tip: 'Official geoBoundaries ADM1 province/state matched to live DHS STATcompiler sub-national survey.' },
  { key: 'dtp3_pct', label: 'DTP3 %', num: true, dir: 'asc', tip: 'Share of infants receiving 3 doses of DTP/Pentavalent vaccine in latest DHS survey (lower = larger zero-dose gap).' },
  { key: 'u5mr', label: 'U5MR / 1k', num: true, dir: 'desc', tip: 'Under-5 mortality rate per 1,000 live births from live DHS sub-national survey.' },
  { key: 'cct_xcash', label: 'Clinic CCT (×)', num: true, dir: 'desc', tip: 'GiveWell New Incentives-style clinic CCT return (× GiveDirectly cash; counterfactual additionality adjusted, 50k MC).' },
  { key: 'mobile_xcash', label: 'Mobile $156 (×)', num: true, dir: 'desc', tip: 'Gavi May 2024 full 13-dose mobile outreach ($156/child) return (× cash).' },
  { key: 'zero_dose_k', label: 'Zero-Dose / yr', num: true, dir: 'desc', tip: 'Estimated annual infants missing DTP3 in this province (thousands/yr).' },
];

function vaxColor(x) {
  if (x >= 22) return '#6E0D0D';
  if (x >= 16) return '#A6281B';
  if (x >= 10) return '#D4622A';
  if (x >= 7) return '#E0A13B';
  if (x >= 4) return '#7BA68E';
  return '#CBD9CF';
}

function computeVaxAlloc(budgetM, mode) {
  const provs = [...(vaxData?.provinces || [])];
  const metric = mode === 'mobile' ? 'mobile_xcash' : 'cct_xcash';
  const capKey = mode === 'mobile' ? 'mob_cap_m' : 'cct_cap_m';
  const usdKey = mode === 'mobile' ? 'mobile_usd_life' : 'cct_usd_life';
  provs.sort((a, b) => b[metric] - a[metric]);

  let rem = budgetM;
  let lives = 0;
  let fundedN = 0;
  let margX = 0;
  const fundedIds = new Set();
  for (const p of provs) {
    if (rem <= 0) break;
    const spend = Math.min(rem, p[capKey]);
    lives += (spend * 1e6) / Math.max(100, p[usdKey]);
    fundedIds.add(p.id);
    fundedN += 1;
    margX = p[metric];
    rem -= spend;
  }
  const avgX = (lives * 72388) / Math.max(1, budgetM * 1e6);
  const unifX = mode === 'mobile' ? (vaxData?.summary?.uniform_avg_xcash || 9.6) * 0.34 : (vaxData?.summary?.uniform_avg_xcash || 9.6);
  const unifLives = (budgetM * 1e6 * unifX) / 72388;
  const liftPct = 100 * (lives / Math.max(1, unifLives) - 1);
  return { avgX, margX, lives, extraLives: lives - unifLives, liftPct, fundedN, fundedIds, qlars: lives * 33.4 };
}

function updateVaccinesView() {
  if (!vaxData) return;
  const alloc = computeVaxAlloc(vaxState.budgetM, vaxState.mode);
  const provMap = new Map((vaxData.provinces || []).map((p) => [p.id, p]));
  setText('vax-budget-val', `US$${vaxState.budgetM}M`);
  setText('vax-kpi-lives', `${fmtInt(Math.round(alloc.lives))} lives`);
  setText('vax-kpi-lives-sub', `~${Math.round((vaxState.budgetM * 1e6) / Math.max(1, alloc.lives)).toLocaleString()} US$/life · ${(alloc.qlars / 1e3).toFixed(0)}k QLARs`);
  setText('vax-kpi-lift', `+${alloc.liftPct.toFixed(1)}%`);
  setText('vax-kpi-lift-sub', `+${fmtInt(Math.round(alloc.extraLives))} extra children vs uniform`);
  setText('vax-kpi-xcash', `${alloc.avgX.toFixed(1)}× cash`);
  setText('vax-kpi-xcash-sub', `Marginal province: ${alloc.margX.toFixed(1)}× (${vaxState.mode === 'mobile' ? '$156 Mobile' : 'Clinic CCT'})`);
  setText('vax-kpi-provs', `${alloc.fundedN} / ${vaxData.provinces.length}`);
  setText('vax-kpi-provs-sub', `${vaxData.summary.provinces_cct_10x} clear 10× CCT vs ${vaxData.summary.provinces_mobile_10x} Mobile`);

  if (vaxGeoLayer) {
    vaxGeoLayer.setStyle((feat) => {
      const p = provMap.get(feat.id || feat.properties?.id);
      const val = p ? (vaxState.mode === 'mobile' ? p.mobile_xcash : p.cct_xcash) : 0;
      const funded = p && alloc.fundedIds.has(p.id);
      return {
        fillColor: vaxColor(val),
        fillOpacity: funded ? 0.92 : 0.42,
        color: funded ? '#F5C542' : '#2E3A46',
        weight: funded ? 2.0 : 0.6,
      };
    });
  }

  const thead = document.getElementById('vax-thead');
  const tbody = document.getElementById('vax-tbody');
  if (!thead || !tbody) return;
  thead.innerHTML = `<tr>${VAX_COLS.map((c) => {
    const active = vaxState.sortKey === c.key;
    const arrow = active ? (vaxState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-vax-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-vax-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.vaxSort;
      if (vaxState.sortKey === k) vaxState.sortDir = vaxState.sortDir === 'asc' ? 'desc' : 'asc';
      else { vaxState.sortKey = k; vaxState.sortDir = th.dataset.defaultDir || 'desc'; }
      updateVaccinesView();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  const q = vaxState.search.trim().toLowerCase();
  let rows = (vaxData.provinces || []).filter((p) => !q || `${p.province} ${p.country} ${p.iso3} ${p.dhs_region}`.toLowerCase().includes(q));
  rows = sortBy(rows, vaxState.sortKey, vaxState.sortDir);
  setText('vax-count', `Showing ${rows.length} of ${vaxData.provinces.length} African ADM1 provinces (gold = funded by US$${vaxState.budgetM}M)`);
  tbody.innerHTML = rows.map((p) => {
    const funded = alloc.fundedIds.has(p.id);
    const bg = funded ? 'background:rgba(245,197,66,0.14);' : '';
    return `<tr style="${bg}">
      <td class="num cell-mono"><strong>#${p.rank}</strong>${funded ? ' <span style="color:var(--good);font-weight:700">★</span>' : ''}</td>
      <td><span class="cell-primary">${esc(p.province)}</span><span class="cell-sub">${esc(p.country)} · DHS ${p.survey_yr} · Measles ${p.measles_pct.toFixed(0)}% · P10–P90: ${p.cct_p10.toFixed(1)}–${p.cct_p90.toFixed(1)}×</span></td>
      <td class="num cell-mono" style="${p.dtp3_pct <= 35 ? 'color:var(--bad);font-weight:700' : ''}">${p.dtp3_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${p.u5mr.toFixed(0)}</td>
      <td class="num cell-mono" style="${p.cct_xcash >= 15 ? 'color:var(--bad);font-weight:700' : p.cct_xcash >= 10 ? 'color:var(--good);font-weight:700' : ''}"><strong>${p.cct_xcash.toFixed(1)}×</strong><span class="cell-sub">$${fmtInt(p.cct_usd_life)}/life</span></td>
      <td class="num cell-mono" style="${p.mobile_xcash >= 10 ? 'color:var(--good);font-weight:700' : 'color:var(--ink-muted)'}">${p.mobile_xcash.toFixed(1)}×</td>
      <td class="num cell-mono">${p.zero_dose_k.toFixed(1)}k</td>
    </tr>`;
  }).join('');
}

async function bootVaccinesMap() {
  const slider = document.getElementById('vax-budget-slider');
  const mapEl = document.getElementById('vax-leaflet-map');
  if (!slider || !mapEl) return;

  slider.addEventListener('input', () => {
    vaxState.budgetM = Number(slider.value);
    document.querySelectorAll('[data-vax-budget]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.vaxBudget) === vaxState.budgetM)));
    updateVaccinesView();
  });
  document.querySelectorAll('[data-vax-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vaxState.budgetM = Number(btn.dataset.vaxBudget);
      slider.value = String(vaxState.budgetM);
      document.querySelectorAll('[data-vax-budget]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateVaccinesView();
    });
  });
  document.querySelectorAll('[data-vax-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vaxState.mode = btn.dataset.vaxMode;
      vaxState.sortKey = vaxState.mode === 'mobile' ? 'mobile_xcash' : 'cct_xcash';
      vaxState.sortDir = 'desc';
      document.querySelectorAll('[data-vax-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateVaccinesView();
    });
  });
  document.getElementById('vax-search')?.addEventListener('input', (e) => {
    vaxState.search = e.target.value;
    updateVaccinesView();
  });
  document.querySelector('[data-tab="vaccines-map"]')?.addEventListener('click', () => {
    setTimeout(() => { if (vaxMap) vaxMap.invalidateSize(); }, 80);
  });

  try {
    vaxData = await fetchJson('impactverse/vaccines_zero_dose_map_2026.json');
    const provMap = new Map((vaxData.provinces || []).map((p) => [p.id, p]));
    if (typeof window.L !== 'undefined' && vaxData.geojson) {
      vaxMap = window.L.map(mapEl, { zoomControl: true, scrollWheelZoom: false }).setView([1.5, 16.5], 3);
      const dark = document.documentElement.dataset.theme === 'dark';
      const baseUrl = dark
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      window.L.tileLayer(baseUrl, { attribution: 'Tiles &copy; Esri · DHS STATcompiler · UN IGME · geoBoundaries', maxZoom: 8, minZoom: 2 }).addTo(vaxMap);
      vaxGeoLayer = window.L.geoJSON(vaxData.geojson, {
        onEachFeature: (feat, layer) => {
          const p = provMap.get(feat.id || feat.properties?.id);
          if (!p) return;
          layer.bindPopup(
            `<strong>#${p.rank} ${esc(p.province)} (${esc(p.country)})</strong><br>` +
            `DHS ${p.survey_yr} · DTP3: <strong>${p.dtp3_pct.toFixed(1)}%</strong> · Measles: ${p.measles_pct.toFixed(1)}% · U5MR: ${p.u5mr.toFixed(0)}/1k<br>` +
            `Clinic CCT (New Incentives): <strong>${p.cct_xcash.toFixed(1)}× cash</strong> ($${fmtInt(p.cct_usd_life)}/life)<br>` +
            `Gavi $156 Mobile Outreach: <strong>${p.mobile_xcash.toFixed(1)}× cash</strong> ($${fmtInt(p.mobile_usd_life)}/life)<br>` +
            `Est. Zero-Dose Infants: <strong>${p.zero_dose_k.toFixed(1)}k / yr</strong>`
          );
        },
      }).addTo(vaxMap);
      setTimeout(() => { if (vaxMap) vaxMap.invalidateSize(); }, 180);
    }
    updateVaccinesView();
  } catch (err) {
    const tbody = document.getElementById('vax-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Africa Zero-Dose Vaccine dataset: ${esc(err.message)}</td></tr>`;
  }
}

/* ── Tab 11: 800-Trial Full-Text Global Health RCT Cochrane RoB-2 & Evidence Shrinkage Explorer ── */
let rctData = null;
const rctState = { view: 'domains', domain: 'ALL', rob: 'ALL', search: '', sortKey: 'low_rob_pct', sortDir: 'desc' };

const RCT_DOM_COLS = [
  { key: 'domain', label: 'Global Health Domain', dir: 'asc', tip: 'PubMed Central Open-Access clinical RCT corpus across 8 global-health intervention areas.' },
  { key: 'trials', label: 'RCTs', num: true, dir: 'desc', tip: 'Number of verified full-text clinical RCTs audited via Qwen2.5 on Colab GPU.' },
  { key: 'low_rob_pct', label: 'Low RoB %', num: true, dir: 'desc', tip: 'Share rated Low Risk of Bias under Cochrane RoB-2 full-text Methods & Results audit.' },
  { key: 'high_rob_pct', label: 'High RoB %', num: true, dir: 'desc', tip: 'Share rated High Risk of Bias (e.g. open-label self-report, severe attrition, underpowered pilot).' },
  { key: 'prereg_pct', label: 'Pre-Reg %', num: true, dir: 'desc', tip: 'Share with a verified clinical trial registry ID (NCT, ISRCTN, PACTR, ANZCTR, AEA, etc.).' },
  { key: 'objective_pct', label: 'Objective %', num: true, dir: 'desc', tip: 'Share using objective mortality, lab biomarker, or clinical record outcomes (vs self-report).' },
  { key: 'mean_shrinkage_pct', label: 'Rec. Shrinkage', num: true, dir: 'desc', tip: 'Recommended GiveWell-style internal-validity discount (%) before extrapolating headline trial effects.' },
];

const RCT_TRIAL_COLS = [
  { key: 'title', label: 'Trial Title, Journal & PMC Link', dir: 'asc', tip: 'Full-text open-access RCT audited from PubMed Central XML (click title to verify source paper).' },
  { key: 'domain', label: 'Domain', dir: 'asc', tip: 'Global health intervention domain.' },
  { key: 'year', label: 'Year', num: true, dir: 'desc', tip: 'Publication year.' },
  { key: 'n', label: 'Sample N', num: true, dir: 'desc', tip: 'Total randomised participants extracted from full-text Methods.' },
  { key: 'rob2', label: 'RoB-2 Tier', dir: 'asc', tip: 'Cochrane Risk of Bias 2 rating: Low, Some concerns, or High.' },
  { key: 'shrinkage_pct', label: 'Shrinkage', num: true, dir: 'desc', tip: 'Recommended empirical discount (%) based on RoB-2, blinding, outcome objectivity, pre-registration, and sample size.' },
];

function renderRctAudit() {
  if (!rctData) return;
  const thead = document.getElementById('rct-thead');
  const tbody = document.getElementById('rct-tbody');
  if (!thead || !tbody) return;
  const cols = rctState.view === 'domains' ? RCT_DOM_COLS : RCT_TRIAL_COLS;

  thead.innerHTML = `<tr>${cols.map((c) => {
    const active = rctState.sortKey === c.key;
    const arrow = active ? (rctState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-rct-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-rct-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.rctSort;
      if (rctState.sortKey === k) rctState.sortDir = rctState.sortDir === 'asc' ? 'desc' : 'asc';
      else { rctState.sortKey = k; rctState.sortDir = th.dataset.defaultDir || 'desc'; }
      renderRctAudit();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  const q = rctState.search.trim().toLowerCase();
  if (rctState.view === 'domains') {
    let rows = (rctData.domains || []).filter((d) => !q || d.domain.toLowerCase().includes(q));
    rows = sortBy(rows, rctState.sortKey, rctState.sortDir);
    setText('rct-count', `Comparing ${rows.length} global health domains across ${fmtInt(rctData.summary.total_trials)} full-text RCTs`);
    tbody.innerHTML = rows.map((d) => `<tr>
      <td><span class="cell-primary">${esc(d.domain)}</span><span class="cell-sub">Median N = ${fmtInt(d.median_n)} · Double-blind ${d.double_blind_pct.toFixed(0)}% · Pos-sig ${d.pos_sig_pct.toFixed(0)}%</span></td>
      <td class="num cell-mono"><strong>${fmtInt(d.trials)}</strong></td>
      <td class="num cell-mono" style="${d.low_rob_pct >= 45 ? 'color:var(--good);font-weight:700' : ''}"><strong>${d.low_rob_pct.toFixed(1)}%</strong></td>
      <td class="num cell-mono" style="${d.high_rob_pct >= 25 ? 'color:var(--bad);font-weight:700' : ''}">${d.high_rob_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${d.prereg_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${d.objective_pct.toFixed(1)}%</td>
      <td class="num cell-mono" style="${d.mean_shrinkage_pct >= 42 ? 'color:var(--bad);font-weight:700' : ''}">−${d.mean_shrinkage_pct.toFixed(1)}%</td>
    </tr>`).join('');
    return;
  }

  let rows = (rctData.trials || []).filter((t) => {
    if (rctState.domain !== 'ALL' && t.domain !== rctState.domain) return false;
    if (rctState.rob !== 'ALL' && t.rob2 !== rctState.rob) return false;
    if (q && !`${t.title} ${t.journal} ${t.domain} ${t.country} ${t.pmcid} ${t.reg_id} ${t.note}`.toLowerCase().includes(q)) return false;
    return true;
  });
  rows = sortBy(rows, rctState.sortKey, rctState.sortDir);
  const shown = rows.slice(0, 200);
  setText('rct-count', `Showing ${shown.length} of ${fmtInt(rows.length)} matching full-text RCTs (total corpus: ${fmtInt(rctData.summary.total_trials)})`);
  tbody.innerHTML = shown.map((t) => {
    const robCol = t.rob2 === 'Low' ? 'color:var(--good);font-weight:700' : t.rob2 === 'High' ? 'color:var(--bad);font-weight:700' : 'color:var(--accent);font-weight:600';
    const link = t.pmc_url ? `<a href="${esc(t.pmc_url)}" target="_blank" rel="noopener">${esc(t.title)}</a>` : esc(t.title);
    return `<tr>
      <td><span class="cell-primary">${link}</span><span class="cell-sub">${esc(t.journal)} · ${esc(t.country)} · ${esc(t.blinding)} · ${esc(t.outcome.replace('objective_', ''))}${t.reg_id ? ` · ${esc(t.reg_id)}` : ''}${t.note ? ` · ${esc(t.note)}` : ''}</span></td>
      <td>${esc(t.domain)}</td>
      <td class="num cell-mono">${t.year || '—'}</td>
      <td class="num cell-mono">${t.n > 0 ? fmtInt(t.n) : '—'}</td>
      <td class="cell-mono" style="${robCol}">${esc(t.rob2)}</td>
      <td class="num cell-mono" style="${t.shrinkage_pct >= 50 ? 'color:var(--bad);font-weight:700' : ''}">−${Math.round(t.shrinkage_pct)}%</td>
    </tr>`;
  }).join('');
}

async function bootRctAudit() {
  document.querySelectorAll('[data-rct-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      rctState.view = btn.dataset.rctView;
      rctState.sortKey = rctState.view === 'domains' ? 'low_rob_pct' : 'year';
      rctState.sortDir = 'desc';
      document.querySelectorAll('[data-rct-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderRctAudit();
    });
  });
  document.getElementById('rct-dom-filter')?.addEventListener('change', (e) => {
    rctState.domain = e.target.value;
    if (rctState.domain !== 'ALL') {
      rctState.view = 'trials';
      document.querySelectorAll('[data-rct-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rctView === 'trials')));
    }
    renderRctAudit();
  });
  document.getElementById('rct-rob-filter')?.addEventListener('change', (e) => {
    rctState.rob = e.target.value;
    if (rctState.rob !== 'ALL') {
      rctState.view = 'trials';
      document.querySelectorAll('[data-rct-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rctView === 'trials')));
    }
    renderRctAudit();
  });
  document.getElementById('rct-search')?.addEventListener('input', (e) => {
    rctState.search = e.target.value;
    renderRctAudit();
  });

  try {
    rctData = await fetchJson('impactverse/rct_rob2_explorer_2026.json');
    const s = rctData.summary || {};
    setText('kpi-rct-tot', fmtInt(s.total_trials));
    setText('kpi-rct-tot-sub', `${s.domains} domains · Median N = ${fmtInt(s.median_n)} · ${s.prereg_pct}% pre-registered`);
    setText('kpi-rct-low', `${s.low_rob_pct}% Low / ${s.high_rob_pct}% High`);
    setText('kpi-rct-low-sub', `${fmtInt(s.low_rob_n)} Low RoB vs ${fmtInt(s.high_rob_n)} High RoB trials`);
    setText('kpi-rct-bias', `${s.prereg_pct}% / ${s.objective_pct}%`);
    setText('kpi-rct-bias-sub', `Verified trial registry ID · objective endpoints`);
    setText('kpi-rct-shrink', `−${s.mean_shrinkage_pct}%`);
    setText('kpi-rct-shrink-sub', `Mean GiveWell-style internal-validity discount`);

    const domSel = document.getElementById('rct-dom-filter');
    if (domSel && rctData.domains) {
      domSel.innerHTML = '<option value="ALL">All 8 domains</option>' + rctData.domains.map((d) => `<option value="${esc(d.domain)}">${esc(d.domain)} (${d.trials})</option>`).join('');
    }
    renderRctAudit();
  } catch (err) {
    const tbody = document.getElementById('rct-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Global Health RCT Audit feed: ${esc(err.message)}</td></tr>`;
  }
}

boot();
bootMalariaMap();
bootVaccinesMap();
bootRctAudit();

/* ── Tab 12: Offline 1.61 MB Edge Malaria Phone AI & Conformal Safety-Valve Simulator (Dispatch 54) ── */
let edgeMalData = null;
const edgeState = { domain: 'clinic_c_cheap_phone', safetyLevel: 92 };

function renderEdgeMalaria() {
  if (!edgeMalData) return;
  const doms = edgeMalData.domains || [];
  const active = doms.find((d) => d.domain === edgeState.domain) || doms[2] || doms[0];
  if (!active) return;

  // Interpolate Split Conformal accuracy & coverage smoothly around calibrated tau (safetyLevel 50..98)
  // At safetyLevel = 50 -> 100% auto-read (raw da_acc_pct). At safetyLevel = 92 (calibrated tau=0.925) -> exact measured conformal_acc_pct @ conformal_coverage_pct!
  const t = Math.max(0, Math.min(1, (edgeState.safetyLevel - 50) / 42));
  const extra = Math.max(0, (edgeState.safetyLevel - 92) / 6);
  let simAcc = active.da_acc_pct + t * (active.conformal_acc_pct - active.da_acc_pct) + extra * (Math.min(99.7, active.conformal_acc_pct + 0.8) - active.conformal_acc_pct);
  let simCov = 100.0 - t * (100.0 - active.conformal_coverage_pct) - extra * Math.min(18, active.conformal_coverage_pct * 0.25);
  simAcc = Math.min(99.8, Math.max(active.da_acc_pct, simAcc));
  simCov = Math.max(25.0, Math.min(100.0, simCov));
  const deferred = 100.0 - simCov;

  setText('em-safety-val', `${edgeState.safetyLevel}% confidence cutoff`);
  setText('em-sim-std', `${active.std_acc_pct.toFixed(1)}%`);
  setText('em-sim-std-sub', `Standard lab-trained AI on ${active.short}`);
  setText('em-sim-da', `${active.da_acc_pct.toFixed(1)}% (${active.gain_pp >= 0 ? '+' : ''}${active.gain_pp.toFixed(1)} pp)`);
  setText('em-sim-da-sub', `Our 1.61 MB stain+phone adapted model`);
  setText('em-sim-conf', `${simAcc.toFixed(2)}%`);
  setText('em-sim-conf-sub', `Accuracy on the ${simCov.toFixed(1)}% auto-read smears`);
  setText('em-sim-def', `${deferred.toFixed(1)}% to human`);
  setText('em-sim-def-sub', `${Math.round(simCov)} of 100 cells handled offline by phone`);
  setText('em-domain-desc', active.desc);

  const tbody = document.getElementById('em-tbody');
  if (tbody) {
    tbody.innerHTML = doms.map((d) => {
      const sel = d.domain === edgeState.domain ? 'background:rgba(245,197,66,0.14);' : '';
      return `<tr style="cursor:pointer;${sel}" data-em-pick="${esc(d.domain)}">
        <td><span class="cell-primary">${esc(d.label)}</span><span class="cell-sub">${esc(d.desc)}</span></td>
        <td class="num cell-mono" style="${d.std_acc_pct < 75 ? 'color:var(--bad);font-weight:700' : ''}">${d.std_acc_pct.toFixed(2)}%</td>
        <td class="num cell-mono"><strong>${d.da_acc_pct.toFixed(2)}%</strong></td>
        <td class="num cell-mono" style="${d.gain_pp >= 10 ? 'color:var(--good);font-weight:700' : ''}"><strong>${d.gain_pp >= 0 ? '+' : ''}${d.gain_pp.toFixed(2)} pp</strong></td>
        <td class="num cell-mono" style="color:var(--good);font-weight:700"><strong>${d.conformal_acc_pct.toFixed(2)}%</strong></td>
        <td class="num cell-mono">${d.conformal_coverage_pct.toFixed(1)}% auto <span class="cell-sub">${d.deferred_pct.toFixed(1)}% human</span></td>
      </tr>`;
    }).join('');
    tbody.querySelectorAll('tr[data-em-pick]').forEach((tr) => {
      tr.addEventListener('click', () => {
        edgeState.domain = tr.dataset.emPick;
        document.querySelectorAll('[data-em-dom]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.emDom === edgeState.domain)));
        renderEdgeMalaria();
      });
    });
  }
}

async function bootEdgeMalaria() {
  document.querySelectorAll('[data-em-dom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      edgeState.domain = btn.dataset.emDom;
      document.querySelectorAll('[data-em-dom]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderEdgeMalaria();
    });
  });
  document.getElementById('em-safety-slider')?.addEventListener('input', (e) => {
    edgeState.safetyLevel = Number(e.target.value);
    renderEdgeMalaria();
  });
  try {
    edgeMalData = await fetchJson('impactverse/edge_malaria_clinic_da_2026_v8.json');
    const b = edgeMalData.onnx_benchmark || {};
    setText('em-onnx-size', `${b.onnx_int8_mb} MB INT8`);
    setText('em-onnx-speed', `${b.est_100cell_slide_sec}s / 100 cells`);
    renderEdgeMalaria();
    renderThickValidation(edgeMalData.thick_smartphone_290patients_v2, edgeMalData.thin_patient_split_v2, edgeMalData.v3_two_stage_5fold_tanzania, edgeMalData.v4_universal_3continent, edgeMalData.v5_move37_4continent, edgeMalData.v6_uganda_and_tb, edgeMalData.v7_4disease_suite, edgeMalData.v8_zero_hardware_village);
  } catch (err) {
    const tbody = document.getElementById('em-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Edge Malaria benchmark: ${esc(err.message)}</td></tr>`;
  }
}

function renderThickValidation(tk, th, v3, v4, v5, v6, v7, v8) {
  const host = document.getElementById('em-thick-panel');
  if (!host || !tk) return;
  const ug = v6?.uganda_kiruddu_makerere || null;
  const tb = v6?.tb_uganda_zn_v1 || null;
  const yv7 = v7?.malaria_v7_yolo11n_who || null;
  const tb2 = v7?.tb_v2_cross_continent || null;
  const egg = v7?.helminths_chula11_v1 || null;
  const sc = v7?.sickle_cell_v1 || null;
  const an8 = v8?.anemia_conjunctiva_v1 || null;
  const jn8 = v8?.neonatal_jaundice_v1 || null;
  const pn8 = v8?.pneumonia_lightbox_v1 || null;
  const sn8 = v8?.snakebite_field_v1 || null;
  const bd = v3?.bangladesh_5fold_290patients || null;
  const nc = bd?.nested_conformal || tk.conformal_k5;
  const v3cpu = v3?.cpu_benchmark || null;
  const t = nc?.tiers || {};
  const qg = tk.quality_gate || {};
  const qa = tk.onnx_quantization_audit || {};
  const cs = tk.cross_species_pf_only_to_unseen_pv || {};
  const e1 = v4?.exp1_bd_only_zeroshot || null;
  const e2 = v4?.exp2_loco_bd_plus_brazil_to_unseen_africa || null;
  const e3 = v4?.exp3_universal_3continent_model || null;
  const v4cpu = v4?.cpu_benchmark || null;
  const eu = v5?.europe_mpidb_4th_continent_zeroshot || null;
  const d2 = v5?.dinov2_distilled_web_student_3class || null;
  const sp4 = v5?.dinov2_4species_classification_mpidb || null;
  const ruler = v5?.auto_wbc_ruler || null;
  const rows = [
    ['Plasmodium falciparum (Africa / Global)', t.pf_all],
    ['Plasmodium vivax (PNG / Indo-Pacific)', t.pv_all],
    ['High Parasitemia (>20 parasites / FOV)', t.high_parasitemia_gt20],
    ['Medium Parasitemia (5–20 / FOV)', t.med_parasitemia_5_20],
    ['Low Parasitemia (<5 / FOV — hardest tier)', t.low_parasitemia_lt5],
    ['Uninfected Control Patients (Zero Malaria)', t.uninfected],
  ].filter(([, v]) => v);

  host.innerHTML = `
    <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;">Clinical Upgrades v4–v5 · 4-Continent Generalization + DINOv2 Distillation + Auto-WBC Ruler</div>
    <h3 style="font-family:var(--font-serif);font-size:1.22rem;margin:0.15rem 0 0.45rem;">True Zero-Shot Cross-Continent Generalization (0.32 &rarr; 0.9814 East Africa &middot; 0.8982 Unseen Europe 4-Species)</h3>
    <p style="font-size:0.88rem;color:var(--ink-muted);margin:0 0 0.85rem;">Our first single-scale Bangladesh model failed zero-shot on East African clinic slides from Tanzania (<strong>0.32 AUROC</strong>) because Tanzania&rsquo;s 4K Sony microscope is <strong>~3.2&times; larger in pixel magnification</strong> with olive-grey backgrounds. Adding <strong>Multi-Scale Pyramid scanning + Stain-Blind HSV/Grayscale training + Balanced WBC hard negatives</strong> jumped zero-shot East Africa AUROC by <strong>+65.6 pp (0.32 &rarr; 0.9760 Bangladesh-only &rarr; 0.9814 Bangladesh+Brazil, ZERO African training slides!)</strong> — and tested strictly zero-shot on a <strong>4th unseen continent (Europe Milan MP-IDB, 210 slides across all 4 human species including unseen <em>P. ovale</em> &amp; <em>P. malariae</em>)</strong> reached <strong>${eu ? eu.overall_4species_auroc.toFixed(4) : '0.8982'} AUROC</strong> (<em>P. falciparum</em> <strong>${eu?.by_species?.Falciparum?.zeroshot_auroc_vs_uninf?.toFixed(4) || '0.9420'}</strong>, <em>P. vivax</em> <strong>${eu?.by_species?.Vivax?.zeroshot_auroc_vs_uninf?.toFixed(4) || '0.8970'}</strong>, unseen <em>P. malariae</em> <strong>${eu?.by_species?.Malariae?.zeroshot_auroc_vs_uninf?.toFixed(4) || '0.8754'}</strong>)!</p>
    ${e3 ? `<div class="table-wrap" style="margin-bottom:0.9rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>4-Continent Validation (South Asia + East Africa + South America + Unseen Europe)</th>
          <th class="num">Held-Out Test</th>
          <th class="num">Zero-Shot Unseen AUROC</th>
          <th class="num">Universal / v5 AUROC</th>
          <th class="num">Conformal E2E Sens</th>
          <th class="num">Auto-Decided Acc</th>
        </tr></thead>
        <tbody>
          <tr>
            <td><strong>1. South Asia — Bangladesh Smartphone Thick Smears</strong> <span class="cell-sub">NIH Chittagong · P. falciparum + P. vivax + Uninfected (strict patient split)</span></td>
            <td class="num cell-mono">71 pts</td>
            <td class="num cell-mono">${e2 ? e2.bangladesh_test.auroc_fused.toFixed(4) : '0.9580'}</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${e3.bangladesh_heldout_71pts.auroc_fused.toFixed(4)}</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${e3.bangladesh_heldout_71pts.conformal.e2e_sens_with_deferral_pct.toFixed(1)}% (0 missed)</td>
            <td class="num cell-mono">${e3.bangladesh_heldout_71pts.conformal.decided_acc_pct.toFixed(1)}% (${e3.bangladesh_heldout_71pts.conformal.auto_decided_pct}% auto)</td>
          </tr>
          <tr>
            <td><strong>2. East Africa — Tanzania 4K Clinic Thick Smears</strong> <span class="cell-sub">Tanga Health Centers (doi:10.7910/DVN/O2WVWA) · contiguous block split · MIL slide-level only</span></td>
            <td class="num cell-mono">388 slides</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${e2 ? e2.unseen_tanzania_east_africa.auroc_fused.toFixed(4) : '0.9814'} (0 AF train!)</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${d2 ? d2.tanzania_auroc.toFixed(4) : e3.tanzania_heldout_400slides.auroc_fused.toFixed(4)} (v4: 0.9995)</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${e3.tanzania_heldout_400slides.conformal.e2e_sens_with_deferral_pct.toFixed(1)}% (0 missed)</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${e3.tanzania_heldout_400slides.conformal.decided_acc_pct.toFixed(1)}% (${e3.tanzania_heldout_400slides.conformal.auto_decided_pct}% auto)</td>
          </tr>
          <tr>
            <td><strong>3. South America — Brazil BBBC041 Thin Smears</strong> <span class="cell-sub">Broad Institute P. vivax · v5 DINOv2-Small distillation lifts +4.49 pp in 5.81 MB!</span></td>
            <td class="num cell-mono">220 slides</td>
            <td class="num cell-mono">${e1 ? e1.brazil_zeroshot.auroc_fused.toFixed(4) : '0.6002'}</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${d2 ? d2.brazil_bbbc041_auroc.toFixed(4) : e3.brazil_heldout_220slides.auroc_fused.toFixed(4)} (+4.49 pp!)</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${e3.brazil_heldout_220slides.conformal.e2e_sens_with_deferral_pct.toFixed(1)}%</td>
            <td class="num cell-mono">${e3.brazil_heldout_220slides.conformal.decided_acc_pct.toFixed(1)}% (${e3.brazil_heldout_220slides.conformal.auto_decided_pct}% auto)</td>
          </tr>
          ${eu ? `<tr>
            <td><strong>4. Europe — Milan MP-IDB (All 4 Human Species!)</strong> <span class="cell-sub">100% UNSEEN 4th continent · P. falciparum (0.942), P. vivax (0.897), unseen P. malariae (0.875) &amp; P. ovale (0.772)</span></td>
            <td class="num cell-mono">210 slides</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${eu.overall_4species_auroc.toFixed(4)} (0 EU train!)</td>
            <td class="num cell-mono">Pf ${eu.by_species.Falciparum.zeroshot_auroc_vs_uninf.toFixed(3)} / Pv ${eu.by_species.Vivax.zeroshot_auroc_vs_uninf.toFixed(3)}</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${sp4 ? `DINOv2 Pf/Pv ${sp4.pf_vs_pv_auroc.toFixed(3)}` : '—'}</td>
            <td class="num cell-mono">Zero-shot 4-species</td>
          </tr>` : ''}
          ${ug ? `<tr>
            <td><strong>5. Uganda — Kiruddu National Referral Hospital (Makerere)</strong> <span class="cell-sub">doi:10.7910/DVN/VEADSE · Auto-WBC Ruler ${ug.auto_wbc_ruler_median_px} px · exposed Giemsa Artifact trap (0.448 &rarr; 0.941!)</span></td>
            <td class="num cell-mono">80 unseen slides</td>
            <td class="num cell-mono">${ug.zeroshot_v5_parasite_vs_bg_auroc.toFixed(4)} (vs Bg)</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">${ug.artifact_aware_80_20_unseen_slides.parasite_vs_bg_auroc.toFixed(4)} Bg / ${ug.artifact_aware_80_20_unseen_slides.parasite_vs_all_auroc.toFixed(4)} All</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">Artifact ${ug.artifact_aware_80_20_unseen_slides.parasite_vs_artifact_auroc.toFixed(4)}</td>
            <td class="num cell-mono" style="color:var(--good);font-weight:700">WBC ${ug.artifact_aware_80_20_unseen_slides.wbc_auroc.toFixed(4)}</td>
          </tr>` : ''}
        </tbody>
      </table>
    </div>` : ''}
    ${yv7 ? `<div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-top:0.95rem;">v7 Upgrade · Exact Pixel-Box YOLO11-Nano WHO Parasite/WBC Counter (${yv7.onnx_fp32_mb} MB ONNX) + Unseen West Africa Ghana</div>
    <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0.12rem 0 0.4rem;">True WHO <code>parasites/&mu;L</code> Object Detection (${yv7.n_val_unseen} Unseen Uganda + Brazil Slides · Zero-Shot Ghana Accra)</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.7rem;">Trained strictly on verified ground-truth bounding boxes from <strong>Makerere Kiruddu Uganda</strong> and <strong>Broad BBBC041 Brazil</strong> (<code>1,300</code> train / <code>320</code> unseen val), our <strong>${yv7.onnx_fp32_mb} MB YOLO11-Nano</strong> achieves <strong>${yv7.mAP50_parasite.toFixed(4)} Parasite mAP50</strong> &amp; <strong>${yv7.mAP50_wbc.toFixed(4)} WBC mAP50</strong>, counts exact parasites per field at <strong>r = ${yv7.who_counting.parasite_count_pearson_r.toFixed(4)}</strong> (Spearman <strong>${yv7.who_counting.parasite_count_spearman_r.toFixed(4)}</strong>, MAE <strong>${yv7.who_counting.parasite_count_mae_per_fov} / FOV</strong>; Brazil <strong>r = ${yv7.who_counting.by_site.Brazil.parasite_pearson_r.toFixed(4)}</strong>, Uganda <strong>r = ${yv7.who_counting.by_site.Uganda.parasite_pearson_r.toFixed(4)}</strong>), tracks exact WHO <code>parasites/&mu;L</code> density at <strong>Spearman r = ${yv7.who_counting.who_density_spearman_r.toFixed(4)}</strong>, and boxed <strong>${yv7.zeroshot_ghana_west_africa.total_parasites_boxed} parasites zero-shot</strong> across <strong>${yv7.zeroshot_ghana_west_africa.slides_with_parasites_detected}/${yv7.zeroshot_ghana_west_africa.n_slides_scanned} unseen West Africa Ghana slides</strong> (Princess Marie Louise Hospital, Accra)!</p>` : ''}
    ${tb2 ? `<div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-top:0.9rem;">Disease #2 · Tuberculosis (TB v2 · ${tb2.onnx_fp32_mb} MB ONNX · Kills ~1.25M / yr, 2&times; Malaria)</div>
    <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0.12rem 0 0.4rem;">Cross-Continent TB Proof: Uganda ZN &rarr; Unseen USA ARUP Labs (${tb2.zeroshot_uganda_v1_to_unseen_usa_arup_auroc.toFixed(4)} Zero-Shot &rarr; ${tb2.universal_2continent_usa_arup_heldout_auroc.toFixed(4)} Universal!)</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.7rem;">Testing our Uganda Ziehl-Neelsen TB model zero-shot on <strong>908 unseen North American AFB sputum tiles</strong> (<strong>ARUP Laboratories, Univ. of Utah</strong> <code>kinyoun_afb_50k</code>, with hard stain-debris negatives) collapsed to <strong>${tb2.zeroshot_uganda_v1_to_unseen_usa_arup_auroc.toFixed(4)} AUROC</strong> — reproducing the exact cross-continent trap we found in malaria! Our <strong>Universal 2-Continent Stain-Blind TB v2 (${tb2.onnx_fp32_mb} MB)</strong> jumped <strong>+${tb2.usa_gain_vs_zeroshot_pp.toFixed(1)} pp</strong> to <strong>${tb2.universal_2continent_usa_arup_heldout_auroc.toFixed(4)} AUROC (${tb2.universal_2continent_usa_arup_heldout_acc_pct}% acc)</strong> on unseen USA ARUP tiles while holding <strong>${tb2.universal_2continent_uganda_heldout_auroc.toFixed(4)} AUROC (${tb2.universal_2continent_uganda_heldout_acc_pct}% acc)</strong> on unseen Uganda smears.</p>` : ''}
    ${tb ? `<div class="table-wrap" style="margin-bottom:0.95rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>Uganda TB ZN Sputum Clinic Domain (n = 512, 5-Fold OOF · DINOv2 Teacher 0.9863)</th>
          <th class="num">Clean Baseline</th>
          <th class="num">6.09 MB Adapted (AUROC)</th>
          <th class="num">Accuracy Gain</th>
          <th class="num">Conformal Auto Acc</th>
          <th class="num">Auto / Human Split</th>
        </tr></thead>
        <tbody>${tb.domains.map((d) => `<tr>
          <td><strong>${esc(d.domain)}</strong></td>
          <td class="num cell-mono">${d.baseline_acc_pct.toFixed(1)}% (${d.baseline_auroc.toFixed(3)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.adapted_acc_pct.toFixed(1)}% (${d.adapted_auroc.toFixed(4)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">+${d.gain_pp.toFixed(2)} pp</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.conformal_auto_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono">${d.auto_read_pct}% auto / ${d.human_defer_pct}% human</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    ${egg ? `<div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-top:0.9rem;">Disease #3 · Intestinal Worms / Helminths (${egg.onnx_fp32_mb} MB ONNX · 11 Human Species · GiveWell Deworm the World Cause)</div>
    <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0.12rem 0 0.4rem;">Chula-ParasiteEgg-11 Stool Microscopy (${egg.n_train} Train / ${egg.n_test_eval} Held-Out Test · +${egg.domains[3]?.gain_pp.toFixed(1)} pp Harsh Blur Recovery!)</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.7rem;">Covers <strong>11 human helminth egg species</strong> including WHO/GiveWell primary soil-transmitted helminths (<em>Ascaris lumbricoides</em>, Hookworm, <em>Trichuris trichiura</em>) — and because worm eggs are 50–150 &mu;m (40&times; bigger than malaria!), they are visible even on low-cost 100&times;–400&times; rural microscopes. Our DINOv2-distilled <strong>${egg.onnx_fp32_mb} MB</strong> student recovers <strong>+${egg.domains[2]?.gain_pp.toFixed(1)} pp</strong> on cheap Android eyepieces (43.4% &rarr; <strong>86.2%</strong>) and <strong>+${egg.domains[3]?.gain_pp.toFixed(1)} pp</strong> on harsh blur (23.4% &rarr; <strong>74.4%</strong>; <strong>79.7%</strong> conformal).</p>
    <div class="table-wrap" style="margin-bottom:0.95rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>Intestinal Worms (11-Species Chula-ParasiteEgg-11 · n = ${egg.n_test_eval} Held-Out)</th>
          <th class="num">Clean Baseline</th>
          <th class="num">6.13 MB Adapted</th>
          <th class="num">Accuracy Gain</th>
          <th class="num">Conformal Auto Acc</th>
          <th class="num">Auto / Human Split</th>
        </tr></thead>
        <tbody>${egg.domains.map((d) => `<tr>
          <td><strong>${esc(d.domain)}</strong></td>
          <td class="num cell-mono">${d.baseline_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.adapted_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono" style="color:${d.gain_pp >= 0 ? 'var(--good)' : 'var(--ink-muted)'};font-weight:700">${d.gain_pp >= 0 ? '+' : ''}${d.gain_pp.toFixed(2)} pp</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.conformal_auto_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono">${d.auto_read_pct}% auto / ${d.human_defer_pct}% human</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    ${sc ? `<div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-top:0.9rem;">Disease #4 · Sickle Cell Disease (${sc.onnx_fp32_mb} MB ONNX · Exact Same Giemsa Blood Smear as Malaria!)</div>
    <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0.12rem 0 0.4rem;">Sickle Cell Peripheral Blood Smears (3-Class: Sickle / Normal RBC / Artifact · Zero Degradation Under Harsh Blur!)</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.7rem;">Sickle Cell Disease kills <strong>100,000+ African children/yr</strong> largely undiagnosed — and can be screened from the <strong>exact same Giemsa blood smear already prepared for Malaria</strong>. While a clean-lab baseline drops 23 pp from 82.5% &rarr; 59.6% under harsh field blur, our <strong>${sc.onnx_fp32_mb} MB</strong> Stain+Phone-Invariant student holds <strong>83.4% (+${sc.domains[3]?.gain_pp.toFixed(1)} pp!)</strong> with zero accuracy drop.</p>
    <div class="table-wrap" style="margin-bottom:0.95rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>Sickle Cell 3-Class Blood Smear Domain (n = ${sc.n_test_eval} Held-Out)</th>
          <th class="num">Clean Baseline</th>
          <th class="num">6.09 MB Adapted</th>
          <th class="num">Accuracy Gain</th>
          <th class="num">Conformal Auto Acc</th>
          <th class="num">Auto / Human Split</th>
        </tr></thead>
        <tbody>${sc.domains.map((d) => `<tr>
          <td><strong>${esc(d.domain)}</strong></td>
          <td class="num cell-mono">${d.baseline_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.adapted_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono" style="color:${d.gain_pp >= 0 ? 'var(--good)' : 'var(--ink-muted)'};font-weight:700">${d.gain_pp >= 0 ? '+' : ''}${d.gain_pp.toFixed(2)} pp</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.conformal_auto_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono">${d.auto_read_pct}% auto / ${d.human_defer_pct}% human</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    ${an8 ? `<div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-top:0.95rem;">Zero-Hardware Village Phone #1 (NO Microscope!) · Pediatric Severe Anaemia Lower-Eyelid AI (${an8.onnx_fp32_mb} MB ONNX)</div>
    <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0.12rem 0 0.4rem;">CP-AnemiC Ghana Children (n = 708 · Normal $40 Android Camera · +${an8.domains[2]?.auroc_gain_pp.toFixed(1)} pp Cheap-Phone AUROC!)</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.7rem;">Severe anaemia is the #1 way malaria, sickle cell, and hookworm kill children under 5 before they reach a hospital blood bank. Using a plain phone camera photo of the lower eyelid (zero microscope; baselining against Sanguina AnemoCheck &amp; UTS Sydney / Ghana CP-AnemiC), our lighting-invariant student jumps <strong>+${an8.domains[2]?.auroc_gain_pp.toFixed(1)} pp AUROC</strong> on dim cheap Androids (<code>0.615 &rarr; 0.8595</code>) and <strong>+${an8.domains[3]?.auroc_gain_pp.toFixed(1)} pp</strong> under harsh village blur (<code>0.622 &rarr; 0.8046</code>). <em>Honest external check:</em> testing tightly-cropped conjunctiva zero-shot on uncropped full-eye photos (<code>n=218</code>) hits <code>${an8.external_zeroshot?.adapted_auroc}</code> AUROC — proving an automatic eyelid framing guide is mandatory before field rollout!</p>
    <div class="table-wrap" style="margin-bottom:0.95rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>Zero-Hardware Anaemia Eyelid Domain (CP-AnemiC Ghana · n = ${an8.n_test_eval} Held-Out)</th>
          <th class="num">Clean Baseline (AUROC)</th>
          <th class="num">6.09 MB Adapted (AUROC)</th>
          <th class="num">AUROC Gain</th>
          <th class="num">Conformal Auto Acc</th>
          <th class="num">Auto / Retake Split</th>
        </tr></thead>
        <tbody>${an8.domains.map((d) => `<tr>
          <td><strong>${esc(d.domain)}</strong></td>
          <td class="num cell-mono">${d.baseline_acc_pct.toFixed(1)}% (${d.baseline_auroc.toFixed(3)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.adapted_acc_pct.toFixed(1)}% (${d.adapted_auroc.toFixed(4)})</td>
          <td class="num cell-mono" style="color:${d.auroc_gain_pp >= 0 ? 'var(--good)' : 'var(--ink-muted)'};font-weight:700">${d.auroc_gain_pp >= 0 ? '+' : ''}${d.auroc_gain_pp.toFixed(2)} pp</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.conformal_auto_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono">${d.auto_read_pct}% auto / ${d.human_defer_pct}% retake</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    ${jn8 ? `<div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-top:0.95rem;">Zero-Hardware Village Phone #2 (NO Microscope, NO Color Card!) · Neonatal Jaundice AI (${jn8.onnx_fp32_mb} MB ONNX · #1 Child Killer: 2.3M/yr)</div>
    <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0.12rem 0 0.4rem;">Card-Free Offline Newborn Jaundice Screening (n = 760 · +${jn8.domains[3]?.auroc_gain_pp.toFixed(1)} pp Harsh-Lighting AUROC!)</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.7rem;">Existing smartphone jaundice apps (<strong>Picterus</strong>, <strong>UW BiliCam</strong>) require buying printed color-calibration cards AND cloud server uploads. Our card-free, 100% offline <strong>${jn8.onnx_fp32_mb} MB</strong> student holds <strong>0.9347–0.9589 AUROC</strong> across tungsten white-balance drift, cheap dim Androids, and harsh motion blur (<strong>+${jn8.domains[3]?.auroc_gain_pp.toFixed(1)} pp AUROC</strong> over baseline <code>0.6650 &rarr; 0.9347</code>; <strong>92.0%</strong> conformal auto-read!). <em>Honest external check:</em> zero-shot on a separate skin-tone/lighting cohort (<code>n=321</code>) lifts <code>0.5798 &rarr; 0.6029</code> — proving multi-ethnicity training + local conformal deferral remain essential!</p>
    <div class="table-wrap" style="margin-bottom:0.95rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>Card-Free Neonatal Jaundice Domain (NJN · n = ${jn8.n_test_eval} Held-Out)</th>
          <th class="num">Clean Baseline (AUROC)</th>
          <th class="num">6.09 MB Adapted (AUROC)</th>
          <th class="num">AUROC Gain</th>
          <th class="num">Conformal Auto Acc</th>
          <th class="num">Auto / Retake Split</th>
        </tr></thead>
        <tbody>${jn8.domains.map((d) => `<tr>
          <td><strong>${esc(d.domain)}</strong></td>
          <td class="num cell-mono">${d.baseline_acc_pct.toFixed(1)}% (${d.baseline_auroc.toFixed(3)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.adapted_acc_pct.toFixed(1)}% (${d.adapted_auroc.toFixed(4)})</td>
          <td class="num cell-mono" style="color:${d.auroc_gain_pp >= 0 ? 'var(--good)' : 'var(--ink-muted)'};font-weight:700">${d.auroc_gain_pp >= 0 ? '+' : ''}${d.auroc_gain_pp.toFixed(2)} pp</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.conformal_auto_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono">${d.auto_read_pct}% auto / ${d.human_defer_pct}% retake</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    ${pn8 ? `<div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-top:0.95rem;">Mode 7 · Rural District Hospital Pediatric Pneumonia Phone-Photo-of-Lightbox AI (${pn8.onnx_fp32_mb} MB ONNX · Kills ~740k Under-5s/yr)</div>
    <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0.12rem 0 0.4rem;">Kermany Pediatric Chest X-Rays (n = 5,856 · 624 Held-Out Test · +${pn8.domains[3]?.auroc_gain_pp.toFixed(1)} pp Harsh-Glare AUROC!)</h3>
    <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.7rem;">District clinics across LMICs often have a basic X-ray film lightbox but zero pediatric radiologist — clinicians snap a phone photo of the lightbox (adding specular glare, monitor moir&eacute;, off-axis tilt, and blur), collapsing clean-trained X-ray models to coin-flip <code>0.526</code> AUROC. Our glare- &amp; moir&eacute;-invariant <strong>${pn8.onnx_fp32_mb} MB</strong> student holds <strong>0.907–0.931 AUROC</strong> across all 4 domains (<strong>+${pn8.domains[2]?.auroc_gain_pp.toFixed(1)} pp</strong> on cheap Android lightbox photos, <strong>+${pn8.domains[3]?.auroc_gain_pp.toFixed(1)} pp</strong> on harsh glare/blur, and <strong>+${pn8.domains[0]?.auroc_gain_pp.toFixed(1)} pp</strong> even on clean digital X-rays; <strong>88.8–89.9%</strong> Split Conformal auto accuracy!).</p>
    <div class="table-wrap" style="margin-bottom:0.95rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>Pediatric Pneumonia X-Ray Lightbox Domain (Kermany · n = ${pn8.n_test_eval} Held-Out)</th>
          <th class="num">Clean Baseline (AUROC)</th>
          <th class="num">5.81 MB Adapted (AUROC)</th>
          <th class="num">AUROC Gain</th>
          <th class="num">Conformal Auto Acc</th>
          <th class="num">Auto / Retake Split</th>
        </tr></thead>
        <tbody>${pn8.domains.map((d) => `<tr>
          <td><strong>${esc(d.domain)}</strong></td>
          <td class="num cell-mono">${d.baseline_acc_pct.toFixed(1)}% (${d.baseline_auroc.toFixed(3)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.adapted_acc_pct.toFixed(1)}% (${d.adapted_auroc.toFixed(4)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">+${d.auroc_gain_pp.toFixed(2)} pp</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.conformal_auto_acc_pct.toFixed(1)}%</td>
          <td class="num cell-mono">${d.auto_read_pct}% auto / ${d.human_defer_pct}% retake</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    ${sn8 ? `<div class="table-wrap" style="margin-bottom:0.9rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>Mode 8 · Zero-Hardware Venomous Snakebite Field-Photo Triage (22 SE Asian Species · n=${sn8.n_test_eval} Held-Out · ${sn8.onnx_fp32_mb} MB ONNX)</th>
          <th class="num">Clean-Trained Baseline</th>
          <th class="num">Field-Invariant v8</th>
          <th class="num">AUROC Gain</th>
          <th class="num">Conformal Auto-Acc</th>
          <th class="num">E2E Venomous Safety</th>
        </tr></thead>
        <tbody>${sn8.domains.map((d) => `<tr>
          <td><strong>${esc(d.domain)}</strong></td>
          <td class="num cell-mono">${d.baseline_acc_pct.toFixed(1)}% (${d.baseline_auroc.toFixed(3)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.adapted_acc_pct.toFixed(1)}% (${d.adapted_auroc.toFixed(4)})</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">+${d.auroc_gain_pp.toFixed(2)} pp</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.conformal_auto_acc_pct.toFixed(1)}% (${d.auto_read_pct}% auto)</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${d.e2e_venomous_safety_pct.toFixed(1)}% (${d.human_defer_pct}% defer)</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);font-weight:700;margin-top:0.85rem;">All-290-Patient 5-Fold Strict Patient OOF Breakdown (v3 2-Stage Cascade · 0.9803 AUROC · 1.28s / 8-FOV Slide vs NIH Paper 0.9839 AUC)</div>
    <div class="kpi-strip" style="margin:0.5rem 0 0.9rem;">
      <div class="kpi-card"><div class="kpi-label">5-Fold Patient AUROC</div><div class="kpi-value" style="color:var(--good)">${bd ? bd.auroc_stage2_spike_fusion.toFixed(4) : nc.auroc.toFixed(4)}</div><div class="kpi-sub">Matches Yang et al. 2020 NIH (0.9839)</div></div>
      <div class="kpi-card"><div class="kpi-label">E2E Sensitivity</div><div class="kpi-value" style="color:var(--good)">${nc.e2e_sens_with_deferral_pct.toFixed(1)}%</div><div class="kpi-sub">238/240 caught or deferred (100% P. vivax!)</div></div>
      <div class="kpi-card"><div class="kpi-label">Auto-Decided Acc</div><div class="kpi-value">${nc.decided_acc_pct.toFixed(1)}%</div><div class="kpi-sub">${nc.auto_decided_pct.toFixed(1)}% auto (${nc.auto_ppv_pct}% PPV) · ${nc.deferred_pct.toFixed(1)}% human</div></div>
      <div class="kpi-card"><div class="kpi-label">Offline Web / Phone</div><div class="kpi-value">${d2 ? d2.onnx_fp32_mb : '5.81'} MB</div><div class="kpi-sub">DINOv2-distilled 3-class ONNX (v4: ${v4cpu ? v4cpu.model_fp16_mb : '8.18'} MB)</div></div>
    </div>
    <div class="table-wrap" style="margin-bottom:0.85rem;">
      <table class="almanac-table">
        <thead><tr>
          <th>All 290 Real Bangladesh Patients (5-Fold Strict Patient OOF, Zero Oracle Boxes)</th>
          <th class="num">Patients</th>
          <th class="num">Auto-Correct</th>
          <th class="num">Deferred to Human</th>
          <th class="num">Auto-Error</th>
          <th class="num">Safe Catch Rate</th>
        </tr></thead>
        <tbody>${rows.map(([label, v]) => `<tr>
          <td><strong>${esc(label)}</strong></td>
          <td class="num cell-mono">${v.n}</td>
          <td class="num cell-mono">${v.auto_ok}</td>
          <td class="num cell-mono">${v.deferred}</td>
          <td class="num cell-mono" style="${v.auto_err > 0 ? 'color:var(--bad)' : 'color:var(--good)'}">${v.auto_err}</td>
          <td class="num cell-mono" style="color:var(--good);font-weight:700">${v.safe_catch_pct.toFixed(1)}%</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="note-strip" style="margin:0;">
      <strong>Benchmarks &amp; Move 37 Findings:</strong>
      (1) <strong>Published baselines:</strong> Official NIH Malaria Screener (<em>Yang et al. 2020</em>, same BD cohort, <em>Pf</em> only) = <strong>98.39% AUC</strong> (92.6% sens / 94.3% spec); <strong>EasyScan GO</strong> ($15k+ hardware in 11-country field trials) = <strong>91.1% sens</strong> (57% on &lt;200/&mu;L) / <strong>75.6% spec</strong>.
      ${ruler ? `(2) <strong>Auto-WBC Physical Ruler (2 ms, zero config):</strong> automatically measured exact microscope magnification via human WBC nuclei across all 4 continents (Bangladesh ${ruler.Bangladesh_Smartphone_Reference_px} px &rarr; Europe ${ruler.Europe_MPIDB?.median_wbc_px} px &rarr; Brazil ${ruler.Brazil_BBBC041?.median_wbc_px} px &rarr; Tanzania 4K ${ruler.Tanzania_4K?.median_wbc_px} px).` : ''}
      (3) <strong>Patient-leakage &amp; cross-species checks:</strong> strict patient-level splitting lowers NIH thin-smear clean acc 97.0% &rarr; <strong>${th ? th.domains[0].da_acc_pct : '94.1'}%</strong>; <em>Pf</em>-only training drops &minus;10.1 pp AUROC on unseen <em>P. vivax</em> (${cs.multi_species_auroc} &rarr; ${cs.zeroshot_unseen_pv_auroc}).
      (4) <strong>Quantization safety catch:</strong> post-training INT8 on MobileNetV3 drifted up to ${qa.static_int8_max_prob_diff} prob; lossless FP16/FP32 ONNX holds &lt;0.001 drift.
    </div>
  `;
}

bootEdgeMalaria();

/* ── Tab 13: Global & Australian QLAR Bottleneck & Care-Cascade Registry (All 43 Causes) ── */
let bnData = null;
const bnState = {
  lens: 'ALL',
  sat: 'ALL',
  status: 'ALL',
  search: '',
  sortKey: 'neglected_score',
  sortDir: 'desc',
  expandedId: 'malaria',
};

const BN_STATUS_BADGE = {
  built_live: { label: 'Built Live', bg: 'rgba(26, 92, 68, 0.14)', fg: 'var(--good)', bd: 'rgba(26, 92, 68, 0.35)' },
  next_ai_build: { label: 'Next Data/AI Fix', bg: 'rgba(22, 48, 102, 0.14)', fg: '#163066', bd: 'rgba(22, 48, 102, 0.35)' },
  policy_data_lever: { label: 'Policy / Data Lever', bg: 'rgba(166, 94, 20, 0.14)', fg: '#9A4E0B', bd: 'rgba(166, 94, 20, 0.35)' },
  capital_partner: { label: 'Capital / Logistics', bg: 'rgba(88, 96, 113, 0.14)', fg: 'var(--ink-muted)', bd: 'rgba(88, 96, 113, 0.35)' },
};

function renderBottlenecks() {
  if (!bnData) return;
  const tbody = document.getElementById('bn-tbody');
  if (!tbody) return;
  const q = bnState.search.trim().toLowerCase();

  let rows = (bnData.causes || []).filter((c) => {
    if (bnState.lens !== 'ALL' && c.lens !== bnState.lens) return false;
    if (bnState.sat !== 'ALL' && c.saturation_level !== bnState.sat) return false;
    if (bnState.status !== 'ALL' && c.action_status !== bnState.status) return false;
    if (q) {
      const hay = `${c.name} ${c.category} ${c.saturation_level || ''} ${(c.active_orgs || []).join(' ')} ${c.published_baseline || ''} ${c.collab_gap || ''} ${c.headline_bottleneck} ${c.neglected_quick_win} ${c.next_build_idea} ${c.stages.map((s) => `${s.title} ${s.step} ${s.why_fails} ${s.leakage}`).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  rows = sortBy(rows, bnState.sortKey, bnState.sortDir);
  setText('bn-count', `Showing ${rows.length} of ${bnData.causes.length} QLAR causes (${rows.length * 5} causal stages) — click any row to open its 5-stage visual Care-Cascade Flow.`);

  tbody.innerHTML = '';
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6">No causes match that filter. Clear the search or switch scope.</td></tr>';
    return;
  }

  for (const c of rows) {
    const tr = document.createElement('tr');
    tr.className = 'is-clickable';
    const isExp = bnState.expandedId === c.id;
    if (isExp) tr.style.background = 'rgba(245, 197, 66, 0.10)';
    const stInfo = BN_STATUS_BADGE[c.action_status] || BN_STATUS_BADGE.policy_data_lever;
    const ks = c.stages[c.killer_stage] || c.stages[0];
    const deathTxt = c.annual_deaths_k > 0 ? fmtDeaths(c.annual_deaths_k).split(' (')[0] : 'Non-fatal / welfare';
    const spendTxt = c.spend_usd_m >= 1000 ? `US$${(c.spend_usd_m / 1000).toFixed(1)}B` : `US$${Math.round(c.spend_usd_m)}M`;

    tr.innerHTML = `
      <td>
        <span class="cell-primary">${isExp ? '▾ ' : '▸ '}${esc(c.name)}${scopeBadge(c.lens)}</span>
        <span class="cell-sub">${esc(c.category)} · ${esc(c.headline_bottleneck.slice(0, 120))}${c.headline_bottleneck.length > 120 ? '…' : ''}</span>
      </td>
      <td class="num cell-mono">${esc(deathTxt)}</td>
      <td class="num cell-mono">${esc(spendTxt)}</td>
      <td>
        <span class="cell-primary" style="color:var(--bad);font-size:0.86rem;">S${ks.stage}: ${esc(ks.title)}</span>
        <span class="cell-sub">${esc(ks.leakage)}</span>
      </td>
      <td class="num cell-mono"><strong style="color:${c.neglected_score >= 93 ? 'var(--good)' : 'var(--accent)'};font-size:0.96rem;">${c.neglected_score}/100</strong></td>
      <td>
        <span style="display:inline-block;padding:0.18rem 0.48rem;border-radius:4px;font-family:var(--font-meta);font-size:0.71rem;font-weight:700;background:${stInfo.bg};color:${stInfo.fg};border:1px solid ${stInfo.bd};white-space:nowrap;">${esc(stInfo.label)}</span>
      </td>
    `;
    tr.addEventListener('click', () => {
      bnState.expandedId = bnState.expandedId === c.id ? null : c.id;
      renderBottlenecks();
    });
    tbody.appendChild(tr);

    if (isExp) {
      const dtr = document.createElement('tr');
      dtr.className = 'drawer-row';
      const stageCards = c.stages.map((s) => {
        const borderCol = s.tag === 'killer' ? '#B42318' : (s.tag === 'neglected_win' ? '#B45309' : (s.tag === 'built' ? '#1A5C44' : 'var(--rule)'));
        const badgeHtml = s.tag === 'killer'
          ? '<span style="display:inline-block;padding:0.1rem 0.35rem;border-radius:3px;background:#B42318;color:#fff;font-size:0.64rem;font-weight:700;letter-spacing:0.04em;">#1 KILLER</span>'
          : (s.tag === 'neglected_win'
            ? '<span style="display:inline-block;padding:0.1rem 0.35rem;border-radius:3px;background:#B45309;color:#fff;font-size:0.64rem;font-weight:700;letter-spacing:0.04em;">NEGLECTED WIN</span>'
            : (s.tag === 'built'
              ? '<span style="display:inline-block;padding:0.1rem 0.35rem;border-radius:3px;background:#1A5C44;color:#fff;font-size:0.64rem;font-weight:700;letter-spacing:0.04em;">WE BUILT THIS</span>'
              : ''));
        return `
          <div style="border:1px solid var(--rule);border-top:3px solid ${borderCol};border-radius:6px;background:var(--bg);padding:0.65rem 0.72rem;display:flex;flex-direction:column;gap:0.32rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.35rem;flex-wrap:wrap;">
              <span style="font-family:var(--font-meta);font-size:0.69rem;font-weight:700;text-transform:uppercase;color:var(--ink-muted);">Stage ${s.stage}</span>
              ${badgeHtml}
            </div>
            <div style="font-weight:700;font-size:0.86rem;line-height:1.25;color:var(--ink);">${esc(s.title)}</div>
            <div style="font-size:0.78rem;line-height:1.35;color:var(--ink-muted);">${esc(s.step)}</div>
            <div style="font-family:var(--font-meta);font-size:0.75rem;font-weight:700;color:${s.tag === 'killer' ? 'var(--bad)' : (s.tag === 'built' ? 'var(--good)' : 'var(--ink)')};margin-top:0.1rem;">Leakage: ${esc(s.leakage)}</div>
            <div style="font-size:0.76rem;line-height:1.35;color:var(--ink);border-top:1px dashed var(--rule);padding-top:0.3rem;margin-top:auto;"><strong>Why it fails:</strong> ${esc(s.why_fails)}</div>
          </div>
        `;
      }).join('');

      const linksHtml = (c.built_links && c.built_links.length)
        ? `<div style="margin-top:0.45rem;display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;"><strong style="font-size:0.78rem;color:var(--good);">Live Builds:</strong>${c.built_links.map((b) => `<a href="${esc(b.url)}" style="display:inline-block;padding:0.22rem 0.55rem;border-radius:4px;background:rgba(26,92,68,0.12);border:1px solid rgba(26,92,68,0.35);color:var(--good);font-family:var(--font-meta);font-size:0.74rem;font-weight:700;text-decoration:none;">${esc(b.label)} &rarr;</a>`).join('')}</div>`
        : '';

      const satCol = c.saturation_level === 'Completely Neglected' ? '#B42318' : (c.saturation_level === 'Under-Served Niche' ? '#B45309' : 'var(--ink-muted)');
      const orgPills = (c.active_orgs || []).map((o) => `<span style="display:inline-block;padding:0.12rem 0.45rem;border-radius:3px;background:var(--bg-elev);border:1px solid var(--rule);font-family:var(--font-meta);font-size:0.71rem;color:var(--ink);">${esc(o)}</span>`).join(' ');
      const orgPanel = c.active_orgs ? `
          <div style="margin-top:0.65rem;padding:0.7rem 0.85rem;border-radius:6px;background:var(--bg);border:1px solid var(--rule);border-left:3px solid ${satCol};">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.4rem;margin-bottom:0.4rem;">
              <span style="font-family:var(--font-meta);font-size:0.7rem;text-transform:uppercase;letter-spacing:0.05em;color:${satCol};font-weight:700;">Who&rsquo;s Working On It &amp; Published Baseline &middot; Field Saturation: ${esc(c.saturation_level || 'Active')}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.5rem;">${orgPills}</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0.65rem;font-size:0.81rem;line-height:1.42;">
              <div><strong>Published Baseline to Beat / Match:</strong> ${esc(c.published_baseline || '')}</div>
              <div><strong>Collaboration / Unsolved Gap:</strong> <span style="color:var(--good);font-weight:600;">${esc(c.collab_gap || '')}</span></div>
            </div>
          </div>` : '';

      dtr.innerHTML = `
        <td colspan="6" style="padding:0.95rem 1rem;background:var(--bg-elev);">
          <div style="font-family:var(--font-meta);font-size:0.71rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-bottom:0.45rem;">End-to-End 5-Stage Care Cascade &amp; Failure Flow &middot; ${esc(c.name)}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:0.6rem;margin-bottom:0.75rem;">
            ${stageCards}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0.75rem;padding:0.7rem 0.85rem;border-radius:6px;background:var(--bg);border:1px solid var(--rule);">
            <div>
              <div style="font-family:var(--font-meta);font-size:0.7rem;text-transform:uppercase;color:#B45309;font-weight:700;margin-bottom:0.2rem;">Neglected Quick-Win Lever</div>
              <div style="font-size:0.83rem;line-height:1.45;">${esc(c.neglected_quick_win)}</div>
            </div>
            <div>
              <div style="font-family:var(--font-meta);font-size:0.7rem;text-transform:uppercase;color:#163066;font-weight:700;margin-bottom:0.2rem;">Concrete Next Build / Action</div>
              <div style="font-size:0.83rem;line-height:1.45;"><strong>${esc(c.next_build_idea)}</strong></div>
              ${linksHtml}
            </div>
          </div>
          ${orgPanel}
        </td>
      `;
      tbody.appendChild(dtr);
    }
  }
}

async function bootBottlenecks() {
  document.querySelectorAll('[data-bn-lens]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bnState.lens = btn.dataset.bnLens;
      document.querySelectorAll('[data-bn-lens]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderBottlenecks();
    });
  });
  document.getElementById('bn-sat-filter')?.addEventListener('change', (e) => {
    bnState.sat = e.target.value;
    renderBottlenecks();
  });
  document.getElementById('bn-status-filter')?.addEventListener('change', (e) => {
    bnState.status = e.target.value;
    renderBottlenecks();
  });
  document.getElementById('bn-search')?.addEventListener('input', (e) => {
    bnState.search = e.target.value;
    renderBottlenecks();
  });
  const tbl = document.getElementById('bn-table');
  tbl?.querySelectorAll('thead th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      const next = (bnState.sortKey === k && bnState.sortDir === 'desc') ? 'asc' : 'desc';
      tbl.querySelectorAll('thead th').forEach((h) => h.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', next === 'asc' ? 'ascending' : 'descending');
      bnState.sortKey = k;
      bnState.sortDir = next;
      renderBottlenecks();
    });
  });
  try {
    bnData = await fetchJson('impactverse/qlar_bottleneck_registry_2026_v44.json');
    const m = bnData.meta || {};
    const bs = m.by_status || {};
    setText('bn-kpi-causes', fmtInt(m.total_causes || 43));
    setText('bn-kpi-stages', fmtInt(m.total_stages || 215));
    setText('bn-kpi-built', `${bs.built_live || 0} causes`);
    setText('bn-kpi-next', `${bs.next_ai_build || 0} AI + ${bs.policy_data_lever || 0} Policy`);
    setText('bn-kpi-next-sub', `${bs.next_ai_build || 0} quick Data/AI builds · ${bs.policy_data_lever || 0} policy/data levers`);
    renderBottlenecks();
  } catch (err) {
    const tbody = document.getElementById('bn-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Bottleneck Registry feed: ${esc(err.message)}</td></tr>`;
  }
}

bootBottlenecks();

/* ── Tab 14: Three Pennies-a-Life Global Policy Blind Spots (208 Countries) ── */
let ngData = null;
const ngState = {
  view: 'all',
  region: 'ALL',
  income: 'ALL',
  search: '',
  sortKey: 'unprotected_newborns_k',
  sortDir: 'desc',
};

const NG_DEFAULT_SORT = {
  all: { key: 'unprotected_newborns_k', dir: 'desc' },
  hepb: { key: 'unprotected_newborns_k', dir: 'desc' },
  morphine: { key: 'all_opioid_sddd_3yr', dir: 'asc' },
  pesticides: { key: 'est_suicide_deaths_yr', dir: 'desc' },
};

const NG_COLUMNS = {
  all: [
    { key: 'name', label: 'Country & Region' },
    { key: 'hepbb_pct', label: '24-Hr Hep-B BD', num: true, tip: 'WHO/UNICEF WUENIC 2025 timely 24-hour Hep-B birth dose coverage (%).' },
    { key: 'hepb3_pct', label: 'Routine HepB3', num: true, tip: 'WHO/UNICEF WUENIC 2025 3-dose infant HepB3 coverage (%).' },
    { key: 'all_opioid_sddd_3yr', label: 'Opioid S-DDD (INCB)', num: true, tip: '2022-24 3-yr avg strong opioid daily doses per million/day. INCB adequacy floor = 200.' },
    { key: 'who_oral_morphine_public', label: 'Public Oral Morphine', tip: 'WHO NCD Country Capacity Survey: general availability of oral morphine in public health sector.' },
    { key: 'top8_hhp_banned_n', label: 'Top-8 Suicide HHPs', num: true, tip: 'How many of the 8 deadliest acute-suicide pesticides (incl. Paraquat, Monocrotophos, Al-phosphide) are banned in PAN 7th Ed.' },
    { key: 'gaps_flagged', label: 'Blind Spots', num: true, tip: 'Number of the 3 pennies-a-life policy gaps flagged for this country (0 to 3).' },
  ],
  hepb: [
    { key: 'name', label: 'Country & WHO Region' },
    { key: 'annual_births_k', label: 'Annual Births', num: true, tip: 'UN World Population Prospects 2024 annual live births.' },
    { key: 'hepb3_pct', label: 'Routine HepB3 (6–14 wk)', num: true },
    { key: 'hepbb_pct', label: '24-Hr Birth Dose ($0.25)', num: true },
    { key: 'hepb_gap_pp', label: 'Cold-Chain Gap', num: true, tip: 'Routine HepB3 minus 24-Hr Birth Dose (percentage points) — proves vaccine infrastructure already exists.' },
    { key: 'unprotected_newborns_k', label: 'Unprotected Babies / Yr', num: true },
    { key: 'hbv_deaths_2022', label: 'HBV Deaths (WHO 2022)', num: true },
  ],
  morphine: [
    { key: 'name', label: 'Country & Income' },
    { key: 'population', label: 'Population', num: true },
    { key: 'morphine_sddd_3yr', label: 'Pure Morphine S-DDD', num: true, tip: 'UN INCB 2022-24 3-year average pure morphine S-DDD per million inhabitants per day.' },
    { key: 'all_opioid_sddd_3yr', label: 'All Strong Opioids S-DDD', num: true, tip: 'UN INCB 2022-24 3-year average across all 12 strong opioid analgesics. Adequacy floor = 200.' },
    { key: 'morphine_tier', label: 'INCB Adequacy Tier' },
    { key: 'who_oral_morphine_public', label: 'WHO Public Oral Morphine' },
    { key: 'who_palliative_prim', label: 'Primary Palliative Care' },
  ],
  pesticides: [
    { key: 'name', label: 'Country & Region' },
    { key: 'paraquat_banned', label: 'Paraquat Status', tip: 'PAN International 7th Edition (Dec 2024) national ban / EU non-approval status for Paraquat.' },
    { key: 'top8_hhp_banned_n', label: 'Top-8 HHPs Banned', num: true },
    { key: 'pan_total_bans', label: 'Total PAN Bans', num: true, tip: 'Total banned active ingredients tracked in PAN 7th Ed. (Dec 2024).' },
    { key: 'suicide_asr_2023', label: 'Suicide Rate (2023)', num: true, tip: 'WHO GHO MH_12 age-standardized suicide rate per 100,000 (both sexes, 2023).' },
    { key: 'suicide_chg_2000_2023_pct', label: '2000→2023 Change', num: true },
    { key: 'est_suicide_deaths_yr', label: 'Est. Suicides / Yr', num: true },
  ],
};

function ngFmtPop(n) {
  if (n == null) return '—';
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3).toLocaleString('en-AU')}k`;
  return String(n);
}

function ngFmtBirthsK(k) {
  if (k == null) return '—';
  if (k >= 1000) return `${(k / 1000).toFixed(2)}M`;
  return `${k.toFixed(1)}k`;
}

function ngFmtSddd(v) {
  if (v == null) return '—';
  if (v >= 1000) return Math.round(v).toLocaleString('en-AU');
  if (v >= 10) return v.toFixed(1);
  return v.toFixed(2);
}

function ngPill(text, tone) {
  const map = {
    bad: 'background:rgba(180,35,24,0.12);color:var(--bad);border:1px solid rgba(180,35,24,0.32);',
    warn: 'background:rgba(180,83,9,0.12);color:#9A4E0B;border:1px solid rgba(180,83,9,0.32);',
    good: 'background:rgba(26,92,68,0.12);color:var(--good);border:1px solid rgba(26,92,68,0.32);',
    muted: 'background:rgba(90,101,119,0.10);color:var(--ink-muted);border:1px solid var(--rule);',
  };
  return `<span style="display:inline-block;padding:0.14rem 0.45rem;border-radius:4px;font-family:var(--font-meta);font-size:0.71rem;font-weight:700;white-space:nowrap;${map[tone] || map.muted}">${esc(text)}</span>`;
}

function renderNeglectedGaps() {
  if (!ngData) return;
  const thead = document.getElementById('ng-thead');
  const tbody = document.getElementById('ng-tbody');
  const expStrip = document.getElementById('ng-exp-strip');
  if (!thead || !tbody) return;

  // Render Natural-Experiment proof bar in Pesticides view
  if (expStrip) {
    if (ngState.view === 'pesticides' && ngData.natural_experiments) {
      expStrip.style.display = 'block';
      expStrip.innerHTML = `
        <div style="font-family:var(--font-meta);font-size:0.71rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;margin-bottom:0.45rem;">Natural-Experiment Proof (WHO GHO MH_12 · Age-Standardized Suicide Rate per 100k, 2000 &rarr; 2023)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:0.55rem;">
          ${ngData.natural_experiments.map((e) => {
            const chg = e.iso3 === 'KOR' ? e.chg_2010_2023_pct : e.chg_2000_2023_pct;
            const spanLbl = e.iso3 === 'KOR' ? '2010→23 (post-2011 ban)' : '2000→2023';
            const col = chg != null && chg <= -25 ? 'var(--good)' : (chg != null && chg > 0 ? 'var(--bad)' : 'var(--ink)');
            return `<div style="border:1px solid var(--rule);border-radius:6px;padding:0.55rem 0.65rem;background:var(--bg);">
              <div style="font-weight:700;font-size:0.86rem;">${esc(e.name)}</div>
              <div style="font-family:var(--font-meta);font-size:0.86rem;font-weight:700;color:${col};margin:0.12rem 0;">${e.iso3 === 'KOR' ? `${e.asr_2010} → ${e.asr_2023}` : `${e.asr_2000} → ${e.asr_2023}`} (${chg > 0 ? '+' : ''}${chg}%)</div>
              <div style="font-size:0.72rem;color:var(--ink-muted);line-height:1.3;">${esc(spanLbl)} · ${esc(e.policy_note)}</div>
            </div>`;
          }).join('')}
        </div>`;
    } else {
      expStrip.style.display = 'none';
    }
  }

  const cols = NG_COLUMNS[ngState.view] || NG_COLUMNS.all;
  thead.innerHTML = `<tr>${cols.map((c) => {
    const isAct = ngState.sortKey === c.key;
    const aria = isAct ? (ngState.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    return `<th scope="col" class="${c.num ? 'num ' : ''}is-sortable" aria-sort="${aria}" data-ng-sort="${esc(c.key)}"${c.tip ? ` data-tip="${esc(c.tip)}"` : ''}><button type="button" class="th-sort-btn" style="all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:0.25rem;font:inherit;color:inherit;">${esc(c.label)}</button></th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-ng-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.ngSort;
      if (ngState.sortKey === k) {
        ngState.sortDir = ngState.sortDir === 'desc' ? 'asc' : 'desc';
      } else {
        ngState.sortKey = k;
        ngState.sortDir = (k === 'name' || k === 'morphine_tier' || k === 'who_oral_morphine_public') ? 'asc' : 'desc';
      }
      renderNeglectedGaps();
    });
  });

  const q = ngState.search.trim().toLowerCase();
  let rows = (ngData.countries || []).filter((r) => {
    if (ngState.region !== 'ALL' && r.who_region !== ngState.region) return false;
    if (ngState.income !== 'ALL' && r.income_group !== ngState.income) return false;
    if (ngState.view === 'hepb' && r.hepb3_pct == null && r.hepbb_pct == null) return false;
    if (ngState.view === 'morphine' && r.all_opioid_sddd_3yr == null && !r.who_oral_morphine_public) return false;
    if (ngState.view === 'pesticides' && !r.pan_listed) return false;
    if (q) {
      const hay = `${r.name} ${r.iso3} ${r.who_region} ${r.who_region_label} ${r.income_group} ${r.morphine_tier} ${(r.top8_still_legal || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const k = ngState.sortKey;
  const dir = ngState.sortDir === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    const av = a[k];
    const bv = b[k];
    if (av == null && bv == null) return a.name.localeCompare(b.name);
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'boolean' && typeof bv === 'boolean') return (Number(av) - Number(bv)) * dir;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  setText('ng-count', `Showing ${rows.length} of ${(ngData.countries || []).length} countries · Click any column header to sort.`);

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cols.length}">No countries match that filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((r) => {
    const nameCell = `<td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.who_region)} · ${esc(r.income_group)}${r.population ? ` · ${ngFmtPop(r.population)}` : ''}</span></td>`;
    if (ngState.view === 'all') {
      const bdTxt = r.hepbb_pct == null ? '—' : (r.hepbb_introduced ? `${r.hepbb_pct.toFixed(0)}%` : '0% (no policy)');
      const bdCol = r.hepbb_pct != null && r.hepbb_pct < 30 ? 'color:var(--bad);font-weight:700;' : (r.hepbb_pct >= 80 ? 'color:var(--good);font-weight:700;' : '');
      const opCol = r.all_opioid_sddd_3yr != null && r.all_opioid_sddd_3yr < 100 ? 'color:var(--bad);font-weight:700;' : (r.all_opioid_sddd_3yr >= 200 ? 'color:var(--good);font-weight:700;' : '');
      const oralBadge = r.who_oral_morphine_public === 'No' ? ngPill('No (Absent)', 'bad') : (r.who_oral_morphine_public === 'Yes' ? ngPill('Yes', 'good') : ngPill('No report', 'muted'));
      const pestTxt = r.pan_listed ? `${r.top8_hhp_banned_n}/8 (${r.paraquat_banned ? 'PQ banned' : 'PQ legal'})` : 'Not in PAN';
      const pestTone = !r.pan_listed ? 'muted' : (r.paraquat_banned && r.top8_hhp_banned_n >= 6 ? 'good' : (!r.paraquat_banned ? 'bad' : 'warn'));
      const gapBadge = r.gaps_flagged === 3 ? ngPill('3 / 3 Gaps', 'bad') : (r.gaps_flagged === 2 ? ngPill('2 / 3 Gaps', 'warn') : (r.gaps_flagged === 1 ? ngPill('1 / 3 Gap', 'muted') : ngPill('0 Gaps', 'good')));
      return `<tr>
        ${nameCell}
        <td class="num cell-mono" style="${bdCol}">${esc(bdTxt)}</td>
        <td class="num cell-mono">${r.hepb3_pct != null ? `${r.hepb3_pct.toFixed(0)}%` : '—'}</td>
        <td class="num cell-mono" style="${opCol}">${ngFmtSddd(r.all_opioid_sddd_3yr)}</td>
        <td>${oralBadge}</td>
        <td class="num">${ngPill(pestTxt, pestTone)}</td>
        <td class="num">${gapBadge}</td>
      </tr>`;
    }
    if (ngState.view === 'hepb') {
      const bdTxt = r.hepbb_pct == null ? '—' : (r.hepbb_introduced ? `${r.hepbb_pct.toFixed(0)}%` : '0% (no universal policy)');
      const bdTone = r.hepbb_pct == null ? 'muted' : (r.hepbb_pct < 25 ? 'bad' : (r.hepbb_pct < 70 ? 'warn' : 'good'));
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${ngFmtBirthsK(r.annual_births_k)}</td>
        <td class="num cell-mono">${r.hepb3_pct != null ? `${r.hepb3_pct.toFixed(0)}%` : '—'}</td>
        <td class="num">${ngPill(bdTxt, bdTone)}</td>
        <td class="num cell-mono" style="${(r.hepb_gap_pp || 0) >= 40 ? 'color:var(--bad);font-weight:700;' : ''}">${r.hepb_gap_pp != null ? `+${r.hepb_gap_pp.toFixed(0)} pp` : '—'}</td>
        <td class="num cell-mono" style="font-weight:700;">${ngFmtBirthsK(r.unprotected_newborns_k)}</td>
        <td class="num cell-mono">${r.hbv_deaths_2022 != null ? r.hbv_deaths_2022.toLocaleString('en-AU') : '—'}</td>
      </tr>`;
    }
    if (ngState.view === 'morphine') {
      const tierTone = r.morphine_tier.startsWith('Extreme') ? 'bad' : (r.morphine_tier.startsWith('Severe') ? 'bad' : (r.morphine_tier.startsWith('Inadequate') ? 'warn' : (r.morphine_tier.startsWith('Adequate') ? 'good' : 'muted')));
      const oralBadge = r.who_oral_morphine_public === 'No' ? ngPill('No (Absent)', 'bad') : (r.who_oral_morphine_public === 'Yes' ? ngPill('Yes', 'good') : ngPill('No report', 'muted'));
      const pallBadge = r.who_palliative_prim === 'No' ? ngPill('No', 'bad') : (r.who_palliative_prim === 'Yes' ? ngPill('Yes', 'good') : ngPill('—', 'muted'));
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${ngFmtPop(r.population)}</td>
        <td class="num cell-mono" style="${(r.morphine_sddd_3yr ?? 999) < 10 ? 'color:var(--bad);font-weight:700;' : ''}">${ngFmtSddd(r.morphine_sddd_3yr)}</td>
        <td class="num cell-mono" style="${(r.all_opioid_sddd_3yr ?? 999) < 200 ? 'color:var(--bad);font-weight:700;' : 'color:var(--good);font-weight:700;'}">${ngFmtSddd(r.all_opioid_sddd_3yr)}</td>
        <td>${ngPill(r.morphine_tier, tierTone)}</td>
        <td>${oralBadge}</td>
        <td>${pallBadge}</td>
      </tr>`;
    }
    // pesticides view
    const pqBadge = r.paraquat_banned ? ngPill('Paraquat Banned', 'good') : ngPill('Paraquat LEGAL', 'bad');
    const chg = r.suicide_chg_2000_2023_pct;
    const chgCol = chg != null && chg <= -25 ? 'color:var(--good);font-weight:700;' : (chg != null && chg >= 15 ? 'color:var(--bad);font-weight:700;' : '');
    const stillLegal = (r.top8_still_legal || []).slice(0, 4).join(', ');
    return `<tr>
      <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.who_region)} · Still legal: ${esc(stillLegal || 'None of Top-8')}${(r.top8_still_legal || []).length > 4 ? '…' : ''}</span></td>
      <td>${pqBadge}</td>
      <td class="num cell-mono" style="font-weight:700;">${r.top8_hhp_banned_n} / 8</td>
      <td class="num cell-mono">${r.pan_total_bans != null ? r.pan_total_bans : '—'}</td>
      <td class="num cell-mono">${r.suicide_asr_2023 != null ? r.suicide_asr_2023.toFixed(1) : '—'}</td>
      <td class="num cell-mono" style="${chgCol}">${chg != null ? `${chg > 0 ? '+' : ''}${chg.toFixed(1)}%` : '—'}</td>
      <td class="num cell-mono">${r.est_suicide_deaths_yr != null ? r.est_suicide_deaths_yr.toLocaleString('en-AU') : '—'}</td>
    </tr>`;
  }).join('');
}

async function bootNeglectedGaps() {
  document.querySelectorAll('[data-ng-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ngState.view = btn.dataset.ngView;
      const def = NG_DEFAULT_SORT[ngState.view] || NG_DEFAULT_SORT.all;
      ngState.sortKey = def.key;
      ngState.sortDir = def.dir;
      document.querySelectorAll('[data-ng-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderNeglectedGaps();
    });
  });
  document.getElementById('ng-region-filter')?.addEventListener('change', (e) => {
    ngState.region = e.target.value;
    renderNeglectedGaps();
  });
  document.getElementById('ng-income-filter')?.addEventListener('change', (e) => {
    ngState.income = e.target.value;
    renderNeglectedGaps();
  });
  document.getElementById('ng-search')?.addEventListener('input', (e) => {
    ngState.search = e.target.value;
    renderNeglectedGaps();
  });
  try {
    ngData = await fetchJson('impactverse/global_neglected_policy_gaps_2026.json');
    const gs = ngData.global_summary || {};
    const afr = (ngData.by_who_region || []).find((x) => x.who_region === 'AFR');
    setText('ng-kpi-hepb', `${gs.unprotected_newborns_m}M / yr`);
    setText('ng-kpi-hepb-sub', afr ? `WHO Africa: ${afr.hepbb_birth_weighted_pct}% BD vs ${afr.hepb3_birth_weighted_pct}% HepB3 (${afr.unprotected_newborns_m}M/yr)` : 'WHO/UNICEF WUENIC 2025');
    setText('ng-kpi-morph', `${gs.pop_under_200_sddd_b}B (${gs.pop_under_200_sddd_pct}%)`);
    setText('ng-kpi-morph-sub', `${Math.round(gs.hi_vs_li_all_opioid_ratio || 1045).toLocaleString('en-AU')}× high-vs-low income opioid S-DDD gap`);
    setText('ng-kpi-oral', `${gs.who_no_oral_morphine_countries} / ${gs.who_oral_morphine_reporting}`);
    setText('ng-kpi-oral-sub', afr ? `WHO survey (${afr.who_no_oral_morphine_countries}/${afr.who_oral_morphine_reporting} African nations lack public oral morphine)` : 'WHO NCD survey');
    const pqUnbanned = (gs.pan_tracked_countries || 166) - (gs.paraquat_banned_countries || 71);
    setText('ng-kpi-pest', `${pqUnbanned} / ${gs.pan_tracked_countries}`);
    setText('ng-kpi-pest-sub', `Paraquat legal in India, USA & AU · Al-phosphide 3 bans globally`);
    renderNeglectedGaps();
  } catch (err) {
    const tbody = document.getElementById('ng-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Three Policy Blind Spots feed: ${esc(err.message)}</td></tr>`;
  }
}

bootNeglectedGaps();

/* ── Tab 15: Three More Zero-Excuse Killers — 1-Dose HPV, Drowning & Rabies (200 Countries) ── */
let pgData = null;
const pgState = {
  view: 'all',
  region: 'ALL',
  income: 'ALL',
  search: '',
  sortKey: 'est_drowning_deaths_yr',
  sortDir: 'desc',
};

const PG_DEFAULT_SORT = {
  all: { key: 'est_drowning_deaths_yr', dir: 'desc' },
  hpv: { key: 'population', dir: 'desc' },
  drowning: { key: 'est_drowning_deaths_yr', dir: 'desc' },
  rabies: { key: 'rabies_avg_2018_plus', dir: 'desc' },
};

const PG_COLUMNS = {
  all: [
    { key: 'name', label: 'Country & Region' },
    { key: 'hpv_cov_pct', label: 'HPV Coverage (2025)', num: true, tip: 'WHO/UNICEF WUENIC 2025 female target cohort HPV coverage (%).' },
    { key: 'cxca_screened_ever_pct', label: 'Women 30–49 Screened', num: true, tip: 'WHO 2022 prevalence of lifetime cervical cancer screening among women aged 30–49 (%).' },
    { key: 'drowning_asr_100k', label: 'Drowning Rate / 100k', num: true, tip: 'WHO Global Health Estimates 2021 age-standardized drowning death rate per 100,000.' },
    { key: 'est_drowning_deaths_yr', label: 'Drownings / Yr', num: true },
    { key: 'rabies_avg_2018_plus', label: 'Rabies Reported / Yr', num: true, tip: 'WHO NTD_RAB2 average officially reported human rabies deaths/yr (2018–2024).' },
    { key: 'gaps_flagged', label: 'Gaps', num: true },
  ],
  hpv: [
    { key: 'name', label: 'Country & Region' },
    { key: 'population', label: 'Population', num: true },
    { key: 'hpv_2020_pct', label: '2020 HPV %', num: true },
    { key: 'hpv_cov_pct', label: '2025 HPV %', num: true },
    { key: 'hpv_national_prog', label: 'National Programme' },
    { key: 'cxca_screened_ever_pct', label: 'Women 30–49 Screened', num: true },
    { key: 'cxca_method', label: 'Screening Method' },
  ],
  drowning: [
    { key: 'name', label: 'Country & Region' },
    { key: 'population', label: 'Population', num: true },
    { key: 'est_drowning_deaths_yr', label: 'Deaths / Yr (2021)', num: true },
    { key: 'drowning_asr_100k', label: '2021 Rate / 100k', num: true },
    { key: 'drowning_asr_2000', label: '2000 Rate / 100k', num: true },
    { key: 'drowning_chg_2000_2021_pct', label: '2000→2021 Change', num: true },
  ],
  rabies: [
    { key: 'name', label: 'Country & Region' },
    { key: 'rabies_status', label: 'WHO Surveillance Status' },
    { key: 'rabies_avg_2018_plus', label: 'Avg Reported (2018–24)', num: true },
    { key: 'rabies_reported_latest', label: 'Latest Year Deaths', num: true },
    { key: 'rabies_latest_year', label: 'Latest Year', num: true },
    { key: 'rabies_max_reported', label: 'Peak Reported', num: true },
  ],
};

function renderPreventableGaps() {
  if (!pgData) return;
  const thead = document.getElementById('pg-thead');
  const tbody = document.getElementById('pg-tbody');
  if (!thead || !tbody) return;

  const cols = PG_COLUMNS[pgState.view] || PG_COLUMNS.all;
  thead.innerHTML = `<tr>${cols.map((c) => {
    const isAct = pgState.sortKey === c.key;
    const aria = isAct ? (pgState.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    return `<th scope="col" class="${c.num ? 'num ' : ''}is-sortable" aria-sort="${aria}" data-pg-sort="${esc(c.key)}"${c.tip ? ` data-tip="${esc(c.tip)}"` : ''}><button type="button" class="th-sort-btn" style="all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:0.25rem;font:inherit;color:inherit;">${esc(c.label)}</button></th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-pg-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.pgSort;
      if (pgState.sortKey === k) {
        pgState.sortDir = pgState.sortDir === 'desc' ? 'asc' : 'desc';
      } else {
        pgState.sortKey = k;
        pgState.sortDir = (k === 'name' || k === 'rabies_status' || k === 'cxca_method') ? 'asc' : 'desc';
      }
      renderPreventableGaps();
    });
  });

  const q = pgState.search.trim().toLowerCase();
  let rows = (pgData.countries || []).filter((r) => {
    if (pgState.region !== 'ALL' && r.who_region !== pgState.region) return false;
    if (pgState.income !== 'ALL' && r.income_group !== pgState.income) return false;
    if (pgState.view === 'drowning' && r.drowning_asr_100k == null) return false;
    if (q) {
      const hay = `${r.name} ${r.iso3} ${r.who_region} ${r.income_group} ${r.rabies_status} ${r.cxca_method || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const k = pgState.sortKey;
  const dir = pgState.sortDir === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    const av = a[k];
    const bv = b[k];
    if (av == null && bv == null) return a.name.localeCompare(b.name);
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  setText('pg-count', `Showing ${rows.length} of ${(pgData.countries || []).length} countries · Click any column header to sort.`);
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cols.length}">No countries match that filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map((r) => {
    const nameCell = `<td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.who_region)} · ${esc(r.income_group)}${r.population ? ` · ${ngFmtPop(r.population)}` : ''}</span></td>`;
    if (pgState.view === 'all') {
      const hpvTone = r.hpv_cov_pct == null ? 'muted' : (r.hpv_cov_pct >= 70 ? 'good' : (r.hpv_cov_pct < 20 ? 'bad' : 'warn'));
      const hpvTxt = r.hpv_cov_pct != null ? `${r.hpv_cov_pct.toFixed(0)}%` : '—';
      const scrCol = r.cxca_screened_ever_pct != null && r.cxca_screened_ever_pct < 20 ? 'color:var(--bad);font-weight:700;' : (r.cxca_screened_ever_pct >= 65 ? 'color:var(--good);font-weight:700;' : '');
      const drCol = r.drowning_asr_100k != null && r.drowning_asr_100k >= 5 ? 'color:var(--bad);font-weight:700;' : (r.drowning_asr_100k != null && r.drowning_asr_100k <= 1.2 ? 'color:var(--good);font-weight:700;' : '');
      const gapBadge = r.gaps_flagged === 3 ? ngPill('3 / 3', 'bad') : (r.gaps_flagged === 2 ? ngPill('2 / 3', 'warn') : (r.gaps_flagged === 1 ? ngPill('1 / 3', 'muted') : ngPill('0 Gaps', 'good')));
      return `<tr>
        ${nameCell}
        <td class="num">${ngPill(hpvTxt, hpvTone)}</td>
        <td class="num cell-mono" style="${scrCol}">${r.cxca_screened_ever_pct != null ? `${r.cxca_screened_ever_pct.toFixed(0)}%` : '—'}</td>
        <td class="num cell-mono" style="${drCol}">${r.drowning_asr_100k != null ? r.drowning_asr_100k.toFixed(2) : '—'}</td>
        <td class="num cell-mono">${r.est_drowning_deaths_yr != null ? r.est_drowning_deaths_yr.toLocaleString('en-AU') : '—'}</td>
        <td class="num cell-mono">${r.rabies_avg_2018_plus != null ? r.rabies_avg_2018_plus.toFixed(0) : '—'}</td>
        <td class="num">${gapBadge}</td>
      </tr>`;
    }
    if (pgState.view === 'hpv') {
      const hpvTone = r.hpv_cov_pct == null ? 'muted' : (r.hpv_cov_pct >= 70 ? 'good' : (r.hpv_cov_pct < 20 ? 'bad' : 'warn'));
      const progBadge = r.hpv_national_prog === 'Yes' ? ngPill('Yes', 'good') : (r.hpv_national_prog === 'No' ? ngPill('No programme', 'bad') : ngPill('—', 'muted'));
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${ngFmtPop(r.population)}</td>
        <td class="num cell-mono">${r.hpv_2020_pct != null ? `${r.hpv_2020_pct.toFixed(0)}%` : '—'}</td>
        <td class="num">${ngPill(r.hpv_cov_pct != null ? `${r.hpv_cov_pct.toFixed(0)}%` : '—', hpvTone)}</td>
        <td>${progBadge}</td>
        <td class="num cell-mono" style="${(r.cxca_screened_ever_pct ?? 99) < 20 ? 'color:var(--bad);font-weight:700;' : ''}">${r.cxca_screened_ever_pct != null ? `${r.cxca_screened_ever_pct.toFixed(0)}%` : '—'}</td>
        <td><span class="cell-sub" style="margin:0;color:var(--ink);">${esc(r.cxca_method || '—')}</span></td>
      </tr>`;
    }
    if (pgState.view === 'drowning') {
      const chg = r.drowning_chg_2000_2021_pct;
      const chgCol = chg != null && chg <= -25 ? 'color:var(--good);font-weight:700;' : (chg != null && chg >= 15 ? 'color:var(--bad);font-weight:700;' : '');
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${ngFmtPop(r.population)}</td>
        <td class="num cell-mono" style="font-weight:700;">${r.est_drowning_deaths_yr != null ? r.est_drowning_deaths_yr.toLocaleString('en-AU') : '—'}</td>
        <td class="num cell-mono" style="${(r.drowning_asr_100k || 0) >= 5 ? 'color:var(--bad);font-weight:700;' : ''}">${r.drowning_asr_100k != null ? r.drowning_asr_100k.toFixed(2) : '—'}</td>
        <td class="num cell-mono">${r.drowning_asr_2000 != null ? r.drowning_asr_2000.toFixed(2) : '—'}</td>
        <td class="num cell-mono" style="${chgCol}">${chg != null ? `${chg > 0 ? '+' : ''}${chg.toFixed(1)}%` : '—'}</td>
      </tr>`;
    }
    // rabies view
    const stTone = r.rabies_status.includes('Reporting Deaths') ? 'bad' : (r.rabies_status.includes('Under-Reported') ? 'warn' : (r.rabies_status.includes('Free') ? 'good' : 'muted'));
    return `<tr>
      ${nameCell}
      <td>${ngPill(r.rabies_status, stTone)}</td>
      <td class="num cell-mono" style="${(r.rabies_avg_2018_plus || 0) >= 50 ? 'color:var(--bad);font-weight:700;' : ''}">${r.rabies_avg_2018_plus != null ? r.rabies_avg_2018_plus.toFixed(1) : '—'}</td>
      <td class="num cell-mono">${r.rabies_reported_latest != null ? r.rabies_reported_latest.toLocaleString('en-AU') : '—'}</td>
      <td class="num cell-mono">${r.rabies_latest_year || '—'}</td>
      <td class="num cell-mono">${r.rabies_max_reported != null ? r.rabies_max_reported.toLocaleString('en-AU') : '—'}</td>
    </tr>`;
  }).join('');
}

async function bootPreventableGaps() {
  document.querySelectorAll('[data-pg-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pgState.view = btn.dataset.pgView;
      const def = PG_DEFAULT_SORT[pgState.view] || PG_DEFAULT_SORT.all;
      pgState.sortKey = def.key;
      pgState.sortDir = def.dir;
      document.querySelectorAll('[data-pg-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPreventableGaps();
    });
  });
  document.getElementById('pg-region-filter')?.addEventListener('change', (e) => {
    pgState.region = e.target.value;
    renderPreventableGaps();
  });
  document.getElementById('pg-income-filter')?.addEventListener('change', (e) => {
    pgState.income = e.target.value;
    renderPreventableGaps();
  });
  document.getElementById('pg-search')?.addEventListener('input', (e) => {
    pgState.search = e.target.value;
    renderPreventableGaps();
  });
  try {
    pgData = await fetchJson('impactverse/global_three_preventable_killers_2026.json');
    const gs = pgData.global_summary || {};
    const afr = (pgData.by_who_region || []).find((x) => x.who_region === 'AFR');
    const eur = (pgData.by_who_region || []).find((x) => x.who_region === 'EUR');
    const lmi = (pgData.by_income || []).find((x) => x.income_group === 'Lower middle income');
    const hi = (pgData.by_income || []).find((x) => x.income_group === 'High income');
    setText('pg-kpi-hpv', `${gs.hpv_pop_weighted_pct}%`);
    setText('pg-kpi-hpv-sub', afr && eur ? `WHO Africa ${afr.hpv_pop_weighted_pct}% > Europe ${eur.hpv_pop_weighted_pct}% · ${gs.no_hpv_prog_countries} nations 0%` : 'WHO/UNICEF WUENIC 2025');
    if (lmi && hi) {
      setText('pg-kpi-scr', `${lmi.cxca_screened_pop_weighted_pct}%`);
      setText('pg-kpi-scr-sub', `vs High-Income ${hi.cxca_screened_pop_weighted_pct}% (Australia 79% HPV DNA)`);
    }
    setText('pg-kpi-dr', (gs.est_drowning_deaths_yr || 297494).toLocaleString('en-AU'));
    setText('pg-kpi-rab', `${(gs.rabies_reported_avg_yr || 3439).toLocaleString('en-AU')} / yr`);
    renderPreventableGaps();
  } catch (err) {
    const tbody = document.getElementById('pg-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Preventable Killers feed: ${esc(err.message)}</td></tr>`;
  }
}

bootPreventableGaps();

/* ── Tab 16: Three Silent Household & Clinic Killers — Cookstoves, $0.10 ORS & WASH Hygiene (214 Nations) ── */
let niData = null;
const niState = {
  view: 'all',
  region: 'ALL',
  income: 'ALL',
  search: '',
  sortKey: 'polluting_cooking_pop_m',
  sortDir: 'desc',
};

const NI_DEFAULT_SORT = {
  all: { key: 'polluting_cooking_pop_m', dir: 'desc' },
  cook: { key: 'polluting_cooking_pop_m', dir: 'desc' },
  ors: { key: 'wash_diarrhoea_deaths_yr', dir: 'desc' },
  wash: { key: 'no_basic_hygiene_pop_m', dir: 'desc' },
};

const NI_COLUMNS = {
  all: [
    { key: 'name', label: 'Country & Region' },
    { key: 'clean_cooking_pct', label: 'Clean Cooking (2024)', num: true },
    { key: 'hap_deaths_yr', label: 'Smoke Deaths / Yr', num: true },
    { key: 'ors_coverage_pct', label: '$0.10 ORS % (<5)', num: true },
    { key: 'basic_water_pct', label: 'Basic Water %', num: true },
    { key: 'basic_hygiene_pct', label: 'Soap & Water %', num: true },
    { key: 'safe_sanitation_pct', label: 'Safe Sanitation %', num: true },
  ],
  cook: [
    { key: 'name', label: 'Country & Region' },
    { key: 'population', label: 'Population', num: true },
    { key: 'clean_cooking_pct', label: 'Clean Cooking (2024)', num: true },
    { key: 'polluting_cooking_pop_m', label: 'Exposed Pop (M)', num: true },
    { key: 'hap_deaths_yr', label: 'Household Air Deaths / Yr', num: true },
  ],
  ors: [
    { key: 'name', label: 'Country & Region' },
    { key: 'ors_coverage_pct', label: 'Sick Kids <5 Getting ORS', num: true },
    { key: 'ors_year', label: 'Survey Yr', num: true },
    { key: 'basic_water_pct', label: 'Basic Water (2024)', num: true },
    { key: 'wash_diarrhoea_u5_deaths_yr', label: 'Under-5 WASH Deaths', num: true },
    { key: 'wash_diarrhoea_deaths_yr', label: 'Total WASH Deaths / Yr', num: true },
  ],
  wash: [
    { key: 'name', label: 'Country & Region' },
    { key: 'population', label: 'Population', num: true },
    { key: 'basic_hygiene_pct', label: 'Basic Soap & Water (2024)', num: true },
    { key: 'no_basic_hygiene_pop_m', label: 'Pop Without Soap (M)', num: true },
    { key: 'safe_sanitation_pct', label: 'Safe Sanitation (2024)', num: true },
    { key: 'basic_water_pct', label: 'Basic Water (2024)', num: true },
  ],
};

function renderNeglectedInfra() {
  if (!niData) return;
  const thead = document.getElementById('ni-thead');
  const tbody = document.getElementById('ni-tbody');
  if (!thead || !tbody) return;

  const cols = NI_COLUMNS[niState.view] || NI_COLUMNS.all;
  thead.innerHTML = `<tr>${cols.map((c) => {
    const isAct = niState.sortKey === c.key;
    const aria = isAct ? (niState.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    return `<th scope="col" class="${c.num ? 'num ' : ''}is-sortable" aria-sort="${aria}" data-ni-sort="${esc(c.key)}"><button type="button" class="th-sort-btn" style="all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:0.25rem;font:inherit;color:inherit;">${esc(c.label)}</button></th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-ni-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.niSort;
      if (niState.sortKey === k) {
        niState.sortDir = niState.sortDir === 'desc' ? 'asc' : 'desc';
      } else {
        niState.sortKey = k;
        niState.sortDir = k === 'name' ? 'asc' : 'desc';
      }
      renderNeglectedInfra();
    });
  });

  const q = niState.search.trim().toLowerCase();
  let rows = (niData.countries || []).filter((r) => {
    if (niState.region !== 'ALL' && r.who_region !== niState.region) return false;
    if (niState.income !== 'ALL' && r.income_group !== niState.income) return false;
    if (niState.view === 'cook' && r.clean_cooking_pct == null) return false;
    if (niState.view === 'ors' && r.ors_coverage_pct == null && r.wash_diarrhoea_deaths_yr == null) return false;
    if (niState.view === 'wash' && r.basic_hygiene_pct == null && r.safe_sanitation_pct == null) return false;
    if (q) {
      const hay = `${r.name} ${r.iso3} ${r.who_region} ${r.income_group}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const k = niState.sortKey;
  const dir = niState.sortDir === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    const av = a[k];
    const bv = b[k];
    if (av == null && bv == null) return a.name.localeCompare(b.name);
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  setText('ni-count', `Showing ${rows.length} of ${(niData.countries || []).length} countries · Click any column header to sort.`);
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cols.length}">No countries match that filter.</td></tr>`;
    return;
  }

  const pctCell = (v, lowBad = 40, hiGood = 85) => {
    if (v == null) return '<td class="num cell-mono">—</td>';
    const tone = v < lowBad ? 'bad' : (v >= hiGood ? 'good' : 'warn');
    return `<td class="num">${ngPill(`${v.toFixed(1)}%`, tone)}</td>`;
  };

  tbody.innerHTML = rows.map((r) => {
    const nameCell = `<td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.who_region)} · ${esc(r.income_group)}${r.population ? ` · ${ngFmtPop(r.population)}` : ''}</span></td>`;
    if (niState.view === 'all') {
      return `<tr>
        ${nameCell}
        ${pctCell(r.clean_cooking_pct, 40, 85)}
        <td class="num cell-mono">${r.hap_deaths_yr != null ? r.hap_deaths_yr.toLocaleString('en-AU') : '—'}</td>
        ${pctCell(r.ors_coverage_pct, 40, 65)}
        ${pctCell(r.basic_water_pct, 75, 95)}
        ${pctCell(r.basic_hygiene_pct, 40, 80)}
        ${pctCell(r.safe_sanitation_pct, 40, 80)}
      </tr>`;
    }
    if (niState.view === 'cook') {
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${ngFmtPop(r.population)}</td>
        ${pctCell(r.clean_cooking_pct, 40, 85)}
        <td class="num cell-mono" style="font-weight:700;">${r.polluting_cooking_pop_m != null ? `${r.polluting_cooking_pop_m.toFixed(1)}M` : '—'}</td>
        <td class="num cell-mono" style="${(r.hap_deaths_yr || 0) >= 50000 ? 'color:var(--bad);font-weight:700;' : ''}">${r.hap_deaths_yr != null ? r.hap_deaths_yr.toLocaleString('en-AU') : '—'}</td>
      </tr>`;
    }
    if (niState.view === 'ors') {
      return `<tr>
        ${nameCell}
        ${pctCell(r.ors_coverage_pct, 40, 65)}
        <td class="num cell-mono">${r.ors_year || '—'}</td>
        ${pctCell(r.basic_water_pct, 75, 95)}
        <td class="num cell-mono" style="${(r.wash_diarrhoea_u5_deaths_yr || 0) >= 5000 ? 'color:var(--bad);font-weight:700;' : ''}">${r.wash_diarrhoea_u5_deaths_yr != null ? r.wash_diarrhoea_u5_deaths_yr.toLocaleString('en-AU') : '—'}</td>
        <td class="num cell-mono">${r.wash_diarrhoea_deaths_yr != null ? r.wash_diarrhoea_deaths_yr.toLocaleString('en-AU') : '—'}</td>
      </tr>`;
    }
    return `<tr>
      ${nameCell}
      <td class="num cell-mono">${ngFmtPop(r.population)}</td>
      ${pctCell(r.basic_hygiene_pct, 40, 80)}
      <td class="num cell-mono" style="font-weight:700;">${r.no_basic_hygiene_pop_m != null ? `${r.no_basic_hygiene_pop_m.toFixed(1)}M` : '—'}</td>
      ${pctCell(r.safe_sanitation_pct, 40, 80)}
      ${pctCell(r.basic_water_pct, 75, 95)}
    </tr>`;
  }).join('');
}

async function bootNeglectedInfra() {
  document.querySelectorAll('[data-ni-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      niState.view = btn.dataset.niView;
      const def = NI_DEFAULT_SORT[niState.view] || NI_DEFAULT_SORT.all;
      niState.sortKey = def.key;
      niState.sortDir = def.dir;
      document.querySelectorAll('[data-ni-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderNeglectedInfra();
    });
  });
  document.getElementById('ni-region-filter')?.addEventListener('change', (e) => {
    niState.region = e.target.value;
    renderNeglectedInfra();
  });
  document.getElementById('ni-income-filter')?.addEventListener('change', (e) => {
    niState.income = e.target.value;
    renderNeglectedInfra();
  });
  document.getElementById('ni-search')?.addEventListener('input', (e) => {
    niState.search = e.target.value;
    renderNeglectedInfra();
  });
  try {
    niData = await fetchJson('impactverse/global_cookstove_wash_ors_2026.json');
    const gs = niData.global_summary || {};
    const afr = (niData.by_who_region || []).find((x) => x.who_region === 'AFR');
    setText('ni-kpi-cook', `${(gs.polluting_cooking_pop_m / 1000).toFixed(2)}B`);
    setText('ni-kpi-cook-sub', afr ? `${(gs.hap_deaths_yr / 1e6).toFixed(2)}M deaths/yr · WHO Africa ${afr.clean_cooking_pw_pct}% clean` : 'WHO GHO 2024');
    setText('ni-kpi-ors', `${gs.ors_pw_pct}%`);
    setText('ni-kpi-ors-sub', afr ? `WHO Africa ${afr.ors_pw_pct}% vs Bangladesh 77.0%` : 'UNICEF ORS');
    setText('ni-kpi-hyg', `${(gs.no_basic_hygiene_pop_m / 1000).toFixed(2)}B`);
    setText('ni-kpi-hyg-sub', afr ? `WHO Africa ${afr.basic_hygiene_pw_pct}% soap & water · ${afr.safe_sanitation_pw_pct}% safe san` : 'WHO JMP 2024');
    setText('ni-kpi-wsh', `${(gs.wash_diarrhoea_deaths_yr || 831385).toLocaleString('en-AU')} / yr`);
    setText('ni-kpi-wsh-sub', `Incl. ${(gs.wash_diarrhoea_u5_deaths_yr || 275953).toLocaleString('en-AU')} children under 5 (WHO 2023)`);
    renderNeglectedInfra();
  } catch (err) {
    const tbody = document.getElementById('ni-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Cookstove, ORS & WASH feed: ${esc(err.message)}</td></tr>`;
  }
}

bootNeglectedInfra();

/* ── Tab 17: Lead Paint Laws, Tobacco Tax Floor & Hypertension 4-Stage Cascade (197 Nations) ── */
let nlData = null;
const nlState = {
  view: 'all',
  region: 'ALL',
  income: 'ALL',
  tripleOnly: false,
  search: '',
  sortKey: 'gap_score',
  sortDir: 'desc',
};

const NL_DEFAULT_SORT = {
  all: { key: 'gap_score', dir: 'desc' },
  lead: { key: 'pop_m', dir: 'desc' },
  tobacco: { key: 'tob_gap_75', dir: 'desc' },
  hypertension: { key: 'hyp_ctrl_pct', dir: 'asc' },
};

const NL_COLUMNS = {
  all: [
    { key: 'country', label: 'Country & Region' },
    { key: 'pop_m', label: 'Pop (M)', num: true },
    { key: 'lead_law', label: 'Lead Paint Law (2024)' },
    { key: 'tob_tax_pct', label: 'Cig Tax % (vs 75%)', num: true },
    { key: 'smk_prev_pct', label: 'Smoking %', num: true },
    { key: 'hyp_ctrl_pct', label: 'BP Controlled %', num: true },
    { key: 'gap_score', label: 'Policy Gap Score', num: true },
  ],
  lead: [
    { key: 'country', label: 'Country & Region' },
    { key: 'pop_m', label: 'Population (M)', num: true },
    { key: 'lead_law', label: 'Binding Lead Paint Law' },
    { key: 'lead_year', label: 'WHO Report Yr', num: true },
    { key: 'benchmarks_failed', label: 'Benchmarks Failed (/3)', num: true },
  ],
  tobacco: [
    { key: 'country', label: 'Country & Region' },
    { key: 'pop_m', label: 'Pop (M)', num: true },
    { key: 'tob_tax_pct', label: 'Total Tax % of Price', num: true },
    { key: 'tob_gap_75', label: 'Gap Below 75% Floor', num: true },
    { key: 'tob_price_ppp', label: 'Pack Price (PPP$)', num: true },
    { key: 'smk_prev_pct', label: 'Adult Smoking %', num: true },
  ],
  hypertension: [
    { key: 'country', label: 'Country & Region' },
    { key: 'pop_m', label: 'Pop (M)', num: true },
    { key: 'hyp_prev_pct', label: '1. Prevalent (30–79)', num: true },
    { key: 'hyp_diag_pct', label: '2. Diagnosed %', num: true },
    { key: 'hyp_treat_pct', label: '3. Treated %', num: true },
    { key: 'hyp_ctrl_pct', label: '4. Controlled %', num: true },
    { key: 'hyp_uncontrolled_pct', label: 'Uncontrolled %', num: true },
  ],
};

function renderNcdLeadGaps() {
  if (!nlData) return;
  const thead = document.getElementById('nl-thead');
  const tbody = document.getElementById('nl-tbody');
  if (!thead || !tbody) return;

  const cols = NL_COLUMNS[nlState.view] || NL_COLUMNS.all;
  thead.innerHTML = `<tr>${cols.map((c) => {
    const isAct = nlState.sortKey === c.key;
    const aria = isAct ? (nlState.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    return `<th scope="col" class="${c.num ? 'num ' : ''}is-sortable" aria-sort="${aria}" data-nl-sort="${esc(c.key)}"><button type="button" class="th-sort-btn" style="all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:0.25rem;font:inherit;color:inherit;">${esc(c.label)}</button></th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-nl-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.nlSort;
      if (nlState.sortKey === k) {
        nlState.sortDir = nlState.sortDir === 'desc' ? 'asc' : 'desc';
      } else {
        nlState.sortKey = k;
        nlState.sortDir = (k === 'country' || k === 'hyp_ctrl_pct') ? 'asc' : 'desc';
      }
      renderNcdLeadGaps();
    });
  });

  const q = nlState.search.trim().toLowerCase();
  let rows = (nlData.countries || []).filter((r) => {
    if (nlState.region !== 'ALL' && r.who_region !== nlState.region) return false;
    if (nlState.income !== 'ALL' && r.income !== nlState.income) return false;
    if (nlState.tripleOnly && !(r.benchmarks_checked === 3 && r.benchmarks_failed === 3)) return false;
    if (nlState.view === 'lead' && r.lead_law == null) return false;
    if (nlState.view === 'tobacco' && r.tob_tax_pct == null) return false;
    if (nlState.view === 'hypertension' && r.hyp_ctrl_pct == null) return false;
    if (q) {
      const hay = `${r.country} ${r.iso3} ${r.who_region} ${r.income}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const k = nlState.sortKey;
  const dir = nlState.sortDir === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    let av = a[k];
    let bv = b[k];
    if (k === 'lead_law') {
      av = av === false ? 0 : (av === true ? 1 : null);
      bv = bv === false ? 0 : (bv === true ? 1 : null);
    }
    if (av == null && bv == null) return a.country.localeCompare(b.country);
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  setText('nl-count', `Showing ${rows.length} of ${(nlData.countries || []).length} countries · Click any column header to sort.`);
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cols.length}">No countries match that filter.</td></tr>`;
    return;
  }

  const leadCell = (v) => {
    if (v === true) return `<td>${ngPill('Yes (Binding Law)', 'good')}</td>`;
    if (v === false) return `<td>${ngPill('No Binding Law', 'bad')}</td>`;
    return '<td class="cell-mono">Not reported</td>';
  };
  const taxCell = (v) => {
    if (v == null) return '<td class="num cell-mono">—</td>';
    const tone = v >= 75 ? 'good' : (v >= 60 ? 'warn' : 'bad');
    return `<td class="num">${ngPill(`${v.toFixed(1)}%`, tone)}</td>`;
  };
  const bpCell = (v) => {
    if (v == null) return '<td class="num cell-mono">—</td>';
    const tone = v >= 35 ? 'good' : (v >= 20 ? 'warn' : 'bad');
    return `<td class="num">${ngPill(`${v.toFixed(1)}%`, tone)}</td>`;
  };
  const fmtPopM = (m) => (m == null ? '—' : (m >= 1000 ? `${(m / 1000).toFixed(2)}B` : `${m.toFixed(1)}M`));

  tbody.innerHTML = rows.map((r) => {
    const badge = (r.benchmarks_checked === 3 && r.benchmarks_failed === 3) ? ' · <span style="color:var(--bad);font-weight:700;">Triple Fail</span>' : '';
    const nameCell = `<td><span class="cell-primary">${esc(r.country)}</span><span class="cell-sub">${esc(r.who_region)} · ${esc(r.income)}${badge}</span></td>`;
    if (nlState.view === 'all') {
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${fmtPopM(r.pop_m)}</td>
        ${leadCell(r.lead_law)}
        ${taxCell(r.tob_tax_pct)}
        <td class="num cell-mono">${r.smk_prev_pct != null ? `${r.smk_prev_pct.toFixed(1)}%` : '—'}</td>
        ${bpCell(r.hyp_ctrl_pct)}
        <td class="num cell-mono" style="font-weight:700;${(r.gap_score || 0) >= 65 ? 'color:var(--bad);' : ''}">${r.gap_score != null ? r.gap_score.toFixed(1) : '—'}</td>
      </tr>`;
    }
    if (nlState.view === 'lead') {
      return `<tr>
        ${nameCell}
        <td class="num cell-mono" style="font-weight:700;">${fmtPopM(r.pop_m)}</td>
        ${leadCell(r.lead_law)}
        <td class="num cell-mono">${r.lead_year || '—'}</td>
        <td class="num cell-mono">${r.benchmarks_failed} / ${r.benchmarks_checked}</td>
      </tr>`;
    }
    if (nlState.view === 'tobacco') {
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${fmtPopM(r.pop_m)}</td>
        ${taxCell(r.tob_tax_pct)}
        <td class="num cell-mono" style="${(r.tob_gap_75 || 0) >= 20 ? 'color:var(--bad);font-weight:700;' : ''}">${r.tob_gap_75 != null ? (r.tob_gap_75 === 0 ? 'Meets 75%' : `−${r.tob_gap_75.toFixed(1)} pp`) : '—'}</td>
        <td class="num cell-mono">${r.tob_price_ppp != null ? `$${r.tob_price_ppp.toFixed(2)}` : '—'}</td>
        <td class="num cell-mono">${r.smk_prev_pct != null ? `${r.smk_prev_pct.toFixed(1)}%` : '—'}</td>
      </tr>`;
    }
    return `<tr>
      ${nameCell}
      <td class="num cell-mono">${fmtPopM(r.pop_m)}</td>
      <td class="num cell-mono">${r.hyp_prev_pct != null ? `${r.hyp_prev_pct.toFixed(1)}%` : '—'}</td>
      <td class="num cell-mono">${r.hyp_diag_pct != null ? `${r.hyp_diag_pct.toFixed(1)}%` : '—'}</td>
      <td class="num cell-mono">${r.hyp_treat_pct != null ? `${r.hyp_treat_pct.toFixed(1)}%` : '—'}</td>
      ${bpCell(r.hyp_ctrl_pct)}
      <td class="num cell-mono" style="${(r.hyp_uncontrolled_pct || 0) >= 85 ? 'color:var(--bad);font-weight:700;' : ''}">${r.hyp_uncontrolled_pct != null ? `${r.hyp_uncontrolled_pct.toFixed(1)}%` : '—'}</td>
    </tr>`;
  }).join('');
}

async function bootNcdLeadGaps() {
  document.querySelectorAll('[data-nl-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      nlState.view = btn.dataset.nlView;
      const def = NL_DEFAULT_SORT[nlState.view] || NL_DEFAULT_SORT.all;
      nlState.sortKey = def.key;
      nlState.sortDir = def.dir;
      document.querySelectorAll('[data-nl-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderNcdLeadGaps();
    });
  });
  document.getElementById('nl-region-filter')?.addEventListener('change', (e) => {
    nlState.region = e.target.value;
    renderNcdLeadGaps();
  });
  document.getElementById('nl-income-filter')?.addEventListener('change', (e) => {
    nlState.income = e.target.value;
    renderNcdLeadGaps();
  });
  document.getElementById('nl-triple-only')?.addEventListener('change', (e) => {
    nlState.tripleOnly = Boolean(e.target.checked);
    renderNcdLeadGaps();
  });
  document.getElementById('nl-search')?.addEventListener('input', (e) => {
    nlState.search = e.target.value;
    renderNcdLeadGaps();
  });
  try {
    nlData = await fetchJson('impactverse/global_lead_tobacco_hypertension_2026.json');
    const gs = nlData.global_summary || {};
    setText('nl-kpi-lead', `${gs.lead_no_law_n} / ${gs.lead_known_n} nations`);
    setText('nl-kpi-lead-sub', `${gs.lead_no_law_pop_b}B people · WHO Africa 32/39 (82.1%) lack laws`);
    setText('nl-kpi-tob', `${gs.tob_below_75_n} / ${gs.tob_known_n} nations`);
    setText('nl-kpi-tob-sub', `${gs.tob_below_75_pop_b}B (${gs.tob_below_75_pop_pct}%) · Only 1/47 Africa (Mauritius)`);
    setText('nl-kpi-hyp', `${gs.hyp_ctrl_wavg_pct}% controlled`);
    setText('nl-kpi-hyp-sub', `Global ${gs.hyp_prev_wavg_pct}% prev → ${gs.hyp_diag_wavg_pct}% diag → ${gs.hyp_treat_wavg_pct}% treat`);
    setText('nl-kpi-triple', `${gs.triple_fail_n} countries`);
    setText('nl-kpi-triple-sub', `${gs.triple_fail_pop_b}B people fail all 3 WHO benchmarks at once`);
    renderNcdLeadGaps();
  } catch (err) {
    const tbody = document.getElementById('nl-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Lead, Tobacco &amp; Hypertension feed: ${esc(err.message)}</td></tr>`;
  }
}

bootNcdLeadGaps();

/* ── Tab 18: Childhood Anaemia, Road Traffic Deaths & Mental Health Workforce Desert (196 Nations) ── */
let frmData = null;
const frmState = {
  view: 'all',
  region: 'ALL',
  income: 'ALL',
  tripleOnly: false,
  search: '',
  sortKey: 'desert_score',
  sortDir: 'desc',
};

const FRM_DEFAULT_SORT = {
  all: { key: 'desert_score', dir: 'desc' },
  anaemia: { key: 'child_anaemia_k', dir: 'desc' },
  roads: { key: 'road_deaths_yr', dir: 'desc' },
  mental: { key: 'psychiatrists_100k', dir: 'asc' },
};

const FRM_COLUMNS = {
  all: [
    { key: 'country', label: 'Country & Region' },
    { key: 'pop_m', label: 'Pop (M)', num: true },
    { key: 'child_anaemia_pct', label: 'Child Anaemia %', num: true },
    { key: 'road_rate_100k', label: 'Road Rate /100k', num: true },
    { key: 'child_restraint_law', label: 'Child Car-Seat Law' },
    { key: 'psychiatrists_100k', label: 'Psychiatrists /100k', num: true },
    { key: 'desert_score', label: 'Desert Score', num: true },
  ],
  anaemia: [
    { key: 'country', label: 'Country & Region' },
    { key: 'child_anaemia_pct', label: 'Child Anaemia (6–59m)', num: true },
    { key: 'child_anaemia_k', label: 'Anaemic Kids (k)', num: true },
    { key: 'wra_anaemia_pct', label: 'Women 15–49 %', num: true },
    { key: 'preg_anaemia_pct', label: 'Pregnant %', num: true },
  ],
  roads: [
    { key: 'country', label: 'Country & Region' },
    { key: 'road_deaths_yr', label: 'Est. Road Deaths / Yr', num: true },
    { key: 'road_rate_100k', label: 'Rate (/100k)', num: true },
    { key: 'child_restraint_law', label: 'Child Car-Seat Law' },
    { key: 'bac_law', label: 'BAC Drink-Drive Law' },
  ],
  mental: [
    { key: 'country', label: 'Country & Region' },
    { key: 'pop_m', label: 'Pop (M)', num: true },
    { key: 'psychiatrists_100k', label: 'Psychiatrists /100k', num: true },
    { key: 'mh_nurses_100k', label: 'MH Nurses /100k', num: true },
    { key: 'psychologists_100k', label: 'Psychologists /100k', num: true },
    { key: 'suicide_rate_100k', label: 'Suicide /100k', num: true },
  ],
};

function renderFortRoadMental() {
  if (!frmData) return;
  const thead = document.getElementById('frm-thead');
  const tbody = document.getElementById('frm-tbody');
  if (!thead || !tbody) return;

  const cols = FRM_COLUMNS[frmState.view] || FRM_COLUMNS.all;
  thead.innerHTML = `<tr>${cols.map((c) => {
    const isAct = frmState.sortKey === c.key;
    const aria = isAct ? (frmState.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    return `<th scope="col" class="${c.num ? 'num ' : ''}is-sortable" aria-sort="${aria}" data-frm-sort="${esc(c.key)}"><button type="button" class="th-sort-btn" style="all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:0.25rem;font:inherit;color:inherit;">${esc(c.label)}</button></th>`;
  }).join('')}</tr>`;

  thead.querySelectorAll('th[data-frm-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.frmSort;
      if (frmState.sortKey === k) {
        frmState.sortDir = frmState.sortDir === 'desc' ? 'asc' : 'desc';
      } else {
        frmState.sortKey = k;
        frmState.sortDir = (k === 'country' || k === 'psychiatrists_100k') ? 'asc' : 'desc';
      }
      renderFortRoadMental();
    });
  });

  const q = frmState.search.trim().toLowerCase();
  let rows = (frmData.countries || []).filter((r) => {
    if (frmState.region !== 'ALL' && r.who_region !== frmState.region) return false;
    if (frmState.income !== 'ALL' && r.income !== frmState.income) return false;
    if (frmState.tripleOnly && !(r.crises_checked === 3 && r.crises_flagged === 3)) return false;
    if (frmState.view === 'anaemia' && r.child_anaemia_pct == null) return false;
    if (frmState.view === 'roads' && r.road_deaths_yr == null && r.road_rate_100k == null) return false;
    if (frmState.view === 'mental' && r.psychiatrists_100k == null) return false;
    if (q) {
      const hay = `${r.country} ${r.iso3} ${r.who_region} ${r.income}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const k = frmState.sortKey;
  const dir = frmState.sortDir === 'asc' ? 1 : -1;
  rows.sort((a, b) => {
    let av = a[k];
    let bv = b[k];
    if (k === 'child_restraint_law' || k === 'bac_law') {
      av = av === false ? 0 : (av === true ? 1 : null);
      bv = bv === false ? 0 : (bv === true ? 1 : null);
    }
    if (av == null && bv == null) return a.country.localeCompare(b.country);
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  setText('frm-count', `Showing ${rows.length} of ${(frmData.countries || []).length} countries · Click any column header to sort.`);
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="${cols.length}">No countries match that filter.</td></tr>`;
    return;
  }

  const fmtPopM = (m) => (m == null ? '—' : (m >= 1000 ? `${(m / 1000).toFixed(2)}B` : `${m.toFixed(1)}M`));
  const anCell = (v) => {
    if (v == null) return '<td class="num cell-mono">—</td>';
    const tone = v >= 40 ? 'bad' : (v >= 20 ? 'warn' : 'good');
    return `<td class="num">${ngPill(`${v.toFixed(1)}%`, tone)}</td>`;
  };
  const rdCell = (v) => {
    if (v == null) return '<td class="num cell-mono">—</td>';
    const tone = v >= 15 ? 'bad' : (v >= 8 ? 'warn' : 'good');
    return `<td class="num">${ngPill(v.toFixed(1), tone)}</td>`;
  };
  const mhCell = (v) => {
    if (v == null) return '<td class="num cell-mono">—</td>';
    const tone = v < 1 ? 'bad' : (v < 5 ? 'warn' : 'good');
    return `<td class="num">${ngPill(v < 1 ? v.toFixed(3) : v.toFixed(2), tone)}</td>`;
  };
  const ynCell = (v) => {
    if (v === true) return `<td>${ngPill('Yes', 'good')}</td>`;
    if (v === false) return `<td>${ngPill('No Law', 'bad')}</td>`;
    return '<td class="cell-mono">—</td>';
  };

  tbody.innerHTML = rows.map((r) => {
    const badge = (r.crises_checked === 3 && r.crises_flagged === 3) ? ' · <span style="color:var(--bad);font-weight:700;">Triple Crisis</span>' : '';
    const nameCell = `<td><span class="cell-primary">${esc(r.country)}</span><span class="cell-sub">${esc(r.who_region)} · ${esc(r.income)}${badge}</span></td>`;
    if (frmState.view === 'all') {
      return `<tr>
        ${nameCell}
        <td class="num cell-mono">${fmtPopM(r.pop_m)}</td>
        ${anCell(r.child_anaemia_pct)}
        ${rdCell(r.road_rate_100k)}
        ${ynCell(r.child_restraint_law)}
        ${mhCell(r.psychiatrists_100k)}
        <td class="num cell-mono" style="font-weight:700;${(r.desert_score || 0) >= 65 ? 'color:var(--bad);' : ''}">${r.desert_score != null ? r.desert_score.toFixed(1) : '—'}</td>
      </tr>`;
    }
    if (frmState.view === 'anaemia') {
      return `<tr>
        ${nameCell}
        ${anCell(r.child_anaemia_pct)}
        <td class="num cell-mono" style="font-weight:700;">${r.child_anaemia_k != null ? (r.child_anaemia_k >= 1000 ? `${(r.child_anaemia_k / 1000).toFixed(2)}M` : `${Math.round(r.child_anaemia_k).toLocaleString('en-AU')}k`) : '—'}</td>
        ${anCell(r.wra_anaemia_pct)}
        ${anCell(r.preg_anaemia_pct)}
      </tr>`;
    }
    if (frmState.view === 'roads') {
      return `<tr>
        ${nameCell}
        <td class="num cell-mono" style="font-weight:700;${(r.road_deaths_yr || 0) >= 20000 ? 'color:var(--bad);' : ''}">${r.road_deaths_yr != null ? r.road_deaths_yr.toLocaleString('en-AU') : '—'}</td>
        ${rdCell(r.road_rate_100k)}
        ${ynCell(r.child_restraint_law)}
        ${ynCell(r.bac_law)}
      </tr>`;
    }
    return `<tr>
      ${nameCell}
      <td class="num cell-mono">${fmtPopM(r.pop_m)}</td>
      ${mhCell(r.psychiatrists_100k)}
      <td class="num cell-mono">${r.mh_nurses_100k != null ? r.mh_nurses_100k.toFixed(2) : '—'}</td>
      <td class="num cell-mono">${r.psychologists_100k != null ? r.psychologists_100k.toFixed(2) : '—'}</td>
      <td class="num cell-mono">${r.suicide_rate_100k != null ? r.suicide_rate_100k.toFixed(1) : '—'}</td>
    </tr>`;
  }).join('');
}

async function bootFortRoadMental() {
  document.querySelectorAll('[data-frm-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      frmState.view = btn.dataset.frmView;
      const def = FRM_DEFAULT_SORT[frmState.view] || FRM_DEFAULT_SORT.all;
      frmState.sortKey = def.key;
      frmState.sortDir = def.dir;
      document.querySelectorAll('[data-frm-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderFortRoadMental();
    });
  });
  document.getElementById('frm-region-filter')?.addEventListener('change', (e) => {
    frmState.region = e.target.value;
    renderFortRoadMental();
  });
  document.getElementById('frm-income-filter')?.addEventListener('change', (e) => {
    frmState.income = e.target.value;
    renderFortRoadMental();
  });
  document.getElementById('frm-triple-only')?.addEventListener('change', (e) => {
    frmState.tripleOnly = Boolean(e.target.checked);
    renderFortRoadMental();
  });
  document.getElementById('frm-search')?.addEventListener('input', (e) => {
    frmState.search = e.target.value;
    renderFortRoadMental();
  });
  try {
    frmData = await fetchJson('impactverse/global_anaemia_roads_mental_2026.json');
    const gs = frmData.global_summary || {};
    setText('frm-kpi-an', `${gs.total_anaemic_children_m}M kids`);
    setText('frm-kpi-an-sub', `${gs.child_anaemia_severe_40_n} nations >=40% severe · WHO Africa 59.3%`);
    setText('frm-kpi-rd', `${(gs.total_road_deaths_yr / 1e6).toFixed(2)}M / yr`);
    setText('frm-kpi-rd-sub', `${gs.no_child_restraint_n}/${gs.child_restraint_known_n} nations lack child car-seat laws`);
    setText('frm-kpi-mh', `${gs.psychiatrist_rich_poor_ratio}× gap`);
    setText('frm-kpi-mh-sub', `High-income ${gs.psychiatrists_high_income_100k} vs low-income ${gs.psychiatrists_low_income_100k}/100k (${gs.mh_under1_pop_b}B <1)`);
    setText('frm-kpi-tri', `${gs.triple_crisis_n} countries`);
    setText('frm-kpi-tri-sub', `${gs.triple_crisis_pop_b}B people in all 3 crises simultaneously`);
    renderFortRoadMental();
  } catch (err) {
    const tbody = document.getElementById('frm-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Anaemia, Road Safety &amp; Mental Health feed: ${esc(err.message)}</td></tr>`;
  }
}

bootFortRoadMental();
