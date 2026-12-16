---
slug: "dfat-aid-projects-iati-audit"
title: "Inside Australia’s A$5.03 Billion Foreign Aid Budget: DFAT Admin Exceeds All Basic Health, Vaccines, Malaria & Nutrition Combined"
subtitle: "Auditing every single project in DFAT’s official IATI XML register (989 active FY 2024–25 investments across A$5.034 billion) reveals that Canberra’s donor bureaucracy (A$311.5M) and in-Australia university scholarships (A$283.8M) outspend direct life-saving health and basic WASH by nearly 2 to 1."
date: "2026-12-12"
kicker: "Dispatch 11 · DFAT IATI XML Audit × QLAR Impact Ledger"
read_time: "7 min read"
theme: "theme-impact"
banner: "/assets/desk-impact-banner.jpg"
card_img: "/assets/desk-impact.jpg?v=2"
cta_label: "Explore All 989 DFAT Aid Projects Live"
cta_href: "/impact/#aid-projects"
sources: "DFAT Australia Aid Official IATI Activity File (v2.03 XML, generated Jul 2026, via data.gov.au) · OECD DAC 5-Digit CRS Sector Taxonomy · Public Figures QLAR Cost-Effectiveness Benchmarks"
kpi1_k: "FY 2024–25 Official Aid"
kpi1_v: "A$5.03B"
kpi1_sub: "989 active projects in DFAT’s IATI register (up from A$4.81B in 2023–24)"
kpi2_k: "DFAT Donor Admin (91010)"
kpi2_v: "A$311.5M"
kpi2_sub: "6.19% of ODA — exceeds ALL direct basic health, vaccines, malaria & HIV (A$296.5M)"
kpi3_k: "Gavi + Global Fund"
kpi3_v: "A$134.0M"
kpi3_sub: "2.66% of aid combined — less than half of Australia Awards scholarships (A$283.8M)"
kpi4_k: "10% Shift Counterfactual"
kpi4_v: "+1.40M QLARs"
kpi4_sub: "Shifting A$503M from overhead/governance → Tier 1 health (~17,500 child deaths/yr eq.)"
---

In [Dispatch 05](/dispatches/australia-aid-vs-health-qlar/), we compared Australia’s aggregate domestic health budget against its total foreign aid envelope using **Quality-of-Life Years Above Replacement (QLARs)**. One obvious follow-up question immediately jumps out: **where does Australia’s A$5 billion foreign aid budget actually go, project by project?**

Unlike headline budget press releases, DFAT publishes a complete machine-readable **International Aid Transparency Initiative (IATI v2.03 XML)** file on `data.gov.au` covering **1,472 total investments** (`989` with live disbursements in **FY 2024–25**, totalling **A$5.034 billion**, up from A$4.78B in FY 2022–23 and A$4.81B in FY 2023–24). Every single disbursement carries an official **5-digit OECD DAC sector code**, recipient country or region, aid delivery type, and named implementing partners.

When you parse every transaction and score it through an empirical QLAR lens, the single most striking fact in Australian development policy jumps straight off the ledger.

## 1. DFAT’s Own Bureaucracy Outspends Every Vaccine, Bednet, Malaria, TB & Nutrition Program Combined

In FY 2024–25, Australia’s largest single IATI activity by a wide margin was **`AU-5-Departmental`** — DFAT’s own internal administrative staffing and post costs counted as Official Development Assistance (**A$300.8M**; **A$311.5M / 6.19%** across all `DAC 91010` donor admin lines).

Now compare that single overhead line against every **Tier 1 direct life-saving global health sector** in the OECD DAC taxonomy (`DAC 122xx` Basic Health + `DAC 13040` HIV/STD control):

- **Infectious disease control (incl. Gavi Vaccines, `12250`):** A$118.2M (`2.35%`)
- **Basic health care (`12220`):** A$41.7M (`0.83%`)
- **HIV / STD control (incl. Global Fund, `13040`):** A$40.3M (`0.80%`)
- **Malaria control (`12262`):** **A$25.0M** (`0.50%` — half of one percent of total aid)
- **Tuberculosis control (`12263`):** **A$13.9M** (`0.28%`)
- **Basic nutrition (`12240`):** **A$12.5M** (`0.25%`)
- **Other basic health (`12230/61/64/81`):** A$45.1M (`0.90%`)
- **Combined Direct Basic Health, Vaccines, Malaria, Nutrition, TB & HIV:** **A$296.5M (`5.89%`)**

Even if you add **Basic Drinking Water & Sanitation** (`DAC 14030/31/32`: **A$37.5M**) to form our full **Tier 1 Direct Life-Saving Health & WASH** bucket (**A$334.0M / 6.63%**), it is still dwarfed by **Tier 5 Donor-Country Retained Spend (`A$598.8M / 11.9%`)** — the combination of DFAT’s own administrative costs (`A$311.5M`) and **Australia Awards Scholarships (`DAC 43081`: A$283.8M)**, whose tuition and living stipends are paid largely to Australian universities and TAFEs right here in Australia.

{{chart:dfat-qlar-tiers}}

Look at the two highest-evidence global health vertical funds on Earth inside DFAT’s own register:

- **Gavi, the Vaccine Alliance (`AU-5-INN771`):** **A$70.2M** (`1.40%` of Australian ODA)
- **The Global Fund to Fight AIDS, TB & Malaria (`AU-5-INO416`):** **A$63.7M** (`1.27%` of Australian ODA)
- **Combined Gavi + Global Fund:** **A$134.0M (`2.66%`)** — less than **half** of DFAT’s donor administration bill (`A$311.5M`) and less than **half** of Australia Awards scholarships (`A$283.8M`).

Meanwhile, the #1 largest sector in Australia’s entire aid budget is **Government & Civil Society (`DAC 151`: A$794.6M / 15.8%)** — spanning public sector policy management (`A$170.8M`), public finance management (`A$79.2M`), policing and justice (`A$100.3M`), gender & women’s rights programs (`A$144.4M`), and civil society/human rights (`A$111.7M`).

## 2. How the Money Moves: Commercial Managing Contractors vs Multilaterals vs NGOs

DFAT’s IATI file also exposes **who actually delivers** Australia’s A$5.03 billion aid program via official OECD `default-aid-type` and `crs-channel-code` tags:

{{chart:dfat-channels-contractors}}

- **Bilateral Projects involving Commercial Managing Contractors (`A$1.96B / 38.9%`):** The largest delivery channel by far is bilateral project-type interventions (`C01`) where private-sector firms appear as implementing partners. Filtering specifically for bilateral projects (excluding core multilateral replenishments like Gavi or ADB) that name one of the major commercial development consultancies captures **289 active projects totalling A$1.783 billion (35.4% of all Australian aid)**:
  - **DT Global (incl. acquired Cardno Emerging Markets):** 104 projects (`A$716.9M` combined project spend)
  - **Tetra Tech International Development:** 64 projects (`A$602.2M`)
  - **Abt Associates / Abt Global:** 59 projects (`A$428.7M`)
  - **Palladium International:** 64 projects (`A$411.2M`)
  - **Alinea International:** 34 projects (`A$274.4M`)
  - **Oxford Policy Management:** 15 projects (`A$178.2M`)
  - **Adam Smith International:** 27 projects (`A$173.6M`)
- **Multilateral Core, Pooled & Project Funds (`A$1.38B / 27.4%`):** Led by **Asian Development Bank ADF13 (`A$128.0M`)**, **World Bank IDA18/IDA19/MDRI (`A$168.0M`)**, **UN Core Contributions (`A$58.4M`)**, and **UN World Food Programme (`A$40.0M`)**.
- **NGOs & Civil Society (`A$341.6M / 6.8%`):** Combined core (`A$66.6M`) and project (`A$275.0M`) NGO delivery is less than one-fifth the volume flowing through contractor-involved bilateral projects.
- **Partner Government Budget Support (`A$320.6M / 6.4%`):** Direct fiscal transfers led by **Papua New Guinea (`A$99.6M`)** and **Fiji (`A$62.0M`)**.

## 3. Geography: An Indo-Pacific Strategic Map

Australia’s aid geography is overwhelmingly concentrated in its immediate strategic neighbourhood rather than the world’s highest-mortality poverty belts:

| Rank | Recipient Country / Region | FY 2024–25 (AUD) | Share of ODA | Largest Flagship Activity |
| --- | --- | --- | --- | --- |
| 1 | **Papua New Guinea** | **A$688.1M** | 13.7% | 2024 Budget Loan (`A$99.6M`), Transport (`A$52.9M`), Health (`A$48.1M`) |
| 2 | **Indonesia** | **A$367.8M** | 7.3% | Australia Awards (`A$68.9M`), Infrastructure KIAT (`A$45.8M`), Economic Dev (`A$40.2M`) |
| 3 | **Solomon Islands** | **A$181.9M** | 3.6% | Solomon Islands Infrastructure Program (`A$54.1M`) |
| 4 | **Fiji** | **A$154.5M** | 3.1% | Fiji Budget Support Program (`A$62.0M`) |
| 5 | **Myanmar** | **A$152.2M** | 3.0% | Myanmar Humanitarian Package Extension (`A$89.7M`) |
| 6 | **Timor-Leste** | **A$124.4M** | 2.5% | Bilateral health, governance & workforce programs |
| 7 | **Bangladesh** | **A$121.5M** | 2.4% | Rohingya & Host Communities Humanitarian (`A$59.4M`) |
| 8 | **Vanuatu** | **A$114.4M** | 2.3% | Infrastructure, resilience & budget support |
| — | **Sub-Saharan Africa (All Countries + Regional)** | **~A$65M** | **~1.3%** | Primarily Sudan (`A$20.6M`) & small regional grants |

> **The 10% QLAR Reallocation Counterfactual:** Australia does not need to spend an extra cent to radically multiply the lives saved by its aid budget. Reallocating just **10% of existing ODA (`A$503.4M`)** from Tier 4/5 overhead, in-Australia scholarships, and consulting-heavy governance (~A$12,000/QLAR) into **Tier 1 proven global health** — Gavi childhood vaccines, Global Fund malaria/TB/HIV, basic nutrition, and GiveWell-tier child survival (~A$350/QLAR) — would generate an estimated **+1.40 million additional QLARs every single year** (roughly equivalent to **~17,500 preventable child deaths averted annually**).

## 4. Honest Methodological Caveats

1. **Multi-partner IATI budgets are not sole contractor fees:** In DFAT’s IATI XML, a single bilateral investment often lists several implementing organisations side by side (for example, *PNG Australia Transition to Health* lists Abt Associates, DFAT, The Fred Hollows Foundation, and UNFPA). Our managing-contractor tally therefore measures **total project spend on bilateral activities where that firm is a named implementing partner**, NOT the firm’s private profit or sole contract fee.
2. **Strategic & diplomatic objectives vs pure QLAR:** Australian aid deliberately serves diplomatic, Pacific security, and regional stability goals (such as PNG/Fiji budget support and Pacific infrastructure) alongside poverty alleviation. A low QLAR-per-dollar score on a subsea cable or diplomatic scholarship does not mean it has zero strategic value — it simply makes the **humanitarian opportunity cost** transparent.
3. **Donor-country scholarship rules (OECD DAC):** Counting Australian university tuition and DFAT departmental costs as ODA is 100% legal under OECD DAC reporting rules, and many other OECD donors do the same. Our audit simply shows how large those domestic-retained lines (`A$598.8M`) are relative to direct life-saving health (`A$296.5M`).
4. **Core multilateral pass-through:** Australia’s core contributions to the World Bank IDA (`A$168M`), ADB (`A$128M`), and UN (`A$58M`) are coded under broad DAC sectors (like `16010` Social Protection or `15111` PFM), even though a share of IDA/UN funding ultimately reaches health, nutrition, and Sub-Saharan Africa indirectly.

---

**Inspect every project yourself:** Open the live [**DFAT Aid Projects (IATI) Explorer →**](/impact/#aid-projects) to search all **Top 250 active FY 2024–25 investments**, filter by QLAR tier, inspect all **35 OECD DAC sectors** and **40 recipient countries**, and audit the **Big Managing Contractors** directly from DFAT’s official XML register.
