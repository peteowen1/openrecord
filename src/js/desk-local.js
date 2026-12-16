/* Public Figures — My Local Record: Unified 519-Council Community Well-Being Dossier + Interactive Map */
import { esc, fetchJson, fmtInt, fmtDec, fmtAud, fmtPct, setText } from './core.js';

let dossier = null;
let selectedKey = null;
let compareKey = null;

// Interactive Australia Map handles (Leaflet)
let localMap = null;
let baseTileLayer = null;
let labelTileLayer = null;
let markersLayer = null;
let highlightLayer = null;
let mapMetric = 'seifa'; // 'seifa' | 'cra' | 'bb' | 'ndis_u' | 'ed' | 'fv' | 'rd'

const ZOOM_PRESETS = {
  all: { center: [-27.8, 134.5], zoom: 4 },
  nsw: { center: [-33.6, 150.6], zoom: 7 },
  vic: { center: [-37.6, 144.9], zoom: 7 },
  qld: { center: [-26.8, 152.5], zoom: 7 },
  sa: { center: [-34.2, 138.4], zoom: 7 },
  wa: { center: [-31.9, 116.0], zoom: 7 },
  tas_nt: { center: [-42.0, 146.6], zoom: 7 },
};

const METRIC_META = {
  seifa: {
    label: 'ABS SEIFA Disadvantage (Decile 1–10)',
    legend: [
      ['#96281B', 'Dec 1–2 (Most Disadv.)'],
      ['#C85A32', 'Dec 3–4'],
      ['#D9A441', 'Dec 5–6'],
      ['#586B85', 'Dec 7–8'],
      ['#1F6B4E', 'Dec 9–10 (Most Adv.)'],
    ],
    color: (c) => (!c.decile ? '#9A9386' : c.decile <= 2 ? '#96281B' : c.decile <= 4 ? '#C85A32' : c.decile <= 6 ? '#D9A441' : c.decile <= 8 ? '#586B85' : '#1F6B4E'),
    valText: (c) => (c.decile ? `SEIFA Decile ${c.decile}/10 (IRSD ${fmtDec(c.irsd, 0)})` : 'SEIFA unranked'),
  },
  cra: {
    label: 'DSS Rent Assistance (% of Residents, Sep 2026)',
    legend: [
      ['#1F6B4E', '< 4%'],
      ['#586B85', '4–6.5%'],
      ['#D9A441', '6.5–9%'],
      ['#C85A32', '9–11.5%'],
      ['#96281B', '11.5%+'],
    ],
    color: (c) => (c.cra_pct == null ? '#9A9386' : c.cra_pct >= 11.5 ? '#96281B' : c.cra_pct >= 9.0 ? '#C85A32' : c.cra_pct >= 6.5 ? '#D9A441' : c.cra_pct >= 4.0 ? '#586B85' : '#1F6B4E'),
    valText: (c) => (c.cra_pct != null ? `${fmtDec(c.cra_pct, 1)}% CRA (${fmtInt(c.cra || 0)} ppl) · JS ${fmtDec(c.js_pct || 0, 1)}%` : 'DSS not mapped'),
  },
  bb: {
    label: 'AIHW Medicare GP Bulk Billing (%, Oct 2026)',
    legend: [
      ['#96281B', '< 72%'],
      ['#C85A32', '72–80%'],
      ['#D9A441', '80–88%'],
      ['#586B85', '88–94%'],
      ['#1F6B4E', '94%+'],
    ],
    color: (c) => (c.bb == null ? '#9A9386' : c.bb < 72 ? '#96281B' : c.bb < 80 ? '#C85A32' : c.bb < 88 ? '#D9A441' : c.bb < 94 ? '#586B85' : '#1F6B4E'),
    valText: (c) => (c.bb != null ? `${fmtPct(c.bb, 1)} bulk billed` : 'Not in AIHW LGA table'),
  },
  ndis_u: {
    label: 'NDIS Plan Budget Utilisation (%, Sep 2026)',
    legend: [
      ['#96281B', '≤ 67% (Thin Market)'],
      ['#C85A32', '68–71%'],
      ['#D9A441', '72–74%'],
      ['#586B85', '75–77%'],
      ['#1F6B4E', '78%+'],
    ],
    color: (c) => (c.ndis_u == null ? '#9A9386' : c.ndis_u <= 67 ? '#96281B' : c.ndis_u <= 71 ? '#C85A32' : c.ndis_u <= 74 ? '#D9A441' : c.ndis_u <= 77 ? '#586B85' : '#1F6B4E'),
    valText: (c) => (c.ndis_u != null ? `${fmtPct(c.ndis_u, 0)} util · ${fmtDec(c.ndis_pct || 0, 2)}% pop on NDIS` : 'Below NDIA LGA threshold'),
  },
  ed: {
    label: 'Nearest Public Hospital ED ≤ 4h (%)',
    legend: [
      ['#96281B', '< 50%'],
      ['#C85A32', '50–62%'],
      ['#D9A441', '62–72%'],
      ['#586B85', '72–82%'],
      ['#1F6B4E', '82%+'],
    ],
    color: (c) => (c.h_ed4h == null ? '#9A9386' : c.h_ed4h < 50 ? '#96281B' : c.h_ed4h < 62 ? '#C85A32' : c.h_ed4h < 72 ? '#D9A441' : c.h_ed4h < 82 ? '#586B85' : '#1F6B4E'),
    valText: (c) => (c.h_ed4h != null ? `${c.h_ed4h}% ED ≤4h · ${c.h_name} (${c.h_km} km)` : 'No ED hospital within 250 km'),
  },
  fv: {
    label: 'Family & Domestic Violence Rate (NSW BOCSAR & VIC CSA, Within-State Tiers)',
    legend: [
      ['#1F6B4E', 'Low (< 0.7× state)'],
      ['#586B85', '0.7–1.0× state'],
      ['#D9A441', '1.0–1.5× state'],
      ['#C85A32', '1.5–2.2× state'],
      ['#96281B', '2.2×+ state rate'],
    ],
    color: (c) => {
      if (c.fv_rate == null) return '#C9C2B6';
      const base = c.fv_type === 'nsw_dv' ? 458.1 : 1423.5;
      const r = c.fv_rate / base;
      return r >= 2.2 ? '#96281B' : r >= 1.5 ? '#C85A32' : r >= 1.0 ? '#D9A441' : r >= 0.7 ? '#586B85' : '#1F6B4E';
    },
    valText: (c) => {
      if (c.fv_rate == null) return 'Only NSW & VIC LGA tables loaded';
      const lbl = c.fv_type === 'nsw_dv' ? 'NSW DV assaults/100k' : 'VIC family incidents/100k';
      return `${fmtDec(c.fv_rate, 1)} ${lbl} (${fmtInt(c.fv_cnt)} inc)`;
    },
  },
  rd: {
    label: 'BITRE Road Deaths (Annualised / 100k, 5-Yr to Oct 2026)',
    legend: [
      ['#1F6B4E', '≤ 3.2 (UK/Sweden Vision Zero)'],
      ['#586B85', '3.3–5.5'],
      ['#D9A441', '5.6–9.0'],
      ['#C85A32', '9.1–15.0'],
      ['#96281B', '15.0+ / 100k'],
    ],
    color: (c) => (c.rd_rate == null ? '#C9C2B6' : c.rd_rate >= 15 ? '#96281B' : c.rd_rate >= 9.1 ? '#C85A32' : c.rd_rate >= 5.6 ? '#D9A441' : c.rd_rate >= 3.3 ? '#586B85' : '#1F6B4E'),
    valText: (c) => (c.rd_rate != null ? `${fmtDec(c.rd_rate, 1)}/100k (${fmtInt(c.rd_5y)} deaths in 5y · ~${fmtInt(c.rd_yll)} YLL/yr)` : '0 recorded or pop <2k'),
  },
  bat: {
    label: 'CER Federal Home Battery Subsidy (A$ / Resident, Jul 2025 – Oct 2026)',
    legend: [
      ['#96281B', '< A$80/res'],
      ['#C85A32', 'A$80–150'],
      ['#D9A441', 'A$150–230'],
      ['#586B85', 'A$230–340'],
      ['#1F6B4E', 'A$340+/res'],
    ],
    color: (c) => (c.bat_sub == null ? '#C9C2B6' : c.bat_sub >= 340 ? '#1F6B4E' : c.bat_sub >= 230 ? '#586B85' : c.bat_sub >= 150 ? '#D9A441' : c.bat_sub >= 80 ? '#C85A32' : '#96281B'),
    valText: (c) => (c.bat_sub != null ? `A$${fmtInt(Math.round(c.bat_sub))}/res (${fmtInt(c.bat_n || 0)} batts · ${fmtDec(c.sol_1k || 0, 0)} solar/1k)` : 'CER postcode not mapped'),
  },
};

function councilKey(c) {
  return `${c.state}|${c.lga}`;
}

function decileBadge(dec) {
  if (!dec) return '—';
  const col = dec <= 2 ? '#96281B' : dec <= 4 ? '#B84B28' : dec <= 7 ? '#586B85' : '#1F6B4E';
  const lbl = dec <= 2 ? 'Most Disadvantaged' : dec <= 4 ? 'Lower SEIFA' : dec <= 7 ? 'Middle SEIFA' : 'Most Advantaged';
  return `<span style="display:inline-block;padding:0.14rem 0.5rem;font-family:var(--font-meta);font-size:0.74rem;font-weight:700;color:#fff;background:${col};">Decile ${dec}/10 · ${lbl}</span>`;
}

function applyBasemap() {
  if (!localMap || !window.L) return;
  const L = window.L;
  const dark = document.documentElement.dataset.theme === 'dark';
  const baseUrl = dark
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
  const refUrl = dark
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
    : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

  if (baseTileLayer) localMap.removeLayer(baseTileLayer);
  if (labelTileLayer) localMap.removeLayer(labelTileLayer);

  baseTileLayer = L.tileLayer(baseUrl, { maxZoom: 14, keepBuffer: 0, attribution: 'Tiles &copy; Esri' }).addTo(localMap);
  labelTileLayer = L.tileLayer(refUrl, { maxZoom: 14, pane: 'labelPane', opacity: 0.85, keepBuffer: 0, updateWhenZooming: false, updateWhenIdle: true }).addTo(localMap);
}

function renderMapLegend() {
  const el = document.getElementById('local-map-legend');
  if (!el) return;
  const meta = METRIC_META[mapMetric];
  const note = mapMetric === 'fv' ? '<span style="opacity:0.78"> · NSW BOCSAR criminal DV assaults &amp; VIC CSA police family incidents scored strictly within each state</span>' : '';
  el.innerHTML = `<span class="env-leg-group"><strong>${esc(meta.label)}:</strong> ${meta.legend
    .map(([col, lbl]) => `<span><span class="env-leg-swatch" style="background:${col}"></span>${esc(lbl)}</span>`)
    .join('')}${note}</span>`;
}

function highlightSelectedOnMap(c, pan = false) {
  if (!localMap || !highlightLayer || !window.L) return;
  highlightLayer.clearLayers();
  if (!c || c.lat == null || c.lon == null) return;
  const L = window.L;
  const r = Math.max(7, Math.min(14, 4.5 + Math.log10(Math.max(1000, c.pop || 5000)) * 1.4));
  L.circleMarker([c.lat, c.lon], {
    pane: 'highlightPane',
    radius: r + 3.5,
    color: '#132A4A',
    weight: 2.6,
    fillColor: '#132A4A',
    fillOpacity: 0.14,
    interactive: false,
  }).addTo(highlightLayer);
  if (pan) {
    const z = Math.max(localMap.getZoom(), 7);
    localMap.setView([c.lat, c.lon], z, { animate: false });
  }
}

function renderMapMarkers() {
  if (!localMap || !markersLayer || !dossier || !window.L) return;
  const L = window.L;
  markersLayer.clearLayers();
  const meta = METRIC_META[mapMetric];

  const sorted = [...dossier.councils]
    .filter((c) => c.lat != null && c.lon != null)
    .sort((a, b) => (b.pop || 0) - (a.pop || 0));

  for (const c of sorted) {
    const hasVal = mapMetric !== 'fv' || c.fv_rate != null;
    const baseR = Math.max(4.0, Math.min(11.5, 2.2 + Math.log10(Math.max(800, c.pop || 1000)) * 1.35));
    const col = meta.color(c);
    const m = L.circleMarker([c.lat, c.lon], {
      pane: 'markerPane',
      radius: hasVal ? baseR : 3.2,
      color: '#FAF7F0',
      weight: hasVal ? 1.0 : 0.5,
      fillColor: col,
      fillOpacity: hasVal ? 0.84 : 0.26,
    });
    m.bindTooltip(
      `<strong>${esc(c.lga)} (${esc(c.state)})</strong><br>${esc(meta.valText(c))}<br><span style="opacity:0.75">Pop ${fmtInt(c.pop)} · Click for 12-register report</span>`,
      { direction: 'top', offset: [0, -4], opacity: 0.96 }
    );
    m.on('click', () => {
      const inp = document.getElementById('local-search');
      if (inp) inp.value = c.lga;
      const matches = document.getElementById('local-matches');
      if (matches) matches.innerHTML = '';
      renderDossier(c, false);
      document.getElementById('local-report')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    m.addTo(markersLayer);
  }
  renderMapLegend();
  const active = dossier.councils.find((x) => councilKey(x) === selectedKey);
  if (active) highlightSelectedOnMap(active, false);
}

function initLocalMap() {
  const host = document.getElementById('local-council-map');
  if (!host || !window.L || localMap) return;
  const L = window.L;
  localMap = L.map(host, {
    center: ZOOM_PRESETS.all.center,
    zoom: ZOOM_PRESETS.all.zoom,
    minZoom: 3,
    maxZoom: 13,
    scrollWheelZoom: false,
    zoomAnimation: false,
    fadeAnimation: false,
    zoomControl: true,
  });
  if (localMap.attributionControl) localMap.attributionControl.setPrefix('Leaflet');

  localMap.createPane('markerPane');
  localMap.getPane('markerPane').style.zIndex = 415;
  localMap.createPane('labelPane');
  localMap.getPane('labelPane').style.zIndex = 425;
  localMap.getPane('labelPane').style.pointerEvents = 'none';
  localMap.createPane('highlightPane');
  localMap.getPane('highlightPane').style.zIndex = 440;
  localMap.getPane('highlightPane').style.pointerEvents = 'none';

  applyBasemap();
  markersLayer = L.layerGroup().addTo(localMap);
  highlightLayer = L.layerGroup().addTo(localMap);

  const obs = new MutationObserver(() => applyBasemap());
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  document.querySelectorAll('[data-local-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mapMetric = btn.dataset.localMetric;
      document.querySelectorAll('[data-local-metric]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderMapMarkers();
    });
  });

  document.querySelectorAll('[data-local-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = ZOOM_PRESETS[btn.dataset.localZoom];
      if (p) localMap.setView(p.center, p.zoom, { animate: false });
    });
  });
}

function renderDossier(c, panMap = false) {
  const host = document.getElementById('local-report');
  if (!host || !c) return;
  selectedKey = councilKey(c);
  highlightSelectedOnMap(c, panMap);

  // Sync URL query params (?lga=...&state=...&compare=...) without reloading
  try {
    const u = new URL(window.location.href);
    u.searchParams.set('lga', c.lga);
    u.searchParams.set('state', c.state);
    u.searchParams.delete('council');
    if (compareKey) {
      const cmpObj = (dossier?.councils || []).find((x) => councilKey(x) === compareKey);
      if (cmpObj && councilKey(cmpObj) !== selectedKey) {
        u.searchParams.set('compare', `${cmpObj.lga}|${cmpObj.state}`);
      } else {
        u.searchParams.delete('compare');
      }
    } else {
      u.searchParams.delete('compare');
    }
    window.history.replaceState({}, '', u.toString());
  } catch (_) {}

  const bbTone = c.bb != null ? (c.bb < 72 ? 'is-bad' : c.bb >= 88 ? 'is-good' : 'is-accent') : '';
  const utilTone = c.ndis_u != null ? (c.ndis_u <= 68 ? 'is-bad' : c.ndis_u >= 77 ? 'is-good' : '') : '';
  const schTone = (c.sch_kids || 0) > 0 ? 'is-bad' : 'is-good';
  const pokTone = (c.pok_pc || 0) >= 600 ? 'is-bad' : (c.pok_pc || 0) > 0 ? 'is-accent' : '';
  const edTone = c.h_ed4h != null ? (c.h_ed4h < 55 ? 'is-bad' : c.h_ed4h >= 75 ? 'is-good' : 'is-accent') : '';
  const jsTone = (c.js_pct || 0) >= 6.0 ? 'is-bad' : '';
  const fvBase = c.fv_type === 'nsw_dv' ? 458.1 : 1423.5;
  const fvRatio = c.fv_rate != null ? c.fv_rate / fvBase : null;
  const fvTone = fvRatio != null ? (fvRatio >= 1.5 ? 'is-bad' : fvRatio <= 0.75 ? 'is-good' : 'is-accent') : '';

  // Build plain-English flags for this community
  const flags = [];
  if (c.fv_rate != null && fvRatio >= 1.5) {
    const lbl = c.fv_type === 'nsw_dv' ? 'NSW BOCSAR DV criminal assault rate' : 'VIC CSA police-attended family violence rate';
    flags.push(`<strong>Elevated Family Violence Pressure (Jun 2026):</strong> ${lbl} sits at <strong>${fmtDec(c.fv_rate, 1)}/100k</strong> (${fmtDec(fvRatio, 1)}× state average, ${fmtInt(c.fv_cnt)} incidents${c.fv_kids ? `, including ${fmtInt(c.fv_kids)} children aged 0–17` : ''}).`);
  }
  if (c.rd_rate != null && c.rd_rate >= 10) {
    flags.push(`<strong>High Road Trauma Corridor (BITRE Oct 2026):</strong> <strong>${fmtDec(c.rd_rate, 1)} road deaths / 100k</strong> (${fmtInt(c.rd_5y)} fatalities in 5 yrs · ~${fmtInt(c.rd_yll)} Years of Life Lost/yr; ${fmtPct(c.rd_trk || 0, 0)} heavy trucks — includes highway through-traffic).`);
  }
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

  const fvCell = c.fv_rate != null
    ? `<div class="stat-cell">
        <div class="stat-k">${c.fv_type === 'nsw_dv' ? 'NSW DV Assaults (Jun 2026)' : 'VIC Family Violence (Jun 2026)'}</div>
        <div class="stat-v ${fvTone}">${fmtDec(c.fv_rate, 0)} / 100k</div>
        <div class="stat-sub">${fmtInt(c.fv_cnt)} inc · ${c.fv_type === 'nsw_dv'
          ? `5y: ${typeof c.fv_chg === 'number' ? (c.fv_chg >= 0 ? '+' : '') + fmtDec(c.fv_chg, 1) + '%/yr' : esc(String(c.fv_chg || 'Stable'))}`
          : `4y: ${c.fv_chg != null ? (c.fv_chg >= 0 ? '+' : '') + fmtDec(c.fv_chg, 1) + '%' : '—'}${c.fv_kids ? ` · ${fmtInt(c.fv_kids)} kids` : ''}`
        }</div>
      </div>`
    : `<div class="stat-cell">
        <div class="stat-k">SEIFA National Rank</div>
        <div class="stat-v">Decile ${c.decile || '—'}</div>
        <div class="stat-sub">IRSD ${fmtDec(c.irsd, 1)} · 1 = most disadvantaged, 10 = most advantaged</div>
      </div>`;

  const stateCard = c.pok_aud
    ? `<div class="stat-cell">
        <div class="stat-k">VIC Pokies Loss / Resident</div>
        <div class="stat-v ${pokTone}">${fmtAud(c.pok_pc)}/yr</div>
        <div class="stat-sub">${fmtAud(c.pok_aud)} total across ${fmtInt(c.pok_egms)} machines (FY25)</div>
      </div>`
    : c.da_days
    ? `<div class="stat-cell">
        <div class="stat-k">NSW Council DA Speed</div>
        <div class="stat-v">${fmtInt(c.da_days)} days</div>
        <div class="stat-sub">Median determination · ${fmtInt(c.da_bk || 0)} backlog dwellings</div>
      </div>`
    : c.rd_rate != null
    ? `<div class="stat-cell">
        <div class="stat-k">BITRE Road Trauma (5-Yr)</div>
        <div class="stat-v ${c.rd_rate >= 10 ? 'is-bad' : c.rd_rate <= 3.2 ? 'is-good' : ''}">${fmtDec(c.rd_rate, 1)} / 100k</div>
        <div class="stat-sub">${fmtInt(c.rd_5y)} deaths in 5 yrs · ~${fmtInt(c.rd_yll)} YLL/yr (UK target 3.2)</div>
      </div>`
    : `<div class="stat-cell">
        <div class="stat-k">DSP &amp; Age Pension (DSS)</div>
        <div class="stat-v">${c.dsp_pct != null ? `${fmtDec(c.dsp_pct, 1)}% DSP` : '—'}</div>
        <div class="stat-sub">${c.age_pct != null ? `Age Pension: ${fmtDec(c.age_pct, 1)}% of residents (Sep 2026)` : 'DSS Sep 2026 not mapped'}</div>
      </div>`;

  // Pick a sensible default comparison council in the same state (high vs low SEIFA contrast!)
  const allC = dossier?.councils || [];
  let cmp = compareKey ? allC.find((x) => councilKey(x) === compareKey) : null;
  if (!cmp || councilKey(cmp) === selectedKey) {
    const sameSt = allC.filter((x) => x.state === c.state && councilKey(x) !== selectedKey && (x.pop || 0) >= 15000);
    if (sameSt.length) {
      cmp = (c.decile || 5) <= 5
        ? sameSt.sort((a, b) => (b.irsd || 0) - (a.irsd || 0))[0]
        : sameSt.sort((a, b) => (a.irsd || 9999) - (b.irsd || 9999))[0];
    }
  }
  const cmpRows = cmp ? [
    ['ABS SEIFA Disadvantage', `Decile ${c.decile}/10 (${fmtDec(c.irsd, 0)})`, `Decile ${cmp.decile}/10 (${fmtDec(cmp.irsd, 0)})`],
    ['Nearest Public Hospital ED ≤4h', c.h_ed4h != null ? `${c.h_ed4h}% (${c.h_name})` : '—', cmp.h_ed4h != null ? `${cmp.h_ed4h}% (${cmp.h_name})` : '—'],
    ['Medicare GP Bulk Billing', c.bb != null ? fmtPct(c.bb, 1) : '—', cmp.bb != null ? fmtPct(cmp.bb, 1) : '—'],
    ['NDIS Need & Plan Utilisation', c.ndis_pct != null ? `${fmtDec(c.ndis_pct, 2)}% pop · ${c.ndis_u != null ? fmtPct(c.ndis_u, 0) : '—'} util` : '—', cmp.ndis_pct != null ? `${fmtDec(cmp.ndis_pct, 2)}% pop · ${cmp.ndis_u != null ? fmtPct(cmp.ndis_u, 0) : '—'} util` : '—'],
    ['DSS Rent Assistance & JobSeeker', c.cra_pct != null ? `${fmtDec(c.cra_pct, 1)}% CRA · ${fmtDec(c.js_pct || 0, 1)}% JS` : '—', cmp.cra_pct != null ? `${fmtDec(cmp.cra_pct, 1)}% CRA · ${fmtDec(cmp.js_pct || 0, 1)}% JS` : '—'],
    ['BITRE Road Deaths (5-Yr Rate)', c.rd_rate != null ? `${fmtDec(c.rd_rate, 1)}/100k (${fmtInt(c.rd_5y)} deaths)` : '—', cmp.rd_rate != null ? `${fmtDec(cmp.rd_rate, 1)}/100k (${fmtInt(cmp.rd_5y)} deaths)` : '—'],
    ['Family Violence (NSW/VIC Jun 26)', c.fv_rate != null ? `${fmtDec(c.fv_rate, 1)}/100k (${fmtInt(c.fv_cnt)} inc)` : '—', cmp.fv_rate != null ? `${fmtDec(cmp.fv_rate, 1)}/100k (${fmtInt(cmp.fv_cnt)} inc)` : '—'],
    ['Schools Near Polluters (10km)', c.sch_kids ? `${fmtInt(c.sch_kids)} kids (${c.sch_exp} sch)` : '0', cmp.sch_kids ? `${fmtInt(cmp.sch_kids)} kids (${cmp.sch_exp} sch)` : '0'],
    ['CER Solar & Home Batteries', c.bat_sub != null ? `A$${fmtInt(Math.round(c.bat_sub))}/res (${fmtInt(c.bat_n || 0)} batts · ${fmtDec(c.sol_1k || 0, 0)} PV/1k)` : '—', cmp.bat_sub != null ? `A$${fmtInt(Math.round(cmp.bat_sub))}/res (${fmtInt(cmp.bat_n || 0)} batts · ${fmtDec(cmp.sol_1k || 0, 0)} PV/1k)` : '—'],
    ['VIC Pokies Loss / Resident', c.pok_pc ? `${fmtAud(c.pok_pc)}/yr` : '—', cmp.pok_pc ? `${fmtAud(cmp.pok_pc)}/yr` : '—'],
    ['Federal MP Expenses (FY26)', c.mp_aud ? `${fmtAud(c.mp_aud)} (${c.mp_n})` : '—', cmp.mp_aud ? `${fmtAud(cmp.mp_aud)} (${cmp.mp_n})` : '—'],
  ] : [];

  host.innerHTML = `
    <div class="figure-block" style="padding:1.25rem 1.35rem;margin-bottom:1.25rem;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:0.75rem;border-bottom:1px solid var(--rule);padding-bottom:0.85rem;margin-bottom:1rem;">
        <div>
          <div style="font-family:var(--font-meta);font-size:0.74rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);margin-bottom:0.2rem;">Local Community Well-Being Report Card · ${esc(c.state)}${c.elec ? ` · Federal Seat: ${esc(c.elec)}` : ''}</div>
          <h2 style="font-family:var(--font-serif);font-size:1.75rem;margin:0;line-height:1.15;">${esc(c.lga)}</h2>
          <div style="font-size:0.9rem;color:var(--ink-muted);margin-top:0.25rem;">Usual Resident Population: <strong>${fmtInt(c.pop)}</strong> · ABS SEIFA IRSD Score: <strong>${fmtDec(c.irsd, 1)}</strong> (1,000 = AU avg)</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;">
          ${decileBadge(c.decile)}
          <button type="button" class="ctl-btn" id="local-copy-link" style="font-size:0.75rem;padding:0.28rem 0.65rem;">Copy Council Link</button>
        </div>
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
          <div class="stat-sub">${c.cra != null ? `${fmtInt(c.cra)} CRA · JS ${fmtDec(c.js_pct || 0, 1)}% · DSP ${fmtDec(c.dsp_pct || 0, 1)}%` : 'DSS Sep 2026 not mapped'}</div>
        </div>
        ${fvCell}
        <div class="stat-cell">
          <div class="stat-k">Federal MP (FY26 IPEA)</div>
          <div class="stat-v">${c.mp_aud ? fmtAud(c.mp_aud) : '—'}</div>
          <div class="stat-sub">${c.mp_n ? `${esc(c.mp_n)} (${esc(c.elec)}) · Print ${fmtAud(c.mp_pr || 0)}` : 'Electorate MP not matched'}</div>
        </div>
        ${stateCard}
      </section>

      <div class="note-strip" style="margin-bottom:0.9rem;">
        ${flags.map((f) => `<div style="margin:0.2rem 0;">• ${f}</div>`).join('')}
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:0.65rem 1.25rem;font-family:var(--font-meta);font-size:0.78rem;">
        <a href="/health/">Hospitals &amp; Bulk Billing &rarr;</a>
        <a href="/health/#ndis">NDIS Thin Markets &rarr;</a>
        <a href="/cost/#welfare">DSS Welfare &amp; Rent Assistance &rarr;</a>
        <a href="/crosslinks/#roads">BITRE Road Trauma (${c.rd_rate != null ? `${fmtDec(c.rd_rate, 1)}/100k` : 'Map'}) &rarr;</a>
        <a href="/crosslinks/#safety">NSW &amp; VIC Family Violence &rarr;</a>
        <a href="/spend/#mp-expenses">Federal MP Expenses &rarr;</a>
        <a href="/impact/#global-perspective">Australia vs World Perspective &rarr;</a>
      </div>
    </div>

    ${cmp ? `
    <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.25rem;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.65rem;margin-bottom:0.65rem;">
        <div>
          <h3 style="font-family:var(--font-serif);font-size:1.18rem;margin:0;">Side-by-Side Comparison: ${esc(c.lga)} vs ${esc(cmp.lga)}</h3>
          <div style="font-size:0.84rem;color:var(--ink-muted);">Compare all 11 official well-being registers across any two Australian councils</div>
        </div>
        <select class="ctl-select" id="local-compare-sel" aria-label="Choose comparison council" style="max-width:260px;">
          ${allC.filter((x) => councilKey(x) !== selectedKey).sort((a, b) => a.lga.localeCompare(b.lga)).map((x) => `<option value="${esc(councilKey(x))}"${councilKey(x) === councilKey(cmp) ? ' selected' : ''}>${esc(x.lga)} (${esc(x.state)} · D${x.decile})</option>`).join('')}
        </select>
      </div>
      <div class="table-wrap">
        <table class="almanac-table">
          <thead>
            <tr>
              <th data-tip="Merged official federal and state government well-being indicator across 12 public registers.">Official Register / Indicator</th>
              <th data-tip="Primary selected Australian council (LGA).">${esc(c.lga)} (${esc(c.state)})</th>
              <th data-tip="Side-by-side comparison Australian council (LGA).">${esc(cmp.lga)} (${esc(cmp.state)})</th>
            </tr>
          </thead>
          <tbody>
            ${cmpRows.map(([k, v1, v2]) => `<tr>
              <td><span class="cell-primary">${esc(k)}</span></td>
              <td class="cell-mono"><strong>${esc(v1)}</strong></td>
              <td class="cell-mono">${esc(v2)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="note-strip" style="margin-top:0.75rem;margin-bottom:0;">
        <strong>Global Perspective Context:</strong> Australia averages <strong>83.9 yrs</strong> life expectancy (vs US 79.3y, UK 81.3y, Indonesia 71.1y, PNG 66.1y, Low-Income 64.9y), <strong>4.75 road deaths/100k</strong> (vs UK 3.2, Sweden 3.1, PNG 12.6), and <strong>0.18% GNI</strong> foreign aid (10th of 11 OECD peers). <a href="/impact/#global-perspective">Open Full Global Perspective Ledger &rarr;</a>
      </div>
    </div>` : ''}

    ${peers.length ? `
    <div class="figure-block" style="padding:1rem 1.15rem;">
      <h3 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 0.35rem;">Compare Similar ${esc(c.state)} Councils (Matching SEIFA Band)</h3>
      <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.75rem;">Click any peer council below to inspect its full well-being report card and pan the map.</p>
      <div class="table-wrap">
        <table class="almanac-table">
          <thead>
            <tr>
              <th data-tip="Peer councils in the same state and within ±1 ABS SEIFA decile, sorted by closest population size.">Council (LGA)</th>
              <th class="num" data-tip="ABS SEIFA 2021 IRSD national decile (1 = most disadvantaged, 10 = most advantaged).">SEIFA Decile</th>
              <th class="num" data-tip="AIHW Medicare GP bulk-billing rate across all patients (Oct 2026).">GP Bulk Bill</th>
              <th class="num" data-tip="Share of usual residents receiving DSS Commonwealth Rent Assistance (Sep 2026).">Rent Assist %</th>
              <th class="num" data-tip="Average share of approved NDIS plan budgets actually spent in the local Service District (Sep 2026). Lower = thin market.">NDIS Util</th>
              <th class="num" data-tip="Total enrolled schoolchildren (ACARA 2026) attending schools within 10 km of a Top-300 NPI industrial polluter.">10km School Kids</th>
            </tr>
          </thead>
          <tbody>
            ${peers.map((p) => `<tr class="is-clickable" data-pick-lga="${esc(councilKey(p))}">
              <td><span class="cell-primary">${esc(p.lga)}</span><span class="cell-sub">Pop ${fmtInt(p.pop)}</span></td>
              <td class="num cell-mono">${p.decile}/10</td>
              <td class="num cell-mono">${p.bb != null ? fmtPct(p.bb, 1) : '—'}</td>
              <td class="num cell-mono">${p.cra_pct != null ? `${fmtDec(p.cra_pct, 1)}%` : '—'}</td>
              <td class="num cell-mono">${p.ndis_u != null ? fmtPct(p.ndis_u, 0) : '—'}</td>
              <td class="num cell-mono">${p.sch_kids ? fmtInt(p.sch_kids) : '0'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>` : ''}
  `;

  host.querySelector('#local-copy-link')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(window.location.href);
      const prev = btn.textContent;
      btn.textContent = 'Link Copied!';
      setTimeout(() => { btn.textContent = prev; }, 1600);
    } catch (_) {}
  });

  host.querySelector('#local-compare-sel')?.addEventListener('change', (e) => {
    compareKey = e.target.value;
    renderDossier(c, false);
  });

  host.querySelectorAll('[data-pick-lga]').forEach((tr) => {
    tr.addEventListener('click', () => {
      const hit = (dossier?.councils || []).find((x) => councilKey(x) === tr.dataset.pickLga);
      if (hit) {
        const inp = document.getElementById('local-search');
        if (inp) inp.value = hit.lga;
        renderDossier(hit, true);
        window.scrollTo({ top: 160, behavior: 'smooth' });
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
    .filter((c) => `${c.lga} ${c.state} ${c.ndis_dist || ''} ${c.elec || ''}`.toLowerCase().includes(q))
    .slice(0, 12);
  if (!hits.length) {
    list.innerHTML = `<div style="padding:0.55rem 0.75rem;color:var(--ink-muted);font-size:0.86rem;">No matching council found for “${esc(query)}”. Try Brimbank, Latrobe, Blacktown, Tamworth, Whyalla, or Mount Isa.</div>`;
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
        renderDossier(hit, true);
      }
    });
  });
}

async function boot() {
  try {
    dossier = await fetchJson('aushealth/local_wellbeing_dossier_v5.json');
    setText('local-total-n', fmtInt(dossier.count));
    initLocalMap();

    const inp = document.getElementById('local-search');
    inp?.addEventListener('input', (e) => renderMatches(e.target.value));
    inp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = inp.value.trim().toLowerCase();
        const hit = dossier.councils.find((c) => c.lga.toLowerCase() === q) || dossier.councils.find((c) => `${c.lga} ${c.state}`.toLowerCase().includes(q));
        if (hit) {
          document.getElementById('local-matches').innerHTML = '';
          renderDossier(hit, true);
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
          renderDossier(hit, true);
        }
      });
    });

    // Check URL query param (?lga=..., ?council=..., ?q=..., ?state=..., ?compare=...)
    const params = new URLSearchParams(window.location.search);
    const qLga = (params.get('lga') || params.get('council') || params.get('q') || '').trim().toLowerCase();
    const qSt = (params.get('state') || '').trim().toUpperCase();
    const qCmp = (params.get('compare') || params.get('b') || '').trim();
    if (qCmp) {
      const [cmpNameRaw, cmpStRaw] = qCmp.split('|');
      const cmpName = (cmpNameRaw || '').trim().toLowerCase();
      const cmpSt = (cmpStRaw || '').trim().toUpperCase();
      const cmpHit =
        dossier.councils.find((c) => c.lga.toLowerCase() === cmpName && (!cmpSt || c.state === cmpSt)) ||
        dossier.councils.find((c) => `${c.lga} ${c.state}`.toLowerCase().includes(cmpName));
      if (cmpHit) compareKey = councilKey(cmpHit);
    }
    let initial = null;
    if (qLga) {
      initial =
        dossier.councils.find((c) => c.lga.toLowerCase() === qLga && (!qSt || c.state === qSt)) ||
        dossier.councils.find((c) => `${c.lga} ${c.state}`.toLowerCase().includes(qLga));
      if (inp && initial) inp.value = initial.lga;
    }
    if (!initial) {
      initial = dossier.councils.find((c) => c.lga.toLowerCase().includes('latrobe') && c.state === 'VIC') || dossier.councils[0];
    }
    renderDossier(initial, false);
    renderMapMarkers();
  } catch (err) {
    const host = document.getElementById('local-report');
    if (host) host.innerHTML = `<div class="note-strip">Failed to load Local Community Well-Being Dossier: ${esc(err.message)}</div>`;
  }
}

boot();
