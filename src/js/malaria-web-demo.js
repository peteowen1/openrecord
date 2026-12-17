/**
 * Live 100% Offline 2-Disease In-Browser Rural Microscopy Suite (v6 Move 37).
 * Mode 1 — Malaria Blood Smears:
 *   - 5.81 MB DINOv2-distilled 3-class MobileNetV3-Small ONNX ([Bg/RBC, Parasite, WBC])
 *   - Automatic 2-scale pyramid scan (microscope-agnostic!)
 *   - Single-FOV WHO Parasite Density proxy: (parasite_regions / max(1, wbc_regions)) * 8,000 / uL
 *   - Optional lazy-loaded 6.10 MB 4-Species ONNX head (P. falciparum / P. vivax / P. ovale / P. malariae)
 * Mode 2 — Tuberculosis (TB) Ziehl-Neelsen Sputum Smears:
 *   - 6.09 MB DINOv2-distilled Stain+Phone-Invariant MobileNetV3-Small ONNX (AI-TB-ZN Uganda, n=512)
 *   - Full-slide + 2x2 quadrant AFB hotspot scanner + Split Conformal safety valve
 * Zero server upload — works 100% locally in Airplane Mode once cached.
 */

const ORT_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js';
const ORT_WASM_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
const R2_MAL_BASE = 'https://data.inthegame.blog/impactverse/malaria-web';
const R2_TB_BASE = 'https://data.inthegame.blog/impactverse/tb-web';

const MODEL_URLS = {
  malaria: `${R2_MAL_BASE}/malaria_v5_web_multitask_fp32.onnx`,
  species: `${R2_MAL_BASE}/malaria_v6_species_4cls_fp32.onnx`,
  tb: `${R2_TB_BASE}/tb_v1_web_afb_fp32.onnx`,
};

const SPECIES_NAMES = ['P. falciparum', 'P. vivax', 'P. ovale', 'P. malariae'];

const DEMOS = {
  tz_inf: {
    mode: 'malaria',
    label: 'Tanzania 4K Thick Smear (Infected)',
    url: `${R2_MAL_BASE}/demo_tanzania_infected.jpg`,
    note: 'Real East African clinic thick smear (Tanga Region, Tanzania · Lufyagila et al. 2024).',
  },
  tz_uninf: {
    mode: 'malaria',
    label: 'Tanzania 4K Thick Smear (Uninfected)',
    url: `${R2_MAL_BASE}/demo_tanzania_uninfected.jpg`,
    note: 'Real East African uninfected control slide (Tanga Region, Tanzania · 0 parasites).',
  },
  ug_kiruddu: {
    mode: 'malaria',
    label: 'Uganda Kiruddu Hospital (Makerere · Unseen Clinic)',
    url: `${R2_MAL_BASE}/demo_uganda_kiruddu.jpg`,
    note: 'Real Makerere AI Lab smartphone blood smear from Kiruddu National Referral Hospital, Uganda (doi:10.7910/DVN/VEADSE).',
  },
  br_pv: {
    mode: 'malaria',
    label: 'Brazil BBBC041 (P. vivax Thin Smear)',
    url: `${R2_MAL_BASE}/demo_brazil_vivax.jpg`,
    note: 'Real South American P. vivax clinical thin blood smear (Broad Institute BBBC041).',
  },
  eu_pf: {
    mode: 'malaria',
    label: 'Europe MP-IDB (P. falciparum · Unseen 4th Continent)',
    url: `${R2_MAL_BASE}/demo_europe_falciparum.jpg`,
    note: 'Real Milan hospital P. falciparum slide (MP-IDB Europe — 4th unseen continent!).',
  },
  tb_pos: {
    mode: 'tb',
    label: 'Uganda ZN Sputum Smear (AFB-Positive TB)',
    url: `${R2_TB_BASE}/demo_uganda_tb_positive.jpg`,
    note: 'Real Southwestern Uganda Ziehl-Neelsen sputum smear (AI-TB-ZN Zenodo 21273571 · AFB-Positive).',
  },
  tb_neg: {
    mode: 'tb',
    label: 'Uganda ZN Sputum Smear (AFB-Negative Control)',
    url: `${R2_TB_BASE}/demo_uganda_tb_negative.jpg`,
    note: 'Real Southwestern Uganda Ziehl-Neelsen sputum smear (AI-TB-ZN Zenodo 21273571 · AFB-Negative).',
  },
};

const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];

const sessions = {};
const loading = {};
let activeMode = 'malaria';

function setStatus(msg, isErr = false) {
  const el = document.getElementById('ml-web-status');
  if (!el) return;
  el.textContent = msg;
  el.style.color = isErr ? 'var(--bad)' : 'var(--ink-muted)';
}

function setT(id, v, col) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = v;
  if (col) el.style.color = col;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (window.ort) return resolve(window.ort);
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve(window.ort);
    s.onerror = () => reject(new Error('Failed to load ONNX Runtime Web from CDN'));
    document.head.appendChild(s);
  });
}

async function ensureSession(key, label) {
  if (sessions[key]) return sessions[key];
  if (loading[key]) return loading[key];
  loading[key] = (async () => {
    setStatus(`Loading ONNX Runtime Web (WASM) & ${label} (one-time browser cache)...`);
    const ort = await loadScript(ORT_CDN);
    ort.env.wasm.wasmPaths = ORT_WASM_BASE;
    ort.env.wasm.numThreads = 1;
    const resp = await fetch(MODEL_URLS[key], { mode: 'cors' });
    if (!resp.ok) throw new Error(`${label} download failed (HTTP ${resp.status})`);
    const buf = await resp.arrayBuffer();
    sessions[key] = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
    return sessions[key];
  })();
  try {
    return await loading[key];
  } finally {
    loading[key] = null;
  }
}

function computeQuality(imgData, w, h) {
  const d = imgData.data;
  const gray = new Float32Array(w * h);
  let sumG = 0;
  let validN = 0;
  const greens = [];
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    const lum = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
    gray[i] = lum;
    if (lum > 30) {
      sumG += lum;
      validN++;
      if ((i & 15) === 0) greens.push(d[p + 1]);
    }
  }
  const meanBright = validN ? sumG / validN : 0;
  let lapSum = 0;
  let lapSq = 0;
  let lapN = 0;
  for (let y = 2; y < h - 2; y += 2) {
    const row = y * w;
    for (let x = 2; x < w - 2; x += 2) {
      const idx = row + x;
      const v = -4 * gray[idx] + gray[idx - 1] + gray[idx + 1] + gray[idx - w] + gray[idx + w];
      lapSum += v;
      lapSq += v * v;
      lapN++;
    }
  }
  const lapMean = lapN ? lapSum / lapN : 0;
  const lapVar = lapN ? Math.max(0, lapSq / lapN - lapMean * lapMean) : 0;
  greens.sort((a, b) => a - b);
  const bgG = greens.length ? greens[Math.floor(greens.length * 0.5)] : 165;
  let darkPx = 0;
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    if (gray[i] > 30 && bgG - d[p + 1] > 35) darkPx++;
  }
  const darkPct = validN ? (darkPx / validN) * 100 : 0;
  let gate = 'PASS';
  if (meanBright < 85 && lapVar < 5) gate = 'DIM & BLURRY — REFOCUS';
  else if (meanBright < 85) gate = 'TOO DIM — CHECK LED';
  else if (lapVar < 4.5) gate = 'SOFT FOCUS — CHECK';
  return { meanBright, lapVar, darkPct, gate };
}

function softmaxN(logits, offset, n) {
  let m = -Infinity;
  for (let k = 0; k < n; k++) if (logits[offset + k] > m) m = logits[offset + k];
  const ex = new Float32Array(n);
  let s = 0;
  for (let k = 0; k < n; k++) {
    ex[k] = Math.exp(logits[offset + k] - m);
    s += ex[k];
  }
  for (let k = 0; k < n; k++) ex[k] /= s;
  return ex;
}

function canvasToNCHW(srcImg, sx, sy, sw, sh, dstSize) {
  const off = document.createElement('canvas');
  off.width = dstSize;
  off.height = dstSize;
  const octx = off.getContext('2d', { willReadFrequently: true });
  octx.drawImage(srcImg, sx, sy, sw, sh, 0, 0, dstSize, dstSize);
  const bytes = octx.getImageData(0, 0, dstSize, dstSize).data;
  const hw = dstSize * dstSize;
  const out = new Float32Array(3 * hw);
  for (let i = 0; i < hw; i++) {
    const p = i * 4;
    out[i] = (bytes[p] / 255.0 - MEAN[0]) / STD[0];
    out[hw + i] = (bytes[p + 1] / 255.0 - MEAN[1]) / STD[1];
    out[2 * hw + i] = (bytes[p + 2] / 255.0 - MEAN[2]) / STD[2];
  }
  return out;
}

async function analyzeMalaria(imgEl, ctx, dw, dh, qual, opts, tStart) {
  const sess = await ensureSession('malaria', '5.81 MB Malaria 3-class ONNX');
  setStatus('Running 100% offline 2-scale Malaria pyramid (Parasite + WBC + WHO Density)...');

  const aspect = dw / dh;
  const grids = aspect >= 1.55 ? [[4, 3], [6, 4]] : [[4, 3], [6, 5]];
  const tilePx = 128;
  const hw = tilePx * tilePx;

  const tInfer0 = performance.now();
  let bestScale = null;
  let totalTilesScanned = 0;

  for (const [gx, gy] of grids) {
    const nTiles = gx * gy;
    totalTilesScanned += nTiles;
    const off = document.createElement('canvas');
    off.width = gx * tilePx;
    off.height = gy * tilePx;
    const octx = off.getContext('2d', { willReadFrequently: true });
    octx.drawImage(imgEl, 0, 0, off.width, off.height);
    const rawBytes = octx.getImageData(0, 0, off.width, off.height).data;

    const input = new Float32Array(nTiles * 3 * hw);
    const fullW = off.width;
    let tIdx = 0;
    for (let iy = 0; iy < gy; iy++) {
      for (let ix = 0; ix < gx; ix++) {
        const baseOut = tIdx * 3 * hw;
        const x0 = ix * tilePx;
        const y0 = iy * tilePx;
        for (let py = 0; py < tilePx; py++) {
          const srcRow = (y0 + py) * fullW + x0;
          const dstRow = py * tilePx;
          for (let px = 0; px < tilePx; px++) {
            const sp = (srcRow + px) * 4;
            const dp = dstRow + px;
            input[baseOut + dp] = (rawBytes[sp] / 255.0 - MEAN[0]) / STD[0];
            input[baseOut + hw + dp] = (rawBytes[sp + 1] / 255.0 - MEAN[1]) / STD[1];
            input[baseOut + 2 * hw + dp] = (rawBytes[sp + 2] / 255.0 - MEAN[2]) / STD[2];
          }
        }
        tIdx++;
      }
    }

    const tensor = new window.ort.Tensor('float32', input, [nTiles, 3, tilePx, tilePx]);
    const outMap = await sess.run({ image: tensor });
    const logits = outMap.logits.data;
    const probs = [];
    const paraProbs = [];
    for (let i = 0; i < nTiles; i++) {
      const p = softmaxN(logits, i * 3, 3);
      probs.push(p);
      paraProbs.push(p[1]);
    }
    const sortedP = [...paraProbs].sort((a, b) => b - a);
    const kTop = Math.min(3, Math.max(2, Math.floor(nTiles / 6)));
    const topScore = sortedP.slice(0, kTop).reduce((a, b) => a + b, 0) / kTop;
    const maxP = sortedP[0] || 0;
    if (!bestScale || topScore > bestScale.topScore) {
      bestScale = { gx, gy, nTiles, probs, input, kTop, topScore, maxP };
    }
  }

  const { gx, gy, nTiles, probs, input, kTop, topScore, maxP } = bestScale;
  let paraBoxes = 0;
  let wbcBoxes = 0;
  const topParaTileIdx = [];
  const cellW = dw / gx;
  const cellH = dh / gy;

  ctx.lineWidth = 2.5;
  ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  for (let i = 0; i < nTiles; i++) {
    const pPara = probs[i][1];
    const pWbc = probs[i][2];
    const ix = i % gx;
    const iy = Math.floor(i / gx);
    const rx = ix * cellW;
    const ry = iy * cellH;

    if (pPara >= 0.45) {
      paraBoxes++;
      topParaTileIdx.push([pPara, i]);
      const strong = pPara >= 0.72;
      ctx.fillStyle = strong ? 'rgba(180, 35, 24, 0.22)' : 'rgba(200, 90, 50, 0.14)';
      ctx.fillRect(rx + 2, ry + 2, cellW - 4, cellH - 4);
      ctx.strokeStyle = strong ? '#B42318' : '#C85A32';
      ctx.strokeRect(rx + 2, ry + 2, cellW - 4, cellH - 4);
      const tag = `P ${Math.round(pPara * 100)}%`;
      const tw = ctx.measureText(tag).width + 8;
      ctx.fillStyle = strong ? '#B42318' : '#C85A32';
      ctx.fillRect(rx + 2, ry + 2, tw, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(tag, rx + 6, ry + 15);
    } else if (pWbc >= 0.35) {
      wbcBoxes++;
      ctx.strokeStyle = '#1B4965';
      ctx.strokeRect(rx + 3, ry + 3, cellW - 6, cellH - 6);
      const tag = `WBC ${Math.round(pWbc * 100)}%`;
      const tw = ctx.measureText(tag).width + 8;
      ctx.fillStyle = '#1B4965';
      ctx.fillRect(rx + 3, ry + cellH - 20, tw, 17);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(tag, rx + 7, ry + cellH - 7);
    }
  }

  // Optional 4-species readout when parasite regions are detected!
  let spLabel = 'None (Uninfected)';
  let spSub = 'WHO density: 0 parasites/µL';
  if (paraBoxes > 0) {
    // WHO thick-smear density proxy: (parasites / WBCs) * 8,000 WBC/µL (single-FOV tile estimate)
    const whoEst = Math.round((paraBoxes / Math.max(1, wbcBoxes)) * 8000);
    const tier = whoEst >= 50000 ? 'High' : (whoEst >= 5000 ? 'Moderate' : 'Low');
    spSub = `WHO proxy ~${whoEst.toLocaleString()}/µL (${tier} · ${paraBoxes}P/${Math.max(1, wbcBoxes)}WBC)`;
    try {
      const spSess = await ensureSession('species', '6.10 MB 4-Species ONNX');
      topParaTileIdx.sort((a, b) => b[0] - a[0]);
      const sel = topParaTileIdx.slice(0, 3);
      const spIn = new Float32Array(sel.length * 3 * hw);
      sel.forEach(([, ti], k) => {
        spIn.set(input.subarray(ti * 3 * hw, (ti + 1) * 3 * hw), k * 3 * hw);
      });
      const spOut = await spSess.run({ image: new window.ort.Tensor('float32', spIn, [sel.length, 3, tilePx, tilePx]) });
      const avgP = [0, 0, 0, 0];
      for (let k = 0; k < sel.length; k++) {
        const spP = softmaxN(spOut.logits.data, k * 4, 4);
        for (let c = 0; c < 4; c++) avgP[c] += spP[c] / sel.length;
      }
      let bestC = 0;
      for (let c = 1; c < 4; c++) if (avgP[c] > avgP[bestC]) bestC = c;
      spLabel = `${SPECIES_NAMES[bestC]} (${Math.round(avgP[bestC] * 100)}%)`;
    } catch (_) {
      spLabel = 'Species head offline';
    }
  }

  const inferMs = Math.round(performance.now() - tInfer0);
  const totalMs = Math.round(performance.now() - tStart);
  const pct = (topScore * 100).toFixed(1);

  let verdict = 'AUTO-CLEAR NEGATIVE';
  let vCol = 'var(--good)';
  if (topScore >= 0.65 || maxP >= 0.85) {
    verdict = 'AUTO-FLAG POSITIVE';
    vCol = 'var(--bad)';
  } else if (topScore >= 0.35) {
    verdict = 'DEFER TO MICROSCOPIST';
    vCol = '#B45309';
  }

  setT('ml-res-verdict', verdict, vCol);
  setT('ml-res-verdict-sub', `Top-${kTop} score: ${pct}% (peak ${(maxP * 100).toFixed(0)}%) · ${opts.label || 'Custom slide'}`);
  setT('ml-res-boxes', `${paraBoxes} Parasite · ${wbcBoxes} WBC`, paraBoxes > 0 ? 'var(--bad)' : 'var(--good)');
  setT('ml-res-boxes-sub', `2-scale pyramid (${totalTilesScanned} tiles; best ${gx}×${gy}) · 0B uploaded`);
  setT('ml-res-who', spLabel, paraBoxes > 0 ? 'var(--ink)' : 'var(--good)');
  setT('ml-res-who-sub', spSub);
  setT('ml-res-gate', qual.gate, qual.gate === 'PASS' ? 'var(--good)' : '#B45309');
  setT('ml-res-gate-sub', `Sharp ${qual.lapVar.toFixed(1)} · Bright ${Math.round(qual.meanBright)} · ${inferMs} ms local`);

  setStatus(`Malaria scan done in ${inferMs} ms locally in your browser (2-scale pyramid + 4-species + WHO proxy, 0 bytes uploaded). ${opts.note || ''}`);
}

async function analyzeTB(imgEl, ctx, dw, dh, qual, opts, tStart) {
  const sess = await ensureSession('tb', '6.09 MB Tuberculosis ZN AFB ONNX');
  setStatus('Running 100% offline Tuberculosis (TB) ZN sputum AFB scan...');

  const tInfer0 = performance.now();
  const iw = imgEl.naturalWidth || imgEl.width;
  const ih = imgEl.naturalHeight || imgEl.height;
  const sz = 224;
  const hw = sz * sz;

  // Batch of 5 views: [0]=Full FOV slide, [1..4]=2x2 quadrants for AFB hotspot localization
  const batch = new Float32Array(5 * 3 * hw);
  batch.set(canvasToNCHW(imgEl, 0, 0, iw, ih, sz), 0);
  let qi = 1;
  for (let iy = 0; iy < 2; iy++) {
    for (let ix = 0; ix < 2; ix++) {
      batch.set(canvasToNCHW(imgEl, (ix * iw) / 2, (iy * ih) / 2, iw / 2, ih / 2, sz), qi * 3 * hw);
      qi++;
    }
  }

  const outMap = await sess.run({ image: new window.ort.Tensor('float32', batch, [5, 3, sz, sz]) });
  const logits = outMap.logits.data;
  const pFull = softmaxN(logits, 0, 2)[1];
  const qProbs = [1, 2, 3, 4].map((k) => softmaxN(logits, k * 2, 2)[1]);
  const inferMs = Math.round(performance.now() - tInfer0);

  let afbBoxes = 0;
  ctx.lineWidth = 3;
  ctx.font = 'bold 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  if (pFull >= 0.40) {
    for (let i = 0; i < 4; i++) {
      const pq = qProbs[i];
      if (pq >= 0.60) {
        afbBoxes++;
        const ix = i % 2;
        const iy = Math.floor(i / 2);
        const rx = (ix * dw) / 2;
        const ry = (iy * dh) / 2;
        const cw = dw / 2;
        const ch = dh / 2;
        ctx.fillStyle = 'rgba(180, 35, 24, 0.16)';
        ctx.fillRect(rx + 4, ry + 4, cw - 8, ch - 8);
        ctx.strokeStyle = '#B42318';
        ctx.strokeRect(rx + 4, ry + 4, cw - 8, ch - 8);
        const tag = `AFB+ ${Math.round(pq * 100)}%`;
        const tw = ctx.measureText(tag).width + 10;
        ctx.fillStyle = '#B42318';
        ctx.fillRect(rx + 4, ry + 4, tw, 20);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(tag, rx + 9, ry + 18);
      }
    }
  }

  let verdict = 'AUTO-CLEAR AFB NEGATIVE';
  let vCol = 'var(--good)';
  if (pFull >= 0.75) {
    verdict = 'AUTO-FLAG AFB POSITIVE';
    vCol = 'var(--bad)';
  } else if (pFull > 0.25) {
    verdict = 'DEFER TO MICROSCOPIST';
    vCol = '#B45309';
  }

  setT('ml-res-verdict', verdict, vCol);
  setT('ml-res-verdict-sub', `Full-slide AFB prob: ${(pFull * 100).toFixed(1)}% · ${opts.label || 'Custom TB smear'}`);
  setT('ml-res-boxes', `${afbBoxes} / 4 AFB Hotspots`, afbBoxes > 0 ? 'var(--bad)' : 'var(--good)');
  setT('ml-res-boxes-sub', 'Ziehl-Neelsen acid-fast bacilli scan · 0B uploaded');
  setT('ml-res-who', pFull >= 0.75 ? 'M. tuberculosis (AFB+)' : (pFull <= 0.25 ? 'No AFB detected' : 'Borderline — Recheck'), pFull >= 0.75 ? 'var(--bad)' : 'var(--good)');
  setT('ml-res-who-sub', 'Calibrated Split Conformal cutoff (0.25 / 0.75)');
  setT('ml-res-gate', qual.gate, qual.gate === 'PASS' ? 'var(--good)' : '#B45309');
  setT('ml-res-gate-sub', `Sharp ${qual.lapVar.toFixed(1)} · Bright ${Math.round(qual.meanBright)} · ${inferMs} ms local`);

  setStatus(`Tuberculosis (TB) scan done in ${inferMs} ms locally in your browser (100% offline — 0 bytes uploaded). ${opts.note || ''}`);
}

async function analyzeImage(imgEl, opts = {}) {
  const canvas = document.getElementById('ml-web-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const tStart = performance.now();
  const mode = opts.mode || activeMode;

  try {
    const scaleDisp = Math.min(1, 840 / Math.max(1, imgEl.naturalWidth || imgEl.width));
    const dw = Math.max(256, Math.round((imgEl.naturalWidth || imgEl.width) * scaleDisp));
    const dh = Math.max(192, Math.round((imgEl.naturalHeight || imgEl.height) * scaleDisp));
    canvas.width = dw;
    canvas.height = dh;
    ctx.drawImage(imgEl, 0, 0, dw, dh);
    const qual = computeQuality(ctx.getImageData(0, 0, dw, dh), dw, dh);

    if (mode === 'tb') {
      await analyzeTB(imgEl, ctx, dw, dh, qual, opts, tStart);
    } else {
      await analyzeMalaria(imgEl, ctx, dw, dh, qual, opts, tStart);
    }
  } catch (err) {
    setStatus(`Browser inference error: ${err.message}`, true);
  }
}

function setMode(mode) {
  activeMode = mode === 'tb' ? 'tb' : 'malaria';
  document.querySelectorAll('[data-ml-mode]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.mlMode === activeMode));
  });
  const malBtns = document.getElementById('ml-demos-malaria');
  const tbBtns = document.getElementById('ml-demos-tb');
  if (malBtns) malBtns.hidden = activeMode !== 'malaria';
  if (tbBtns) tbBtns.hidden = activeMode !== 'tb';
  setStatus(
    activeMode === 'tb'
      ? 'Tuberculosis (TB) mode ready — click a real Southwestern Uganda ZN sputum smear above (or drop your own ZN slide).'
      : 'Malaria mode ready — click any real blood smear from East Africa, Uganda, Brazil, or Europe (or drop your own microscope photo).'
  );
}

function loadDemo(key) {
  const cfg = DEMOS[key];
  if (!cfg) return;
  if (cfg.mode !== activeMode) setMode(cfg.mode);
  document.querySelectorAll('[data-ml-demo]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.mlDemo === key));
  });
  setStatus(`Loading real clinical slide: ${cfg.label}...`);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => analyzeImage(img, cfg);
  img.onerror = () => setStatus(`Could not load demo slide (${cfg.url}).`, true);
  img.src = cfg.url;
}

function handleFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    setStatus('Please drop a JPG or PNG microscope image.', true);
    return;
  }
  document.querySelectorAll('[data-ml-demo]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    analyzeImage(img, {
      mode: activeMode,
      label: file.name,
      note: 'Analyzed 100% locally in your browser — image never left your device.',
    });
    URL.revokeObjectURL(url);
  };
  img.onerror = () => setStatus('Could not decode that image file.', true);
  img.src = url;
}

function bootLiveDemo() {
  const host = document.getElementById('ml-web-demo-host');
  if (!host) return;
  host.querySelectorAll('[data-ml-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mlMode));
  });
  host.querySelectorAll('[data-ml-demo]').forEach((btn) => {
    btn.addEventListener('click', () => loadDemo(btn.dataset.mlDemo));
  });
  const fileIn = document.getElementById('ml-web-file');
  fileIn?.addEventListener('change', (e) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  });
  const drop = document.getElementById('ml-web-drop');
  if (drop) {
    drop.addEventListener('dragover', (e) => {
      e.preventDefault();
      drop.style.borderColor = 'var(--pillar-impact)';
      drop.style.background = 'rgba(245, 197, 66, 0.12)';
    });
    drop.addEventListener('dragleave', () => {
      drop.style.borderColor = 'var(--rule)';
      drop.style.background = 'var(--bg-elev)';
    });
    drop.addEventListener('drop', (e) => {
      e.preventDefault();
      drop.style.borderColor = 'var(--rule)';
      drop.style.background = 'var(--bg-elev)';
      if (e.dataTransfer?.files?.[0]) handleFile(e.dataTransfer.files[0]);
    });
    drop.addEventListener('click', (e) => {
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') fileIn?.click();
    });
  }
}

bootLiveDemo();
