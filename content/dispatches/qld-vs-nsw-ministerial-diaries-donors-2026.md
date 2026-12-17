---
slug: "qld-vs-nsw-ministerial-diaries-donors-2026"
title: "50.7% 'Portfolio Matters' vs 16.9% in NSW: Inside All 617 Queensland Ministerial Diaries (2025–2026)"
subtitle: "Parsing all 617 official Crisafulli LNP ministerial diary PDFs (36,535 rows → 16,014 external stakeholder meetings across 28 ministers, Jan 2025 – Oct 2026) with Qwen2.5-14B-Instruct exposes a 3.0× worse transparency dodge than NSW (50.7% vs 16.9% generic non-answers) — including 80.1% for the Minister for Integrity — alongside 881 meetings with 196 verified AEC political donors worth A$58.85M."
date: "2026-12-17"
kicker: "Dispatch 47 · 617 QLD Ministerial Diary PDFs (2025–2026) × NSW Cabinet Head-to-Head × AEC Donors"
read_time: "8 min read"
theme: "theme-spend"
banner: "/assets/desk-spend-banner.jpg"
card_img: "/assets/desk-spend.jpg?v=2"
cta_label: "Explore All 617 QLD Diaries vs NSW"
cta_href: "/spend/#qld-diaries"
sources: "Queensland Cabinet & Assistant Ministers' Diaries (617 official monthly PDFs, Jan 2025 – Oct 2026, cabinet.qld.gov.au) · NSW Cabinet Office Diaries (164 PDFs, 2025-Q1 to 2026-Q3) · AEC Political Party Receipts (6 FYs) · Classified & Verified via Colab GPU Qwen2.5-14B-Instruct + BAAI/bge-small"
kpi1_k: "QLD Generic Dodge %"
kpi1_v: "50.7%"
kpi1_sub: "3.0× worse than NSW (16.9%) · Health Min 89.4%, Integrity Min 80.1%"
kpi2_k: "External Meetings Audited"
kpi2_v: "16,014"
kpi2_sub: "From 36,535 rows across 617 PDFs (28 QLD ministers, 22 months)"
kpi3_k: "Verified AEC Donors"
kpi3_v: "196 Orgs"
kpi3_sub: "A$58.85M in 6-yr federal party receipts · 881 QLD Cabinet meetings"
kpi4_k: "Top Private Lobbyists"
kpi4_v: "QRC 38 · Santos 16"
kpi4_sub: "Pharmacy Guild 19 (A$1.11M) · Sportsbet 13 across 12 ministers"
---

Queensland is one of only two Australian states that publishes routine monthly diaries of who Cabinet ministers meet. In theory, that makes the Crisafulli LNP Government more transparent than Victoria, Western Australia, South Australia, or the Federal Cabinet (which publishes no ministerial diaries at all).

In practice, when we downloaded and parsed **all `617` official monthly diary PDFs across `28` Queensland Ministers and Assistant Ministers (January 2025 – October 2026 — `36,535` total logged rows, `16,014` external stakeholder meetings)** and ran the exact same **open-weights GPU classification and AEC donor verification pipeline (`Qwen2.5-14B-Instruct` + `BAAI/bge-small`)** used on our [NSW Cabinet Diaries audit](/dispatches/nsw-ministerial-diaries-donors-2026/), two stark findings jumped off the page.

{{chart:qld-vs-nsw-transparency}}

---

### 1. The "Portfolio Matters" Transparency Dodge Is 3.0× Worse in Queensland Than NSW

Both NSW and Queensland allow ministers to write a brief free-text "Purpose of Meeting" beside each entry. Yet across `16,014` external stakeholder meetings in Queensland, **`50.7%` (over 8,100 meetings!) give zero substantive explanation** — listing only boilerplate non-answers like `"Portfolio Matters"`, `"Meeting"`, `"Teams Meeting"`, or `"Briefing"`.

That is **3.0× worse than NSW's `16.9%` generic-purpose rate** — and the variation *inside* the exact same Queensland Cabinet proves that secrecy is a personal choice, not a legal constraint:

| Queensland Minister | Portfolio (2025–26) | External Meetings | Generic Non-Answer % | Verified AEC Donor Mtgs |
|---|---|---:|---:|---:|
| **Tim Nicholls MP** | Health and Ambulance Services | 708 | **89.4%** | 40 (`5.6%`) |
| **Donna Kirkland MP** | Assistant Minister for Mental Health & Suicide Prevention | 708 | **88.6%** | 11 (`1.6%`) |
| **David Janetzki MP** | Treasurer, Energy & Home Ownership | 541 | **81.7%** | 49 (`9.1%`) |
| **Deb Frecklington MP** | **Attorney-General, Justice & Minister for Integrity** | 613 | **80.1%** | 36 (`5.9%`) |
| **Brent Mickelberg MP** | Transport and Main Roads | 625 | **72.8%** | 33 (`5.3%`) |
| **Ros Bates MP** | Finance, Trade, Employment & Training | 555 | **72.1%** | 34 (`6.1%`) |
| **Dale Last MP** | Natural Resources, Mines, Manufacturing & Rural Dev | 825 | **63.2%** | **106 (`12.8%`)** |
| **Andrew Powell MP** | Environment, Tourism, Science & Innovation | 1,155 | **61.5%** | 94 (`8.1%`) |
| **David Crisafulli MP** | Premier and Minister for Veterans | 1,127 | **56.7%** | 76 (`6.7%`) |
| *Contrast:* **Ann Leahy MP** | Local Government, Water, Fire & Disaster Recovery | 1,275 | **3.3%** | — |
| *Contrast:* **Jarrod Bleijie MP** | Deputy Premier, State Dev, Infrastructure & Planning | 917 | **1.3%** | — |

Read those bottom two rows again. **Deputy Premier Jarrod Bleijie (`1.3%`)** and **Minister Ann Leahy (`3.3%`)** managed to log substantive, specific meeting descriptions across **more than 2,100 external meetings** — while **Minister for Integrity Deb Frecklington (`80.1%`)**, **Treasurer David Janetzki (`81.7%`)**, and **Health Minister Tim Nicholls (`89.4%`)** hid more than four out of five external meetings behind `"Portfolio Matters"`.

---

### 2. QLD LNP vs NSW Labor: Who Actually Gets in the Room?

Because both datasets were classified into the **exact same 12 stakeholder sectors**, we can compare who gets Cabinet airtime under a **Queensland LNP Government** vs a **New South Wales Labor Government** apples-to-apples:

{{chart:qld-vs-nsw-sectors}}

- **Local Councils & Regional Shires (`24.1%` QLD vs `14.9%` NSW, `+9.2 pp`):** Queensland's decentralised geography shows up starkly — LGAQ alone logged **`130` meetings across `20` ministers**, alongside heavy engagement with Brisbane, Cairns, Townsville, and regional councils.
- **Agriculture, Water & Resources (`13.0%` QLD vs `7.8%` NSW, `+5.2 pp`):** Farm lobbies (`AgForce`, `QFF`, `Canegrowers`) and regional irrigators command nearly double the share of Cabinet access they get in Sydney.
- **Gambling, Racing & Hospitality (`7.7%` QLD vs `4.0%` NSW, `+3.7 pp`):** Nearly **double** NSW's share — with **Sportsbet alone logging `13` meetings across `12` different Queensland ministers**, alongside `Queensland Hotels Association`, `Clubs Queensland`, `Star Entertainment`, and `The Lottery Corporation`.
- **Property & Development (`13.1%` QLD vs `10.5%` NSW, `+2.6 pp`):** Developers, planners, and master-planned communities (`Springfield City Group`, `Property Council`, `UDIA`, `Master Builders`) hold a larger share of Queensland ministerial time.
- **Unions & Labour (`10.2%` QLD vs `12.7%` NSW, `−2.5 pp`):** Lower than NSW Labor, though public-sector unions (`Queensland Police Union`, `QTU`, `QNMU`) still maintain regular Cabinet access.

---

### 3. Top Verified AEC Political Donors Inside Queensland Ministerial Diaries

Cross-matching all `17,517` unique Queensland diary organisations against **6 financial years of Australian Electoral Commission (AEC) political party receipts (`>= A$5,000`)** — strictly verified by `Qwen2.5-14B-Instruct` with local council administrative receipts excluded — confirms **`196` verified AEC political donors (`A$58.85M` in federal party receipts)** held **`881` meetings** with Queensland ministers:

| Rank | Organisation | Sector | QLD Cabinet Meetings | Ministers Met | Verified AEC 6-Yr Receipts |
|---:|---|---|---:|---:|---:|
| 1 | **LGAQ (Local Gov Assoc of QLD)** | Local Councils & Gov Bodies | **130** | 20 | A$80k |
| 2 | **Queensland Resources Council (QRC)** | Mining, Fossil Fuels & Energy | **38** | 13 | A$29k |
| 3 | **Townsville Enterprise** | Regional Dev / Local Gov | **23** | 11 | A$6k |
| 4 | **Pharmacy Guild of Australia (QLD)** | Health, Pharma & Aged Care | **19** | 12 | **A$1.11M** |
| 5 | **Senex Energy** | Mining, Fossil Fuels & Energy | **17** | 7 | A$210k |
| 6 | **Santos** | Mining, Fossil Fuels & Energy | **16** | 7 | **A$659k** |
| 7 | **Macquarie Technology Group** | Tech, Data Centres & Media | **14** | 7 | A$317k |
| 8 | **Sportsbet** | Gambling, Racing & Hospitality | **13** | **12** | **A$847k** |
| 9 | **PremierNational Pty Ltd** | Finance, Super & Consulting | **11** | 9 | A$19k |
| 10 | **Queensland Farmers' Federation (QFF)** | Agriculture, Water & Environment | **11** | 4 | A$11k |
| 11 | **Springfield City Group** | Property & Development | **10** | 8 | A$56k |
| 12 | **Anglo American** | Mining, Fossil Fuels & Energy | **10** | 2 | A$6k |
| 13 | **Suncorp** | Finance, Super & Consulting | **9** | 5 | A$181k |
| 14 | **Minerals Council of Australia** | Mining, Fossil Fuels & Energy | **7** | — | **A$1.14M** |
| 15 | **Star Entertainment Group** | Gambling, Racing & Hospitality | **7** | — | A$200k |

*(Why does the federal AEC register understate Queensland state-level donor overlap? Queensland also maintains a separate Electoral Commission of Queensland (ECQ) real-time state disclosure register — so our `196` AEC-verified donors represent a **strict lower bound** on total political donor access in Queensland! Search all 28 ministers, 12 sectors, and 196 verified donors in the [Interactive QLD vs NSW Diaries Explorer](/spend/#qld-diaries).)*
