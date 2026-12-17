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

## Key Limitations & Next Validation Step

- Benchmark uses pre-segmented thin-smear cells (NIH NLM dataset) and physically simulated hardware/stain shifts.
- Real clinical translation requires prospective external validation on unsegmented **thick smears** across multiple rural East/West African clinics with paired expert WHO Level-1 microscopist reads.
