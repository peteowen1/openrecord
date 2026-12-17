---
title: "Inside 18,077 Federal FOI PDFs: Which Commonwealth Agencies Black Out the Most?"
subtitle: "A direct full-text and open-weights GPU audit of 1,720 federal disclosure log PDFs across 29 major agencies — mapping every statutory exemption clause from Section 22 to Cabinet secrecy."
kicker: "Dispatch 52 · Federal FOI PDFs × Open-Weights GPU Audit"
date: "17 December 2026"
read_time: "7 min read"
theme: "theme-foi"
banner: "/assets/desk-foi-banner.jpg"
kpi1_k: "PDFs Citing Exemptions"
kpi1_v: "55.6%"
kpi1_sub: "Across 1,720 text-rich federal PDFs"
kpi2_k: "Most-Used Exemption"
kpi2_v: "s22 (41.5%)"
kpi2_sub: "Irrelevant / out-of-scope deletions"
kpi3_k: "Highest Agency Rate"
kpi3_v: "Industry 90.0%"
kpi3_sub: "23.3% commercial (s47G) · 20.0% s47C"
kpi4_k: "Deep GPU Disclosures"
kpi4_v: "212 PDFs"
kpi4_sub: "Qwen2.5-7B ($0 API) · 56 high-PI"
---

When Australian journalists, researchers, or citizens talk about federal Freedom of Information secrecy, they usually cite the **OAIC headline refusal rate** — the share of requests rejected outright before a single page is released.

What almost nobody measures at scale is **what happens inside the PDFs agencies actually release**.

Drawing on the [FOI Commons](https://publicfigures.com.au/foi/) archive of **18,077 downloaded Commonwealth disclosure log PDFs across 83 agencies**, we sampled **1,720 deduplicated text-rich disclosure PDFs across 29 major agencies** (up to 60 per agency) to audit every statutory *Freedom of Information Act 1982* exemption marker directly from the released text — then ran an open-weights GPU model (`Qwen/Qwen2.5-7B-Instruct` on Colab T4, **$0 API cost**) over the richest multi-agency disclosures to classify redaction severity, extract dollar figures, and summarise plain-English findings.

> **The headline finding:** Even among documents that Commonwealth agencies chose to **release publicly on their disclosure logs**, **55.6%** (`957` of `1,720` PDFs) still cite at least one statutory exemption clause — led by **Department of Industry, Science & Resources (90.0%)**, **Director of National Parks (86.7%)**, **DCCEEW (85.0%)**, **ARENA (83.3%)**, and **Agriculture (83.3%)**.

{{chart:foi-exemptions-audit}}

## 1. The Statutory Exemption Playbook: What Clauses Agencies Actually Reach For

Across `1,720` text-rich federal FOI disclosure PDFs, agencies overwhelmingly rely on three broad workhorse clauses — while high-profile exemptions like Cabinet secrecy (`s34`) and National Security (`s33`) concentrate tightly inside specific departments:

| FOI Act 1982 Section | Plain-English Meaning | Audited PDFs Citing | Share of Corpus |
| :--- | :--- | :---: | :---: |
| **`s22`** | Irrelevant / out-of-scope deletions | 714 | **41.5%** |
| **`s47F`** | Personal privacy (names, emails, phone numbers) | 369 | **21.5%** |
| **`s47E`** | Agency operations, audits & management | 231 | **13.4%** |
| **`s47C`** | Deliberative processes (internal policy advice) | 119 | **6.9%** |
| **`s47G`** | Business & commercial affairs | 89 | **5.2%** |
| **`s33`** | National security, defence & foreign relations | 79 | **4.6%** |
| **`s42`** | Legal professional privilege | 36 | **2.1%** |
| **`s45`** | Material obtained in confidence | 35 | **2.0%** |
| **`s47`** | Trade secrets & commercial value | 33 | **1.9%** |
| **`s37`** | Law enforcement & public safety | 31 | **1.8%** |
| **`s34`** | Cabinet documents (absolute exemption) | 23 | **1.3%** |

Two patterns stand out immediately:

1. **`s22` ("irrelevant material") is the quiet default blackout tool:** Appearing in **41.5%** of all text-rich disclosure PDFs, `s22` lets agencies strip out surrounding paragraphs, emails, or briefing context without having to pass a public-interest balancing test.
2. **Policy & commercial secrecy clusters heavily in economic portfolios:** Combined, `s47C` (deliberative internal advice, `6.9%`) and `s47G`/`s47` (commercial/business affairs, `5.2%`/`1.9%`) appear far more often in industry, climate, and trade portfolios than in service-delivery agencies.

## 2. The 29-Agency Secrecy League Table

Because we drew a balanced stratified sample (up to 60 text-rich PDFs per agency), we can compare departments directly on an apples-to-apples basis — without letting huge-volume agencies like ANAO (`3,046` PDFs) or Treasury (`2,015` PDFs) swamp the national average:

| Commonwealth Agency | Archive PDFs | Any Exemption % | `s47C` Delib % | `s47G` Comm % | `s33` Sec % | Heavy Redact (GPU) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dept of Industry, Science & Resources** | 614 | **90.0%** | **20.0%** | **23.3%** | 8.3% | **25.0%** |
| **Director of National Parks** | 888 | **86.7%** | 16.7% | 8.3% | 5.0% | 0.0% |
| **Dept of Climate Change & Energy (DCCEEW)** | 889 | **85.0%** | 16.7% | 11.7% | 5.0% | 0.0% |
| **ARENA (Renewable Energy Agency)** | 889 | **83.3%** | 8.3% | 8.3% | 3.3% | 18.8% |
| **Dept of Agriculture, Fisheries & Forestry** | 783 | **83.3%** | 10.0% | 8.3% | 8.3% | 14.3% |
| **Dept of Foreign Affairs & Trade (DFAT)** | 740 | **78.3%** | 15.0% | 13.3% | **35.0%** | **25.0%** |
| **Department of the Treasury** | 2,015 | **76.7%** | 5.0% | 5.0% | 1.7% | 20.0% |
| **Department of Defence** | 459 | **75.0%** | 10.0% | 3.3% | 15.0% | 0.0% |
| **Australian National Audit Office (ANAO)** | 3,046 | **73.3%** | 8.3% | 5.0% | 1.7% | **30.0%** |
| **Australian Public Service Commission (APSC)** | 100 | **71.6%** | 8.1% | 5.4% | 3.3% | 0.0% |
| **Dept of Health & Aged Care** | 1,248 | 66.7% | 6.7% | 16.7% | 3.3% | 0.0% |
| **AUSTRAC (Financial Intelligence)** | 72 | 60.0% | 8.3% | 16.7% | 5.0% | **44.4%** |
| **Reserve Bank of Australia (RBA)** | 220 | 8.3% | 0.0% | 3.3% | 1.7% | 0.0% |
| **NOPSEMA (Offshore Petroleum)** | 851 | 3.3% | 0.0% | 1.7% | 1.7% | 0.0% |

*Honest methodological caveat:* Agencies like RBA (`8.3%`) and NOPSEMA (`3.3%`) appear much lower partly because they publish clean statistical tables, data annexes, or technical safety schedules separately from decision letters — whereas portfolios like Industry (`90.0%`), DCCEEW (`85.0%`), and DFAT (`78.3%`) embed redaction stamps directly across every released ministerial brief and email chain.

## 3. What the Open-Weights GPU Audit Surfaced Inside the Disclosures

Across `212` richly parsed multi-agency disclosures audited via `Qwen/Qwen2.5-7B-Instruct` (`13.2%` rated **Heavy redaction**, `56` flagged **High Public Interest ≥ 4/5**), plus regex financial extraction across all `1,720` PDFs (`324` PDFs citing dollar figures · `68` naming Big-4 or major consulting firms):

- **Department of Education (`HELP Receivables`):** Internal estimates putting 2024–25 HELP student debt receivables at **A$54.25 billion**, materially higher than prior budget trajectories.
- **Department of the Treasury (`Illicit Tobacco Market Analysis`):** Internal revenue-loss modelling estimating illicit tobacco costs the Commonwealth **A$1.91 billion** in forgone excise revenue.
- **AUSTRAC (`Budget Overrun & Staff Changes`, Heavily Redacted):** Workplace consultation documents triggered by a projected **A$3.8 million** salary-driven budget overspend.
- **Department of Employment & Workplace Relations (`Jobs Summit Measures`, `s34` Cabinet):** Heavily redacted policy design documents covering **A$1.2 billion** in Jobs Summit measures.
- **ARENA (`ERF Method Priorities`, Heavily Redacted):** Prioritisation briefings covering Direct Air Capture and Carbon Capture/Enhanced Oil Recovery with key technical evaluations blacked out under `s22`.
- **Australian Public Service Commission (`Robodebt Code of Conduct Update`):** Status briefings tracking **16 referrals** for Robodebt code-of-conduct breaches, including 7 current public servants facing final determinations.
- **Defence & Security / Privacy Categories Lead Heavy Redactions:** Among GPU-audited disclosures, **Privacy & Admin (28.0%)**, **Defence & Security (27.3%)**, and **Governance & Policy (21.4%)** recorded the highest rates of heavy redaction, compared to **9.3%** in Budget & Tax and **7.4%** in Climate & Energy.

## Explore Every Agency, Exemption & Audited Disclosure Live

- **[Search all 29 agencies, 11 statutory exemptions & 212 deep-audited FOI PDFs](/foi/#foi-pdfs)** on Desk 01 (FOI & Audits)
- **[Compare agency FOI refusal rates against AusTender blowouts](/crosslinks/#secrecy)** on Desk 08 (Cross-Links)
- **[Browse 5,723 verified statistical CSV tables extracted from FOI PDFs](/foi/#datasets)**
