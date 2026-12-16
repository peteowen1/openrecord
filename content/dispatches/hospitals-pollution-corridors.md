---
slug: "hospitals-pollution-corridors"
title: "Downwind of the Smokestack: 68 Public Hospitals Inside Industrial Pollution Corridors"
subtitle: "Exact coordinates for 663 public hospitals and Australia's 300 heaviest industrial sites reveal where heavy industry, crowded wards, and A$0 corporate tax returns collide."
date: "2026-12-11"
kicker: "Dispatch 02 · Hospitals × Pollution × Tax"
read_time: "5 min read"
theme: "theme-crosslinks"
banner: "/assets/desk-crosslinks-banner.jpg"
card_img: "/assets/desk-crosslinks.jpg"
cta_label: "Explore the Live Hospital × Pollution Spatial Join"
cta_href: "/crosslinks/#pollution"
sources: "AIHW MyHospitals (663 Hospitals) · DCCEEW NPI (Top 300) · ATO Corporate Tax Transparency (2024–25)"
kpi1_k: "Hospitals Within 15 km"
kpi1_v: "68"
kpi1_sub: "17 public hospitals sit within 5 km"
kpi2_k: "Peak Nearby PM2.5"
kpi2_v: "1,965 t"
kpi2_sub: "Within 15 km of Latrobe Regional (VIC)"
kpi3_k: "Peak Nearby Lead"
kpi3_v: "92.7 t"
kpi3_sub: "Mount Isa Mines 1.1 km from Mount Isa Base"
kpi4_k: "Matched Polluters At A$0 Tax"
kpi4_v: "55%"
kpi4_sub: "23 of 42 Top-300 NPI operators (ATO 2024–25)"
---

Australia publishes rich open datasets on public hospital workloads (through the AIHW MyHospitals API), industrial air emissions (through DCCEEW's National Pollutant Inventory), and corporate income tax paid by large companies (through the ATO's annual Corporate Tax Transparency release). Yet those three registries live in completely separate silos — rarely joined by geography or corporate entity.

When Public Figures ran an exact Haversine spatial join across all **663 active Australian public hospitals** and the **Top 300 NPI industrial polluters**, a striking geographic map emerged: **68 public hospitals sit within 15 km** of at least one major industrial emitter — and **17 sit within 5 km**.

{{map:hospitals-corridors}}

You can toggle the radius live (`5 km / 15 km / 25 km`) on [Cross-Links Tab 2](/crosslinks/#pollution), or turn on **`+ Public Hospitals`** directly inside the [interactive Pollution Mortality Map](/environment/) to see each hospital pin sitting alongside the nearby stacks.

## Three Distinct Australian Industrial Corridors

The 68 co-located hospitals fall cleanly into three distinct archetypes across the continent:

### 1. The Coal & Alumina Powerhouses (Latrobe Valley, Gladstone, Hunter, Collie)
Regional health services in Australia's energy basins sit inside the densest particulate and sulfur-dioxide corridors in the country:

- **Latrobe Regional Hospital (VIC · `41,592` ED visits/yr):** Surrounded by **`1,964.6 tonnes` of `PM2.5`** and **`76,401 tonnes` of `SO₂`** within 15 km across five nearby industrial sites, led by EnergyAustralia Yallourn (`12.4 km`).
- **Gladstone Hospital (QLD · `34,245` ED visits/yr):** Sits within 15 km of **8 major industrial sites** emitting **`813.6 t` of `PM2.5`**, **`39,038 t` of `SO₂`**, and **`1,143 kg` of Lead** — with Gladstone Power Station just `3.1 km` away.
- **Muswellbrook (`519.6 t` `PM2.5` across 5 coal mines, Mt Arthur `8.8 km`)** and **Singleton (`267.9 t` `PM2.5`)** in the NSW Hunter Valley, alongside **Collie Hospital (WA · `264.4 t` `PM2.5` + `20,019 t` `SO₂`, Bluewaters Power `6.8 km`)**.

### 2. The Smelter Towns (1–3 km From Hospital Doors)
In Australia's historic smelting towns, heavy-metal emitters do not sit over the ridge — they sit across town:

- **Mount Isa Base Hospital (QLD · `34,564` ED visits/yr):** Just **`1.1 km`** from Mount Isa Mines, which reported **`92.7 tonnes` (`92,661 kg`) of Lead**, **`313,859 t` of `SO₂`**, and **`43,972 kg` of carcinogenic Arsenic**.
- **Port Pirie Regional Health Service (SA · `15,688` ED visits/yr):** Just **`1.9 km`** from Nyrstar Port Pirie, reporting **`92.2 tonnes` (`92,210 kg`) of Lead** and **`17,247 t` of `SO₂`**.
- **Whyalla Hospital (SA · `16,980` ED visits/yr):** **`2.8 km`** from Whyalla Steelworks (`223.6 t` `PM2.5`, `530 kg` Lead).

### 3. The Dense Metro-Regional Surprise: Wollongong
Unlike remote mining towns, **Wollongong Hospital (NSW)** is a major tertiary referral hospital handling **`72,765` emergency visits per year** — and its emergency department is already severely stretched (`41%` seen within 4 hours; **`19.7-hour`** 90th-percentile stay). Just **`4.3 km`** away sits BlueScope Steel Port Kembla, reporting **`189.1 t` of `PM2.5`**, **`5,738 t` of `SO₂`**, **`833 kg` of Lead**, and **`42,557 kg` of carcinogenic Benzene**.

{{chart:hospitals-pm25}}

| Public Hospital | State | ED Visits / Yr | Nearest Major Emitter (Dist.) | Nearby PM2.5 (15 km) | Nearby SO₂ (15 km) | Nearby Lead / Benzene |
| --- | --- | --- | --- | --- | --- | --- |
| Latrobe Regional Hospital | VIC | 41,592 | EnergyAustralia Yallourn (12.4 km) | **1,964.6 t** | 76,401 t | 642 kg Lead |
| Gladstone Hospital | QLD | 34,245 | Gladstone Power Station (3.1 km) | **813.6 t** | 39,038 t | 1,143 kg Lead · 32.5 t Benzene |
| Muswellbrook Hospital | NSW | — | Mt Arthur Coal (8.8 km) | **519.6 t** | 540 t | 757 kg Lead |
| Whyalla Hospital | SA | 16,980 | Whyalla Steelworks (2.8 km) | **223.6 t** | 946 t | 530 kg Lead |
| Wollongong Hospital | NSW | 72,765 | BlueScope Port Kembla (4.3 km) | **189.1 t** | 5,738 t | 833 kg Lead · **42.6 t Benzene** |
| Mount Isa Base Hospital | QLD | 34,564 | Mount Isa Mines (1.1 km) | 112.4 t | **313,859 t** | **92.7 t Lead** · **44.0 t Arsenic** |
| Port Pirie Regional Health | SA | 15,688 | Nyrstar Port Pirie (1.9 km) | 16.5 t | 17,247 t | **92.2 t Lead** |

## Who Pays the Health Externality? The ATO Corporate Tax Link

Adding the **2024–25 ATO Corporate Tax Transparency** ledger (available interactively on [Cross-Links Tab 4](/crosslinks/#tax)) adds an uncomfortable fiscal dimension. Matching Australia's Top-300 NPI operators by legal entity against the ATO's `4,298` disclosed corporate tax entities shows that **23 of 42 matched heavy polluters (55%) paid `A$0` in federal corporate income tax in FY 2024–25**:

{{chart:ato-polluters-tax}}

- **EnergyAustralia Holdings** (operator of Yallourn, 12.4 km from Latrobe Regional): `A$7.49B` total income · **`A$0` corporate tax**.
- **Boyne Smelters** (`A$1.48B` income) and **Queensland Alumina** (`A$930M` income) in Gladstone: both **`A$0` corporate tax**.
- **Bluewaters Power** in Collie (6.8 km from Collie Hospital): **`A$0` corporate tax**.
- Nationwide, **Ichthys LNG Pty Ltd** reported `A$9.68B` total income, **`A$0` corporate income tax**, **`A$0` PRRT**, and **`546.5 tonnes` of carcinogenic Benzene** across its northern gas facilities.

> **Important tax context:** Corporate income tax in Australia is levied at 30% on *net taxable profit*, not gross revenue. Large multi-billion-dollar LNG, smelting, and power assets frequently carry legitimate capital-expenditure depreciation, financing costs, and prior-year tax losses that reduce taxable income to zero in restructuring or post-construction years — and those businesses still pay state mineral royalties, payroll tax, and GST. Even with that caveat firmly in view, the contrast is striking: state-funded public hospitals absorb the long-run local respiratory and cardiovascular caseload on day one, regardless of whether an adjacent emitter is in a tax-paying year.

## Honest Caveats & What Should Happen Next

- **Emissions mass ≠ ambient concentration at the hospital door:** NPI records total annual *mass emitted* (largely estimated via engineering factors), not ground-level `µg/m³` concentrations at the hospital entrance. Tall power-station stacks 12 km downwind behave very differently from fugitive smelter dust 1.1 km away.
- **Geographic co-location, not causal ED proof:** AIHW's public API publishes total ED presentations and wait times, not diagnosis-specific asthma, COPD, or paediatric blood-lead admission rates by hospital. That points directly to the most useful next public-interest FOI request to state health departments: *annual respiratory and paediatric asthma ED presentation rates by postcode across Latrobe, Gladstone, Wollongong, Mount Isa, and Port Pirie*.
- **Practical policy upgrades:** Publish continuous real-time fenceline air-quality monitoring from all Top-100 emitters through a single national open API (rather than annual lagged self-estimates), and ring-fence dedicated respiratory and paediatric screening capacity inside regional Local Hospital Networks located in heavy-industry postcodes.
