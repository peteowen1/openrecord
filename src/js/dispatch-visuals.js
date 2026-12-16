/* Public Figures — Live Interactive Maps & Charts Embedded Inside Dispatches */
import { esc, fetchJson, fmtInt, fmtDec, fmtPct } from './core.js';

const SECTOR_META = {
  coal_power: { label: 'Coal Power', color: '#96281B' },
  metals: { label: 'Steel, Aluminium & Smelters', color: '#C26619' },
  refining: { label: 'Refining & Oil/Gas', color: '#1F4E79' },
  mining: { label: 'Mining & Quarrying', color: '#596A47' },
  other: { label: 'Other Industry', color: '#6A527A' },
};

const POPUP_OPTS = {
  maxWidth: 290,
  autoPanPaddingTopLeft: [48, 16],
  autoPanPaddingBottomRight: [16, 16],
};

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

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(Math.min(1, a)));
}

function createEditorialLeafletMap(host, center = [-27.5, 134.2], zoom = 4) {
  const L = window.L;
  const map = L.map(host, {
    center,
    zoom,
    minZoom: 3,
    maxZoom: 15,
    scrollWheelZoom: true,
    zoomControl: true,
  });
  if (map.attributionControl) map.attributionControl.setPrefix('Leaflet');

  map.createPane('plumePane');
  map.getPane('plumePane').style.zIndex = 405;
  map.getPane('plumePane').style.pointerEvents = 'none';
  map.createPane('labelPane');
  map.getPane('labelPane').style.zIndex = 420;
  map.getPane('labelPane').style.pointerEvents = 'none';
  map.createPane('facPane');
  map.getPane('facPane').style.zIndex = 435;
  map.createPane('hospPane');
  map.getPane('hospPane').style.zIndex = 450;

  let baseTile = null;
  let refTile = null;
  const applyTiles = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    const baseUrl = dark
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    const refUrl = dark
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
    if (baseTile) map.removeLayer(baseTile);
    if (refTile) map.removeLayer(refTile);
    baseTile = L.tileLayer(baseUrl, { maxZoom: 16, attribution: 'Tiles &copy; Esri' }).addTo(map);
    refTile = L.tileLayer(refUrl, {
      maxZoom: 16,
      pane: 'labelPane',
      opacity: 0.88,
      updateWhenZooming: false,
      keepBuffer: 1,
    }).addTo(map);
  };
  applyTiles();
  new MutationObserver(applyTiles).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  host.addEventListener('click', (ev) => {
    const btn = ev.target.closest?.('.env-pop-zoombtn');
    if (!btn) return;
    const lat = Number(btn.dataset.lat);
    const lon = Number(btn.dataset.lon);
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
      map.flyTo([lat, lon], Math.min(13, Math.max(map.getZoom() + 2, 11)), { duration: 0.6 });
    }
  });

  return map;
}

function wireJumpButtons(mapId, map) {
  document.querySelectorAll(`[data-dmap-zoom="${mapId}"]`).forEach((btn) => {
    btn.addEventListener('click', () => {
      document
        .querySelectorAll(`[data-dmap-zoom="${mapId}"]`)
        .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const lat = Number(btn.dataset.lat);
      const lon = Number(btn.dataset.lon);
      const z = Number(btn.dataset.z) || 8;
      map.flyTo([lat, lon], z, { duration: 0.7 });
    });
  });
}

async function mountPollutionMortalityMap(host) {
  if (!window.L) return;
  const L = window.L;
  const map = createEditorialLeafletMap(host, [-27.5, 134.2], 4);
  wireJumpButtons('pollution-mortality', map);

  const mort = await fetchJson('ausenv/ausenv_mortality.json?v=3');
  const plumeRenderer = L.svg({ pane: 'plumePane' });
  const facRenderer = L.svg({ pane: 'facPane' });
  const plumeLayer = L.layerGroup().addTo(map);
  const reachLayer = L.layerGroup().addTo(map);
  const facLayer = L.layerGroup().addTo(map);

  map.on('click', () => reachLayer.clearLayers());

  const showReach = (f) => {
    reachLayer.clearLayers();
    const col = (SECTOR_META[f.sector_group] || SECTOR_META.other).color;
    L.circle([f.lat, f.lon], {
      renderer: plumeRenderer,
      pane: 'plumePane',
      radius: (f.r80_km || 70) * 1000,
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
      radius: (f.r50_km || 30) * 1000,
      color: col,
      weight: 1.8,
      fillColor: col,
      fillOpacity: 0.11,
      interactive: false,
    }).addTo(reachLayer);
  };

  for (const f of mort.top_facilities || []) {
    if ((f.deaths_central || 0) >= 12) {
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

  const sortedFac = [...(mort.top_facilities || [])].sort((a, b) => a.deaths_central - b.deaths_central);
  for (const f of sortedFac) {
    const sec = SECTOR_META[f.sector_group] || SECTOR_META.other;
    const baseR = Math.max(4.5, Math.min(20, Math.sqrt(Math.max(0.4, f.deaths_central)) * 1.75));
    const mk = L.circleMarker([f.lat, f.lon], {
      renderer: facRenderer,
      pane: 'facPane',
      radius: baseR,
      fillColor: sec.color,
      fillOpacity: 0.85,
      color: '#FAF6EC',
      weight: 1.4,
      opacity: 0.95,
    });
    mk._baseRadius = baseR;
    mk.bindTooltip(
      `<strong>${esc(f.facility)}</strong> (${esc(f.state)}) · ~${fmtDec(f.deaths_central, 1)} deaths/yr`,
      { direction: 'top', className: 'env-hover-tip', offset: [0, -8] }
    );
    mk.bindPopup(
      `
      <div class="env-pop-kicker">${esc(sec.label)} · ${esc(f.state)}</div>
      <h3 class="env-pop-title">${esc(f.facility)}</h3>
      <div class="env-pop-stat">~${fmtDec(f.deaths_central, 1)} est. deaths / yr <span style="font-weight:400;color:var(--ink-muted)">(${fmtDec(f.deaths_low, 0)}–${fmtDec(f.deaths_high, 0)})</span></div>
      <div class="env-pop-meta">
        ${f.r50_km ? `Reach: <strong>50% within ${fmtInt(f.r50_km)} km</strong> · 80% within ${fmtInt(f.r80_km)} km<br>` : ''}
        Air: ${fmtDec(f.pm25_t, 1)} t PM2.5 · ${fmtInt(f.so2_t)} t SO₂ · ${fmtInt(f.nox_t)} t NOx
        ${f.retirement_year ? `<br>Announced retirement: <strong>${esc(f.retirement_year)}</strong>` : ''}
      </div>
      <button type="button" class="env-pop-zoombtn" data-lat="${f.lat}" data-lon="${f.lon}">Zoom in closer (+)</button>
      `,
      POPUP_OPTS
    );
    mk.on('click', (ev) => {
      L.DomEvent.stopPropagation(ev);
      showReach(f);
    });
    mk.addTo(facLayer);
  }

  map.on('zoomend', () => {
    const z = map.getZoom();
    const s = z <= 5 ? 1.0 : z <= 7 ? 1.15 : z <= 9 ? 1.3 : 1.45;
    facLayer.eachLayer((l) => {
      if (l._baseRadius) l.setRadius(l._baseRadius * s);
    });
  });
}

async function mountHospitalsCorridorsMap(host) {
  if (!window.L) return;
  const L = window.L;
  const map = createEditorialLeafletMap(host, [-27.5, 134.2], 4);
  wireJumpButtons('hospitals-corridors', map);

  const [health, env] = await Promise.all([
    fetchJson('aushealth/aushealth_index.json'),
    fetchJson('ausenv/ausenv_index.json'),
  ]);
  const hosps = (health?.hospitals || []).filter((h) => h.latitude != null && h.longitude != null);
  const facs = (env?.facilities_top300 || []).filter((f) => f.lat != null && f.lon != null);
  const plumeRenderer = L.svg({ pane: 'plumePane' });

  // Plot Top-300 industrial emitters (navy diamonds)
  for (const f of facs) {
    const pm = (f.pm25_kg || 0) / 1000;
    const so2 = (f.so2_kg || 0) / 1000;
    const sz = Math.round(Math.max(8, Math.min(15, Math.sqrt(Math.max(1, pm + so2 / 120)) * 0.55)));
    const icon = L.divIcon({
      className: 'env-fac-icon',
      html: '<div class="env-fac-pin"></div>',
      iconSize: [sz, sz],
      iconAnchor: [sz / 2, sz / 2],
    });
    const mk = L.marker([Number(f.lat), Number(f.lon)], { pane: 'facPane', icon }).addTo(map);
    mk.bindTooltip(`<strong>${esc(f.facility)}</strong> (${esc(f.state)}) · ${fmtDec(pm, 1)} t PM2.5`, {
      direction: 'top',
      className: 'env-hover-tip',
      offset: [0, -8],
    });
    mk.bindPopup(
      `
      <div class="env-pop-kicker">NPI Top-300 Emitter · ${esc(f.state)}</div>
      <h3 class="env-pop-title">${esc(f.facility)}</h3>
      <div class="env-pop-meta">${esc(f.company)} · ${esc(f.industry)}</div>
      <hr class="env-pop-rule">
      <div class="env-pop-meta">
        PM2.5: <strong>${fmtDec(pm, 1)} t</strong> · SO₂: <strong>${fmtInt(so2)} t</strong><br>
        Lead: ${fmtInt(f.lead_kg || 0)} kg · Benzene: ${fmtInt(f.benzene_kg || 0)} kg · Arsenic: ${fmtInt(f.arsenic_kg || 0)} kg
      </div>
      <button type="button" class="env-pop-zoombtn" data-lat="${f.lat}" data-lon="${f.lon}">Zoom in closer (+)</button>
      `,
      POPUP_OPTS
    );
  }

  // Spatial join: plot the public hospitals within 15 km + soft 15 km rings
  const hospIcon = L.divIcon({
    className: 'env-hosp-icon',
    html: '<div class="env-hosp-pin">+</div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

  for (const h of hosps) {
    const lat = Number(h.latitude);
    const lon = Number(h.longitude);
    let pm25 = 0, so2 = 0, lead = 0, benzene = 0, arsenic = 0;
    const near = [];
    for (const f of facs) {
      const d = haversineKm(lat, lon, Number(f.lat), Number(f.lon));
      if (d <= 15) {
        pm25 += (f.pm25_kg || 0) / 1000;
        so2 += (f.so2_kg || 0) / 1000;
        lead += f.lead_kg || 0;
        benzene += f.benzene_kg || 0;
        arsenic += f.arsenic_kg || 0;
        near.push({ d, fac: f.facility, score: (f.pm25_kg || 0) + (f.lead_kg || 0) * 5 + (f.benzene_kg || 0) });
      }
    }
    if (!near.length) continue;
    near.sort((a, b) => b.score - a.score);

    L.circle([lat, lon], {
      renderer: plumeRenderer,
      pane: 'plumePane',
      radius: 15000,
      color: '#1A6B5C',
      weight: 0.85,
      dashArray: '3 4',
      opacity: 0.45,
      fillColor: '#1A6B5C',
      fillOpacity: 0.05,
      interactive: false,
    }).addTo(map);

    const mk = L.marker([lat, lon], { pane: 'hospPane', icon: hospIcon }).addTo(map);
    mk.bindTooltip(
      `<strong>${esc(h.hospital_name)}</strong> (${esc(h.state)}) · ${fmtDec(pm25, 1)} t PM2.5 within 15 km`,
      { direction: 'top', className: 'env-hover-tip', offset: [0, -9] }
    );
    mk.bindPopup(
      `
      <div class="env-pop-kicker">Public Hospital within 15 km · ${esc(h.state)}</div>
      <h3 class="env-pop-title">${esc(h.hospital_name)}</h3>
      <div class="env-pop-stat is-hosp">${near.length} Top-300 emitter${near.length > 1 ? 's' : ''} within 15 km</div>
      <div class="env-pop-meta">
        Top nearby site: <strong>${esc(near[0].fac)}</strong> (${near[0].d.toFixed(1)} km)<br>
        15 km totals: <strong>${fmtDec(pm25, 1)} t PM2.5</strong> · ${fmtInt(so2)} t SO₂<br>
        Lead: ${fmtInt(lead)} kg · Benzene: ${fmtInt(benzene)} kg · Arsenic: ${fmtInt(arsenic)} kg
      </div>
      <hr class="env-pop-rule">
      <div class="env-pop-meta">
        ED visits: ${h.ed_presentations ? fmtInt(h.ed_presentations) + '/yr' : '—'}${h.ed_within_4h_pct != null ? ` · ED ≤4h: <strong>${fmtPct(h.ed_within_4h_pct, 0)}</strong>` : ''}
      </div>
      <button type="button" class="env-pop-zoombtn" data-lat="${lat}" data-lon="${lon}">Zoom in closer (+)</button>
      `,
      POPUP_OPTS
    );
  }
}

async function mountNswCrunchScatter(wrap) {
  const [health, housing] = await Promise.all([
    fetchJson('aushealth/aushealth_index.json'),
    fetchJson('aushousing/aushousing_index.json'),
  ]);
  const hosps = (health?.hospitals || []).filter((h) => h.state === 'NSW' && h.ed_within_4h_pct != null);
  const councils = housing?.councils || [];
  const matchCouncil = (name) => {
    const nl = name.toLowerCase();
    return councils.find((c) => (c.council || '').toLowerCase().includes(nl));
  };
  const rows = [];
  for (const [lhd, cNames] of Object.entries(LHD_COUNCILS)) {
    const mh = hosps.filter((h) => (h.lhn || '').toLowerCase() === lhd.toLowerCase());
    const mc = cNames.map(matchCouncil).filter(Boolean);
    if (!mh.length || !mc.length) continue;
    const approved = mc.reduce((s, c) => s + (c.dwellings_approved || 0), 0);
    const backlog = mc.reduce((s, c) => s + (c.backlog_dwellings || 0), 0);
    const totEd = mh.reduce((s, h) => s + (h.ed_presentations || 0), 0);
    const wEd4 =
      totEd > 0
        ? mh.reduce((s, h) => s + (h.ed_within_4h_pct || 0) * (h.ed_presentations || 0), 0) / totEd
        : mh.reduce((s, h) => s + h.ed_within_4h_pct, 0) / mh.length;
    rows.push({ lhd, pipeline: approved + backlog, w_ed4: wEd4, tot_ed: totEd });
  }
  if (!rows.length) return;

  const W = 900, H = 330, L = 68, R = 36, T = 26, B = 48;
  const maxP = Math.max(...rows.map((r) => r.pipeline), 14500) * 1.12;
  const minX = 32, maxX = 76;
  const x = (v) => L + ((Math.max(minX, Math.min(maxX, v)) - minX) / (maxX - minX)) * (W - L - R);
  const y = (v) => T + (1 - v / maxP) * (H - T - B);

  let out = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="13 NSW Local Health Districts: housing pipeline versus emergency department 4-hour throughput">`;
  out += `<rect x="${L}" y="${T}" width="${(x(50) - L).toFixed(1)}" height="${(y(1200) - T).toFixed(1)}" fill="var(--bad)" fill-opacity="0.075"/>`;
  out += `<text x="${L + 10}" y="${T + 15}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="var(--bad)">GROWTH CORRIDOR CRUNCH ZONE (HIGH PIPELINE + CROWDED EDs)</text>`;

  for (const xt of [35, 45, 55, 65, 75]) {
    out += `<line x1="${x(xt).toFixed(1)}" y1="${T}" x2="${x(xt).toFixed(1)}" y2="${H - B}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
    out += `<text x="${x(xt).toFixed(1)}" y="${H - B + 17}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${xt}%</text>`;
  }
  for (const yt of [0, 4000, 8000, 12000, 16000].filter((t) => t <= maxP)) {
    out += `<line x1="${L}" y1="${y(yt).toFixed(1)}" x2="${W - R}" y2="${y(yt).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${yt === 0 ? 'none' : '2 3'}"/>`;
    out += `<text x="${L - 8}" y="${(y(yt) + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${yt >= 1000 ? `${yt / 1000}k` : yt}</text>`;
  }

  const overrides = {
    'Western Sydney': { dx: 16, dy: 4, anch: 'start' },
    'Hunter New England': { dx: 15, dy: 4, anch: 'start' },
    'South Western Sydney': { dx: -14, dy: -11, anch: 'end' },
    'Nepean Blue Mountains': { dx: -10, dy: 18, anch: 'end' },
    'Central Coast': { dx: 11, dy: 14, anch: 'start' },
    'South Eastern Sydney': { dx: 14, dy: 4, anch: 'start' },
    'Northern Sydney': { dx: 0, dy: -15, anch: 'middle' },
    Sydney: { dx: 0, dy: -16, anch: 'middle' },
    'Illawarra Shoalhaven': { dx: 12, dy: 12, anch: 'start' },
    'Mid North Coast': { dx: -8, dy: -22, anch: 'end' },
    'Western NSW': { dx: -10, dy: 12, anch: 'end' },
    Murrumbidgee: { dx: 10, dy: -12, anch: 'start' },
    'Northern NSW': { dx: 10, dy: 10, anch: 'start' },
  };

  for (const r of rows) {
    const cx = x(r.w_ed4);
    const cy = y(r.pipeline);
    const rad = Math.max(5.5, Math.min(13.5, Math.sqrt((r.tot_ed || 40000) / 1400)));
    const hot = r.w_ed4 < 50 && r.pipeline >= 1200;
    const fill = hot ? '#96281B' : r.w_ed4 >= 62 ? '#1A5C44' : '#3F7A8C';
    out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad.toFixed(1)}" fill="${fill}" fill-opacity="0.82" stroke="var(--bg)" stroke-width="1.5"/>`;
    const ov = overrides[r.lhd] || { dx: 10, dy: 4, anch: 'start' };
    out += `<text x="${(cx + ov.dx).toFixed(1)}" y="${(cy + ov.dy).toFixed(1)}" text-anchor="${ov.anch}" font-family="var(--font-ui)" font-size="10.5" font-weight="${hot ? '700' : '500'}" fill="${hot ? 'var(--bad)' : 'var(--ink)'}">${esc(r.lhd)}</text>`;
  }

  out += `<text x="${(L + W - R) / 2}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10.5" fill="var(--ink-muted)">Presentation-weighted Emergency Dept patients seen within 4 hours (%) &rarr; healthier</text>`;
  out += `<text x="16" y="${(T + H - B) / 2}" text-anchor="middle" transform="rotate(-90 16 ${(T + H - B) / 2})" font-family="var(--font-meta)" font-size="10.5" fill="var(--ink-muted)">Active Dwelling Pipeline (60d + backlog)</text>`;
  out += '</svg>';
  wrap.innerHTML = out;
}

function mountAusAidSimulator(root) {
  const sRealloc = root.querySelector('#sim-realloc');
  const sGni = root.querySelector('#sim-gni');
  const wBtns = Array.from(root.querySelectorAll('[data-au-weight]'));
  if (!sRealloc || !sGni) return;

  let auWeight = 10;
  const BASE_ODA_M = 5209; // A$5.209B (2026-27 DFAT ODA)
  const BASE_GNI_PCT = 0.17;
  const AU_TAXPAYERS = 15_200_000;
  const COST_GENERAL_DFAT = 4500; // A$/QLAR displaced bilateral contractor/general spend
  const COST_HIGH_IMPACT = 145; // A$/QLAR verified global/Indo-Pacific health blend
  const COST_PBS = 55000; // A$/QLAR PBAC implicit bracket
  const COST_HOSP = 22000; // A$/QLAR marginal AU public hospitals

  const update = () => {
    const reallocPct = Number(sRealloc.value);
    const gniPct = Number(sGni.value) / 100;
    const extraOdaM = Math.max(0, BASE_ODA_M * (gniPct / BASE_GNI_PCT - 1));
    const shiftedM = BASE_ODA_M * (reallocPct / 100);
    const totalOdaB = (BASE_ODA_M + extraOdaM) / 1000;

    // Net QLARs gained: shifted dollars upgrade from A$4,500/QLAR -> A$145/QLAR; new ODA funded into high-impact blend
    const netQlarShift = (shiftedM * 1e6) * (1 / COST_HIGH_IMPACT - 1 / COST_GENERAL_DFAT);
    const netQlarExtra = (extraOdaM * 1e6) / COST_HIGH_IMPACT;
    const totalExtraQlar = Math.max(0, netQlarShift + netQlarExtra);
    const equivLives = totalExtraQlar / 35;
    const pbsEquivB = (totalExtraQlar * COST_PBS) / 1e9;
    const weeklyPerTaxpayer = (extraOdaM * 1e6) / AU_TAXPAYERS / 52;

    const rVal = root.querySelector('#sim-realloc-val');
    if (rVal) rVal.textContent = `${reallocPct}% (A$${fmtInt(shiftedM)}M/yr)`;
    const gVal = root.querySelector('#sim-gni-val');
    if (gVal) gVal.textContent = `${gniPct.toFixed(2)}% (A$${totalOdaB.toFixed(2)}B/yr)`;

    const outQ = root.querySelector('#sim-out-qlars');
    if (outQ) outQ.textContent = totalExtraQlar >= 1e6 ? `${(totalExtraQlar / 1e6).toFixed(2)}M` : fmtInt(totalExtraQlar);
    const outQs = root.querySelector('#sim-out-qlars-sub');
    if (outQs) outQs.textContent = `~${fmtInt(netQlarShift / 1000)}k from reallocation + ${fmtInt(netQlarExtra / 1000)}k from new ODA`;

    const outL = root.querySelector('#sim-out-lives');
    if (outL) outL.textContent = `~${fmtInt(equivLives)}`;

    const outP = root.querySelector('#sim-out-pbs');
    if (outP) outP.textContent = pbsEquivB >= 1 ? `A$${pbsEquivB.toFixed(0)}B` : `A$${fmtInt(pbsEquivB * 1000)}M`;

    const outT = root.querySelector('#sim-out-tax');
    if (outT) outT.textContent = extraOdaM <= 0.1 ? 'A$0 / wk' : `A$${weeklyPerTaxpayer.toFixed(2)} / wk`;
    const outTs = root.querySelector('#sim-out-tax-sub');
    if (outTs) {
      outTs.textContent =
        extraOdaM <= 0.1
          ? 'Zero budget increase — funded inside existing A$5.21B'
          : `+A$${(extraOdaM / 1000).toFixed(2)}B/yr across 15.2M Australian taxpayers`;
    }

    const effGlobalCost = COST_HIGH_IMPACT * auWeight;
    const pbsRatio = COST_PBS / effGlobalCost;
    const hospRatio = COST_HOSP / effGlobalCost;
    const verdict = root.querySelector('#sim-verdict');
    if (verdict) {
      if (pbsRatio >= 1 && hospRatio >= 1) {
        verdict.innerHTML = `<strong>Moral-weight verdict (${auWeight}× AU priority):</strong> Even weighting an Australian life-year <strong>${auWeight}× higher</strong> than a stranger's overseas, top-evidence global health (effective cost A$${fmtInt(effGlobalCost)}/AU-eq QLAR) still beats marginal PBS drugs by <strong>${pbsRatio.toFixed(1)}×</strong> and marginal Australian public hospitals by <strong>${hospRatio.toFixed(1)}×</strong>.`;
      } else if (pbsRatio >= 1) {
        verdict.innerHTML = `<strong>Moral-weight verdict (${auWeight}× AU priority):</strong> At <strong>${auWeight}×</strong> domestic priority, marginal Australian public hospitals beat overseas aid — yet top-evidence global health (A$${fmtInt(effGlobalCost)}/AU-eq QLAR) still outperforms marginal PBS specialty drugs (~A$55k/QLAR) by <strong>${pbsRatio.toFixed(1)}×</strong>.`;
      } else {
        verdict.innerHTML = `<strong>Moral-weight verdict (${auWeight}× AU priority):</strong> At <strong>${auWeight}×</strong> domestic weighting, Australian domestic healthcare outperforms overseas aid at the margin — though reallocating inside DFAT's <em>existing</em> A$5.21B budget still multiplies overseas lives saved by ~30× at zero cost to Medicare.`;
      }
    }
  };

  sRealloc.addEventListener('input', update);
  sGni.addEventListener('input', update);
  wBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      auWeight = Number(btn.dataset.auWeight) || 10;
      wBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      update();
    });
  });
  update();
}

async function boot() {
  const mapHosts = document.querySelectorAll('[data-dispatch-map]');
  for (const host of mapHosts) {
    const id = host.dataset.dispatchMap;
    try {
      if (id === 'pollution-mortality') await mountPollutionMortalityMap(host);
      else if (id === 'hospitals-corridors') await mountHospitalsCorridorsMap(host);
    } catch (err) {
      host.innerHTML = `<p style="padding:1.2rem;color:var(--bad);font-family:var(--font-meta);font-size:0.8rem;">Could not load interactive map: ${esc(err.message)}</p>`;
    }
  }

  const chartHosts = document.querySelectorAll('[data-dispatch-chart]');
  for (const host of chartHosts) {
    const id = host.dataset.dispatchChart;
    if (id === 'nsw-crunch-scatter') {
      try {
        await mountNswCrunchScatter(host);
      } catch (err) {
        host.innerHTML = `<p style="padding:1.2rem;color:var(--bad);font-family:var(--font-meta);font-size:0.8rem;">Could not load scatter chart: ${esc(err.message)}</p>`;
      }
    } else if (id === 'aus-aid-simulator') {
      mountAusAidSimulator(host);
    }
  }
}

boot();
