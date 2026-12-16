---
slug: "australia-farmed-animals-moral-weight-qlar-2026"
title: "2.57 Billion Farmed Animals a Year — & the Exact Moral Weight Where Animal Welfare Beats Malaria Nets"
subtitle: "Live ABS slaughter records count 830.6M Australian land animals/yr (94.6% chickens) while ABARES fisheries statistics hide ~1.74B prawns and finfish in tonnage. Across 50,000 Monte Carlo draws, lapse-adjusted cage-free hens clear GiveWell's AMF 10× bar at moral weight w* = 0.057, while shrimp stunning requires w* = 0.082."
date: "2026-12-16"
kicker: "Dispatch 37 · ABS Livestock × ABARES Fisheries × QLAR Impact Ledger"
read_time: "7 min read"
theme: "theme-impact"
banner: "/assets/desk-impact-banner.jpg"
card_img: "/assets/desk-impact.jpg?v=2"
cta_label: "Open Interactive Animal Moral-Weight Slider"
cta_href: "/impact/#moral-weights"
sources: "ABS Livestock Products Australia (SDMX ABS,LSTOCK_SLAUGHT, 2025-Q4 to 2026-Q3) · ABARES Australian Fisheries & Aquaculture Statistics · Rethink Priorities Moral Weight Project (2022) · GiveWell Oct 2026 CEA · Corporate Cage-Free Trackers (22 AU/NZ & APAC firms)"
kpi1_k: "ABS Land Animals / Yr"
kpi1_v: "830.6M"
kpi1_sub: "785.7M meat chickens (94.6%) · 21.8M lambs · 9.6M cattle"
kpi2_k: "ABARES Tonnage-Hidden"
kpi2_v: "~1.74B / Yr"
kpi2_sub: "~1,450M prawns (1.19–1.77B) + ~292.5M finfish"
kpi3_k: "Break-Even vs AMF (10×)"
kpi3_v: "w* = 0.057–0.082"
kpi3_sub: "Cage-free hens 0.057 (98.4% RP beats) · Shrimp 0.082 (31.9%)"
kpi4_k: "AU/NZ vs APAC Pledges"
kpi4_v: "87.2% vs 55.8%"
kpi4_sub: "22-firm cage-free audit (50% vs 10% on-time · Coles +5y)"
---

Almost every debate about farm animal welfare — in Australian Parliament, supermarket sustainability reports, or effective altruism philanthropy — suffers from two opposite blind spots. Domestic agricultural statistics count cattle, sheep, pigs, and chickens by headcount while reporting prawns and fish strictly by **tonnes**, making **~1.74 billion individual aquatic animals disappear** from public view. Meanwhile, global philanthropy comparisons often pit human health charities against animal welfare campaigns using a single controversial "sentience weight," turning an empirical question into an ideological shouting match.

We pulled live **ABS Livestock Products (`2025-Q4` to `2026-Q3`)**, converted **ABARES wild-catch and aquaculture tonnage** into individual headcount distributions via Monte Carlo simulation, audited **22 Australian, New Zealand, and Asia-Pacific corporate cage-free egg commitments**, and ran **50,000 Monte Carlo draws** to solve for the exact **break-even moral weight (`w*`)** where animal welfare charities match GiveWell's flagship **Against Malaria Foundation (AMF, `10×` cash / `~US$89.9/QLAR`)**.

Instead of telling you what moral weight to assign a chicken or a prawn, you can drag the sliders yourself on our [Interactive Animal Moral-Weight Simulator](/impact/#moral-weights).

{{chart:animal-ledger-headcount}}

---

### 1. Australia's 2.57 Billion Annual Animal Ledger (What ABS Counts vs What Tonnage Hides)

Across the four latest quarters of live ABS slaughter statistics (`2025-Q4` through `2026-Q3`), Australia slaughtered **830.61 million land animals** — and **94.6%** (`785.66 million`) were meat chickens (broilers), up steadily from `180.5M` per quarter in early 2024 to `195.5M–200.6M` per quarter in 2026.

Yet the moment you convert ABARES fisheries and aquaculture tonnage using species-specific harvest weight distributions (e.g., `14–28 g` wild-caught banana/tiger prawns, `18–28 g` farmed Queensland prawns, `3.8–5.0 kg` Tasmanian Atlantic salmon), aquatic animals outnumber every land animal in Australia combined by **more than 2-to-1**:

| Species / Group | Annual Australian Headcount | P10–P90 Uncertainty Band | Official Source / Basis |
| --- | ---: | --- | --- |
| **Wild-caught prawns** | **~928.4M** | `696.9M – 1,244.3M` | ABARES 16k–21k t (Northern Prawn, QLD East Coast, SA) |
| **Farmed prawns (aquaculture)** | **~508.7M** | `409.6M – 632.5M` | ABARES 9.5k–13.5k t (QLD & Northern AU black tiger / banana) |
| **Meat chickens (broilers)** | **785.66M** | Exact census (`94.6%` of land) | ABS `LSTOCK_SLAUGHT` (`2025-Q4` to `2026-Q3`) |
| **Wild-caught finfish** | **~268.4M** | `160.4M – 447.6M` | ABARES 115k–140k t (small pelagics drive wide upper tail) |
| **Lambs** | **21.81M** | Exact census (`2.6%` of land) | ABS `LSTOCK_SLAUGHT` |
| **Farmed salmonids (Tasmania)** | **~19.0M** | `16.9M – 21.4M` | ABARES 78k–88k t (~37% of Australian seafood GVP) |
| **Cattle (excl. calves)** | **9.61M** | Exact census (`1.2%` of land) | ABS `LSTOCK_SLAUGHT` |
| **Sheep** | **7.38M** | Exact census (`0.9%` of land) | ABS `LSTOCK_SLAUGHT` |
| **Pigs** | **5.76M** | Exact census (`0.7%` of land) | ABS `LSTOCK_SLAUGHT` |
| **Other farmed finfish** | **~4.9M** | `3.3M – 7.1M` | Barramundi, yellowtail kingfish, southern bluefin tuna |
| **Calves** | **0.40M** | Exact census (`0.05%` of land) | ABS `LSTOCK_SLAUGHT` |

Combining wild and farmed prawns yields a median of **1,450.1 million prawns/year** (`P10–P90: 1,189.5M–1,771.4M`) plus **292.5 million finfish/year** (`184.5M–471.7M`) — roughly **1.74 billion individual aquatic animals** never tallied by headcount in official Australian agricultural bulletins.

---

### 2. Corporate Cage-Free Egg Pledges: The Empirical Fulfilment Haircut

Standard back-of-the-envelope animal welfare cost-effectiveness models often assume corporate cage-free commitments translate smoothly into 100% on-time cage-free flocks. Real-world corporate compliance is far messier — especially after Australia's 2024–2025 Avian Influenza (H7) outbreaks.

Tracking **22 major retail, QSR, hotel, and foodservice commitments** across **Australia/New Zealand (`n = 12`)** and **broader Asia-Pacific (`n = 10`)**:

- **Australia & New Zealand (`12` firms):** Average reported 2025 progress is **87.2%**, with **50.0% (`6/12`)** fulfilling their original deadline on time (`McDonald's AU/NZ`, `Woolworths` & `Coles` own-brand shell eggs, `Hungry Jack's`, `Subway AU/NZ`, `Simplot`). However, **branded vendor shell eggs and ingredients slipped 2–5 years** — notably **Coles branded shell eggs**, pushed back from `2025 → 2030 (+5 yrs)` citing Avian Influenza supply shocks, alongside partial slips at Woolworths branded (`83%`), Aldi (`85%`), Domino's (`75%`), and Metcash/IGA (`40%`, lapsed/no update).
- **Asia-Pacific Regional (`10` firms):** Average 2025 progress drops to **55.8%**, with just **10.0% (`1/10`, Unilever APAC)** hitting their original deadline on time. Major hotel chains (`Accor 62%`, `Hilton 55%`, `Marriott 48%`) and regional QSR/retailers (`Restaurant Brands 30%`, `7-Eleven 15%`) routinely slip 3–5 years.

Discounting corporate welfare campaigns by an empirical **0.55–0.85 fulfilment haircut** (centered at `70%`) prevents naive spreadsheet inflation while keeping genuine impact visible.

---

### 3. The Break-Even Moral Weight Frontier vs GiveWell AMF (`50,000` Draws)

Rather than asserting one "correct" moral weight for chickens or shrimp relative to one human QLAR (`w = 1.0`), we invert the problem: **what is the minimum moral weight `w*` at which an intervention matches GiveWell's Against Malaria Foundation (`10×` cash = `~US$89.9/QLAR`, or `11.12 QLARs / US$1,000`)?**

{{chart:animal-breakeven-frontier}}

| Intervention | Median Raw Animal-Yrs / US$1k | Break-Even `w*` vs AMF `10×` (`P10–P90`) | Break-Even `w*` vs `6×` Cash | Rethink Priorities Median Weight | Share of RP Draws Beating AMF `10×` |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Lapse-Adjusted Cage-Free Hens** (`0.55–0.85` fulfilment) | `195.2` hen-yrs | **`0.0570`** (`0.0306 – 0.1077`) | `0.0342` | `0.332` | **98.4%** (`64.8 QLARs/$1k` at RP med) |
| **Shrimp Humane Stunning (SWP)** | `135.1` shrimp-yrs | **`0.0823`** (`0.0474 – 0.1438`) | `0.0494` | `0.031` | **31.9%** (`4.2 QLARs/$1k` at RP med) |

Look how cleanly that resolves the usual EA impasse:

- **For Cage-Free Hens (`w* = 0.057`):** Even after applying our empirical 30% pledge-lapse haircut, a donor who values one year of avoiding battery-cage hen suffering at **just 6% of a human QLAR** sees cage-free corporate campaigns match GiveWell AMF — clearing AMF in **98.4%** of Rethink Priorities' chicken welfare-range draws (`median 0.332`).
- **For Shrimp Stunning (`w* = 0.082`):** Because shrimp are tiny and Rethink Priorities' median crustacean welfare range (`0.031`) sits **below** `0.082`, shrimp stunning yields **`4.2 QLARs / US$1k` vs AMF's `11.1`** at median moral weights — beating AMF in **31.9%** of draws (primarily if you weight decapod sentience/slaughter suffering above `~0.08×` human, or if GiveWell's marginal funding bar drops toward `6×` cash where `w* = 0.049`).

Drag the log-scale sliders and corporate fulfilment haircut yourself in the [Interactive Animal Moral-Weight Simulator](/impact/#moral-weights) to see where your own ethical priors land.

---

### Honest Methodological Caveats

- **Sentience Uncertainty Is Philosophical, Not Purely Empirical:** Rethink Priorities' welfare-range distributions (`0.332` chicken, `0.031` shrimp) synthesize neurological, behavioural, and cognitive proxies, but cannot prove subjective phenomenal experience across phyla. That is why we publish the **break-even threshold `w*`** rather than a single point-estimate QLAR ranking.
- **ABARES Tonnage-to-Headcount Uncertainty:** Wild-catch finfish species mix varies substantially year to year (anchovies/sardines vs snapper/flathead), creating a wide `184M–472M` P10–P90 band. Prawns (`1,190M–1,771M`) have a tighter body-weight band (`14–28 g`), making their ~1.45B headcount robust to reasonable weight assumptions.
- **No Substitution or Elasticity Effects Modeled:** Corporate cage-free transitions slightly raise retail egg costs and can modestly shift demand; our lapse-adjusted model focuses on direct hen-years shifted per philanthropic dollar and excludes secondary dietary substitution effects.
