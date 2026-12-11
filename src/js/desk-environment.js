import {
  esc,
  fetchJson,
  fmtInt,
  fmtDec,
  fmtPct,
  fmtDate,
  setText,
  initTabs,
  sortBy,
  bindSortHeaders,
} from './core.js';

let data = null;
let mort = null;

const ZOOM_PRESETS = {
  all: {
    label: 'Australia',
    lonMin: 112.0,
    lonMax: 155.0,
    latMin: -44.2,
    latMax: -9.8,
    gridStep: 10,
  },
  nsw: {
    label: 'NSW · Hunter, Sydney & Illawarra',
    lonMin: 149.2,
    lonMax: 152.8,
    latMin: -34.9,
    latMax: -32.0,
    gridStep: 1,
  },
  vic: {
    label: 'VIC · Latrobe Valley & Greater Melbourne',
    lonMin: 144.0,
    lonMax: 147.6,
    latMin: -38.9,
    latMax: -37.2,
    gridStep: 1,
  },
  qld_se: {
    label: 'QLD · South East, Darling Downs & Gladstone',
    lonMin: 149.8,
    lonMax: 153.8,
    latMin: -28.3,
    latMax: -23.2,
    gridStep: 1,
  },
  mt_isa: {
    label: 'QLD · Mount Isa Industrial Corridor',
    lonMin: 138.2,
    lonMax: 141.0,
    latMin: -21.7,
    latMax: -19.8,
    gridStep: 1,
  },
  wa: {
    label: 'WA · Perth, Kwinana & Collie',
    lonMin: 114.9,
    lonMax: 117.3,
    latMin: -33.9,
    latMax: -31.5,
    gridStep: 1,
  },
  sa: {
    label: 'SA · Adelaide, Port Pirie & Whyalla',
    lonMin: 136.6,
    lonMax: 139.6,
    latMin: -35.4,
    latMax: -32.5,
    gridStep: 1,
  },
};

const STATE_LABEL_POS = [
  { state: 'WA', lon: 122.2, lat: -25.2 },
  { state: 'NT', lon: 133.4, lat: -19.5 },
  { state: 'SA', lon: 135.4, lat: -29.8 },
  { state: 'QLD', lon: 144.6, lat: -22.5 },
  { state: 'NSW', lon: 146.8, lat: -32.3 },
  { state: 'VIC', lon: 143.6, lat: -36.8 },
  { state: 'TAS', lon: 146.6, lat: -42.1 },
];

const state = {
  // Mortality map & table
  mZoom: 'all',
  mCustomBox: null,
  mFocus: null, // { lat, lon, label }
  mLayer: 'both', // 'both' | 'sa2' | 'fac'
  mMetric: 'deaths', // 'deaths' | 'rate'
  mTab: 'facilities', // 'facilities' | 'communities' | 'industries' | 'states'
  mSearch: '',
  mState: '',
  mSort: { sortKey: 'deaths_central', sortDir: 'desc' },
  // Existing NPI tabs
  pcSearch: '',
  pcState: '',
  pcSort: { sortKey: 'pm25_tonnes', sortDir: 'desc' },
  facSearch: '',
  facFocus: 'all',
  facView: 'air',
  facSort: { sortKey: 'pm25_kg', sortDir: 'desc' },
};

const FAC_VIEWS = {
  air: {
    defaultSort: { sortKey: 'pm25_kg', sortDir: 'desc' },
    cols: [
      {
        key: 'facility',
        label: 'Facility, Company & Industry',
        defaultDir: 'asc',
        tip: 'NPI-reporting industrial facility, operator, location, and ANZSIC industry sector.',
        render: (f) => `<span class="cell-primary">${esc(f.facility)}</span><span class="cell-sub">${esc(f.company)} · ${esc(f.suburb)}, ${esc(f.state)} ${esc(f.postcode)}</span><span class="cell-sub">${esc(f.industry)}</span>`,
      },
      {
        key: 'pm25_kg',
        label: 'PM2.5',
        num: true,
        tip: 'Fine particulate matter ≤2.5 microns (tonnes/yr) — penetrates deep into lungs and bloodstream.',
        render: (f) => `${fmtDec((f.pm25_kg || 0) / 1000, 1)} t`,
      },
      {
        key: 'pm10_kg',
        label: 'PM10',
        num: true,
        tip: 'Coarse inhalable particulate matter ≤10 microns (tonnes/yr) — dust, mining, and combustion aerosols.',
        render: (f) => `${fmtInt((f.pm10_kg || 0) / 1000)} t`,
      },
      {
        key: 'so2_kg',
        label: 'SO₂',
        num: true,
        tip: 'Sulfur dioxide emissions (tonnes/yr) — primarily from coal power stations and metal smelters.',
        render: (f) => `${fmtInt((f.so2_kg || 0) / 1000)} t`,
      },
      {
        key: 'nox_kg',
        label: 'NOx',
        num: true,
        tip: 'Oxides of nitrogen (tonnes/yr) — industrial combustion byproduct driving smog and asthma.',
        render: (f) => `${fmtInt((f.nox_kg || 0) / 1000)} t`,
      },
    ],
  },
  toxins: {
    defaultSort: { sortKey: 'benzene_kg', sortDir: 'desc' },
    cols: [
      {
        key: 'facility',
        label: 'Facility, Company & Industry',
        defaultDir: 'asc',
        tip: 'NPI-reporting industrial facility, operator, location, and industry.',
        render: (f) => `<span class="cell-primary">${esc(f.facility)}</span><span class="cell-sub">${esc(f.company)} · ${esc(f.suburb)}, ${esc(f.state)} ${esc(f.postcode)}</span><span class="cell-sub">${esc(f.industry)}</span>`,
      },
      {
        key: 'lead_kg',
        label: 'Lead',
        num: true,
        tip: 'Lead & lead compounds emitted (kg/yr) — neurotoxic heavy metal.',
        cellClass: (f) => ((f.lead_kg || 0) >= 1000 ? 'cell-bad' : ''),
        render: (f) => `${fmtInt(f.lead_kg || 0)} kg`,
      },
      {
        key: 'mercury_kg',
        label: 'Mercury',
        num: true,
        tip: 'Mercury & compounds emitted (kg/yr) — persistent bioaccumulative neurotoxin.',
        cellClass: (f) => ((f.mercury_kg || 0) >= 50 ? 'cell-bad' : ''),
        render: (f) => `${fmtDec(f.mercury_kg || 0, 1)} kg`,
      },
      {
        key: 'arsenic_kg',
        label: 'Arsenic',
        num: true,
        tip: 'Arsenic & compounds emitted (kg/yr) — Group 1 human carcinogen from smelting and gold mining.',
        cellClass: (f) => ((f.arsenic_kg || 0) >= 1000 ? 'cell-bad' : ''),
        render: (f) => `${fmtInt(f.arsenic_kg || 0)} kg`,
      },
      {
        key: 'benzene_kg',
        label: 'Benzene',
        num: true,
        tip: 'Benzene emitted (kg/yr) — Group 1 carcinogen linked to leukaemia, concentrated in LNG, refining, and steelworks.',
        cellClass: (f) => ((f.benzene_kg || 0) >= 10000 ? 'cell-bad' : ''),
        render: (f) => `${fmtInt(f.benzene_kg || 0)} kg`,
      },
    ],
  },
};

const MORT_VIEWS = {
  facilities: {
    defaultSort: { sortKey: 'deaths_central', sortDir: 'desc' },
    clickable: true,
    cols: [
      {
        key: 'facility',
        label: 'Industrial Facility & Sector',
        defaultDir: 'asc',
        tip: 'NPI air-emitting facility ranked by estimated annual premature deaths across surrounding SA2 communities.',
        render: (r) => `<span class="cell-primary">${esc(r.facility)}</span><span class="cell-sub">${esc(r.company)} · ${esc(r.suburb)}, ${esc(r.state)} ${esc(r.postcode)}</span><span class="cell-sub">${esc(r.industry)}</span>`,
      },
      {
        key: 'deaths_central',
        label: 'Est. Deaths / Yr',
        num: true,
        tip: 'Central estimate of annual premature deaths attributable to this site (WHO 2021 AQG RR=1.08 per 10 µg/m³, calibrated to Ewald / Lethal Power).',
        cellClass: (r) => ((r.deaths_central || 0) >= 25 ? 'cell-bad' : ''),
        render: (r) => `<strong>${fmtDec(r.deaths_central, 1)}</strong><span class="cell-sub">${fmtDec(r.deaths_low, 0)}–${fmtDec(r.deaths_high, 0)}</span>`,
      },
      {
        key: 'qlars_lost',
        label: 'QLARs / Yr',
        num: true,
        tip: 'Estimated Quality-Adjusted Life-Years Lost per year (~11.5 YLL per PM2.5 premature death, AIHW benchmark).',
        render: (r) => fmtInt(r.qlars_lost),
      },
      {
        key: 'pm25_t',
        label: 'PM2.5',
        num: true,
        tip: 'Primary fine particulate matter emitted to air (tonnes/yr).',
        render: (r) => `${fmtDec(r.pm25_t, 1)} t`,
      },
      {
        key: 'so2_t',
        label: 'SO₂',
        num: true,
        tip: 'Sulfur dioxide emitted to air (tonnes/yr) — forms secondary sulfate PM2.5 downwind.',
        render: (r) => `${fmtInt(r.so2_t)} t`,
      },
      {
        key: 'top_impacted_sa2',
        label: 'Most Affected SA2',
        defaultDir: 'asc',
        tip: 'Single ABS Statistical Area Level 2 community bearing the largest estimated mortality share from this facility.',
        render: (r) => `${esc(r.top_impacted_sa2)}`,
      },
    ],
  },
  communities: {
    defaultSort: { sortKey: 'deaths', sortDir: 'desc' },
    clickable: true,
    cols: [
      {
        key: 'name',
        label: 'SA2 Community',
        defaultDir: 'asc',
        tip: 'Official ABS Statistical Area Level 2 community (ASGS2021) matched to 2024 Estimated Resident Population.',
        render: (r) => `<span class="cell-primary">${esc(r.name)}</span><span class="cell-sub">${esc(r.state)} · Top source: ${esc(r.top_facility)} (${fmtInt(r.top_share_pct)}%)</span>`,
      },
      {
        key: 'pop',
        label: '2024 Pop',
        num: true,
        tip: 'ABS 2024 Estimated Resident Population for this SA2.',
        render: (r) => fmtInt(r.pop),
      },
      {
        key: 'deaths',
        label: 'Est. Deaths / Yr',
        num: true,
        tip: 'Estimated annual premature deaths in this SA2 from all nearby NPI industrial air emitters (central estimate and 0.65×–1.45× band).',
        cellClass: (r) => ((r.deaths || 0) >= 3 ? 'cell-bad' : ''),
        render: (r) => `<strong>${fmtDec(r.deaths, 2)}</strong><span class="cell-sub">${fmtDec(r.deaths_low, 1)}–${fmtDec(r.deaths_high, 1)}</span>`,
      },
      {
        key: 'rate_per_100k',
        label: 'Rate / 100k',
        num: true,
        tip: 'Estimated annual premature industrial-pollution deaths per 100,000 residents — highlights high-risk regional towns regardless of size.',
        cellClass: (r) => ((r.rate_per_100k || 0) >= 15 ? 'cell-bad' : ''),
        render: (r) => fmtDec(r.rate_per_100k, 1),
      },
      {
        key: 'pm25_ugm3',
        label: '+PM2.5 (µg/m³)',
        num: true,
        tip: 'Modeled annual-mean industrial PM2.5 increment (primary + secondary sulfate/nitrate) in µg/m³.',
        render: (r) => `+${fmtDec(r.pm25_ugm3, 2)}`,
      },
      {
        key: 'qlars',
        label: 'QLARs / Yr',
        num: true,
        tip: 'Estimated life-years lost per year in this community.',
        render: (r) => fmtDec(r.qlars, 1),
      },
    ],
  },
  industries: {
    defaultSort: { sortKey: 'deaths_central', sortDir: 'desc' },
    clickable: false,
    cols: [
      {
        key: 'industry',
        label: 'ANZSIC Industry Sector',
        defaultDir: 'asc',
        tip: 'Industrial sector across all 2,098 air-emitting NPI facilities.',
        render: (r) => `<span class="cell-primary">${esc(r.industry)}</span>`,
      },
      {
        key: 'sites',
        label: 'Sites',
        num: true,
        tip: 'Active NPI air-emitting facilities in this sector.',
        render: (r) => fmtInt(r.sites),
      },
      {
        key: 'deaths_central',
        label: 'Est. Deaths / Yr',
        num: true,
        tip: 'Central estimate of annual premature deaths attributable to this industry sector (with 0.65×–1.45× uncertainty band).',
        cellClass: (r) => ((r.deaths_central || 0) >= 30 ? 'cell-bad' : ''),
        render: (r) => `<strong>${fmtDec(r.deaths_central, 1)}</strong><span class="cell-sub">${fmtDec(r.deaths_low, 0)}–${fmtDec(r.deaths_high, 0)}</span>`,
      },
      {
        key: 'share_pct',
        label: 'National Share',
        num: true,
        tip: 'Percentage of Australia’s modeled industrial air-pollution deaths.',
        render: (r) => fmtPct(r.share_pct, 1),
      },
      {
        key: 'pm25_t',
        label: 'PM2.5',
        num: true,
        tip: 'Total primary PM2.5 emitted by this sector (tonnes/yr).',
        render: (r) => `${fmtInt(r.pm25_t)} t`,
      },
      {
        key: 'so2_t',
        label: 'SO₂',
        num: true,
        tip: 'Total sulfur dioxide emitted by this sector (tonnes/yr).',
        render: (r) => `${fmtInt(r.so2_t)} t`,
      },
    ],
  },
  states: {
    defaultSort: { sortKey: 'deaths_central', sortDir: 'desc' },
    clickable: false,
    cols: [
      {
        key: 'state',
        label: 'State / Territory',
        defaultDir: 'asc',
        tip: 'Australian state or territory (ABS ASGS2021).',
        render: (r) => `<span class="cell-primary">${esc(r.state)}</span>`,
      },
      {
        key: 'pop',
        label: '2024 Pop',
        num: true,
        tip: 'Total ABS 2024 SA2 Estimated Resident Population modeled.',
        render: (r) => fmtInt(r.pop),
      },
      {
        key: 'deaths_central',
        label: 'Est. Deaths / Yr',
        num: true,
        tip: 'Total estimated annual premature industrial air-pollution deaths among residents of this jurisdiction.',
        cellClass: (r) => ((r.deaths_central || 0) >= 100 ? 'cell-bad' : ''),
        render: (r) => `<strong>${fmtDec(r.deaths_central, 1)}</strong><span class="cell-sub">${fmtDec(r.deaths_low, 0)}–${fmtDec(r.deaths_high, 0)}</span>`,
      },
      {
        key: 'deaths_per_100k',
        label: 'Rate / 100k',
        num: true,
        tip: 'Estimated annual industrial air-pollution deaths per 100,000 residents.',
        render: (r) => fmtDec(r.deaths_per_100k, 1),
      },
      {
        key: 'mean_pm25_ugm3',
        label: 'Pop-Wtd +PM2.5',
        num: true,
        tip: 'Population-weighted annual-mean industrial PM2.5 increment (µg/m³).',
        render: (r) => `+${fmtDec(r.mean_pm25_ugm3, 2)} µg/m³`,
      },
      {
        key: 'qlars_lost',
        label: 'QLARs / Yr',
        num: true,
        tip: 'Estimated life-years lost per year across this jurisdiction.',
        render: (r) => fmtInt(r.qlars_lost),
      },
    ],
  },
};

/* ── FLOATING MAP TOOLTIP ── */
let mapTipEl = null;
function ensureMapTip() {
  if (!mapTipEl) {
    mapTipEl = document.createElement('div');
    mapTipEl.className = 'ql-tooltip';
    mapTipEl.id = 'env-map-tip';
    document.body.appendChild(mapTipEl);
  }
  return mapTipEl;
}

function showMapTip(html, ev) {
  const el = ensureMapTip();
  el.innerHTML = html;
  el.classList.add('is-on');
  positionMapTip(ev);
}

function positionMapTip(ev) {
  if (!mapTipEl) return;
  const pad = 14;
  const tw = mapTipEl.offsetWidth || 280;
  const th = mapTipEl.offsetHeight || 110;
  let x = ev.clientX + pad;
  let y = ev.clientY - th / 2;
  if (x + tw + 10 > window.innerWidth) x = ev.clientX - tw - pad;
  if (y < 10) y = 10;
  if (y + th + 10 > window.innerHeight) y = window.innerHeight - th - 10;
  mapTipEl.style.left = `${x}px`;
  mapTipEl.style.top = `${y}px`;
}

function hideMapTip() {
  if (mapTipEl) mapTipEl.classList.remove('is-on');
}

/* ── COLOUR SCALE FOR SA2 BUBBLES ── */
function bubbleColor(val, metric) {
  if (metric === 'rate') {
    if (val >= 20) return '#7C1B15';
    if (val >= 12) return '#B83B28';
    if (val >= 7) return '#D97236';
    if (val >= 4) return '#E5A24C';
    return '#E8C57B';
  }
  if (val >= 3.5) return '#7C1B15';
  if (val >= 2.0) return '#B83B28';
  if (val >= 1.1) return '#D97236';
  if (val >= 0.6) return '#E5A24C';
  return '#E8C57B';
}

function renderMapLegend() {
  const el = document.getElementById('env-map-legend');
  if (!el) return;
  const isRate = state.mMetric === 'rate';
  const stops = isRate
    ? [
        ['#E8C57B', '<4 / 100k'],
        ['#E5A24C', '4–7'],
        ['#D97236', '7–12'],
        ['#B83B28', '12–20'],
        ['#7C1B15', '20+ / 100k'],
      ]
    : [
        ['#E8C57B', '<0.6 / yr'],
        ['#E5A24C', '0.6–1.1'],
        ['#D97236', '1.1–2.0'],
        ['#B83B28', '2.0–3.5'],
        ['#7C1B15', '3.5+ deaths/yr'],
      ];
  el.innerHTML = `
    <span class="env-leg-group">
      <strong>SA2 Community (${isRate ? 'Per-Capita Risk' : 'Annual Deaths'}):</strong>
      ${stops.map(([c, lbl]) => `<span><span class="env-leg-swatch" style="background:${c}"></span>${lbl}</span>`).join('')}
    </span>
    <span class="env-leg-group">
      <span><span class="env-leg-diamond"></span>NPI Facility (sized by est. deaths/yr)</span>
    </span>
  `;
}

/* ── INTERACTIVE CARTOGRAPHIC SVG MAP ── */
function renderMortalityMap() {
  const wrap = document.getElementById('env-mort-map');
  if (!wrap || !mort) return;

  const box = state.mCustomBox || ZOOM_PRESETS[state.mZoom] || ZOOM_PRESETS.all;
  const W = 960;
  const H = 560;
  const padX = 28;
  const padY = 22;

  const midLat = (box.latMin + box.latMax) / 2;
  const cosLat = Math.cos((midLat * Math.PI) / 180);
  const spanLon = Math.max(0.4, (box.lonMax - box.lonMin) * cosLat);
  const spanLat = Math.max(0.4, box.latMax - box.latMin);

  const scale = Math.min((W - padX * 2) / spanLon, (H - padY * 2) / spanLat);
  const usedW = spanLon * scale;
  const usedH = spanLat * scale;
  const offX = (W - usedW) / 2;
  const offY = (H - usedH) / 2;

  const projX = (lon) => offX + (lon - box.lonMin) * cosLat * scale;
  const projY = (lat) => offY + (box.latMax - lat) * scale;
  const inView = (lon, lat, m = 0.08) =>
    lon >= box.lonMin - m && lon <= box.lonMax + m && lat >= box.latMin - m && lat <= box.latMax + m;

  // Dynamic figure title
  const metricTitle =
    state.mMetric === 'rate'
      ? 'Estimated Per-Capita Industrial Air-Pollution Mortality Risk (/100k)'
      : 'Estimated Annual Premature Deaths from Industrial Air Pollution';
  setText('env-map-title', `${metricTitle} — ${box.label}`);

  // Graticule
  const step = box.gridStep || 5;
  const gridParts = [];
  const startLon = Math.ceil(box.lonMin / step) * step;
  for (let lon = startLon; lon <= box.lonMax; lon += step) {
    const x = projX(lon).toFixed(1);
    gridParts.push(`<line class="env-map-grid" x1="${x}" y1="0" x2="${x}" y2="${H}"/>`);
  }
  const startLat = Math.ceil(box.latMin / step) * step;
  for (let lat = startLat; lat <= box.latMax; lat += step) {
    const y = projY(lat).toFixed(1);
    gridParts.push(`<line class="env-map-grid" x1="0" y1="${y}" x2="${W}" y2="${y}"/>`);
  }

  // State polygons
  const statePaths = (mort.australia_outline || [])
    .map((st) => {
      const d = (st.rings || [])
        .map((ring) =>
          ring
            .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${projX(pt[0]).toFixed(1)},${projY(pt[1]).toFixed(1)}`)
            .join('') + 'Z'
        )
        .join(' ');
      return `<path class="env-map-state" d="${d}" data-state="${esc(st.state)}"/>`;
    })
    .join('');

  // State abbreviations (only on national view)
  const stateLabels =
    state.mZoom === 'all' && !state.mCustomBox
      ? STATE_LABEL_POS.map(
          (p) =>
            `<text class="env-map-stlbl" x="${projX(p.lon).toFixed(1)}" y="${projY(p.lat).toFixed(1)}" text-anchor="middle">${p.state}</text>`
        ).join('')
      : '';

  const zoomBoost = state.mZoom === 'all' && !state.mCustomBox ? 1.0 : 1.45;
  const isRate = state.mMetric === 'rate';

  // SA2 community bubbles
  const visibleSa2 =
    state.mLayer === 'fac'
      ? []
      : (mort.sa2_hotspots || [])
          .filter((r) => inView(r.lon, r.lat, 0.25))
          .sort((a, b) => (isRate ? a.rate_per_100k - b.rate_per_100k : a.deaths - b.deaths));

  const sa2Circles = visibleSa2
    .map((r, idx) => {
      const val = isRate ? r.rate_per_100k : r.deaths;
      const cx = projX(r.lon).toFixed(1);
      const cy = projY(r.lat).toFixed(1);
      const rawR = isRate
        ? Math.max(2.6, Math.min(18, Math.sqrt(Math.max(0.5, val)) * 2.15))
        : Math.max(2.6, Math.min(20, Math.sqrt(Math.max(0.08, val)) * 5.2));
      const rad = (rawR * zoomBoost).toFixed(1);
      const fill = bubbleColor(val, state.mMetric);
      return `<circle class="env-map-sa2" data-sa2-idx="${idx}" cx="${cx}" cy="${cy}" r="${rad}" fill="${fill}" fill-opacity="0.72" stroke="rgba(124,27,21,0.45)" stroke-width="0.7"/>`;
    })
    .join('');

  // Facility diamond markers
  const visibleFac =
    state.mLayer === 'sa2'
      ? []
      : (mort.top_facilities || [])
          .filter((f) => inView(f.lon, f.lat, 0.25))
          .sort((a, b) => a.deaths_central - b.deaths_central);

  const facMarks = visibleFac
    .map((f, idx) => {
      const x = projX(f.lon);
      const y = projY(f.lat);
      const sz = Math.max(3.6, Math.min(11.5, Math.sqrt(Math.max(0.5, f.deaths_central)) * 0.92)) * (zoomBoost > 1 ? 1.2 : 1.0);
      const pts = `${x.toFixed(1)},${(y - sz).toFixed(1)} ${(x + sz).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + sz).toFixed(1)} ${(x - sz).toFixed(1)},${y.toFixed(1)}`;
      return `<polygon class="env-map-fac" data-fac-idx="${idx}" points="${pts}"/>`;
    })
    .join('');

  // Focus ring (if user clicked a table row)
  let focusSvg = '';
  if (state.mFocus && inView(state.mFocus.lon, state.mFocus.lat, 0.2)) {
    const fx = projX(state.mFocus.lon).toFixed(1);
    const fy = projY(state.mFocus.lat).toFixed(1);
    focusSvg = `<circle class="env-map-focus-ring" cx="${fx}" cy="${fy}" r="22"/><circle class="env-map-focus-ring" cx="${fx}" cy="${fy}" r="11"/>`;
  }

  // Collision-checked editorial callout labels
  const placedBoxes = [];
  const tryPlaceLabel = (x, y, text, sub, anchor = 'start') => {
    const estW = Math.max(text.length * 6.0, (sub || '').length * 5.2) + 10;
    const estH = sub ? 25 : 14;
    const offsets =
      anchor === 'end'
        ? [
            [-16 - estW, -estH / 2],
            [16, -estH / 2],
            [-estW / 2, -estH - 12],
            [-estW / 2, 13],
          ]
        : [
            [16, -estH / 2],
            [-16 - estW, -estH / 2],
            [-estW / 2, -estH - 12],
            [-estW / 2, 13],
          ];
    for (const [dx, dy] of offsets) {
      const bx1 = x + dx;
      const by1 = y + dy;
      const bx2 = bx1 + estW;
      const by2 = by1 + estH;
      if (bx1 < 8 || bx2 > W - 8 || by1 < 10 || by2 > H - 8) continue;
      const hit = placedBoxes.some((b) => !(bx2 < b.x1 - 4 || bx1 > b.x2 + 4 || by2 < b.y1 - 3 || by1 > b.y2 + 3));
      if (!hit) {
        placedBoxes.push({ x1: bx1, y1: by1, x2: bx2, y2: by2 });
        const lx = bx1 + 2;
        const ly = by1 + 11;
        return `<g><text class="env-map-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${esc(text)}</text>${
          sub ? `<text class="env-map-label-sub" x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}">${esc(sub)}</text>` : ''
        }</g>`;
      }
    }
    return '';
  };

  const labelCandidates = [];
  if (state.mZoom === 'all' && !state.mCustomBox) {
    // Hand-curated iconic hubs across Australia (with live model numbers!)
    const findFac = (kw) => (mort.top_facilities || []).find((f) => f.facility.toLowerCase().includes(kw));
    const findSa2 = (kw) => (mort.sa2_hotspots || []).find((r) => r.name.toLowerCase().includes(kw));
    const hubSpecs = [
      { fac: findFac('eraring'), label: 'Hunter / Eraring', sub: (f) => `${fmtDec(f.deaths_central, 0)}/yr (Eraring)` },
      { fac: findFac('loy yang'), label: 'Latrobe Valley', sub: (f) => `${fmtDec(f.deaths_central, 0)}/yr (Loy Yang)` },
      { sa2: findSa2('mount isa'), label: 'Mount Isa', sub: (r) => `${fmtDec(r.deaths, 1)}/yr · ${fmtDec(r.rate_per_100k, 0)}/100k` },
      { fac: findFac('tarong'), label: 'SE QLD / Tarong', sub: (f) => `${fmtDec(f.deaths_central, 0)}/yr` },
      { fac: findFac('gladstone power'), label: 'Gladstone', sub: (f) => `${fmtDec(f.deaths_central, 0)}/yr` },
      { fac: findFac('port kembla'), label: 'Port Kembla', sub: (f) => `${fmtDec(f.deaths_central, 0)}/yr` },
      { fac: findFac('muja'), label: 'Collie / Perth', sub: (f) => `${fmtDec(f.deaths_central, 0)}/yr (Muja)` },
      { fac: findFac('port pirie'), label: 'Port Pirie / SA', sub: (f) => `${fmtDec(f.deaths_central, 1)}/yr` },
    ];
    for (const h of hubSpecs) {
      if (h.fac) {
        const anchor = h.label.includes('Port Kembla') || h.label.includes('Latrobe') || h.label.includes('Collie') || h.label.includes('Port Pirie') ? 'start' : 'end';
        labelCandidates.push({ lon: h.fac.lon, lat: h.fac.lat, text: h.label, sub: h.sub(h.fac), anchor });
      } else if (h.sa2) {
        labelCandidates.push({ lon: h.sa2.lon, lat: h.sa2.lat, text: h.label, sub: h.sub(h.sa2), anchor: 'start' });
      }
    }
  } else {
    // Regional view: label top facilities + top SA2s inside the zoomed viewport
    const topF = [...visibleFac].sort((a, b) => b.deaths_central - a.deaths_central).slice(0, 7);
    for (const f of topF) {
      const shortName = f.facility
        .replace(/BlueScope Steel /i, '')
        .replace(/ Power Station| Smelter| Refinery| Steelworks| Cement Works/gi, '')
        .trim()
        .slice(0, 26);
      labelCandidates.push({ lon: f.lon, lat: f.lat, text: shortName, sub: `${fmtDec(f.deaths_central, 1)} deaths/yr`, anchor: 'start' });
    }
    const topS = [...visibleSa2].sort((a, b) => (isRate ? b.rate_per_100k - a.rate_per_100k : b.deaths - a.deaths)).slice(0, 5);
    for (const r of topS) {
      const sub = isRate ? `${fmtDec(r.rate_per_100k, 1)}/100k` : `${fmtDec(r.deaths, 2)}/yr`;
      labelCandidates.push({ lon: r.lon, lat: r.lat, text: r.name.slice(0, 22), sub, anchor: 'end' });
    }
  }

  const labelSvg = labelCandidates
    .map((c) => tryPlaceLabel(projX(c.lon), projY(c.lat), c.text, c.sub, c.anchor))
    .join('');

  wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of estimated Australian industrial air-pollution mortality">
    <g class="env-layer-grid">${gridParts.join('')}</g>
    <g class="env-layer-states">${statePaths}</g>
    <g class="env-layer-stlbls">${stateLabels}</g>
    <g class="env-layer-sa2">${sa2Circles}</g>
    <g class="env-layer-fac">${facMarks}</g>
    <g class="env-layer-focus">${focusSvg}</g>
    <g class="env-layer-labels">${labelSvg}</g>
  </svg>`;

  renderMapLegend();

  // Wire hover interactions
  const svg = wrap.querySelector('svg');
  if (!svg) return;

  svg.addEventListener('mousemove', (ev) => {
    const facEl = ev.target.closest?.('[data-fac-idx]');
    if (facEl) {
      const f = visibleFac[Number(facEl.dataset.facIdx)];
      if (f) {
        showMapTip(
          `<strong>${esc(f.facility)}</strong> (${esc(f.state)})<br>` +
            `<span style="opacity:0.82">${esc(f.company)} · ${esc(f.industry)}</span><br>` +
            `<strong>Est. deaths: ${fmtDec(f.deaths_central, 1)}/yr</strong> (range ${fmtDec(f.deaths_low, 0)}–${fmtDec(f.deaths_high, 0)})<br>` +
            `Life-years lost: ${fmtInt(f.qlars_lost)} QLARs/yr<br>` +
            `Air: ${fmtDec(f.pm25_t, 1)} t PM2.5 · ${fmtInt(f.so2_t)} t SO₂ · ${fmtInt(f.nox_t)} t NOx<br>` +
            `<span style="opacity:0.85">Most impacted SA2: ${esc(f.top_impacted_sa2)}</span>`,
          ev
        );
        return;
      }
    }
    const sa2El = ev.target.closest?.('[data-sa2-idx]');
    if (sa2El) {
      const r = visibleSa2[Number(sa2El.dataset.sa2Idx)];
      if (r) {
        showMapTip(
          `<strong>${esc(r.name)}</strong> (${esc(r.state)} · SA2)<br>` +
            `2024 Population: ${fmtInt(r.pop)}<br>` +
            `<strong>Est. deaths: ${fmtDec(r.deaths, 2)}/yr</strong> (range ${fmtDec(r.deaths_low, 1)}–${fmtDec(r.deaths_high, 1)})<br>` +
            `Per-capita risk: <strong>${fmtDec(r.rate_per_100k, 1)} / 100k</strong> · +${fmtDec(r.pm25_ugm3, 2)} µg/m³ PM2.5<br>` +
            `<span style="opacity:0.85">Top source: ${esc(r.top_facility)} (${fmtInt(r.top_share_pct)}%)</span>`,
          ev
        );
        return;
      }
    }
    hideMapTip();
  });
  svg.addEventListener('mouseleave', hideMapTip);
}

/* ── MORTALITY BREAKDOWN TABLE ── */
function renderMortHeader() {
  const thead = document.getElementById('env-mort-thead');
  if (!thead) return;
  const spec = MORT_VIEWS[state.mTab];
  thead.innerHTML = `<tr>${spec.cols
    .map((c) => {
      const active = state.mSort.sortKey === c.key;
      const arrow = active ? (state.mSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-msort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;
  thead.querySelectorAll('th[data-msort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.msort;
      if (state.mSort.sortKey === k) {
        state.mSort.sortDir = state.mSort.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.mSort.sortKey = k;
        state.mSort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderMortHeader();
      renderMortTable();
    });
  });
}

function renderMortTable() {
  if (!mort) return;
  const spec = MORT_VIEWS[state.mTab];
  let rows =
    state.mTab === 'facilities'
      ? mort.top_facilities || []
      : state.mTab === 'communities'
      ? mort.sa2_hotspots || []
      : state.mTab === 'industries'
      ? mort.industries || []
      : mort.states || [];

  const q = state.mSearch.trim().toLowerCase();
  if (state.mState && (state.mTab === 'facilities' || state.mTab === 'communities' || state.mTab === 'states')) {
    rows = rows.filter((r) => r.state === state.mState);
  }
  if (q) {
    rows = rows.filter((r) =>
      Object.values(r)
        .filter((v) => typeof v === 'string' || typeof v === 'number')
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }

  const sorted = sortBy(rows, state.mSort.sortKey, state.mSort.sortDir);
  const unit =
    state.mTab === 'facilities'
      ? 'facilities'
      : state.mTab === 'communities'
      ? 'SA2 communities'
      : state.mTab === 'industries'
      ? 'industry sectors'
      : 'states & territories';
  setText('env-mort-count', `${fmtInt(sorted.length)} ${unit}`);

  const tbody = document.getElementById('env-mort-tbody');
  if (!tbody) return;
  const visible = sorted.slice(0, 120);
  tbody.innerHTML = visible
    .map((r, i) => {
      const rowCls = spec.clickable ? ' class="env-loc-row" data-loc-idx="' + i + '" title="Click to zoom to this location on the map"' : '';
      return `<tr${rowCls}>${spec.cols
        .map((c) => {
          const dyn = c.cellClass ? c.cellClass(r) : '';
          const cls = [c.num ? 'num' : '', dyn].filter(Boolean).join(' ');
          return `<td${cls ? ` class="${cls}"` : ''}>${c.render(r)}</td>`;
        })
        .join('')}</tr>`;
    })
    .join('');

  if (spec.clickable) {
    tbody.querySelectorAll('tr[data-loc-idx]').forEach((tr) => {
      tr.addEventListener('click', () => {
        const item = visible[Number(tr.dataset.locIdx)];
        if (!item || item.lat == null || item.lon == null) return;
        const label = item.facility || item.name || 'Selected location';
        state.mCustomBox = {
          label: `${label} (${item.state})`,
          lonMin: item.lon - 1.6,
          lonMax: item.lon + 1.6,
          latMin: item.lat - 1.1,
          latMax: item.lat + 1.1,
          gridStep: 1,
        };
        state.mFocus = { lat: item.lat, lon: item.lon, label };
        document.querySelectorAll('[data-mzoom]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        renderMortalityMap();
        document.getElementById('env-mort-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }
}

/* ── EXISTING NPI POSTCODE, FACILITY & NATIONAL TABLES ── */
function renderNationalTrends() {
  const rows = data?.pollutants_national || [];
  const tbody = document.getElementById('env-national-tbody');
  if (!tbody) return;
  tbody.innerHTML = rows
    .map((p) => {
      const cls = p.yoy_pct > 2 ? 'cell-bad' : p.yoy_pct < -2 ? 'cell-good' : '';
      return `<tr>
        <td class="cell-primary">${esc(p.substance)}</td>
        <td class="num">${fmtInt(p.latest_tonnes)} t</td>
        <td class="num">${fmtInt(p.prev_tonnes)} t</td>
        <td class="num ${cls}">${p.yoy_pct > 0 ? '+' : ''}${fmtPct(p.yoy_pct)}</td>
      </tr>`;
    })
    .join('');
}

function renderPostcodes() {
  if (!data?.postcodes_top300) return;
  const q = state.pcSearch.trim().toLowerCase();
  let rows = data.postcodes_top300;
  if (state.pcState) rows = rows.filter((p) => p.state === state.pcState);
  if (q) {
    rows = rows.filter((p) =>
      `${p.postcode} ${p.suburbs} ${p.state} ${p.top_facility}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.pcSort.sortKey, state.pcSort.sortDir);
  setText('env-pc-count', `${fmtInt(sorted.length)} postcodes`);
  const tbody = document.getElementById('env-pc-tbody');
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map(
      (p) => `<tr>
        <td>
          <span class="cell-primary cell-mono">${esc(p.postcode)}</span> <span class="cell-mono" style="color:var(--ink-muted)">${esc(p.state)}</span>
          <span class="cell-sub">${esc((p.suburbs || '').slice(0, 90))}</span>
        </td>
        <td>${esc(p.top_facility)}<span class="cell-sub">${fmtInt(p.facilities)} reporting facilities</span></td>
        <td class="num cell-primary">${fmtDec(p.pm25_tonnes, 1)} t</td>
        <td class="num">${fmtDec(p.so2_tonnes, 1)} t</td>
        <td class="num">${fmtDec(p.nox_tonnes, 1)} t</td>
        <td class="num">${fmtInt(p.lead_kg)} kg</td>
        <td class="num">${fmtDec(p.mercury_kg, 1)} kg</td>
      </tr>`
    )
    .join('');
}

function renderFacHeader() {
  const thead = document.getElementById('env-fac-thead');
  if (!thead) return;
  const spec = FAC_VIEWS[state.facView];
  thead.innerHTML = `<tr>${spec.cols
    .map((c) => {
      const active = state.facSort.sortKey === c.key;
      const arrow = active ? (state.facSort.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
      return `<th class="${c.num ? 'num ' : ''}is-sortable" data-sort="${esc(c.key)}" data-default-dir="${c.defaultDir || 'desc'}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
    })
    .join('')}</tr>`;
  thead.querySelectorAll('th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (state.facSort.sortKey === k) {
        state.facSort.sortDir = state.facSort.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.facSort.sortKey = k;
        state.facSort.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderFacHeader();
      renderFacilities();
    });
  });
}

function renderFacilities() {
  if (!data) return;
  const spec = FAC_VIEWS[state.facView];
  let rows =
    state.facFocus === 'pm25'
      ? data.top_pm25_facilities || []
      : state.facFocus === 'so2'
      ? data.top_so2_facilities || []
      : state.facFocus === 'metals'
      ? data.top_heavy_metal_facilities || []
      : data.facilities_top300 || [];

  const q = state.facSearch.trim().toLowerCase();
  if (q) {
    rows = rows.filter((f) =>
      `${f.facility} ${f.company} ${f.industry} ${f.suburb} ${f.state} ${f.postcode}`.toLowerCase().includes(q)
    );
  }
  const sorted = sortBy(rows, state.facSort.sortKey, state.facSort.sortDir);
  setText('env-fac-count', `${fmtInt(sorted.length)} industrial facilities`);
  const tbody = document.getElementById('env-fac-tbody');
  tbody.innerHTML = sorted
    .slice(0, 150)
    .map(
      (f) => `<tr>${spec.cols
        .map((c) => {
          const dyn = c.cellClass ? c.cellClass(f) : '';
          const cls = [c.num ? 'num' : '', dyn].filter(Boolean).join(' ');
          return `<td${cls ? ` class="${cls}"` : ''}>${c.render(f)}</td>`;
        })
        .join('')}</tr>`
    )
    .join('');
}

async function boot() {
  initTabs(document);
  bindSortHeaders(document.getElementById('env-pc-table'), state.pcSort, renderPostcodes);
  renderFacHeader();
  renderMortHeader();

  // Mortality map controls
  document.querySelectorAll('[data-mzoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mZoom = btn.dataset.mzoom;
      state.mCustomBox = null;
      state.mFocus = null;
      document.querySelectorAll('[data-mzoom]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderMortalityMap();
    });
  });
  document.querySelectorAll('[data-mlayer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mLayer = btn.dataset.mlayer;
      document.querySelectorAll('[data-mlayer]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderMortalityMap();
    });
  });
  document.querySelectorAll('[data-mmetric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mMetric = btn.dataset.mmetric;
      document.querySelectorAll('[data-mmetric]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderMortalityMap();
    });
  });
  document.querySelectorAll('[data-mtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.mtab;
      if (!MORT_VIEWS[next]) return;
      state.mTab = next;
      state.mSort = { ...MORT_VIEWS[next].defaultSort };
      document.querySelectorAll('[data-mtab]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const stSel = document.getElementById('env-mort-state');
      if (stSel) stSel.disabled = next === 'industries';
      renderMortHeader();
      renderMortTable();
    });
  });
  document.getElementById('env-mort-search')?.addEventListener('input', (e) => {
    state.mSearch = e.target.value;
    renderMortTable();
  });
  document.getElementById('env-mort-state')?.addEventListener('change', (e) => {
    state.mState = e.target.value;
    renderMortTable();
  });

  // Existing NPI controls
  document.querySelectorAll('[data-eview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.eview;
      if (!FAC_VIEWS[next]) return;
      state.facView = next;
      state.facSort = { ...FAC_VIEWS[next].defaultSort };
      document.querySelectorAll('[data-eview]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderFacHeader();
      renderFacilities();
    });
  });
  document.getElementById('env-pc-search')?.addEventListener('input', (e) => {
    state.pcSearch = e.target.value;
    renderPostcodes();
  });
  document.getElementById('env-pc-state')?.addEventListener('change', (e) => {
    state.pcState = e.target.value;
    renderPostcodes();
  });
  document.getElementById('env-fac-search')?.addEventListener('input', (e) => {
    state.facSearch = e.target.value;
    renderFacilities();
  });
  document.querySelectorAll('[data-fac-focus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.facFocus = btn.dataset.facFocus;
      document.querySelectorAll('[data-fac-focus]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (state.facFocus === 'pm25') { state.facView = 'air'; state.facSort = { sortKey: 'pm25_kg', sortDir: 'desc' }; }
      else if (state.facFocus === 'so2') { state.facView = 'air'; state.facSort = { sortKey: 'so2_kg', sortDir: 'desc' }; }
      else if (state.facFocus === 'metals') { state.facView = 'toxins'; state.facSort = { sortKey: 'lead_kg', sortDir: 'desc' }; }
      document.querySelectorAll('[data-eview]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.eview === state.facView)));
      renderFacHeader();
      renderFacilities();
    });
  });

  try {
    const [idxRes, mortRes] = await Promise.all([
      fetchJson('ausenv/ausenv_index.json'),
      fetchJson('ausenv/ausenv_mortality.json').catch(() => null),
    ]);
    data = idxRes;
    mort = mortRes;

    const t = data.totals || {};
    const pm = (data.pollutants_national || []).find((p) => p.substance.includes('PM2.5'));
    const so2 = (data.pollutants_national || []).find((p) => p.substance.includes('Sulfur'));
    setText('env-updated', `${data.latest_year} · ${fmtDate(data.built_at)}`);
    setText('kpi-e-fac', fmtInt(t.facilities_latest_year));
    setText('kpi-e-fac-sub', `Reporting industrial sites across ${fmtInt(t.postcodes_with_emitters)} postcodes`);
    setText('kpi-e-pm25', pm ? `${fmtInt(pm.latest_tonnes)} t` : '—');
    setText('kpi-e-pm25-sub', pm ? `National industrial PM2.5 (${pm.yoy_pct > 0 ? '+' : ''}${fmtPct(pm.yoy_pct)} vs ${data.prev_year})` : '');
    setText('kpi-e-so2', so2 ? `${fmtInt(so2.latest_tonnes)} t` : '—');
    setText('kpi-e-so2-sub', so2 ? `National SO₂ (${so2.yoy_pct > 0 ? '+' : ''}${fmtPct(so2.yoy_pct)} YoY)` : '');
    if (pm) setText('tick-env', `${fmtInt(pm.latest_tonnes)} t`);

    if (mort?.summary) {
      const ms = mort.summary;
      setText('kpi-e-mort', `~${fmtInt(ms.total_deaths_central)} / yr`);
      setText(
        'kpi-e-mort-sub',
        `Range ${fmtInt(ms.total_deaths_low)}–${fmtInt(ms.total_deaths_high)} · ${fmtInt(ms.total_qlars_lost)} QLARs/yr`
      );
      setText(
        'env-map-range',
        `Central: ~${fmtInt(ms.total_deaths_central)}/yr (Low ${fmtInt(ms.total_deaths_low)} – High ${fmtInt(ms.total_deaths_high)}) · Coal power ${fmtInt(ms.coal_power_deaths)}/yr (${fmtPct((ms.coal_power_deaths / ms.total_deaths_central) * 100, 0)})`
      );
      const f3 = document.getElementById('env-find-3');
      if (f3) {
        const topSt = (mort.states || [])[0];
        f3.innerHTML = `Industrial air pollution is linked to <strong>~${fmtInt(ms.total_deaths_central)} premature deaths/yr</strong> (range ${fmtInt(ms.total_deaths_low)}–${fmtInt(ms.total_deaths_high)}, ~${fmtInt(ms.total_qlars_lost)} QLARs) — <strong>${fmtInt(ms.coal_power_deaths)}/yr</strong> from coal power and <strong>${fmtInt(ms.other_industry_deaths)}/yr</strong> from other industry${topSt ? ` (${esc(topSt.state)} bears ${fmtDec(topSt.deaths_central, 0)}/yr)` : ''}.`;
      }
      const mStates = [...new Set((mort.states || []).map((s) => s.state).filter(Boolean))].sort();
      const mstSel = document.getElementById('env-mort-state');
      if (mstSel) {
        mstSel.innerHTML =
          `<option value="">All states</option>` +
          mStates.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
      }
      renderMortalityMap();
      renderMortTable();
    } else {
      setText('kpi-e-mort', '—');
      setText('kpi-e-mort-sub', 'Spatial mortality model feed unavailable');
    }

    const topPc = [...(data.postcodes_top300 || [])].sort((a, b) => (b.pm25_tonnes || 0) - (a.pm25_tonnes || 0))[0];
    const f1 = document.getElementById('env-find-1');
    if (f1 && topPc) {
      f1.innerHTML = `Postcode <strong>${esc(topPc.postcode)} (${esc(topPc.state)})</strong> leads Australia at <strong>${fmtDec(topPc.pm25_tonnes, 1)} t PM2.5</strong> across ${fmtInt(topPc.facilities)} facilities (led by ${esc(topPc.top_facility)}).`;
    }
    const topBenz = [...(data.facilities_top300 || [])].sort((a, b) => (b.benzene_kg || 0) - (a.benzene_kg || 0))[0];
    const f2 = document.getElementById('env-find-2');
    if (f2 && topBenz) {
      f2.innerHTML = `<strong>${esc(topBenz.facility)}</strong> (${esc(topBenz.company)}, ${esc(topBenz.state)}) emitted <strong>${fmtDec((topBenz.benzene_kg || 0) / 1000, 1)} t of carcinogenic benzene</strong> in ${esc(data.latest_year)}.`;
    }

    const states = [...new Set((data.postcodes_top300 || []).map((p) => p.state).filter(Boolean))].sort();
    const stSel = document.getElementById('env-pc-state');
    if (stSel) stSel.innerHTML = `<option value="">All states</option>` + states.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

    renderNationalTrends();
    renderPostcodes();
    renderFacilities();
  } catch (err) {
    const s = document.getElementById('env-status');
    if (s) {
      s.classList.add('is-error');
      s.textContent = `Error loading NPI Environment feed: ${err.message}`;
    }
  }
}

boot();
