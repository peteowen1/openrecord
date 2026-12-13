/* Open Record — Interactive Australian Personal Tax & QLAR Impact Calculator
 * Embeds seamlessly on both /impact/#my-impact and Dispatch 25 (/dispatches/australian-do-good-playbook-qlar-2026/).
 * Uses exact FY 2025-26 ATO Stage 3 resident tax brackets + 2% Medicare Levy, Federal Budget 2025-26
 * functional spending shares, DFAT IATI FY24-25 direct basic health share (0.041% of federal budget),
 * and Open Record / GiveWell marginal QLAR benchmarks (~A$135/QLAR global health vs ~A$55,000/QLAR AU health).
 */
import { esc, fmtInt, fmtDec, fmtAud, fmtPct } from './core.js';

// Exact FY 2025-26 Australian resident individual income tax (Stage 3)
export function calcAuIncomeTax(income) {
  const inc = Math.max(0, Number(income) || 0);
  let tax = 0;
  let marginal = 0;
  if (inc <= 18200) {
    tax = 0;
    marginal = 0;
  } else if (inc <= 45000) {
    tax = (inc - 18200) * 0.16;
    marginal = 0.16;
  } else if (inc <= 135000) {
    tax = 4288 + (inc - 45000) * 0.30;
    marginal = 0.30;
  } else if (inc <= 190000) {
    tax = 31288 + (inc - 135000) * 0.37;
    marginal = 0.37;
  } else {
    tax = 51638 + (inc - 190000) * 0.45;
    marginal = 0.45;
  }
  // 2% Medicare Levy (phased in above $26,000 low-income threshold)
  let medicare = 0;
  if (inc > 32500) medicare = inc * 0.02;
  else if (inc > 26000) medicare = (inc - 26000) * 0.10;

  const totalTax = tax + medicare;
  const effMarg = inc > 32500 ? marginal + 0.02 : marginal;
  return {
    income: inc,
    incomeTax: tax,
    medicare,
    totalTax,
    effectivePct: inc > 0 ? (100 * totalTax) / inc : 0,
    marginalRate: effMarg,
  };
}

// Commonwealth Budget 2025-26 functional outlay shares (total outlays ~A$734B)
const BUDGET_SHARES = [
  { key: 'welfare', label: 'Social Security & Welfare (excl. NDIS)', share: 0.293, col: '#586B85' },
  { key: 'health', label: 'Health & Medicare', share: 0.156, col: '#2D608C' },
  { key: 'defence', label: 'Defence', share: 0.078, col: '#7A4939' },
  { key: 'education', label: 'Education', share: 0.071, col: '#C47D2C' },
  { key: 'ndis', label: 'NDIS (Disability Support)', share: 0.067, col: '#6B3654' },
  { key: 'debt', label: 'Public Debt Interest', share: 0.034, col: '#8C6D46' },
  { key: 'other', label: 'Infrastructure, States, Justice & Other', share: 0.2941, col: '#A8A095' },
  { key: 'aid', label: 'All Foreign Aid / DFAT (0.69% of Budget)', share: 0.0069, col: '#1F6B4E' },
];
// DFAT direct basic health, malaria, vaccines & nutrition = A$296.5M / A$734B = 0.0404%
const DFAT_BASIC_HEALTH_SHARE = 0.000404;

const AUD_PER_QLAR_GLOBAL = 135;
const AUD_PER_QLAR_DOMESTIC = 55000;
const AUD_PER_AMF_NET = 8.0;
const AUD_PER_SMC_COURSE = 11.0;
const AUD_PER_CHILD_LIFE = 7000.0;

function renderCalcMarkup(root) {
  root.innerHTML = `
    <div class="figure-block" style="padding:1.2rem 1.3rem;margin:1.25rem 0;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0.5rem;border-bottom:1px solid var(--rule);padding-bottom:0.75rem;margin-bottom:1rem;">
        <div>
          <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;">Interactive Australian Tax &amp; Giving Tool · FY 2025–26 Stage 3 Brackets</div>
          <h3 style="font-family:var(--font-serif);font-size:1.4rem;margin:0.15rem 0 0;">Where Your ATO Tax Goes — &amp; Your Personal QLAR Impact Multiplier</h3>
        </div>
        <button type="button" class="ctl-btn" data-calc-copy>Copy My Summary</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:1rem;margin-bottom:1rem;">
        <div>
          <label style="display:block;font-family:var(--font-meta);font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.3rem;">Annual Taxable Income (A$)</label>
          <input type="number" class="ctl-input" data-calc-income value="100000" min="0" max="5000000" step="5000" style="width:100%;font-family:var(--font-meta);font-size:1rem;">
          <div style="display:flex;flex-wrap:wrap;gap:0.3rem;margin-top:0.4rem;">
            ${[65000, 100000, 140000, 200000, 300000].map((v) => `<button type="button" class="ctl-btn" style="padding:0.18rem 0.45rem;font-size:0.72rem;" data-inc-preset="${v}">A$${v / 1000}k</button>`).join('')}
          </div>
        </div>
        <div>
          <label style="display:block;font-family:var(--font-meta);font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.3rem;">Annual Charity Giving (A$)</label>
          <input type="number" class="ctl-input" data-calc-give value="1000" min="0" max="1000000" step="100" style="width:100%;font-family:var(--font-meta);font-size:1rem;">
          <div style="display:flex;flex-wrap:wrap;gap:0.3rem;margin-top:0.4rem;">
            ${[0.5, 1, 2, 5, 10].map((p) => `<button type="button" class="ctl-btn" style="padding:0.18rem 0.45rem;font-size:0.72rem;" data-give-pct="${p}">${p}%</button>`).join('')}
          </div>
        </div>
        <div>
          <label style="display:block;font-family:var(--font-meta);font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.3rem;">Share to Top Global Health (<span data-calc-gshare-lbl>100%</span>)</label>
          <input type="range" class="ql-range" data-calc-gshare min="0" max="100" step="5" value="100" style="width:100%;margin-top:0.55rem;">
          <div style="font-size:0.76rem;color:var(--ink-muted);margin-top:0.35rem;">0% = AU domestic health margin · 100% = AMF / GiveWell-tier global health (~A$135/QLAR)</div>
        </div>
      </div>

      <section class="stat-ledger" style="margin-bottom:1rem;">
        <div class="stat-cell">
          <div class="stat-k">Your ATO Tax + Medicare</div>
          <div class="stat-v" data-out-tax>—</div>
          <div class="stat-sub" data-out-tax-sub>FY 2025–26 Stage 3 resident</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Your Tax → DFAT Basic Health</div>
          <div class="stat-v is-bad" data-out-dfat-hlth>—</div>
          <div class="stat-sub" data-out-dfat-sub>Out of all foreign aid</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Net Out-of-Pocket Gift</div>
          <div class="stat-v is-accent" data-out-net>—</div>
          <div class="stat-sub" data-out-net-sub>After ATO DGR tax deduction</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Estimated QLARs Created</div>
          <div class="stat-v is-good" data-out-qlars>—</div>
          <div class="stat-sub" data-out-qlars-sub>Healthy life-years gained / yr</div>
        </div>
      </section>

      <div style="margin-bottom:1rem;">
        <div style="font-family:var(--font-meta);font-size:0.73rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--ink-muted);margin-bottom:0.4rem;">Where Your Federal Income Tax Goes (FY 2025–26 Budget Shares)</div>
        <div data-out-bar style="display:flex;width:100%;height:18px;overflow:hidden;border:1px solid var(--rule);margin-bottom:0.55rem;"></div>
        <div data-out-breakdown style="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:0.35rem 0.9rem;font-size:0.82rem;"></div>
      </div>

      <div class="note-strip" data-out-tangible style="margin-bottom:0;"></div>
    </div>
  `;
}

function updateCalc(root) {
  const incEl = root.querySelector('[data-calc-income]');
  const giveEl = root.querySelector('[data-calc-give]');
  const gShareEl = root.querySelector('[data-calc-gshare]');
  const inc = Math.max(0, Number(incEl?.value) || 0);
  const give = Math.max(0, Number(giveEl?.value) || 0);
  const gShare = Math.min(100, Math.max(0, Number(gShareEl?.value) || 0)) / 100;

  const t = calcAuIncomeTax(inc);
  // Exact ATO DGR tax saving = tax(inc) - tax(max(0, inc - give))
  const tAfter = calcAuIncomeTax(Math.max(0, inc - give));
  const taxSaving = Math.max(0, t.totalTax - tAfter.totalTax);
  const netCost = Math.max(0, give - taxSaving);

  const aidTax = t.totalTax * 0.0069;
  const dfatBasicHealth = t.totalTax * DFAT_BASIC_HEALTH_SHARE;

  const giveGlobal = give * gShare;
  const giveDom = give * (1 - gShare);
  const qlarsGlobal = giveGlobal / AUD_PER_QLAR_GLOBAL;
  const qlarsDom = giveDom / AUD_PER_QLAR_DOMESTIC;
  const totalQlars = qlarsGlobal + qlarsDom;

  const nets = Math.round(giveGlobal / AUD_PER_AMF_NET);
  const smc = Math.round(giveGlobal / AUD_PER_SMC_COURSE);
  const lifeShare = giveGlobal / AUD_PER_CHILD_LIFE;
  // 1% of Australia's ~11.8M income-taxpayers matching this gift
  const national1PctQlars = Math.round(118000 * totalQlars);

  const set = (sel, txt) => {
    const el = root.querySelector(sel);
    if (el) el.textContent = txt;
  };
  set('[data-calc-gshare-lbl]', `${Math.round(gShare * 100)}%`);
  set('[data-out-tax]', fmtAud(t.totalTax));
  set('[data-out-tax-sub]', `${fmtPct(t.effectivePct, 1)} eff. · ${Math.round(t.marginalRate * 100)}% marginal incl. Medicare`);
  set('[data-out-dfat-hlth]', `A$${fmtDec(dfatBasicHealth, 2)}/yr`);
  set('[data-out-dfat-sub]', `Total DFAT aid: A$${fmtDec(aidTax, 0)}/yr (0.69% of tax)`);
  set('[data-out-net]', fmtAud(netCost));
  set('[data-out-net-sub]', `ATO DGR tax refund saves ~${fmtAud(taxSaving)} on ${fmtAud(give)}`);
  set('[data-out-qlars]', totalQlars >= 10 ? fmtDec(totalQlars, 1) : fmtDec(totalQlars, 2));
  set('[data-out-qlars-sub]', `${fmtDec(qlarsGlobal, 2)} global + ${fmtDec(qlarsDom, 3)} AU domestic`);

  const barEl = root.querySelector('[data-out-bar]');
  if (barEl) {
    barEl.innerHTML = BUDGET_SHARES.map(
      (b) => `<div style="width:${(b.share * 100).toFixed(2)}%;background:${b.col};height:100%;" title="${esc(b.label)}: ${fmtAud(t.totalTax * b.share)} (${(b.share * 100).toFixed(2)}%)"></div>`
    ).join('');
  }
  const brkEl = root.querySelector('[data-out-breakdown]');
  if (brkEl) {
    brkEl.innerHTML = BUDGET_SHARES.map((b) => {
      const val = t.totalTax * b.share;
      return `<div style="display:flex;align-items:center;justify-content:space-between;gap:0.4rem;border-bottom:1px dotted var(--rule);padding:0.18rem 0;">
        <span style="display:inline-flex;align-items:center;gap:0.35rem;"><span style="width:9px;height:9px;display:inline-block;background:${b.col};flex-shrink:0;"></span>${esc(b.label)}</span>
        <strong class="cell-mono">${val >= 100 ? fmtAud(val) : `A$${fmtDec(val, 0)}`}</strong>
      </div>`;
    }).join('');
  }

  const tangEl = root.querySelector('[data-out-tangible]');
  if (tangEl) {
    const ratioTxt = giveGlobal > 0 && dfatBasicHealth > 0
      ? `Your personal global-health gift (<strong>${fmtAud(giveGlobal)}</strong>) funds <strong>${fmtDec(giveGlobal / Math.max(0.01, dfatBasicHealth), 0)}× more</strong> direct basic health than your entire annual ATO tax bill sends via DFAT (A$${fmtDec(dfatBasicHealth, 2)}/yr).`
      : `Increase the global-health slider or donation amount to see your personal QLAR multiplier vs ATO tax.`;
    tangEl.innerHTML = `
      <div style="margin-bottom:0.35rem;"><strong>Tangible Impact Equivalents (${fmtAud(giveGlobal)} to AMF / GiveWell-tier health):</strong> ≈ <strong>${fmtInt(nets)}</strong> insecticide-treated malaria nets (at ~A$8) <em>or</em> <strong>${fmtInt(smc)}</strong> seasonal malaria child-courses (~A$11) <em>or</em> <strong>${fmtDec(lifeShare, 2)}</strong> expected child lives saved (~A$7,000/life) — generating <strong>${fmtDec(totalQlars, 1)} QLARs</strong> at a net after-tax cost of <strong>${fmtAud(netCost)}</strong>.</div>
      <div style="margin-bottom:0.3rem;">${ratioTxt}</div>
      <div style="font-size:0.82rem;color:var(--ink-muted);"><strong>Collective Scale:</strong> If just 1% of Australian taxpayers (~118,000 people) matched this gift, Australia would generate <strong>+${fmtInt(national1PctQlars)} QLARs/yr</strong>. <em>Caveat:</em> GiveWell / AMF benchmarks (~A$135/QLAR, ~A$7,000/life) carry real uncertainty (~0.5×–2×) across countries and years; tax savings require an ATO-endorsed DGR charity.</div>
    `;
  }

  root._summaryText = `My Open Record FY25-26 Tax & Impact Check (A$${fmtInt(inc)} income):\n• ATO Tax + Medicare: ${fmtAud(t.totalTax)} (only A$${fmtDec(dfatBasicHealth, 2)}/yr goes to DFAT direct basic health/malaria/vaccines)\n• Giving ${fmtAud(give)} (${Math.round(gShare * 100)}% global health) costs ${fmtAud(netCost)} after-tax via DGR and creates ~${fmtDec(totalQlars, 1)} QLARs (~${fmtInt(nets)} malaria nets).\nCalculate yours: https://openrecord.au/impact/#my-impact`;
}

export function mountPersonalImpactCalculators() {
  document.querySelectorAll('[data-personal-impact-calc]').forEach((root) => {
    if (root.dataset.mounted === '1') return;
    root.dataset.mounted = '1';
    renderCalcMarkup(root);
    const incEl = root.querySelector('[data-calc-income]');
    const giveEl = root.querySelector('[data-calc-give]');
    const gShareEl = root.querySelector('[data-calc-gshare]');

    incEl?.addEventListener('input', () => updateCalc(root));
    giveEl?.addEventListener('input', () => updateCalc(root));
    gShareEl?.addEventListener('input', () => updateCalc(root));

    root.querySelectorAll('[data-inc-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (incEl) incEl.value = btn.dataset.incPreset;
        updateCalc(root);
      });
    });
    root.querySelectorAll('[data-give-pct]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inc = Math.max(0, Number(incEl?.value) || 0);
        const pct = Number(btn.dataset.givePct) || 1;
        if (giveEl) giveEl.value = Math.round((inc * pct) / 100);
        updateCalc(root);
      });
    });
    root.querySelector('[data-calc-copy]')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(root._summaryText || '');
        const prev = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = prev; }, 1600);
      } catch (_) {}
    });

    updateCalc(root);
  });
}

// Auto-mount when loaded directly on dispatch pages
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountPersonalImpactCalculators);
} else {
  mountPersonalImpactCalculators();
}
