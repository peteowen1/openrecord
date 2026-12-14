---
title: "58 Super-Emitters From Space: Australian Coal Mines & LNG Emit 36.9 Mt CO₂e/yr of Satellite-Tracked Methane"
subtitle: "GPU spatial clustering of 4,798 real Carbon Mapper satellite CH₄ plumes (including all 295 Australian detections) maps 58 persistent Australian super-emitter sites — and shows methane leak-plugging delivers 11.5×–29× more QLARs per dollar than uncapped home battery rebates."
date: "2026-12-15"
desk: "Environment"
desk_href: "/environment/#methane"
read_time: "7 min read"
kicker: "Satellite Methane Audit · 4,798 Carbon Mapper CH₄ Plumes (295 Australia)"
sources: "Carbon Mapper Open Data Portal (EMIT / Tanager / Airborne CH₄ Plumes, 2026) · IEA Global Methane Tracker 2024 · Bressler (Nature Comms 2021) · UNEP/CCAC Global Methane Assessment"
hero_image: "/assets/desk-environment-banner.jpg"
hero_alt: "Woodcut editorial illustration of orbital satellites detecting methane plumes above coal basins"
lead_stat_label: "Australia’s 58 Satellite CH₄ Sites"
lead_stat_value: "36.9 Mt CO₂e/yr (GWP20)"
lead_stat_sub: "12.76 Mt CO₂e/yr on 100-year GWP — 75% from underground & open-cut coal mines in NSW & QLD, where methane drainage delivers 11.5× more QLARs/$1k than home batteries."
---

Methane (`CH₄`) is invisible to the human eye, leaks heavily from coal mine ventilation shafts, LNG plants, and landfills, and traps **81× more heat than CO₂ over a 20-year horizon** (`28×` over 100 years) — while also forming ground-level ozone that kills hundreds of thousands of people worldwide each year. Because self-reported facility inventories frequently undercount fugitive leaks, we pulled **4,798 satellite-detected pure `CH₄` plumes** from the **Carbon Mapper Open Data Portal** (including **all 295 Australian detections**) and ran GPU pairwise haversine clustering (`23 million` plume pairs at a `3.5 km` facility radius) to isolate **1,731 persistent global super-emitter facilities** and **58 Australian super-emitter clusters**.

{{chart:methane-top-au}}

---

### 1. Australia’s Top 10 Satellite-Confirmed Methane Super-Emitters

Across Australia’s **58 satellite-clustered super-emitters** (`295` repeat plumes), conservatively annualised emissions total **12.76 Mt CO₂e/yr (`GWP100`)** — equivalent to **36.92 Mt CO₂e/yr on 20-year near-term warming (`GWP20`)**. **Coal mining accounts for 74.8% (`9.54 Mt CO₂e/yr` GWP100)**, ahead of **Oil & Gas (`1.49 Mt`, 11.7%)** and **Solid Waste Landfills (`1.15 Mt`, 9.0%)**:

| Rank | Australian Basin / Cluster | IPCC Sector | Repeat Plumes | Max Plume (kg/hr) | Est. Annual (kt CO₂e, GWP100) | Est. Annual (kt CO₂e, GWP20) |
|---:|---|---|---:|---:|---:|---:|
| 1 | **Appin / Illawarra Coal (NSW)** | Coal Mining (VAM / Drainage) | 12 | 9,136 | **978.7 kt** | **2,831.3 kt** |
| 2 | **Pilbara / Gorgon / Carnarvon LNG (WA)** | Oil & Gas (LDAR / Flaring) | 6 | 7,804 | **735.2 kt** | **2,126.7 kt** |
| 3 | **Mandalong / Lake Macquarie Coal (NSW) #1** | Coal Mining (VAM / Drainage) | 5 | 6,082 | **684.1 kt** | **1,978.9 kt** |
| 4 | **Mandalong / Lake Macquarie Coal (NSW) #2** | Coal Mining (VAM / Drainage) | 7 | 8,371 | **594.3 kt** | **1,719.3 kt** |
| 5 | **Hunter Valley Coal (NSW)** | Coal Mining (VAM / Drainage) | 6 | **11,336** | **543.5 kt** | **1,572.4 kt** |
| 6 | **Appin / Illawarra Coal (NSW) #2** | Coal Mining (VAM / Drainage) | 7 | 5,005 | **530.4 kt** | **1,534.4 kt** |
| 7 | **Bowen Basin Central — Grasstree / German Ck (QLD)** | Coal Mining (VAM / Drainage) | 12 | 4,741 | **447.6 kt** | **1,294.9 kt** |
| 8 | **Bowen Basin North — Moranbah / Goonyella (QLD)** | Coal Mining (VAM / Drainage) | **30** | 4,657 | **430.8 kt** | **1,246.1 kt** |
| 9 | **Bowen Basin North — Moranbah / Goonyella (QLD) #2** | Coal Mining (VAM / Drainage) | 1 | 4,335 | **425.3 kt** | **1,230.4 kt** |
| 10 | **Bowen Basin Central — Grasstree / German Ck (QLD) #2** | Coal Mining (VAM / Drainage) | 11 | 9,332 | **385.3 kt** | **1,114.6 kt** |

Globally, the **Top 200 satellite-clustered super-emitter facilities alone** account for **110.0 Mt CO₂e/yr (`GWP100`)** — or **318.2 Mt CO₂e/yr (`GWP20`)** — heavily concentrated in Turkmenistan, Permian Basin O&G, Russia, Middle East gas fields, and Australian/Chinese coal basins.

---

### 2. Methane Leak-Plugging vs Home Batteries vs GiveWell (Same QLAR Yardstick)

{{chart:methane-qlar-cea}}

Using **IEA 2024 Global Methane Tracker** marginal abatement costs (`US$4.5/t CO₂e` for O&G leak repair, `US$11.5/t` for coal-mine methane drainage/VAM oxidation, `US$14/t` for landfill capture) combined with **Bressler (2021)** carbon mortality plus **UNEP/CCAC** ozone air-quality mortality co-benefits (`~0.00525 QLARs / t CO₂e` abated):

- **Oil & Gas Methane Leak Plugging (`US$4.5/t`):** **`1.17 QLARs per US$1,000`** — **`29×` more cost-effective** than Australia’s uncapped Cheaper Home Batteries subsidy (`0.04 QLARs/$1k` at `~US$135/t CO₂e`).
- **Australian Coal Mine Methane Drainage (`US$11.5/t`):** **`0.46 QLARs per US$1,000`** — **`11.5×` more cost-effective** than uncapped home batteries and beating coal power retirement on pure dollars-per-tonne.
- **Honest Global Context:** Even the cheapest methane leak-plugging (`1.17 QLARs/$1k`) still trails top GiveWell global health interventions (**AMF malaria nets `11.1`**, **SMC `10.5`**, **GiveDirectly cash `3.1`**) by `3×–9.5×` — meaning within an **Australian climate & Safeguard Mechanism budget**, mandating satellite-verified coal-mine & LNG methane abatement is one of the highest-return domestic levers available, while philanthropic dollars aiming strictly at maximum lives saved still go furthest in global health.

Explore all **58 Australian** and **Top 50 Global** satellite methane super-emitter clusters live in the [Satellite Methane Explorer](/environment/#methane).

---

### Honest Methodological Caveats
- **Snapshot Persistence Assumptions:** Orbital instruments (NASA EMIT, Tanager) capture instantaneous overpass plumes rather than 24/7 continuous sensors. We apply conservative persistence multipliers (`0.40` for single-overpass detections, `0.55` for 2 passes, `0.65–0.80` for `≥3` repeat passes) rather than assuming 100% continuous emission, yet true annual flux at individual sites can vary `±40–60%`.
- **Detection Threshold Floor:** Current spaceborne spectrometers reliably detect super-emitters above `~100–300 kg CH₄/hr`; thousands of smaller diffuse leaks (e.g., CSG wellheads and smaller open-cut mines) sit below satellite detection limits, making our `12.76 Mt/yr` total a **floor on point-source super-emitters**, not a complete national inventory.
- **Climate Mortality Sensitivity:** Carbon mortality estimates (`Bressler 2021`) carry wide long-run climate-sensitivity and discount-rate uncertainty; however, methane’s near-term tropospheric ozone health co-benefit occurs within years regardless of long-run discounting.
