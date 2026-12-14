---
title: "0 Out of 50 Clean Passes: Auditing Federal ANAO Audits, 12,320 FOI Requests & US$1.66B in Global Aid Grants With Open-Weights AI"
subtitle: "Running local Qwen2.5-14B-Instruct ($0 API cost) across 50 live ANAO performance audits (151 recommendations), 230 GiveWell global health grants (US$1.66B), and 12,320 federal FOI disclosure requests exposes systemic governance failures — and why 58% of top charity grants still flag weak evidence."
date: "2026-12-15"
desk: "Spending"
desk_href: "/spend/#anao-foi"
read_time: "7 min read"
kicker: "Open-Weights AI Document Audit · 50 ANAO Audits · 12,320 FOIs · 230 GiveWell Grants"
sources: "Australian National Audit Office (ANAO) Performance Audits (Jun 2025 – Dec 2026, 50 live reports) · Federal FOI Disclosure Logs (12,320 requests) · GiveWell Grant Pages (230 grants, US$1.66B) · Local Qwen2.5-14B-Instruct & BAAI/bge-small ($0 API cost)"
hero_image: "/assets/desk-spend-banner.jpg"
hero_alt: "Woodcut editorial illustration of government audit seals, redaction stamps, and archival shelves"
lead_stat_label: "Clean 'Effective' ANAO Verdicts"
lead_stat_value: "0 / 50 Audits · 151 Recs"
lead_stat_sub: "32 Partly Effective, 17 Largely Effective, 1 Ineffective — 54% cite Governance & Oversight failures; meanwhile 57.8% of US$1.66B in GiveWell grants cite Weak Evidence as their #1 risk."
---

Governments and major philanthropic funders publish thousands of dense audit reports, disclosure logs, and grant write-ups that almost no citizen has time to read side by side. To test what **open-weights AI (`Qwen2.5-14B-Instruct`, 4-bit quantized on a single GPU at `$0` API cost, `100.0%` valid structured JSON)** can extract across messy public-interest records, we audited three live corpuses at once:

1. **50 consecutive live Australian National Audit Office (ANAO) performance audits** (`June 2025 – December 2026`),
2. **12,320 federal Freedom of Information (FOI) disclosure log requests** semantically clustered with `BAAI/bge-small-en-v1.5`, and
3. **230 GiveWell global health & poverty grant pages (`US$1.66 billion`)** to compare domestic public-sector accountability against the world’s most rigorous philanthropy evaluator.

{{chart:anao-verdicts-failures}}

---

### 1. ANAO Performance Audits: 0 Out of 50 Clean “Effective” Verdicts

Across the **50 most recent ANAO performance audits** published through December 2026, the Auditor-General issued **151 formal recommendations** — and **zero** unqualified “Effective” verdicts:

- **32 Audits (`64%`) — Partly Effective:** Including **Treasury’s Design & Delivery of the Housing Australia Future Fund (HAFF)** (*“lacks key controls and management disciplines”*), **Administration of the FOI Act 1982** (*“often delay responses and fail to fully disclose documents”*), **Defence’s Collins Class Submarines LOTE, Land 400 Phase 3, Canberra Class LHDs & Munitions Supply**, **DFAT’s A$393.4M Overseas Missions Security Program (`8` recs)**, **Department of Education’s A$5.0B NCRIS**, **Services Australia Age Pension & Privacy**, and **NDIS Quality & Safeguards Commission**.
- **17 Audits (`34%`) — Largely Effective:** Including **Services Australia Child Support Debt Recovery**, **DHDA AI & Medicare Integrity**, **DCCEEW Urban Rivers (`A$200M`)**, **Snowy 2.0 Reset**, and **A$3.0B Onshore Vaccine Manufacturing**.
- **1 Audit (`2%`) — Ineffective:** **Department of Home Affairs — Settlement Engagement and Transition Support Program (`FY 2025–26 #28`)**, where ANAO concluded management failures led to poor oversight, low compliance, and ineffective service delivery.
- **#1 Recurring Failure Mode (`54%` of all audits):** **Governance & Oversight (`27` of `50` audits)**, far ahead of **Procurement & Contracting (`7`)**, **Service Delivery & Delays (`5`)**, and **Financial / Value for Money (`4`)**.

---

### 2. What Australians Actually File 12,320 Federal FOIs About

Semantically clustering **12,320 real federal FOI disclosure-log entries** reveals where public scrutiny concentrates:

| Semantic FOI Theme (12,320 Federal Requests) | Requests | Share | Documents Released | Top Agencies |
|---|---:|---:|---:|---|
| **Tax, ATO & Corporate Compliance** | **2,502** | **20.3%** | 4,785 | Treasury, AGD |
| **Environment, Climate & Energy** | **1,755** | **14.2%** | 2,134 | DCCEEW, DAFF |
| **Ministerial Diaries, Briefings & Lobbying** | **1,709** | **13.9%** | 2,480 | Infrastructure, DISR |
| **Welfare, Robodebt & NDIS** | **1,617** | **13.1%** | 2,537 | DSS, DHDA |
| **Foreign Affairs, Aid & Diplomacy** | **1,140** | **9.3%** | 1,372 | DFAT |
| **Defence, AUKUS & National Security** | 770 | 6.2% | 1,238 | Defence |
| **Housing, Infrastructure & Transport** | 722 | 5.9% | 1,315 | Infrastructure |
| **Policing, AFP & Law Enforcement** | 692 | 5.6% | 826 | AFP, NIAA |

---

### 3. Global Aid Benchmark: Even GiveWell’s US$1.66B Portfolio Flags Weak Evidence 58% of the Time

{{chart:givewell-risks-evidence}}

Parsing all **230 GiveWell grant pages (`US$1,657.3M` total; median `12.0× cash` across `75` modelled grants)** provides a striking mirror for Australian government evaluation:

- **Only `17.4%` (`40/230`) of GiveWell grants are backed by High (RCT-level) evidence** — `47.4%` (`109/230`) rely on **Medium / quasi-experimental** evidence and `32.2%` (`74/230`) are **Low / exploratory**.
- **`57.8%` (`133/230`) explicitly list “Weak Evidence / Uncertain Effect Size” as their #1 risk**, ahead of **Implementation / Government Capacity (`17.0%`, `39/230`)** and **Counterfactual / Fungibility (`9.1%`, `21/230`)**.
- **The Accountability Lesson:** Unlike most Commonwealth grant programs — where ANAO repeatedly finds agencies didn’t even measure outcomes — GiveWell publishes its exact uncertainty, counterfactual assumptions, and failure risks upfront on every grant. Adopting even half that transparency across Australia’s **A$5.03B DFAT aid budget** and **A$100B+ domestic grants** would close the single biggest governance gap ANAO documents year after year.

Search all **50 ANAO performance audits** and **12,320 FOI themes** live in the [ANAO Audits & FOI Explorer](/spend/#anao-foi).

---

### Honest Methodological Caveats
- **ANAO Selection Bias:** The Auditor-General intentionally selects high-risk, high-value, or troubled Commonwealth programs to audit (`50` reports/year out of hundreds of federal programs) — so `0/50` clean “Effective” verdicts reflects risk-targeted auditing rather than a random sample of all government operations.
- **GiveWell Grant Mix:** The `230` GiveWell grant pages include research, scoping, pilot, and exit grants alongside massive multi-year Top-Charity scale-ups (such as AMF’s `US$276M` DRC bed-net grant); dollar-weighted RCT share is much higher than grant-count share (`Malaria` alone accounts for `US$848M` of `US$1.66B`).
- **Automated LLM Extraction:** Structured fields were extracted by `Qwen2.5-14B-Instruct` (`100%` JSON schema compliance) directly from official ANAO conclusions and GiveWell grant pages; every ANAO row in the live explorer links directly to the primary `anao.gov.au` report for independent verification.
