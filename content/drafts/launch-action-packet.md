# Public Figures & `impactverse` — Pete's Launch-Day Action Packet

Everything technical is built, verified, and live on **[publicfigures.com.au](https://publicfigures.com.au/)** (**35 Dispatches · 47 production pages · 29 automated R2 feeds · 25 Golden Wattle `1200×675` OG social cards · adaptive light/dark Golden Wattle favicons · Watchdog Magpie footer seal · 0 console errors**).

> **New Wave 6–8 Flagship GPU Dispatches (Dispatches 29–35 — Live R2 Feeds & Explorers):**
> - **Dispatch 29 (`/environment/#heat`):** *+3.3°C Hotter, 26pp Less Shade: Satellite Audit of Australia’s Urban Heat Divide* (50 Landsat 8/9 scenes × 1,128 SA2s · 134 Double-Jeopardy EDs)
> - **Dispatch 30 (`/environment/#bushfire`):** *Bushfire Smoke vs Industrial Coal: 11 Years of NASA Satellites Show Chronic Pollution Kills 11.8× More Australians* (920/yr coal/smelters vs 78/yr smoke · 2.62M WUI insurance cliff)
> - **Dispatch 31 (`/environment/#methane`):** *58 Super-Emitters From Space: Australian Coal Mines & LNG Emit 36.9 Mt CO₂e/yr of Satellite-Tracked Methane* (4,798 Carbon Mapper plumes · 11.5×–29× QLARs/$1k vs home batteries)
> - **Dispatch 32 (`/housing/#ghost`):** *Ghost Housing Approvals From Space: Auditing 25,901 Approved NSW Dwellings With 10m Sentinel-2 Vision*
> - **Dispatch 33 (`/spend/#hansard`):** *33% Partisan Sparring, 0.4% Foreign Aid: Auditing 11,048 Federal Hansard Speeches Against AEC Donors & QLAR Impact*
> - **Dispatch 34 (`/spend/#anao-foi`):** *0 Out of 50 Clean Passes: Auditing Federal ANAO Audits, 12,320 FOI Requests & US$1.66B in Global Aid Grants With Open-Weights AI*
> - **Dispatch 35 (`/environment/#flood`):** *3.48M in the Climate Uninsurability Cliff: 37-Yr JRC Satellite Floodplains × MODIS Bushfire × Landsat Urban Heat*

This packet holds every human action ready for you to review, tweak in your own voice, and fire when ready.

---

## 1. Domain, Email & Autopilot Status (All Live!)

- **Domain & SSL:** Both [publicfigures.com.au](https://publicfigures.com.au/) and [www.publicfigures.com.au](https://www.publicfigures.com.au/) are live (`HTTP 200`, Cloudflare SSL active, proxied CNAMEs active).
- **Email Routing & Auth:** `hello@publicfigures.com.au` forwards cleanly to `pete.owen1@hotmail.co.uk` (`MX`, `DKIM`, `SPF`, and `_dmarc` verified active).
- **Social Handles:** `@publicfiguresau` claimed on X & Instagram (`ABN 12 492 339 317`).
- **Autopilot Cron Status (All Live Feeds):**
  - `ausenv` (`weekly_env.yaml`, Mondays 08:00 UTC): NPI, NSW & National Schools, CER NGER Corporate Carbon × ATO, CER Solar PV & Home Batteries.
  - `aushealth` (`monthly_medicare_bulk_billing.yaml`, 2nd of month 07:00 UTC + `weekly_health.yaml`): AIHW Hospitals, Medicare GP Bulk Billing, NDIS, Council Squeeze, PBS Drugs, NSW BOCSAR & VIC CSA Family Violence, BITRE Road Deaths, and 12-register `local_wellbeing_dossier_v5.json`.
  - `ausspend` (`daily_spend.yaml` + `monthly_charities_tax.yaml`, 1st of month 06:00 UTC): AusTender/AEC, ACNC Charities, ATO DGR & Corporate Tax, DFAT IATI Aid, VIC Pokies, IPEA MP Expenses, DSS Welfare, 29-Country Global Perspective, Australia × 13 Pacific Neighbours, and APRA MySuper.

---

## 2. Five-Day Launch Posting Calendar (X / LinkedIn / Bluesky / Substack Notes)

Every full drafted thread is in `content/drafts/publicfigures-launch-threads.md`, and every link now auto-unfurls with a bespoke `1200×675` editorial card (you can also attach the matching `src/assets/og/og-dispatch-*.jpg` image directly for maximum X engagement):

- **Day 1 (Flagship Pocketbook Hook — Highest Viral Potential):** **Thread 26** — *A$4.84B in 16 Months: Who Captured Australia's Home Battery Boom?*
  - Link: `https://publicfigures.com.au/cost/#solar` · Dispatch: `/dispatches/australia-solar-battery-rebate-divide-2026/`
- **Day 2 (Interactive Viral Tool):** **Thread 25** — *Where Your ATO Tax Goes — & Your Personal QLAR Impact Multiplier (FY25–26 Stage 3 Calculator)*
  - Link: `https://publicfigures.com.au/impact/#my-impact` · Dispatch: `/dispatches/australian-do-good-playbook-qlar-2026/`
- **Day 3 (Accountability Bombshell):** **Thread 24** — *41% of Big-Corporate Carbon Pays A$0 Tax (CER NGER 2024–25 × ATO exact ABN join)*
  - Link: `https://publicfigures.com.au/environment/#carbon` · Dispatch: `/dispatches/australia-corporate-carbon-tax-global-footprint-2025/`
- **Day 4 (Everyone's Pocketbook):** **Thread 28** — *A$1.33 Trillion in Default Super: 80% of MySuper Funds Trail a Simple Index (APRA Aug 2026)*
  - Link: `https://publicfigures.com.au/cost/#super` · Dispatch: `/dispatches/australia-mysuper-fees-performance-apra-2026/`
- **Day 5 (Local & Regional Impact):** **My Local Record (`/local/`)** + **Thread 27** (*28.8× Their Carbon, 3.5% Basic Health: Australia × 13 Pacific Neighbours*)
  - Links: `https://publicfigures.com.au/local/` & `https://publicfigures.com.au/impact/#pacific`

---

## 3. Ready-to-Send Journalist & Data-Editor Pitch Emails

*(Keep them short, dry, link directly to live data, and include honest caveats — data journalists immediately trust that tone.)*

### Pitch A — RenewEconomy / Energy Journalists (Dispatch 26: A$4.84B Home Battery Boom)
**Subject:** Data tip: CER postcode join shows A$4.84B in Cheaper Home Batteries STCs — 3.5× gap between detached homeowners & renters

Hi [Name],

I just finished an open-data cross-join of the Clean Energy Regulator's postcode battery & STC records (Jul 2025 – Oct 2026) against ABS SEIFA Economic Resources (IER) and ATO postcode incomes across 2,121 postcodes, and thought the numbers might be useful for your coverage of the Cheaper Home Batteries Program:

- **582,649 subsidised batteries (16.24 GWh, avg 27.9 kWh)** across **127.5M validated STCs (~A$4.84B at A$38/STC, ~A$8,314/battery)** in 16 months.
- **3.53× per-capita subsidy divide by ABS Economic Resources (ρ = +0.470):** IER Decile 10 detached-homeowner postcodes received **A$343/resident (A$792M)** vs **A$97/resident (A$257M)** in Decile 1 (highest renters/apartments). Top 2 deciles captured **29.3% (A$1.41B)** vs **11.4%** for the bottom 2.
- **Top single postcode:** `2765` (Riverstone / Marsden Park / Box Hill, NSW — IER D10) collected **A$51.94M** across 4,691 batteries. Interestingly, raw income vs solar is actually negative (ρ = −0.359) because CBD apartment towers lack roofs while outer-ring mortgage belts (Tarneit `3029`, A$45.9M; Liverpool `2170`, A$23.4M) surged too — showing tenure/roof access is the real dividing line.

Live searchable postcode explorer + full methodology & caveats (incl. 2021 population denominator note for greenfield growth areas):
https://publicfigures.com.au/cost/#solar
https://publicfigures.com.au/dispatches/australia-solar-battery-rebate-divide-2026/

Happy to share the clean CSV/JSON or run any state/electorate cut if useful.

Cheers,
Pete Owen

---

### Pitch B — Guardian Australia Data / ABC News Verify (Dispatch 24: CER NGER × ATO Tax + Dispatch 23: BITRE Road Trauma)
**Subject:** Open data tool: Exact ABN join of CER NGER 2024–25 corporate emissions × ATO corporate tax (plus 519-council local lookup)

Hi [Name],

I've built a free, ad-free Australian public-data register called **Public Figures** (`https://publicfigures.com.au/`) that cross-links 22 official government releases (FOI disclosure logs, AIHW hospitals, BITRE road deaths, NSW BOCSAR / VIC CSA family violence, CER NGER, ATO corporate tax, DFAT IATI, APRA MySuper, DSS welfare).

Two recent cross-joins that might interest your desk:
1. **CER NGER 2024–25 × ATO Corporate Tax (exact 11-digit ABN join across 398 corporations):** 99 matched firms paying **A$0 ATO corporate tax** emitted **93.3 Mt Scope 1 CO₂ (41.0% of matched corporate emissions)** — led by AGL Energy (30.4 Mt, A$0 due to legal write-downs/losses) and EnergyAustralia (17.6 Mt, A$0), alongside multi-billion taxpayers like Chevron (A$2.91B) and Woodside (A$1.06B). Total 398-firm Scope 1 (`294.6 Mt`) equals the annual CO₂ of **1.05 billion low-income citizens**. Explorer: https://publicfigures.com.au/environment/#carbon
2. **My Local Record (519 councils × 12 registers):** Interactive lookup & side-by-side comparison linking ABS SEIFA, nearest hospital ED wait, GP bulk billing, NDIS utilisation, DSS Rent Assistance, BITRE road trauma, NSW/VIC family violence, schools within 10 km of NPI polluters, and CER home batteries: https://publicfigures.com.au/local/

All pipelines are reproducible from primary agency files with caveats noted upfront. Feel free to use or cite anything directly.

Cheers,
Pete Owen

---

### Pitch C — Australian Personal Finance / Superannuation Editors (Dispatch 28: APRA Aug 2026 MySuper)
**Subject:** APRA Aug 2026 MySuper audit: 37 of 46 funds trailed simple index over 10 yrs; 3.53M accounts in negative-margin funds

Hi [Name],

I parsed APRA's August 2026 Comprehensive Product Performance Package (all 50 MySuper funds, A$1.33T, 15.89M accounts, ~A$11.16B/yr in fees) into an ad-free, commission-free comparison table (`https://publicfigures.com.au/cost/#super`):

- **80.4% (37 of 46)** of MySuper funds trailed APRA's passive Simple Reference Portfolio over 10 years.
- **3.53M accounts (A$250.3B)** sit in 15 funds with a negative Performance Test margin (`< 0 bps`), including BUSSQ's statutory Fail (`−52.2 bps`).
- **Nuanced fee trap:** Hostplus charges the highest A$50k fee (`A$655/yr` vs Vanguard `A$245/yr`) yet still posted `8.70% p.a.` net (`+79 bps` margin) — whereas Australian Ethical (`A$595`, `6.99%`), First Super (`A$560`, `7.25%`), Prime Super (`A$505`, `7.00%`), and MLC (`A$500`, `7.29%`) charged top-tier fees alongside bottom-quartile net returns.

Full write-up (with explicit lifecycle growth-allocation caveats): https://publicfigures.com.au/dispatches/australia-mysuper-fees-performance-apra-2026/

Cheers,
Pete Owen

---

### Pitch D - Climate / Health Desks (Dispatch 30: Bushfire Smoke vs Industrial Coal 11.8x + Dispatch 29: Urban Heat)
**Subject:** Data tip: 11 years of NASA satellites show chronic industrial pollution kills ~11.8x more Australians/yr than bushfire smoke

Hi [Name],

I ran an 11-year NASA MODIS burned-area audit across Australia (1,216 scenes, 2015-2025) calibrated to the MJA 2020 Black Summer mortality anchor (417 deaths) and compared it side-by-side against our NPI industrial coal and smelter PM2.5 mortality model. Across 2015-2025, bushfire smoke averages ~78 premature deaths/yr (49/yr outside Black Summer), compared to ~920 premature deaths every single year from industrial coal and smelters (NSW 524 vs 36, VIC 185 vs 5, QLD 138 vs 18). On the property side, 298 high-risk WUI suburbs (2.62M residents) skew disadvantaged (44% in SEIFA Deciles 1-3).

I also processed 50 Landsat 8/9 summer thermal scenes across Australia's five biggest cities (1,128 suburbs) showing a +3.3C heat gap and -26.4pp canopy gap between SEIFA D1 and D10 that holds after controlling for coastal distance in Adelaide, Sydney, Melbourne, and Perth. Both interactive suburb tables and caveats are up here if useful: https://publicfigures.com.au/environment/#bushfire and https://publicfigures.com.au/environment/#heat

Let me know if you want the clean CSV/JSON or any state cuts.

Cheers,
Pete

---

### Pitch E - Energy / Resources Desks (Dispatch 31: 58 Australian Satellite Methane Super-Emitters)
**Subject:** Data tip: 58 Australian methane super-emitters clustered from Carbon Mapper satellite plumes (36.9 Mt CO2e/yr at GWP20)

Hi [Name],

I clustered all 295 Australian pure-CH4 satellite plumes from Carbon Mapper (out of 4,798 global plumes) into 58 persistent super-emitter sites. Conservatively annualised, those 58 clusters total 12.76 Mt CO2e/yr on GWP100 (36.92 Mt/yr on 20-year GWP20), with 75% coming from NSW and QLD coal mines led by Appin/Illawarra (979 kt/yr GWP100), Mandalong (1.28 Mt/yr across two clusters), Hunter Valley (max single plume 11,336 kg/hr), and Bowen Basin (1.69 Mt/yr), plus Pilbara/Gorgon LNG (735 kt/yr).

Using IEA abatement costs, plugging coal-mine and O&G methane leaks delivers 11.5x to 29x more QLARs per dollar than Australia's uncapped home battery rebate. Live searchable table with coordinates and persistence caveats is up here: https://publicfigures.com.au/environment/#methane

Happy to flick over the underlying cluster table if useful.

Cheers,
Pete

---

### Pitch F - GiveWell Malaria Team (Cover Email Ready to Send)
Full technical note already drafted at `C:\dev\impactverse\analysis\malaria-seasonality\briefing-note-givewell.md` (with 3 verified PNG charts attached). Just review, attach the 3 PNGs listed at the top of that file, and send to Alex Cohen / `info@givewell.org`.

---

## 4. Ready-to-Review EA Forum / Effective Altruism Australia Post Draft

**Title:** *Public Figures: An Australian Public-Data Almanac + Interactive QLAR Ledger, Stage 3 Tax Calculator, and Pacific Aid Audit*

**Draft Body (edit into your own voice before posting):**

Over the past few weeks I've been building **Public Figures** (https://publicfigures.com.au/) — an ad-free, open-source Australian public-data register combining **22 automated government feeds** with an **Effective Altruism / human-wellbeing lens**.

The core motivation was simple: most Australian public-policy debates stay trapped in single-agency silos (and ignore the rest of the world), while EA discussions can sometimes feel disconnected from concrete domestic policy and local data. I wanted one place where an everyday Australian could check their local hospital ED wait time *and* immediately see how Australia's foreign aid, corporate carbon, and personal giving stack up globally on the exact same human-welfare metric.

Four tools/investigations that may be most useful to the EA community:

1. **Interactive QLAR Issue Ledger (`/impact/`):** Ranks 43 global, Australian domestic, and frontier issues using **Quality-Adjusted Life-Years above Replacement (QLAR)** — combining premature mortality, illness/severe agony, and material deprivation — with live moral-weight sliders, `Global Only` vs `+ Australia Domestic` scope toggles, and quantitative Importance / Neglectedness / Tractability (INT) scoring.
2. **Interactive FY 2025–26 Stage 3 ATO Tax & Personal QLAR Calculator (`/impact/#my-impact`):** Enter any Australian taxable income and annual donation to see:
   - Exact federal tax breakdown across Welfare, Health, Defence, NDIS, vs **DFAT direct basic health (`A$9.21/yr` on a `A$100k` salary — just `0.0404%` of federal outlays)**.
   - Exact net out-of-pocket donation cost after **ATO DGR deductibility** (`A$680` net for a `A$1,000` gift at 32% marginal rate) and tangible AMF/GiveWell-tier equivalents (`~A$135/QLAR` vs `~A$55,000/QLAR` at Australia's domestic health margin).
3. **Australia × 13 Pacific Neighbours Climate, Health & Cyclone Trigger Audit (`/impact/#pacific` & Dispatch 27):**
   - Cross-links **DFAT's FY 2024–25 IATI XML (`A$2.17B` Pacific aid)** against Global Carbon Project emissions and UN/WHO mortality gaps: Australia emits **28.8× more CO₂** than all 13 neighbouring Pacific nations combined (AGL Energy alone = `2.36×`), while DFAT's `A$1.60B` bilateral Pacific aid spends **21.8% (`A$349M`) on governance/policing vs 3.5% (`A$55.8M`) on direct basic health** (`1.9%` in PNG where U5 mortality is `39.4/1,000` vs AU `3.6`).
   - Integrates our `impactverse` South Pacific Parametric Cyclone Trigger study (`422` storm passes, 2004–2026): legacy wind-only Cat-in-a-Box contracts missed **50% of real disasters** and coarse city maps missed **73.3% of outer-island disasters** (`115k` exposed in Fiji Cyclone Bina; `89k` in Vanuatu Cyclone Lola). Upgrading to **1 km WorldPop + Day-1 NASA IMERG rainfall** cuts missed disasters to **33–37%** (`+US$20M` redirected into real emergencies at zero extra premium).
4. **The Australian Do-Good Playbook (Dispatch 25):** Synthesises all 28 investigations into 10 concrete domestic & global levers (`+1.4M–5.0M QLARs/yr`), alongside a companion PyTorch GPU portfolio study (`impactverse` Wave 5A/5B) auditing tail-safe CVaR-10% allocation across global health, AU coal retirement, Vision Zero highways, and Australia's A$4.84B home battery program.

Would genuinely love feedback, critiques of the QLAR / INT assumptions, or ideas for other high-leverage Australian × global data joins!

---

## 5. GiveWell Malaria Briefing Note — 2-Minute Review Checklist Before Sending

Your full email draft is already sitting ready at:
`C:\dev\impactverse\analysis\malaria-seasonality\briefing-note-givewell.md`

**Before hitting Send to Alex Cohen / GiveWell Malaria team (`info@givewell.org` fallback):**
1. **Attach the 3 verified charts** listed at the top of `briefing-note-givewell.md`:
   - `C:\dev\impactverse\analysis\malaria-seasonality\output\01_givewell_smc_seasonality_audit.png`
   - `C:\dev\impactverse\analysis\malaria-seasonality\output\02_marginal_5th_cycle_roi.png`
   - `C:\dev\impactverse\analysis\malaria-scaleup-curve\output\02_malaria_vaccine_and_3intervention_curve.png`
2. **Optional 1-sentence P.S. from our Wave 1 `B1` subnational raster audit (you can also attach `03_map_subnational_nigeria_drc_b1.png`):**
   > *"P.S. Using the August 2025 MAP 5 km Pf mortality rasters across all 37 Nigeria states and 26 DRC provinces, subnational province-ranked ITN targeting averages `21.0×` vs `15.3×` flat national (`+37.5%` more lives saved per dollar on a $250M wave, driven by a 5.0× DRC spread and 2.5× Nigeria spread) — happy to share that breakdown too if helpful."*
3. **Quick double-check you may want to glance at:**
   - Do you want to mention `"Following up on our earlier AMF mortality-source check"` (line 10 of `briefing-note-givewell.md`) — only keep that phrase if you actually emailed them earlier; otherwise change line 10 to `"Hi Alex & Malaria team, I ran an independent climate check..."`!
