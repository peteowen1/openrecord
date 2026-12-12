/* Open Record — My Local Record: Unified 505-Council Community Well-Being Dossier */
import { esc, fetchJson, fmtInt, fmtDec, fmtAud, fmtPct, setText } from './core.js';

let dossier = null;
let selectedKey = null;

function councilKey(c) {
  return `${c.state}|${c.lga}`;
}

function decileBadge(dec) {
  if (!dec) return '—';
  const col = dec <= 2 ? '#96281B' : dec <= 4 ? '#B84B28' : dec <= 7 ? '#586B85' : '#1F6B4E';
  const lbl = dec <= 2 ? 'Most Disadvantaged' : dec <= 4 ? 'Lower SEIFA' : dec <= 7 ? 'Middle SEIFA' : 'Most Advantaged';
  return `<span style="display:inline-block;padding:0.14rem 0.5rem;font-family:var(--font-meta);font-size:0.74rem;font-weight:700;color:#fff;background:${col};">Decile ${dec}/10 · ${lbl}</span>`;
}

function renderDossier(c) {
  const host = document.getElementById('local-report');
  if (!host || !c) return;
  selectedKey = councilKey(c);

  // Sync URL query param (?q=...) without reloading
  try {
    const u = new URL(window.location.href);
    u.searchParams.set('lga', c.lga);
    u.searchParams.set('state', c.state);
    window.history.replaceState({}, '', u.toString());
  } catch (_) {}

  const bbTone = c.bb != null ? (c.bb < 72 ? 'is-bad' : c.bb >= 88 ? 'is-good' : 'is-accent') : '';
  const utilTone = c.ndis_u != null ? (c.ndis_u <= 68 ? 'is-bad' : c.ndis_u >= 77 ? 'is-good' : '') : '';
  const schTone = (c.sch_kids || 0) > 0 ? 'is-bad' : 'is-good';
  const pokTone = (c.pok_pc || 0) >= 600 ? 'is-bad' : (c.pok_pc || 0) > 0 ? 'is-accent' : '';
  const edTone = c.h_ed4h != null ? (c.h_ed4h < 55 ? 'is-bad' : c.h_ed4h >= 75 ? 'is-good' : 'is-accent') : '';
  const jsTone = (c.js_pct || 0) >= 6.0 ? 'is-bad' : '';

  // Build plain-English flags for this community
  const flags = [];
  if (c.bb != null && c.bb < 75 && c.ndis_u != null && c.ndis_u <= 71) {
    flags.push(`<strong>Double Access Desert:</strong> Faces both low GP bulk billing (${fmtPct(c.bb, 1)}) and thin-market NDIS plan utilisation (${fmtPct(c.ndis_u, 0)}).`);
  }
  if (c.h_name && c.h_ed4h != null && c.h_ed4h < 55) {
    flags.push(`<strong>Crowded Local Emergency Dept:</strong> Nearest public hospital <strong>${esc(c.h_name)} (${c.h_km} km)</strong> completes only <strong>${c.h_ed4h}%</strong> of ED visits within 4 hours${c.h_adm4h != null ? ` (${c.h_adm4h}% admitted ≤4h)` : ''}.`);
  }
  if ((c.js_pct || 0) >= 6.0 || (c.cra_pct || 0) >= 10.0) {
    flags.push(`<strong>Elevated Household Financial Stress (DSS Sep 2026):</strong> <strong>${fmtDec(c.cra_pct || 0, 1)}%</strong> receive Rent Assistance (${fmtInt(c.cra || 0)}) and <strong>${fmtDec(c.js_pct || 0, 1)}%</strong> receive JobSeeker (${fmtInt(c.js || 0)}).`);
  }
  if (c.ndis_5y != null && c.ndis_5y >= 70) {
    flags.push(`<strong>Rapid NDIS Demand Surge:</strong> Active NDIS participants jumped <strong>+${fmtDec(c.ndis_5y, 1)}%</strong> in five years (${fmtInt(c.ndis_n)} residents, ${fmtDec(c.ndis_pct, 2)}% of population).`);
  }
  if ((c.pok_pc || 0) >= 650) {
    flags.push(`<strong>Severe Pokies Drain:</strong> Local pub &amp; club pokies extract <strong>${fmtAud(c.pok_pc)}/resident/yr</strong> (${fmtAud(c.pok_aud)} total across ${fmtInt(c.pok_egms)} machines).`);
  }
  if ((c.sch_kids || 0) > 0) {
    flags.push(`<strong>Industrial School Exposure:</strong> <strong>${fmtInt(c.sch_kids)} schoolchildren</strong> across ${fmtInt(c.sch_exp)} local school(s) sit within 10 km of Top-300 emitters (led by ${esc(c.sch_fac || 'nearby industry')}).`);
  }
  if ((c.da_bk || 0) >= 1000) {
    flags.push(`<strong>NSW Planning Backlog:</strong> <strong>${fmtInt(c.da_bk)} dwellings</strong> sitting in pending DA queues (median determination ${fmtInt(c.da_days)} days).`);
  }
  if (!flags.length) {
    flags.push(`<strong>Balanced Local Profile:</strong> No extreme single-axis alert flagged across tracked federal/state well-being indicators in ${esc(c.lga)}.`);
  }

  // Find peer councils in the same state & nearby SEIFA decile
  const peers = (dossier?.councils || [])
    .filter((x) => x.state === c.state && councilKey(x) !== selectedKey && Math.abs((x.decile || 5) - (c.decile || 5)) <= 1)
    .sort((a, b) => Math.abs(a.pop - c.pop) - Math.abs(b.pop - c.pop))
    .slice(0, 6);

  host.innerHTML = `
    <div class="figure-block" style="padding:1.25rem 1.35rem;margin-bottom:1.25rem;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:0.75rem;border-bottom:1px solid var(--rule);padding-bottom:0.85rem;margin-bottom:1rem;">
        <div>
          <div style="font-family:var(--font-meta);font-size:0.74rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);margin-bottom:0.2rem;">Local Community Well-Being Report Card · ${esc(c.state)}${c.elec ? ` · Federal Seat: ${esc(c.elec)}` : ''}</div>
          <h2 style="font-family:var(--font-serif);font-size:1.75rem;margin:0;line-height:1.15;">${esc(c.lga)}</h2>
          <div style="font-size:0.9rem;color:var(--ink-muted);margin-top:0.25rem;">Usual Resident Population: <strong>${fmtInt(c.pop)}</strong> · ABS SEIFA IRSD Score: <strong>${fmtDec(c.irsd, 1)}</strong> (1,000 = AU avg)</div>
        </div>
        <div>${decileBadge(c.decile)}</div>
      </div>

      <section class="stat-ledger" style="margin-bottom:1.05rem;">
        <div class="stat-cell">
          <div class="stat-k">Medicare GP Bulk Billing</div>
          <div class="stat-v ${bbTone}">${c.bb != null ? fmtPct(c.bb, 1) : '—'}</div>
          <div class="stat-sub">${c.bb != null ? `Ages 16–64: ${c.bb16 != null ? fmtPct(c.bb16, 1) : '—'} · 12m: ${c.bb_d != null ? (c.bb_d >= 0 ? '+' : '') + fmtDec(c.bb_d, 1) + ' pp' : '—'}` : 'Not reported in AIHW LGA table'}</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Nearest Public Hospital</div>
          <div class="stat-v ${edTone}">${c.h_ed4h != null ? `${c.h_ed4h}% ED ≤4h` : '—'}</div>
          <div class="stat-sub">${c.h_name ? `${esc(c.h_name)} (${c.h_km} km)${c.h_es != null ? ` · Surg ${c.h_es}d` : ''}` : 'No reporting ED hospital within 250 km'}</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">NDIS Need &amp; Utilisation</div>
          <div class="stat-v ${utilTone}">${c.ndis_pct != null ? `${fmtDec(c.ndis_pct, 2)}%` : '—'}</div>
          <div class="stat-sub">${c.ndis_n != null ? `${fmtInt(c.ndis_n)} ppl (5y: ${c.ndis_5y != null ? '+' + fmtDec(c.ndis_5y, 0) + '%' : '—'}) · Util ${c.ndis_u != null ? fmtPct(c.ndis_u, 0) : '—'}` : 'Below NDIA LGA threshold'}</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Schools Near Polluters (10km)</div>
          <div class="stat-v ${schTone}">${c.sch_kids ? fmtInt(c.sch_kids) : '0'}</div>
          <div class="stat-sub">${c.sch_exp ? `${fmtInt(c.sch_exp)} schools · max ${fmtDec(c.sch_pm25 || 0, 1)}t PM2.5${(c.sch_lead || 0) >= 1000 ? ' · ' + fmtDec(c.sch_lead / 1000, 1) + 't Pb' : ''}` : 'No schools within 10 km of Top-300 NPI'}</div>
        </div>
      </section>

      <section class="stat-ledger" style="margin-bottom:1.05rem;">
        <div class="stat-cell">
          <div class="stat-k">Rent Assistance &amp; JobSeeker</div>
          <div class="stat-v ${jsTone}">${c.cra_pct != null ? `${fmtDec(c.cra_pct, 1)}% CRA` : '—'}</div>
          <div class="stat-sub">${c.cra != null ? `${fmtInt(c.cra)} CRA · JobSeeker ${fmtDec(c.js_pct || 0, 1)}% (${fmtInt(c.js || 0)})` : 'DSS Sep 2026 not mapped'}</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">DSP &amp; Age Pension (DSS)</div>
          <div class="stat-v">${c.dsp_pct != null ? `${fmtDec(c.dsp_pct, 1)}% DSP` : '—'}</div>
          <div class="stat-sub">${c.age_pct != null ? `Age Pension: ${fmtDec(c.age_pct, 1)}% of residents (Sep 2026)` : 'DSS Sep 2026 not mapped'}</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Federal MP (FY26 IPEA)</div>
          <div class="stat-v">${c.mp_aud ? fmtAud(c.mp_aud) : '—'}</div>
          <div class="stat-sub">${c.mp_n ? `${esc(c.mp_n)} (${esc(c.elec)}) · Print ${fmtAud(c.mp_pr || 0)}` : 'Electorate MP not matched'}</div>
        </div>
        ${c.pok_aud ? `
        <div class="stat-cell">
          <div class="stat-k">VIC Pokies Loss / Resident</div>
          <div class="stat-v ${pokTone}">${fmtAud(c.pok_pc)}/yr</div>
          <div class="stat-sub">${fmtAud(c.pok_aud)} total across ${fmtInt(c.pok_egms)} machines (FY25)</div>
        </div>` : c.da_days ? `
        <div class="stat-cell">
          <div class="stat-k">NSW Council DA Speed</div>
          <div class="stat-v">${fmtInt(c.da_days)} days</div>
          <div class="stat-sub">Median determination · ${fmtInt(c.da_bk || 0)} backlog dwellings</div>
        </div>` : `
        <div class="stat-cell">
          <div class="stat-k">SEIFA National Rank</div>
          <div class="stat-v">Decile ${c.decile || '—'}</div>
          <div class="stat-sub">IRSD ${fmtDec(c.irsd, 1)} · 1 = most disadvantaged, 10 = most advantaged</div>
        </div>`}
      </section>

      <div class="note-strip" style="margin-bottom:0.9rem;">
        ${flags.map((f) => `<div style="margin:0.2rem 0;">• ${f}</div>`).join('')}
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:0.65rem 1.25rem;font-family:var(--font-meta);font-size:0.78rem;">
        <a href="/health/">Hospitals &amp; Bulk Billing &rarr;</a>
        <a href="/health/#ndis">NDIS Thin Markets &rarr;</a>
        <a href="/cost/#welfare">DSS Welfare &amp; Rent Assistance &rarr;</a>
        <a href="/spend/#mp-expenses">Federal MP Expenses &rarr;</a>
        <a href="/crosslinks/#schools-national">All-Australia Schools × Pollution &rarr;</a>
        ${c.state === 'VIC' ? '<a href="/cost/#pokies">Victoria Pokies Register &rarr;</a>' : ''}
        ${c.state === 'NSW' ? '<a href="/housing/">NSW DA Backlogs &amp; Rents &rarr;</a>' : ''}
      </div>
    </div>

    ${peers.length ? `
    <div class="figure-block" style="padding:1rem 1.15rem;">
      <h3 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 0.35rem;">Compare Similar ${esc(c.state)} Councils (Matching SEIFA Band)</h3>
      <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.75rem;">Click any peer council below to inspect its full well-being report card.</p>
      <div class="table-wrap">
        <table class="almanac-table">
          <thead>
            <tr>
              <th>Council (LGA)</th>
              <th class="num">SEIFA Decile</th>
              <th class="num">GP Bulk Bill</th>
              <th class="num">NDIS % Pop</th>
              <th class="num">NDIS Util</th>
              <th class="num">10km School Kids</th>
            </tr>
          </thead>
          <tbody>
            ${peers.map((p) => `<tr class="is-clickable" data-pick-lga="${esc(councilKey(p))}">
              <td><span class="cell-primary">${esc(p.lga)}</span><span class="cell-sub">Pop ${fmtInt(p.pop)}</span></td>
              <td class="num cell-mono">${p.decile}/10</td>
              <td class="num cell-mono">${p.bb != null ? fmtPct(p.bb, 1) : '—'}</td>
              <td class="num cell-mono">${p.ndis_pct != null ? `${fmtDec(p.ndis_pct, 2)}%` : '—'}</td>
              <td class="num cell-mono">${p.ndis_u != null ? fmtPct(p.ndis_u, 0) : '—'}</td>
              <td class="num cell-mono">${p.sch_kids ? fmtInt(p.sch_kids) : '0'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}
  `;

  host.querySelectorAll('[data-pick-lga]').forEach((tr) => {
    tr.addEventListener('click', () => {
      const hit = (dossier?.councils || []).find((x) => councilKey(x) === tr.dataset.pickLga);
      if (hit) {
        const inp = document.getElementById('local-search');
        if (inp) inp.value = hit.lga;
        renderDossier(hit);
        window.scrollTo({ top: 180, behavior: 'smooth' });
      }
    });
  });
}

function renderMatches(query) {
  const list = document.getElementById('local-matches');
  if (!list || !dossier) return;
  const q = (query || '').trim().toLowerCase();
  if (!q) {
    list.innerHTML = '';
    return;
  }
  const hits = dossier.councils
    .filter((c) => `${c.lga} ${c.state} ${c.ndis_dist || ''}`.toLowerCase().includes(q))
    .slice(0, 12);
  if (!hits.length) {
    list.innerHTML = `<div style="padding:0.55rem 0.75rem;color:var(--ink-muted);font-size:0.86rem;">No matching council found for “${esc(query)}”. Try a council name like Brimbank, Blacktown, Logan, Mount Isa, or Queanbeyan.</div>`;
    return;
  }
  list.innerHTML = hits
    .map(
      (c) => `<button type="button" class="ctl-btn" data-hit-key="${esc(councilKey(c))}" style="text-align:left;margin:0.2rem 0.3rem 0.2rem 0;">
        <strong>${esc(c.lga)}</strong> (${esc(c.state)}) · Dec ${c.decile} · BB ${c.bb != null ? fmtPct(c.bb, 0) : '—'}
      </button>`
    )
    .join('');
  list.querySelectorAll('[data-hit-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hit = dossier.councils.find((x) => councilKey(x) === btn.dataset.hitKey);
      if (hit) {
        const inp = document.getElementById('local-search');
        if (inp) inp.value = hit.lga;
        list.innerHTML = '';
        renderDossier(hit);
      }
    });
  });
}

async function boot() {
  try {
    dossier = await fetchJson('aushealth/local_wellbeing_dossier_v2.json');
    setText('local-total-n', fmtInt(dossier.count));

    const inp = document.getElementById('local-search');
    inp?.addEventListener('input', (e) => renderMatches(e.target.value));
    inp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = inp.value.trim().toLowerCase();
        const hit = dossier.councils.find((c) => c.lga.toLowerCase() === q) || dossier.councils.find((c) => `${c.lga} ${c.state}`.toLowerCase().includes(q));
        if (hit) {
          document.getElementById('local-matches').innerHTML = '';
          renderDossier(hit);
        }
      }
    });

    document.querySelectorAll('[data-quick-lga]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.quickLga.toLowerCase();
        const hit = dossier.councils.find((c) => c.lga.toLowerCase().includes(target));
        if (hit) {
          if (inp) inp.value = hit.lga;
          document.getElementById('local-matches').innerHTML = '';
          renderDossier(hit);
        }
      });
    });

    // Check URL query param (?lga=... or ?q=...)
    const params = new URLSearchParams(window.location.search);
    const qLga = (params.get('lga') || params.get('q') || '').trim().toLowerCase();
    const qSt = (params.get('state') || '').trim().toUpperCase();
    let initial = null;
    if (qLga) {
      initial =
        dossier.councils.find((c) => c.lga.toLowerCase() === qLga && (!qSt || c.state === qSt)) ||
        dossier.councils.find((c) => `${c.lga} ${c.state}`.toLowerCase().includes(qLga));
      if (inp && initial) inp.value = initial.lga;
    }
    if (!initial) {
      initial = dossier.councils.find((c) => c.lga === 'Brimbank') || dossier.councils[0];
    }
    renderDossier(initial);
  } catch (err) {
    const host = document.getElementById('local-report');
    if (host) host.innerHTML = `<div class="note-strip">Failed to load Local Community Well-Being Dossier: ${esc(err.message)}</div>`;
  }
}

boot();
