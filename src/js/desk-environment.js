import {
  esc,
  fetchJson,
  fmtInt,
  fmtDec,
  fmtAud,
  fmtPct,
  fmtDate,
  setText,
  initTabs,
  sortBy,
  bindSortHeaders,
} from './core.js';

let data = null;
let mort = null;
let hospitalsData = null;

// Leaflet map & layer handles
let lmap = null;
let baseTileLayer = null;
let labelTileLayer = null;
let sa2Renderer = null;
let plumeRenderer = null;
let facRenderer = null;
let sa2Layer = null;
let plumeLayer = null;
let reachLayer = null;
let facLayer = null;
let hospLayer = null;
let jumpIndex = [];
const markerByKey = new Map();

const SECTOR_META = {
  coal_power: { label: 'Coal Power', color: '#96281B' },
  metals: { label: 'Steel, Aluminium & Smelters', color: '#C26619' },
  refining: { label: 'Refining & Oil/Gas', color: '#1F4E79' },
  mining: { label: 'Mining & Quarrying', color: '#596A47' },
  other: { label: 'Other Industry', color: '#6A527A' },
};

const POPUP_OPTS = {
  maxWidth: 295,
  autoPanPaddingTopLeft: [48, 16],
  autoPanPaddingBottomRight: [16, 16],
};

const ZOOM_PRESETS = {
  all: { label: 'Australia', center: [-27.5, 134.2], zoom: 4 },
  nsw: { label: 'NSW · Hunter, Sydney & Illawarra', center: [-33.35, 151.1], zoom: 8 },
  vic: { label: 'VIC · Latrobe Valley & Melbourne', center: [-38.05, 145.75], zoom: 8 },
  qld_se: { label: 'QLD · South East & Gladstone', center: [-25.9, 151.8], zoom: 7 },
  mt_isa: { label: 'QLD · Mount Isa Industrial Corridor', center: [-20.73, 139.49], zoom: 11 },
  wa: { label: 'WA · Perth, Kwinana & Collie', center: [-32.7, 116.0], zoom: 8 },
  sa: { label: 'SA · Adelaide, Port Pirie & Whyalla', center: [-33.85, 138.1], zoom: 8 },
};

const state = {
  mZoom: 'all',
  mLayer: 'sources', // 'sources' | 'sa2' | 'both'
  mMetric: 'deaths', // 'deaths' | 'rate'
  showHospitals: false,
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

/* ── COLOUR SCALE & LEGEND ── */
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
  const showSa2 = state.mLayer === 'sa2' || state.mLayer === 'both';
  const showSources = state.mLayer === 'sources' || state.mLayer === 'both';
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
        ['#7C1B15', '3.5+ / yr'],
      ];

  const sourceLegend = showSources
    ? `<span class="env-leg-group">
        <strong>Primary Sources (sized by deaths/yr):</strong>
        ${Object.values(SECTOR_META)
          .map((m) => `<span><span class="env-leg-swatch" style="background:${m.color}"></span>${m.label}</span>`)
          .join('')}
        ${state.mLayer === 'sources' ? '<span style="opacity:0.8">· Faint rings = 50% mortality reach</span>' : ''}
      </span>`
    : '';

  const sa2Legend = showSa2
    ? `<span class="env-leg-group">
        <strong>SA2 Suburbs (${isRate ? 'Per-Capita' : 'Annual Deaths'}):</strong>
        ${stops.map(([c, lbl]) => `<span><span class="env-leg-swatch" style="background:${c}"></span>${lbl}</span>`).join('')}
      </span>`
    : '';

  const hospLegend = state.showHospitals
    ? `<span class="env-leg-group"><span><span class="env-leg-hosp">+</span>Public Hospital</span></span>`
    : '';

  el.innerHTML = `${sourceLegend}${sa2Legend}${hospLegend}`;
}

function updateMapTitle(regionLabel) {
  let prefix = 'Primary Industrial Sources of Premature Air-Pollution Deaths';
  if (state.mLayer === 'sa2') {
    prefix =
      state.mMetric === 'rate'
        ? 'Estimated Per-Capita Industrial Air-Pollution Mortality Risk (/100k)'
        : 'Estimated Annual Premature Deaths by SA2 Community';
  } else if (state.mLayer === 'both') {
    prefix = 'Primary Industrial Sources & Affected SA2 Communities';
  }
  setText('env-map-title', `${prefix} — ${regionLabel || 'Australia'}`);
}

function showFacilityReach(f) {
  if (!lmap || !reachLayer || !window.L) return;
  const L = window.L;
  reachLayer.clearLayers();
  const col = (SECTOR_META[f.sector_group] || SECTOR_META.other).color;
  const r50m = (f.r50_km || 30) * 1000;
  const r80m = (f.r80_km || 70) * 1000;
  L.circle([f.lat, f.lon], {
    renderer: plumeRenderer,
    pane: 'plumePane',
    radius: r80m,
    color: col,
    weight: 1.2,
    dashArray: '5 5',
    fillColor: col,
    fillOpacity: 0.05,
    interactive: false,
  }).addTo(reachLayer);
  L.circle([f.lat, f.lon], {
    renderer: plumeRenderer,
    pane: 'plumePane',
    radius: r50m,
    color: col,
    weight: 1.8,
    fillColor: col,
    fillOpacity: 0.11,
    interactive: false,
  }).addTo(reachLayer);
}

/* ── LEAFLET INTERACTIVE PAN & ZOOM SLIPPY MAP ── */
function applyBasemapTiles() {
  if (!lmap || !window.L) return;
  const L = window.L;
  const dark = document.documentElement.dataset.theme === 'dark';
  const baseUrl = dark
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
    : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
  const refUrl = dark
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
    : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';

  if (baseTileLayer) lmap.removeLayer(baseTileLayer);
  if (labelTileLayer) lmap.removeLayer(labelTileLayer);

  baseTileLayer = L.tileLayer(baseUrl, {
    maxZoom: 16,
    attribution: 'Tiles &copy; Esri',
  }).addTo(lmap);

  labelTileLayer = L.tileLayer(refUrl, {
    maxZoom: 16,
    pane: 'labelPane',
    opacity: 0.88,
    updateWhenZooming: false,
    keepBuffer: 1,
  }).addTo(lmap);
}

function initLeafletMap() {
  const host = document.getElementById('env-mort-map');
  if (!host || !window.L || lmap) return;
  const L = window.L;

  lmap = L.map(host, {
    center: ZOOM_PRESETS.all.center,
    zoom: ZOOM_PRESETS.all.zoom,
    minZoom: 3,
    maxZoom: 15,
    scrollWheelZoom: true,
    zoomControl: true,
  });
  if (lmap.attributionControl) lmap.attributionControl.setPrefix('Leaflet');

  // Explicit panes: base tiles (200) -> plumes (405) -> SA2 bubbles (410) -> reference labels (420) -> facilities (435) -> hospitals (450)
  lmap.createPane('plumePane');
  lmap.getPane('plumePane').style.zIndex = 405;
  lmap.getPane('plumePane').style.pointerEvents = 'none';
  lmap.createPane('sa2Pane');
  lmap.getPane('sa2Pane').style.zIndex = 410;
  lmap.createPane('labelPane');
  lmap.getPane('labelPane').style.zIndex = 420;
  lmap.getPane('labelPane').style.pointerEvents = 'none';
  lmap.createPane('facPane');
  lmap.getPane('facPane').style.zIndex = 435;
  lmap.createPane('hospPane');
  lmap.getPane('hospPane').style.zIndex = 450;

  plumeRenderer = L.svg({ pane: 'plumePane' });
  sa2Renderer = L.svg({ pane: 'sa2Pane' });
  facRenderer = L.svg({ pane: 'facPane' });
  applyBasemapTiles();

  plumeLayer = L.layerGroup().addTo(lmap);
  reachLayer = L.layerGroup().addTo(lmap);
  sa2Layer = L.layerGroup().addTo(lmap);
  facLayer = L.layerGroup().addTo(lmap);
  hospLayer = L.layerGroup();

  lmap.on('click', () => {
    if (reachLayer) reachLayer.clearLayers();
  });

  // Keep circle radii nicely proportioned as the user zooms in & out
  lmap.on('zoomend', () => {
    const z = lmap.getZoom();
    const sa2Scale = z <= 5 ? 1.0 : z <= 7 ? 1.25 : z <= 9 ? 1.55 : 1.85;
    sa2Layer.eachLayer((layer) => {
      if (layer._baseRadius) layer.setRadius(layer._baseRadius * sa2Scale);
    });
    const facScale = z <= 5 ? 1.0 : z <= 7 ? 1.15 : z <= 9 ? 1.3 : 1.45;
    facLayer.eachLayer((layer) => {
      if (layer._baseRadius) layer.setRadius(layer._baseRadius * facScale);
    });
  });

  // Delegate "Zoom in closer (+)" button clicks inside Leaflet popups
  host.addEventListener('click', (ev) => {
    const btn = ev.target.closest?.('.env-pop-zoombtn');
    if (!btn) return;
    const lat = Number(btn.dataset.lat);
    const lon = Number(btn.dataset.lon);
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
      const nextZoom = Math.min(13, Math.max(lmap.getZoom() + 2, 11));
      lmap.flyTo([lat, lon], nextZoom, { duration: 0.6 });
    }
  });

  // Sync dark/light tiles whenever user toggles Dark mode
  new MutationObserver(() => applyBasemapTiles()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

function buildJumpList() {
  const dl = document.getElementById('env-map-datalist');
  if (!dl || !mort) return;
  jumpIndex = [];
  for (const f of mort.top_facilities || []) {
    jumpIndex.push({
      label: `${f.facility} (${f.state}) — Facility`,
      search: `${f.facility} ${f.company} ${f.suburb} ${f.postcode} ${f.state}`.toLowerCase(),
      lat: f.lat,
      lon: f.lon,
      zoom: 11,
      key: `fac:${f.facility}`,
    });
  }
  for (const r of mort.sa2_hotspots || []) {
    jumpIndex.push({
      label: `${r.name} (${r.state}) — SA2 Community`,
      search: `${r.name} ${r.state} ${r.top_facility}`.toLowerCase(),
      lat: r.lat,
      lon: r.lon,
      zoom: 11,
      key: `sa2:${r.code}`,
    });
  }
  if (hospitalsData?.hospitals) {
    for (const h of hospitalsData.hospitals) {
      if (h.latitude == null || h.longitude == null) continue;
      jumpIndex.push({
        label: `${h.hospital_name} (${h.state}) — Public Hospital`,
        search: `${h.hospital_name} ${h.state} ${h.lhn || ''}`.toLowerCase(),
        lat: Number(h.latitude),
        lon: Number(h.longitude),
        zoom: 12,
        key: `hosp:${h.hospital_name}`,
      });
    }
  }
  dl.innerHTML = jumpIndex
    .slice(0, 750)
    .map((item) => `<option value="${esc(item.label)}"></option>`)
    .join('');
}

function renderMapLayers() {
  if (!lmap || !mort || !window.L) return;
  const L = window.L;
  plumeLayer.clearLayers();
  reachLayer.clearLayers();
  sa2Layer.clearLayers();
  facLayer.clearLayers();
  markerByKey.clear();

  const isRate = state.mMetric === 'rate';
  const z = lmap.getZoom();
  const zScale = z <= 5 ? 1.0 : z <= 7 ? 1.25 : z <= 9 ? 1.55 : 1.85;
  const facScale = z <= 5 ? 1.0 : z <= 7 ? 1.15 : z <= 9 ? 1.3 : 1.45;
  const showSa2 = state.mLayer === 'sa2' || state.mLayer === 'both';
  const showSources = state.mLayer === 'sources' || state.mLayer === 'both';

  // Toggle suburb-metric buttons dimmed when viewing Primary Sources only
  const metricBtns = document.querySelectorAll('[data-mmetric]');
  metricBtns.forEach((b) => {
    b.style.opacity = showSa2 ? '1' : '0.45';
  });

  // 1. Ambient Plume Reach Halos (only in clean Primary Sources + Plumes mode)
  if (state.mLayer === 'sources') {
    for (const f of mort.top_facilities || []) {
      if ((f.deaths_central || 0) < 12) continue;
      const col = (SECTOR_META[f.sector_group] || SECTOR_META.other).color;
      L.circle([f.lat, f.lon], {
        renderer: plumeRenderer,
        pane: 'plumePane',
        radius: (f.r50_km || 50) * 1000,
        color: col,
        weight: 0.9,
        dashArray: '4 4',
        opacity: 0.35,
        fillColor: col,
        fillOpacity: 0.055,
        interactive: false,
      }).addTo(plumeLayer);
    }
  }

  // 2. SA2 Community Bubbles (only when user picks Suburb Dots or Both)
  if (showSa2) {
    const sortedSa2 = [...(mort.sa2_hotspots || [])].sort((a, b) =>
      isRate ? a.rate_per_100k - b.rate_per_100k : a.deaths - b.deaths
    );
    for (const r of sortedSa2) {
      const val = isRate ? r.rate_per_100k : r.deaths;
      const baseR = isRate
        ? Math.max(4.5, Math.min(18, Math.sqrt(Math.max(0.5, val)) * 2.2))
        : Math.max(4.5, Math.min(20, Math.sqrt(Math.max(0.08, val)) * 5.4));
      const fill = bubbleColor(val, state.mMetric);
      const circle = L.circleMarker([r.lat, r.lon], {
        renderer: sa2Renderer,
        pane: 'sa2Pane',
        radius: baseR * zScale,
        fillColor: fill,
        fillOpacity: 0.7,
        color: '#7C1B15',
        weight: 0.85,
        opacity: 0.65,
      });
      circle._baseRadius = baseR;
      circle.bindTooltip(
        `<strong>${esc(r.name)}</strong> (${esc(r.state)}) · ${fmtDec(r.deaths, 2)}/yr · ${fmtDec(r.rate_per_100k, 1)}/100k`,
        { direction: 'top', className: 'env-hover-tip', offset: [0, -6] }
      );
      circle.bindPopup(`
        <div class="env-pop-kicker">ABS SA2 Community · ${esc(r.state)}</div>
        <h3 class="env-pop-title">${esc(r.name)}</h3>
        <div class="env-pop-stat">~${fmtDec(r.deaths, 2)} est. deaths / yr <span style="font-weight:400;color:var(--ink-muted)">(${fmtDec(r.deaths_low, 1)}–${fmtDec(r.deaths_high, 1)})</span></div>
        <div class="env-pop-meta">
          Per-capita risk: <strong>${fmtDec(r.rate_per_100k, 1)} / 100k</strong> · +${fmtDec(r.pm25_ugm3, 2)} µg/m³ PM2.5<br>
          2024 Population: ${fmtInt(r.pop)} · Life-years lost: ${fmtDec(r.qlars, 1)} QLARs/yr
        </div>
        <hr class="env-pop-rule">
        <div class="env-pop-meta">Primary source: <strong>${esc(r.top_facility)}</strong> (${fmtInt(r.top_share_pct)}% share)</div>
        <button type="button" class="env-pop-zoombtn" data-lat="${r.lat}" data-lon="${r.lon}">Zoom in closer (+)</button>
      `, POPUP_OPTS);
      circle.addTo(sa2Layer);
      markerByKey.set(`sa2:${r.code}`, circle);
    }
  }

  // 3. Top-120 Primary Emitting Sources (proportional sector-coloured circles in Sources mode, or sharp navy diamonds in Both mode)
  if (showSources) {
    const sortedFac = [...(mort.top_facilities || [])].sort((a, b) => a.deaths_central - b.deaths_central);
    for (const f of sortedFac) {
      const sec = SECTOR_META[f.sector_group] || SECTOR_META.other;
      const retNote = f.retirement_year
        ? `<div class="env-pop-meta" style="margin-top:0.22rem">Announced retirement: <strong>${esc(f.retirement_year)}</strong> (AEMO ISP)</div>`
        : '';
      const reachNote = f.r50_km
        ? `<div class="env-pop-meta">Modeled mortality reach: <strong>50% within ${fmtInt(f.r50_km)} km</strong> · 80% within ${fmtInt(f.r80_km)} km</div>`
        : '';
      const popupHtml = `
        <div class="env-pop-kicker">${esc(sec.label)} · ${esc(f.state)}</div>
        <h3 class="env-pop-title">${esc(f.facility)}</h3>
        <div class="env-pop-meta" style="margin-bottom:0.32rem">${esc(f.company)} · ${esc(f.industry)}</div>
        <div class="env-pop-stat">~${fmtDec(f.deaths_central, 1)} est. deaths / yr <span style="font-weight:400;color:var(--ink-muted)">(${fmtDec(f.deaths_low, 0)}–${fmtDec(f.deaths_high, 0)})</span></div>
        <div class="env-pop-meta">
          Life-years lost: <strong>${fmtInt(f.qlars_lost)} QLARs/yr</strong><br>
          Air: ${fmtDec(f.pm25_t, 1)} t PM2.5 · ${fmtInt(f.so2_t)} t SO₂ · ${fmtInt(f.nox_t)} t NOx
        </div>
        <hr class="env-pop-rule">
        ${reachNote}
        <div class="env-pop-meta">Most impacted SA2: <strong>${esc(f.top_impacted_sa2)}</strong></div>
        ${retNote}
        <button type="button" class="env-pop-zoombtn" data-lat="${f.lat}" data-lon="${f.lon}">Zoom in closer (+)</button>
      `;

      let mk;
      if (state.mLayer === 'sources') {
        const baseR = Math.max(4.5, Math.min(22, Math.sqrt(Math.max(0.4, f.deaths_central)) * 1.85));
        mk = L.circleMarker([f.lat, f.lon], {
          renderer: facRenderer,
          pane: 'facPane',
          radius: baseR * facScale,
          fillColor: sec.color,
          fillOpacity: 0.84,
          color: '#FAF6EC',
          weight: 1.4,
          opacity: 0.95,
        });
        mk._baseRadius = baseR;
      } else {
        const sz = Math.round(Math.max(8, Math.min(18, Math.sqrt(Math.max(0.5, f.deaths_central)) * 1.55)));
        const icon = L.divIcon({
          className: 'env-fac-icon',
          html: '<div class="env-fac-pin"></div>',
          iconSize: [sz, sz],
          iconAnchor: [sz / 2, sz / 2],
        });
        mk = L.marker([f.lat, f.lon], { pane: 'facPane', icon });
      }

      mk.bindTooltip(
        `<strong>${esc(f.facility)}</strong> (${esc(f.state)}) · ~${fmtDec(f.deaths_central, 1)} deaths/yr${f.r50_km ? ` · 50% reach ${fmtInt(f.r50_km)} km` : ''}`,
        { direction: 'top', className: 'env-hover-tip', offset: [0, -8] }
      );
      mk.bindPopup(popupHtml, POPUP_OPTS);
      mk.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        showFacilityReach(f);
      });
      mk.addTo(facLayer);
      markerByKey.set(`fac:${f.facility}`, { mk, fac: f });
    }
  }

  renderMapLegend();
}

function renderClosureChart() {
  const wrap = document.getElementById('env-closure-chart');
  const rows = mort?.closure_trajectory || [];
  if (!wrap || !rows.length) return;

  const W = 940;
  const rowH = 50;
  const padT = 18;
  const padB = 26;
  const padL = 325;
  const padR = 145;
  const H = padT + rows.length * rowH + padB;
  const maxVal = Math.max(...rows.map((r) => r.remaining_high || r.remaining_deaths || 1), 1000);
  const x = (v) => padL + (v / maxVal) * (W - padL - padR);

  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Projected drop in Australian industrial air-pollution deaths as coal power stations retire 2025 to 2040">`;
  const ticks = [0, 250, 500, 750, 1000, 1250].filter((t) => t <= maxVal * 1.02);
  for (const t of ticks) {
    const xt = x(t).toFixed(1);
    out += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
    out += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${fmtInt(t)}/yr</text>`;
  }

  rows.forEach((r, idx) => {
    const yMid = padT + idx * rowH + rowH / 2;
    const barH = 18;
    const x0 = x(0);
    const xVal = x(r.remaining_deaths);
    const xLo = x(r.remaining_low);
    const xHi = x(r.remaining_high);
    const barCol = idx === 0 ? '#96281B' : idx <= 2 ? '#B84B28' : '#2C6E58';

    out += `<text x="${padL - 12}" y="${(yMid - 3).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="12" font-weight="700" fill="var(--ink)">${r.year} · ${esc(r.label)}</text>`;
    out += `<text x="${padL - 12}" y="${(yMid + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${esc(r.note)}</text>`;

    // Uncertainty band whisker + central bar
    out += `<rect x="${x0.toFixed(1)}" y="${(yMid - barH / 2).toFixed(1)}" width="${Math.max(2, xVal - x0).toFixed(1)}" height="${barH}" fill="${barCol}" fill-opacity="0.88"/>`;
    out += `<line x1="${xLo.toFixed(1)}" y1="${yMid.toFixed(1)}" x2="${xHi.toFixed(1)}" y2="${yMid.toFixed(1)}" stroke="var(--ink)" stroke-width="1.5" stroke-opacity="0.65"/>`;
    out += `<line x1="${xLo.toFixed(1)}" y1="${(yMid - 4).toFixed(1)}" x2="${xLo.toFixed(1)}" y2="${(yMid + 4).toFixed(1)}" stroke="var(--ink)" stroke-width="1.5" stroke-opacity="0.65"/>`;
    out += `<line x1="${xHi.toFixed(1)}" y1="${(yMid - 4).toFixed(1)}" x2="${xHi.toFixed(1)}" y2="${(yMid + 4).toFixed(1)}" stroke="var(--ink)" stroke-width="1.5" stroke-opacity="0.65"/>`;

    const savedTxt = r.annual_lives_saved > 0 ? ` (−${fmtInt(r.annual_lives_saved)}/yr)` : ' (baseline)';
    out += `<text x="${(xHi + 8).toFixed(1)}" y="${(yMid + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="${idx === 0 ? 'var(--bad)' : 'var(--good)'}">${fmtInt(r.remaining_deaths)}/yr${savedTxt}</text>`;
  });

  out += '</svg>';
  wrap.innerHTML = out;
}

async function toggleHospitalsOverlay() {
  const btn = document.getElementById('env-hosp-toggle');
  if (!lmap || !window.L) return;
  const L = window.L;
  state.showHospitals = !state.showHospitals;
  if (btn) btn.setAttribute('aria-pressed', String(state.showHospitals));

  if (!state.showHospitals) {
    lmap.removeLayer(hospLayer);
    renderMapLegend();
    return;
  }

  if (!hospitalsData) {
    if (btn) btn.textContent = 'Loading hospitals…';
    try {
      hospitalsData = await fetchJson('aushealth/aushealth_index.json');
      buildJumpList();
    } catch (_) {
      state.showHospitals = false;
      if (btn) {
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = '+ Public Hospitals';
      }
      return;
    }
    if (btn) btn.textContent = '+ Public Hospitals';
  }

  hospLayer.clearLayers();
  const hospIcon = L.divIcon({
    className: 'env-hosp-icon',
    html: '<div class="env-hosp-pin">+</div>',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
  for (const h of hospitalsData.hospitals || []) {
    if (h.latitude == null || h.longitude == null) continue;
    const lat = Number(h.latitude);
    const lon = Number(h.longitude);
    const mk = L.marker([lat, lon], { pane: 'hospPane', icon: hospIcon });
    mk.bindTooltip(
      `<strong>${esc(h.hospital_name)}</strong> (${esc(h.state)})${h.ed_within_4h_pct != null ? ` · ED ≤4h: ${fmtPct(h.ed_within_4h_pct, 0)}` : ''}`,
      { direction: 'top', className: 'env-hover-tip', offset: [0, -8] }
    );
    mk.bindPopup(`
      <div class="env-pop-kicker">AIHW Public Hospital · ${esc(h.state)}</div>
      <h3 class="env-pop-title">${esc(h.hospital_name)}</h3>
      <div class="env-pop-stat is-hosp">${h.ed_within_4h_pct != null ? `ED ≤4h: ${fmtPct(h.ed_within_4h_pct, 0)}` : 'Public Hospital'}${h.ed_admitted_within_4h_pct != null ? ` · Admitted ≤4h: ${fmtPct(h.ed_admitted_within_4h_pct, 0)}` : ''}</div>
      <div class="env-pop-meta">
        ${esc(h.peer_group || '')}${h.lhn ? ` · ${esc(h.lhn)}` : ''}<br>
        ED visits: ${h.ed_presentations ? fmtInt(h.ed_presentations) + '/yr' : '—'} · Admissions: ${h.total_admissions ? fmtInt(h.total_admissions) + '/yr' : '—'}
      </div>
      <button type="button" class="env-pop-zoombtn" data-lat="${lat}" data-lon="${lon}">Zoom in closer (+)</button>
    `, POPUP_OPTS);
    mk.addTo(hospLayer);
    markerByKey.set(`hosp:${h.hospital_name}`, mk);
  }
  hospLayer.addTo(lmap);
  renderMapLegend();
}

function flyToLocation(lat, lon, zoom, label, markerKey = null) {
  if (!lmap) return;
  // Auto-enable SA2 layer if user clicked an SA2 community while in Primary Sources mode
  if (markerKey && markerKey.startsWith('sa2:') && state.mLayer === 'sources') {
    state.mLayer = 'both';
    document.querySelectorAll('[data-mlayer]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mlayer === 'both')));
    renderMapLayers();
  }
  updateMapTitle(label);
  document.querySelectorAll('[data-mzoom]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  lmap.flyTo([lat, lon], zoom, { duration: 0.75 });
  document.getElementById('env-mort-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (markerKey && markerByKey.has(markerKey)) {
    const entry = markerByKey.get(markerKey);
    const mk = entry?.mk || entry;
    if (entry?.fac) showFacilityReach(entry.fac);
    setTimeout(() => {
      if (mk && mk.openPopup) mk.openPopup();
    }, 650);
  }
}

function runJumpSearch() {
  const inp = document.getElementById('env-map-jump');
  if (!inp || !jumpIndex.length) return;
  const raw = inp.value.trim();
  if (!raw) return;
  const q = raw.toLowerCase();
  const exact = jumpIndex.find((x) => x.label.toLowerCase() === q);
  const hit = exact || jumpIndex.find((x) => x.search.includes(q));
  if (hit) {
    flyToLocation(hit.lat, hit.lon, hit.zoom, hit.label.split(' — ')[0], hit.key);
  }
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
      const rowCls = spec.clickable ? ' class="env-loc-row" data-loc-idx="' + i + '" data-tip="Click to fly to this location on the interactive map above."' : '';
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
        const key = item.facility ? `fac:${item.facility}` : item.code ? `sa2:${item.code}` : null;
        flyToLocation(item.lat, item.lon, 11, `${label} (${item.state})`, key);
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
  initTabs(document, (targetId) => {
    if (targetId === 'panel-mort' && lmap) {
      setTimeout(() => lmap.invalidateSize(), 60);
    }
  });
  bindSortHeaders(document.getElementById('env-pc-table'), state.pcSort, renderPostcodes);
  renderFacHeader();
  renderMortHeader();
  initLeafletMap();

  // Mortality map controls
  document.querySelectorAll('[data-mzoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.mzoom;
      const preset = ZOOM_PRESETS[k];
      if (!preset || !lmap) return;
      state.mZoom = k;
      document.querySelectorAll('[data-mzoom]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateMapTitle(preset.label);
      lmap.flyTo(preset.center, preset.zoom, { duration: 0.7 });
    });
  });
  document.getElementById('env-map-reset')?.addEventListener('click', () => {
    if (!lmap) return;
    state.mZoom = 'all';
    document.querySelectorAll('[data-mzoom]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mzoom === 'all')));
    updateMapTitle(ZOOM_PRESETS.all.label);
    lmap.flyTo(ZOOM_PRESETS.all.center, ZOOM_PRESETS.all.zoom, { duration: 0.7 });
    const inp = document.getElementById('env-map-jump');
    if (inp) inp.value = '';
  });
  document.getElementById('env-map-jump-go')?.addEventListener('click', runJumpSearch);
  document.getElementById('env-map-jump')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runJumpSearch();
    }
  });
  document.getElementById('env-map-jump')?.addEventListener('change', runJumpSearch);
  document.getElementById('env-hosp-toggle')?.addEventListener('click', toggleHospitalsOverlay);

  document.querySelectorAll('[data-mlayer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mLayer = btn.dataset.mlayer;
      document.querySelectorAll('[data-mlayer]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      updateMapTitle((ZOOM_PRESETS[state.mZoom] || ZOOM_PRESETS.all).label);
      renderMapLayers();
    });
  });
  document.querySelectorAll('[data-mmetric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mMetric = btn.dataset.mmetric;
      document.querySelectorAll('[data-mmetric]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      // Automatically switch to SA2 suburb dots if user clicks the Suburb Metric toggle while in Primary Sources mode
      if (state.mLayer === 'sources') {
        state.mLayer = 'sa2';
        document.querySelectorAll('[data-mlayer]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mlayer === 'sa2')));
      }
      updateMapTitle((ZOOM_PRESETS[state.mZoom] || ZOOM_PRESETS.all).label);
      renderMapLayers();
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
      fetchJson('ausenv/ausenv_mortality.json?v=3').catch(() => null),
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
      buildJumpList();
      renderMapLayers();
      renderClosureChart();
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

let ngerData = null;
const ngerState = {
  mode: 'all', // 'all' | 'zero'
  search: '',
  sortKey: 'scope1_t',
  sortDir: 'desc',
};

function renderNger() {
  const tbody = document.getElementById('env-ng-tbody');
  if (!tbody || !ngerData) return;
  const raw = ngerState.mode === 'zero' ? (ngerData.zero_tax_emitters || []) : (ngerData.top_emitters || []);
  const q = ngerState.search.trim().toLowerCase();
  const filtered = raw.filter((r) => !q || `${r.name} ${r.abn}`.toLowerCase().includes(q));
  const sorted = sortBy(filtered, ngerState.sortKey, ngerState.sortDir);
  setText('env-ng-count', `Showing ${fmtInt(sorted.length)} of ${fmtInt(raw.length)} NGER 2024–25 corporations`);
  tbody.innerHTML = sorted
    .map((r) => {
      const hasAto = r.ato_income != null;
      const isZero = r.zero_tax === true;
      return `<tr>
        <td>
          <span class="cell-primary">${esc(r.name)}</span>
          <span class="cell-sub">ABN ${esc(r.abn || '—')}${isZero ? ' · <strong style="color:var(--bad)">A$0 ATO Tax (FY25)</strong>' : ''}</span>
        </td>
        <td class="num cell-mono"><strong>${(r.scope1_t / 1e6).toFixed(2)} Mt</strong></td>
        <td class="num cell-mono" style="color:var(--ink-muted)">${(r.scope2_t / 1e6).toFixed(2)} Mt</td>
        <td class="num cell-mono">${(r.lic_pop_equiv / 1e6).toFixed(1)}M ppl</td>
        <td class="num cell-mono">${hasAto ? fmtAud(r.ato_income) : '<span style="color:var(--ink-muted)">—</span>'}</td>
        <td class="num cell-mono" style="${isZero ? 'color:var(--bad);font-weight:700' : ''}">${hasAto ? fmtAud(r.ato_tax) : '<span style="color:var(--ink-muted)">Not in ATO &gt;$100M</span>'}</td>
      </tr>`;
    })
    .join('');
}

async function loadNger() {
  try {
    ngerData = await fetchJson('ausenv/nger_carbon_tax_2025.json');
    const s = ngerData.summary || {};
    setText('kpi-ng-s1', `${s.total_scope1_mt} Mt`);
    setText('kpi-ng-s1-sub', `${fmtInt(s.corporations)} corps · Top 10 = ${s.top10_share_pct}% of Scope 1`);
    setText('kpi-ng-zero', `${s.zero_tax_s1_mt} Mt (${s.zero_tax_share_of_matched_s1_pct}%)`);
    setText('kpi-ng-zero-sub', `${fmtInt(s.zero_tax_corps)} exact-ABN A$0-tax firms (led by AGL & EnergyAustralia)`);
    setText('kpi-ng-lic', `${(s.lic_pop_equiv_m / 1000).toFixed(2)}B ppl`);
    setText('kpi-ng-lic-sub', `Low-Income Countries annual CO₂ equiv (0.28t/cap)`);
    setText('kpi-ng-tax', `A$${s.ato_matched_tax_b}B`);
    setText('kpi-ng-tax-sub', `ATO FY25 tax across ${fmtInt(s.ato_matched_corps)} matched corps (on A$${s.ato_matched_income_b}B)`);

    document.querySelectorAll('[data-ng-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ngerState.mode = btn.dataset.ngMode;
        document.querySelectorAll('[data-ng-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderNger();
      });
    });
    document.getElementById('env-ng-search')?.addEventListener('input', (e) => {
      ngerState.search = e.target.value;
      renderNger();
    });
    const tbl = document.getElementById('env-ng-table');
    if (tbl) bindSortHeaders(tbl, ngerState, () => renderNger());
    renderNger();
  } catch (err) {
    const tbody = document.getElementById('env-ng-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load NGER 2024–25 dataset: ${esc(err.message)}</td></tr>`;
  }
}

boot();
loadNger();

// --- Tab 6: Urban Heat & Tree Canopy Divide (50 Landsat 8/9 Scenes x 1,128 SA2s) ---
let uhData = null;
const uhState = { city: 'ALL', djOnly: false, search: '', sortKey: 'summer_lst_c', sortDir: 'desc' };

function renderUrbanHeat() {
  const tbody = document.getElementById('uh-tbody');
  if (!tbody || !uhData) return;
  let rows = uhState.djOnly ? (uhData.double_jeopardy_top40 || []) : (uhData.suburbs || []);
  if (uhState.city !== 'ALL') rows = rows.filter((r) => r.city_id === uhState.city);
  const q = uhState.search.trim().toLowerCase();
  if (q) rows = rows.filter((r) => `${r.sa2_name || ''} ${r.city || ''} ${r.nearest_hospital || ''}`.toLowerCase().includes(q));
  const sorted = sortBy(rows, uhState.sortKey, uhState.sortDir);
  const capped = sorted.slice(0, 200);
  setText('uh-count', `Showing ${fmtInt(capped.length)} of ${fmtInt(sorted.length)} matched suburbs (${fmtInt((uhData.suburbs || []).length)} total)`);
  tbody.innerHTML = capped
    .map((r) => {
      const dec = r.irsd_decile != null ? `D${r.irsd_decile}` : '—';
      const edStr = r.nearest_hosp_ed_4h_pct != null ? `${fmtPct(r.nearest_hosp_ed_4h_pct, 0)}` : '—';
      const edStyle = r.nearest_hosp_ed_4h_pct != null && r.nearest_hosp_ed_4h_pct <= 55 ? 'color:var(--bad);font-weight:700' : '';
      return `<tr>
        <td>
          <span class="cell-primary">${esc(r.sa2_name)}</span>
          <span class="cell-sub">${esc(r.city)} (${esc(r.state)}) · Pop ${fmtInt(r.pop_2024)}${r.nearest_hospital ? ` · ${esc(r.nearest_hospital)}` : ''}</span>
        </td>
        <td class="num cell-mono"><strong style="${r.summer_lst_c >= 43 ? 'color:var(--bad)' : ''}">${fmtDec(r.summer_lst_c, 1)}°C</strong></td>
        <td class="num cell-mono">+${fmtDec(r.uhi_excess_c, 1)}°C</td>
        <td class="num cell-mono" style="${r.canopy_pct < 35 ? 'color:var(--bad);font-weight:700' : ''}">${fmtPct(r.canopy_pct, 1)}</td>
        <td class="num cell-mono" style="${r.irsd_decile != null && r.irsd_decile <= 3 ? 'color:var(--bad);font-weight:700' : ''}">${dec}</td>
        <td class="num cell-mono" style="color:var(--good);font-weight:600">−${fmtDec(r.gpu_canopy_boost_drop_c, 2)}°C</td>
        <td class="num cell-mono" style="${edStyle}">${edStr}</td>
      </tr>`;
    })
    .join('');
}

async function loadUrbanHeat() {
  try {
    uhData = await fetchJson('ausenv/urban_heat_equity_2026.json');
    const s = uhData.summary || {};
    setText('kpi-uh-gap', `+${fmtDec((s.d1_mean_uhi_c || 8.32) - (s.d10_mean_uhi_c || 5.0), 1)}°C`);
    setText('kpi-uh-gap-sub', `D1 ${fmtDec(s.d1_mean_lst_c, 1)}°C vs D10 ${fmtDec(s.d10_mean_lst_c, 1)}°C (${fmtInt(s.suburbs_covered)} SA2s)`);
    setText('kpi-uh-can', `−${fmtDec((s.d10_canopy_pct || 79) - (s.d1_canopy_pct || 52.6), 1)}pp`);
    setText('kpi-uh-can-sub', `D1 ${fmtPct(s.d1_canopy_pct, 1)} vs D10 ${fmtPct(s.d10_canopy_pct, 1)} vegetation`);
    setText('kpi-uh-dj', `${fmtInt(s.double_jeopardy_suburbs)} SA2s`);
    setText('kpi-uh-dj-sub', `${(s.double_jeopardy_pop / 1e6).toFixed(2)}M people in hot + D1–4 + strained ED`);
    setText('kpi-uh-save', `${fmtDec(s.total_est_avoidable_deaths_yr, 0)} / yr`);
    setText('kpi-uh-save-sub', `Out of ${fmtDec(s.total_est_uhi_deaths_yr, 0)} est. UHI heat deaths/yr`);

    document.querySelectorAll('[data-uh-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uhState.city = btn.dataset.uhCity;
        document.querySelectorAll('[data-uh-city]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderUrbanHeat();
      });
    });
    const djBtn = document.getElementById('uh-dj-toggle');
    if (djBtn) {
      djBtn.addEventListener('click', () => {
        uhState.djOnly = !uhState.djOnly;
        djBtn.setAttribute('aria-pressed', String(uhState.djOnly));
        renderUrbanHeat();
      });
    }
    document.getElementById('uh-search')?.addEventListener('input', (e) => {
      uhState.search = e.target.value;
      renderUrbanHeat();
    });
    const tbl = document.getElementById('uh-table');
    if (tbl) bindSortHeaders(tbl, uhState, () => renderUrbanHeat());
    renderUrbanHeat();
  } catch (err) {
    const tbody = document.getElementById('uh-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load Urban Heat feed: ${esc(err.message)}</td></tr>`;
  }
}

// --- Tab 7: 11-Year Bushfire Smoke & WUI Insurance Cliff ---
let bfData = null;
const bfState = { view: 'wui', search: '' };

function renderBushfire() {
  const thead = document.getElementById('bf-thead');
  const tbody = document.getElementById('bf-tbody');
  if (!thead || !tbody || !bfData) return;
  const q = bfState.search.trim().toLowerCase();

  if (bfState.view === 'states') {
    const rows = (bfData.by_state || []).filter((r) => !q || String(r.state || '').toLowerCase().includes(q));
    setText('bf-count', `Showing ${fmtInt(rows.length)} Australian states & territories`);
    thead.innerHTML = `<tr>
      <th data-tip="Australian state or territory.">State / Territory</th>
      <th class="num" data-tip="ABS 2024 SA2 population covered.">2024 Pop</th>
      <th class="num" data-tip="11-year (2015–2025) annualized bushfire smoke premature deaths calibrated to MJA 2020 Black Summer anchor.">Bushfire Smoke / Yr</th>
      <th class="num" data-tip="Annual premature deaths caused every single year by industrial NPI coal & smelter PM2.5.">Industrial NPI / Yr</th>
      <th class="num" data-tip="Ratio of steady annual industrial pollution deaths to 11-year average bushfire smoke deaths.">Industrial ÷ Smoke</th>
      <th class="num" data-tip="Residents living in high-risk WUI bushfire insurance-cliff suburbs (score ≥ 40).">High-Risk WUI Pop</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => {
      const ratio = r.est_annual_smoke_deaths > 0 ? `${(r.est_npi_industrial_deaths / r.est_annual_smoke_deaths).toFixed(1)}×` : '—';
      return `<tr>
        <td><span class="cell-primary">${esc(r.state)}</span><span class="cell-sub">${fmtInt(r.suburbs)} SA2 suburbs · mean WUI ${fmtDec(r.mean_wui_score, 1)}</span></td>
        <td class="num cell-mono">${fmtInt(r.pop_2024)}</td>
        <td class="num cell-mono">${fmtDec(r.est_annual_smoke_deaths, 1)}</td>
        <td class="num cell-mono"><strong style="color:var(--bad)">${fmtDec(r.est_npi_industrial_deaths, 1)}</strong></td>
        <td class="num cell-mono"><strong>${ratio}</strong></td>
        <td class="num cell-mono">${fmtInt(r.high_risk_wui_pop)}</td>
      </tr>`;
    }).join('');
    return;
  }

  const raw = bfState.view === 'smoke' ? (bfData.top_50_smoke_mortality_suburbs || []) : (bfData.top_50_wui_insurance_cliff || []);
  const rows = raw.filter((r) => !q || `${r.sa2_name || ''} ${r.state || ''}`.toLowerCase().includes(q));
  setText('bf-count', `Showing ${fmtInt(rows.length)} suburbs (${bfState.view === 'smoke' ? 'Top 50 Smoke Mortality' : 'Top 50 WUI Insurance Cliff'})`);
  thead.innerHTML = `<tr>
    <th data-tip="ABS SA2 suburb name, state, and 2024 population.">Suburb &amp; State</th>
    <th class="num" data-tip="Composite 0–100 Wildland-Urban Interface bushfire & insurance-cliff score (15km 11-yr burn recurrence + Black Summer + smoke).">WUI Cliff Score</th>
    <th class="num" data-tip="ABS SEIFA IRSD decile (D1 = most disadvantaged, D10 = most advantaged).">SEIFA</th>
    <th class="num" data-tip="11-year average annual bushfire smoke PM2.5 exposure (µg/m³).">Avg Smoke PM2.5</th>
    <th class="num" data-tip="Peak 2019–20 Black Summer smoke PM2.5 exposure (µg/m³).">Black Summer PM2.5</th>
    <th class="num" data-tip="Estimated annualized bushfire smoke premature deaths per year in this SA2.">Est. Smoke Deaths/Yr</th>
  </tr>`;
  tbody.innerHTML = rows.map((r) => {
    const dec = r.irsd_decile != null ? `D${Math.round(r.irsd_decile)}` : '—';
    return `<tr>
      <td><span class="cell-primary">${esc(r.sa2_name)}</span><span class="cell-sub">${esc(r.state)} · Pop ${fmtInt(r.pop_2024)} · 15km burn freq ${fmtDec(r.wui_burn_freq_11yr, 2)}</span></td>
      <td class="num cell-mono"><strong style="${r.wui_insurance_cliff_score >= 70 ? 'color:var(--bad)' : ''}">${fmtDec(r.wui_insurance_cliff_score, 1)} / 100</strong></td>
      <td class="num cell-mono" style="${r.irsd_decile != null && r.irsd_decile <= 3 ? 'color:var(--bad);font-weight:700' : ''}">${dec}</td>
      <td class="num cell-mono">${fmtDec(r.mean_annual_smoke_pm25, 2)} µg/m³</td>
      <td class="num cell-mono">${fmtDec(r.black_summer_smoke_pm25, 2)} µg/m³</td>
      <td class="num cell-mono"><strong>${fmtDec(r.est_annual_smoke_deaths, 2)}/yr</strong></td>
    </tr>`;
  }).join('');
}

async function loadBushfire() {
  try {
    bfData = await fetchJson('ausenv/bushfire_smoke_risk_2026.json');
    const s = bfData.summary || {};
    setText('kpi-bf-avg', `${fmtDec(s.annualized_smoke_deaths_11yr_avg, 1)} / yr`);
    setText('kpi-bf-avg-sub', `Normal yr: ${fmtDec(s.normal_year_smoke_deaths_excl_bs, 1)}/yr · Black Summer: 417`);
    setText('kpi-bf-npi', `${fmtDec(s.npi_industrial_deaths_yr, 0)} / yr`);
    setText('kpi-bf-npi-sub', `${fmtDec(s.industrial_to_11yr_avg_smoke_ratio || 11.8, 1)}× 11-yr avg (${fmtDec(s.industrial_to_normal_smoke_ratio || 19.0, 1)}× normal yr)`);
    setText('kpi-bf-wui', `${(s.high_risk_wui_pop / 1e6).toFixed(2)}M ppl`);
    setText('kpi-bf-wui-sub', `${fmtInt(s.high_risk_wui_suburbs)} suburbs with WUI score ≥40`);
    setText('kpi-bf-d13', `${(s.high_risk_disadvantaged_d13_pop / 1e6).toFixed(2)}M ppl`);
    setText('kpi-bf-d13-sub', `44% of fire cliff sits in SEIFA D1–3 (ρ=${s.rho_seifa_wui_risk})`);

    document.querySelectorAll('[data-bf-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bfState.view = btn.dataset.bfView;
        document.querySelectorAll('[data-bf-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderBushfire();
      });
    });
    document.getElementById('bf-search')?.addEventListener('input', (e) => {
      bfState.search = e.target.value;
      renderBushfire();
    });
    renderBushfire();
  } catch (err) {
    const tbody = document.getElementById('bf-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Bushfire Smoke feed: ${esc(err.message)}</td></tr>`;
  }
}

// --- Tab 8: Satellite Methane Super-Emitters (4,798 Plumes / 58 AU Clusters) ---
let ch4Data = null;
const ch4State = { view: 'au', search: '' };

function renderMethane() {
  const thead = document.getElementById('ch4-thead');
  const tbody = document.getElementById('ch4-tbody');
  if (!thead || !tbody || !ch4Data) return;
  const q = ch4State.search.trim().toLowerCase();

  if (ch4State.view === 'cea') {
    const rows = (ch4Data.cea_benchmark_qlars_per_1k_usd || []).filter((r) => !q || `${r.intervention} ${r.category}`.toLowerCase().includes(q));
    setText('ch4-count', `Showing ${fmtInt(rows.length)} climate & global health QLAR/$1,000 benchmarks`);
    thead.innerHTML = `<tr>
      <th data-tip="Intervention and IEA / GiveWell marginal cost benchmark.">Intervention</th>
      <th data-tip="Intervention domain category.">Category</th>
      <th class="num" data-tip="Estimated Quality-Adjusted Life-Years above Replacement created per US$1,000 spent (climate mortality + ozone health co-benefits vs GiveWell).">QLARs / US$1,000</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.intervention)}</span></td>
      <td>${esc(r.category)}</td>
      <td class="num cell-mono"><strong style="${r.qlars_per_1k_usd >= 1 ? 'color:var(--good)' : ''}">${fmtDec(r.qlars_per_1k_usd, 2)}</strong></td>
    </tr>`).join('');
    return;
  }

  const raw = ch4State.view === 'global' ? (ch4Data.top_50_global_facilities || []) : (ch4Data.top_30_australia_facilities || []);
  const rows = raw.filter((r) => !q || `${r.region_label || ''} ${r.sector || ''}`.toLowerCase().includes(q));
  setText('ch4-count', `Showing ${fmtInt(rows.length)} ${ch4State.view === 'global' ? 'Global Top-50' : 'Australian Top-30'} satellite CH₄ clusters`);
  thead.innerHTML = `<tr>
    <th data-tip="Clustered facility basin (3.5 km GPU haversine cluster) and lat/lon coordinates.">Basin / Cluster &amp; Coordinates</th>
    <th data-tip="IPCC emissions sector code and abatement pathway.">Sector</th>
    <th class="num" data-tip="Number of independent Carbon Mapper satellite overpass plumes detected at this cluster.">Plumes</th>
    <th class="num" data-tip="Maximum observed instantaneous methane emission rate (kg CH₄/hr).">Max kg/hr</th>
    <th class="num" data-tip="Conservative annualised emissions in kilotonnes CO₂e/yr at 100-year GWP (28× CO₂).">kt CO₂e/yr (GWP100)</th>
    <th class="num" data-tip="Near-term 20-year warming equivalent in kilotonnes CO₂e/yr (GWP20 = 81× CO₂).">kt CO₂e/yr (GWP20)</th>
  </tr>`;
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.region_label)}</span><span class="cell-sub">${fmtDec(r.lat, 3)}, ${fmtDec(r.lon, 3)} · IEA cost ~US$${r.iea_abatement_usd_per_tco2e}/t</span></td>
    <td>${esc(r.sector)}</td>
    <td class="num cell-mono">${fmtInt(r.n_overpass_plumes)}</td>
    <td class="num cell-mono">${fmtInt(r.max_kg_hr)}</td>
    <td class="num cell-mono"><strong>${fmtDec(r.est_kt_co2e_gwp100_yr, 1)} kt</strong></td>
    <td class="num cell-mono" style="color:var(--bad);font-weight:700">${fmtDec(r.est_kt_co2e_gwp20_yr, 1)} kt</td>
  </tr>`).join('');
}

async function loadMethane() {
  try {
    ch4Data = await fetchJson('ausenv/methane_super_emitters_2026.json');
    const s = ch4Data.methane_summary || {};
    setText('kpi-ch4-au', `${fmtDec(s.australia_total_mt_co2e_gwp20_yr, 1)} Mt (GWP20)`);
    setText('kpi-ch4-au-sub', `${fmtDec(s.australia_total_mt_co2e_gwp100_yr, 2)} Mt GWP100 · ${fmtInt(s.australia_plumes)} AU plumes → ${fmtInt(s.australia_facilities)} sites`);
    const coalKt = (s.australia_sector_share || {})['Coal Mining (VAM / Drainage)'] || 9544;
    const coalPct = s.australia_total_mt_co2e_gwp100_yr ? (coalKt / (s.australia_total_mt_co2e_gwp100_yr * 1000)) * 100 : 74.8;
    setText('kpi-ch4-coal', `${fmtPct(coalPct, 1)} (${(coalKt / 1000).toFixed(2)} Mt)`);
    setText('kpi-ch4-glob', `${fmtDec(s.global_top200_mt_co2e_gwp100_yr, 0)} Mt / yr`);
    setText('kpi-ch4-glob-sub', `${fmtDec(s.global_top200_mt_co2e_gwp20_yr, 0)} Mt GWP20 · ${fmtInt(s.facilities_clustered_global)} global clusters`);

    document.querySelectorAll('[data-ch4-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ch4State.view = btn.dataset.ch4View;
        document.querySelectorAll('[data-ch4-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderMethane();
      });
    });
    document.getElementById('ch4-search')?.addEventListener('input', (e) => {
      ch4State.search = e.target.value;
      renderMethane();
    });
    renderMethane();
  } catch (err) {
    const tbody = document.getElementById('ch4-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Methane feed: ${esc(err.message)}</td></tr>`;
  }
}

loadUrbanHeat();
loadBushfire();
loadMethane();

// --- Tab 9: 37-Year JRC Satellite Floodplain & Combined Climate Uninsurability Atlas ---
let flData = null;
const flState = { view: 'combined', search: '' };

function renderFlood() {
  const thead = document.getElementById('fl-thead');
  const tbody = document.getElementById('fl-tbody');
  if (!thead || !tbody || !flData) return;
  const q = flState.search.trim().toLowerCase();

  if (flState.view === 'seifa') {
    const rows = (flData.by_seifa_decile || []).filter((r) => !q || `d${r.decile} decile ${r.decile}`.includes(q));
    setText('fl-count', `Showing ${fmtInt(rows.length)} ABS SEIFA IRSD deciles (2,349 SA2s)`);
    thead.innerHTML = `<tr>
      <th data-tip="ABS SEIFA Index of Relative Socio-economic Disadvantage decile (D1 = most disadvantaged, D10 = most advantaged).">ABS SEIFA IRSD Decile</th>
      <th class="num" data-tip="Total 2024 population living in this SEIFA decile.">2024 Pop</th>
      <th class="num" data-tip="Pop-weighted 37-year JRC satellite floodplain score (0–100).">Mean Flood Score</th>
      <th class="num" data-tip="Pop-weighted Combined Climate Uninsurability Index (Flood + Bushfire + Urban Heat, 0–100).">Combined Climate Score</th>
      <th class="num" data-tip="Residents living in high-flood suburbs (score ≥ 35) within this decile.">High-Flood Pop</th>
    </tr>`;
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">SEIFA Decile ${r.decile}${r.decile === 1 ? ' (Most Disadvantaged)' : r.decile === 10 ? ' (Most Advantaged)' : ''}</span></td>
      <td class="num cell-mono">${fmtInt(r.pop_2024)}</td>
      <td class="num cell-mono">${fmtDec(r.mean_flood_score, 1)}</td>
      <td class="num cell-mono" style="${r.decile === 1 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${fmtDec(r.mean_combined_score, 1)}</strong></td>
      <td class="num cell-mono">${fmtInt(r.high_flood_pop)}</td>
    </tr>`).join('');
    return;
  }

  const raw = flState.view === 'flood' ? (flData.top_60_flood_suburbs || []) : (flData.top_60_combined_climate_cliff || []);
  const rows = raw.filter((r) => !q || `${r.sa2_name || ''} ${r.state || ''} ${r.catastrophe_basin || ''}`.toLowerCase().includes(q));
  setText('fl-count', `Showing ${fmtInt(rows.length)} suburbs (${flState.view === 'flood' ? 'Top 60 Satellite Floodplain' : 'Top 60 Combined Flood+Fire+Heat'})`);
  thead.innerHTML = `<tr>
    <th data-tip="ABS SA2 suburb name, state, 2024 population, and ICA flood basin match (if any).">Suburb &amp; State</th>
    <th class="num" data-tip="Combined Flood + Bushfire WUI + Urban Heat climate uninsurability index (0–100).">Combined Cliff</th>
    <th class="num" data-tip="37-year JRC episodic floodplain hazard score (0–100).">Flood Score</th>
    <th class="num" data-tip="Share of local land inundated at least once in 1984–2020 JRC Landsat water records (excluding permanent water).">JRC Flood %</th>
    <th class="num" data-tip="11-year NASA MODIS Wildland-Urban Interface bushfire risk score (0–100).">Fire WUI</th>
    <th class="num" data-tip="ABS SEIFA IRSD decile (D1 = most disadvantaged, D10 = most advantaged).">SEIFA</th>
  </tr>`;
  tbody.innerHTML = rows.map((r) => {
    const dec = r.irsd_decile != null ? `D${Math.round(r.irsd_decile)}` : '—';
    return `<tr>
      <td><span class="cell-primary">${esc(r.sa2_name)}</span><span class="cell-sub">${esc(r.state)} · Pop ${fmtInt(r.pop_2024)}${r.catastrophe_basin ? ` · ${esc(r.catastrophe_basin)}` : ''}</span></td>
      <td class="num cell-mono"><strong style="${r.combined_climate_cliff_score >= 70 ? 'color:var(--bad)' : ''}">${fmtDec(r.combined_climate_cliff_score, 1)}</strong></td>
      <td class="num cell-mono" style="${r.flood_cliff_score >= 45 ? 'color:var(--bad);font-weight:700' : ''}">${fmtDec(r.flood_cliff_score, 1)}</td>
      <td class="num cell-mono">${fmtPct(r.jrc_episodic_flood_pct, 1)}</td>
      <td class="num cell-mono">${fmtDec(r.wui_fire_score, 1)}</td>
      <td class="num cell-mono" style="${r.irsd_decile != null && r.irsd_decile <= 3 ? 'color:var(--bad);font-weight:700' : ''}">${dec}</td>
    </tr>`;
  }).join('');
}

async function loadFlood() {
  try {
    flData = await fetchJson('ausenv/flood_climate_cliff_2026.json');
    const s = flData.summary || {};
    setText('kpi-fl-comb', `${(s.combined_cliff_pop / 1e6).toFixed(2)}M ppl`);
    setText('kpi-fl-comb-sub', `${fmtInt(s.combined_cliff_suburbs)} SA2s with combined score ≥45`);
    setText('kpi-fl-hi', `${(s.high_flood_pop / 1e6).toFixed(2)}M ppl`);
    setText('kpi-fl-hi-sub', `${fmtInt(s.high_flood_suburbs)} SA2s · bimodal ρ=${s.rho_seifa_flood}`);
    setText('kpi-fl-d13', `${(s.combined_cliff_d13_pop / 1e6).toFixed(2)}M ppl`);
    setText('kpi-fl-d13-sub', `${((s.combined_cliff_d13_pop / Math.max(1, s.combined_cliff_pop)) * 100).toFixed(1)}% of combined cliff sits in SEIFA D1–3`);

    document.querySelectorAll('[data-fl-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        flState.view = btn.dataset.flView;
        document.querySelectorAll('[data-fl-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderFlood();
      });
    });
    document.getElementById('fl-search')?.addEventListener('input', (e) => {
      flState.search = e.target.value;
      renderFlood();
    });
    renderFlood();
  } catch (err) {
    const tbody = document.getElementById('fl-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load Floodplain Atlas feed: ${esc(err.message)}</td></tr>`;
  }
}

// --- Tab 10: 8-Year NPI Coal & Industrial Mortality Trajectory (2018-2025) & Closure Dividend ---
let ctData = null;
const ctState = { view: 'facilities', search: '', sortKey: 'cum_8yr_deaths', sortDir: 'desc' };

const CT_VIEWS = {
  facilities: {
    defaultSort: 'cum_8yr_deaths',
    cols: [
      { key: 'facility', label: 'Facility & Operator', num: false, dir: 'asc', tip: 'NPI reporting facility, state, suburb, and operating status / scheduled retirement.' },
      { key: 'deaths_2018', label: '2017–18 / yr', num: true, dir: 'desc', tip: 'Estimated annual attributable premature deaths in 2017/18 on fixed 2024 SA2 population.' },
      { key: 'deaths_2025', label: '2024–25 / yr', num: true, dir: 'desc', tip: 'Estimated annual attributable premature deaths in 2024/25 (0.0 = closed).' },
      { key: 'delta_18_25', label: '7-Yr Change', num: true, dir: 'asc', tip: 'Change in annual attributable deaths from 2017/18 to 2024/25.' },
      { key: 'cum_8yr_deaths', label: '8-Yr Total', num: true, dir: 'desc', tip: 'Cumulative attributable premature deaths across all 8 reporting years (2017/18–2024/25).' },
      { key: 'retire_year', label: 'Retirement', num: true, dir: 'asc', tip: 'Announced AEMO ISP / operator coal closure year (blank for non-coal industrial plants).' },
    ],
  },
  yearly: {
    defaultSort: 'fy_end',
    cols: [
      { key: 'fy_end', label: 'Reporting Year', num: false, dir: 'asc', tip: 'NPI reporting year (July–June).' },
      { key: 'total_deaths', label: 'Total Deaths', num: true, dir: 'desc', tip: 'Total annual industrial attributable deaths nationwide (fixed 2024 population).' },
      { key: 'coal_deaths', label: 'Coal Power', num: true, dir: 'desc', tip: 'Deaths attributable to coal-fired power stations.' },
      { key: 'other_deaths', label: 'Other Industry', num: true, dir: 'desc', tip: 'Deaths attributable to smelters, steelworks, refineries, and mining.' },
      { key: 'so2_kt', label: 'NPI SO₂ (kt)', num: true, dir: 'desc', tip: 'Total reported industrial sulfur dioxide air emissions (thousand tonnes).' },
      { key: 'qlars_lost', label: 'Life-Yrs Lost', num: true, dir: 'desc', tip: 'Estimated annual QLARs / Years of Life Lost (11.5 YLL per PM2.5 death).' },
    ],
  },
  projection: {
    defaultSort: 'year',
    cols: [
      { key: 'year', label: 'Year', num: true, dir: 'asc', tip: 'Projected calendar year under announced AEMO ISP coal retirement schedule.' },
      { key: 'coal_deaths', label: 'Coal Deaths/yr', num: true, dir: 'desc', tip: 'Remaining annual coal-power attributable deaths assuming clean replacement.' },
      { key: 'total_deaths', label: 'Total Deaths/yr', num: true, dir: 'desc', tip: 'Remaining total industrial deaths/yr (holding non-coal constant at 2024/25).' },
      { key: 'annual_lives_saved', label: 'Lives Saved/yr', num: true, dir: 'desc', tip: 'Annual Australian lives saved relative to 2024/25 baseline.' },
      { key: 'cum_lives_saved', label: 'Cum. Lives Saved', num: true, dir: 'desc', tip: 'Cumulative Australian lives saved since 2025.' },
      { key: 'closures', label: 'Scheduled Closures', num: false, dir: 'asc', tip: 'Coal power stations scheduled to close in this year.' },
    ],
  },
};

function renderCoalTrajectory() {
  const thead = document.getElementById('ct-thead');
  const tbody = document.getElementById('ct-tbody');
  if (!thead || !tbody || !ctData) return;
  const view = CT_VIEWS[ctState.view];
  thead.innerHTML = `<tr>${view.cols.map((c) => {
    const active = ctState.sortKey === c.key;
    const arrow = active ? (ctState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-ct-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-ct-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.ctSort;
      if (ctState.sortKey === k) ctState.sortDir = ctState.sortDir === 'asc' ? 'desc' : 'asc';
      else {
        ctState.sortKey = k;
        ctState.sortDir = th.dataset.defaultDir || 'desc';
      }
      renderCoalTrajectory();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        trigger();
      }
    });
  });

  const q = ctState.search.trim().toLowerCase();
  if (ctState.view === 'yearly') {
    let rows = [...(ctData.yearly || [])];
    rows = sortBy(rows, ctState.sortKey, ctState.sortDir);
    setText('ct-count', `Showing ${rows.length} consecutive NPI reporting years (2017/18–2024/25)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.year)}</span><span class="cell-sub">NSW ${r.by_state?.NSW || '—'} · VIC ${r.by_state?.VIC || '—'} · QLD ${r.by_state?.QLD || '—'} · ${fmtInt(r.all_sites)} sites</span></td>
      <td class="num cell-mono"><strong>${r.total_deaths.toFixed(1)}</strong></td>
      <td class="num cell-mono" style="color:var(--bad)">${r.coal_deaths.toFixed(1)}</td>
      <td class="num cell-mono">${r.other_deaths.toFixed(1)}</td>
      <td class="num cell-mono">${r.so2_kt.toFixed(1)} kt</td>
      <td class="num cell-mono">${fmtInt(r.qlars_lost)}</td>
    </tr>`).join('');
    return;
  }

  if (ctState.view === 'projection') {
    let rows = [...(ctData.projection_2025_2040 || [])];
    rows = sortBy(rows, ctState.sortKey, ctState.sortDir);
    setText('ct-count', `Showing ${rows.length} projected years (2025–2040 coal closure dividend)`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td class="num cell-mono"><strong>${r.year}</strong></td>
      <td class="num cell-mono">${r.coal_deaths.toFixed(1)}</td>
      <td class="num cell-mono">${r.total_deaths.toFixed(1)}</td>
      <td class="num cell-mono" style="${r.annual_lives_saved > 0 ? 'color:var(--good);font-weight:700' : ''}">+${r.annual_lives_saved.toFixed(1)}/yr</td>
      <td class="num cell-mono" style="${r.cum_lives_saved >= 1000 ? 'color:var(--good);font-weight:700' : ''}">+${fmtInt(Math.round(r.cum_lives_saved))}</td>
      <td>${r.closures?.length ? `<span class="cell-primary">${esc(r.closures.join(', '))}</span>` : '<span class="cell-sub">—</span>'}</td>
    </tr>`).join('');
    return;
  }

  let rows = (ctData.facilities || []).filter((r) => !q || `${r.facility} ${r.company} ${r.state} ${r.suburb} ${r.status}`.toLowerCase().includes(q));
  rows = sortBy(rows, ctState.sortKey, ctState.sortDir);
  setText('ct-count', `Showing ${rows.length} of ${(ctData.facilities || []).length} highest-impact Australian industrial sites (2018–2025)`);
  tbody.innerHTML = rows.map((r) => `<tr>
    <td><span class="cell-primary">${esc(r.facility)} (${esc(r.state)})</span><span class="cell-sub">${esc(r.company || r.industry)} · ${esc(r.status)}</span></td>
    <td class="num cell-mono">${r.deaths_2018.toFixed(1)}</td>
    <td class="num cell-mono" style="${r.deaths_2025 >= 50 ? 'color:var(--bad);font-weight:700' : r.deaths_2025 === 0 ? 'color:var(--good);font-weight:700' : ''}"><strong>${r.deaths_2025.toFixed(1)}</strong></td>
    <td class="num cell-mono" style="${r.delta_18_25 <= -15 ? 'color:var(--good);font-weight:700' : r.delta_18_25 >= 10 ? 'color:var(--bad);font-weight:700' : ''}">${r.delta_18_25 >= 0 ? '+' : ''}${r.delta_18_25.toFixed(1)}</td>
    <td class="num cell-mono"><strong>${r.cum_8yr_deaths.toFixed(0)}</strong></td>
    <td class="num cell-mono">${r.retire_year || '—'}</td>
  </tr>`).join('');
}

async function bootCoalTrajectory() {
  document.querySelectorAll('[data-ct-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctState.view = btn.dataset.ctView;
      ctState.sortKey = CT_VIEWS[ctState.view].defaultSort;
      ctState.sortDir = ctState.view === 'facilities' ? 'desc' : 'asc';
      document.querySelectorAll('[data-ct-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderCoalTrajectory();
    });
  });
  document.getElementById('ct-search')?.addEventListener('input', (e) => {
    ctState.search = e.target.value;
    renderCoalTrajectory();
  });
  try {
    ctData = await fetchJson('ausenv/npi_mortality_trajectory_2018_2025.json');
    const s = ctData.summary || {};
    setText('kpi-ct-drop', `${s.drop_since_2018_pct}% (${s.drop_since_2018}/yr)`);
    setText('kpi-ct-drop-sub', `${s.deaths_2018} (2017–18) → ${s.deaths_2025} (2024–25) · ${fmtInt(s.cum_8yr_industrial_deaths)} 8-yr total`);
    setText('kpi-ct-lid', `−${s.liddell_pre_closure_avg_deaths_yr}/yr vs +24.2`);
    setText('kpi-ct-lid-sub', `Liddell dropped to 0.0, but Bayswater surged 81.5 → 105.7/yr`);
    setText('kpi-ct-2035', `+${s.projected_2035_annual_lives_saved}/yr saved`);
    setText('kpi-ct-2035-sub', `${fmtInt(Math.round(s.projected_2035_cum_lives_saved))} cumulative lives saved by 2035 (${fmtInt(s.projected_2035_annual_qlars_saved)} QLARs/yr)`);
    setText('kpi-ct-eraring', `~287 deaths / 2 yrs`);
    setText('kpi-ct-eraring-sub', `Eraring (143.6/yr) accounts for 1,110 deaths in 8 yrs`);
    renderCoalTrajectory();
  } catch (err) {
    const tbody = document.getElementById('ct-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="6">Failed to load NPI Trajectory feed: ${esc(err.message)}</td></tr>`;
  }
}

// --- Tab 11: All-150 Australian Federal Electorates Satellite Urban Heat & Tree Canopy Atlas ---
let ehData = null;
let ehMap = null;
let ehGeoLayer = null;
const ehState = { view: 'seats', metric: 'vuln', party: 'ALL', search: '', sortKey: 'heat_vuln_score', sortDir: 'desc' };

const EH_SEAT_COLS = [
  { key: 'electorate', label: 'Electorate, State & Sitting MP', num: false, dir: 'asc', tip: 'Official ABS ASGS 2021 Commonwealth Electoral Division & sitting Federal MP (IPEA 2026).' },
  { key: 'party_group', label: 'Party', num: false, dir: 'asc', tip: 'Sitting MP party grouping.' },
  { key: 'summer_lst_c', label: 'Summer LST', num: true, dir: 'desc', tip: 'Mean midday summer Land Surface Temperature (°C) from 30m NASA Landsat 8/9 thermal imagery.' },
  { key: 'canopy_pct', label: 'Tree Canopy', num: true, dir: 'asc', tip: 'Share of populated urban-core pixels with green canopy vegetation cover (Landsat 8/9 NDVI).' },
  { key: 'rent_assist', label: 'Rent Assist', num: true, dir: 'desc', tip: 'DSS Sep 2026 Commonwealth Rent Assistance recipients in this federal electorate.' },
  { key: 'mean_icsea', label: 'School ICSEA', num: true, dir: 'asc', tip: 'Mean ACARA 2026 school socio-educational advantage score across schools in this seat (1000 = AU avg).' },
  { key: 'heat_vuln_score', label: 'Vuln. Score', num: true, dir: 'desc', tip: 'Composite 0–100 Heat-Welfare Vulnerability Index (40% LST + 30% low canopy + 20% Rent Assistance + 10% JobSeeker).' },
];

const EH_PARTY_COLS = [
  { key: 'party_group', label: 'Federal Party Group', num: false, dir: 'asc', tip: 'Sitting federal party grouping across all 150 mapped Australian seats.' },
  { key: 'seats', label: 'Seats', num: true, dir: 'desc', tip: 'Number of federal electorates mapped in this party group.' },
  { key: 'mean_lst_c', label: 'Mean LST', num: true, dir: 'desc', tip: 'Mean summer Land Surface Temperature (°C).' },
  { key: 'mean_canopy_pct', label: 'Mean Canopy', num: true, dir: 'desc', tip: 'Mean populated urban-core tree/vegetation canopy (%).' },
  { key: 'mean_icsea', label: 'Mean ICSEA', num: true, dir: 'desc', tip: 'Mean school socio-educational advantage score.' },
  { key: 'mean_rent_assist', label: 'Avg Rent Assist', num: true, dir: 'desc', tip: 'Average Commonwealth Rent Assistance recipients per electorate.' },
  { key: 'mean_vuln', label: 'Mean Vuln.', num: true, dir: 'desc', tip: 'Mean 0–100 Heat-Welfare Vulnerability Index.' },
];

function ehColor(s, metric) {
  if (!s) return '#CBD5E1';
  if (metric === 'lst') {
    const v = s.summer_lst_c;
    if (v >= 45) return '#6E0D0D';
    if (v >= 42) return '#A6281B';
    if (v >= 39) return '#D4622A';
    if (v >= 36) return '#E0A13B';
    if (v >= 32) return '#7BA68E';
    return '#2F6F5E';
  }
  if (metric === 'canopy') {
    const v = s.canopy_pct;
    if (v < 20) return '#8B1E1E';
    if (v < 40) return '#D4622A';
    if (v < 60) return '#E0A13B';
    if (v < 75) return '#6CA07A';
    return '#1F6B4E';
  }
  const v = s.heat_vuln_score;
  if (v >= 80) return '#6E0D0D';
  if (v >= 65) return '#A6281B';
  if (v >= 50) return '#D4622A';
  if (v >= 35) return '#E0A13B';
  return '#5A8F76';
}

function renderElectorateHeat() {
  if (!ehData) return;
  const seatMap = new Map((ehData.seats || []).map((s) => [s.ced_code, s]));
  if (ehGeoLayer) {
    ehGeoLayer.setStyle((feat) => {
      const s = seatMap.get(feat.id || feat.properties?.id);
      const matchP = ehState.party === 'ALL' || (s && s.party_group === ehState.party);
      return {
        fillColor: ehColor(s, ehState.metric),
        fillOpacity: matchP ? 0.84 : 0.16,
        color: '#1E293B',
        weight: matchP ? 0.85 : 0.35,
      };
    });
  }

  const thead = document.getElementById('eh-thead');
  const tbody = document.getElementById('eh-tbody');
  if (!thead || !tbody) return;
  const cols = ehState.view === 'parties' ? EH_PARTY_COLS : EH_SEAT_COLS;
  thead.innerHTML = `<tr>${cols.map((c) => {
    const active = ehState.sortKey === c.key;
    const arrow = active ? (ehState.sortDir === 'asc' ? ' ▲' : ' ▼') : '';
    return `<th class="${c.num ? 'num ' : ''}is-sortable" data-eh-sort="${esc(c.key)}" data-default-dir="${c.dir}" data-tip="${esc(c.tip)}" tabindex="0">${esc(c.label)}${arrow}</th>`;
  }).join('')}</tr>`;
  thead.querySelectorAll('th[data-eh-sort]').forEach((th) => {
    const trigger = () => {
      const k = th.dataset.ehSort;
      if (ehState.sortKey === k) ehState.sortDir = ehState.sortDir === 'asc' ? 'desc' : 'asc';
      else { ehState.sortKey = k; ehState.sortDir = th.dataset.defaultDir || 'desc'; }
      renderElectorateHeat();
    };
    th.addEventListener('click', trigger);
    th.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); trigger(); } });
  });

  if (ehState.view === 'parties') {
    let rows = sortBy([...(ehData.parties || [])], ehState.sortKey, ehState.sortDir);
    setText('eh-count', `Comparing all ${rows.length} federal parliamentary party groups across 150 seats`);
    tbody.innerHTML = rows.map((r) => `<tr>
      <td><span class="cell-primary">${esc(r.party_group)}</span></td>
      <td class="num cell-mono"><strong>${r.seats}</strong></td>
      <td class="num cell-mono">${r.mean_lst_c.toFixed(2)}°C</td>
      <td class="num cell-mono">${r.mean_canopy_pct.toFixed(1)}%</td>
      <td class="num cell-mono">${r.mean_icsea.toFixed(0)}</td>
      <td class="num cell-mono">${fmtInt(r.mean_rent_assist)}</td>
      <td class="num cell-mono" style="${r.mean_vuln >= 52 ? 'color:var(--bad);font-weight:700' : r.mean_vuln <= 43 ? 'color:var(--good);font-weight:700' : ''}"><strong>${r.mean_vuln.toFixed(1)}</strong></td>
    </tr>`).join('');
    return;
  }

  const q = ehState.search.trim().toLowerCase();
  let rows = (ehData.seats || []).filter((s) => {
    if (ehState.party !== 'ALL' && s.party_group !== ehState.party) return false;
    if (q && !`${s.electorate} ${s.state} ${s.mp} ${s.party} ${s.party_group}`.toLowerCase().includes(q)) return false;
    return true;
  });
  rows = sortBy(rows, ehState.sortKey, ehState.sortDir);
  setText('eh-count', `Showing ${rows.length} of ${(ehData.seats || []).length} Australian federal electorates`);
  tbody.innerHTML = rows.map((s) => `<tr>
    <td><span class="cell-primary">${esc(s.electorate)} (${esc(s.state)})</span><span class="cell-sub">${esc(s.mp || 'Sitting MP')} · JobSeeker ${fmtInt(s.jobseeker)} · Cool roof −${s.cool_roof_drop_c.toFixed(1)}°C</span></td>
    <td>${esc(s.party_group)}</td>
    <td class="num cell-mono" style="${s.summer_lst_c >= 43 ? 'color:var(--bad);font-weight:700' : ''}"><strong>${s.summer_lst_c.toFixed(1)}°C</strong></td>
    <td class="num cell-mono" style="${s.canopy_pct < 30 ? 'color:var(--bad);font-weight:700' : s.canopy_pct >= 75 ? 'color:var(--good);font-weight:700' : ''}">${s.canopy_pct.toFixed(1)}%</td>
    <td class="num cell-mono">${fmtInt(s.rent_assist)}</td>
    <td class="num cell-mono">${s.mean_icsea ? Math.round(s.mean_icsea) : '—'}</td>
    <td class="num cell-mono" style="${s.heat_vuln_score >= 75 ? 'color:var(--bad);font-weight:700' : s.heat_vuln_score <= 25 ? 'color:var(--good);font-weight:700' : ''}"><strong>${s.heat_vuln_score.toFixed(1)}</strong></td>
  </tr>`).join('');
}

async function bootElectorateHeat() {
  const mapEl = document.getElementById('eh-leaflet-map');
  if (!mapEl) return;

  document.querySelectorAll('[data-eh-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ehState.metric = btn.dataset.ehMetric;
      document.querySelectorAll('[data-eh-metric]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderElectorateHeat();
    });
  });
  document.querySelectorAll('[data-eh-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ehState.view = btn.dataset.ehView;
      ehState.sortKey = ehState.view === 'parties' ? 'mean_vuln' : 'heat_vuln_score';
      ehState.sortDir = 'desc';
      document.querySelectorAll('[data-eh-view]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderElectorateHeat();
    });
  });
  document.getElementById('eh-party-filter')?.addEventListener('change', (e) => {
    ehState.party = e.target.value;
    renderElectorateHeat();
  });
  document.getElementById('eh-search')?.addEventListener('input', (e) => {
    ehState.search = e.target.value;
    renderElectorateHeat();
  });
  document.querySelector('[data-tab="electorate-heat"]')?.addEventListener('click', () => {
    setTimeout(() => { if (ehMap) ehMap.invalidateSize(); }, 80);
  });

  try {
    ehData = await fetchJson('ausenv/electorate_heat_canopy_2026.json');
    const s = ehData.summary || {};
    setText('kpi-eh-hot', `${s.hottest_lst_c.toFixed(1)}°C (${s.hottest_seat})`);
    setText('kpi-eh-hot-sub', `+${s.heat_gap_c}°C hotter than ${s.coolest_seat} (${s.coolest_lst_c.toFixed(1)}°C)`);
    setText('kpi-eh-vuln', 'Spence (95.3) · Parkes (94.0)');
    setText('kpi-eh-vuln-sub', 'Grey 91.6 · Leichhardt 86.5 · Watson 86.4 · Blaxland 85.9');
    setText('kpi-eh-party', 'Nats 58.4 vs Ind 42.4');
    setText('kpi-eh-party-sub', 'Labor 51.3 · Liberal/LNP 45.9 · Greens 16.9');
    setText('kpi-eh-ra', `${(s.total_rent_assist / 1e6).toFixed(2)}M renters`);
    setText('kpi-eh-ra-sub', `All ${s.seats_mapped} seats mapped on 30m NASA Landsat 8/9`);

    const seatMap = new Map((ehData.seats || []).map((x) => [x.ced_code, x]));
    if (typeof window.L !== 'undefined' && ehData.geojson) {
      ehMap = window.L.map(mapEl, { zoomControl: true, scrollWheelZoom: false }).setView([-27.5, 134.5], 4);
      const dark = document.documentElement.dataset.theme === 'dark';
      const baseUrl = dark
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      window.L.tileLayer(baseUrl, { attribution: 'Tiles &copy; Esri · NASA Landsat 8/9 · ABS ASGS 2021 CED · DSS Sep 2026', maxZoom: 10, minZoom: 3 }).addTo(ehMap);
      ehGeoLayer = window.L.geoJSON(ehData.geojson, {
        onEachFeature: (feat, layer) => {
          const x = seatMap.get(feat.id || feat.properties?.id);
          if (!x) return;
          layer.bindPopup(
            `<strong>${esc(x.electorate)} (${esc(x.state)}) — ${esc(x.party_group)}</strong><br>` +
            `${esc(x.mp || '')}<br>` +
            `Summer LST: <strong>${x.summer_lst_c.toFixed(1)}°C</strong> (Rank #${x.heat_rank}/150) · Tree Canopy: <strong>${x.canopy_pct.toFixed(1)}%</strong><br>` +
            `Rent Assistance: <strong>${fmtInt(x.rent_assist)}</strong> · JobSeeker: ${fmtInt(x.jobseeker)} · ICSEA: ${x.mean_icsea ? Math.round(x.mean_icsea) : '—'}<br>` +
            `Heat-Welfare Vulnerability: <strong>${x.heat_vuln_score.toFixed(1)} / 100</strong>`
          );
        },
      }).addTo(ehMap);
      setTimeout(() => { if (ehMap) ehMap.invalidateSize(); }, 180);
    }
    renderElectorateHeat();
  } catch (err) {
    const tbody = document.getElementById('eh-tbody');
    if (tbody) tbody.innerHTML = `<tr><td colspan="7">Failed to load 150-Electorate Heat Atlas feed: ${esc(err.message)}</td></tr>`;
  }
}

loadFlood();
bootCoalTrajectory();
bootElectorateHeat();
