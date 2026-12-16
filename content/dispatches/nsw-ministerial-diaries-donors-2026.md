---
slug: "nsw-ministerial-diaries-donors-2026"
title: "Who Gets Into NSW Cabinet Rooms: 6,616 Meetings, 199 Verified Donors & the 80% Transparency Dodge"
subtitle: "Parsing 164 NSW Cabinet Office ministerial diary PDFs across 2025–2026 with an open-weights GPU LLM (Qwen2.5-7B-Instruct) and cross-verifying against AEC political donor receipts reveals 783 meetings with 199 verified donors (A$63.35M in receipts) — and three cabinet ministers logging meaningless generic meeting purposes over 80% of the time."
date: "2026-12-17"
kicker: "Dispatch 40 · NSW Ministerial Diaries (2025–2026) × AEC Political Donors (GPU Audit)"
read_time: "7 min read"
theme: "theme-spend"
banner: "/assets/desk-spend-banner.jpg"
card_img: "/assets/desk-spend.jpg?v=2"
cta_label: "Open NSW Ministerial Diaries Explorer"
cta_href: "/spend/#nsw-diaries"
sources: "NSW Cabinet Office Ministers' Diary Disclosures (164 PDFs, Q1 2025 – Q3 2026) · AEC Political Party Receipts (6 FYs) · Classified & Entity-Verified via Qwen2.5-7B-Instruct + BAAI/bge-small"
kpi1_k: "Cabinet Meetings Parsed"
kpi1_v: "6,616"
kpi1_sub: "164 quarterly PDFs · 22 ministers · 7,152 external orgs"
kpi2_k: "Verified AEC Donors"
kpi2_v: "199 Orgs"
kpi2_sub: "783 cabinet meetings (11.8%) · A$63.35M in AEC receipts"
kpi3_k: "Generic Purpose Dodge"
kpi3_v: "16.9% Avg"
kpi3_sub: "Daley 82.9% · Catley 81.1% · Kamper 80.8% generic"
kpi4_k: "Top Corporate Access"
kpi4_v: "Manildra (38)"
kpi4_sub: "38 meetings across 12 ministers · HSU 58 · Minerals 34"
---

Every quarter, NSW cabinet ministers are legally required to disclose scheduled meetings with external organisations trying to influence government policy — buried inside **164 separate quarterly PDFs** across 22 offices with no master database, no sector tags, and no link to political donations.

Ahead of the March 2027 NSW state election, we downloaded and parsed all **164 NSW Cabinet Office Ministerial Diary PDFs** from **Q1 2025 through Q3 2026 (`6,616` scheduled meetings across `7,152` distinct external organisations)**. Using local dense embeddings (`BAAI/bge-small`) and an open-weights GPU LLM (`Qwen2.5-7B-Instruct`) at zero API cost, we classified organisations into **12 lobby sectors** and strictly verified every candidate match against six financial years of **Australian Electoral Commission (AEC) political donor receipts** (rejecting `935` false positives out of `1,260` candidates).

{{chart:nsw-diary-sectors}}

---

### 1. 199 Verified AEC Political Donors Held 783 Cabinet Meetings (`11.8%` of All Access)

Across seven quarters, **199 strictly verified AEC political donors** — representing **A$63.35 million** in declared party receipts over six financial years — logged **783 face-to-face meetings** inside NSW ministerial offices (`11.8%` of all cabinet meetings). Donor concentration varies sharply by sector:

- **Tech, Data Centres & Media:** **`40.8%`** of meetings involved verified AEC donors (`62` of `152` meetings — Telstra, Uber, Outdoor Media Association, major networks).
- **Unions & Labour:** **`32.9%`** donor share (`277` of `843` meetings; **A$22.69M** in matched AEC receipts — HSU, ETU, United Workers Union, RTBU, AMWU, TWU).
- **Mining, Fossil Fuels & Energy:** **`23.6%`** donor share (`165` of `700` meetings; **A$9.97M** in matched receipts — Origin Energy, BlueScope, Ausgrid, Clean Energy Council).
- **Transport & Infrastructure:** **`22.1%`** donor share (`181` of `819` meetings — Port of Newcastle, Transurban, Sydney Airport, Plenary).
- **Finance, Super & Consulting:** **`18.0%`** donor share (`189` of `1,051` meetings; **A$17.05M** in receipts — IAG, Deloitte, Suncorp, Allianz).
- **Charities, Social & Community:** just **`4.6%`** donor share (`63` of `1,372` meetings).

| Rank | Organisation (Verified AEC Match) | Meetings (2025–26) | Ministers Met | 6-Yr AEC Receipts | Sector |
|---:|---|---:|---:|---:|---|
| 1 | **Health Services Union (HSU)** | **58** | 9 | A$1.38M | Unions & Labour |
| 2 | **Manildra Group** | **38** | **12** | A$0.61M | Agriculture, Water & Energy |
| 3 | **Port of Newcastle** | **33** | 11 | A$0.04M | Transport & Infrastructure |
| 4 | **Electrical Trades Union (ETU)** | **29** | 7 | A$1.32M | Unions & Labour |
| 5 | **United Workers Union (UWU)** | **24** | 9 | **A$8.68M** | Unions & Labour |
| 6 | **Rail, Tram & Bus Union (RTBU)** | **24** | 4 | A$0.20M | Unions & Labour |
| 7 | **IAG (Insurance Australia Group)** | **20** | 9 | A$0.02M | Finance, Super & Consulting |
| 8 | **Transurban** | **17** | 7 | A$0.26M | Transport & Infrastructure |
| 9 | **Local Government NSW** | **16** | 9 | A$0.21M | Local Councils & Gov Bodies |
| 10 | **Origin Energy** | **14** | 6 | A$0.01M | Mining, Fossil Fuels & Energy |
| 11 | **Airbnb** | **13** | 9 | A$0.06M | Hospitality & Property |
| 12 | **Sydney Airport** | **13** | 8 | A$0.01M | Transport & Infrastructure |
| 13 | **Deloitte** | **12** | 8 | A$0.35M | Finance, Super & Consulting |

Outside the AEC-verified list, peak bodies dominate raw cabinet access: **Unions NSW (`95` meetings across `12` ministers)**, **NSW Farmers (`53` across `16` ministers)**, **NSW Teachers Federation (`50` across `11` ministers)**, **Business NSW (`44` across `11` ministers)**, **Public Service Association (`42` meetings)**, and the **NSW Minerals Council (`34` meetings — including `21` with Finance & Natural Resources Minister Courtney Houssos, her #1 most-met external organisation)**.

---

### 2. The Transparency Dodge: Three Ministers Log Generic Non-Answers >80% of the Time

NSW Premier's Memorandum M2015-05 requires ministers to disclose the *"Purpose of Meeting"*. In practice, **16.9% of all 6,616 meetings** list boilerplate non-answers like *"Discussion on portfolio related matters"*, *"Industry issues"*, or *"General discussion"* — telling voters nothing about what policy was lobbied.

The spread across cabinet proves that vagueness is a choice, not a legal necessity:

{{chart:nsw-diary-generic}}

- **Michael Daley (Attorney General):** **`82.9%`** generic non-answers across `117` meetings.
- **Yasmin Catley (Police & Counter-terrorism):** **`81.1%`** generic non-answers across `275` meetings.
- **Steve Kamper (Lands, Property, Sport & Tourism):** **`80.8%`** generic non-answers across `328` meetings.
- **Prue Car (Deputy Premier & Education):** **`41.5%`** generic across `265` meetings.
- **Jihad Dib (Customer Service & Emergency Services):** **`34.3%`** generic across `198` meetings.
- **By contrast:** **John Graham (`0.0%` generic across `413` meetings)**, **Tara Moriarty (`1.0%`)**, **Anoulack Chanthivong (`1.2%`)**, **Paul Scully (`1.5%`)**, and **Ryan Park (`1.7%`)** disclose specific meeting topics on `>98%` of their schedules.

---

### 3. Who Has the Highest Donor-Meeting Share in Cabinet?

Across the 22 tracked offices, three economic and industrial portfolios sit above 20% verified AEC donor meetings:

- **John Graham (Transport, Roads, Arts & Jobs):** **`26.2%`** donor meetings (`108` of `413`) — led by RTBU (`16`), Transurban, Port of Newcastle, and Sydney Airport.
- **Daniel Mookhey (Treasurer):** **`25.6%`** donor meetings (`82` of `320`) — heavy concentration across finance, insurers, super funds, and major unions.
- **Sophie Cotsis (Industrial Relations & WHS):** **`23.0%`** donor meetings (`68` of `296`) — led by Unions NSW (`29`).
- **Paul Scully (Planning & Public Spaces):** **`16.9%`** donor meetings (`57` of `337`).
- **Ryan Park (Health):** **`15.6%`** donor meetings (`55` of `352`) — led by HSU (`32`).

[Search all 22 ministers, 12 sectors, top 250 organisations & 199 verified AEC donors →](/spend/#nsw-diaries)
