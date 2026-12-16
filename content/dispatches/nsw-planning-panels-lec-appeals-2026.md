---
slug: "nsw-planning-panels-lec-appeals-2026"
title: "Behind Closed Doors in NSW Planning: A 5.3× Panel Refusal Gap, Hidden Affordable Housing Refusals & an 88.2% Court Overturn Rate"
subtitle: "Auditing 2,577 NSW Regional & Sydney Planning Panel matters (2019–2026), 544 raw Council Assessment PDFs scored via Gemini Decision-2 (US$0.37 total, lifting pre-vote refusal AUC from 0.626 to 0.817), and 220 NSW Land & Environment Court Class 1 appeals where developers win 88.2% of the time."
date: "2026-12-16"
kicker: "Dispatch 36 · Housing Supply × NSW Planning Panels & LEC Appeals"
read_time: "7 min read"
theme: "theme-housing"
banner: "/assets/desk-housing-banner.jpg"
card_img: "/assets/desk-housing.jpg?v=2"
cta_label: "Open Live NSW Planning Panels Explorer"
cta_href: "/housing/#panels"
sources: "NSW Planning Portal Regional & Sydney Planning Panels (2,577 matters, 2019–2026) · NSW Caselaw Land & Environment Court Class 1 (220 decisions, Jul–Dec 2026) · NSW Open GIS · Gemini Decision-2 (18 rubrics, 544 PDFs)"
kpi1_k: "Regional Panel Spread"
kpi1_v: "5.3× Gap"
kpi1_sub: "Hunter/CC (18.4%) & Syd South (18.3%) vs Western (3.5%)"
kpi2_k: "Pre-Vote Refusal AUC"
kpi2_v: "0.817 OOS"
kpi2_sub: "Up from 0.626 tabular via 18 PDF rubrics (US$0.37 total)"
kpi3_k: "LEC Class 1 Win Rate"
kpi3_v: "88.2%"
kpi3_sub: "194/220 developer wins (72.7% settled via s34 consent)"
kpi4_k: "Median Panel Wait"
kpi4_v: "275 Days"
kpi4_sub: "320d for refused projects · 572d at 90th percentile"
---

Major housing and infrastructure proposals in New South Wales — typically projects above A$30 million in Capital Investment Value, or contentious council-referred DAs — are not decided by elected councillors alone. They go before **nine statutory Sydney and Regional Planning Panels**. And when a council or panel says no (or drags its feet past deemed-refusal deadlines), applicants can appeal to the **NSW Land and Environment Court (LEC)** under Class 1 merit appeals.

Most housing commentary argues about planning bottlenecks using aggregate council totals or single anecdotes. We pulled **all 2,577 NSW Planning Panel matters (2019–2026)**, paired them with **220 NSW Land & Environment Court Class 1 decisions (July–December 2026)**, and scored **544 raw Council Assessment Report PDFs** using `gemini-decision-2` across 18 structured planning rubrics — strictly pre-vote, with zero outcome leakage, for **US$0.366 in total API cost**.

The combined ledger exposes a three-stage friction machine: stark **5.3× regional divergence** at panel level, **refused inner-Sydney affordable-housing projects buried behind generic portal titles**, and a Land & Environment Court where **applicants win 88.2% of Class 1 appeals** (and **89.5%–100%** against Sydney's highest-volume appellant councils).

{{chart:nsw-panels-refusal-spread}}

---

### 1. A 5.3× Refusal Spread Across NSW's Nine Planning Panels (2,415 Binary Decisions)

Across 2,415 matters with a clear binary approval or refusal outcome (excluding deferred, withdrawn, or procedural matters), **285 projects were refused (11.8%)**. The median wait from lodgement to determination is **275 days** — stretching to **320 days** for projects that end in refusal and **572 days** at the 90th percentile.

Refusal odds vary dramatically depending on which panel hears the application:

| NSW Planning Panel | Binary Decisions | Approved | Refused | Refusal Rate |
| --- | ---: | ---: | ---: | ---: |
| **Hunter & Central Coast Regional Planning Panel** | 234 | 191 | 43 | **18.38%** |
| **Sydney South Planning Panel** | 131 | 107 | 24 | **18.32%** |
| **Sydney Central City Planning Panel** | 457 | 387 | 70 | **15.32%** |
| **Sydney North Planning Panel** | 332 | 285 | 47 | **14.16%** |
| **Northern Regional Planning Panel** | 220 | 194 | 26 | **11.82%** |
| **Southern Regional Planning Panel** | 242 | 217 | 25 | **10.33%** |
| **Sydney Western City Planning Panel** | 355 | 325 | 30 | **8.45%** |
| **Sydney Eastern City Planning Panel** | 241 | 228 | 13 | **5.39%** |
| **Western Regional Planning Panel** | 203 | 196 | 7 | **3.45%** |

Hunter & Central Coast (**18.4%**) and Sydney South (**18.3%**) refuse projects at **more than five times** the rate of Western Regional (**3.5%**) and more than three times Sydney Eastern City (**5.4%**). Crucially, Sydney Central City (**15.3%**, 70 refusals) and Hunter & Central Coast (**18.4%**, 43 refusals) overlap directly with NSW's heaviest housing growth corridors and hospital ED bottlenecks ([Dispatch 01](/dispatches/nsw-housing-hospital-crunch/)).

---

### 2. Why Tabular Portal Data Is Blind — & What Reading 544 Raw PDFs Uncovered

Public portal metadata (council, dollar value, zoning, and generic project title) barely predicts which developments get knocked back: a tabular baseline (`M0`) scores just **0.6257 out-of-sample ROC-AUC** on chronological 2025–2026 decisions, and adding NSW Open GIS hazard layers (`M1`) sits at **0.6189**.

The real signal lives inside the attached **Council Assessment Report (CAR)** and early briefing PDFs — specifically whether council officers flag unresolved environmental/flood friction, non-compliant height/FSR variations, heritage objections, or incomplete statutory documentation.

Scoring 544 raw pre-vote PDFs across **18 structured planning rubrics** with `gemini-decision-2` (total API cost: **US$0.366**) jumped chronological 2025–2026 out-of-sample AUC from **0.6257 → 0.8107** (`M3` linear model, achieving a **77.3% refusal hit rate** in the riskiest top quintile) and **0.8168** (`M5` calibrated ensemble; 5-fold CV **0.8402**).

{{chart:nsw-panels-auc-lec}}

Reading the raw PDFs also caught a blind spot in the NSW Planning Portal's public metadata: **four refused affordable-housing proposals across affluent Sydney councils carried generic portal titles** that omit any mention of affordable housing, making them invisible to portal keyword searches:

| Panel Ref | Council | Public Portal Title | Outcome | What the Raw PDF Revealed |
| --- | --- | --- | --- | --- |
| **PPSSNH-753** | North Sydney Council | `residential flat building` | **Refused** | Affordable / infill housing component inside assessment PDF |
| **PPSSEC-420** | Woollahra Municipal Council | `Residential Flat Building` | **Refused** | Affordable housing component buried behind generic title |
| **PPSSNH-739** | Hornsby Shire Council | `Residential` | **Refused** | Affordable housing proposal listed only as "Residential" |
| **PPSSNH-732** | Mosman Municipal Council | `New Residential Building` | **Refused** | Affordable housing proposal listed only as "New Residential Building" |
| *PPSSTH-642* | *Wagga Wagga City Council* | *Residential Flat Buildings for Affordable Housing* | *Approved* | *Regional council explicitly titled & approved* |
| *PPSSTH-638* | *Albury City Council* | *Residential Flat Building (Affordable Housing)* | *Approved* | *Regional council explicitly titled & approved* |

---

### 3. The 88.2% Land & Environment Court Overturn Rate

When an application is refused or stalled, developers with deep legal budgets appeal to the NSW Land & Environment Court (Class 1). Across **220 decided Class 1 DA appeals** scraped from NSW Caselaw (July–December 2026):

- **88.2% (`194 / 220`) ended with development consent granted** to the applicant.
- **72.7% (`160 / 220`) were resolved via Section 34 conciliation conferences** — where council and applicant negotiate amended plans behind closed doors and sign off consent orders (**100% applicant consent rate** once settled).
- Even when councils fought all the way to a **contested merit hearing (`60` cases)**, applicants still won **56.7%** of decisions.

The highest-volume councils in the Land & Environment Court are predominantly affluent inner-ring and northern Sydney LGAs — and they lose almost every appeal:

| NSW Council | Decided LEC Appeals | Applicant Wins | Dismissed | Applicant Win Rate | Settled via s34 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Ku-ring-gai Council** | 19 | 17 | 2 | **89.5%** | 68.4% |
| **Woollahra Municipal Council** | 18 | 17 | 1 | **94.4%** | 94.4% |
| **Canterbury-Bankstown Council** | 14 | 13 | 1 | **92.9%** | 85.7% |
| **Mosman Municipal Council** | 11 | 6 | 5 | **54.5%** | 27.3% |
| **Sutherland Shire Council** | 11 | 11 | 0 | **100.0%** | 90.9% |
| **Randwick City Council** | 10 | 10 | 0 | **100.0%** | 80.0% |
| **Central Coast Council** | 9 | 9 | 0 | **100.0%** | 77.8% |
| **North Sydney Council** | 9 | 9 | 0 | **100.0%** | 55.6% |
| **Northern Beaches Council** | 8 | 8 | 0 | **100.0%** | 37.5% |
| **Inner West Council** | 7 | 7 | 0 | **100.0%** | 100.0% |

Notice the structural deadweight loss: councils burn ratepayer legal fees defending refusals (or deemed refusals caused by slow assessment) only to concede **72.7%** of cases in s34 conciliation months later — adding another year of holding costs and legal fees straight onto the price of every new apartment. Mosman (**54.5%** applicant win rate; only **27.3%** settled via s34) is the lone high-volume council that consistently contests appeals and wins nearly half.

---

### 4. Live Watchlist: 44 Pending NSW Planning Panel Projects Scored Pre-Vote

Because our 18-rubric pipeline reads only pre-vote documents, we can score **44 live pending NSW Planning Panel projects** before the panel votes. Highest calibrated refusal-risk projects currently in the queue include:

- **PPSNTH-468 (Ballina Shire · A$63.2M):** *Residential Subdivision — Cumbalum Urban Release Area B* — **86.5%** calibrated refusal probability (Pre-Vote CAR, RU2 zone, median predicted wait 300 days).
- **PPSSWC-343 (Hawkesbury City):** *Demolition of Heritage Item — Allambie Cottages* — **75.7%** refusal probability (lodged June 2022, already >4 years in assessment).
- **PPSHCC-353 (Maitland City · A$42.4M):** *Concept DA & Stage 1 — Anambah Manufactured Home Estate* — **74.7%** refusal probability (Early Briefing, RU2 zone).
- **PPSHCC-434 (Mid-Coast · A$9.4M):** *Electricity Generating Works* — **55.8%** refusal probability.
- **PPSSTH-649 (Shoalhaven · A$37.2M):** *Residential — New Multi Unit* — **51.3%** refusal probability.

Search, sort, and click directly into the NSW Planning Portal for all 44 pending projects, all 9 regional panels, and the top 15 LEC councils inside the [Live NSW Planning Panels & LEC Appeals Explorer](/housing/#panels).

---

### Honest Methodological Caveats

- **Selection Bias in LEC Appeals:** Developers do not appeal hopeless applications — they appeal refusals where planning lawyers advise they have strong merit or where councils missed statutory timeframes ("deemed refusals"). An 88.2% applicant win rate therefore reflects both council over-refusal *and* applicant case selection, plus amended designs negotiated during s34 conciliation.
- **Panel Mix Differences:** Regional panels handle different mixes of projects (greenfield subdivisions, solar farms, waste facilities, coastal housing) than inner-Sydney panels, so raw panel refusal rates partly reflect project complexity and environmental constraints rather than panel strictness alone.
- **Probabilities Are Pre-Vote Signals, Not Legal Predictions:** Calibrated refusal probabilities on the 44 live projects summarize documented statutory, environmental, and briefing friction at the time the PDF was published; applicants routinely submit amended plans before determination that resolve objections and flip outcomes.
