---
title: "Who Shapes Australia’s Parliamentary Inquiries? 191 Official Submissions Audited Across 10 Inquiries"
subtitle: "An open-weights GPU audit (Qwen2.5-7B, $0 API cost) across Supermarket Prices, Cost of Living, AI, Housing, PwC Consultancies, Greenwashing, Middle Arm Gas & Online Gambling."
kicker: "Dispatch 56 · Australian Parliament Submissions × Open-Weights GPU Audit"
date: "17 December 2026"
read_time: "6 min read"
theme: "theme-spend"
banner: "/assets/desk-spend-banner.jpg"
kpi1_k: "Submissions Audited"
kpi1_v: "191 PDFs"
kpi1_sub: "10 flagship APH inquiries · 99.5% valid JSON"
kpi2_k: "Anti-Regulation Gap"
kpi2_v: "3.8× higher"
kpi2_sub: "Industry 25.0% vs Civil Society 6.5%"
kpi3_k: "Commercial Self-Interest"
kpi3_v: "6.9× higher"
kpi3_sub: "Industry 22.2% (Corps 30.8%) vs Civil 3.2%"
kpi4_k: "AEC Donors & Lobbyists"
kpi4_v: "19 donors"
kpi4_sub: "8 also hire registered NSW/VIC lobbyists"
---

Australian Senate and House Committee inquiries are meant to be Parliament's public evidence engine — collecting hundreds of submissions from citizens, charities, scientists, unions, and corporations before drafting legislation.

Yet almost nobody reads those PDFs systematically across inquiries to measure **who actually pushes for reform versus who argues to block regulation**.

We harvested **198 official APH DocumentStore PDFs** (first-page submission cohorts across **10 flagship Australian Parliamentary Inquiries**: *Supermarket Prices, Cost of Living, Adopting AI, Housing & Rental Crisis, Regional Bank Closures, Greenwashing, Optus Outage, Consultancy Industry / PwC, Middle Arm Gas Hub,* and *Online Gambling Impacts*), extracted full text from `192` readable PDFs, audited **`191` submissions (`99.5%` valid JSON)** using open-weights `Qwen/Qwen2.5-7B-Instruct` on Colab T4 (`$0` API cost), and cross-linked every submitter against our **6-year AEC donor** and **NSW/VIC lobbyist** databases.

> **The headline finding:** Across 10 major parliamentary inquiries, **88.5%** of all submissions argued **Pro-Reform** — including **100.0%** of Charities/NGOs (`n=48`) and Unions (`n=6`), and **92.6%** of Academics (`n=27`). By contrast, **Industry Peak Bodies (`30.4%`) and Corporations (`15.4%`)** argued **Anti-Regulation at `25.0%` (`3.8×` Civil Society's `6.5%`)** and argued from **commercial self-interest at `22.2%` (`6.9×` Civil Society's `3.2%`)**.

{{chart:senate-inquiries-gap}}

## 1. The Submitter Divide: Charities & Academics vs Peak Bodies & Corporations

| Submitter Category | Audited PDFs | Share of Corpus | Pro-Reform % | Anti-Regulation % | Commercial Self-Interest % |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Citizen / Small Farm** | 51 | 26.7% | 84.3% | 13.7% | 5.9% |
| **Charity / NGO** | 48 | 25.1% | **100.0%** | **0.0%** | **0.0%** |
| **Academic / Expert** | 27 | 14.1% | **92.6%** | 3.7% | **0.0%** |
| **Government / Regulator** | 23 | 12.0% | 91.3% | 8.7% | 8.7% |
| **Industry Peak Body** | 23 | 12.0% | 69.6% | **30.4%** | **17.4%** |
| **Corporation** | 13 | 6.8% | 76.9% | **15.4%** | **30.8%** |
| **Union** | 6 | 3.1% | **100.0%** | **0.0%** | **0.0%** |

Look closely at the split between **Industry Peak Bodies (`30.4%` Anti-Regulation)** and individual **Corporations (`15.4%` Anti-Regulation · `30.8%` Commercial Self-Interest)**: individual companies often couch their submissions in cooperative "pro-reform with tweaks" language while still protecting their revenue base, leaving industry associations to do the blunt anti-regulation heavy lifting.

## 2. Inquiry-by-Inquiry Breakdown Across 10 Flagship National Debates

| Parliamentary Inquiry | Audited | Industry Share | Pro-Reform % | Anti-Regulation % | Self-Interest % | Verified AEC Donors |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Supermarket Prices** | 20 | **35.0%** | 70.0% | **30.0%** | **30.0%** | 1 |
| **Regional Bank Closures** | 18 | 0.0% | 83.3% | 16.7% | 0.0% | 1 |
| **Cost of Living** | 20 | 20.0% | 85.0% | 15.0% | 10.0% | 3 |
| **Online Gambling Impacts** | 17 | 5.9% | 82.4% | 11.8% | 0.0% | 1 |
| **Middle Arm Gas Hub** | 18 | 22.2% | 88.9% | 11.1% | 5.6% | **4** |
| **Greenwashing** | 20 | **30.0%** | 90.0% | 10.0% | 5.0% | 1 |
| **Optus Outage** | 20 | **30.0%** | 90.0% | 5.0% | 0.0% | 3 |
| **Consultancy Industry (PwC)** | 19 | 21.1% | 94.7% | 0.0% | 5.3% | **5** |
| **Adopting AI** | 20 | 15.0% | **100.0%** | 0.0% | 10.0% | 0 |
| **Housing & Rental Crisis** | 19 | 5.3% | **100.0%** | 0.0% | 0.0% | 0 |

*Honest methodological note:* This audit covers the first-page public submission cohort (`17–20` PDFs per inquiry, `n = 191` total) rather than every single late-filed submission across multi-hundred-submission inquiries. Because major corporate peak bodies and Big-4 firms often file near the closing deadline, full-corpus industry share and AEC donor counts would be even higher than this initial benchmark.

## Search All 191 Audited Parliamentary Submissions (Direct APH PDF Links)

- **[Filter all 10 inquiries, submitter types, stances & direct APH PDFs](/spend/#inquiries)** on Desk 03 (Public Spending)
- **[Cross-check corporate submitters across all 7 registers on Follow the Dollar (`/companies/`)](/companies/)**
- **[Explore Australia's 501 registered lobbying firms & 103 Triple-Crown clients](/spend/#lobbyists)**
