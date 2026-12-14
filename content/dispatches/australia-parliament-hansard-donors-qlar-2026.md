---
title: "33% Partisan Sparring, 0.4% Foreign Aid: Auditing 11,048 Federal Hansard Speeches Against AEC Donors & QLAR Impact"
subtitle: "GPU semantic classification of every 2026 Federal House & Senate speech (3,838 Question Time speeches) plus a local open-weights LLM stance audit on 180 donor-sector debates exposes a stark attention gap — and the classic silence mechanism on gambling."
date: "2026-12-15"
desk: "Spending"
desk_href: "/spend/#hansard"
read_time: "7 min read"
kicker: "Parliamentary Transcript Audit · 11,048 Speeches × 15,554 AEC Receipts"
sources: "OpenAustralia / Parliament of Australia Federal Hansard XML (Jun–Nov 2026, 11,048 speeches, 227 MPs/Senators) · AEC Transparency Register (15,554 receipts) · Local Qwen2.5-7B-Instruct ($0 API cost)"
hero_image: "/assets/desk-spend-banner.jpg"
hero_alt: "Woodcut editorial illustration of parliamentary benches, acoustic chambers, and donor ledgers"
lead_stat_label: "2026 Question Time Airtime Split"
lead_stat_value: "33.1% Partisan · 0.4% Aid"
lead_stat_sub: "Across 3,838 Question Time speeches, Partisan/Procedural sparring gets 82× more airtime than Foreign Aid (0.4%) and 55× more than Gambling Harm (0.6%)."
---

What does Australia’s Federal Parliament actually spend its highest-profile hour — **Question Time** — talking about? And how does parliamentary airtime compare against (a) the biggest drivers of **Quality-Adjusted Life-Years above Replacement (QLARs)** in Australia and worldwide, and (b) the industries pouring millions into political parties via the **AEC Transparency Register**?

We parsed **11,048 real 2026 Federal House & Senate Hansard speeches** across **227 MPs and Senators** (`3,838` Question Time speeches from June–November 2026), embedded every speech on GPU with `BAAI/bge-small-en-v1.5`, and ran a **local open-weights `Qwen2.5-7B-Instruct` stance audit (`$0` API cost)** across **180 donor-sector speeches** cross-referenced to **15,554 official AEC political donor receipts**.

{{chart:hansard-qt-airtime}}

---

### 1. The Parliamentary QLAR Attention Gap

Question Time is Australia’s most televised policy forum — yet **more than three in five speeches (`62.0%`)** go to **Partisan Politics & Procedural sparring (`33.1%`, `1,270` speeches)** or **Tax, Superannuation & Budget point-scoring (`28.9%`, `1,109` speeches)**. Meanwhile, the single largest preventable killers and wellbeing drains barely register:

| Parliamentary Topic (2026 Federal Hansard) | Question Time Speeches | Share of QT | All Speeches | Real-World QLAR / Welfare Stakes |
|---|---:|---:|---:|---|
| **Partisan Politics & Procedural** | **1,270** | **33.1%** | 4,084 (37.0%) | Zero direct QLARs created |
| **Tax, Superannuation & Budget** | **1,109** | **28.9%** | 2,221 (20.1%) | Major fiscal & retirement lever |
| **Agriculture, Mining & Resources** | 307 | 8.0% | 945 (8.6%) | Export royalties & emissions |
| **Housing & Construction** | 207 | 5.4% | 394 (3.6%) | Core AU rental & wealth divide |
| **Banking, Finance & Insurance** | 167 | 4.3% | 404 (3.7%) | Mortgages, APRA & insurance cliff |
| **Welfare, NDIS, Childcare & Aged Care** | 155 | 4.0% | 686 (6.2%) | A$68.9B NDIS + 1.44M Rent Assistance |
| **Air Pollution, Bushfire & Environment** | 122 | 3.2% | 254 (2.3%) | ~920 industrial + ~78 bushfire deaths/yr |
| **Hospitals, Medicare & Mental Health** | **71** | **1.9%** | 183 (1.7%) | A$100B+ public health system |
| **Road Safety & Transport** | **33** | **0.9%** | 314 (2.8%) | **1,306 road deaths / 52,874 YLL/yr** |
| **Gambling, Pokies & Alcohol Harm** | **23** | **0.6%** | 339 (3.1%) | **A$31.5B/yr AU gambling losses** |
| **Foreign Aid, Pacific & Global Health** | **15** | **0.4%** | 92 (0.8%) | **Australia’s highest-leverage QLAR lever (A$135/QLAR)** |

---

### 2. Two Different Lobbying Mechanisms: Fossil Fuel Advocacy vs Gambling Silence

{{chart:hansard-donor-stance}}

Running our local LLM stance classifier on **180 substantive 2026 speeches** directly discussing six major AEC donor sectors turned up a far sharper, more nuanced finding than a simplistic “donors buy speeches” cartoon:

| Donor Sector | AEC Disclosed Receipts* | LLM Pro-Industry Stance | LLM Pro-Reform Stance | Mentions Public/Consumer Harm |
|---|---:|---:|---:|---:|
| **Fossil Fuels & Mining** | **A$12.03M** *(incl. A$4.03M Mining & Energy Union)* | **26.7%** | 66.7% | **16.7% (Lowest)** |
| **Banking, Finance & Insurance** | **A$27.37M** *(Westpac A$6.3M, CBA A$2.6M)* | 10.0% | 76.7% | 46.7% |
| **Big-4 Consulting & Lobbying** | **A$3.95M** *(PwC, KPMG, EY)* | 6.7% | 90.0% | 26.7% |
| **Supermarkets & Retail** | **A$1.28M** *(Wesfarmers A$0.91M)* | 6.7% | 90.0% | 66.7% |
| **Property & Developers** | **A$6.03M** *(incl. A$2.34M CFMEU Construction)* | 3.3% | 70.0% | 43.3% |
| **Gambling, Pokies & Alcohol** | **A$1.40M** *(Tabcorp, Endeavour, Star)* | **0.0%** | **86.7%** | **70.0% (Highest)** |

- **Mechanism 1 — Direct Advocacy (Fossil Fuels & Mining):** Fossil Fuels & Mining receives **2.7× to 8× higher openly Pro-Industry speech share (`26.7%`)** than any other audited sector, alongside heavy Question Time airtime (`8.0%`) and the **lowest public-harm mention rate (`16.7%`)**.
- **Mechanism 2 — Agenda-Setting Silence (Gambling & Pokies):** Almost **zero** federal MPs stand up in Parliament to openly praise pokies or defend betting ads (`0.0%` Pro-Industry; `86.7%` Pro-Reform; `70.0%` cite harm) — **yet gambling gets just `0.6%` (`23` speeches) of Question Time**, stalling legislative action through *non-agenda silence* rather than floor speeches.

Explore the full **Question Time Airtime**, **AEC Sector Receipts**, and **LLM Stance Audit** tables live in the [Hansard × Donors Explorer](/spend/#hansard).

---

### Honest Methodological Caveats
- **Corporate vs Industry-Union Receipts (Explicit Transparency Note):** Our automated AEC sector classifier grouped receipts by industry keyword across all disclosed AEC donors. In two sectors, major affiliated trade unions sit alongside corporations inside the headline sector total: **Mining & Energy Union (`A$4.03M` to Labor)** inside Fossil Fuels & Mining (`A$12.03M`), and **CFMEU Construction (`A$2.34M` to Labor)** inside Property & Developers (`A$6.03M`). Excluding union receipts shifts corporate-only fossil-fuel and developer donations heavily toward a bipartisan/Coalition split — both figures are flagged transparently in the live explorer.
- **2026 Sitting Window:** Transcripts cover `11,048` speeches from `30 June – 26 November 2026` (budget/winter-spring sitting blocks); annual topic shares shift slightly during election campaigns or disaster weeks.
- **Stance Sample Size:** Local LLM stance classification audited `30` randomly sampled speeches per sector (`180` total, `±12–15 pp` sampling margin per sector) and reflects floor rhetoric rather than closed-door committee amendments.
