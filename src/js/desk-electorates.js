/* Public Figures — All-150 Australian Federal Electorates Report Card & Side-by-Side Comparison */
import {
  esc,
  fetchJson,
  fmtAud,
  fmtDec,
  fmtInt,
  initChrome,
  setText,
  sortBy,
} from './core.js';

initChrome();

let scData = null;
let elMap = null;
let elGeoLayer = null;
const state = {
  seatA: 'spence',
  seatB: 'ryan',
  mapMetric: 'margin',
  partyFilter: 'ALL',
  search: '',
  sortKey: 'margin_pct',
  sortDir: 'asc',
};

const COLS = [
  { key: 'electorate', label: 'Electorate & Sitting MP', num: false, dir: 'asc', tip: 'Official AEC 2025 Commonwealth Electoral Division & elected Federal MP.' },
  { key: 'party_group', label: 'Party', num: false, dir: 'asc', tip: 'Sitting MP party (AEC 2025 Final Results).' },
  { key: 'margin_pct', label: '2CP Margin', num: true, dir: 'asc', tip: 'AEC 2025 Two-Candidate-Preferred margin above 50% (lower = more marginal).' },
  { key: 'grants_local_disc_m', label: 'Disc. Grants', num: true, dir: 'desc', tip: '2025–26 local discretionary / non-competitive Commonwealth GrantConnect grants (<=A$50M per grant, A$M).' },
  { key: 'mp_expenses_aud', label: 'MP Expenses', num: true, dir: 'desc', tip: 'IPEA FY 2025–26 total parliamentarian expenses for this seat (A$).' },
  { key: 'summer_lst_c', label: 'Summer LST', num: true, dir: 'desc', tip: '30m NASA Landsat 8/9 midday summer Land Surface Temperature (°C).' },
  { key: 'rent_assist', label: 'Rent Assist', num: true, dir: 'desc', tip: 'DSS Sep 2026 Commonwealth Rent Assistance households.' },
  { key: 'heat_vuln_score', label: 'Heat Vuln', num: true, dir: 'desc', tip: 'Composite 0–100 Heat-Welfare Vulnerability Index.' },
];

function partyCol(pg) {
  if (pg === 'Labor') return '#B83227';
  if (pg === 'Liberal / LNP') return '#1B4F8A';
  if (pg === 'Nationals') return '#1F6B4E';
  if (pg === 'Greens') return '#2E8B57';
  return '#7C5A2B';
}

function mapFill(s, metric) {
  if (!s) return '#CBD5E1';
  if (metric === 'party') return partyCol(s.party_group);
  if (metric === 'margin') {
    const m = s.margin_pct ?? 15;
    if (m < 2) return '#8B0000';
    if (m < 4) return '#C83E2B';
    if (m < 8) return '#E08A3C';
    if (m < 14) return '#7BA68E';
    return '#1F4E79';
  }
  if (metric === 'grants') {
    const g = s.grants_local_disc_m || 0;
    if (g >= 180) return '#6E0D0D';
    if (g >= 100) return '#B83227';
    if (g >= 55) return '#D4622A';
    if (g >= 25) return '#E0A13B';
    return '#7BA68E';
  }
  const v = s.heat_vuln_score || 50;
  if (v >= 80) return '#6E0D0D';
  if (v >= 65) return '#B83227';
  if (v >= 50) return '#D4622A';
  if (v >= 35) return '#E0A13B';
  return '#5A8F76';
}

function pctRank(allSeats, seat, key, invert = false) {
  const vals = allSeats.map((x) => Number(x[key])).filter((v) => !Number.isNaN(v) && v !== null);
  const v = Number(seat[key]);
  if (Number.isNaN(v) || !vals.length) return 50;
  const below = vals.filter((x) => (invert ? x > v : x < v)).length;
  return Math.round((100 * below) / Math.max(1, vals.length - 1));
}

function renderReportCard(seat, allSeats, hostId, labelPrefix) {
  const host = document.getElementById(hostId);
  if (!host || !seat) return;
  const col = partyCol(seat.party_group);
  const metrics = [
    {
      k: 'AEC 2025 Margin (2CP)',
      v: `${seat.margin_pct != null ? seat.margin_pct.toFixed(2) + '%' : '—'} (${seat.margin_band})`,
      sub: `TCP ${seat.tcp_pct ?? '—'}% vs ${seat.runner_up || 'Runner-up'} (${seat.runner_up_party || '—'}) · ALP 2PP swing ${seat.tpp_swing_alp != null ? (seat.tpp_swing_alp >= 0 ? '+' : '') + seat.tpp_swing_alp.toFixed(1) + '%' : '—'}`,
      pct: pctRank(allSeats, seat, 'margin_pct', true),
      barCol: seat.margin_pct < 4 ? '#96281B' : '#132A4A',
    },
    {
      k: 'Federal Grants 2025–26 (Local ≤A$50M)',
      v: `A$${seat.grants_local_m.toFixed(1)}M total · A$${seat.grants_local_disc_m.toFixed(1)}M disc.`,
      sub: `${fmtInt(seat.grants_n)} grants · Top: ${seat.top_grant_recipient || '—'} (A$${seat.top_grant_m.toFixed(1)}M)`,
      pct: pctRank(allSeats, seat, 'grants_local_disc_m', false),
      barCol: '#C85A32',
    },
    {
      k: 'Sitting MP Expenses (IPEA FY26)',
      v: seat.mp_expenses_aud > 0 ? fmtAud(seat.mp_expenses_aud) : '—',
      sub: `Printing/Comms ${fmtAud(seat.mp_printing_aud)} · Travel ${fmtAud(seat.mp_travel_aud)}`,
      pct: pctRank(allSeats, seat, 'mp_expenses_aud', false),
      barCol: '#132A4A',
    },
    {
      k: 'Summer Surface Heat & Tree Canopy',
      v: `${seat.summer_lst_c != null ? seat.summer_lst_c.toFixed(1) + '°C' : '—'} · ${seat.canopy_pct != null ? seat.canopy_pct.toFixed(1) + '% canopy' : '—'}`,
      sub: `Heat-Welfare Vulnerability ${seat.heat_vuln_score ?? '—'}/100 · Cool-roof potential −${seat.cool_roof_drop_c ?? '—'}°C`,
      pct: pctRank(allSeats, seat, 'heat_vuln_score', false),
      barCol: (seat.heat_vuln_score || 0) >= 70 ? '#96281B' : '#1F6B4E',
    },
    {
      k: 'DSS Sep 2026 Renters & Welfare',
      v: `${fmtInt(seat.rent_assist)} Rent Assist · ${fmtInt(seat.jobseeker)} JobSeeker`,
      sub: `Age Pension ${fmtInt(seat.age_pension)} · DSP ${fmtInt(seat.dsp)}`,
      pct: pctRank(allSeats, seat, 'rent_assist', false),
      barCol: '#B07D2B',
    },
    {
      k: 'Schools (ICSEA) & Clean Energy',
      v: `ICSEA ${seat.mean_icsea ? Math.round(seat.mean_icsea) : '—'} · ${fmtInt(seat.battery_installs)} Batteries`,
      sub: `${fmtInt(seat.solar_installs)} rooftop solar installs (CER Oct 2026)`,
      pct: pctRank(allSeats, seat, 'mean_icsea', false),
      barCol: '#1F6B4E',
    },
  ];

  host.innerHTML = `
    <div style="border:1px solid var(--rule);border-top:4px solid ${col};background:var(--paper-card,#FFFDF8);padding:1rem 1.15rem;border-radius:3px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.65rem;">
        <div>
          <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);">${esc(labelPrefix)} · ${esc(seat.state)}</div>
          <h3 style="margin:0.1rem 0 0.15rem;font-size:1.35rem;font-family:var(--font-serif);">${esc(seat.electorate)}</h3>
          <div style="font-size:0.86rem;color:var(--ink-muted);">${esc(seat.mp)} · <strong style="color:${col}">${esc(seat.party_name)}</strong></div>
        </div>
        <div style="text-align:right;font-family:var(--font-meta);">
          <div style="font-size:0.7rem;text-transform:uppercase;color:var(--ink-muted);">2025 Margin</div>
          <div style="font-size:1.2rem;font-weight:700;color:${seat.margin_pct < 4 ? 'var(--bad)' : col};">${seat.margin_pct != null ? seat.margin_pct.toFixed(2) + '%' : '—'}</div>
        </div>
      </div>
      ${metrics.map((m) => `
        <div style="padding:0.48rem 0;border-top:1px solid var(--rule);">
          <div style="display:flex;justify-content:space-between;gap:0.5rem;font-size:0.83rem;">
            <span style="font-weight:600;">${esc(m.k)}</span>
            <span class="cell-mono" style="font-weight:700;">${esc(m.v)}</span>
          </div>
          <div style="height:5px;background:rgba(19,42,74,0.10);margin:0.25rem 0 0.2rem;border-radius:2px;overflow:hidden;">
            <div style="height:100%;width:${Math.max(4, m.pct)}%;background:${m.barCol};"></div>
          </div>
          <div style="font-size:0.75rem;color:var(--ink-muted);">${esc(m.sub)} <span style="float:right;font-family:var(--font-meta);">${m.pct}th pct</span></div>
        </div>
      `).join('')}
    </div>
  `;
}

function updateUrl() {
  try {
    const u = new URL(window.location.href);
    u.searchParams.set('seat', state.seatA);
    u.searchParams.set('compare', state.seatB);
    window.history.replaceState({}, '', u.toString());
  } catch (_) {}
}

function renderAll() {
  if (!scData) return;
  const seats = scData.seats || [];
  const bySlug = new Map(seats.map((s) => [s.slug, s]));
  const byCode = new Map(seats.map((s) => [s.ced_code, s]));

  const a = bySlug.get(state.seatA) || seats[0];
  const b = bySlug.get(state.seatB) || seats[1];
  renderReportCard(a, seats, 'el-card-a', 'Primary Electorate');
  renderReportCard(b, seats, 'el-card-b', 'Comparison Electorate');

  if (elGeoLayer) {
    elGeoLayer.setStyle((feat) => {
      const s = byCode.get(feat.id || feat.properties?.id);
      const isSel = s && (s.slug === a.slug || s.slug === b.slug);
      const matchP = state.partyFilter === 'ALL' || (s && s.party_group === state.partyFilter);
      return {
        fillColor: mapFill(s, state.mapMetric),
        fillOpacity: isSel ? 0.95 : matchP ? 0.78 : 0.16,
        color: isSel ? '#F5C542' : '#1E293B',
        weight: isSel ? 2.6 : 0.75,
      };
    });
  }

  const thead = document.getElementById('el-thead');
  const tbody = document.getElementById('el-tbody');
  if (!thead || !tbody) return;
  thead.innerHTML = `<tr>${COLS.map((c) => {
    const active = state.sortKey === c.key;
    const arrow = active ? (state.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-el-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-el-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.elSort;
      if (state.sortKey === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      else { state.sortKey = k; state.sortDir = th.dataset.defaultDir || 'asc'; }
      renderAll();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  const q = state.search.trim().toLowerCase();
  let rows = seats.filter((s) => {
    if (state.partyFilter !== 'ALL' && s.party_group !== state.partyFilter) return false;
    if (q && !`${s.electorate} ${s.state} ${s.mp} ${s.party_name} ${s.party_group}`.toLowerCase().includes(q)) return false;
    return true;
  });
  rows = sortBy(rows, state.sortKey, state.sortDir);
  setText('el-count', `Showing ${rows.length} of ${seats.length} Australian Federal Electorates (click any row to load its Report Card)`);

  tbody.innerHTML = rows.map((s) => {
    const isSel = s.slug === a.slug || s.slug === b.slug;
    const bg = isSel ? 'background:rgba(245,197,66,0.14);' : '';
    return `<tr style="cursor:pointer;${bg}" data-pick-seat="${esc(s.slug)}">
      <td><span class="cell-primary">${esc(s.electorate)} (${esc(s.state)})</span><span class="cell-sub">${esc(s.mp)} · ${esc(s.margin_band)}</span></td>
      <td style="color:${partyCol(s.party_group)};font-weight:600">${esc(s.party_group)}</td>
      <td class="num cell-mono" style="${(s.margin_pct ?? 99) < 4 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${s.margin_pct != null ? s.margin_pct.toFixed(2) + '%' : '—'}</strong></td>
      <td class="num cell-mono">A$${s.grants_local_disc_m.toFixed(1)}M<span class="cell-sub">A$${s.grants_local_m.toFixed(0)}M tot</span></td>
      <td class="num cell-mono">${s.mp_expenses_aud > 0 ? fmtAud(s.mp_expenses_aud) : '—'}</td>
      <td class="num cell-mono">${s.summer_lst_c != null ? s.summer_lst_c.toFixed(1) + '°C' : '—'}</td>
      <td class="num cell-mono">${fmtInt(s.rent_assist)}</td>
      <td class="num cell-mono" style="${(s.heat_vuln_score || 0) >= 75 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${s.heat_vuln_score != null ? s.heat_vuln_score.toFixed(1) : '—'}</strong></td>
    </tr>`;
  }).join('');

  tbody.querySelectorAll('tr[data-pick-seat]').forEach((tr) => {
    tr.addEventListener('click', () => {
      state.seatA = tr.dataset.pickSeat;
      const selA = document.getElementById('el-select-a');
      if (selA) selA.value = state.seatA;
      updateUrl();
      renderAll();
      document.getElementById('el-card-a')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}

async function boot() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('seat')) state.seatA = params.get('seat').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (params.get('compare')) state.seatB = params.get('compare').toLowerCase().replace(/[^a-z0-9]/g, '');

  document.querySelectorAll('[data-el-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mapMetric = btn.dataset.elMetric;
      document.querySelectorAll('[data-el-metric]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderAll();
    });
  });
  document.getElementById('el-party-filter')?.addEventListener('change', (e) => {
    state.partyFilter = e.target.value;
    renderAll();
  });
  document.getElementById('el-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderAll();
  });
  document.getElementById('el-select-a')?.addEventListener('change', (e) => {
    state.seatA = e.target.value;
    updateUrl();
    renderAll();
  });
  document.getElementById('el-select-b')?.addEventListener('change', (e) => {
    state.seatB = e.target.value;
    updateUrl();
    renderAll();
  });

  try {
    scData = await fetchJson('ausspend/federal_electorates_scorecard_2026.json');
    const seats = scData.seats || [];
    const opts = seats.map((s) => `<option value="${esc(s.slug)}">${esc(s.electorate)} (${esc(s.state)} · ${esc(s.party_ab)} · ${s.margin_pct != null ? s.margin_pct.toFixed(1) + '%' : ''})</option>`).join('');
    const selA = document.getElementById('el-select-a');
    const selB = document.getElementById('el-select-b');
    if (selA) { selA.innerHTML = opts; selA.value = seats.some((s) => s.slug === state.seatA) ? state.seatA : seats[0].slug; state.seatA = selA.value; }
    if (selB) { selB.innerHTML = opts; selB.value = seats.some((s) => s.slug === state.seatB) ? state.seatB : seats[1].slug; state.seatB = selB.value; }

    const marginalN = seats.filter((s) => (s.margin_pct ?? 99) < 4).length;
    setText('kpi-el-seats', fmtInt(seats.length));
    setText('kpi-el-marg', `${marginalN} seats (<4%)`);
    setText('kpi-el-grants', `A$${fmtDec(seats.reduce((a, b) => a + b.grants_local_m, 0) / 1000, 1)}B`);
    setText('kpi-el-ra', `${(seats.reduce((a, b) => a + b.rent_assist, 0) / 1e6).toFixed(2)}M renters`);

    const mapEl = document.getElementById('el-leaflet-map');
    const byCode = new Map(seats.map((s) => [s.ced_code, s]));
    if (mapEl && typeof window.L !== 'undefined' && scData.geojson) {
      elMap = window.L.map(mapEl, { zoomControl: true, scrollWheelZoom: false }).setView([-27.5, 134.5], 4);
      const dark = document.documentElement.dataset.theme === 'dark';
      const baseUrl = dark
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      window.L.tileLayer(baseUrl, { attribution: 'Tiles &copy; Esri · AEC 2025 · GrantConnect · NASA Landsat · DSS', maxZoom: 10, minZoom: 3 }).addTo(elMap);
      elGeoLayer = window.L.geoJSON(scData.geojson, {
        onEachFeature: (feat, layer) => {
          const s = byCode.get(feat.id || feat.properties?.id);
          if (!s) return;
          layer.bindPopup(
            `<strong>${esc(s.electorate)} (${esc(s.state)}) — ${esc(s.party_name)}</strong><br>` +
            `MP: ${esc(s.mp)} · Margin: <strong>${s.margin_pct != null ? s.margin_pct.toFixed(2) + '%' : '—'}</strong><br>` +
            `2025–26 Local Grants: <strong>A$${s.grants_local_m.toFixed(1)}M</strong> (A$${s.grants_local_disc_m.toFixed(1)}M disc.)<br>` +
            `Heat: ${s.summer_lst_c != null ? s.summer_lst_c.toFixed(1) + '°C' : '—'} · Rent Assist: ${fmtInt(s.rent_assist)}`
          );
          layer.on('click', () => {
            state.seatA = s.slug;
            if (selA) selA.value = s.slug;
            updateUrl();
            renderAll();
          });
        },
      }).addTo(elMap);
      setTimeout(() => { if (elMap) elMap.invalidateSize(); }, 180);
    }
    renderAll();
  } catch (err) {
    const tbody = document.getElementById('el-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="8">Failed to load Federal Electorates Scorecard: ${esc(err.message)}</td></tr>`;
  }
}

boot();
