---
title: "Ghost Housing Approvals From Space: Auditing 25,901 Approved NSW Dwellings With 10m Sentinel-2 Vision"
subtitle: "Comparing matched April 2021 vs April 2026 10-metre Sentinel-2 satellite imagery with a Siamese DINOv2-Base vision model across 327 approved ≥10-dwelling NSW developments (A$3.77B) finds unmistakable macro-construction at 14.9% of dwellings and partial change at 16.8% — alongside a sharp 2021 vs 2023 detection nuance."
date: "2026-12-15"
desk: "Housing"
desk_href: "/housing/#ghost"
read_time: "6 min read"
kicker: "Satellite Construction Audit · 10m Sentinel-2 × Siamese DINOv2-Base"
sources: "NSW Planning Portal OnlineDA Historical API (2021–2023 ≥10-dwelling approvals) · ESA Sentinel-2 L2A 10m (April 2021 vs April 2026 via Planetary Computer) · 137 Unchanged Control Parcels"
hero_image: "/assets/desk-housing-banner.jpg"
hero_alt: "Woodcut editorial illustration of architectural blueprints, tower cranes, and orbital survey grids"
lead_stat_label: "Approved NSW Dwellings Audited"
lead_stat_value: "25,901 Dwellings · A$3.77B"
lead_stat_sub: "14.9% (3,847 dw) show unmistakable >P95 satellite construction, 16.8% (4,354 dw) partial change, and 68.3% (17,700 dw) ≤P80 no visible macro-change (upper-bound infill caveat below)."
---

Australia’s National Housing Accord debate constantly swings between two competing claims: developers blame council planning bottlenecks for stalling supply, while councils point to tens of thousands of **already-approved dwellings sitting unbuilt** (“land-banking” or infeasible projects stalled by construction costs and builder insolvencies).

Because NSW doesn’t publish a clean public completion tracker tied to individual Development Application (DA) coordinates, we built an orbital audit: we harvested **436 approved ≥10-dwelling NSW DAs from 2021–2023 (`36,455` dwellings)**, matched **327 cloud-free sites (`25,901` dwellings, `A$3.77 billion`)** between **April 2021** and **April 2026** in **10-metre Sentinel-2 L2A imagery**, and scored every parcel using **Meta’s `DINOv2-Base` vision transformer** + core-lot spectral change calibrated strictly against **137 unchanged control sites** (`P80 = 0.675`, `P95 = 1.715`).

{{chart:ghost-housing-years}}

---

### 1. What 10m Satellite Vision Sees Across 327 Approved NSW Sites

- **Unmistakable Macro-Construction (`>P95` of unchanged controls):** **14.9% of approved dwellings (`3,847` dwellings across `13.5%` of sites)** show stark earthworks, cleared pads, crane footprints, or dramatic roof/albedo shifts between 2021 and 2026.
- **Partial / Moderate Change (`P80–P95`):** **16.8% of approved dwellings (`4,354` dwellings across `18.0%` of sites)** register measurable spectral/texture shifts consistent with smaller infill redevelopments or partial staging.
- **No Macro-Change Detected (`≤P80` — Upper-Bound “Ghost” Rate):** **68.3% of approved dwellings (`17,700` dwellings across `68.5%` of sites)** fall within the normal seasonal noise band of unchanged control parcels.

---

### 2. Council Breakdown — & Why the 2021 vs 2023 Split Matters Honestly

{{chart:ghost-housing-councils}}

| NSW Council | Audited Sites (≥10 dw) | Approved Dwellings | Confirmed Built / Active (`>P95`) | Unchanged (`≤P80` Upper Bound) | Declared Cost |
|---|---:|---:|---:|---:|---:|
| **Blacktown City Council** | 46 | **5,762** | **1,506 (26.1%)** | 3,842 (66.7%) | A$25.1M* |
| **City of Sydney** | 27 | **3,594** | 202 (5.6%) | 2,855 (79.4%) | **A$1,024.0M** |
| **Wollongong City Council** | 17 | 1,334 | 18 (1.3%) | 1,294 (97.0%) | A$298.4M |
| **Canterbury-Bankstown** | 16 | 1,247 | 141 (11.3%) | 826 (66.2%) | A$341.0M |
| **Cumberland City Council** | 14 | 1,182 | 210 (17.8%) | 864 (73.1%) | A$264.5M |
| **Parramatta City Council** | 12 | 1,115 | 175 (15.7%) | 812 (72.8%) | A$319.8M |

*\*Several Blacktown greenfield subdivision DAs report land-subdivision cost rather than full vertical dwelling build cost in NSW OnlineDA.*

**Crucial Honest Finding Inside the Year Breakdown:**

| Approval Year | Sites Audited | Dwellings | Confirmed Active / Built (`>P95`) | Unchanged (`≤P80`) | Median Change Score |
|---|---:|---:|---:|---:|---:|
| **2021** | 154 | 12,486 | **5.0%** | **81.1%** | 0.03 |
| **2022** | 151 | 12,021 | **20.8%** | **58.6%** | 0.41 |
| **2023** | 22 | 1,394 | **51.8%** | **37.9%** | **0.52** |

Notice that pattern: **`2023` approvals show `51.8%` unmistakable change vs just `5.0%` for `2021` approvals**! Why? Partly because **2023 projects are mid-construction right now in April 2026** (bright bare-soil earthworks, exposed concrete slabs, and cranes pop dramatically at 10m resolution), whereas **inner-city `2021` infill apartments that already finished and settled by 2024–25** replaced an older grey roof with a newer grey roof — blending back into urban fabric at 10m pixel resolution. Treating `68.3%` as “68% of approvals were never built” would overstate true land-banking; instead, **`68.3%` is a rigorous orbital upper bound** that combines genuinely stalled approvals with completed dense brownfield infill.

Inspect the council breakdown and search all audited sites live in the [Satellite Ghost Approvals Explorer](/housing/#ghost).

---

### Honest Methodological Caveats
- **10m Sentinel-2 Resolution Ceiling:** Free 10m Sentinel-2 imagery excels at detecting greenfield subdivision clearing, earthworks, and active construction sites (`2023` cohort `51.8%` confirmed), but misses subtle vertical brownfield replacements where a completed mid-rise roof resembles the demolished warehouse or block of flats it replaced. Sub-metre imagery (e.g., Nearmap / Six Maps aerials) is needed to separate finished dense infill from true non-starters.
- **Exact Site Geocoding:** Coordinates are taken directly from NSW Planning Portal OnlineDA; large multi-stage masterplans can register a centroid offset from the first construction stage.
- **No Motivation Implied:** Even genuinely unbuilt approvals reflect multiple drivers — soaring post-2022 construction costs, `15,484` collapsed builders ([Dispatch 17](/dispatches/asic-construction-insolvencies-housing/)), higher interest rates, and financing hurdles — not solely speculative land-banking.
