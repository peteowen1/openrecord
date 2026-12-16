# EA Forum Cross-Post Draft (In Pete's Voice — Ready to Review & Post)

**Suggested Title:** `2.57B Farmed Animals in Australia & the Break-Even Moral Weight Frontier vs GiveWell AMF (Interactive Simulator + ABS/ABARES Audit)`

**Target:** Effective Altruism Forum (`forum.effectivealtruism.org`) · Tags: `Animal welfare`, `Cost-effectiveness`, `Moral weights`, `Effective altruism in Australia`, `Data visualization`

---

```text
I've been building Public Figures (https://publicfigures.com.au/), an open-source Australian public-data almanac that puts domestic government datasets and global philanthropy on a single wellbeing yardstick (QLAR - Quality-Adjusted Life-Years above Replacement).

Over the last few days I put together a quantitative bridge between Australian farm-animal headcounts, real-world corporate cage-free pledge compliance, and GiveWell's Against Malaria Foundation (AMF) 10x cash bar. Rather than arguing for one set of moral weights, the goal was to solve for the exact break-even moral weight (w*) and let people slide their own priors interactively.

### 1. What ABS Counts vs What Tonnage Hides (~2.57B Animals/Yr in Australia)

Pulling live ABS Livestock Products slaughter records (2025-Q4 to 2026-Q3), Australia slaughters 830.6M land animals per year - and 94.6% (785.7M) are meat chickens (followed by 21.8M lambs, 9.6M cattle, 7.4M sheep, 5.8M pigs, and 0.4M calves).

Because ABARES reports fisheries and aquaculture only in tonnes, aquatic animals never show up in headcount tables. Converting ABARES tonnage with species harvest-weight distributions via Monte Carlo gives:
- Wild + farmed prawns: ~1,450M/yr (P10-P90: 1,190M-1,771M)
- Wild + farmed finfish: ~292.5M/yr (P10-P90: 184M-472M, incl. ~19.0M Tasmanian salmonids)

Roughly 1.74 billion individual aquatic animals per year sit hidden behind tonnage stats alone.

### 2. Empirical Cage-Free Pledge Survival (22 AU/NZ & APAC Firms)

A common critique of animal welfare CEAs is assuming corporate pledges deliver 100% on time. Auditing 22 retail, QSR, hotel, and catering commitments across Australia/NZ (n=12) and broader APAC (n=10):
- AU/NZ (12 firms): 87.2% average 2025 progress, 50.0% fulfilled on time (McDonald's, Coles/Woolworths own-brand, Hungry Jack's, Subway, Simplot). Branded vendor eggs slipped 2-5 years - notably Coles pushing branded shell eggs from 2025 to 2030 (+5y) after Australia's Avian Influenza outbreaks.
- APAC regional (10 firms): 55.8% average progress, 10.0% on time (only Unilever APAC), with hotel chains and regional QSRs slipping 3-5 years.

Applying an empirical 0.55-0.85 fulfilment haircut (centred at 70%) keeps the CEA honest against real-world slippage.

### 3. Break-Even Moral Weight Frontier vs GiveWell AMF (50,000 Monte Carlo Draws)

Using GiveWell AMF 10x cash (~US$89.9/QLAR = 11.12 QLARs per US$1,000) as the human-health bar:
- Lapse-adjusted cage-free hens (195.2 hen-yrs/$1k median): break-even w* = 0.057 (P10-P90: 0.031-0.108). Against Rethink Priorities' chicken welfare-range distribution (median 0.332), it clears AMF in 98.4% of draws (~64.8 QLARs/$1k at RP median).
- Shrimp humane stunning (SWP, 135.1 shrimp-yrs/$1k median): break-even w* = 0.082 (P10-P90: 0.047-0.144). Because RP's shrimp median (0.031) sits below 0.082, shrimp stunning comes in at ~4.2 QLARs/$1k at the median and beats AMF in 31.9% of draws (41.4% against a 6x cash bar, where w* = 0.049).

### Try the Interactive Simulator & Full Data

I've put the full interactive moral-weight slider (log-scale shrimp and chicken weights + live corporate fulfilment haircut slider + ABS/ABARES ledger) up here if you want a mess around with it:
- Interactive simulator: https://publicfigures.com.au/impact/#moral-weights
- Full write-up & caveats: https://publicfigures.com.au/dispatches/australia-farmed-animals-moral-weight-qlar-2026/
- Reproducible Python script & JSON (impactverse): https://github.com/peteowen1/impactverse

Would genuinely appreciate critiques on the pledge-haircut range, the ABARES species weight priors, or whether adding broiler welfare (BCC) next would be the most useful comparison.
```
