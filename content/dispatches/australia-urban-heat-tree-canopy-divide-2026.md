---
title: "+3.3°C Hotter, 26pp Less Shade: Satellite Audit of Australia’s Urban Heat Divide"
subtitle: "Processing 50 real 30m NASA Landsat 8/9 summer thermal scenes across 1,128 ABS suburbs (16.34M Australians) reveals 134 Double-Jeopardy suburbs where extreme urban heat, low SEIFA disadvantage, and strained hospital EDs collide."
date: "2026-12-15"
desk: "Environment"
desk_href: "/environment/#heat"
read_time: "7 min read"
kicker: "Satellite Thermal Audit · 50 NASA Landsat 8/9 Scenes × 1,128 ABS SA2s"
sources: "NASA/USGS Landsat 8/9 Collection 2 Level-2 Thermal (50 summer scenes via Planetary Computer) · ABS SEIFA 2021 · ABS 2024 SA2 ERP · AIHW MyHospitals"
hero_image: "/assets/desk-environment-banner.jpg"
hero_alt: "Woodcut editorial illustration of urban rooftops, shade trees, and summer thermal contours"
lead_stat_label: "SEIFA D1 vs D10 Heat & Shade Gap"
lead_stat_value: "+3.3°C · −26.4pp Canopy"
lead_stat_sub: "134 Double-Jeopardy suburbs (2.17M people) combine extreme summer heat, SEIFA Deciles 1–4 disadvantage, and nearest public hospital ED ≤4h ≤55%."
---

Heatwaves already kill more Australians than all other natural hazards combined — yet thermal risk inside Australia’s five largest cities is deeply unequal. Using **50 real 30-metre NASA/USGS Landsat 8/9 summer thermal scenes** across **Greater Sydney, Melbourne, Brisbane, Adelaide, and Perth** (`1,128` ABS SA2 suburbs covering **16.34 million people**), we trained a **Multi-Scale Spatial Thermal ConvNet** (`OOS R² = 0.782` vs `0.699` pixel-linear baseline, `+8.3 pp` gain) to separate coastal breeze from genuine urban heat-island excess, tree canopy shade, and hospital emergency-department vulnerability.

{{chart:heat-seifa-cities}}

---

### 1. The +3.3°C & −26.4pp Shade Divide — Even After Controlling for Coastal Distance

Across all `1,128` metropolitan SA2 suburbs, the most disadvantaged decile (**SEIFA IRSD Decile 1**) averages **41.87°C summer Land Surface Temperature (`+8.32°C` urban heat-island excess)** and **52.6% vegetation/canopy cover**, compared with **38.73°C (`+5.00°C` UHI)** and **79.0% canopy** in the most advantaged decile (**Decile 10**).

Crucially, this gap is **not** just a beach-versus-inland artefact. After statistically controlling for distance to water/coastline inside each metropolitan basin, lower-SEIFA suburbs remain significantly hotter in **four of five capitals**:

| Metropolitan Basin | Suburbs (SA2) | Pop Covered | D1–2 vs D9–10 Heat Gap | SEIFA Canopy Gap | Coastal-Controlled ρ (SEIFA vs Heat) | Est. UHI Deaths / Yr | +15pp Canopy Cooling |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Greater Adelaide** | 100 | 1.40M | **+3.96°C** | **−65.1 pp** | **−0.674** | 49.4 | **−2.36°C** |
| **Greater Sydney** | 325 | 5.17M | **+3.43°C** | −22.0 pp | **−0.515** | **169.1** | −1.11°C |
| **Greater Melbourne** | 335 | 5.04M | **+3.04°C** | −22.1 pp | **−0.545** | 86.1 | −1.89°C |
| **Greater Perth** | 147 | 2.17M | +1.33°C | −5.9 pp | **−0.322** | 83.1 | −1.53°C |
| **Greater Brisbane** | 221 | 2.55M | −0.22°C | −1.1 pp | −0.034 | 81.5 | −0.51°C |
| **5-Capital Total** | **1,128** | **16.34M** | **+3.32°C (D1 vs D10)** | **−26.4 pp** | **−0.378 (nat.)** | **469.2 / yr** | **−1.42°C avg** |

**Why Brisbane looks different:** Brisbane’s steepest urban heat island sits in its dense inner-city commercial/apartment core (Fortitude Valley `43.9°C`), whereas many lower-SEIFA outer fringes retain dense subtropical bushland (`85.3%` pop-weighted canopy across Greater Brisbane vs `36.6%` in Perth and `37.0%` in Adelaide).

---

### 2. 134 “Double-Jeopardy” Suburbs: Extreme Heat Meets Strained Public EDs

{{chart:heat-double-jeopardy}}

Cross-joining each suburb’s satellite thermal profile directly against **AIHW MyHospitals** nearest public emergency-department throughput exposes **134 Double-Jeopardy suburbs** housing **2.17 million Australians** where **high urban heat excess**, **SEIFA Deciles 1–4 disadvantage**, and **strained public EDs (`≤55%` seen within 4 hours)** stack on top of each other:

- **Gawler – South (Adelaide, D3, 23,828 people):** `46.57°C` summer LST (`+13.13°C` UHI), just `8.3%` canopy, served by Gawler Health Service (`55%` ED ≤4h). Our spatial ConvNet estimates **+15pp canopy cuts −3.28°C** and **high-albedo cool roofs cut −3.24°C** here.
- **Edensor Park (Western Sydney, D1, 10,194 people):** `45.98°C` summer LST (`+11.12°C` UHI), `47.4%` canopy, served by **Fairfield Hospital (`47%` ED ≤4h, `13.5h` P90 stay)**.
- **Fairfield – West (Western Sydney, D1, 22,044 people):** `45.95°C` summer LST (`+11.08°C` UHI), `41.6%` canopy, `2.5 km` from Fairfield Hospital (`47%` ED ≤4h).
- **Mallala (Northern Adelaide Plains, D2, 3,521 people):** `48.17°C` summer LST (`+14.73°C` UHI), `12.8%` canopy.

Our spatial ConvNet counterfactual estimates that lifting tree canopy by **+15 percentage points** cuts mean summer surface heat by **−1.42°C** (`−2.36°C` in Adelaide, `−1.89°C` in Melbourne, `−1.53°C` in Perth, `−1.11°C` in Sydney), while high-albedo **cool roofs** add another **−0.56°C** average (`−1.20°C` in Adelaide, `−0.77°C` in Sydney) — together averting roughly **89.1 heat-linked premature deaths/year** out of **469.2 estimated urban-heat-island deaths/year**.

Explore all **1,128 suburbs** live by city, SEIFA decile, tree canopy, cooling counterfactual, and nearest ED wait time in the [Urban Heat & Canopy Explorer](/environment/#heat).

---

### Honest Methodological Caveats
- **Land Surface Temperature ≠ Air Temperature:** Landsat 8/9 measures midday radiant **surface** temperature (roofs, asphalt, soil), which runs `4–10°C` hotter than shaded 2-metre Bureau of Meteorology screen air temperature, though spatial UHI differentials correlate closely with indoor/outdoor heat-stress risk.
- **Counterfactuals Are Observational Spatial Estimates:** The ConvNet cooling estimates (`−1.42°C` for `+15pp` canopy; `−0.56°C` for cool roofs) are derived from cross-sectional spatial gradients across 30m pixels, not randomised street-tree trials; arid/coastal microclimates respond differently to irrigation and albedo.
- **Mortality Estimates Are Modelled Attribution:** Estimated UHI deaths (`469.2/yr`) apply published Australian heat-mortality dose-response curves to excess urban heat above each city’s green-belt baseline; actual annual heatwave deaths swing sharply between cool La Niña and extreme El Niño summers.
