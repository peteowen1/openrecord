---
title: "Australia's Hidden Industrial Death Toll (~920/yr — And Why 72% Comes From 23 Coal Stations)"
subtitle: "Spatial-joining 2,098 NPI air emitters with 27.19 million Australians across 2,414 SA2 communities"
date: "2026-12-11"
desk: "Environment & Health"
status: "working-notes"
---

# Australia's Hidden Industrial Death Toll (~920/yr)

> **Status:** Working notes for Public Figures / In The Game flagship dispatch. Live interactive map and coal-closure trajectory are already live on `/environment/`.

## Headline Numbers (2024/25 NPI × ABS 2024 SA2 ERP)
- **Total attributable industrial air-pollution deaths:** **~920 premature deaths/year** (uncertainty band: **598 – 1,333 / yr**), equivalent to **~10,575 QLARs / life-years lost every year**.
- **Extreme concentration:** Just **23 active coal-fired power stations** account for **~664 deaths/yr (72.2%)** of Australia's entire industrial air-pollution mortality burden. The remaining **2,075** reporting NPI air-emitting facilities account for **~255/yr (27.8%)** — led by Iron & Steel (`35.3/yr`), Petroleum Refining (`34.3/yr`), Aluminium Smelting (`30.9/yr`), Coal Mining (`22.1/yr`), Metal Smelting (`15.8/yr`), and Alumina (`12.2/yr`).
- **NSW bears 57% of the national toll:** **524.4 deaths/yr** (`6.2 / 100k`), followed by **VIC** (`185.4/yr`, `2.7 / 100k`), **QLD** (`137.8/yr`, `2.5 / 100k`), **WA** (`50.4/yr`), and **SA** (`14.9/yr`).

## The Single Biggest Lever: Coal Retirement Dates
Every year an aging coal station receives a reliability extension carries a quantifiable health cost:
- **Eraring Power Station (NSW, announced retirement Aug 2027):** **~143.6 deaths/yr** (`93–208`) and **1,651 QLARs/yr**. Its modeled plume puts **50% of its mortality footprint within 89 km** and **80% within 104 km** — sweeping across Lake Macquarie, Newcastle, the Central Coast, and into Greater Sydney (making Eraring the #1 industrial PM2.5 source even in coastal suburbs like Bondi).
- **Scheduled Closure Trajectory (if AEMO 2024 ISP dates hold, holding other industry constant):**
  - **2025 (Baseline):** `920/yr`
  - **2028 (After Eraring, Collie & Yallourn):** `740/yr` (**−180 lives/yr**, `+2,065 QLARs/yr` saved)
  - **2033 (After Vales Point, Bayswater & Muja D):** `536/yr` (**−383 lives/yr**, `+4,409 QLARs/yr` saved)
  - **2035 (After Loy Yang A & Gladstone):** `464/yr` (**−455 lives/yr** — cuts Australia's industrial death toll in **half**)
  - **2040 (After Tarong & Mount Piper):** `342/yr` (**−578 lives/yr**, **−63%**)

## The Regional Outlier: Mount Isa
While big coal plumes kill the most people in aggregate because they sit upwind of millions in Sydney and Melbourne, **Mount Isa (QLD)** is Australia's #1 most affected individual community by both total deaths (`10.14/yr`) and per-capita risk (`55.4 / 100k`, `+11.16 µg/m³`) — alongside `92.7 tonnes` of lead and `44 tonnes` of arsenic emitted 1.1 km from Mount Isa Base Hospital.

## Methodology & Honest Caveats (Keep Front & Centre)
1. **Inputs:** All `2,098` active `2024/2025` NPI facilities with positive air emissions of `PM2.5`, `SO₂`, or `NOx`, joined against official `2024` ABS Estimated Resident Population across all `2,414` populated ASGS2021 SA2s (`27,189,291` residents).
2. **Dose-Response & Calibration:** WHO 2021 Air Quality Guidelines / Chen & Hoek (2020) log-linear `RR = 1.08` per `10 µg/m³` PM2.5 (`11.5` YLL/death AIHW benchmark). Global dispersion scalar calibrated so active post-Liddell coal power stations match `~665 deaths/yr` (Ewald 2018 EJA / Greenpeace *Lethal Power* 2020 epidemiological benchmark), then extended identically across all other NPI sectors.
3. **Key Limitations:** Uses isotropic radial dispersion (primary PM2.5 + secondary sulfate/nitrate) rather than hourly wind-rose/stack-height chemical transport modelling (most sensitive for extreme close-range SO₂ emitters like Mount Isa), and covers **industrial NPI point sources only** — excluding traffic, woodsmoke, and bushfires (which drive the remainder of Australia's ~3,200+ total annual air-pollution deaths).
