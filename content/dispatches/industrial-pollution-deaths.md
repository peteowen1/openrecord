---
slug: "industrial-pollution-deaths"
title: "Australia's Hidden Industrial Death Toll"
subtitle: "Spatial-joining 2,098 National Pollutant Inventory emitters with 27.19 million Australians points to ~920 premature deaths every year — and 72% come from just 23 coal power stations."
date: "2026-12-11"
kicker: "Dispatch 01 · Environment & Public Health"
read_time: "6 min read"
theme: "theme-environment"
banner: "/assets/desk-environment-banner.jpg"
card_img: "/assets/desk-environment.jpg?v=2"
cta_label: "Open the Interactive Mortality Map"
cta_href: "/environment/"
sources: "DCCEEW National Pollutant Inventory (2024/25) · ABS 2024 SA2 ERP · WHO 2021 AQG"
kpi1_k: "Est. Industrial Deaths / Yr"
kpi1_v: "~920"
kpi1_sub: "Range 598–1,333 (0.65×–1.45×)"
kpi2_k: "Share From Coal Power"
kpi2_v: "72.2%"
kpi2_sub: "~664/yr from 23 active coal stations"
kpi3_k: "Annual Life-Years Lost"
kpi3_v: "~10,575"
kpi3_sub: "QLARs/yr (11.5 YLL per PM2.5 death)"
kpi4_k: "2035 Closure Saving"
kpi4_v: "−455 / yr"
kpi4_sub: "Cuts industrial toll in half if ISP dates hold"
---

When Australians talk about air pollution, we usually picture a single bad bushfire summer — orange skies over Sydney or Melbourne for six weeks, followed by years of clean blue air. What rarely enters the public debate is the permanent, quiet baseline of fine particulate pollution emitted day after day by Australia's industrial facilities, reported once a year inside the Commonwealth's National Pollutant Inventory (NPI).

To estimate both **how many premature deaths** that industrial air pollution causes and **which communities carry the burden**, Public Figures built a calibrated national spatial model combining every active air-emitting facility in the `2024/2025` NPI (`2,098` sites with positive `PM2.5`, `SO₂`, or `NOx` air emissions) against official `2024` ABS Estimated Resident Population across all `2,414` populated Australian SA2 communities (`27,189,291` people).

The headline result is stark: industrial air emissions in Australia are linked to an estimated **~920 premature deaths every year** (uncertainty band: **598 to 1,333**), costing roughly **10,575 life-years (QLARs) annually**.

{{map:pollution-mortality}}

## Extreme Concentration: 23 Sites Cause Nearly Three-Quarters of the Toll

One might assume Australia's industrial pollution burden is spread evenly across thousands of mines, quarries, and factories. It is not. Almost the entire national mortality toll is driven by the intersection of two facts: **massive sulfur dioxide (`SO₂`) and `PM2.5` stacks**, and **proximity to dense coastal populations**.

Just **23 active coal-fired power stations** account for **~664 premature deaths per year (72.2%)** of Australia's entire industrial air-pollution toll. The remaining **2,075** reporting NPI air-emitting facilities nationwide combine for **~255 deaths per year (27.8%)** — led by **Iron & Steel Manufacturing (`35.3/yr`)**, **Petroleum Refining (`34.3/yr`)**, **Aluminium Smelting (`30.9/yr`)**, **Coal Mining (`22.1/yr`)**, **Base Metal Smelting (`15.8/yr`)**, and **Alumina Production (`12.2/yr`)**.

| Rank | Industrial Facility | State | Est. Deaths / Yr (Range) | QLARs / Yr | 50% / 80% Reach | Announced Closure |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Eraring Power Station | NSW | **143.6** (93–208) | 1,651 | 89 km / 104 km | 2027 (AEMO ISP) |
| 2 | Bayswater Power Station | NSW | **105.7** (69–153) | 1,216 | 140 km / 170 km | 2033 |
| 3 | Vales Point Power Station | NSW | **88.8** (58–129) | 1,021 | 82 km / 96 km | 2033 |
| 4 | Mount Piper Power Station | NSW | **81.6** (53–118) | 938 | 110 km / 125 km | 2040 |
| 5 | AGL Loy Yang (Loy Yang A) | VIC | **66.0** (43–96) | 759 | 135 km / 157 km | 2035 |
| 6 | Loy Yang B Power Station | VIC | **45.6** (30–66) | 524 | 134 km / 156 km | 2047 |
| 7 | Tarong Power Station | QLD | **33.3** (22–48) | 383 | 128 km / 151 km | 2037 |
| 8 | BlueScope Port Kembla Steelworks | NSW | **33.3** (22–48) | 383 | 66 km / 80 km | — |
| 9 | EnergyAustralia Yallourn | VIC | **31.4** (20–46) | 361 | 111 km / 134 km | 2028 |
| 10 | Tomago Aluminium Smelter | NSW | **26.8** (17–39) | 308 | 109 km / 134 km | — |
| 11 | Ampol Lytton Refinery | QLD | **23.8** (15–35) | 274 | 22 km / 44 km | — |
| 12 | Millmerran Power | QLD | **18.2** (12–26) | 209 | 140 km / 201 km | — |

## Why Eraring Reaches Bondi — And Why NSW Bears 57% of the National Burden

Because secondary sulfate aerosols formed from sulfur dioxide (`SO₂`) travel `100–200 km` downwind, a coal generator does not only affect its immediate postcode. **Eraring Power Station** on Lake Macquarie puts **50% of its modeled mortality footprint within 89 km** and **80% within 104 km** — an arc sweeping across Lake Macquarie, Newcastle, the Central Coast, and directly into Greater Sydney.

That single geographic fact explains why **New South Wales accounts for 524.4 deaths/year (`6.2 per 100,000` residents) — 57% of Australia's entire industrial total**. Victoria follows at **185.4/yr (`2.7 / 100k`)**, driven by the Latrobe Valley generators upwind of Melbourne, ahead of Queensland (**137.8/yr**, `2.5 / 100k`), Western Australia (**50.4/yr**, `1.7 / 100k`), and South Australia (**14.9/yr**, `0.8 / 100k`).

{{chart:pollution-states}}

You can inspect these exact reach rings on the [interactive Primary Sources + Plumes map](/environment/): clicking any emitter lights up its modeled 50% and 80% reach contours over the basemap, and toggling **Suburb Dots (SA2)** breaks down local exposure across 517 affected communities.

## The Regional Outlier: Mount Isa

While east-coast coal stations drive the highest aggregate death toll because millions of people live within 120 km, **Mount Isa (QLD)** stands alone as Australia's single most intensely exposed community. Home to `18,305` residents living immediately adjacent to Mount Isa Mines (`313,859 t` of `SO₂` plus `92.7 t` of lead), Mount Isa ranks **#1 nationwide in both total SA2 deaths (`10.14/yr`) and per-capita risk (`55.4 per 100,000`)** — nearly triple the per-capita rate of the next-highest towns (`Muswellbrook` at `19.4/100k`, `Bonnells Bay–Silverwater` at `18.6/100k`, `Morisset–Cooranbong` at `18.1/100k`, and `Traralgon - West` at `17.9/100k`).

## Every Coal Extension Carries a Quantifiable Health Cost

The most actionable takeaway from the model is forward-looking. In Australia's energy debate, extending the operating life of an aging coal generator for two or three years is usually priced solely in megawatts, wholesale price stability, and taxpayer underwriting dollars. The public-health side of the ledger is almost never added to the same spreadsheet.

If AEMO's 2024 Integrated System Plan announced retirement dates hold (holding all non-coal industry constant), Australia's industrial air-pollution death toll falls sharply over the next decade:

{{chart:coal-closure}}

| Milestone | Stations Retired | Remaining Industrial Deaths / Yr | Annual Lives Saved | Annual QLARs Saved |
| --- | --- | --- | --- | --- |
| **2025 Baseline** | All 23 active coal stations operating | **920** (598–1,333) | — | — |
| **2028** | Eraring (2027), Collie (2027), Yallourn (2028) | **740** (481–1,073) | **+180 / yr** | +2,065 / yr |
| **2033** | Adds Vales Point, Bayswater & Muja D | **536** (348–777) | **+383 / yr** | +4,409 / yr |
| **2035** | Adds AGL Loy Yang & Gladstone | **464** (302–673) | **+455 / yr** | +5,235 / yr |
| **2040** | Adds Tarong & Mount Piper | **342** (222–496) | **+578 / yr** | +6,642 / yr |

Closing **Eraring, Collie, and Yallourn** alone saves an estimated **~180 lives every year** — and by **2035**, scheduled coal retirements cut Australia's industrial air-pollution mortality burden almost in **half (`−455 lives/yr`)**. Conversely, every two-year extension granted to a station like Eraring carries an expected shadow cost of roughly **~287 premature deaths** and **3,300+ lost life-years**.

## Methodology & Honest Caveats

Transparency matters more than false precision. Readers should keep four clear limitations in mind when interpreting these estimates:

- **Calibrated radial dispersion, not hourly chemical-transport modelling:** Our spatial model combines a primary `PM2.5` decay kernel (`≤180 km`) with a secondary inorganic aerosol kernel for `SO₂` and `NOx` (`≤260 km`), applies the **WHO 2021 Air Quality Guidelines / Chen & Hoek (2020)** log-linear dose-response (`RR = 1.08` per `10 µg/m³` `PM2.5`), and calibrates the global dispersion scalar so Australia's 23 active post-Liddell coal stations match the peer-reviewed epidemiological benchmark of **~665 deaths/yr** (Ewald 2018 *Environmental Justice Australia* / Greenpeace *Lethal Power* 2020). It does **not** model hourly wind roses, stack exit height, or valley inversions — meaning local point estimates (especially extreme close-range `SO₂` emitters like Mount Isa) carry wide spatial uncertainty, reflected in our `0.65×–1.45×` band.
- **Industrial NPI point sources only:** This model captures industrial facilities reporting to the NPI. It **excludes** road traffic exhaust, domestic wood heaters, dust storms, and bushfires — which together account for the rest of Australia's ~3,200+ total annual air-pollution deaths.
- **Self-reported NPI estimates:** Facilities estimate annual emissions using NPI emission-factor manuals rather than continuous stack-level sensors everywhere, so individual site figures can lag operational changes or abatement retrofits.
- **Baseline mortality uniformity:** The model applies the national ABS 2024 crude all-cause mortality rate (`6.73 / 1,000`) uniformly across SA2s rather than age-standardised SA2 mortality tables — meaning retirement-heavy coastal areas (like Lake Macquarie and Central Coast) may actually face slightly *higher* absolute mortality risk than modeled, while young mining towns may face slightly *lower* risk.
