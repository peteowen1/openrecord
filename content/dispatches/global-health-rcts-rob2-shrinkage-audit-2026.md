---
slug: "global-health-rcts-rob2-shrinkage-audit-2026"
title: "691 Full-Text Global Health RCTs Audited: Why Vaccines & Nutrition Clear Cochrane RoB-2 6× More Often Than WASH & Mental Health"
subtitle: "Auditing 691 verified PubMed Central Open-Access full-text clinical RCTs (Methods + Results XML, 2010–2026) across 8 global-health domains under a Cochrane RoB-2 rubric via Qwen2.5-7B exposes a 6.3× gap in Low Risk-of-Bias rigor — from Vaccines (27.8%) and Nutrition (23.1%) down to Mental Health (6.2%) and WASH (4.4%) — alongside a 51.2% pre-registration rate."
date: "2026-12-17"
kicker: "Dispatch 49 · 691 Full-Text PubMed Central Clinical RCTs × 8 Global Health Domains (Cochrane RoB-2 Audit)"
read_time: "7 min read"
theme: "theme-impact"
banner: "/assets/desk-impact-banner.jpg"
card_img: "/assets/desk-impact.jpg?v=2"
cta_label: "Search All 691 Audited Global Health RCTs"
cta_href: "/impact/#rct-audit"
sources: "PubMed Central Open-Access Full-Text XML (809 fetched → 691 verified clinical RCTs, 2010–2026) · Direct regex trial-registry verification (NCT/ISRCTN/PACTR/ACTRN/CTRI/AEA) · Colab GPU Qwen2.5-7B-Instruct Cochrane RoB-2 Audit"
kpi1_k: "Full-Text RCTs Audited"
kpi1_v: "691 Trials"
kpi1_sub: "8 global-health domains · Median N = 513 · 100% linked to PMC XML"
kpi2_k: "Domain Rigor Gap"
kpi2_v: "6.3× Spread"
kpi2_sub: "Vaccines 27.8% Low RoB vs WASH 4.4% & Mental Health 6.2%"
kpi3_k: "Verified Pre-Registration"
kpi3_v: "51.2%"
kpi3_sub: "Deworming 72.3% & Vision 60.2% vs Malaria 36.1% & Cash 39.8%"
kpi4_k: "Recommended Shrinkage"
kpi4_v: "−34.3% Avg"
kpi4_sub: "Mental Health −40.9% & Cash −37.5% vs Vaccines −27.7%"
---

When philanthropists or aid agencies compare global health charities, headline Randomized Controlled Trial (RCT) effect sizes often look deceptively similar on paper — a `+25%` drop in child diarrhoea from a WASH trial sits right next to a `+25%` reduction in mortality from a vaccine trial.

Yet inside the **Methods** sections of those papers, trial quality differs dramatically. Can participants be blinded? Was the primary outcome an objective lab biomarker or death count, or a self-reported survey? Did the authors register a trial protocol (`NCT`, `ISRCTN`, `PACTR`, `AEA`) before seeing the data?

To benchmark evidence quality systematically across the global health & development literature, we downloaded **`809` PubMed Central Open-Access full-text XML articles (`2010–2026`)** across **8 flagship GiveWell / global-health domains**, filtered out protocols and non-randomised papers to isolate **`691` verified clinical RCTs**, and ran an open-weights GPU **Cochrane RoB-2 full-text audit (`Qwen2.5-7B-Instruct`)** paired with direct regex verification of clinical trial registry IDs.

{{chart:rct-691-rigor}}

---

### 1. The 6.3× Evidence-Rigor Gap Across 8 Global Health Domains

Every single audited trial is scored on **Cochrane RoB-2 risk tier (`Low` / `Some concerns` / `High`)**, blinding, outcome objectivity, verified registry ID, and sample size `N`, which maps directly to a recommended GiveWell-style **internal-validity shrinkage discount** (how much to discount a headline trial effect before projecting real-world scale-up):

| Global Health Domain | Verified RCTs | Low RoB % | High RoB % | Pre-Registered % | Objective Outcome % | Median N | Recommended Shrinkage |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Vaccines & Immunisation** | 90 | **27.8%** | 1.1% | 57.8% | 95.6% | 1,006 | **−27.7%** |
| **Vision & Cataracts** | 93 | **25.8%** | 1.1% | 60.2% | 86.0% | 111 | −36.4% |
| **Nutrition & Vitamin A** | 91 | **23.1%** | 1.1% | 54.9% | **97.8%** | 743 | **−28.8%** |
| **Deworming & Helminths** | 65 | 15.4% | 7.7% | **72.3%** | 96.9% | 1,078 | **−29.6%** |
| **Malaria (ITN/SMC/Vaccine)** | 83 | 7.2% | 8.4% | **36.1%** | 96.4% | 421 | −36.7% |
| **Global Mental Health** | 96 | 6.2% | 8.3% | 43.8% | **75.0%** | 354 | **−40.9%** |
| **Cash Transfers & Economic** | 83 | 6.0% | 3.6% | 39.8% | 80.7% | **1,306** | −37.5% |
| **Water & Sanitation (WASH)** | 90 | **4.4%** | 3.3% | 48.9% | 83.3% | 812 | −35.8% |

---

### 2. Three Structural Lessons for Donors & Researchers

1. **Why blinding physics drives the gap:** Biomedical interventions where placebo syringes, capsules, or sham lenses exist (**Vaccines `27.8%`**, **Vision/Cataracts `25.8%`**, **Nutrition/Vitamin A `23.1%`**) clear Cochrane's strict `Low Risk of Bias` bar **4× to 6× more often** than field interventions where participants inevitably know their treatment arm (**WASH `4.4%`**, **Cash Transfers `6.0%`**, **Global Mental Health `6.2%`**).
2. **Self-report vulnerability is concentrated in Mental Health (`25%`) and Cash/WASH (`17–19%`):** Whenever an intervention cannot be blinded *and* relies on self-reported symptom scales or household recall (courtesy bias / Hawthorne effect), GiveWell-style analysts must apply steep **`−36%` to `−41%` internal-validity shrinkage** — whereas objective lab/mortality endpoints in Vaccines, Deworming, and Malaria (`96–98%` objective) resist courtesy bias even when unblinded.
3. **An honest nuance on statistical power:** Unlike small psychology literatures where High-RoB trials report inflated false positives, inside this clinical PubMed Central corpus **`Low RoB` trials actually showed a higher positive-significant rate (`52.5%`) than `High RoB` trials (`27.6%`)** — because large, well-powered double-blind vaccine and nutrition trials (`median N = 743–1,006`) detect real biological effects cleanly, while High-RoB trials skew toward messy, underpowered field pilots.

*(Search, filter by domain or RoB-2 tier, and click directly into the PubMed Central full text of all **691 audited RCTs** in the [Interactive Global Health RCT RoB-2 Auditor](/impact/#rct-audit).)*
