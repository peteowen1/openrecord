# EA Forum / GiveWell Draft: Why Lab-Trained Malaria AI Collapses in Rural Clinics - and How a 1.61 MB Domain-Adapted Model + Conformal Abstention Restores 97.3%–99.2% Safe Accuracy

*Status: Draft ready for Pete's review / voice polish before posting on the EA Forum or sharing with GiveWell / Malaria Consortium / WHO microscopy groups.*
*Interactive simulator & full dispatch:* [publicfigures.com.au/impact/#malaria-edge](https://publicfigures.com.au/impact/#malaria-edge) · [Dispatch 54](https://publicfigures.com.au/dispatches/rural-clinic-edge-malaria-phone-ai-conformal-2026/)

## TL;DR

- Standard deep-learning blood-smear classifiers trained on clean NIH hospital micrographs (`97.04%` clean accuracy) collapse to **`69.85%`** under cheap rural Android eyepiece conditions (dim LED + sensor noise + JPEG Q28 + mild defocus) and **`51.89%`** (coin-flip failure) under combined stain shift + harsh field blur.
- Training a compact **`MobileNetV3-Small`** with physics-grounded Giemsa stain + cheap-phone domain randomization recovers **`+23.80 pp`** on cheap phones (`93.65%`) and **`+34.54 pp`** on harsh field smears (`86.43%`), while keeping clean-lab accuracy virtually unchanged (`96.90%`).
- Adding **Split Conformal Abstention** (calibrating a confidence threshold so unreadable/blurry cells are deferred to a human microscopist rather than guessed) lifts accuracy on auto-read cells to **`98.96%` at `73.0%` auto-read** on cheap phones and **`97.27%` at `61.9%` auto-read** on harsh field smears.
- Quantized to **ONNX INT8**, the entire model is **`1.61 MB`** and runs a **100-cell blood smear in `1.15 seconds` on a single CPU thread** (zero GPU, zero internet, zero API fees).

## Why This Matters for Global Health Funders

1. **`pfhrp2/3` deletions are eroding RDT reliability:** Standard HRP2 Rapid Diagnostic Tests are missing a rising share of *P. falciparum* infections in the Horn of Africa and parts of East/West Africa. Microscopy remains the fallback gold standard, yet rural clinics lack trained microscopists.
2. **Domain shift is the real bottleneck, not ImageNet accuracy:** Publishing `98%+` clean-NIH accuracy is easy and misleading. What breaks field deployments is pH-shifted Giemsa staining, solar-LED dimness, cheap Android sensors, and defocus.
3. **Abstention beats forced classification in clinical triage:** A phone model that knows when a slide is too blurry and prompts *"re-focus or pass to technician"* cuts skilled staff workload by 60–75% while keeping diagnostic error near 1–2%.

## Verified Held-Out Results (`n = 5,512` NIH Blood Smears)

| Clinic Domain | Clean Baseline | 1.61 MB Adapted | Gain | Conformal Auto-Read Acc. | Auto-Read / Human Deferral |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Clean Reference Lab | 97.04% | 96.90% | -0.15 pp | 99.22% | 88.8% / 11.2% |
| Unseen Giemsa Stain Shift | 95.68% | 96.73% | +1.05 pp | 99.23% | 87.6% / 12.4% |
| Cheap Rural Android Phone | 69.85% | 93.65% | +23.80 pp | 98.96% | 73.0% / 27.0% |
| Harsh Field Blur + Stain | 51.89% | 86.43% | +34.54 pp | 97.27% | 61.9% / 38.1% |

## Clinical Upgrade v2: Real Unsegmented Smartphone Thick Blood Smears (290 Clinical Patients, Zero Oracle Crops)

To address the hardest real-world critiques before sharing with field teams, we also validated end-to-end across all three official NIH/NLM Chittagong Medical College Hospital smartphone thick-smear archives (**150 *P. falciparum* + 90 *P. vivax* + 50 Uninfected = 290 real patients**, `4032×3024` smartphone-through-microscope photos):

- **Strict Patient-Level Split (`ZERO` patient overlap):** 168 Train / 51 Calibration / **71 Frozen Test patients** (`34 Pf`, `21 Pv`, `16 Uninfected`). We also re-ran the 200-patient NIH thin-smear benchmark strictly by patient — showing random cell splits inflate clean accuracy by ~3 pp (`97.04%` -> **`94.08%`** true unseen-patient accuracy).
- **Anti-Codec-Shortcut Guard:** Uninfected NIH thick smears are `.tiff` while infected smears are `.jpg`. We normalized every image identically through `JPEG Q=90` before tiling and mined hard-negative WBC/debris patches from *inside* infected slides.
- **Zero Oracle Crops at Test Time:** Dense `9×9 = 81` tiles per FOV across 5 FOVs/patient (**405 tiles/patient**).
- **Held-Out Patient Results (`n = 71` Frozen Patients):**
  - **Patient AUROC:** **`0.9466`** (Round 1) / **`0.9386`** (Round 2 hard-negative refined).
  - **Asymmetric Patient-Level Split Conformal Triage (`top_k = 5`):** **`90.1%`** auto-decided at **`92.2%`** accuracy, **`9.9%`** deferred to microscopist, **`96.4%`** end-to-end sensitivity (`53/55` caught or safely deferred): **`97.1%`** *P. falciparum*, **`95.2%`** *P. vivax*, **`100.0%`** High parasitemia, **`95.7%`** Medium, and **`90.9%`** Low parasitemia (`<5` parasites/FOV).
- **Cross-Species PNG Lesson:** Training only on *P. falciparum* dropped AUROC by **`-10.1 pp`** on unseen *P. vivax* (`0.9466` -> `0.8452`), proving regional *P. vivax* slides are essential for PNG/Indo-Pacific programs.
- **0.66-ms Focus/Brightness Gate + Local Clinic Recalibration:** Every uninfected false alarm traced to a single hospital ward's staining batch (`W9B/W14B`). Under added dimness/blur, fixed global thresholds collapsed to `32.7%` sensitivity; adding a **0.66-ms Laplacian focus+brightness gate** (`100%` clean pass, `63.4%` degraded flagged) + ~50 local calibration slides lifted sensitivity by **`+50.9 pp`** (`32.7%` -> **`83.6%`**) and cut missed malaria by **`84.6%`** (`39/55` -> `6/55`).
- **Quantization Safety Catch:** Post-training INT8 on MobileNetV3 HardSwish/SE drifted up to `0.89` probability; **lossless `FP16` ONNX (`3.16 MB`)** holds **`0.00088`** mean drift, and **`FP32` ONNX (`6.05 MB`)** runs a full **405-tile 5-FOV slide in `0.27 seconds` on 1 CPU thread** (zero internet, zero GPU).

## Key Limitations & Next Validation Step

- Retrospective Chittagong Medical College Hospital dataset; real clinical translation requires local calibration slides, prospective validation against WHO Level-1 microscopists (and ideally PCR) on local phones/microscopes, quantitative parasites/µL estimation via WBC ratio, and local ethics/regulatory clearance.
- **Plug-and-play MIT-licensed calibrator:** `calibrate_clinic_safety_valve.py` lets any field lab (e.g., Makerere Ocular, Burnet/WEHI ADVANCE, FIND/PATH) drop the 0.66-ms focus gate + Asymmetric Split Conformal deferral layer onto their *own* existing thick-smear detector in under an afternoon.
