/* Public Figures — Follow the Dollar: Unified 7-Register Australian Corporate Power Dossier (/companies/) */
import {
  esc,
  fetchJson,
  fmtAud,
  fmtInt,
  initChrome,
  setText,
  sortBy,
} from './core.js';

initChrome();

let corpData = null;
const state = {
  compA: 'santos-limited',
  compB: 'origin-energy-limited',
  filter: 'ALL',
  search: '',
  sortKey: 'registers_n',
  sortDir: 'desc',
};

const COLS = [
  { key: 'name', label: 'Corporation & ABN (ATO FY25)', dir: 'asc', tip: 'Official corporate entity from ATO Corporate Tax Transparency FY 2024–25.' },
  { key: 'registers_n', label: 'Registers', num: true, dir: 'desc', tip: 'Number of official public registers where this company appears (out of 7: ATO, NGER, GrantConnect, AusTender, AEC, Lobbyists, Cabinet Diaries).' },
  { key: 'income_b', label: 'ATO Income', num: true, dir: 'desc', tip: 'FY 2024–25 total income reported to the ATO (A$B).' },
  { key: 'tax_m', label: 'Tax Paid', num: true, dir: 'desc', tip: 'FY 2024–25 corporate income tax payable to the ATO (A$M). Red = A$0 corporate income tax.' },
  { key: 'scope1_mt', label: 'CO₂ (Mt)', num: true, dir: 'desc', tip: 'FY 2024–25 NGER Scope 1 greenhouse gas emissions (million tonnes CO₂-e, exact ABN).' },
  { key: 'grants_m', label: 'Grants + AT', num: true, dir: 'desc', tip: 'Combined 2025–26 GrantConnect federal grants (exact ABN) + AusTender amended contracts (A$M).' },
  { key: 'aec_aud', label: 'AEC Donors', num: true, dir: 'desc', tip: 'Verified 6-year federal AEC political party donations (A$).' },
  { key: 'total_mtgs', label: 'Lobby / Mtgs', num: true, dir: 'desc', tip: 'Hired NSW/VIC lobbying firms & 2025–26 NSW/QLD Cabinet Minister meetings.' },
];

function fmtMoneyB(b) {
  if (!b || b <= 0) return '—';
  return b >= 1 ? `A$${b.toFixed(2)}B` : `A$${(b * 1000).toFixed(0)}M`;
}

function fmtMoneyM(m) {
  if (!m || m <= 0) return 'A$0';
  return m >= 1000 ? `A$${(m / 1000).toFixed(2)}B` : `A$${m.toFixed(1)}M`;
}

function renderDossierCard(c, hostId, labelPrefix) {
  const host = document.getElementById(hostId);
  if (!host || !c) return;
  const topCol = c.zero_tax ? '#96281B' : '#132A4A';
  const pubMoney = (c.grants_m || 0) + (c.austender_m || 0);
  const rows = [
    {
      k: '1. ATO Corporate Tax (FY 2024–25)',
      v: c.zero_tax ? `A$0 tax on ${fmtMoneyB(c.income_b)}` : `${fmtMoneyM(c.tax_m)} (${c.eff_tax_pct.toFixed(1)}% of income)`,
      sub: `Total Income ${fmtMoneyB(c.income_b)} · Taxable ${fmtMoneyM(c.taxable_m)}${c.prrt_m > 0 ? ` · PRRT A$${c.prrt_m.toFixed(1)}M` : ''}`,
      bad: c.zero_tax,
    },
    {
      k: '2. NGER Greenhouse Emissions (FY 2024–25)',
      v: c.scope1_mt > 0 ? `${c.scope1_mt.toFixed(2)} Mt Scope 1 CO₂-e` : 'Below NGER threshold / none',
      sub: c.total_co2_mt > 0 ? `Total Scope 1+2: ${c.total_co2_mt.toFixed(2)} Mt CO₂-e (exact ABN match)` : 'Not in top 390 NGER corporate emitters',
      bad: c.scope1_mt >= 1.0,
    },
    {
      k: '3. Federal Grants (GrantConnect 2025–26)',
      v: c.grants_m > 0 ? `A$${c.grants_m.toFixed(2)}M (${fmtInt(c.grants_n)} grants)` : 'A$0 direct grants',
      sub: c.grants_disc_m > 0 ? `Includes A$${c.grants_disc_m.toFixed(2)}M non-competitive / ad-hoc (exact ABN)` : 'Matched by exact 11-digit Recipient ABN',
      bad: c.zero_tax && c.grants_m > 0,
    },
    {
      k: '4. Federal Contracts (AusTender Blowouts)',
      v: c.austender_m > 0 ? `A$${c.austender_m.toFixed(1)}M amended` : 'None in blowouts index',
      sub: c.austender_overrun_m > 0 ? `Cost increases: +A$${c.austender_overrun_m.toFixed(1)}M` : 'Strict canonical corporate supplier match',
      bad: c.zero_tax && c.austender_m > 0,
    },
    {
      k: '5. Political Donations (AEC 6-Year Returns)',
      v: c.aec_aud > 0 ? fmtAud(c.aec_aud) : 'A$0 matched',
      sub: c.aec_aud > 0 ? `Labor ${fmtAud(c.aec_labor_aud)} · Coalition ${fmtAud(c.aec_coalition_aud)}` : 'Strict canonical corporate donor match',
      bad: c.aec_aud >= 100000,
    },
    {
      k: '6. Registered Lobbyists (NSW + VIC)',
      v: c.lobby_firms_n > 0 ? `${c.lobby_firms_n} lobbying firm${c.lobby_firms_n > 1 ? 's' : ''}` : 'None on NSW/VIC register',
      sub: c.lobby_firms?.length ? c.lobby_firms.join(' · ') : 'Excludes undisclosed in-house NSW/federal lobbyists',
      bad: c.lobby_firms_n >= 3,
    },
    {
      k: '7. Cabinet Minister Access (NSW + QLD Diaries)',
      v: c.total_mtgs > 0 ? `${fmtInt(c.total_mtgs)} Cabinet meetings` : '0 matched diary meetings',
      sub: c.total_mtgs > 0 ? `NSW ${fmtInt(c.nsw_mtgs)} · QLD ${fmtInt(c.qld_mtgs)} (2025–26)` : 'Publicly disclosed 2025–26 NSW & QLD ministerial diaries',
      bad: c.total_mtgs >= 10,
    },
  ];

  host.innerHTML = `
    <div style="border:1px solid var(--rule);border-top:4px solid ${topCol};background:var(--paper-card,#FFFDF8);padding:1rem 1.15rem;border-radius:3px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.65rem;">
        <div>
          <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);">${esc(labelPrefix)} · ABN ${esc(c.abn)}</div>
          <h3 style="margin:0.1rem 0 0.15rem;font-size:1.22rem;font-family:var(--font-serif);">${esc(c.name)}</h3>
          <div style="font-size:0.84rem;color:${c.zero_tax ? 'var(--bad)' : 'var(--ink-muted)'};font-weight:${c.zero_tax ? '700' : '400'};">
            ${c.zero_tax ? 'A$0 ATO Corporate Income Tax (FY 2024–25)' : `Effective Tax Rate: ${c.eff_tax_pct.toFixed(1)}% of Total Income`}${pubMoney > 0 ? ` · Public Money: A$${pubMoney.toFixed(1)}M` : ''}
          </div>
        </div>
        <div style="text-align:right;font-family:var(--font-meta);">
          <div style="font-size:0.7rem;text-transform:uppercase;color:var(--ink-muted);">Registers</div>
          <div style="font-size:1.25rem;font-weight:700;color:${c.registers_n >= 5 ? 'var(--bad)' : 'var(--accent)'};">${c.registers_n} / 7</div>
        </div>
      </div>
      ${rows.map((r) => `
        <div style="padding:0.44rem 0;border-top:1px solid var(--rule);">
          <div style="display:flex;justify-content:space-between;gap:0.5rem;font-size:0.82rem;">
            <span style="font-weight:600;">${esc(r.k)}</span>
            <span class="cell-mono" style="font-weight:700;${r.bad ? 'color:var(--bad);' : ''}">${esc(r.v)}</span>
          </div>
          <div style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.1rem;">${esc(r.sub)}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function updateUrl() {
  try {
    const u = new URL(window.location.href);
    u.searchParams.set('company', state.compA);
    u.searchParams.set('compare', state.compB);
    window.history.replaceState({}, '', u.toString());
  } catch (_) {}
}

function renderAll() {
  if (!corpData) return;
  const list = corpData.companies || [];
  const bySlug = new Map(list.map((c) => [c.slug, c]));
  const a = bySlug.get(state.compA) || list[0];
  const b = bySlug.get(state.compB) || list[1];
  renderDossierCard(a, 'co-card-a', 'Primary Corporation');
  renderDossierCard(b, 'co-card-b', 'Comparison Corporation');

  const thead = document.getElementById('co-thead');
  const tbody = document.getElementById('co-tbody');
  if (!thead || !tbody) return;
  thead.innerHTML = `<tr>${COLS.map((c) => {
    const active = state.sortKey === c.key;
    const arrow = active ? (state.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-co-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-co-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.coSort;
      if (state.sortKey === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      else { state.sortKey = k; state.sortDir = th.dataset.defaultDir || 'desc'; }
      renderAll();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  const q = state.search.trim().toLowerCase();
  let rows = list.filter((c) => {
    if (state.filter === 'zero_tax' && !c.zero_tax) return false;
    if (state.filter === 'zero_tax_inf' && !(c.zero_tax && (c.aec_aud > 0 || c.lobby_firms_n > 0 || c.total_mtgs > 0 || c.grants_m > 0 || c.austender_m > 0))) return false;
    if (state.filter === 'multi4' && c.registers_n < 4) return false;
    if (state.filter === 'polluters' && c.scope1_mt <= 0) return false;
    if (state.filter === 'public_money' && (c.grants_m + c.austender_m) <= 0) return false;
    if (q && !`${c.name} ${c.abn} ${(c.lobby_firms || []).join(' ')}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (state.sortKey === 'grants_m') {
    rows = [...rows].sort((x, y) => {
      const dx = (x.grants_m || 0) + (x.austender_m || 0);
      const dy = (y.grants_m || 0) + (y.austender_m || 0);
      return state.sortDir === 'asc' ? dx - dy : dy - dx;
    });
  } else {
    rows = sortBy(rows, state.sortKey, state.sortDir);
  }
  setText('co-count', `Showing ${Math.min(rows.length, 250)} of ${fmtInt(rows.length)} matching corporations (click any row to inspect its 7-Register Dossier)`);

  tbody.innerHTML = rows.slice(0, 250).map((c) => {
    const pub = (c.grants_m || 0) + (c.austender_m || 0);
    const isSel = c.slug === a.slug || c.slug === b.slug;
    const bg = isSel ? 'background:rgba(245,197,66,0.14);' : '';
    return `<tr style="cursor:pointer;${bg}" data-pick-co="${esc(c.slug)}">
      <td><span class="cell-primary">${esc(c.name)}</span><span class="cell-sub cell-mono">ABN ${esc(c.abn)}${c.lobby_firms?.length ? ` · ${esc(c.lobby_firms.slice(0, 2).join(', '))}` : ''}</span></td>
      <td class="num cell-mono" style="${c.registers_n >= 5 ? 'color:var(--bad);font-weight:700' : 'font-weight:700'}">${c.registers_n}/7</td>
      <td class="num cell-mono">${fmtMoneyB(c.income_b)}</td>
      <td class="num cell-mono" style="${c.zero_tax ? 'color:var(--bad);font-weight:700' : ''}"><strong>${c.zero_tax ? 'A$0' : fmtMoneyM(c.tax_m)}</strong></td>
      <td class="num cell-mono" style="${c.scope1_mt >= 2 ? 'color:var(--bad);font-weight:700' : ''}">${c.scope1_mt > 0 ? c.scope1_mt.toFixed(2) + ' Mt' : '—'}</td>
      <td class="num cell-mono" style="${pub >= 10 ? 'color:var(--accent);font-weight:700' : ''}">${pub > 0 ? fmtMoneyM(pub) : '—'}</td>
      <td class="num cell-mono">${c.aec_aud > 0 ? fmtAud(c.aec_aud) : '—'}</td>
      <td class="num cell-mono">${c.lobby_firms_n > 0 ? `${c.lobby_firms_n}L` : '—'} / ${c.total_mtgs > 0 ? `${c.total_mtgs}m` : '—'}</td>
    </tr>`;
  }).join('');

  tbody.querySelectorAll('tr[data-pick-co]').forEach((tr) => {
    tr.addEventListener('click', () => {
      state.compA = tr.dataset.pickCo;
      const selA = document.getElementById('co-select-a');
      if (selA) selA.value = state.compA;
      updateUrl();
      renderAll();
      document.getElementById('co-card-a')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}

async function boot() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('company')) state.compA = params.get('company').toLowerCase();
  if (params.get('compare')) state.compB = params.get('compare').toLowerCase();

  document.querySelectorAll('[data-co-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.coFilter;
      document.querySelectorAll('[data-co-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderAll();
    });
  });
  document.getElementById('co-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderAll();
  });
  document.getElementById('co-select-a')?.addEventListener('change', (e) => {
    state.compA = e.target.value;
    updateUrl();
    renderAll();
  });
  document.getElementById('co-select-b')?.addEventListener('change', (e) => {
    state.compB = e.target.value;
    updateUrl();
    renderAll();
  });

  try {
    corpData = await fetchJson('ausspend/corporate_power_dossier_2026.json');
    const s = corpData.summary || {};
    setText('kpi-co-tot', fmtInt(s.total_ato_entities));
    setText('kpi-co-tot-sub', `A$${s.total_ato_income_t}T income · A$${s.total_ato_tax_b}B tax payable (FY25)`);
    setText('kpi-co-zt', `${fmtInt(s.zero_tax_n)} (${s.zero_tax_pct}%)`);
    setText('kpi-co-zt-sub', `A$${s.zero_tax_income_b}B income · 97 emitted ${s.zero_tax_scope1_mt} Mt CO₂`);
    setText('kpi-co-pub', `A$${((s.zero_tax_grants_m + s.zero_tax_austender_m) / 1000).toFixed(2)}B`);
    setText('kpi-co-pub-sub', `${s.zero_tax_public_money_n} zero-tax corps: A$${(s.zero_tax_grants_m / 1000).toFixed(2)}B grants + A$${(s.zero_tax_austender_m / 1000).toFixed(2)}B AT`);
    setText('kpi-co-inf', `${fmtInt(s.zero_tax_influence_n)} zero-tax`);
    setText('kpi-co-inf-sub', `A$${s.zero_tax_aec_m}M AEC donations · ${s.multi_reg_4plus_n} on ≥4 registers`);

    const list = corpData.companies || [];
    const sortedOpts = [...list].sort((x, y) => x.name.localeCompare(y.name));
    const opts = sortedOpts.map((c) => `<option value="${esc(c.slug)}">${esc(c.name)} (${c.registers_n}/7 · ${c.zero_tax ? 'A$0 tax' : fmtMoneyM(c.tax_m)})</option>`).join('');
    const selA = document.getElementById('co-select-a');
    const selB = document.getElementById('co-select-b');
    if (selA) { selA.innerHTML = opts; selA.value = list.some((c) => c.slug === state.compA) ? state.compA : list[0].slug; state.compA = selA.value; }
    if (selB) { selB.innerHTML = opts; selB.value = list.some((c) => c.slug === state.compB) ? state.compB : list[6]?.slug || list[1].slug; state.compB = selB.value; }

    renderAll();
  } catch (err) {
    const tbody = document.getElementById('co-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="8">Failed to load Corporate Power Dossier: ${esc(err.message)}</td></tr>`;
  }
}

boot();
