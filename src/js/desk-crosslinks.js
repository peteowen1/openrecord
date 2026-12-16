/* Public Figures — Desk 08: Live Cross-Dataset Investigations */
import { esc, fetchJson, fmtInt, fmtDec, fmtAud, fmtPct, setText, initTabs, sortBy, bindSortHeaders } from './core.js';

const LHD_COUNCILS = {
  'Western Sydney': ['Blacktown', 'Parramatta', 'Cumberland', 'The Hills Shire'],
  'South Western Sydney': ['Liverpool', 'Campbelltown', 'Camden', 'Canterbury-Bankstown', 'Fairfield', 'Wollondilly', 'Wingecarribee'],
  'Hunter New England': ['Newcastle', 'Lake Macquarie', 'Maitland', 'Cessnock', 'Port Stephens', 'Mid-Coast', 'Tamworth Regional', 'Singleton', 'Armidale Regional'],
  'Northern Sydney': ['Northern Beaches', 'Ku-ring-gai', 'Ryde', 'Hornsby', 'North Sydney', 'Willoughby', 'Lane Cove', 'Mosman', 'Hunters Hill'],
  'South Eastern Sydney': ['Sydney', 'Randwick', 'Waverley', 'Woollahra', 'Bayside', 'Georges River', 'Sutherland Shire'],
  Sydney: ['Inner West', 'Canada Bay', 'Burwood', 'Strathfield', 'City of Sydney'],
  'Nepean Blue Mountains': ['Penrith', 'Hawkesbury', 'Blue Mountains', 'Lithgow'],
  'Central Coast': ['Central Coast'],
  'Illawarra Shoalhaven': ['Wollongong', 'Shellharbour', 'Shoalhaven', 'Kiama'],
  'Northern NSW': ['Tweed', 'Byron', 'Ballina', 'Lismore', 'Clarence Valley', 'Richmond Valley', 'Kyogle'],
  'Mid North Coast': ['Coffs Harbour', 'Port Macquarie-Hastings', 'Kempsey', 'Nambucca Valley', 'Bellingen'],
  'Western NSW': ['Dubbo Regional', 'Orange', 'Bathurst Regional', 'Mid-Western Regional'],
  Murrumbidgee: ['Wagga Wagga', 'Albury', 'Griffith'],
};

const AGENCY_ALIASES = {
  defence: 'department of defence',
  'department of health and aged care': 'department of health disability and ageing',
  'department of foreign affairs and trade australian aid program': 'department of foreign affairs and trade',
  'department of infrastructure transport regional development communications and the arts': 'department of infrastructure transport regional development communications sport and the arts',
  csiro: 'commonwealth scientific and industrial research organisation',
};

function normAgency(s) {
  let t = String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  return AGENCY_ALIASES[t] || t;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const r = (d) => (d * Math.PI) / 180;
  const dp = r(lat2 - lat1);
  const dl = r(lon2 - lon1);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, a)));
}

function spearman(xs, ys) {
  const n = xs.length;
  if (n < 3) return 0;
  const rank = (arr) => {
    const idx = arr.map((_, i) => i).sort((a, b) => arr[a] - arr[b]);
    const out = new Array(n);
    for (let i = 0; i < n; ) {
      let j = i;
      while (j + 1 < n && arr[idx[j + 1]] === arr[idx[i]]) j++;
      const avg = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) out[idx[k]] = avg;
      i = j + 1;
    }
    return out;
  };
  const rx = rank(xs), ry = rank(ys);
  const mx = rx.reduce((s, v) => s + v, 0) / n;
  const my = ry.reduce((s, v) => s + v, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    num += (rx[i] - mx) * (ry[i] - my);
    dx += (rx[i] - mx) ** 2;
    dy += (ry[i] - my) ** 2;
  }
  return dx && dy ? num / Math.sqrt(dx * dy) : 0;
}

const feeds = { oaic: null, spend: null, housing: null, health: null, env: null, ato: null, schools: null };
const state = {
  radiusKm: 15,
  pollSort: { sortKey: 'pm25_t', sortDir: 'desc' },
  pollState: '',
  pollSearch: '',
  secPeriod: 'ytd',
  schRadius: 10,
  schLga: '',
  schSearch: '',
  schSort: { sortKey: 'pm25', sortDir: 'desc' },
  secSort: { sortKey: 'overrun_aud', sortDir: 'desc' },
  secSearch: '',
  crunchSort: { sortKey: 'pipeline', sortDir: 'desc' },
  atoView: 'polluters',
  atoSearch: '',
  atoSort: { sortKey: 'pm25_t', sortDir: 'desc' },
};

/* ── 1. NSW HOUSING BOOM × HOSPITAL CRUNCH ── */
function buildCrunchRows() {
  const councils = feeds.housing?.councils || [];
  const hosps = (feeds.health?.hospitals || []).filter((h) => h.state === 'NSW' && h.ed_within_4h_pct != null);
  const matchCouncil = (name) => {
    const nl = name.toLowerCase();
    return councils.find((c) => (c.council || '').toLowerCase().includes(nl));
  };
  const rows = [];
  for (const [lhd, cnames] of Object.entries(LHD_COUNCILS)) {
    const mc = cnames.map(matchCouncil).filter(Boolean);
    const mh = hosps.filter((h) => (h.lhn || '').toLowerCase() === lhd.toLowerCase());
    if (!mc.length || !mh.length) continue;
    const approved = mc.reduce((s, c) => s + (c.dwellings_approved || 0), 0);
    const backlog = mc.reduce((s, c) => s + (c.backlog_dwellings || 0), 0);
    const totEd = mh.reduce((s, h) => s + (h.ed_presentations || 0), 0);
    const wEd4 =
      totEd > 0
        ? mh.reduce((s, h) => s + (h.ed_within_4h_pct || 0) * (h.ed_presentations || 0), 0) / totEd
        : mh.reduce((s, h) => s + h.ed_within_4h_pct, 0) / mh.length;
    const worst = [...mh].sort((a, b) => a.ed_within_4h_pct - b.ed_within_4h_pct)[0];
    rows.push({
      lhd,
      councils: mc.length,
      approved,
      backlog,
      pipeline: approved + backlog,
      w_ed4: wEd4,
      tot_ed: totEd,
      worst_name: worst.hospital_name,
      worst_ed4: worst.ed_within_4h_pct,
      worst_adm4: worst.ed_admitted_within_4h_pct,
      worst_p90h: worst.ed_p90_mins ? worst.ed_p90_mins / 60 : null,
    });
  }
  return rows;
}

function renderCrunch() {
  const rows = buildCrunchRows();
  if (!rows.length) return;
  const rho = spearman(rows.map((r) => r.pipeline), rows.map((r) => r.w_ed4));
  setText('kpi-cl-rho', `ρ = ${rho.toFixed(2)}`);
  setText('kpi-cl-rho-sub', `NSW housing pipeline vs hospital ED ≤4h across ${rows.length} LHDs`);

  const wrap = document.getElementById('cl-crunch-svg');
  if (wrap) {
    const W = 940, H = 310, L = 66, R = 36, T = 26, B = 48;
    const maxP = Math.max(...rows.map((r) => r.pipeline), 15000) * 1.15;
    const minX = 30, maxX = 80;
    const x = (v) => L + ((Math.max(minX, Math.min(maxX, v)) - minX) / (maxX - minX)) * (W - L - R);
    const y = (v) => T + (1 - v / maxP) * (H - T - B);
    const xTicks = [35, 45, 55, 65, 75];
    const yTicks = [0, 4000, 8000, 12000, 16000].filter((t) => t <= maxP);

    let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="NSW Local Health District housing pipeline versus emergency department 4-hour performance">`;
    // Crunch zone top-left (high pipeline, low ED 4h)
    out += `<rect x="${L}" y="${T}" width="${(x(50) - L).toFixed(1)}" height="${(y(2000) - T).toFixed(1)}" fill="var(--bad)" fill-opacity="0.07" />`;
    out += `<text x="${L + 8}" y="${T + 14}" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--bad)">GROWTH CORRIDOR CRUNCH ZONE (HIGH HOUSING PIPELINE + CROWDED EDs)</text>`;

    for (const xt of xTicks) {
      out += `<line x1="${x(xt).toFixed(1)}" y1="${T}" x2="${x(xt).toFixed(1)}" y2="${H - B}" stroke="var(--rule)" stroke-dasharray="2,3" />`;
      out += `<text x="${x(xt).toFixed(1)}" y="${H - B + 17}" text-anchor="middle" font-family="var(--font-meta)" font-size="10.5" fill="var(--ink-muted)">${xt}%</text>`;
    }
    for (const yt of yTicks) {
      out += `<line x1="${L}" y1="${y(yt).toFixed(1)}" x2="${W - R}" y2="${y(yt).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${yt === 0 ? 'none' : '2,3'}" />`;
      out += `<text x="${L - 8}" y="${(y(yt) + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10.5" fill="var(--ink-muted)">${yt >= 1000 ? `${yt / 1000}k` : yt}</text>`;
    }

    const labelOverrides = {
      'Western Sydney': { dx: 18, dy: 6, anch: 'start' },
      'South Eastern Sydney': { dx: 16, dy: 4, anch: 'start' },
      'Hunter New England': { dx: 18, dy: 4, anch: 'start' },
      'South Western Sydney': { dx: -16, dy: -12, anch: 'end' },
      'Nepean Blue Mountains': { dx: 14, dy: 4, anch: 'start' },
      'Central Coast': { dx: 12, dy: 16, anch: 'start' },
      'Northern NSW': { dx: -12, dy: -10, anch: 'end' },
      Murrumbidgee: { dx: -12, dy: 14, anch: 'end' },
    };

    rows.forEach((r) => {
      const cx = x(r.w_ed4);
      const cy = y(r.pipeline);
      const rad = Math.max(5.5, Math.min(18, Math.sqrt((r.tot_ed || 40000) / 1400)));
      const col = r.w_ed4 < 50 ? '#C24530' : r.w_ed4 < 60 ? '#C67C22' : '#2D7A6E';
      out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="${col}" fill-opacity="0.78" stroke="var(--bg)" stroke-width="1.5"><title>${esc(r.lhd)}: ${fmtInt(r.pipeline)} dwellings (${fmtInt(r.approved)} approved + ${fmtInt(r.backlog)} backlog), ${r.w_ed4.toFixed(1)}% weighted ED ≤4h</title></circle>`;
      const lo = labelOverrides[r.lhd];
      if (lo) {
        out += `<text x="${(cx + lo.dx).toFixed(1)}" y="${(cy + lo.dy).toFixed(1)}" text-anchor="${lo.anch}" font-family="var(--font-ui)" font-size="10.8" font-weight="600" fill="var(--ink)">${esc(r.lhd)}</text>`;
      }
    });

    out += `<text x="${L + (W - L - R) / 2}" y="${H - 8}" text-anchor="middle" font-family="var(--font-ui)" font-size="11.5" font-weight="600" fill="var(--ink)">Volume-Weighted Hospital ED Within 4 Hours (%) — Left = More Crowded</text>`;
    out += `<text x="16" y="${T + (H - T - B) / 2}" text-anchor="middle" font-family="var(--font-ui)" font-size="11.5" font-weight="600" fill="var(--ink)" transform="rotate(-90 16 ${T + (H - T - B) / 2})">Housing Pipeline (Homes)</text>`;
    out += `</svg>`;
    wrap.innerHTML = out;
  }

  const sorted = sortBy(rows, state.crunchSort.sortKey, state.crunchSort.sortDir);
  const tbody = document.getElementById('cl-crunch-tbody');
  if (tbody) {
    tbody.innerHTML = sorted
      .map((r) => {
        const edCls = r.w_ed4 < 50 ? 'cell-bad' : r.w_ed4 >= 65 ? 'cell-good' : '';
        return `<tr>
          <td><span class="cell-primary">${esc(r.lhd)}</span><span class="cell-sub">${r.councils} NSW councils · ${fmtInt(r.tot_ed)} ED visits/yr</span></td>
          <td class="num">${fmtInt(r.approved)}</td>
          <td class="num cell-primary">${fmtInt(r.backlog)}</td>
          <td class="num"><strong>${fmtInt(r.pipeline)}</strong></td>
          <td class="num ${edCls}"><strong>${fmtPct(r.w_ed4, 1)}</strong></td>
          <td><span class="cell-primary">${esc(r.worst_name)}</span><span class="cell-sub">${fmtPct(r.worst_ed4, 0)} ED ≤4h · ${fmtPct(r.worst_adm4, 0)} adm ≤4h${r.worst_p90h ? ` · ${r.worst_p90h.toFixed(1)}h P90` : ''}</span></td>
        </tr>`;
      })
      .join('');
  }
}

/* ── 2. HOSPITALS IN INDUSTRIAL POLLUTION CORRIDORS (HAVERSINE SPATIAL JOIN) ── */
function buildPollutionRows() {
  const hosps = (feeds.health?.hospitals || []).filter((h) => h.latitude != null && h.longitude != null);
  const facs = (feeds.env?.facilities_top300 || []).filter((f) => f.lat != null && f.lon != null);
  const R = state.radiusKm;
  const rows = [];
  for (const h of hosps) {
    let pm25 = 0, so2 = 0, lead = 0, benzene = 0, arsenic = 0;
    const near = [];
    for (const f of facs) {
      const d = haversineKm(Number(h.latitude), Number(h.longitude), Number(f.lat), Number(f.lon));
      if (d <= R) {
        pm25 += (f.pm25_kg || 0) / 1000;
        so2 += (f.so2_kg || 0) / 1000;
        lead += f.lead_kg || 0;
        benzene += f.benzene_kg || 0;
        arsenic += f.arsenic_kg || 0;
        near.push({ d, fac: f.facility, score: (f.pm25_kg || 0) + (f.lead_kg || 0) * 5 + (f.benzene_kg || 0) });
      }
    }
    if (near.length) {
      near.sort((a, b) => b.score - a.score);
      rows.push({
        hospital_name: h.hospital_name,
        state: h.state,
        peer_group: h.peer_group || '',
        ed_presentations: h.ed_presentations || 0,
        ed_within_4h_pct: h.ed_within_4h_pct,
        n_fac: near.length,
        pm25_t: pm25,
        so2_t: so2,
        lead_kg: lead,
        benzene_kg: benzene,
        arsenic_kg: arsenic,
        top_fac: near[0].fac,
        top_dist: near[0].d,
      });
    }
  }
  return rows;
}

function renderPollution() {
  const all = buildPollutionRows();
  setText('kpi-cl-poll', fmtInt(all.length));
  setText('kpi-cl-poll-sub', `Public hospitals within ${state.radiusKm} km of a Top-300 industrial emitter`);

  const q = state.pollSearch.trim().toLowerCase();
  let rows = all;
  if (state.pollState) rows = rows.filter((r) => r.state === state.pollState);
  if (q) rows = rows.filter((r) => `${r.hospital_name} ${r.state} ${r.top_fac}`.toLowerCase().includes(q));
  const sorted = sortBy(rows, state.pollSort.sortKey, state.pollSort.sortDir);
  setText('cl-poll-count', `${fmtInt(sorted.length)} hospitals within ${state.radiusKm} km`);

  const tbody = document.getElementById('cl-poll-tbody');
  if (tbody) {
    tbody.innerHTML = sorted
      .slice(0, 120)
      .map(
        (r) => `<tr>
          <td>
            <span class="cell-primary">${esc(r.hospital_name)}</span> <span class="cell-mono" style="color:var(--ink-muted)">${esc(r.state)}</span>
            <span class="cell-sub">${esc(r.top_fac)} (${r.top_dist.toFixed(1)} km · ${r.n_fac} site${r.n_fac > 1 ? 's' : ''})</span>
          </td>
          <td class="num">${r.ed_presentations ? fmtInt(r.ed_presentations) : '—'}</td>
          <td class="num ${r.pm25_t >= 200 ? 'cell-bad' : ''}"><strong>${fmtDec(r.pm25_t, 1)} t</strong></td>
          <td class="num">${fmtInt(r.so2_t)} t</td>
          <td class="num ${r.lead_kg >= 1000 ? 'cell-bad' : ''}">${fmtInt(r.lead_kg)} kg</td>
          <td class="num ${r.benzene_kg >= 5000 ? 'cell-bad' : ''}">${fmtInt(r.benzene_kg)} kg</td>
          <td class="num ${r.arsenic_kg >= 500 ? 'cell-bad' : ''}">${fmtInt(r.arsenic_kg)} kg</td>
        </tr>`
      )
      .join('');
  }
}

/* ── 3. SECRECY × CONTRACT BLOWOUTS (OAIC FOI × AUSTENDER × AEC DONORS) ── */
function buildSecrecyRows() {
  const oaicMap = new Map();
  for (const a of feeds.oaic?.agencies || []) oaicMap.set(normAgency(a.agency), a);

  const donorByAg = new Map();
  for (const m of feeds.spend?.aec_crosslink?.matches || []) {
    for (const ag of m.agencies || []) {
      const k = normAgency(ag);
      donorByAg.set(k, (donorByAg.get(k) || 0) + 1);
    }
  }

  const agg = new Map();
  for (const b of feeds.spend?.blowouts || []) {
    const k = normAgency(b.agency);
    let rec = agg.get(k);
    if (!rec) {
      rec = { overrun_aud: 0, n: 0, top_supplier: b.supplier, top_overrun: b.overrun_aud || 0 };
      agg.set(k, rec);
    }
    rec.overrun_aud += Number(b.overrun_aud || 0);
    rec.n += 1;
    if ((b.overrun_aud || 0) > rec.top_overrun) {
      rec.top_overrun = b.overrun_aud;
      rec.top_supplier = b.supplier;
    }
  }

  const rows = [];
  for (const [k, s] of agg.entries()) {
    let foi = oaicMap.get(k);
    if (!foi && k.length > 15) {
      for (const [ok, oa] of oaicMap.entries()) {
        if (ok.includes(k.slice(0, 22)) || k.includes(ok.slice(0, 22))) {
          foi = oa;
          break;
        }
      }
    }
    if (!foi) continue;
    const refPct = state.secPeriod === 'ytd' ? foi.ytd_2526_other_refused_pct : foi.other_refused_pct;
    const latePct = state.secPeriod === 'ytd' ? foi.ytd_2526_late_pct : foi.late_pct;
    rows.push({
      agency: foi.agency,
      portfolio: foi.portfolio || '',
      overrun_aud: s.overrun_aud,
      n_blowouts: s.n,
      ref_pct: refPct,
      late_pct: latePct,
      s34_cab: foi.exemptions_cabinet_s34 || 0,
      s47c_delib: foi.exemptions_deliberative_s47c || 0,
      donors: donorByAg.get(k) || 0,
      top_supplier: s.top_supplier,
    });
  }
  return rows;
}

function renderSecrecy() {
  const all = buildSecrecyRows();
  if (!all.length) return;
  const def = all.find((r) => r.agency.toLowerCase().includes('defence'));
  if (def) {
    setText('kpi-cl-def', fmtAud(def.overrun_aud));
    setText('kpi-cl-def-sub', `Defence: ${fmtPct(def.ref_pct)} PI FOI refused · ${def.donors} AEC donor-contractors`);
  }
  setText('kpi-cl-matched', fmtInt(all.length));
  setText('kpi-cl-matched-sub', `Commonwealth agencies matched across OAIC FOI & AusTender`);

  const wrap = document.getElementById('cl-secrecy-svg');
  if (wrap) {
    const pts = all.filter((r) => r.ref_pct != null && r.overrun_aud > 0);
    const W = 940, H = 310, L = 74, R = 36, T = 26, B = 48;
    const minY = Math.log10(1e5), maxY = Math.log10(2e10);
    const x = (v) => L + (Math.max(0, Math.min(100, v)) / 100) * (W - L - R);
    const y = (aud) => {
      const ly = Math.max(minY, Math.min(maxY, Math.log10(Math.max(1e5, aud))));
      return T + (1 - (ly - minY) / (maxY - minY)) * (H - T - B);
    };
    const xTicks = [0, 20, 40, 60, 80, 100];
    const yTicks = [1e6, 1e7, 1e8, 1e9, 5e9];

    let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Accountability Quadrant plotting agency FOI refusal rate against AusTender cost overruns">`;
    out += `<rect x="${x(35).toFixed(1)}" y="${T}" width="${(W - R - x(35)).toFixed(1)}" height="${(y(5e7) - T).toFixed(1)}" fill="var(--bad)" fill-opacity="0.07" />`;
    out += `<text x="${W - R - 8}" y="${T + 15}" text-anchor="end" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="var(--bad)">HIGH SECRECY + LARGE BLOWOUTS (&ge;35% REFUSED, &ge;A$50M)</text>`;

    for (const xt of xTicks) {
      out += `<line x1="${x(xt).toFixed(1)}" y1="${T}" x2="${x(xt).toFixed(1)}" y2="${H - B}" stroke="var(--rule)" stroke-dasharray="2,3" />`;
      out += `<text x="${x(xt).toFixed(1)}" y="${H - B + 17}" text-anchor="middle" font-family="var(--font-meta)" font-size="10.5" fill="var(--ink-muted)">${xt}%</text>`;
    }
    for (const yt of yTicks) {
      const lbl = yt >= 1e9 ? `A$${yt / 1e9}B` : `A$${yt / 1e6}M`;
      out += `<line x1="${L}" y1="${y(yt).toFixed(1)}" x2="${W - R}" y2="${y(yt).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="2,3" />`;
      out += `<text x="${L - 8}" y="${(y(yt) + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10.5" fill="var(--ink-muted)">${lbl}</text>`;
    }

    const labelOffsets = {
      Defence: { dx: 20, dy: 5, anch: 'start' },
      'Home Affairs': { dx: 10, dy: -10, anch: 'start' },
      'Taxation Office': { dx: 13, dy: 4, anch: 'start' },
      'Foreign Affairs': { dx: 10, dy: -8, anch: 'start' },
      'Services Australia': { dx: -10, dy: -10, anch: 'end' },
      CSIRO: { dx: -10, dy: -8, anch: 'end' },
      Finance: { dx: -12, dy: 16, anch: 'end' },
      Veterans: { dx: -10, dy: 15, anch: 'end' },
    };
    pts.forEach((r) => {
      const cx = x(r.ref_pct);
      const cy = y(r.overrun_aud);
      const rad = Math.max(5, Math.min(18, 4.5 + Math.sqrt(r.donors) * 2.8));
      const hot = r.ref_pct >= 35 && r.overrun_aud >= 5e7;
      out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="${hot ? '#C24530' : '#3D659E'}" fill-opacity="0.78" stroke="var(--bg)" stroke-width="1.4"><title>${esc(r.agency)}: ${fmtAud(r.overrun_aud)} overruns, ${fmtPct(r.ref_pct)} PI FOI refused, ${r.donors} AEC donor-contractors</title></circle>`;
      const hit = Object.keys(labelOffsets).find((k) => r.agency.includes(k));
      if (hit) {
        const lo = labelOffsets[hit];
        const right = cx > W - 160;
        const dx = right ? -Math.abs(lo.dx) : lo.dx;
        const anch = right ? 'end' : lo.anch;
        out += `<text x="${(cx + dx).toFixed(1)}" y="${(cy + lo.dy).toFixed(1)}" text-anchor="${anch}" font-family="var(--font-ui)" font-size="10.4" font-weight="600" fill="var(--ink)">${esc(hit)}</text>`;
      }
    });

    out += `<text x="${L + (W - L - R) / 2}" y="${H - 8}" text-anchor="middle" font-family="var(--font-ui)" font-size="11.5" font-weight="600" fill="var(--ink)">Public-Interest FOI Refusal Rate (${state.secPeriod === 'ytd' ? 'FY 2025–26 YTD' : 'FY 2024–25'}) — Right = More Secretive</text>`;
    out += `<text x="16" y="${T + (H - T - B) / 2}" text-anchor="middle" font-family="var(--font-ui)" font-size="11.5" font-weight="600" fill="var(--ink)" transform="rotate(-90 16 ${T + (H - T - B) / 2})">AusTender Overruns (Log A$)</text>`;
    out += `</svg>`;
    wrap.innerHTML = out;
  }

  const q = state.secSearch.trim().toLowerCase();
  const filtered = q ? all.filter((r) => `${r.agency} ${r.top_supplier}`.toLowerCase().includes(q)) : all;
  const sorted = sortBy(filtered, state.secSort.sortKey, state.secSort.sortDir);
  setText('cl-sec-count', `${fmtInt(sorted.length)} matched Commonwealth agencies`);
  const tbody = document.getElementById('cl-sec-tbody');
  if (tbody) {
    tbody.innerHTML = sorted
      .map(
        (r) => `<tr>
          <td><span class="cell-primary">${esc(r.agency)}</span><span class="cell-sub">${r.n_blowouts} amended contracts · top: ${esc(r.top_supplier)}</span></td>
          <td class="num cell-bad"><strong>${fmtAud(r.overrun_aud)}</strong></td>
          <td class="num ${r.ref_pct >= 40 ? 'cell-bad' : ''}"><strong>${fmtPct(r.ref_pct)}</strong></td>
          <td class="num ${r.late_pct >= 30 ? 'cell-bad' : ''}">${fmtPct(r.late_pct)}</td>
          <td class="num">${fmtInt(r.s34_cab)} / ${fmtInt(r.s47c_delib)}</td>
          <td class="num cell-primary">${fmtInt(r.donors)}</td>
        </tr>`
      )
      .join('');
  }
}

/* ── 4. ATO 2024–25 CORPORATE TAX × AUSTENDER CONTRACTORS × NPI POLLUTERS ── */
function renderAtoHeader() {
  const thead = document.getElementById('cl-ato-thead');
  if (!thead) return;
  const cols =
    state.atoView === 'contractors'
      ? [
          { key: 'name', label: 'Corporation & Federal Agencies', defaultDir: 'asc', tip: 'Company matched by exact ABN between ATO 2024–25 Corporate Tax Transparency and AusTender OCDS blowouts.' },
          { key: 'income_aud', label: 'Total Income', num: true, tip: 'ATO reported total corporate income (FY 2024–25).' },
          { key: 'tax_aud', label: 'Tax Payable', num: true, defaultDir: 'asc', tip: 'ATO reported corporate income tax payable (A$0 means blank/zero tax payable).' },
          { key: 'eff_income_pct', label: 'Tax / Inc %', num: true, defaultDir: 'asc', tip: 'Corporate tax payable as a share of total gross income (note: tax is levied on net profit, not revenue).' },
          { key: 'contract_overrun_aud', label: 'AusTender Overruns', num: true, tip: 'Upward contract amendments across this supplier’s AusTender chains.' },
          { key: 'contract_final_aud', label: 'Latest Contract $', num: true, tip: 'Total latest amended value of tracked AusTender contracts.' },
        ]
      : state.atoView === 'polluters'
      ? [
          { key: 'name', label: 'Corporate Polluter & States', defaultDir: 'asc', tip: 'Company matched between ATO 2024–25 Corporate Tax Transparency and NPI Top-300 industrial emitters.' },
          { key: 'income_aud', label: 'Total Income', num: true, tip: 'ATO reported total corporate income (FY 2024–25).' },
          { key: 'tax_aud', label: 'Tax Payable', num: true, defaultDir: 'asc', tip: 'ATO reported corporate income tax payable.' },
          { key: 'prrt_aud', label: 'PRRT Paid', num: true, tip: 'Petroleum Resource Rent Tax payable (FY 2024–25).' },
          { key: 'pm25_t', label: 'PM2.5', num: true, tip: 'Annual fine particulate matter emissions (tonnes) across Top-300 NPI facilities.' },
          { key: 'benzene_kg', label: 'Benzene', num: true, tip: 'Annual carcinogenic benzene emissions (kg) across Top-300 NPI facilities.' },
        ]
      : [
          { key: 'name', label: 'Corporate Entity & ABN', defaultDir: 'asc', tip: 'ATO Corporate Tax Transparency entity (≥A$100M total income, FY 2024–25).' },
          { key: 'income_aud', label: 'Total Income', num: true, tip: 'Reported gross corporate income (FY 2024–25).' },
          { key: 'taxable_aud', label: 'Taxable Income', num: true, tip: 'Net taxable income after deductions, depreciation, and carried-forward losses.' },
          { key: 'tax_aud', label: 'Tax Payable', num: true, tip: 'Corporate income tax payable (30% statutory rate on taxable income, less offsets).' },
          { key: 'prrt_aud', label: 'PRRT Paid', num: true, tip: 'Petroleum Resource Rent Tax payable.' },
          { key: 'eff_income_pct', label: 'Tax / Inc %', num: true, tip: 'Tax payable divided by total gross income.' },
        ];
  thead.innerHTML = `<tr>${cols
    .map((c) => {
      const active = state.atoSort.sortKey === c.key;
      const arrow = active ? (state.atoSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;
  thead.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (state.atoSort.sortKey === k) state.atoSort.sortDir = state.atoSort.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        state.atoSort.sortKey = k;
        state.atoSort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderAtoHeader();
      renderAto();
    });
  });
}

function renderAto() {
  const ato = feeds.ato;
  if (!ato) return;
  let rows =
    state.atoView === 'contractors'
      ? ato.contractor_matches || []
      : state.atoView === 'polluters'
      ? ato.polluter_matches || []
      : state.atoView === 'top'
      ? ato.top_taxpayers_150 || []
      : ato.zero_tax_top250 || [];

  const q = state.atoSearch.trim().toLowerCase();
  if (q) rows = rows.filter((r) => `${r.name} ${r.abn} ${(r.agencies || []).join(' ')} ${(r.states || []).join(' ')}`.toLowerCase().includes(q));
  const sorted = sortBy(rows, state.atoSort.sortKey, state.atoSort.sortDir);
  setText('cl-ato-count', `${fmtInt(sorted.length)} corporations (${ato.fy} ATO release: ${fmtInt(ato.summary?.zero_tax_entities)} of ${fmtInt(ato.summary?.total_entities)} paid A$0)`);

  const tbody = document.getElementById('cl-ato-tbody');
  if (!tbody) return;
  tbody.innerHTML = sorted
    .slice(0, 250)
    .map((r) => {
      const zeroCls = r.tax_aud === 0 ? 'cell-bad' : '';
      if (state.atoView === 'contractors') {
        return `<tr>
          <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">ABN ${esc(r.abn)} · ${esc((r.agencies || []).join(', '))}</span></td>
          <td class="num">${fmtAud(r.income_aud)}</td>
          <td class="num ${zeroCls}"><strong>${r.tax_aud === 0 ? 'A$0' : fmtAud(r.tax_aud)}</strong></td>
          <td class="num">${fmtPct(r.eff_income_pct, 1)}</td>
          <td class="num cell-bad"><strong>+${fmtAud(r.contract_overrun_aud)}</strong></td>
          <td class="num">${fmtAud(r.contract_final_aud)}</td>
        </tr>`;
      }
      if (state.atoView === 'polluters') {
        return `<tr>
          <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">ABN ${esc(r.abn)} · ${r.facilities} top site${r.facilities > 1 ? 's' : ''} (${esc((r.states || []).join(', '))})</span></td>
          <td class="num">${fmtAud(r.income_aud)}</td>
          <td class="num ${zeroCls}"><strong>${r.tax_aud === 0 ? 'A$0' : fmtAud(r.tax_aud)}</strong></td>
          <td class="num">${r.prrt_aud > 0 ? fmtAud(r.prrt_aud) : '—'}</td>
          <td class="num cell-primary">${fmtDec(r.pm25_t, 1)} t</td>
          <td class="num ${r.benzene_kg >= 5000 ? 'cell-bad' : ''}">${fmtInt(r.benzene_kg)} kg</td>
        </tr>`;
      }
      return `<tr>
        <td><span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">ABN ${esc(r.abn)}</span></td>
        <td class="num cell-primary">${fmtAud(r.income_aud)}</td>
        <td class="num">${r.taxable_aud > 0 ? fmtAud(r.taxable_aud) : 'A$0'}</td>
        <td class="num ${zeroCls}"><strong>${r.tax_aud === 0 ? 'A$0' : fmtAud(r.tax_aud)}</strong></td>
        <td class="num">${r.prrt_aud > 0 ? fmtAud(r.prrt_aud) : '—'}</td>
        <td class="num">${fmtPct(r.eff_income_pct, 1)}</td>
      </tr>`;
    })
    .join('');
}

function bindSimpleSort(tableId, sortObj, onSort) {
  const ths = document.querySelectorAll(`#${tableId} thead th[data-sort]`);
  const paint = () => {
    ths.forEach((th) => {
      const base = th.dataset.label || th.textContent.replace(/[▲▼]\s*$/, '').trim();
      th.dataset.label = base;
      th.textContent = th.dataset.sort === sortObj.sortKey ? `${base} ${sortObj.sortDir === 'asc' ? '▲' : '▼'}` : base;
    });
  };
  ths.forEach((th) => {
    th.classList.add('is-sortable');
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (sortObj.sortKey === k) sortObj.sortDir = sortObj.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        sortObj.sortKey = k;
        sortObj.sortDir = th.dataset.defaultDir || 'desc';
      }
      paint();
      onSort();
    });
  });
  paint();
}

function renderSchools() {
  const tbody = document.getElementById('cl-sch-tbody');
  if (!tbody || !feeds.schools) return;
  const r = state.schRadius;
  const all = (feeds.schools.schools_within_15km || [])
    .filter((s) => (r === 5 ? s.n5 > 0 : r === 10 ? s.n10 > 0 : s.n15 > 0))
    .map((s) => {
      const pm25 = r === 5 ? s.pm25_5 : r === 10 ? s.pm25_10 : s.pm25_15;
      const so2 = r === 15 ? s.so2_15 : s.so2_10;
      const lead = r === 15 ? s.lead_15 : s.lead_10;
      const benz = r === 15 ? s.benzene_15 : s.benzene_10;
      return { ...s, pm25, so2, lead, benz, tox: lead + benz };
    });

  const q = state.schSearch.trim().toLowerCase();
  const filtered = all.filter((s) => {
    if (state.schLga && s.lga !== state.schLga) return false;
    if (q && !`${s.name} ${s.suburb} ${s.lga} ${s.postcode} ${s.nearest_facility}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const sorted = sortBy(filtered, state.schSort.sortKey, state.schSort.sortDir);
  const totStudents = sorted.reduce((acc, s) => acc + (s.enrol || 0), 0);
  setText('cl-sch-count', `${fmtInt(sorted.length)} schools · ${fmtInt(totStudents)} students (≤${r} km)`);

  if (!sorted.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="color:var(--ink-muted)">No NSW public schools match this filter within ${r} km.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted
    .map((s) => {
      const toxParts = [];
      if (s.lead > 0) toxParts.push(`${fmtInt(s.lead)} kg Pb`);
      if (s.benz > 0) toxParts.push(`${s.benz >= 1000 ? `${fmtDec(s.benz / 1000, 1)} t` : `${fmtInt(s.benz)} kg`} Benz`);
      const icCls = s.icsea != null && s.icsea < 950 ? 'cell-bad' : '';
      return `<tr>
        <td>
          <span class="cell-primary">${esc(s.name)}</span>
          <span class="cell-sub">${esc(s.suburb)} (${esc(s.lga)}) · ${esc(s.level)} · nearest: ${esc(s.nearest_facility)}</span>
        </td>
        <td class="num cell-mono">${fmtInt(s.enrol)}</td>
        <td class="num cell-mono ${icCls}"><strong>${s.icsea != null ? fmtInt(s.icsea) : '—'}</strong></td>
        <td class="num cell-mono">${fmtDec(s.min_km, 1)} km</td>
        <td class="num cell-mono ${s.pm25 >= 150 ? 'cell-bad' : ''}"><strong>${fmtDec(s.pm25, 1)}</strong></td>
        <td class="num cell-mono">${s.so2 > 0 ? fmtInt(s.so2) : '—'}</td>
        <td class="num cell-mono">${toxParts.length ? esc(toxParts.join(' · ')) : '—'}</td>
      </tr>`;
    })
    .join('');
}

async function boot() {
  initTabs(document);
  bindSimpleSort('cl-crunch-table', state.crunchSort, renderCrunch);
  bindSimpleSort('cl-poll-table', state.pollSort, renderPollution);
  bindSimpleSort('cl-sec-table', state.secSort, renderSecrecy);
  bindSimpleSort('cl-sch-table', state.schSort, renderSchools);

  document.querySelectorAll('[data-sch-radius]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.schRadius = Number(btn.dataset.schRadius);
      document.querySelectorAll('[data-sch-radius]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderSchools();
    });
  });
  document.getElementById('cl-sch-search')?.addEventListener('input', (e) => {
    state.schSearch = e.target.value;
    renderSchools();
  });
  document.getElementById('cl-sch-lga')?.addEventListener('change', (e) => {
    state.schLga = e.target.value;
    renderSchools();
  });

  document.querySelectorAll('[data-radius]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.radiusKm = Number(btn.dataset.radius);
      document.querySelectorAll('[data-radius]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPollution();
    });
  });
  document.getElementById('cl-poll-search')?.addEventListener('input', (e) => {
    state.pollSearch = e.target.value;
    renderPollution();
  });
  document.getElementById('cl-poll-state')?.addEventListener('change', (e) => {
    state.pollState = e.target.value;
    renderPollution();
  });
  document.querySelectorAll('[data-sec-period]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.secPeriod = btn.dataset.secPeriod;
      document.querySelectorAll('[data-sec-period]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderSecrecy();
    });
  });
  document.getElementById('cl-sec-search')?.addEventListener('input', (e) => {
    state.secSearch = e.target.value;
    renderSecrecy();
  });
  document.querySelectorAll('[data-atoview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.atoView = btn.dataset.atoview;
      state.atoSort =
        state.atoView === 'contractors'
          ? { sortKey: 'contract_overrun_aud', sortDir: 'desc' }
          : state.atoView === 'polluters'
          ? { sortKey: 'pm25_t', sortDir: 'desc' }
          : state.atoView === 'top'
          ? { sortKey: 'tax_aud', sortDir: 'desc' }
          : { sortKey: 'income_aud', sortDir: 'desc' };
      document.querySelectorAll('[data-atoview]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderAtoHeader();
      renderAto();
    });
  });
  document.getElementById('cl-ato-search')?.addEventListener('input', (e) => {
    state.atoSearch = e.target.value;
    renderAto();
  });
  renderAtoHeader();

  try {
    const [oaic, spend, housing, health, env, ato, schools] = await Promise.all([
      fetchJson('foicommons/oaic_scorecard.json'),
      fetchJson('ausspend/ausspend_index.json'),
      fetchJson('aushousing/aushousing_index.json'),
      fetchJson('aushealth/aushealth_index.json'),
      fetchJson('ausenv/ausenv_index.json'),
      fetchJson('ausspend/ato_tax_index.json'),
      fetchJson('ausenv/nsw_schools_pollution.json').catch(() => null),
    ]);
    feeds.oaic = oaic;
    feeds.spend = spend;
    feeds.housing = housing;
    feeds.health = health;
    feeds.env = env;
    feeds.ato = ato;
    feeds.schools = schools;

    const states = [...new Set((health.hospitals || []).map((h) => h.state).filter(Boolean))].sort();
    const sel = document.getElementById('cl-poll-state');
    if (sel) sel.innerHTML = `<option value="">All states</option>` + states.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

    if (schools) {
      const lgas = [...new Set((schools.schools_within_15km || []).map((s) => s.lga).filter(Boolean))].sort();
      const lgaSel = document.getElementById('cl-sch-lga');
      if (lgaSel) lgaSel.innerHTML = `<option value="">All LGAs</option>` + lgas.map((l) => `<option value="${esc(l)}">${esc(l)}</option>`).join('');
    }

    renderCrunch();
    renderPollution();
    renderSecrecy();
    renderAto();
    renderSchools();

    const f1 = document.getElementById('cl-find-1');
    if (f1) f1.innerHTML = `<strong>Western Sydney</strong> queues <strong>12,537 backlog dwellings</strong> while Westmead Hospital runs at <strong>31% ED ≤4h</strong> (22.2h 90th-percentile stay) — driving a <strong>ρ = −0.52</strong> correlation across NSW.`;
    const f2 = document.getElementById('cl-find-2');
    if (f2) f2.innerHTML = `<strong>Mount Isa Base (1.1 km)</strong> and <strong>Port Pirie (1.9 km)</strong> each sit beside <strong>92+ tonnes/yr of industrial lead</strong>; <strong>Latrobe Regional</strong> sits near <strong>1,965 t PM2.5</strong>.`;
    const f3 = document.getElementById('cl-find-3');
    if (f3) f3.innerHTML = `<strong>Department of Defence</strong> accounts for <strong>72% of all AusTender blowouts (A$4.32B)</strong> while its public-interest FOI refusal rate surged to <strong>69.5% YTD</strong> across 19 donor-contractors.`;
  } catch (err) {
    const st = document.getElementById('cl-status');
    if (st) {
      st.classList.add('is-error');
      st.textContent = `Error loading live cross-dataset feeds: ${err.message}`;
    }
  }
}

/* ── 6. COUNCIL SQUEEZE (409 LGAs: MEDICARE BULK BILLING × NDIS × VIC POKIES) ── */
let squeezeData = null;
const squeezeState = {
  mode: 'all',
  search: '',
  sortKey: 'desert_score',
  sortDir: 'desc',
};

function renderSqueeze() {
  const tbody = document.getElementById('cl-sq-tbody');
  if (!tbody) return;
  if (!squeezeData) {
    tbody.innerHTML = '<tr><td colspan="6" style="color:var(--ink-muted)">Loading 409-council cross-join…</td></tr>';
    return;
  }
  let rows = squeezeState.mode === 'vic' ? squeezeData.vic_triple || [] : squeezeData.councils || [];
  if (squeezeState.mode === 'deserts') rows = rows.filter((r) => r.regime === 'Double Access Desert');
  else if (squeezeState.mode === 'growth') rows = rows.filter((r) => r.regime === 'High-Growth Outer Corridor');

  const q = squeezeState.search.trim().toLowerCase();
  if (q) rows = rows.filter((r) => `${r.lga} ${r.state} ${r.ndis_district || ''} ${r.regime}`.toLowerCase().includes(q));

  const sorted = sortBy(rows, squeezeState.sortKey, squeezeState.sortDir);
  setText('cl-sq-count', `Showing ${fmtInt(Math.min(sorted.length, 250))} of ${fmtInt(rows.length)} joined councils`);

  if (!sorted.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="color:var(--ink-muted)">No councils match this filter.</td></tr>';
    return;
  }

  tbody.innerHTML = sorted
    .slice(0, 250)
    .map((c) => {
      const regCol = c.regime === 'Double Access Desert' ? '#96281B' : c.regime === 'High-Growth Outer Corridor' ? '#C47D2C' : '#586B85';
      return `<tr>
        <td>
          <span class="cell-primary">${esc(c.lga)} (${esc(c.state)})</span>
          <span class="cell-sub"><span style="color:${regCol};font-weight:600">${esc(c.regime)}</span> · ${esc(c.ndis_district || '')}</span>
        </td>
        <td class="num cell-mono" style="${c.bb_rate_pct < 75 ? 'color:var(--bad);font-weight:700' : ''}">${fmtPct(c.bb_rate_pct, 1)}</td>
        <td class="num cell-mono" style="${c.ndis_util_pct != null && c.ndis_util_pct <= 70 ? 'color:var(--bad);font-weight:700' : ''}">${c.ndis_util_pct != null ? fmtPct(c.ndis_util_pct, 0) : '—'}</td>
        <td class="num cell-mono" style="${c.ndis_growth_5yr_pct >= 70 ? 'color:var(--bad);font-weight:700' : ''}">${c.ndis_growth_5yr_pct != null ? `+${c.ndis_growth_5yr_pct.toFixed(1)}%` : '—'}</td>
        <td class="num cell-mono">${fmtInt(c.ndis_participants)}</td>
        <td class="num cell-mono" style="${c.pokies_loss_aud >= 90e6 ? 'color:var(--bad);font-weight:700' : 'color:var(--ink-muted)'}">${c.pokies_loss_aud ? fmtAud(c.pokies_loss_aud) : '—'}</td>
      </tr>`;
    })
    .join('');
}

/* ── 7. ALL-AUSTRALIA SCHOOLS 2026 (9,784 SCHOOLS) × NPI POLLUTION & ICSEA SEGREGATION ── */
let natSchData = null;
const natSchState = {
  stateFilter: 'ALL',
  sectorFilter: 'ALL',
  search: '',
  sortKey: 'pm25_10km_t',
  sortDir: 'desc',
};

function renderNatSchools() {
  const tbody = document.getElementById('cl-ns-tbody');
  if (!tbody) return;
  if (!natSchData) {
    tbody.innerHTML = '<tr><td colspan="6" style="color:var(--ink-muted)">Loading ACARA 2026 National Schools dataset…</td></tr>';
    return;
  }
  let rows = natSchData.exposed_schools || [];
  if (natSchState.stateFilter !== 'ALL') rows = rows.filter((r) => r.state === natSchState.stateFilter);
  if (natSchState.sectorFilter !== 'ALL') rows = rows.filter((r) => r.sector === natSchState.sectorFilter);
  const q = natSchState.search.trim().toLowerCase();
  if (q) rows = rows.filter((r) => `${r.name} ${r.suburb} ${r.state} ${r.lga} ${r.nearest_fac} ${r.sector}`.toLowerCase().includes(q));

  const sorted = sortBy(rows, natSchState.sortKey, natSchState.sortDir);
  setText('cl-ns-count', `Showing ${fmtInt(Math.min(sorted.length, 250))} of ${fmtInt(rows.length)} exposed schools (Top 350 nationally)`);

  if (!sorted.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="color:var(--ink-muted)">No exposed schools match this filter.</td></tr>';
    return;
  }

  tbody.innerHTML = sorted
    .slice(0, 250)
    .map((s) => `<tr>
      <td>
        <span class="cell-primary">${esc(s.name)} (${esc(s.state)})</span>
        <span class="cell-sub">${esc(s.sector)} · ${esc(s.suburb)} (${esc(s.lga)}) · ${esc(s.nearest_fac)} (${s.nearest_km} km)</span>
      </td>
      <td class="num cell-mono">${fmtInt(s.enrol)}</td>
      <td class="num cell-mono" style="${s.icsea != null && s.icsea < 900 ? 'color:var(--bad);font-weight:700' : ''}">${s.icsea != null ? fmtInt(s.icsea) : '—'}</td>
      <td class="num cell-mono">${s.nearest_km != null ? `${s.nearest_km.toFixed(1)} km` : '—'}</td>
      <td class="num cell-mono"><strong>${s.pm25_10km_t.toFixed(1)} t</strong></td>
      <td class="num cell-mono" style="${s.lead_10km_kg >= 1000 ? 'color:var(--bad);font-weight:700' : 'color:var(--ink-muted)'}">${s.lead_10km_kg >= 1000 ? `${(s.lead_10km_kg / 1000).toFixed(1)} t Pb` : `${fmtInt(Math.round(s.lead_10km_kg))} kg`}</td>
    </tr>`)
    .join('');
}

/* ── 8. 5-PILLAR SEIFA WELL-BEING INEQUALITY ATLAS ── */
let atlasData = null;

/* ── 9. NSW BOCSAR & VIC CSA FAMILY VIOLENCE × DISADVANTAGE & WELFARE ── */
let safetyData = null;
const safetyState = {
  jurisdiction: 'nsw', // 'nsw' | 'vic'
  search: '',
  sortKey: 'rate',
  sortDir: 'desc',
};

function renderSafety() {
  const tbody = document.getElementById('cl-fv-tbody');
  const thead = document.getElementById('cl-fv-thead');
  if (!tbody || !thead || !safetyData) return;
  const isNsw = safetyState.jurisdiction === 'nsw';
  const raw = isNsw ? (safetyData.nsw?.lgas || []) : (safetyData.vic?.lgas || []);
  const q = safetyState.search.trim().toLowerCase();

  const rows = raw
    .filter((r) => (isNsw ? r.rate_2526 != null : r.rate_2026 != null))
    .map((r) => ({
      lga: r.lga,
      pop: r.pop || 0,
      decile: r.decile || 0,
      rate: isNsw ? r.rate_2526 : r.rate_2026,
      cnt: isNsw ? r.count_2526 : r.count_2026,
      trendVal: isNsw ? (typeof r.trend_5y_pa === 'number' ? r.trend_5y_pa : -999) : (r.chg_4y_pct ?? -999),
      trendLbl: isNsw
        ? (typeof r.trend_5y_pa === 'number' ? `${r.trend_5y_pa >= 0 ? '+' : ''}${fmtDec(r.trend_5y_pa, 1)}%/yr` : String(r.trend_5y_pa || 'Stable'))
        : (r.chg_4y_pct != null ? `${r.chg_4y_pct >= 0 ? '+' : ''}${fmtDec(r.chg_4y_pct, 1)}%` : '—'),
      cra_pct: r.cra_pct ?? -1,
      js_pct: r.js_pct ?? -1,
      extraVal: isNsw ? (r.ratio_nsw ?? 0) : (r.child_afm_2026 ?? 0),
      extraLbl: isNsw ? `${fmtDec(r.ratio_nsw || 0, 2)}× NSW` : `${fmtInt(r.child_afm_2026 || 0)} kids`,
      pok_pc: r.pok_pc,
    }))
    .filter((r) => !q || r.lga.toLowerCase().includes(q));

  thead.innerHTML = `<tr>
    <th data-sort="lga" data-default-dir="asc" data-tip="Local Government Area matched to ABS SEIFA 2021 population (plus Victorian VGCCC pokies loss per resident where applicable).">Council (LGA)</th>
    <th class="num" data-sort="decile" data-default-dir="asc" data-tip="ABS SEIFA 2021 IRSD national decile (D1 = most disadvantaged 10% of councils, D10 = most advantaged 10%).">SEIFA</th>
    <th class="num" data-sort="rate" data-tip="${isNsw ? 'NSW BOCSAR recorded criminal domestic-violence-related assaults per 100,000 residents (FY 2025–26). Do not compare raw rates directly to Victoria.' : 'Crime Statistics Agency Victoria police-attended family violence incidents per 100,000 residents (YE June 2026; includes non-criminal callouts). Do not compare raw rates directly to NSW.'}">${isNsw ? 'DV Assault / 100k' : 'Family Inc / 100k'}</th>
    <th class="num" data-sort="cnt" data-tip="${isNsw ? 'Total recorded criminal DV assault incidents in FY 2025–26 (NSW BOCSAR).' : 'Total police-attended family violence incidents in Year Ending June 2026 (VIC CSA).'}">Incidents (FY26)</th>
    <th class="num" data-sort="trendVal" data-tip="${isNsw ? 'Official BOCSAR 5-year statistically significant annual average percentage change (Kendall tau-b, p < 0.05).' : 'Percentage change in annual Victoria Police family incidents over 4 years (YE June 2022 to YE June 2026).'}">${isNsw ? '5-Yr Trend (p.a.)' : '4-Yr Change'}</th>
    <th class="num" data-sort="cra_pct" data-tip="Share of usual residents receiving DSS Commonwealth Rent Assistance (Sep 2026) — a direct indicator of local rental hardship.">Rent Assist %</th>
    <th class="num" data-sort="extraVal" data-tip="${isNsw ? 'Council DV assault rate divided by the NSW state average (458.1 / 100k). Above 2.0× means more than double the NSW rate.' : 'Number of children aged 0–17 directly recorded as Affected Family Members in FY 2025–26 (VIC CSA Table 02).'}">${isNsw ? 'Ratio to NSW' : 'Children 0–17'}</th>
  </tr>`;
  const tbl = document.getElementById('cl-fv-table');
  if (tbl) bindSortHeaders(tbl, safetyState, () => renderSafety());

  const sorted = sortBy(rows, safetyState.sortKey, safetyState.sortDir);
  setText('cl-fv-count', `${fmtInt(sorted.length)} ${isNsw ? 'NSW' : 'VIC'} councils`);

  tbody.innerHTML = sorted
    .map((r) => {
      const rateHot = isNsw ? r.rate >= 900 : r.rate >= 2400;
      const trendHot = isNsw ? r.trendVal >= 8 : r.trendVal >= 20;
      return `<tr>
        <td><span class="cell-primary">${esc(r.lga)}</span><span class="cell-sub">Pop ${fmtInt(r.pop)}${r.pok_pc != null ? ` · Pokies ${fmtAud(r.pok_pc)}/res` : ''}</span></td>
        <td class="num cell-mono">${r.decile ? `D${r.decile}` : '—'}</td>
        <td class="num cell-mono" style="${rateHot ? 'color:var(--bad);font-weight:700' : ''}"><strong>${fmtDec(r.rate, 1)}</strong></td>
        <td class="num cell-mono">${fmtInt(r.cnt)}</td>
        <td class="num cell-mono" style="${trendHot ? 'color:var(--bad);font-weight:700' : ''}">${esc(r.trendLbl)}</td>
        <td class="num cell-mono">${r.cra_pct >= 0 ? `${fmtDec(r.cra_pct, 1)}%` : '—'}</td>
        <td class="num cell-mono">${esc(r.extraLbl)}</td>
      </tr>`;
    })
    .join('');
}

function renderAtlas() {
  const tbody = document.getElementById('cl-ineq-tbody');
  if (!tbody || !atlasData?.deciles) return;
  const d = atlasData.deciles;
  const rows = [];
  for (let i = 0; i < 10; i++) {
    const dec = i + 1;
    const bond = d.nsw_bonds_poa?.[i];
    const pok = d.pokies_vic?.[i];
    const nd = d.ndis_lga?.[i];
    const bb = d.bulk_billing_lga?.[i];
    const pol = d.pollution_sa2?.[i];
    const tag = dec === 1 ? ' (Most Disadvantaged)' : dec === 10 ? ' (Most Advantaged)' : '';
    rows.push(`<tr>
      <td><span class="cell-primary">Decile ${dec}${tag}</span></td>
      <td class="num cell-mono" style="${(bond?.median_bond_claim_pct || 0) >= 40 ? 'color:var(--bad);font-weight:700' : ''}">${bond?.median_bond_claim_pct != null ? fmtPct(bond.median_bond_claim_pct, 1) : '—'}</td>
      <td class="num cell-mono" style="${(pok?.loss_per_resident || 0) >= 600 ? 'color:var(--bad);font-weight:700' : ''}">${pok?.loss_per_resident != null ? `${fmtAud(pok.loss_per_resident)}/yr` : '—'}</td>
      <td class="num cell-mono">${nd?.ndis_rate_pct != null ? `${nd.ndis_rate_pct.toFixed(2)}%` : '—'}</td>
      <td class="num cell-mono" style="${(nd?.avg_util_pct || 100) <= 69 ? 'color:var(--bad);font-weight:700' : ''}">${nd?.avg_util_pct != null ? fmtPct(nd.avg_util_pct, 1) : '—'}</td>
      <td class="num cell-mono" style="${(bb?.median_bb_pct || 0) >= 92 ? 'color:var(--good);font-weight:700' : ''}">${bb?.median_bb_pct != null ? fmtPct(bb.median_bb_pct, 1) : '—'}</td>
      <td class="num cell-mono" style="color:var(--ink-muted)">${pol?.deaths_per_100k_all != null ? `${pol.deaths_per_100k_all.toFixed(2)}/100k` : '—'}</td>
    </tr>`);
  }
  tbody.innerHTML = rows.join('');
}

/* ── 10. BITRE AUSTRALIAN ROAD TRAUMA (OCT 2026) × SEIFA & VISION ZERO ── */
let roadsData = null;
const roadsState = {
  stateFilter: 'ALL',
  search: '',
  sortKey: 'rate_100k',
  sortDir: 'desc',
};

function renderRoads() {
  const tbody = document.getElementById('cl-rd-tbody');
  if (!tbody || !roadsData) return;
  const q = roadsState.search.trim().toLowerCase();
  const rows = (roadsData.lgas || []).filter((r) => {
    if (roadsState.stateFilter !== 'ALL' && r.state !== roadsState.stateFilter) return false;
    if (q && !`${r.lga} ${r.state} ${r.remoteness}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const sorted = sortBy(rows, roadsState.sortKey, roadsState.sortDir);
  setText('cl-rd-count', `Showing ${fmtInt(Math.min(200, sorted.length))} of ${fmtInt(sorted.length)} councils (5-yr BITRE window)`);
  tbody.innerHTML = sorted
    .slice(0, 200)
    .map((r) => `<tr>
      <td>
        <span class="cell-primary">${esc(r.lga)} (${esc(r.state)})</span>
        <span class="cell-sub">Pop ${fmtInt(r.pop)} · ${esc(r.remoteness)} · Med age ${r.med_age != null ? fmtDec(r.med_age, 0) + 'y' : '—'}</span>
      </td>
      <td class="num cell-mono">${r.decile ? `D${r.decile}` : '—'}</td>
      <td class="num cell-mono" style="${r.rate_100k >= 12 ? 'color:var(--bad);font-weight:700' : r.rate_100k <= 3.2 ? 'color:var(--good);font-weight:700' : ''}"><strong>${fmtDec(r.rate_100k, 1)}</strong></td>
      <td class="num cell-mono">${fmtInt(r.deaths_5y)}</td>
      <td class="num cell-mono">${fmtInt(Math.round(r.yll_yr))}</td>
      <td class="num cell-mono">${fmtPct(r.high_spd_pct, 0)}</td>
      <td class="num cell-mono">${fmtPct(r.truck_pct, 0)}</td>
    </tr>`)
    .join('');
}

async function bootExtraCrosslinks() {
  document.querySelectorAll('[data-sq-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.sqMode;
      squeezeState.mode = m;
      if (m === 'growth') {
        squeezeState.sortKey = 'ndis_growth_5yr_pct';
        squeezeState.sortDir = 'desc';
      } else if (m === 'vic') {
        squeezeState.sortKey = 'pokies_loss_aud';
        squeezeState.sortDir = 'desc';
      } else {
        squeezeState.sortKey = 'desert_score';
        squeezeState.sortDir = 'desc';
      }
      document.querySelectorAll('[data-sq-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderSqueeze();
    });
  });
  document.getElementById('cl-sq-search')?.addEventListener('input', (e) => {
    squeezeState.search = e.target.value;
    renderSqueeze();
  });
  const sqTbl = document.getElementById('cl-sq-table');
  if (sqTbl) bindSortHeaders(sqTbl, squeezeState, () => renderSqueeze());

  document.getElementById('cl-ns-search')?.addEventListener('input', (e) => {
    natSchState.search = e.target.value;
    renderNatSchools();
  });
  document.getElementById('cl-ns-state')?.addEventListener('change', (e) => {
    natSchState.stateFilter = e.target.value;
    renderNatSchools();
  });
  document.getElementById('cl-ns-sector')?.addEventListener('change', (e) => {
    natSchState.sectorFilter = e.target.value;
    renderNatSchools();
  });
  const nsTbl = document.getElementById('cl-ns-table');
  if (nsTbl) bindSortHeaders(nsTbl, natSchState, () => renderNatSchools());

  document.querySelectorAll('[data-fv-state]').forEach((btn) => {
    btn.addEventListener('click', () => {
      safetyState.jurisdiction = btn.dataset.fvState;
      safetyState.sortKey = 'rate';
      safetyState.sortDir = 'desc';
      document.querySelectorAll('[data-fv-state]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderSafety();
    });
  });
  document.getElementById('cl-fv-search')?.addEventListener('input', (e) => {
    safetyState.search = e.target.value;
    renderSafety();
  });

  document.getElementById('cl-rd-search')?.addEventListener('input', (e) => {
    roadsState.search = e.target.value;
    renderRoads();
  });
  document.getElementById('cl-rd-state')?.addEventListener('change', (e) => {
    roadsState.stateFilter = e.target.value;
    renderRoads();
  });
  const rdTbl = document.getElementById('cl-rd-table');
  if (rdTbl) bindSortHeaders(rdTbl, roadsState, () => renderRoads());

  const [sq, ns, at, fv, rd] = await Promise.all([
    fetchJson('aushealth/council_squeeze_index.json').catch(() => null),
    fetchJson('ausenv/national_schools_2026.json').catch(() => null),
    fetchJson('aushealth/wellbeing_inequality_atlas.json').catch(() => null),
    fetchJson('aushealth/family_violence_jun2026.json').catch(() => null),
    fetchJson('aushealth/bitre_road_deaths.json').catch(() => null),
  ]);
  squeezeData = sq;
  natSchData = ns;
  atlasData = at;
  safetyData = fv;
  roadsData = rd;

  if (rd?.summary) {
    const s = rd.summary;
    setText('kpi-rd-12m', fmtInt(s.deaths_12m));
    setText('kpi-rd-12m-sub', `Trailing 12m to ${rd.period_end} (${s.au_rate_100k}/100k · ${s.yoy_pct >= 0 ? '+' : ''}${s.yoy_pct}% YoY)`);
    setText('kpi-rd-yll', `${fmtInt(s.yll_12m_total)} yrs`);
    setText('kpi-rd-yll-sub', `Years of Life Lost/yr (median victim age ${s.median_age_12m} · ${s.mean_yll_per_death} QLARs/death)`);
    setText('kpi-rd-gap', `${s.seifa_q1_vs_q5_ratio}×`);
    setText('kpi-rd-gap-sub', `SEIFA Dec 1–2 (${s.seifa_q1_rate}) vs Dec 9–10 (${s.seifa_q5_rate}/100k) · ρ = ${s.seifa_rho}`);
    setText('kpi-rd-vz', `${fmtInt(s.lives_saved_swe)} / yr`);
    setText('kpi-rd-vz-sub', `Lives saved at Sweden’s 3.1/100k rate (${fmtInt(s.qlars_saved_swe)} QLARs/yr)`);
    renderRoads();
  }

  if (fv?.nsw?.total && fv?.vic?.total && fv?.correlations) {
    const nt = fv.nsw.total;
    const vt = fv.vic.total;
    const c = fv.correlations;
    setText('kpi-fv-nsw', fmtInt(nt.count_2526));
    setText('kpi-fv-nsw-sub', `NSW BOCSAR DV assaults (+${nt.chg_10y_pct}% in 10 yrs · ${nt.rate_2526}/100k)`);
    setText('kpi-fv-vic', fmtInt(vt.count_2026));
    setText('kpi-fv-vic-sub', `VIC CSA police family incidents (+${vt.chg_4y_pct}% in 4 yrs · ${fmtInt(vt.child_afm_2026)} kids 0–17)`);
    setText('kpi-fv-rho', `ρ = ${c.vic_seifa_rho} / ${c.nsw_seifa_rho}`);
    setText('kpi-fv-rho-sub', `VIC & NSW correlation with ABS SEIFA disadvantage`);
    setText('kpi-fv-dss', `ρ = +${c.nsw_js_rho} / +${c.vic_cra_rho}`);
    setText('kpi-fv-dss-sub', `NSW JobSeeker % & VIC Rent Assistance % overlap`);
    renderSafety();
  }

  if (at?.summary) {
    const s = at.summary;
    setText('kpi-in-bond', `${fmtPct(s.bond_q1_claim_pct, 1)} vs ${fmtPct(s.bond_q5_claim_pct, 1)}`);
    setText('kpi-in-bond-sub', `NSW Dec 1–2 vs Dec 9–10 bond claims (ρ = ${s.rho_bond_claim})`);
    setText('kpi-in-pok', `${fmtAud(s.pokies_q1_per_res)} vs ${fmtAud(s.pokies_q5_per_res)}`);
    setText('kpi-in-pok-sub', `VIC Dec 2 vs Dec 9–10 pokies/resident (${s.pokies_q1_vs_q5_ratio}×)`);
    setText('kpi-in-ndis', `${s.ndis_q1_rate_pct}% / ${s.ndis_q1_util_pct}%`);
    setText('kpi-in-ndis-sub', `Dec 1–2 higher need (${s.ndis_q1_vs_q5_ratio}×) yet lower util vs Dec 9–10 (${s.ndis_q5_util_pct}%)`);
    setText('kpi-in-bb', `${fmtPct(s.bb_q1_pct, 1)} vs ${fmtPct(s.bb_q5_pct, 1)}`);
    setText('kpi-in-bb-sub', `Medicare GP bulk billing progressive safety net (ρ = ${s.rho_bb})`);
    renderAtlas();
  }

  if (sq?.summary) {
    const s = sq.summary;
    setText('kpi-sq-n', fmtInt(s.councils_joined));
    setText('kpi-sq-n-sub', `${fmtInt(s.vic_triple_joined)} VIC triple-joined w/ pokies`);
    setText('kpi-sq-des', `${fmtInt(s.double_desert_count)} LGAs`);
    setText('kpi-sq-des-sub', `${fmtInt(s.double_desert_ndis_ppl)} NDIS ppl (<75% BB & ≤71% util)`);
    setText('kpi-sq-grw', `${fmtInt(s.growth_corridor_count)} LGAs`);
    setText('kpi-sq-grw-sub', `${fmtInt(s.growth_corridor_ndis_ppl)} NDIS ppl (+65–125% 5yr)`);
    setText('kpi-sq-rho', `ρ = +${s.rho_vic_pokies_vs_ndis_growth.toFixed(2)}`);
    setText('kpi-sq-rho-sub', `VIC pokies/EGM vs 5-yr NDIS growth`);
    renderSqueeze();
  }
  if (ns?.summary) {
    const s = ns.summary;
    setText('kpi-ns-exp', fmtInt(s.exposed10_students));
    setText('kpi-ns-exp-sub', `${fmtInt(s.exposed10_schools)} schools within 10 km (${fmtInt(s.exposed5_students)} within 5 km)`);
    setText('kpi-ns-gap', `${s.icsea_exposure_ratio}×`);
    setText('kpi-ns-gap-sub', `ICSEA <900 (${fmtPct(s.icsea_low_exposed_pct, 1)}) vs 1100+ (${fmtPct(s.icsea_high_exposed_pct, 1)})`);
    setText('kpi-ns-gov', fmtPct(s.gov_share_bot_sea_pct, 1));
    setText('kpi-ns-gov-sub', `Bottom-SEA & ${fmtPct(s.gov_share_indig_pct, 1)} Indigenous kids in Gov schools`);
    setText('kpi-ns-tot', fmtInt(s.total_schools));
    setText('kpi-ns-tot-sub', `${(s.total_students / 1e6).toFixed(2)}M Australian students (ACARA 2026)`);
    renderNatSchools();
  }
}

boot();
bootExtraCrosslinks();
