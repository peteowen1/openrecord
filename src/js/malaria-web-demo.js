/**
 * Live 100% Offline In-Browser Malaria Microscopy Heatmap Tester (Move 37 v5).
 * Runs our DINOv2-distilled 5.81 MB 3-class MobileNetV3-Small ONNX model
 * ([0=Background/RBC, 1=Malaria Parasite, 2=White Blood Cell]) locally inside
 * the user's browser via ONNX Runtime Web (WASM). Zero server upload — works in
 * Airplane Mode once cached.
 */

const ORT_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js';
const ORT_WASM_BASE = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
const R2_WEB_BASE = 'https://data.inthegame.blog/impactverse/malaria-web';
const MODEL_URL = `${R2_WEB_BASE}/malaria_v5_web_multitask_fp32.onnx`;

const DEMOS = {
  tz_inf: {
    label: 'Tanzania 4K Thick Smear (Infected)',
    url: `${R2_WEB_BASE}/demo_tanzania_infected.jpg`,
    note: 'Real East African clinic thick blood smear (Tanga Region, Tanzania · Lufyagila et al. 2024).',
  },
  tz_uninf: {
    label: 'Tanzania 4K Thick Smear (Uninfected)',
    url: `${R2_WEB_BASE}/demo_tanzania_uninfected.jpg`,
    note: 'Real East African uninfected control slide (Tanga Region, Tanzania · 0 parasites).',
  },
  br_pv: {
    label: 'Brazil BBBC041 (P. vivax Thin Smear)',
    url: `${R2_WEB_BASE}/demo_brazil_vivax.jpg`,
    note: 'Real South American P. vivax clinical thin blood smear (Broad Institute BBBC041).',
  },
  eu_pf: {
    label: 'Europe MP-IDB (P. falciparum · Unseen 4th Continent)',
    url: `${R2_WEB_BASE}/demo_europe_falciparum.jpg`,
    note: 'Real Milan hospital P. falciparum slide (MP-IDB Europe — 4th unseen continent, never seen in training!).',
  },
};

const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];
const REF_M = [178.0, 174.0, 186.0];
const REF_S = [26.0, 27.0, 22.0];

let ortSession = null;
let ortLoading = null;

function setStatus(msg, isErr = false) {
  const el = document.getElementById('ml-web-status');
  if (!el) return;
  el.textContent = msg;
  el.style.color = isErr ? 'var(--bad)' : 'var(--ink-muted)';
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

async function ensureSession() {
  if (ortSession) return ortSession;
  if (ortLoading) return ortLoading;
  ortLoading = (async () => {
    setStatus('Loading ONNX Runtime Web (WASM) & 5.81 MB offline model (one-time browser cache)...');
    const ort = await loadScript(ORT_CDN);
    ort.env.wasm.wasmPaths = ORT_WASM_BASE;
    ort.env.wasm.numThreads = 1;
    const resp = await fetch(MODEL_URL, { mode: 'cors' });
    if (!resp.ok) throw new Error(`Model download failed (HTTP ${resp.status})`);
    const buf = await resp.arrayBuffer();
    ortSession = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
    return ortSession;
  })();
  try {
    return await ortLoading;
  } finally {
    ortLoading = null;
  }
}

function computeQualityAndRuler(imgData, w, h) {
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
  // Discrete 4-neighbor Laplacian variance on subsampled interior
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

  // Unsupervised chromatin/WBC dark pixel density (green depression > 35 below slide median)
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

function applyReinhardInPlace(imgData, alpha = 0.55) {
  const d = imgData.data;
  const n = d.length / 4;
  const mu = [0, 0, 0];
  for (let p = 0; p < d.length; p += 4) {
    mu[0] += d[p];
    mu[1] += d[p + 1];
    mu[2] += d[p + 2];
  }
  mu[0] /= n;
  mu[1] /= n;
  mu[2] /= n;
  const sd = [0, 0, 0];
  for (let p = 0; p < d.length; p += 4) {
    const r = d[p] - mu[0];
    const g = d[p + 1] - mu[1];
    const b = d[p + 2] - mu[2];
    sd[0] += r * r;
    sd[1] += g * g;
    sd[2] += b * b;
  }
  sd[0] = Math.sqrt(sd[0] / n) + 1e-4;
  sd[1] = Math.sqrt(sd[1] / n) + 1e-4;
  sd[2] = Math.sqrt(sd[2] / n) + 1e-4;
  const s0 = REF_S[0] / sd[0];
  const s1 = REF_S[1] / sd[1];
  const s2 = REF_S[2] / sd[2];
  for (let p = 0; p < d.length; p += 4) {
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const nr = (r - mu[0]) * s0 + REF_M[0];
    const ng = (g - mu[1]) * s1 + REF_M[1];
    const nb = (b - mu[2]) * s2 + REF_M[2];
    d[p] = Math.max(0, Math.min(255, (1 - alpha) * r + alpha * nr));
    d[p + 1] = Math.max(0, Math.min(255, (1 - alpha) * g + alpha * ng));
    d[p + 2] = Math.max(0, Math.min(255, (1 - alpha) * b + alpha * nb));
  }
}

function softmax3(l0, l1, l2) {
  const m = Math.max(l0, l1, l2);
  const e0 = Math.exp(l0 - m);
  const e1 = Math.exp(l1 - m);
  const e2 = Math.exp(l2 - m);
  const s = e0 + e1 + e2;
  return [e0 / s, e1 / s, e2 / s];
}

async function analyzeImage(imgEl, opts = {}) {
  const canvas = document.getElementById('ml-web-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const tStart = performance.now();

  try {
    const sess = await ensureSession();
    setStatus('Running 100% offline ONNX WASM inference on your slide...');

    // Fit display canvas cleanly (max width 840)
    const scaleDisp = Math.min(1, 840 / Math.max(1, imgEl.naturalWidth || imgEl.width));
    const dw = Math.max(256, Math.round((imgEl.naturalWidth || imgEl.width) * scaleDisp));
    const dh = Math.max(192, Math.round((imgEl.naturalHeight || imgEl.height) * scaleDisp));
    canvas.width = dw;
    canvas.height = dh;
    ctx.drawImage(imgEl, 0, 0, dw, dh);

    // 1. Focus & brightness pre-gate on display image
    const dispData = ctx.getImageData(0, 0, dw, dh);
    const qual = computeQualityAndRuler(dispData, dw, dh);

    // 2. Automatic 2-scale pyramid scan (microscope-agnostic: coarse + fine zoom!)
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

      // Build NCHW FP32 tensor [nTiles, 3, 128, 128] (stain-blind student expects raw RGB)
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
        const p = softmax3(logits[i * 3], logits[i * 3 + 1], logits[i * 3 + 2]);
        probs.push(p);
        paraProbs.push(p[1]);
      }
      const sortedP = [...paraProbs].sort((a, b) => b - a);
      const kTop = Math.min(3, Math.max(2, Math.floor(nTiles / 6)));
      const topScore = sortedP.slice(0, kTop).reduce((a, b) => a + b, 0) / kTop;
      const maxP = sortedP[0] || 0;
      if (!bestScale || topScore > bestScale.topScore) {
        bestScale = { gx, gy, nTiles, probs, kTop, topScore, maxP };
      }
    }

    const inferMs = Math.round(performance.now() - tInfer0);
    const totalMs = Math.round(performance.now() - tStart);

    // Draw crisp red (Parasite) and navy (WBC) boxes from the winning pyramid scale!
    const { gx, gy, nTiles, probs, kTop, topScore, maxP } = bestScale;
    let paraBoxes = 0;
    let wbcBoxes = 0;
    const cellW = dw / gx;
    const cellH = dh / gy;

    ctx.lineWidth = 2.5;
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    for (let i = 0; i < nTiles; i++) {
      const [, pPara, pWbc] = probs[i];
      const ix = i % gx;
      const iy = Math.floor(i / gx);
      const rx = ix * cellW;
      const ry = iy * cellH;

      if (pPara >= 0.45) {
        paraBoxes++;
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

    const pct = (topScore * 100).toFixed(1);

    // Conformal Triage Verdict
    let verdict = 'AUTO-CLEAR NEGATIVE';
    let vCol = 'var(--good)';
    if (topScore >= 0.65 || maxP >= 0.85) {
      verdict = 'AUTO-FLAG POSITIVE';
      vCol = 'var(--bad)';
    } else if (topScore >= 0.35) {
      verdict = 'DEFER TO MICROSCOPIST';
      vCol = '#B45309';
    }

    const setT = (id, v, col) => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = v;
        if (col) el.style.color = col;
      }
    };
    setT('ml-res-verdict', verdict, vCol);
    setT('ml-res-verdict-sub', `Top-${kTop} score: ${pct}% (peak ${(maxP * 100).toFixed(0)}%) · ${opts.label || 'Custom slide'}`);
    setT('ml-res-boxes', `${paraBoxes} Parasite · ${wbcBoxes} WBC`, paraBoxes > 0 ? 'var(--bad)' : 'var(--good)');
    setT('ml-res-boxes-sub', `2-scale pyramid (${totalTilesScanned} tiles; best ${gx}×${gy}) · 0 bytes uploaded`);
    setT('ml-res-gate', qual.gate, qual.gate === 'PASS' ? 'var(--good)' : '#B45309');
    setT('ml-res-gate-sub', `Sharpness ${qual.lapVar.toFixed(1)} · Bright ${Math.round(qual.meanBright)} · Dark ${qual.darkPct.toFixed(1)}%`);
    setT('ml-res-time', `${inferMs} ms`, 'var(--ink)');
    setT('ml-res-time-sub', `ONNX WASM local (${totalMs} ms total across 2 zoom scales)`);

    setStatus(`Done in ${inferMs} ms locally in your browser (2-scale pyramid, 100% offline — 0 bytes uploaded). ${opts.note || ''}`);
  } catch (err) {
    setStatus(`Browser inference error: ${err.message}`, true);
  }
}

function loadDemo(key) {
  const cfg = DEMOS[key];
  if (!cfg) return;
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
    analyzeImage(img, { label: file.name, note: 'Analyzed 100% locally in your browser — image never left your device.' });
    URL.revokeObjectURL(url);
  };
  img.onerror = () => setStatus('Could not decode that image file.', true);
  img.src = url;
}

function bootLiveDemo() {
  const host = document.getElementById('ml-web-demo-host');
  if (!host) return;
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
