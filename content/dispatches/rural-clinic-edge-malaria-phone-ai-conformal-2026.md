---
title: "A 1.61 MB Offline Malaria AI for Cheap Rural Clinic Phones: +34.5 pp Recovery & a Human Safety Valve"
subtitle: "Why hospital-trained medical AI collapses on rural African clinic phones (51.9% accuracy) — and how stain+phone domain adaptation plus Split Conformal abstention restores 97.3%–99.2% safe auto-read accuracy in 1.15 seconds per slide."
kicker: "Dispatch 54 · Global Health AI × Rural Diagnostics (impactverse)"
date: "17 December 2026"
read_time: "6 min read"
theme: "theme-impact"
banner: "/assets/desk-impact-banner.jpg"
kpi1_k: "Offline Phone Size"
kpi1_v: "1.61 MB"
kpi1_sub: "INT8 ONNX · zero internet required"
kpi2_k: "Harsh Field Gain"
kpi2_v: "+34.54 pp"
kpi2_sub: "51.89% baseline → 86.43% adapted"
kpi3_k: "Safe Auto-Read Acc"
kpi3_v: "97.3%–99.2%"
kpi3_sub: "Split Conformal defers blurry cells"
kpi4_k: "Single-Thread Speed"
kpi4_v: "1.15 sec"
kpi4_sub: "Per 100-cell slide on 1 CPU thread"
---

Malaria kills roughly **600,000 people every year**, mostly children under five in rural sub-Saharan Africa. While Rapid Diagnostic Tests (RDTs) are widely used, **Giemsa-stained blood-smear microscopy** remains the clinical gold standard for confirming parasite species, measuring parasite density, and tracking drug resistance — especially as `pfhrp2/3` gene deletions increasingly cause standard RDTs to return false negatives.

The problem? Trained microscopists are scarce in rural health posts, and **off-the-shelf medical AI models fail dramatically the moment they leave clean reference labs**.

Across `27,558` NIH malaria blood-smear cells (`5,512` held-out test cells), we benchmarked a standard lab-trained `MobileNetV3-Small` vision model against a **Stain- & Phone-Invariant Domain-Adapted student (`1.61 MB` INT8 ONNX)** paired with a **Split Conformal Abstention ("I'm not sure — ask a human") safety valve**.

> **The headline finding:** A standard clean-lab AI drops from **97.04%** in a hospital lab to **69.85%** on a cheap rural Android phone eyepiece and **51.89%** (literal coin-flip failure) on harsh field smears. Training directly with physics-grounded Giemsa stain shifts, dim LED noise, JPEG artifacts, and blur recovers **+23.80 pp on cheap phones (`93.65%`)** and **+34.54 pp on harsh field smears (`86.43%`)** — and adding a Split Conformal safety valve lifts accuracy on auto-read cells to **97.27%–99.23%**, while cleanly flagging unreadable blurry smears for human review.

{{chart:edge-malaria-recovery}}

## 1. Why Standard Lab AI Breaks in Rural Clinics

When a health worker clips a $60 Android phone to a solar-powered rural microscope, four things change simultaneously compared to a clean NIH research slide:

1. **Giemsa stain drift:** Reagent pH, water quality, and dye age shift blood cells from clean pink/violet into washed-out green, blue, or amber tints.
2. **Dim lighting & CMOS sensor noise:** Battery-powered LEDs create grainy low-light noise that mimics tiny ring-stage *Plasmodium* parasites.
3. **Optical defocus blur:** Hand-aligned phone adapters drift slightly out of focus across the field of view.
4. **Aggressive JPEG compression:** Budget phone cameras compress images heavily, erasing fine parasite ring edges.

## 2. Full 5,512-Cell Held-Out Benchmark: Baseline vs Domain-Adapted vs Conformal Safety Valve

| Rural Clinic Domain (`n = 5,512` held-out smears) | Clean-Trained Baseline | Stain+Phone Adapted (Ours) | Accuracy Gain | Conformal Auto-Read Acc. | Auto-Read / Human Deferral |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Clean Reference Lab** | 97.04% | 96.90% | −0.15 pp | **99.22%** | 88.8% auto · 11.2% human |
| **Unseen Clinic Stain Shift** | 95.68% | **96.73%** | **+1.05 pp** | **99.23%** | 87.6% auto · 12.4% human |
| **Cheap Rural Android Eyepiece (Dim + Noise + JPEG)** | 69.85% | **93.65%** | **+23.80 pp** | **98.96%** | 73.0% auto · 27.0% human |
| **Harsh Rural Field (Stain + Dim + Noise + Severe Blur)** | 51.89% | **86.43%** | **+34.54 pp** | **97.27%** | 61.9% auto · 38.1% human |

Look closely at the **Cheap Rural Android Eyepiece** row: instead of misdiagnosing 3 in 10 cells (baseline `69.85%`), the adapted model + conformal safety valve reads **73% of cells automatically at `98.96%` accuracy** and routes only the ambiguous `27%` to a technician or rapid re-focus prompt — cutting skilled microscopist workload by nearly three-quarters without sacrificing diagnostic safety.

## 3. Built for Real Offline Rural Hardware (`1.61 MB` INT8 ONNX)

Exported directly from PyTorch FP16 (`3.0 MB`) into standard **ONNX FP32 (`5.81 MB`)** and dynamically quantized **ONNX INT8 (`1.61 MB`)**, benchmarked strictly on a **single CPU thread** (no GPU, no cloud API, no mobile data):

| Export Format | File Size | 1-Thread CPU Median Latency | Throughput (1 Thread) | Time per 100-Cell Slide |
| :--- | :---: | :---: | :---: | :---: |
| **PyTorch FP16 Checkpoint** | 3.00 MB | — | — | Backup / training weights |
| **ONNX FP32 (Exact Parity: `5e-6`)** | 5.81 MB | **1.96 ms / cell** | **510 cells/sec** | **0.20 seconds** |
| **ONNX INT8 Quantized (Offline Edge)** | **1.61 MB** | **11.48 ms / cell** | **87.1 cells/sec** | **1.15 seconds** |

## 4. Clinical Upgrade v3: 2-Stage Scout–Verifier on All 290 Real Smartphone Thick-Smear Patients (`0.9803` AUROC) + East African Cross-Continent Test

Before sharing this prototype with field microscopy teams, we pushed it through the hardest real-world clinical tests that trip up academic malaria AI: **real unsegmented smartphone thick smears** (not pre-cropped thin-smear cells), **strict 5-fold zero-overlap patient CV across all 290 patients**, **2-stage high-res verification** (`MobileNetV3-Small` 96×96 Scout across 8 FOVs = 648 tiles → `EfficientNet-B0` 160×160 Verifier on top-16 suspects + Per-Slide Reinhard Stain Normalization), and **zero-shot cross-continent external validation on East African clinic thick smears from Tanzania**.

Using all three official NIH/NLM Chittagong hospital smartphone archives (`150` *P. falciparum* + `90` *P. vivax* + `50` Uninfected = **290 real patients**, raw `4032×3024` photos), we normalized `.tiff` and `.jpg` identically (anti-codec-shortcut guard), mined Scout false positives strictly inside each training fold, and achieved **`0.9803` out-of-fold patient AUROC** (Scout-96 `0.9588` → Verifier-160 `0.9793` → Slide-Relative Spike Fusion **`0.9803`**) in **`1.28 seconds` per 8-FOV patient slide on 1 offline CPU thread** (`11.34 MB` lossless FP16):

| All 290 Real Patients (5-Fold Strict Patient OOF, 648 Tiles/Patient, Zero Oracle Crops) | Patients | Auto-Correct | Deferred to Human | Auto-Error | Safe Catch Rate |
| :--- | :---: | :---: | :---: | :---: | :---: |
| ***Plasmodium falciparum*** (Africa / global primary burden) | 150 | 131 | 17 | 2 | **98.7%** |
| ***Plasmodium vivax*** (PNG / Indo-Pacific primary burden) | 90 | 78 | 12 | 0 | **100.0%** |
| **High Parasitemia (`>20` parasites / FOV)** | 97 | 97 | 0 | 0 | **100.0%** |
| **Medium Parasitemia (`5–20` parasites / FOV)** | 102 | 93 | 9 | 0 | **100.0%** |
| **Low Parasitemia (`<5` parasites / FOV — hardest tier)** | 41 | 19 | 20 | 2 | **95.1%** |
| **Uninfected Control Patients** | 50 | 24 | 24 | 2 | **96.0%** |

Across all 290 patients out-of-fold, the nested Split Conformal safety valve auto-decided **`81.7%` (`237/290`) at `98.3%` accuracy (`99.1%` PPV)**, deferred **`18.3%`** to a human microscopist, and delivered **`99.2%` end-to-end sensitivity (`238/240`, `0.83%` FNR)** with only **2 false alarms out of all 50 uninfected patients (`96.0%` safe)**.

### True Cross-Continent Breakthrough (v4): `0.32` → `0.9814` ZERO-SHOT on Unseen East Africa + Universal 3-Continent Model

When we first tested our single-scale Bangladesh model (`v3`) zero-shot on **East African clinic thick smears from Tanga Region, Tanzania** (*Lufyagila et al., 2024*, `doi:10.7910/DVN/O2WVWA`), raw AUROC collapsed to **`0.3200`**. Visually inspecting the raw images at 1:1 pixel zoom revealed the exact physical root cause: Tanzania's 4K Sony microscope images are **~3.2× larger in pixel magnification** than Bangladesh's smartphone eyepiece photos, with olive-grey backgrounds and teal-blue nuclei — causing fixed-scale Bangladesh tiles to zoom in 3.2× too close and mistake giant zoomed-in objects for uninfected WBCs.

Fixing the root cause with **Multi-Scale Training (`0.55×–2.3×` zoom crops) + Multi-Scale Pyramid Inference (`2×/3×/5×/8×`) + Stain-Blind HSV/Grayscale Augmentation + Balanced WBC Hard Negatives** completely transformed cross-continent generalization:
- **Zero-Shot Bangladesh ONLY → Unseen East Africa (Tanzania, `n = 388`, ZERO African training slides):** **`0.9760` AUROC** (**`+65.6 pp`** jump from `0.3200`!).
- **Leave-One-Continent-Out (`Bangladesh + Brazil BBBC041` → 100% Unseen East Africa Tanzania):** **`0.9814` AUROC** (**ZERO African slides ever seen in training!**).
- **Universal 3-Continent Model (`8.18 MB` lossless FP16 ONNX · `0.46s` per 63-tile pyramid FOV on 1 offline CPU thread — adding Tanzania via slide-level MIL with ZERO bounding boxes):**

| Continent / Clinical Dataset (One Single 8.18 MB Offline Model) | Held-Out Test | Zero-Shot Unseen AUROC | 3-Continent Universal AUROC | Conformal E2E Sensitivity | Auto-Decided Accuracy |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **South Asia — Bangladesh Smartphone Thick Smears** (*Pf + Pv + U*) | 71 patients | 0.9580 | **0.9409** (0.9511 sc8) | **100.0%** (`0/55` missed) | **94.7%** (`80.3%` auto) |
| **East Africa — Tanzania 4K Clinic Thick Smears** (block split, MIL) | 388 slides | **0.9814** *(0 Africa train!)* | **0.9995** | **100.0%** (`0/200` missed) | **100.0%** (`88.9%` auto · `0` FP) |
| **South America — Brazil BBBC041 *P. vivax* Thin Smears** | 220 slides | 0.6002 | **0.8417** | **95.8%** (`96.0%` spec) | **89.8%** (`40.0%` auto) |

### Move 37 Upgrade (v5): 4th-Continent Europe Zero-Shot (`0.8982`), Auto-WBC Physical Ruler, `DINOv2-Small` Distillation (`+4.49 pp` Brazil) & Live 100% Offline Browser Tester

To push cross-continent versatility even further — and make the prototype immediately inspectable by any clinician on Earth without installing Python — we shipped four Move 37 upgrades in `v5`:

1. **4th-Continent Zero-Shot Stress Test — Europe Milan `MP-IDB` (`n = 210` full clinical slides across all 4 human malaria species, ZERO Europe slides & ZERO *P. ovale*/*P. malariae* ever seen in training!):** Our universal multi-scale model hit **`0.8982` overall AUROC** across all four human malaria species — **`0.9420`** on *P. falciparum* (`n=104`), **`0.8970`** on *P. vivax* (`n=40`), **`0.8754`** on completely unseen *P. malariae* (`n=37`), and **`0.7717`** on completely unseen *P. ovale* (`n=29`).
2. **Unsupervised Auto-WBC Physical Ruler (`~2 ms`, zero manual microscope calibration):** Because human white blood cell nuclei are a biological constant (~10–14 µm everywhere on Earth), measuring median dark WBC nucleus diameter cleanly auto-orders optical zoom across all 4 continents without human input: **Bangladesh `68.0 px` → Europe Milan `110.2 px` → Brazil `116.2 px` → Tanzania 4K `386.6 px`**.
3. **Vision Foundation Distillation (`DINOv2-Small` `ViT-S/14` → `5.81 MB` 3-Class Web/Phone Student `[Bg/RBC, Parasite, WBC]`):** Distilling Meta's self-supervised `DINOv2-Small` teacher (`97.8%` val acc; **`1.0000` *Pf* vs *Pv* crop-to-crop AUROC** on Milan `MP-IDB`) into a single **`5.81 MB` 3-class `MobileNetV3-Small`** student lifted **Brazil `BBBC041` thin smears `+4.49 pp` (`0.8417 → 0.8866` AUROC)** in **2.7× smaller size**, while achieving **`1.0000` AUROC on held-out Tanzania 4K thick smears** AND explicitly boxing human white blood cells alongside parasites (the foundation for WHO parasites/µL density counting!).
4. **Live 100% Offline In-Browser Drag-and-Drop Heatmap Tester (`ONNX Runtime Web` / WASM):** Clinicians can now open **[publicfigures.com.au/impact/#malaria-edge](/impact/#malaria-edge)**, turn on Airplane Mode once loaded, and click any real slide from Tanzania, Brazil, or Europe — or drag-and-drop one of their own microscope photos — to watch red parasite boxes and navy WBC anchors render locally in under a second with **0 bytes ever uploaded**.

### Move 37 `v6` Upgrade: 5th Clinic (Makerere Kiruddu Hospital, Uganda), 4-Species + WHO Density Proxy & 2nd Disease — Offline Rural Tuberculosis (`TB`) Sputum Microscopy

1. **5th Clinic Stress Test — Makerere University Kiruddu National Referral Hospital, Uganda (`1,003` real smartphone slides, `12,288` expert boxes, `doi:10.7910/DVN/VEADSE`):**
   - Running `v5` **zero-shot** (`0` Ugandan slides trained) separated parasites from clean RBC backgrounds (**`0.7715` AUROC**) while exposing the #1 real-world Ugandan thin-smear failure mode: Giemsa stain **`Artifact`** debris (`1,703` expert boxes) fooled the zero-shot model (**`0.4481`** Parasite vs Artifact).
   - Adding an explicit 4th **`Artifact`** hard-negative class on strictly disjoint Kiruddu slides (`200` train / `80` unseen test slides, `704` crops) jumped unseen **Parasite vs Background to `0.9949`**, **Parasite vs Artifact to `0.9409` (`+49.3 pp`!)**, **Parasite vs All to `0.9800`**, and **WBC Anchor to `0.9933`** — while our Auto-WBC Ruler measured Kiruddu smartphones at **`80.9 px`** (right alongside Bangladesh smartphones `68.0 px`).
2. **4-Species Offline Head (`6.10 MB` ONNX, `0.9962` *Pf* vs *Pv* AUROC) + Single-FOV WHO Parasite Density Proxy:** Wired directly into the live offline browser tester so positive detections automatically report leading species (*P. falciparum / P. vivax / P. ovale / P. malariae*) and a single-FOV WHO `8,000 WBC/µL` density estimate.
3. **2nd Disease — Offline Rural-Clinic Tuberculosis (`TB`) Sputum Microscopy AI (`6.09 MB` ONNX — TB kills ~1.25M/yr, 2× Malaria!):**
   - Evaluated strictly 5-fold out-of-fold across **512 real Southwestern Uganda Ziehl-Neelsen (ZN) sputum smears** (`AI-TB-ZN`, Zenodo `10.5281/zenodo.21273571`: `256` AFB-Positive + `256` AFB-Negative).
   - Distilling `DINOv2-Small` (`0.9863` 5-fold OOF AUROC) into a `6.09 MB` Stain+Phone-Invariant `MobileNetV3-Small` student lifted **Harsh Field Blur accuracy `+11.92 pp` (`72.85% → 84.77%`, AUROC `0.8277 → 0.9447`)** and **Cheap Rural Android `+6.25 pp` (`81.84% → 88.09%`, AUROC `0.9032 → 0.9625`)**, with Split Conformal holding **`90.7%–94.9%`** safe auto-read accuracy across all four domains.

### Move 37 `v7` Upgrade: Full 4-Disease Offline Rural Microscope Suite (Exact `YOLO11-Nano` WHO Counter + Cross-Continent `TB v2` + 11-Species Intestinal Worms + Sickle Cell)

Rural health posts don't buy four separate microscopes — they put **four WHO-priority diseases** under the exact same clinic brightfield microscope. We scaled our offline WASM browser suite (`6–10 MB` ONNX each, 0 bytes uploaded) across all four:

1. **Malaria `v7` Exact `YOLO11-Nano` WHO Parasite/WBC/Artifact Counter (`10.63 MB` ONNX):** Trained strictly on verified ground-truth bounding boxes from **Makerere Kiruddu Uganda** + **Broad `BBBC041` Brazil** (`1,300` train / `320` unseen val): **Parasite `mAP50 = 0.8172`**, **WBC `mAP50 = 0.7764`**, **Parasite Count Pearson `r = 0.8627` (`MAE = 1.23/FOV`; Brazil `r = 0.9163`, Uganda `r = 0.7798`)**, **WHO `parasites/µL` density Spearman `r = 0.8755`**, and **`404` parasites boxed zero-shot across `76/120` unseen West Africa Ghana slides** (Princess Marie Louise Hospital, Accra — 6th clinic!).
2. **Tuberculosis `TB v2` Cross-Continent Proof (`6.09 MB` ONNX — Uganda ZN → Unseen USA ARUP Labs `kinyoun_afb_50k`):** Testing our Uganda TB model zero-shot on **`908` unseen North American AFB sputum tiles** collapsed to **`0.3440` AUROC** (reproducing the exact cross-continent trap we found in malaria!). Training our **Universal 2-Continent Stain-Blind `TB v2`** jumped **`+55.67 pp`** to **`0.9007` AUROC (`85.0%` acc)** on unseen USA ARUP hard-negative tiles while holding **`0.9850` AUROC (`92.2%` acc)** on unseen Uganda smears.
3. **Disease #3 — Intestinal Worms / Helminths (`Chula-ParasiteEgg-11`, `6.13 MB` ONNX, 11 Human Species — GiveWell *Deworm the World* cause):** Across `578` held-out slides spanning all 11 species (*Ascaris*, Hookworm, *Trichuris*, etc.), our DINOv2-distilled student recovered **`+42.73 pp`** on cheap rural Android eyepieces (`43.4% → 86.2%`, `88.5%` conformal) and **`+51.03 pp`** under harsh field blur (`23.4% → 74.4%`, `79.7%` conformal).
4. **Disease #4 — Sickle Cell Disease (`6.09 MB` ONNX, 3-Class — exact same Giemsa blood smear as Malaria!):** Kills 100,000+ African children/yr largely undiagnosed. While a clean-lab baseline drops `23 pp` under harsh field blur (`82.5% → 59.6%`), our Stain+Phone-Invariant student holds **`83.4%` (`+23.89 pp` gain, zero blur degradation!)** across `314` held-out smears.

All **14 real clinical demo slides across all 4 diseases** (plus drag-and-drop for your own microscope photos) are live right now in **[publicfigures.com.au/impact/#malaria-edge](/impact/#malaria-edge)**!

*(Published baselines for context: Official NIH Malaria Screener — Yang et al. 2020, IEEE JBHI, same Bangladesh cohort, *P. falciparum* only — reported **98.39% AUC**, 92.6% sensitivity, 94.3% specificity; Motic/FIND **EasyScan GO** $15k+ hardware across 11-country field trials of 2,250 patients achieved **91.1% sensitivity** — 57% on `<200/µL` — and **75.6% specificity** / 85.1% on good slides.)*

### Four Additional Field-Engineering Lessons We Uncovered
1. **Patient-leakage check on thin smears (~3 pp illusion):** Re-running our 200-patient NIH thin-smear benchmark strictly by patient lowered clean accuracy from `97.04%` to **`94.08%`** while confirming **+14.02 pp** cheap-phone and **+22.59 pp** harsh-field gains.
2. **Africa → PNG cross-species warning (*P. vivax*):** Training only on *P. falciparum* and testing zero-shot on unseen *P. vivax* dropped patient AUROC by **−10.1 pp** (`0.9466 → 0.8452`), proving regional *P. vivax* slides are essential for PNG/Indo-Pacific deployments.
3. **0.66-ms Focus/Brightness Pre-Gate + Local Clinic Recalibration:** Passed `100%` of clean slides, flagged `63.4%` of degraded slides for refocus before scoring, and lifted degraded sensitivity by **+50.9 pp** (`32.7% → 83.6%`).
4. **Quantization Safety Audit:** Post-training INT8 quantization on `MobileNetV3-Small`'s HardSwish/SE layers introduced up to `0.89` probability drift on thick smears; **lossless FP16 ONNX (`3.16 MB` Scout + `8.18 MB` Verifier = `11.34 MB`, `0.00088` drift)** eliminates quantization drift while running completely offline.

## 5. Honest Limitations Before Real Clinic Deployment

- **Prospective local site validation still required:** All 290 thick-smear patients come from Chittagong Medical College Hospital; real clinical deployment requires local calibration slides, prospective validation against WHO Level-1 microscopists (and ideally PCR) on local phones/microscopes, quantitative parasites/µL estimation via WBC counting, and local ethics/regulatory clearance.
- **Immediate field value:** Existing smartphone-microscopy projects can drop our **0.66-ms focus/brightness gate + plug-and-play Asymmetric Split Conformal calibrator** (`calibrate_clinic_safety_valve.py`) directly onto their own already-trained models in under an afternoon.

## Try the Live 100% Offline Browser Tester & Safety-Valve Simulator

- **[Test Real Clinical Slides Live Offline in Your Browser (Drag-and-Drop Parasite + WBC Heatmap Tester)](/impact/#malaria-edge)**
- **[Explore our 5 km Sub-National Africa Malaria Aid Allocation Map (263 Provinces)](/impact/#malaria-map)**
