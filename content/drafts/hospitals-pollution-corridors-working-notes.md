---
title: "Downwind of the Smokestack: 68 Australian Public Hospitals Within 15 km of Major Industrial Polluters"
date: "2026-12-11"
desk: "Cross-Links · Hospitals × Pollution × Corporate Tax"
description: "Structured working notes, verified Haversine spatial-join stats (AIHW × NPI × ATO 2024-25), story beats, and caveats (Pete writes final prose)."
---

## Headline & framing ideas

- **Works in Progress / investigative style:** *Downwind of the smokestack: 68 Australian public hospitals sit within 15 km of the country's heaviest industrial polluters*
- **Triple cross-link punchline (with ATO 2024–25 tax data!):** *92 tonnes of lead, 546 tonnes of benzene, and A$0 in corporate tax: Mapping Australia's industrial sacrifice zones*
- **Public health / local focus:** *What's in the air outside your local public hospital? Inside Australia's industrial pollution corridors*

## Key verified findings (live spatial join: 663 AIHW hospitals × Top 300 NPI emitters × ATO 2024–25)

- **National footprint:** Using exact latitude/longitude for all `663` active Australian public hospitals and the Top `300` NPI industrial sites, **`68` public hospitals sit within 15 km** of at least one major emitter (and **`17` sit within 5 km**).
- **The PM2.5 & coal-power corridor (Victoria & Queensland):**
  - **Latrobe Regional Hospital (VIC, `41,592` ED visits/yr):** **`1,964.6 t` PM2.5 + `76,401 t` SO₂** within 15 km across `5` nearby sites (led by EnergyAustralia Yallourn `12.4 km` away — and EnergyAustralia Holdings reported `A$7.49B` total income and **`A$0` corporate income tax** in ATO 2024–25).
  - **Gladstone Hospital (QLD, `34,245` ED visits/yr):** **`813.6 t` PM2.5 + `39,038 t` SO₂ + `1,143 kg` Lead** across `8` sites (`Gladstone Power Station` `3.1 km` away; nearby **Boyne Smelters** emitted `227.3 t` PM2.5 + `12,159 t` SO₂ + `32.5 t` Benzene while reporting `A$1.48B` income and **`A$0` tax**, and **Queensland Alumina** reported `A$930M` income and **`A$0` tax**).
  - **Muswellbrook (`519.6 t` PM2.5, `5` coal mines, Mt Arthur `8.8 km`)** and **Singleton (`267.9 t` PM2.5)** in the Hunter Valley; **Collie WA (`264.4 t` PM2.5 + `20,019 t` SO₂**, Bluewaters Power `6.8 km`, also **`A$0` tax** in ATO 2024–25).
- **The lead & arsenic smelter towns (under 2 km from a public hospital):**
  - **Mount Isa Base Hospital (QLD, `34,564` ED visits/yr):** **`92.7 tonnes` (`92,661 kg`) of Lead + `313,859 t` SO₂ + `43,972 kg` of carcinogenic Arsenic** just **`1.1 km`** from Mount Isa Mines.
  - **Port Pirie Regional Health Service (SA, `15,688` ED visits/yr):** **`92.2 tonnes` (`92,210 kg`) of Lead + `17,247 t` SO₂** just **`1.9 km`** from Nyrstar Port Pirie.
- **The major metro-regional surprise — Wollongong (NSW):**
  - **Wollongong Hospital (`72,765` ED visits/yr, already crowded at `41%` ED ≤4h and `19.7h` 90th-percentile stay)** sits **`4.3 km`** from BlueScope Steel Port Kembla (`189.1 t` PM2.5, `5,738 t` SO₂, `833 kg` Lead, and **`42,557 kg` carcinogenic Benzene**).
- **Bonus national carcinogen + tax kicker:** Across Australia's Top-300 NPI emitters, **`23` of `42` matched corporate polluters (`55%`) paid `A$0` corporate income tax in FY 2024–25** — led by **Ichthys LNG Pty Ltd** (`A$9.68B` income · `A$0` corporate tax · `A$0` PRRT · **`546.5 tonnes` of Benzene** in Darwin/WA).

## Suggested essay structure & chart beats

- **Lead / Hook:** Open with the contrast between how Australians talk about air quality (bushfire smoke once every few summers) versus the **permanent, year-in-year-out industrial emissions** documented quietly inside DCCEEW's National Pollutant Inventory — often literally `1–4 km` from regional public hospitals.
- **Visual 1 (Interactive link):** Link directly to [Cross-Links Tab 2](/crosslinks/#pollution) (`5 km / 15 km / 25 km` radius toggles) and the newly added **`Heavy Metals & Carcinogens`** toggle on [Environment](/environment/#facilities) showing **Benzene & Arsenic**.
- **Section 2 — Three Australian archetypes:** (a) **Smelter towns** (Mount Isa `1.1 km`, Port Pirie `1.9 km`, Whyalla `2.8 km`), (b) **Coal & alumina hubs** (Latrobe Valley, Gladstone, Collie, Hunter), and (c) **Dense coastal steelworks** (Wollongong `72,765` ED visits/yr).
- **Section 3 — Who pays for the health externality? (ATO 2024–25 link):** Introduce [Cross-Links Tab 4](/crosslinks/#tax) calmly and fairly (explaining capital depreciation / loss carry-forwards honestly!) — noting that Australia's public hospitals absorb the local respiratory/chronic-disease caseload while many of the largest adjacent industrial emitters pay `A$0` federal corporate tax in a given year.
- **Constructive policy close:** Continuous real-time fenceline air-quality monitoring (published via open API, not annual self-reported estimates), stronger particulate/lead abatement timelines, and targeted respiratory/paediatric funding for regional LHNs in heavy industrial postcodes.

## Honest caveats & counter-arguments to address

- **Emissions ≠ ambient exposure at the hospital door:** NPI measures *total annual mass emitted* (often self-estimated via emission factors), NOT ground-level concentration (`µg/m³`) at the hospital. Stack height, prevailing wind direction, and topography matter enormously — an elevated power-station stack 12 km downwind produces very different ground exposure than fugitive smelter dust 1.1 km away. Always verify local EPA air-monitoring station data before claiming ambient exceedances!
- **Top-300 filter:** The live spatial join currently covers the Top `300` NPI emitters nationwide; smaller local polluters (and traffic/woodsmoke PM2.5, which dominates major city air pollution!) are not included.
- **ATO A$0 tax context:** Corporate tax is levied on net profit (30%), not gross revenue. Huge LNG/mining capital expenditure write-offs, interest, and prior-year losses legally reduce tax payable to `A$0` in early/restructuring years — plus companies still pay state mineral royalties, payroll tax, and GST. Explaining that upfront makes the piece 10× more credible than generic outrage pieces.
- **No causal hospital-wait claim:** We do NOT have cause-specific asthma/COPD ED admission counts from AIHW yet — only total ED volume and waits. Frame this as **geographic co-location & exposure risk**, and note an obvious next FOI request to state health departments: *asthma/respiratory ED presentation rates by postcode in Latrobe, Gladstone, Wollongong, Mount Isa, and Port Pirie!*
