---
title: "3.48 Million Australians in the Climate Uninsurability Cliff: Combining 37 Years of Satellite Floodplains, Bushfires & Urban Heat"
subtitle: "Streaming 25 continental JRC Global Surface Water tiles (1984–2020) across 2,349 ABS suburbs and joining them to our 11-year MODIS bushfire and Landsat urban-heat audits reveals a sharp contrast: flood risk is bimodal (coastal wealth + regional river plains), while combined Flood + Fire + Heat risk hits SEIFA Decile 1 hardest (31.7 vs 22.0)."
date: "2026-12-15"
desk: "Environment"
desk_href: "/environment/#flood"
read_time: "6 min read"
kicker: "Combined Climate Uninsurability Atlas · 37-Yr JRC Water × MODIS Fire × Landsat Heat"
sources: "European Commission JRC Global Surface Water (1984–2020, 25 continental tiles) · NASA MODIS MCD64A1 (2015–2025) · NASA Landsat 8/9 30m Thermal · ABS SEIFA 2021 & 2024 SA2 ERP"
hero_image: "/assets/desk-environment-banner.jpg"
hero_alt: "Woodcut editorial illustration of Australian river floodplains, coastal terraces, and insurance ledgers"
lead_stat_label: "Combined Climate Uninsurability Cliff"
lead_stat_value: "3.48M People · 255 Suburbs"
lead_stat_sub: "1.52M residents (43.6% of the combined cliff) sit in SEIFA Deciles 1–3, where Decile 1’s mean combined score (31.7) runs 44% above Decile 10 (22.0)."
---

Home insurance affordability has become one of Australia’s sharpest cost-of-living pressures — yet public debate usually treats floods, bushfires, and extreme urban heat as separate maps. To build one unified satellite-grounded picture across all **2,349 populated ABS SA2 suburbs (`27.19 million` Australians)**, we processed all **25 continental JRC Global Surface Water tiles (`1984–2020`)** — isolating **115,300 episodic floodplain cells** (pixels inundated over 37 years minus permanent water bodies) — and joined them directly to our **11-year NASA MODIS Bushfire WUI Cliff** ([Dispatch 30](/dispatches/australia-bushfire-smoke-vs-industrial-pollution-2026/)) and **30m Landsat Urban Heat Divide** ([Dispatch 29](/dispatches/australia-urban-heat-tree-canopy-divide-2026/)).

{{chart:flood-seifa-bimodal}}

---

### 1. Why Flood Exposure Looks Completely Different to Heat & Bushfire

One genuine surprise in the satellite data: **floodplain/water exposure does NOT follow the simple “poorer suburbs = higher hazard” slope we saw in Urban Heat (`ρ = −0.378`) and Bushfire WUI (`ρ = −0.128`).**

Instead, satellite flood exposure (`ρ = +0.099`) is **sharply bimodal**:

- **Affluent Coastal & Tidal Suburbs (`SEIFA D8–D10`, mean flood score `9.6–10.7`):** Wealthy beachfront and estuarine communities — **Brighton (`D10`, `49.4`)**, **Avalon – Palm Beach (`D10`, `48.0`)**, **Newport – Bilgola (`D10`, `48.0`)**, **St Kilda – West (`D8`, `49.6`)**, and **Mermaid Beach – Broadbeach (`D7`, `50.2`)** — sit directly on low-lying coastal water margins.
- **Working-Class Regional River Towns (`339,795` residents in `SEIFA D1–D3`):** Chronic riverine floodplains hit lower-income regional communities with far less capacity to absorb `A$5,000–A$12,000/yr` flood premiums or uninsured rebuilds — led by **Rockhampton City (`QLD, D1, score 58.3`)**, **Yarrabah (`QLD, D1, 52.8`)**, and **Port Macquarie – West (`NSW, D3, 49.3`)**, alongside **Townsville – South (`57.2`)** and **Port Macquarie – South (`58.8`)**.

---

### 2. When You Stack All Three Hazards, SEIFA Decile 1 Gets Hit Hardest

{{chart:flood-combined-cliff}}

Once you combine **Satellite Floodplain Risk**, **11-Year Bushfire WUI Risk**, and **Metropolitan Urban Heat Excess** into a single **Combined Climate Uninsurability Index (`0–100`)**, **255 Australian suburbs housing 3.48 million people** cross the high-risk cliff (`score ≥ 45`):

- **Decile 1 Stands Alone at the Top:** The most disadvantaged tenth of Australians (**SEIFA Decile 1**) averages a **31.7 combined climate hazard score** — **`+44%` higher than Decile 10 (`22.0`)** and well above every other decile (`19.4–24.0`).
- **43.6% of the Combined Cliff Is Disadvantaged:** **1.52 million residents (`1,517,828`)** in the high-risk combined climate cliff live in **SEIFA Deciles 1–3**.
- **State Exposure:** **NSW** leads the combined climate cliff with **2.06 million residents** (`336k` in high-flood suburbs), followed by **VIC (`451k` combined / `301k` flood)**, **WA (`430k` / `177k`)**, **QLD (`264k` / `270k` flood across `30` high-flood SA2s)**, **SA (`155k` / `49k`)**, and **TAS (`48k` / `77k` flood)**.

| State / Territory | Suburbs Audited | High-Flood Suburbs (`≥35`) | High-Flood Pop | Combined Climate Cliff Pop (`≥45`) | Mean Flood Score |
|---|---:|---:|---:|---:|---:|
| **NSW** | 623 | 24 | **335,982** | **2,059,231** | 7.7 |
| **VIC** | 513 | 21 | **301,388** | **451,262** | 9.0 |
| **QLD** | 531 | **30** | **270,315** | 264,492 | 12.0 |
| **WA** | 243 | 14 | 176,596 | **430,455** | 9.3 |
| **SA** | 166 | 4 | 48,569 | 154,896 | 8.0 |
| **TAS** | 96 | 12 | 77,421 | 47,540 | **13.7** |
| **Australia Total** | **2,349** | **107** | **1,217,810** | **3,479,146** | **9.3** |

Explore the **Top 60 Satellite Floodplain Suburbs**, **Top 60 Combined Climate Uninsurability Suburbs**, and **SEIFA Decile breakdown** live in the [Floodplain & Climate Uninsurability Explorer](/environment/#flood).

---

### Honest Methodological Caveats
- **JRC 37-Year Surface Water Only (Deltares NetCDF Excluded):** We tested adding Deltares 2050 1-in-100yr storm-surge tiles via STAC, but those assets lacked georeferenced COG overviews and were skipped cleanly; flood scores therefore reflect **37-year observed JRC Landsat episodic inundation (`1984–2020`)** plus **17 Insurance Council of Australia major declared flood-catastrophe river basins**.
- **Urban Flash Floods Under Canopy/Roofs:** 30m optical satellites capture broad riverine floodplains and coastal inundation cleanly, but can under-detect brief urban flash-flood peaks hidden under dense rooftops or storm cloud cover (meaning inner-suburban flash-flood corridors like Maribyrnong or parts of Brisbane can carry higher property-level risk than 30m JRC pixels alone show).
- **SA2 Averages vs Street Elevation:** Flood uninsurability is intensely hyper-local — a house 3 metres higher on a river terrace inside a high-risk SA2 faces radically different risk from a low-set home on the river flat two streets away.
