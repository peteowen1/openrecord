import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');
const DRAFTS_DIR = path.join(ROOT, 'content', 'drafts');
const DISPATCHES_DIR = path.join(ROOT, 'content', 'dispatches');
const SITE_URL = (process.env.PUBLICFIGURES_SITE_URL || process.env.OPENRECORD_SITE_URL || 'https://publicfigures.com.au').replace(/\/+$/, '');
const ASSET_V = '79';

const INCLUDE_DRAFTS =
  process.argv.includes('--drafts') ||
  process.env.INCLUDE_DRAFTS === '1' ||
  process.env.INCLUDE_DRAFTS === 'true';

const NAV_GROUPS = [
  {
    key: 'dispatches',
    label: 'Dispatches',
    href: '/dispatches/',
    activeKeys: ['dispatches'],
    items: [
      { label: 'All Dispatches & Investigations', sub: 'Original Australian data journalism & maps', href: '/dispatches/', dot: 'var(--accent)' },
      { label: '269M Anaemic Kids, 1.16M Road Deaths & a 129× Psychiatrist Desert', sub: '196 nations: 59% Africa child anaemia · 91 lack car-seat laws · 3.36B <1 psych/100k', href: '/dispatches/global-anaemia-road-safety-mental-health-desert-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Three Silent Policy Blind Spots: Lead Paint, Tobacco Tax & BP', sub: '197 nations: 1.30B no lead law · 6.81B under 75% tax floor · 18.8% BP controlled', href: '/dispatches/global-lead-paint-tobacco-tax-hypertension-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Three Silent Killers: 2.75M Cookstove Deaths, $0.10 ORS & Handwashing', sub: '214 countries: 1.96B polluting stoves · Africa 38% ORS · 1.45B without soap (AMR)', href: '/dispatches/global-cookstove-smoke-wash-ors-sepsis-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Three More Zero-Excuse Killers: 1-Dose HPV, Drowning & Rabies', sub: '200 countries: Africa 54% HPV > Europe 41% · 297k drownings · 94%-invisible rabies', href: '/dispatches/global-hpv-drowning-rabies-preventable-killers-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Three Pennies-a-Life Policy Blind Spots: Hep-B, Morphine & Pesticides', sub: '208 countries: 11% Africa Hep-B birth dose · 1,045× morphine desert · Paraquat bans', href: '/dispatches/global-three-pennies-a-life-policy-blind-spots-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Australia’s A$16.68B Pokies Poverty Tax: 3.1× Heavier in Poorest Councils', sub: '241 NSW/QLD/VIC LGAs × ABS SEIFA × A$5.77M AEC gambling donors & 160 Cabinet mtgs', href: '/dispatches/australia-pokies-poverty-tax-seifa-donors-2026/', dot: 'var(--pillar-spend)' },
      { label: 'A$6.27B NHMRC Research vs Disease Burden: The 30× Gap', sub: '4,783 grants (2020–Dec 2026) × AIHW 5.8M DALYs · Back pain A$33/DALY · VIC 44.7%', href: '/dispatches/nhmrc-medical-research-vs-disease-burden-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Who Shapes Parliamentary Inquiries? 191 APH Submissions Audited', sub: '10 flagship inquiries · Qwen2.5-7B GPU: 3.8× industry anti-reg & 6.9× self-interest', href: '/dispatches/australia-parliament-inquiries-submissions-gpu-audit-2026/', dot: 'var(--pillar-spend)' },
      { label: 'Follow the Dollar: 7 Official Registers Joined on 4,267 Corporations', sub: 'ATO FY25 tax × NGER carbon × GrantConnect (ABN) × AEC × Lobbyists × Diaries', href: '/dispatches/australia-follow-the-dollar-corporate-power-dossier-2026/', dot: 'var(--pillar-spend)' },
      { label: '1.61 MB Offline Malaria AI for Cheap Rural Clinic Phones', sub: '+34.5 pp harsh-field recovery · 1.15s/slide on 1 CPU thread · 97.3–99.2% conformal', href: '/dispatches/rural-clinic-edge-malaria-phone-ai-conformal-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Australia’s Lobbyists & Influence Graph: 501 Firms & 103 Triple-Crown', sub: 'NSW+VIC registers × A$52.5M AEC donors × 1,811 Cabinet meetings (Uber 8, Sportsbet 7)', href: '/dispatches/australia-lobbyists-influence-graph-donors-diaries-2026/', dot: 'var(--pillar-spend)' },
      { label: '18,077 Federal FOI PDFs Audited: Inside Commonwealth Secrecy', sub: '29 agencies · Qwen2.5-7B GPU audit of s22, s47C deliberative & heavy redactions', href: '/dispatches/australia-18000-federal-foi-pdfs-secrecy-audit-2026/', dot: 'var(--pillar-foi)' },
      { label: 'A$27.4B Without Competition: GrantConnect × 150 Federal Seats', sub: '147,750 grants (A$59.34B) · 3.1× Q1 pre-election surge · CBD headquarters myth-check', href: '/dispatches/australia-federal-grants-marginal-electorates-2026/', dot: 'var(--pillar-spend)' },
      { label: 'Spence (95.3), Parkes (94.0), Grey: All 150 Seats Heat Atlas', sub: '30m NASA Landsat 8/9 × DSS Rent Assistance (1.42M) × Party Divide', href: '/dispatches/australia-150-electorates-heat-canopy-welfare-atlas-2026/', dot: 'var(--pillar-environment)' },
      { label: '691 Global Health RCTs Audited: Cochrane RoB-2 & Shrinkage', sub: 'Full-text PMC XML across 8 domains · Vaccines 27.8% vs WASH 4.4% Low RoB', href: '/dispatches/global-health-rcts-rob2-shrinkage-audit-2026/', dot: 'var(--pillar-impact)' },
      { label: 'Next US$100M in Zero-Dose Vaccines: 301 African Provinces', sub: 'Live DHS 2025 × UN IGME: +51.1% (+6,789 lives) · 61 vs 1 ≥ 10× bar', href: '/dispatches/global-zero-dose-vaccines-allocation-map-2026/', dot: 'var(--pillar-impact)' },
      { label: '50.7% "Portfolio Matters" vs 16.9% NSW: All 617 QLD Diaries', sub: '36,535 rows (Qwen2.5-14B) · 196 AEC donors (A$58.9M) · Integrity Min 80.1%', href: '/dispatches/qld-vs-nsw-ministerial-diaries-donors-2026/', dot: 'var(--pillar-spend)' },
      { label: '−109k Leaving NSW, +96k to QLD: Population Reshuffle (Jun 26)', sub: 'ABS ERP × Visas × 340 SA3s: NOM −47% (286k) · Inner-city churn vs outer boom', href: '/dispatches/australia-migration-population-reshuffle-2026/', dot: 'var(--pillar-housing)' },
      { label: '50.6% Overseas at Sydney, 42% Completion at UNE (43 Unis)', sub: 'Dept of Ed 2025 × ACNC 2024: A$44.7B rev · 15 deficits · 3.9× regional dropout', href: '/dispatches/australia-universities-international-attrition-pay-2026/', dot: 'var(--pillar-spend)' },
      { label: '8-Year Coal Mortality Audit: Liddell Closed, Bayswater +30%', sub: '1.01M NPI rows (2018–25) · National −20.4% · 2,306 lives by 2035', href: '/dispatches/australia-coal-pollution-mortality-trajectory-2018-2025/', dot: 'var(--pillar-environment)' },
      { label: 'A$15.54B Childcare Cap Trap: 38.2% Above Cap (Sep Q 2026)', sub: '1.42M kids across 318 SA3s · ACT 83.4% · Eastern Suburbs 100% above cap', href: '/dispatches/australia-childcare-fees-cap-trap-2026/', dot: 'var(--pillar-cost)' },
      { label: 'Next US$100M in Malaria Aid: 5 km Satellite Map (263 Provinces)', sub: '18 African nations (631k deaths/yr) · +21.4% (+655k QLARs) via 5 km targeting', href: '/dispatches/global-malaria-aid-5km-allocation-map-2026/', dot: 'var(--pillar-impact)' },
      { label: '2,596 Nursing Homes: Wealth Skew, Pollution & 2.1× Ban Surge', sub: '226k beds · 48% For-Profit in D9 · 11,975 beds near NPI · 288 bans in 2026', href: '/dispatches/australia-aged-care-homes-pollution-bans-2026/', dot: 'var(--pillar-health)' },
      { label: 'NSW Cabinet Diaries: 6,616 Meetings, 199 Donors & 80% Dodge', sub: '164 PDFs (Qwen2.5-7B) · A$63.4M verified AEC donors · Daley/Catley/Kamper >80%', href: '/dispatches/nsw-ministerial-diaries-donors-2026/', dot: 'var(--pillar-spend)' },
      { label: '2.62M Failed Calls: Services Australia 4.5× Rebound', sub: 'Q1 26–27 Centrelink congestion (1.33M) · 37× wait divide · 318 offices', href: '/dispatches/services-australia-centrelink-wait-backlog-2026/', dot: 'var(--pillar-spend)' },
      { label: 'A$35B Private Health: 72.8% Excluded & A$1.74B Gaps', sub: 'APRA Sep 2026 PHI × AIHW waits · A$5.83B 3-yr profit · 2.6× state gap', href: '/dispatches/australia-private-health-insurance-gaps-apra-2026/', dot: 'var(--pillar-health)' },
      { label: '2.57B Farmed Animals & the Moral-Weight Frontier', sub: '830.6M ABS land vs 1.74B uncounted prawns/fish · w* vs AMF', href: '/dispatches/australia-farmed-animals-moral-weight-qlar-2026/', dot: 'var(--pillar-impact)' },
      { label: '5.3× Panel Refusal Gap & 88.2% LEC Overturns (NSW)', sub: '2,577 NSW Planning Panels · 544 PDFs ($0.37) · 220 LEC appeals', href: '/dispatches/nsw-planning-panels-lec-appeals-2026/', dot: 'var(--pillar-housing)' },
      { label: '3.48M in the Climate Uninsurability Cliff (Flood × Fire × Heat)', sub: '37-yr JRC satellite floodplains × MODIS fire × Landsat heat (2,349 SA2s)', href: '/dispatches/australia-floodplain-climate-uninsurability-atlas-2026/', dot: 'var(--pillar-environment)' },
      { label: '+3.3°C Hotter, 26pp Less Shade: AU Urban Heat Divide', sub: '50 Landsat 8/9 scenes × 1,128 suburbs · 134 Double-Jeopardy EDs', href: '/dispatches/australia-urban-heat-tree-canopy-divide-2026/', dot: 'var(--pillar-environment)' },
      { label: 'Bushfire Smoke vs Industrial Coal (11-Yr NASA MODIS)', sub: '920/yr coal/smelter deaths vs 78/yr smoke (11.8×) · 2.62M WUI cliff', href: '/dispatches/australia-bushfire-smoke-vs-industrial-pollution-2026/', dot: 'var(--pillar-environment)' },
      { label: '58 AU Methane Super-Emitters From Space (36.9 Mt GWP20)', sub: '4,798 Carbon Mapper plumes · Leak repair = 11.5×–29× batteries', href: '/dispatches/australia-satellite-methane-super-emitters-2026/', dot: 'var(--pillar-environment)' },
      { label: 'Ghost Housing Approvals From Space (25,901 NSW Dwellings)', sub: '10m Sentinel-2 DINOv2 audit of 327 approved ≥10-dwelling DAs', href: '/dispatches/nsw-ghost-housing-approvals-satellite-audit-2026/', dot: 'var(--pillar-housing)' },
      { label: '33% Partisan, 0.4% Aid: 11,048 Federal Hansard Speeches', sub: 'Question Time airtime vs QLAR gap & AEC donor LLM stance audit', href: '/dispatches/australia-parliament-hansard-donors-qlar-2026/', dot: 'var(--pillar-spend)' },
      { label: '0/50 Clean ANAO Passes · 12,320 FOIs · US$1.66B Aid Grants', sub: 'Open-weights AI audit of ANAO governance & GiveWell evidence risks', href: '/dispatches/australia-anao-audits-foi-givewell-llm-2026/', dot: 'var(--pillar-spend)' },
      { label: 'A$1.33T Default Super: 80% Trail a Simple Index (APRA Aug 26)', sub: 'All 50 MySuper funds · A$11.16B/yr fees · 3.53M negative-margin accts', href: '/dispatches/australia-mysuper-fees-performance-apra-2026/', dot: 'var(--pillar-cost)' },
      { label: 'A$4.84B Home Battery Boom: 3.5× Homeowner vs Renter Gap', sub: 'CER Oct 2026 (583k batteries) × ABS SEIFA IER & ATO incomes', href: '/dispatches/australia-solar-battery-rebate-divide-2026/', dot: 'var(--pillar-cost)' },
      { label: '28.8× Their Carbon, 3.5% Basic Health: Australia × Pacific', sub: 'DFAT A$2.17B Pacific aid × GCP carbon & Day-1 cyclone trigger', href: '/dispatches/australia-pacific-climate-cyclone-aid-2026/', dot: 'var(--pillar-impact)' },
      { label: 'The Australian Do-Good Playbook (10 High-Leverage Wins)', sub: 'Synthesising all 28 dispatches: +1.4M–5M global QLARs & top AU reforms', href: '/dispatches/australian-do-good-playbook-qlar-2026/', dot: 'var(--pillar-impact)' },
      { label: '41% of Big-Corporate Carbon Pays A$0 Tax (NGER FY25)', sub: 'Exact ABN join: 398 firms (294.6 Mt = 1.05B low-income ppl) × ATO', href: '/dispatches/australia-corporate-carbon-tax-global-footprint-2025/', dot: 'var(--pillar-environment)' },
      { label: '52,874 Years of Life Lost: Australian Road Trauma (Oct 2026)', sub: 'BITRE 1,306 deaths · 64% regional · Sweden rate saves 454 lives/yr', href: '/dispatches/australia-road-trauma-vision-zero-2026/', dot: 'var(--pillar-health)' },
      { label: 'Australia in Global Perspective (29 Countries, 11 Metrics)', sub: 'Beats US on health (−43% cost) · 10th/11 on aid (0.18%) · 58× PNG gap', href: '/dispatches/australia-in-global-perspective-world-bank/', dot: 'var(--pillar-impact)' },
      { label: '141k Family Violence Reports × Poverty (Jun 2026)', sub: 'NSW BOCSAR (38.8k) & VIC CSA (102.7k) × SEIFA (ρ = −0.81)', href: '/dispatches/australia-family-violence-disadvantage-2026/', dot: 'var(--pillar-crosslinks)' },
      { label: '1.44M on Rent Assistance & 926k JobSeeker (Sep 2026)', sub: 'DSS hardship × VIC pokies (ρ = +0.53) & 150 federal seats', href: '/dispatches/dss-welfare-rent-assistance-pokies-sep2026/', dot: 'var(--pillar-cost)' },
      { label: 'Australia’s 5-Pillar Well-Being Inequality Atlas', sub: 'ABS SEIFA 2021 × bonds (2×), pokies (3×), NDIS & Medicare', href: '/dispatches/australia-wellbeing-inequality-atlas-seifa/', dot: 'var(--pillar-crosslinks)' },
      { label: '15,484 Collapsed Builders Since 2021 (ASIC Dec 2026)', sub: '1 in 4 corporate failures is construction vs 31.6k/yr housing gap', href: '/dispatches/asic-construction-insolvencies-housing/', dot: 'var(--pillar-housing)' },
      { label: '245,612 Australian Schoolchildren Near Polluters (2026)', sub: 'All 9,784 schools × NPI emitters (5.6× ICSEA gap & 79% public equity load)', href: '/dispatches/australia-schools-pollution-segregation-2026/', dot: 'var(--pillar-environment)' },
      { label: 'Australia’s A$14.17B PBS Drug Bill (334M Scripts)', sub: '86 ultra-high-cost drugs take 25% · +27.8% ADHD surge · Dupilumab A$511M', href: '/dispatches/pbs-drug-spending-qlar-fy26/', dot: 'var(--pillar-health)' },
      { label: 'Two-Speed Australia: 409 Councils Cross-Joined', sub: '10 regional Double Access Deserts & 36 outer-suburban growth belts', href: '/dispatches/council-squeeze-two-speed-australia/', dot: 'var(--pillar-crosslinks)' },
      { label: 'A$175.1M in Federal MP & Senator Expenses (IPEA)', sub: '155,967 FY 2025–26 claims, A$36.2M printing & 6 former PMs', href: '/dispatches/federal-mp-expenses-ipea-fy26/', dot: 'var(--pillar-spend)' },
      { label: 'A$8.62M/Day: Victoria’s A$3.15B Pokies Map', sub: '483 pubs & clubs · Hotels +68%/EGM · Brimbank 14× Bayside', href: '/dispatches/victoria-pokies-losses-venues/', dot: 'var(--pillar-cost)' },
      { label: 'The A$68.9B NDIS Ledger & 29pp Thin-Market Gap', sub: '792,304 participants, 40.6% under 15 & Darwin Remote 53% util', href: '/dispatches/ndis-plan-budgets-thin-markets/', dot: 'var(--pillar-health)' },
      { label: 'Inside Australia’s A$5.03B Foreign Aid Budget (IATI)', sub: 'DFAT admin (A$311.5M) exceeds all basic health, vaccines & malaria', href: '/dispatches/dfat-aid-projects-iati-audit/', dot: 'var(--pillar-impact)' },
      { label: 'The Accountability Triangle (Donors × Tax × FOI)', sub: 'A$5.98B donor-contracts, A$0-tax suppliers & 69.5% Defence FOI refusal', href: '/dispatches/accountability-triangle-donors-contracts-tax/', dot: 'var(--pillar-spend)' },
      { label: 'One Year of Universal GP Bulk Billing (506 LGAs)', sub: '+9M visits, +A$1.41B incentives (A$157/visit) & 49pp gap', href: '/dispatches/medicare-bulk-billing-one-year/', dot: 'var(--pillar-health)' },
      { label: '42,564 NSW Schoolchildren Near Polluters', sub: '2,210 public schools × NPI emitters (4.5× ICSEA gap)', href: '/dispatches/nsw-schools-industrial-pollution/', dot: 'var(--pillar-environment)' },
      { label: 'The A$3.68B Charity Tax Subsidy (ATO 2023–24)', sub: 'Top 6% capture 52% of rebates · 147 charities take A$1.82B franking', href: '/dispatches/australia-charity-tax-subsidy/', dot: 'var(--pillar-impact)' },
      { label: 'Where Australia’s A$14.2B in Charity Donations Go', sub: '54,233 ACNC charities, A$330B assets & 0.06% to EA/AMF', href: '/dispatches/australia-charity-giving-acnc/', dot: 'var(--pillar-impact)' },
      { label: 'A$55k vs A$135: Australian Aid vs Health (QLAR)', sub: 'Measuring A$203.5B health & A$5.21B aid on one yardstick', href: '/dispatches/australia-aid-vs-health-qlar/', dot: 'var(--pillar-impact)' },
      { label: "Australia's Hidden Industrial Death Toll", sub: '~920 premature deaths/yr & 2025–2040 coal closures', href: '/dispatches/industrial-pollution-deaths/', dot: 'var(--pillar-environment)' },
      { label: 'The Bond Divide: NSW Rents & Bond Claims', sub: '+50% 5-yr rent surge & 11× postcode bond-loss gap', href: '/dispatches/nsw-rent-surge-bond-claims/', dot: 'var(--pillar-housing)' },
      { label: '68 Public Hospitals Near Polluters', sub: 'Hospitals × NPI emissions × ATO corporate tax', href: '/dispatches/hospitals-pollution-corridors/', dot: 'var(--pillar-crosslinks)' },
      { label: 'NSW Housing Boom × Broken EDs', sub: '13-LHD dwelling pipeline vs 31–37% ED throughput', href: '/dispatches/nsw-housing-hospital-crunch/', dot: 'var(--pillar-health)' },
    ],
  },
  {
    key: 'gov',
    label: 'Government & Money',
    href: '/foi/',
    activeKeys: ['foi', 'spend', 'companies'],
    items: [
      { label: 'FOI Commons & Agency Secrecy', sub: '228 agencies, 5,723 verified FOI tables & ANAO audits', href: '/foi/', dot: 'var(--pillar-foi)' },
      { label: '18,077 Federal FOI PDFs Secrecy Audit (GPU)', sub: '29 agencies · s22 / s47C / s34 exemptions & deep-audited disclosures', href: '/foi/#foi-pdfs', dot: 'var(--pillar-foi)' },
      { label: 'Federal Grants × 150 Electorates (A$59.3B)', sub: '147,750 GrantConnect awards × AEC 2025 margins (46.2% non-competitive)', href: '/spend/#grants-pork', dot: 'var(--pillar-spend)' },
      { label: 'Follow the Dollar — Corporate Power Dossier (/companies/)', sub: 'Compare 4,267 corps across ATO tax, carbon, grants, AEC donors, lobbyists & diaries', href: '/companies/', dot: 'var(--pillar-spend)' },
      { label: 'Parliamentary Inquiry Submissions Audit (10 Inquiries · GPU)', sub: '191 official APH PDFs · Industry vs Civil Society reform & self-interest gap', href: '/spend/#inquiries', dot: 'var(--pillar-spend)' },
      { label: 'Lobbyists & Influence Graph (501 Firms · 4,666 Clients)', sub: 'NSW+VIC Registers × A$52.5M AEC Donors × 1,811 Cabinet Diary Meetings', href: '/spend/#lobbyists', dot: 'var(--pillar-spend)' },
      { label: 'AusTender Blowouts & Political Donors', sub: 'Federal contract overruns × 6 yrs of AEC returns', href: '/spend/', dot: 'var(--pillar-spend)' },
      { label: 'Federal MP Expenses (IPEA FY 2025–26)', sub: 'Search all 280 MPs, Senators & former PMs (A$175.1M)', href: '/spend/#mp-expenses', dot: 'var(--pillar-spend)' },
      { label: 'Centrelink & Services Australia Waits (Q1 26–27)', sub: '2.62M failed calls, 52.9% overdue Child Support & 318 offices', href: '/spend/#services-australia', dot: 'var(--pillar-spend)' },
      { label: 'NSW Ministerial Diaries × AEC Donors (6,616 Meetings)', sub: '164 PDFs (2025–26) · 199 verified donors & transparency dodge', href: '/spend/#nsw-diaries', dot: 'var(--pillar-spend)' },
      { label: 'QLD vs NSW Ministerial Diaries (617 PDFs · 16k Ext. Mtgs)', sub: '50.7% generic dodge (3× NSW) · 196 verified AEC donors (A$58.9M)', href: '/spend/#qld-diaries', dot: 'var(--pillar-spend)' },
      { label: 'Australian Universities 2025 × ACNC Finances & Pay (43)', sub: '1.57M students (34% intl) · A$44.7B rev · 15 deficits · 3.9× dropout gap', href: '/spend/#universities', dot: 'var(--pillar-spend)' },
      { label: 'ATO 2024–25 Corporate Tax Cross-Link', sub: '4,298 entities matched to contractors & polluters', href: '/crosslinks/#tax', dot: 'var(--pillar-crosslinks)' },
      { label: 'FOI Secrecy × Contract Blowouts', sub: 'Accountability quadrant across 43 federal agencies', href: '/crosslinks/#secrecy', dot: 'var(--pillar-foi)' },
    ],
  },
  {
    key: 'housing-health',
    label: 'Housing & Health',
    href: '/health/',
    activeKeys: ['housing', 'health'],
    items: [
      { label: 'Public Hospital Wait Finder', sub: '18 AIHW metrics across 663 Australian public hospitals', href: '/health/', dot: 'var(--pillar-health)' },
      { label: 'GP Bulk Billing by Council (506 LGAs)', sub: 'AIHW monthly rates (1984–Oct 2026) & Nov 2025 reform jump', href: '/health/#bulk-billing', dot: 'var(--pillar-health)' },
      { label: 'NDIS Budgets & Thin Markets (Sep 2026)', sub: '792,304 participants across 80 districts & 426 councils', href: '/health/#ndis', dot: 'var(--pillar-health)' },
      { label: 'PBS Drug Spending Explorer (FY 2025–26)', sub: 'A$14.17B across 334M scripts, ADHD +28% & top 250 medicines', href: '/health/#pbs', dot: 'var(--pillar-health)' },
      { label: 'Private Health Insurance & Medical Gaps (APRA Sep 2026)', sub: 'A$35B revenue, 72.8% excluded policies & A$1.74B gap bills × AIHW', href: '/health/#phi', dot: 'var(--pillar-health)' },
      { label: 'Australian Aged Care Homes, Pollution & Bans (June 2026)', sub: '2,596 homes, 226k beds, 132 near Top-300 NPI & 664 worker bans', href: '/health/#aged-care', dot: 'var(--pillar-health)' },
      { label: 'Housing Supply & NSW Council Backlogs', sub: 'National 1.2M Accord pace & 128 NSW councils', href: '/housing/', dot: 'var(--pillar-housing)' },
      { label: 'Signed Rents & Bond Disputes (NSW & VIC)', sub: 'Real lodged leases (2021–2026) & landlord bond claims', href: '/housing/#rents', dot: 'var(--pillar-housing)' },
      { label: 'ASIC Builder & Corporate Insolvencies (Dec 2026)', sub: '15,484 construction collapses since 2021 × Housing Accord gap', href: '/housing/#insolvencies', dot: 'var(--pillar-housing)' },
      { label: 'NSW Planning Panels & LEC Appeals (2,577 Matters)', sub: '44 live pre-vote risk scores · 5.3× panel gap · 88.2% LEC win rate', href: '/housing/#panels', dot: 'var(--pillar-housing)' },
      { label: 'Australian Migration & Population Reshuffle (Jun 2026)', sub: 'ABS 27.99M pop · 340 SA3s · NSW −109k vs QLD +96k · 13 visa streams', href: '/housing/#migration', dot: 'var(--pillar-housing)' },
      { label: 'NSW Housing × Hospital Crunch', sub: 'Live 13-LHD scatter plot (Spearman ρ = −0.52)', href: '/crosslinks/#crunch', dot: 'var(--pillar-crosslinks)' },
    ],
  },
  {
    key: 'environment',
    label: 'Environment',
    href: '/environment/',
    activeKeys: ['environment'],
    items: [
      { label: 'Interactive Industrial Mortality Map', sub: '~920 est. deaths/yr, plume reach rings & coal closures', href: '/environment/', dot: 'var(--pillar-environment)' },
      { label: '8-Year Coal & Pollution Trajectory (2018–2025)', sub: '1.01M NPI rows: Liddell closed vs Bayswater +30% & 2,306 lives by 2035', href: '/environment/#coal-trajectory', dot: 'var(--pillar-environment)' },
      { label: 'All-150 Federal Electorates Urban Heat & Canopy Atlas', sub: '30m NASA Landsat 8/9 × DSS Rent Assistance (1.42M) × Sitting MPs', href: '/environment/#electorate-heat', dot: 'var(--pillar-environment)' },
      { label: 'Corporate Carbon × ATO Tax (NGER 2024–25)', sub: '398 emitters (294.6 Mt Scope 1) matched by exact ABN to ATO tax', href: '/environment/#carbon', dot: 'var(--pillar-environment)' },
      { label: 'Pollution by Postcode (923)', sub: 'Look up PM2.5, SO₂, NOx, lead & mercury near you', href: '/environment/#postcodes', dot: 'var(--pillar-environment)' },
      { label: 'Heavy Metals & Carcinogens (Top 300)', sub: 'Facility lookup including Benzene, Arsenic & Lead', href: '/environment/#facilities', dot: 'var(--pillar-environment)' },
      { label: 'NSW Schools Inside Pollution Corridors', sub: '42,564 students across 127 schools within 10 km', href: '/crosslinks/#schools', dot: 'var(--pillar-crosslinks)' },
      { label: 'All-Australia Schools × Pollution (2026)', sub: '245,612 students across 619 schools (5.6× national ICSEA gap)', href: '/crosslinks/#schools-national', dot: 'var(--pillar-environment)' },
      { label: 'Hospitals in Pollution Corridors', sub: '68 public hospitals within 15 km of top emitters', href: '/crosslinks/#pollution', dot: 'var(--pillar-crosslinks)' },
    ],
  },
  {
    key: 'costs-impact',
    label: 'Costs & Impact',
    href: '/cost/',
    activeKeys: ['cost', 'impact', 'crosslinks'],
    alignRight: true,
    items: [
      { label: 'Cost of Living (Banking & Energy)', sub: 'Ad-free CDR mortgages, savings cliffs & AEMO power', href: '/cost/', dot: 'var(--pillar-cost)' },
      { label: 'Australian Childcare Fees & Cap Trap (Sep 2026)', sub: 'A$15.54B CCS · 38.2% centres above cap across 318 SA3 regions', href: '/cost/#childcare', dot: 'var(--pillar-cost)' },
      { label: 'Victoria Pokies Register (483 Venues)', sub: 'A$3.15B annual losses across 483 pubs/clubs & 70 LGAs', href: '/cost/#pokies', dot: 'var(--pillar-cost)' },
      { label: 'DSS Welfare & Rent Assistance (Sep 2026)', sub: '1.44M CRA & 926k JobSeeker across 547 LGAs & 150 seats', href: '/cost/#welfare', dot: 'var(--pillar-cost)' },
      { label: 'QLAR Global & Australian Impact Ledger (75 Causes · 25 AU)', sub: '45 global + 25 Australian domestic + 5 frontier issues + 375-stage Bottleneck Registry', href: '/impact/', dot: 'var(--pillar-impact)' },
      { label: 'Anaemia, Road Deaths & Psychiatrist Desert Explorer (196 Nations)', sub: '269M anaemic kids · 91 nations lack car-seat laws · 129× psychiatrist gap', href: '/impact/#fortification-road-mental', dot: 'var(--pillar-impact)' },
      { label: 'Lead Paint Laws, Tobacco Tax Floor & Hypertension Cascade (197 Nations)', sub: '70/164 no lead law (1.30B) · 154/194 fail 75% cig tax · 18.8% global BP controlled', href: '/impact/#ncd-lead-gaps', dot: 'var(--pillar-impact)' },
      { label: 'Cookstove Smoke, $0.10 ORS & WASH Hygiene Explorer (214 Nations)', sub: '1.96B polluting cookstoves · 831k WASH diarrhoea deaths · 1.45B lack soap & water', href: '/impact/#neglected-infra', dot: 'var(--pillar-impact)' },
      { label: 'Three Pennies-a-Life Global Policy Blind Spots (208 Countries)', sub: '$0.25 Hep-B birth dose (11% Africa) · $0.01 Morphine desert (INCB) · Lethal pesticide bans', href: '/impact/#neglected-gaps', dot: 'var(--pillar-impact)' },
      { label: '1-Dose HPV, Childhood Drowning & Rabies Explorer (200 Nations)', sub: 'WHO/UNICEF 2025 HPV surge vs India/China · WHO GHE 2021 drowning · 94% rabies void', href: '/impact/#preventable-gaps', dot: 'var(--pillar-impact)' },
      { label: 'Africa Zero-Dose Vaccine Targeting Map (301 Provinces)', sub: 'Live DHS 2025 × UN IGME: +51.1% lives per $100M · CCT vs $156 mobile', href: '/impact/#vaccines-map', dot: 'var(--pillar-impact)' },
      { label: 'Global Health RCT Evidence & Shrinkage Auditor (691 Trials)', sub: 'Full-text PMC Cochrane RoB-2 audit across 8 domains (Vaccines to Mental Health)', href: '/impact/#rct-audit', dot: 'var(--pillar-impact)' },
      { label: 'Offline 1.61 MB Rural-Clinic Malaria Phone AI Simulator', sub: '+34.5 pp harsh-field recovery · Split Conformal human safety valve (97.3–99.2%)', href: '/impact/#malaria-edge', dot: 'var(--pillar-impact)' },
      { label: 'My Tax & Impact Calculator (FY 2025–26)', sub: 'See where your ATO tax goes & your personal QLAR multiplier', href: '/impact/#my-impact', dot: 'var(--pillar-impact)' },
      { label: 'Animal Welfare Moral-Weight Slider & AU Ledger', sub: '830.6M ABS land animals vs 1.45B prawns · break-even w* vs AMF', href: '/impact/#moral-weights', dot: 'var(--pillar-impact)' },
      { label: 'Australia in Global Perspective (29 Countries)', sub: 'Compare AU vs UK, US, EU, Sweden, Indonesia, PNG & Low-Income', href: '/impact/#global-perspective', dot: 'var(--pillar-impact)' },
      { label: 'Australian Charities Explorer (ACNC 2024)', sub: '54,233 charities: A$14.2B donations, overseas aid & KMP pay', href: '/impact/#charities', dot: 'var(--pillar-impact)' },
      { label: 'DFAT Aid Projects Explorer (IATI XML)', sub: '989 active FY 2024–25 aid projects scored by QLAR tier & contractors', href: '/impact/#aid-projects', dot: 'var(--pillar-impact)' },
      { label: 'Australian Aid vs Health (A$/QLAR)', sub: 'Interactive DFAT reallocation & moral-weight calculator', href: '/dispatches/australia-aid-vs-health-qlar/', dot: 'var(--pillar-impact)' },
      { label: 'Cross-Dataset Investigations Hub', sub: 'All 10 live Australian public-data cross-joins', href: '/crosslinks/', dot: 'var(--pillar-crosslinks)' },
      { label: 'Road Trauma × Vision Zero (BITRE Oct 2026)', sub: '1,306 deaths (52,874 YLL/yr) across 480+ LGAs vs UK & Sweden', href: '/crosslinks/#roads', dot: 'var(--pillar-health)' },
      { label: 'Family Violence × Disadvantage (NSW & VIC)', sub: '198 councils: BOCSAR DV assaults & VIC CSA × SEIFA (ρ = −0.81)', href: '/crosslinks/#safety', dot: 'var(--pillar-crosslinks)' },
      { label: '5-Pillar SEIFA Well-Being Inequality Atlas', sub: 'Decile 1–10 curves: bonds, pokies, NDIS, Medicare & air deaths', href: '/crosslinks/#inequality', dot: 'var(--pillar-crosslinks)' },
      { label: 'Council Squeeze Index (409 LGAs)', sub: 'Medicare Bulk Billing × NDIS × Victoria Pokies cross-join', href: '/crosslinks/#squeeze', dot: 'var(--pillar-crosslinks)' },
    ],
  },
  {
    key: 'local',
    label: 'My Local',
    href: '/local/',
    activeKeys: ['local', 'electorates'],
    alignRight: true,
    items: [
      { label: 'My Federal Seat (All 150 Electorates)', sub: 'Side-by-side 2025 margin, GrantConnect grants, MP expenses, heat & renters', href: '/electorates/', dot: 'var(--pillar-spend)' },
      { label: 'My Local Council (519 LGAs)', sub: 'Interactive Australia map & 12-register council well-being report card', href: '/local/', dot: 'var(--pillar-crosslinks)' },
    ],
  },
  {
    key: 'about',
    label: 'About',
    href: '/about/',
    activeKeys: ['about'],
  },
];

function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function writeOut(relPath, content) {
  const full = path.join(DIST, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const srcPath = path.join(from, entry.name);
    const dstPath = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, dstPath);
    else fs.copyFileSync(srcPath, dstPath);
  }
}

function resolveOgImage(canonicalPath, navKey) {
  if (canonicalPath.includes('australia-in-global-perspective-world-bank')) return '/assets/og/og-dispatch-22.jpg';
  if (canonicalPath.includes('australia-road-trauma-vision-zero-2026')) return '/assets/og/og-dispatch-23.jpg';
  if (canonicalPath.includes('australia-corporate-carbon-tax-global-footprint-2025')) return '/assets/og/og-dispatch-24.jpg';
  if (canonicalPath.includes('australian-do-good-playbook-qlar-2026')) return '/assets/og/og-dispatch-25.jpg';
  if (canonicalPath.includes('australia-solar-battery-rebate-divide-2026')) return '/assets/og/og-dispatch-26.jpg';
  if (canonicalPath.includes('australia-pacific-climate-cyclone-aid-2026')) return '/assets/og/og-dispatch-27.jpg';
  if (canonicalPath.includes('australia-mysuper-fees-performance-apra-2026')) return '/assets/og/og-dispatch-28.jpg';
  if (canonicalPath.includes('australia-urban-heat-tree-canopy-divide-2026')) return '/assets/og/og-dispatch-29.jpg';
  if (canonicalPath.includes('australia-bushfire-smoke-vs-industrial-pollution-2026')) return '/assets/og/og-dispatch-30.jpg';
  if (canonicalPath.includes('australia-satellite-methane-super-emitters-2026')) return '/assets/og/og-dispatch-31.jpg';
  if (canonicalPath.includes('nsw-ghost-housing-approvals-satellite-audit-2026')) return '/assets/og/og-dispatch-32.jpg';
  if (canonicalPath.includes('australia-parliament-hansard-donors-qlar-2026')) return '/assets/og/og-dispatch-33.jpg';
  if (canonicalPath.includes('australia-anao-audits-foi-givewell-llm-2026')) return '/assets/og/og-dispatch-34.jpg';
  if (canonicalPath.includes('australia-floodplain-climate-uninsurability-atlas-2026')) return '/assets/og/og-dispatch-35.jpg';
  if (canonicalPath.includes('nsw-planning-panels-lec-appeals-2026')) return '/assets/og/og-dispatch-36.jpg';
  if (canonicalPath.includes('australia-farmed-animals-moral-weight-qlar-2026')) return '/assets/og/og-dispatch-37.jpg';
  if (canonicalPath.includes('australia-private-health-insurance-gaps-apra-2026')) return '/assets/og/og-dispatch-38.jpg';
  if (canonicalPath.includes('services-australia-centrelink-wait-backlog-2026')) return '/assets/og/og-dispatch-39.jpg';
  if (canonicalPath.includes('nsw-ministerial-diaries-donors-2026')) return '/assets/og/og-dispatch-40.jpg';
  if (canonicalPath.includes('australia-aged-care-homes-pollution-bans-2026')) return '/assets/og/og-dispatch-41.jpg';
  if (canonicalPath.includes('global-malaria-aid-5km-allocation-map-2026')) return '/assets/og/og-dispatch-42.jpg';
  if (canonicalPath.includes('australia-childcare-fees-cap-trap-2026')) return '/assets/og/og-dispatch-43.jpg';
  if (canonicalPath.includes('australia-coal-pollution-mortality-trajectory-2018-2025')) return '/assets/og/og-dispatch-44.jpg';
  if (canonicalPath.includes('australia-universities-international-attrition-pay-2026')) return '/assets/og/og-dispatch-45.jpg';
  if (canonicalPath.includes('australia-migration-population-reshuffle-2026')) return '/assets/og/og-dispatch-46.jpg';
  if (canonicalPath.includes('qld-vs-nsw-ministerial-diaries-donors-2026')) return '/assets/og/og-dispatch-47.jpg';
  if (canonicalPath.includes('global-zero-dose-vaccines-allocation-map-2026')) return '/assets/og/og-dispatch-48.jpg';
  if (canonicalPath.includes('global-health-rcts-rob2-shrinkage-audit-2026')) return '/assets/og/og-dispatch-49.jpg';
  if (canonicalPath.includes('australia-150-electorates-heat-canopy-welfare-atlas-2026')) return '/assets/og/og-dispatch-50.jpg';
  if (canonicalPath.includes('australia-federal-grants-marginal-electorates-2026')) return '/assets/og/og-dispatch-51.jpg';
  if (canonicalPath.includes('australia-18000-federal-foi-pdfs-secrecy-audit-2026')) return '/assets/og/og-dispatch-52.jpg';
  if (canonicalPath.includes('australia-lobbyists-influence-graph-donors-diaries-2026')) return '/assets/og/og-dispatch-53.jpg';
  if (canonicalPath.includes('rural-clinic-edge-malaria-phone-ai-conformal-2026')) return '/assets/og/og-dispatch-54.jpg';
  if (canonicalPath.includes('australia-follow-the-dollar-corporate-power-dossier-2026')) return '/assets/og/og-dispatch-55.jpg';
  if (canonicalPath === '/companies/') return '/assets/og/og-dispatch-55.jpg';
  if (canonicalPath.includes('australia-parliament-inquiries-submissions-gpu-audit-2026')) return '/assets/og/og-dispatch-56.jpg';
  if (canonicalPath.includes('nhmrc-medical-research-vs-disease-burden-2026')) return '/assets/og/og-dispatch-57.jpg';
  if (canonicalPath.includes('australia-pokies-poverty-tax-seifa-donors-2026')) return '/assets/og/og-dispatch-58.jpg';
  if (canonicalPath.includes('global-three-pennies-a-life-policy-blind-spots-2026')) return '/assets/og/og-dispatch-59.jpg';
  if (canonicalPath.includes('global-hpv-drowning-rabies-preventable-killers-2026')) return '/assets/og/og-dispatch-60.jpg';
  if (canonicalPath.includes('global-cookstove-smoke-wash-ors-sepsis-2026')) return '/assets/og/og-dispatch-61.jpg';
  if (canonicalPath.includes('global-lead-paint-tobacco-tax-hypertension-2026')) return '/assets/og/og-dispatch-62.jpg';
  if (canonicalPath.includes('global-anaemia-road-safety-mental-health-desert-2026')) return '/assets/og/og-dispatch-63.jpg';
  const byNav = {
    impact: '/assets/og/og-impact.jpg',
    local: '/assets/og/og-local.jpg',
    environment: '/assets/og/og-environment.jpg',
    crosslinks: '/assets/og/og-crosslinks.jpg',
    health: '/assets/og/og-health.jpg',
    housing: '/assets/og/og-housing.jpg',
    spend: '/assets/og/og-spend.jpg',
    cost: '/assets/og/og-cost.jpg',
    foi: '/assets/og/og-foi.jpg',
    dispatches: '/assets/og/og-dispatches.jpg',
  };
  return byNav[navKey] || '/assets/og/og-home.jpg';
}

function renderPage({ title, description, canonicalPath, navKey, body, script = null, noindex = false, extraHead = '', extraBodyEnd = '', ogImage = null }) {
  const fullTitle = canonicalPath === '/' ? 'Public Figures — The numbers behind Australian public life.' : `${title} — Public Figures`;
  const ogImgPath = ogImage || resolveOgImage(canonicalPath, navKey);
  const ogImgUrl = `${SITE_URL}${ogImgPath}`;
  const navGroups = [
    ...NAV_GROUPS,
    ...(INCLUDE_DRAFTS ? [{ key: 'drafts', label: 'Drafts', href: '/drafts/', activeKeys: ['drafts'] }] : []),
  ];
  const navHtml = navGroups
    .map((group) => {
      const isCurrent = (group.activeKeys || []).includes(navKey);
      if (!group.items) {
        return `<div class="nav-item"><a class="nav-top-link" href="${group.href}"${isCurrent ? ' aria-current="page"' : ''}>${escHtml(group.label)}</a></div>`;
      }
      const subLinks = group.items
        .map(
          (sub) =>
            `<a class="nav-drop-link" href="${sub.href}"><span class="nav-drop-dot" style="background:${sub.dot || 'var(--accent)'}" aria-hidden="true"></span><span><strong>${escHtml(sub.label)}</strong><small>${escHtml(sub.sub || '')}</small></span></a>`
        )
        .join('\n              ');
      return `<div class="nav-item has-drop${group.alignRight ? ' is-right' : ''}${isCurrent ? ' is-active' : ''}">
            <button type="button" class="nav-top-btn" aria-expanded="false" aria-haspopup="true">${escHtml(group.label)} <span class="nav-caret" aria-hidden="true">&#9662;</span></button>
            <div class="nav-drop" role="menu">
              ${subLinks}
            </div>
          </div>`;
    })
    .join('\n          ');

  return `<!DOCTYPE html>
<html lang="en-AU" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escHtml(fullTitle)}</title>
  <meta name="description" content="${escHtml(description)}">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="${SITE_URL}${canonicalPath}">`}
  <meta property="og:site_name" content="Public Figures">
  <meta property="og:title" content="${escHtml(fullTitle)}">
  <meta property="og:description" content="${escHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE_URL}${canonicalPath}">
  <meta property="og:image" content="${ogImgUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="675">
  <meta property="og:image:alt" content="${escHtml(fullTitle)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escHtml(fullTitle)}">
  <meta name="twitter:description" content="${escHtml(description)}">
  <meta name="twitter:image" content="${ogImgUrl}">
  <meta name="twitter:site" content="@publicfiguresau">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/brand/icon-dark-32.png?v=3">
  <link rel="icon" type="image/png" sizes="64x64" href="/assets/brand/icon-dark-64.png?v=3">
  <link rel="icon" href="/assets/brand/favicon.ico?v=3" sizes="any">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/brand/icon-light-180.png?v=2">
  <link rel="alternate" type="application/rss+xml" title="Public Figures" href="/feed.xml">
  <link rel="preload" href="/fonts/source-serif-4-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/libre-franklin-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles/fonts.css">
  <link rel="stylesheet" href="/styles/almanac.css?v=${ASSET_V}">
  ${extraHead}
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('publicfigures-theme') || localStorage.getItem('openrecord-theme');
        if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
      } catch (_) {}
    })();
  </script>
</head>
<body>
  ${
    INCLUDE_DRAFTS
      ? `<div class="draft-ribbon">
    <div class="wrap">
      <span><strong>DEV PREVIEW BUILD</strong> — includes unpublished working notes (excluded from production publicfigures.com.au).</span>
      <a href="/drafts/">Working notes &rarr;</a>
    </div>
  </div>`
      : ''
  }
  <div class="pulse-bar" role="region" aria-label="Live national indicators ticker">
    <div class="pulse-inner">
      <span class="pulse-lead"><span class="pulse-live-dot" aria-hidden="true"></span>Pulse</span>
      <a class="pulse-item" href="/foi/"><span class="pillar-dot" style="background:var(--pillar-foi)"></span>FOI <strong id="tick-foi">42.3%</strong></a>
      <a class="pulse-item" href="/housing/"><span class="pillar-dot" style="background:var(--pillar-housing)"></span>Housing <strong id="tick-housing">86.8%</strong></a>
      <a class="pulse-item" href="/spend/"><span class="pillar-dot" style="background:var(--pillar-spend)"></span>Spend <strong id="tick-spend">A$6.35B</strong></a>
      <a class="pulse-item" href="/health/"><span class="pillar-dot" style="background:var(--pillar-health)"></span>ED &le;4h <strong id="tick-health">70.0%</strong></a>
      <a class="pulse-item" href="/cost/"><span class="pillar-dot" style="background:var(--pillar-cost)"></span>Energy <strong id="tick-cost">A$16/yr</strong></a>
      <a class="pulse-item" href="/environment/"><span class="pillar-dot" style="background:var(--pillar-environment)"></span>PM2.5 <strong id="tick-env">27,151 t</strong></a>
      <a class="pulse-item" href="/impact/"><span class="pillar-dot" style="background:var(--pillar-impact)"></span>QLAR <strong id="tick-impact">3.14B/yr</strong></a>
    </div>
  </div>
  <header class="masthead">
    <div class="mast-top">
      <div class="mast-id">
        <a class="mast-wordmark" href="/">
          <img class="mast-mark mast-mark-light" src="/assets/brand/icon-light-mark.png?v=2" width="46" height="46" alt="" aria-hidden="true">
          <img class="mast-mark mast-mark-dark" src="/assets/brand/icon-dark-192.png?v=3" width="44" height="44" alt="" aria-hidden="true">
          <span>Public Figures<span class="mast-dot">.</span></span>
        </a>
        <span class="mast-deck">The numbers behind Australian public life.</span>
      </div>
      <div class="mast-controls">
        <button type="button" class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode">Dark</button>
        <button type="button" class="nav-toggle" id="nav-toggle" aria-controls="mast-nav" aria-expanded="false">Menu</button>
      </div>
    </div>
    <div class="mast-bar">
      <nav class="mast-nav" id="mast-nav" aria-label="Primary sections">
        ${navHtml}
      </nav>
    </div>
  </header>

  <main>
${body}
  </main>

  <footer class="colophon">
    <div class="wrap">
      <div class="colophon-grid">
        <div class="colophon-brand">
          <img class="colophon-seal" src="/assets/brand/colophon-magpie.png" width="56" height="56" alt="Public Figures Watchdog Magpie press seal" loading="lazy">
          <div>
            <h2>Public Figures</h2>
            <p style="margin:0;line-height:1.55">The numbers behind Australian public life. Official records, open data and reporting rebuilt automatically from primary government releases and open APIs, with source links and downloadable CSVs.</p>
          </div>
        </div>
        <div>
          <h2>Data Desks</h2>
          <ul>
            <li><a href="/dispatches/">Flagship Investigations &amp; Dispatches</a></li>
            <li><a href="/foi/">Freedom of Information &amp; ANAO Audits</a></li>
            <li><a href="/housing/">Housing Approvals &amp; Council Backlogs</a></li>
            <li><a href="/spend/">AusTender Spending &amp; Political Donors</a></li>
            <li><a href="/health/">Public Hospital Waits (AIHW)</a></li>
            <li><a href="/cost/">Cost of Living (CDR, AEMO, Fuel)</a></li>
            <li><a href="/environment/">Industrial Pollution (NPI)</a></li>
            <li><a href="/crosslinks/">Cross-Dataset Investigations</a></li>
            <li><a href="/impact/">Global &amp; Australian Impact Ledger (QLAR)</a></li>
          </ul>
        </div>
        <div>
          <h2>Colophon &amp; Links</h2>
          <ul>
            <li><a href="/about/">Methodology &amp; Data Provenance</a></li>
            <li><a href="https://x.com/publicfiguresau" target="_blank" rel="noopener">X / @publicfiguresau</a></li>
            <li><a href="https://www.instagram.com/publicfiguresau/" target="_blank" rel="noopener">Instagram / @publicfiguresau</a></li>
            <li><a href="mailto:hello@publicfigures.com.au">hello@publicfigures.com.au</a></li>
            <li><a href="https://inthegame.blog/" target="_blank" rel="noopener">Companion site: In The Game (Sports &amp; Elections)</a></li>
            <li><a href="/feed.xml">RSS Feed</a></li>
          </ul>
        </div>
      </div>
      <div class="colophon-base">
        <span>Published by Pete Owen (ABN 12 492 339 317) · Primary source data © Commonwealth of Australia &amp; State agencies (CC BY 4.0 where applicable).</span>
        <span>publicfigures.com.au</span>
      </div>
    </div>
  </footer>

  ${extraBodyEnd}
  <script type="module" src="/js/core.js?v=${ASSET_V}"></script>
  ${script ? `<script type="module" src="/js/${script}?v=${ASSET_V}"></script>` : ''}
</body>
</html>
`;
}

/* ── PAGE BODIES ── */

const HOME_BODY = `
    <div class="wrap front-main" style="padding-top:1.35rem;padding-bottom:1.6rem;">
      <section class="ql-wip-cover theme-home home-hero-cover" aria-label="Featured Open Archive Cover">
        <a href="/foi/" class="ql-wip-art" style="display:block;text-decoration:none;" aria-label="Open the FOI and Audit Desk">
          <img src="/assets/home-cover-banner.jpg" alt="Woodcut panorama of Australian civic institutions — Parliament House, archival cabinet with owl, Victorian terraces, open public ledger on a lectern, civic clocktower, power pylons, and eucalyptus trees" fetchpriority="high">
        </a>
        <div class="ql-wip-plate">
          <h1 class="home-hero-h1"><a href="/foi/">Every verified table released under Australian FOI, searchable in one register.</a></h1>
          <p class="ql-wip-byline"><strong>Featured Open Archive · Commonwealth FOI &amp; Audits</strong> &nbsp;·&nbsp; <span id="fp-foi-datasets">5,723</span> verified datasets &nbsp;·&nbsp; <span id="fp-foi-agencies">40</span> agencies &nbsp;·&nbsp; <span id="fp-foi-facts">223,161</span> facts</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Thousands of statistical spreadsheets buried inside agency disclosure-log PDFs — extracted, checked against source text and arithmetic, summarised in plain English, and paired with 43 years of OAIC secrecy statistics and ANAO performance audits.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: OAIC · ANAO · 40 Agency Disclosure Logs &nbsp;·&nbsp; Updated <span id="fp-foi-updated">live via R2</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="/foi/">Open the FOI &amp; Audit Desk &rarr;</a>
              <a class="ql-wip-btn ql-wip-btn-ghost" href="/foi/#datasets">Search Verified CSVs</a>
            </div>
          </div>
        </div>
      </section>

      <section class="cover-grid" style="margin-top:1.65rem;" aria-label="Lead FOI chart and live national index">
        <div class="cover-lead">
          <div class="cover-chart-card" style="margin-top:0;">
            <div class="cover-chart-head">
              <p class="cover-chart-title" id="fp-chart-title">Commonwealth FOI requests &amp; public-interest filings (1982–2025)</p>
              <span class="cover-chart-tag" id="fp-chart-tag">42.3% public-interest refused</span>
            </div>
            <div class="cover-chart-svg" id="fp-foi-chart">
              <svg viewBox="0 0 640 132" role="img" aria-label="43-year Commonwealth FOI trend">
                <line x1="12" y1="22" x2="628" y2="22" stroke="var(--rule)" stroke-dasharray="2,3" />
                <line x1="12" y1="64" x2="628" y2="64" stroke="var(--rule)" stroke-dasharray="2,3" />
                <line x1="12" y1="106" x2="628" y2="106" stroke="var(--rule)" />
                <polyline fill="none" stroke="var(--pillar-foi)" stroke-width="2.2" points="12,92 85,84 165,78 245,74 325,68 405,60 485,48 565,36 628,28" />
                <polyline fill="none" stroke="var(--pillar-spend)" stroke-width="1.8" points="12,102 85,100 165,98 245,95 325,90 405,86 485,80 565,74 628,68" />
                <circle cx="628" cy="28" r="3.4" fill="var(--pillar-foi)" />
                <circle cx="628" cy="68" r="3" fill="var(--pillar-spend)" />
                <text x="12" y="122" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">1982–83</text>
                <text x="320" y="122" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">2003–04</text>
                <text x="628" y="122" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">2024–25</text>
              </svg>
            </div>
            <div class="cover-chart-foot">
              <span>Source: OAIC Annual &amp; Quarterly FOI Returns (data.gov.au)</span>
              <span>Blue: total requests · Vermilion: non-personal</span>
            </div>
          </div>

          <div class="cover-lead-ledger" style="margin-top:1.1rem;">
            <div>
              <div class="ll-num" id="fp-foi-datasets-2">5,723</div>
              <div class="ll-lbl">Verified stitched FOI datasets</div>
            </div>
            <div>
              <div class="ll-num" id="fp-foi-agencies-2">40</div>
              <div class="ll-lbl">Commonwealth agencies indexed</div>
            </div>
            <div>
              <div class="ll-num" id="fp-foi-facts-2">223,161</div>
              <div class="ll-lbl">Verified statistical facts</div>
            </div>
          </div>
        </div>

        <aside class="almanac-col" aria-label="Live national indicators">
          <h2 class="col-label">Live National Index <span>7 open feeds</span></h2>

          <a class="index-entry" href="/foi/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-foi);margin-right:0.35rem"></span>01 · FOI Secrecy</span><span class="index-stat" id="fp-idx-foi">42.3% refused</span></div>
            <span class="index-title">Public-interest FOI refusals hit multi-year high</span>
            <p class="index-dek">OAIC 2024–25 full-year &amp; 2025–26 Q1–Q3 agency scorecard across 228 Commonwealth bodies.</p>
          </a>

          <a class="index-entry" href="/housing/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-housing);margin-right:0.35rem"></span>02 · Housing Supply</span><span class="index-stat" id="fp-idx-housing">86.8% of 1.2M pace</span></div>
            <span class="index-title">National dwelling approvals vs 1.2M Accord target</span>
            <p class="index-dek">Official ABS monthly approvals by state plus 128 NSW councils' DA speeds and backlog.</p>
          </a>

          <a class="index-entry" href="/spend/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-spend);margin-right:0.35rem"></span>03 · Public Spending</span><span class="index-stat" id="fp-idx-spend">A$6.35B overruns</span></div>
            <span class="index-title">AusTender contract blowouts &amp; AEC donor links</span>
            <p class="index-dek">Tracking federal contract cost increases and cross-matching suppliers against political party returns.</p>
          </a>

          <a class="index-entry" href="/health/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-health);margin-right:0.35rem"></span>04 · Public Hospitals</span><span class="index-stat" id="fp-idx-health">70.0% ED within 4h</span></div>
            <span class="index-title">Emergency crowding &amp; elective surgery waits</span>
            <p class="index-dek">AIHW MyHospitals benchmark across 663 public hospitals and 11 surgical procedures.</p>
          </a>

          <a class="index-entry" href="/cost/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-cost);margin-right:0.35rem"></span>05 · Cost of Living</span><span class="index-stat" id="fp-idx-cost">Standing-offer tax</span></div>
            <span class="index-title">Ad-free CDR mortgages, savings cliffs &amp; NEM power</span>
            <p class="index-dek">Direct Consumer Data Right banking &amp; energy rates plus 5-minute AEMO wholesale prices.</p>
          </a>

          <a class="index-entry" href="/environment/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-environment);margin-right:0.35rem"></span>06 · Environment</span><span class="index-stat" id="fp-idx-env">27,151 t PM2.5</span></div>
            <span class="index-title">Industrial air &amp; heavy-metal emissions by postcode</span>
            <p class="index-dek">National Pollutant Inventory across 2,514 facilities and 923 Australian postcodes.</p>
          </a>

          <a class="index-entry" href="/impact/">
            <div class="index-meta"><span><span class="pillar-dot" style="background:var(--pillar-impact);margin-right:0.35rem"></span>07 · Global &amp; AU Impact</span><span class="index-stat" id="fp-idx-impact">3.14B QLAR/yr</span></div>
            <span class="index-title">43 global &amp; Australian issues ranked against replacement</span>
            <p class="index-dek">Interactive QLAR welfare ledger scoring deaths, illness/agony, and poverty on Important × Neglected × Tractable.</p>
          </a>
        </aside>
      </section>
    </div>

    <section class="insights-band" aria-label="What the latest public records show">
      <div class="wrap">
        <div class="insights-head">
          <h2>What the Latest Records Show — Key Signals</h2>
          <span>Auto-updated from official government APIs &amp; disclosure logs</span>
        </div>
        <div class="insights-grid">
          <a class="insight-card" href="/health/" style="--card-pillar:var(--pillar-health)">
            <div class="insight-top"><span class="insight-num">01 · PUBLIC HOSPITALS</span><span class="insight-stat" id="ins-health-stat">32% ED &le;4h</span></div>
            <h3 id="ins-health-title">Major emergency departments remain well below the 4-hour benchmark</h3>
            <p id="ins-health-dek">Comparing all 663 Australian public hospitals on ED throughput, admitted patient bed-block, and Category 3 elective surgery queues.</p>
            <div class="insight-bar-wrap">
              <div class="insight-bar-track"><div class="insight-bar-fill" id="ins-health-bar" style="width:70%"></div></div>
              <div class="insight-foot"><span>AIHW MyHospitals</span><strong>Inspect 663 hospitals &rarr;</strong></div>
            </div>
          </a>

          <a class="insight-card" href="/housing/" style="--card-pillar:var(--pillar-housing)">
            <div class="insight-top"><span class="insight-num">02 · HOUSING ACCORD</span><span class="insight-stat" id="ins-housing-stat">86.8% of pace</span></div>
            <h3 id="ins-housing-title">National dwelling approvals trail the 240,000/yr Housing Accord run-rate</h3>
            <p id="ins-housing-dek">Monthly ABS building approvals tracked directly against the 1.2-million 5-year target alongside live NSW council DA determination times.</p>
            <div class="insight-bar-wrap">
              <div class="insight-bar-track"><div class="insight-bar-fill" id="ins-housing-bar" style="width:87%"></div></div>
              <div class="insight-foot"><span>ABS BA_GCCSA · NSW DA</span><strong>Explore 128 councils &rarr;</strong></div>
            </div>
          </a>

          <a class="insight-card" href="/spend/" style="--card-pillar:var(--pillar-spend)">
            <div class="insight-top"><span class="insight-num">03 · PUBLIC SPENDING</span><span class="insight-stat" id="ins-spend-stat">A$6.35B overruns</span></div>
            <h3 id="ins-spend-title">Amended federal contracts add billions above original signed values</h3>
            <p id="ins-spend-dek">AusTender OCDS amendment chains ranked by dollar and percentage blowout and cross-matched by legal entity against six years of AEC donor returns.</p>
            <div class="insight-bar-wrap">
              <div class="insight-bar-track"><div class="insight-bar-fill" id="ins-spend-bar" style="width:68%"></div></div>
              <div class="insight-foot"><span>AusTender OCDS · AEC</span><strong>Inspect top blowouts &rarr;</strong></div>
            </div>
          </a>
        </div>
      </div>
    </section>

    <div class="wrap front-main" style="padding-top:0.5rem">

      <div class="figure-block" style="padding:1rem 1.2rem;margin-bottom:1.75rem;display:flex;flex-wrap:wrap;gap:0.85rem 1.25rem;align-items:center;justify-content:space-between;">
        <div style="min-width:240px;flex:1 1 320px;">
          <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);font-weight:700;">My Local Record · 519 Australian Councils · 12 Official Registers</div>
          <div style="font-family:var(--font-serif);font-size:1.15rem;font-weight:700;margin-top:0.12rem;">Look up your council’s complete Well-Being Report Card</div>
          <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:0.1rem;">Hospitals · GP Bulk Billing · NDIS · Rent Stress · Road Trauma · Family Violence · Home Batteries · Federal MP</div>
        </div>
        <form action="/local/" method="get" style="display:flex;gap:0.45rem;flex:1 1 320px;max-width:520px;flex-wrap:wrap;">
          <input class="ctl-input" name="lga" type="search" placeholder="Enter council (e.g. Brimbank, Blacktown, Whyalla)…" style="flex:1;min-width:180px;" aria-label="Search Australian council well-being dossier">
          <button type="submit" class="ctl-btn" aria-pressed="true" style="white-space:nowrap;">Look up &rarr;</button>
          <a href="/electorates/" class="ctl-btn" style="white-space:nowrap;text-decoration:none;">150 Seats</a>
          <a href="/companies/" class="ctl-btn" style="white-space:nowrap;text-decoration:none;">Companies</a>
        </form>
      </div>

      <div class="section-rule-head">
        <h2>Original Data Dispatches</h2>
        <a href="/dispatches/" style="color:var(--ink);font-weight:600;text-decoration:none;">All 56 Investigations &rarr;</a>
      </div>

      <section class="desk-trio dispatch-front-trio" aria-label="Featured Public Figures Dispatches">
        <article class="desk-col">
          <a href="/dispatches/australia-solar-battery-rebate-divide-2026/" class="plate-wrap" aria-label="Read A$4.84 Billion in 16 Months: Who Captured Australia's Home Battery Boom">
            <img class="plate-img" src="/assets/desk-cost.jpg?v=2" alt="Woodcut editorial illustration of rooftop solar panels, electricity pylons, and household bills" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-cost)">Dispatch 26 · CER Oct 2026 × ABS SEIFA IER &amp; ATO</span>
          <h3><a href="/dispatches/australia-solar-battery-rebate-divide-2026/">A$4.84 Billion in 16 Months: Who Captured Australia’s Home Battery Boom?</a></h3>
          <p>582,649 federal-subsidised batteries (16.24 GWh) across 2,121 postcodes reveal a 3.53× per-capita subsidy gap between detached homeowners (A$343/res) and renters (A$97/res).</p>
          <div class="desk-foot"><span>8 min read · 2,121 postcodes</span><strong>Read dispatch &rarr;</strong></div>
        </article>

        <article class="desk-col">
          <a href="/dispatches/australia-pacific-climate-cyclone-aid-2026/" class="plate-wrap" aria-label="Read 28.8x Their Carbon, 3.5% Basic Health: Australia x 13 Pacific Neighbours">
            <img class="plate-img" src="/assets/desk-environment.jpg?v=2" alt="Woodcut editorial illustration of industrial smokestacks and natural landscapes" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-environment)">Dispatch 27 · Australia × 13 Pacific Neighbours</span>
          <h3><a href="/dispatches/australia-pacific-climate-cyclone-aid-2026/">28.8× Their Carbon, 3.5% Basic Health: Australia’s Pacific Climate &amp; Aid Ledger</a></h3>
          <p>Australia emits 371.4 Mt CO₂ vs 12.9 Mt across 13 Pacific neighbours (AGL alone = 2.36×), while DFAT bilateral Pacific aid spends 21.8% on governance vs 3.5% on basic health.</p>
          <div class="desk-foot"><span>8 min read · 13 nations · 422 storms</span><strong>Read dispatch &rarr;</strong></div>
        </article>

        <article class="desk-col">
          <a href="/dispatches/australian-do-good-playbook-qlar-2026/" class="plate-wrap" aria-label="Read The Australian Do-Good Playbook">
            <img class="plate-img" src="/assets/desk-impact.jpg?v=2" alt="Woodcut editorial illustration of figures ascending toward a sunlit replacement horizon" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-impact)">Dispatch 25 · Flagship Synthesis · Home &amp; Worldwide</span>
          <h3><a href="/dispatches/australian-do-good-playbook-qlar-2026/">The Australian Do-Good Playbook: 10 Data-Backed Ways to Save the Most Lives &amp; QLARs</a></h3>
          <p>Synthesising our investigations into one quantitative roadmap — from DFAT aid &amp; 1% private giving (+1.4M–5M QLARs/yr) to Vision Zero highways, coal retirement &amp; personal tax impact.</p>
          <div class="desk-foot"><span>9 min read · 21 live feeds</span><strong>Read playbook &rarr;</strong></div>
        </article>
      </section>

      <div class="note-strip" style="margin-top:-0.4rem;margin-bottom:2.1rem;display:flex;flex-wrap:wrap;gap:0.55rem 1.4rem;align-items:center;">
        <strong>Latest Dispatches:</strong>
        <a href="/dispatches/global-anaemia-road-safety-mental-health-desert-2026/">63 · 269M Anaemic Kids, 1.16M Road Deaths &amp; 129× Psychiatrist Desert</a>
        <a href="/dispatches/global-lead-paint-tobacco-tax-hypertension-2026/">62 · Lead Paint, Tobacco Tax Floor &amp; Hypertension (197 Nations)</a>
        <a href="/dispatches/global-cookstove-smoke-wash-ors-sepsis-2026/">61 · 2.75M Cookstove Deaths, $0.10 ORS &amp; WASH (214 Nations)</a>
        <a href="/dispatches/global-hpv-drowning-rabies-preventable-killers-2026/">60 · 1-Dose HPV, Drowning &amp; Rabies (200 Nations)</a>
        <a href="/dispatches/global-three-pennies-a-life-policy-blind-spots-2026/">59 · Three Pennies-a-Life Policy Blind Spots (208 Nations)</a>
        <a href="/dispatches/australia-pokies-poverty-tax-seifa-donors-2026/">58 · A$16.68B Pokies Poverty Tax (241 LGAs)</a>
        <a href="/dispatches/nhmrc-medical-research-vs-disease-burden-2026/">57 · A$6.27B NHMRC vs Disease Burden</a>
        <a href="/dispatches/australia-parliament-inquiries-submissions-gpu-audit-2026/">56 · 191 Parliamentary Submissions (GPU)</a>
        <a href="/dispatches/australia-follow-the-dollar-corporate-power-dossier-2026/">55 · Follow the Dollar (7 Registers)</a>
        <a href="/dispatches/rural-clinic-edge-malaria-phone-ai-conformal-2026/">54 · Offline Malaria &amp; TB Phone AI</a>
        <a href="/dispatches/australia-lobbyists-influence-graph-donors-diaries-2026/">53 · 501 Lobbying Firms × AEC &amp; Diaries</a>
        <a href="/dispatches/australia-federal-grants-marginal-electorates-2026/">51 · A$59.3B GrantConnect × 150 Seats</a>
        <a href="/dispatches/australia-150-electorates-heat-canopy-welfare-atlas-2026/">50 · All-150 Seats Heat &amp; Canopy Atlas</a>
        <a href="/dispatches/global-health-rcts-rob2-shrinkage-audit-2026/">49 · 691 Global Health RCTs RoB-2</a>
        <a href="/dispatches/global-zero-dose-vaccines-allocation-map-2026/">48 · Africa Zero-Dose Vaccines Map</a>
        <a href="/dispatches/qld-vs-nsw-ministerial-diaries-donors-2026/">47 · 617 QLD vs NSW Diaries</a>
        <a href="/dispatches/australia-migration-population-reshuffle-2026/">46 · Migration Reshuffle (Jun 26)</a>
        <a href="/dispatches/australia-universities-international-attrition-pay-2026/">45 · 43 Australian Universities</a>
        <a href="/dispatches/australia-coal-pollution-mortality-trajectory-2018-2025/">44 · 8-Yr Coal Mortality (Liddell vs Bayswater)</a>
        <a href="/dispatches/australia-childcare-fees-cap-trap-2026/">43 · A$15.5B Childcare Cap Trap</a>
        <a href="/dispatches/global-malaria-aid-5km-allocation-map-2026/">42 · 5 km Malaria Aid Map</a>
        <a href="/dispatches/australia-aged-care-homes-pollution-bans-2026/">41 · 2,596 Nursing Homes</a>
        <a href="/dispatches/nsw-ministerial-diaries-donors-2026/">40 · NSW Cabinet Diaries</a>
        <a href="/dispatches/services-australia-centrelink-wait-backlog-2026/">39 · 2.62M Failed Centrelink Calls</a>
        <a href="/dispatches/australia-private-health-insurance-gaps-apra-2026/">38 · A$35B Private Health Gaps</a>
        <a href="/dispatches/australia-farmed-animals-moral-weight-qlar-2026/">37 · 2.57B Farmed Animals</a>
        <a href="/dispatches/nsw-planning-panels-lec-appeals-2026/">36 · NSW Panels &amp; 88% LEC Wins</a>
        <a href="/dispatches/australia-floodplain-climate-uninsurability-atlas-2026/">35 · 3.48M Climate Cliff</a>
        <a href="/dispatches/australia-mysuper-fees-performance-apra-2026/">28 · A$1.33T Super Fee Trap</a>
        <a href="/dispatches/australia-corporate-carbon-tax-global-footprint-2025/">24 · 41% Carbon Pays A$0 Tax</a>
        <a href="/dispatches/australia-road-trauma-vision-zero-2026/">23 · 1,306 Road Deaths</a>
        <a href="/dispatches/australia-in-global-perspective-world-bank/">22 · Australia vs World (29)</a>
        <a href="/dispatches/australia-family-violence-disadvantage-2026/">21 · 141k Family Violence</a>
        <a href="/dispatches/dss-welfare-rent-assistance-pokies-sep2026/">20 · 1.44M Rent Assistance</a>
        <a href="/dispatches/australia-wellbeing-inequality-atlas-seifa/">19 · 5-Pillar SEIFA Atlas</a>
        <a href="/dispatches/asic-construction-insolvencies-housing/">18 · 15,484 Collapsed Builders</a>
        <a href="/dispatches/australia-schools-pollution-segregation-2026/">17 · 245k Kids Near Polluters</a>
        <a href="/dispatches/pbs-drug-spending-qlar-fy26/">16 · A$14.17B PBS Drugs</a>
        <a href="/dispatches/dfat-aid-projects-iati-audit/">11 · A$5.03B Foreign Aid Audit</a>
      </div>

      <div class="section-rule-head">
        <h2>Accountability &amp; Public Institutions</h2>
        <span>Primary government records · CSV downloads</span>
      </div>

      <section class="desk-trio">
        <article class="desk-col">
          <a href="/foi/" class="plate-wrap" aria-label="FOI & Audits Desk">
            <img class="plate-img" src="/assets/desk-foi.jpg?v=2" alt="Woodcut editorial illustration of locked archival cabinets unlocked to reveal public statistical tables and an alert owl" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-foi)">Freedom of Information</span>
          <h3><a href="/foi/">FOI Commons &amp; Agency Secrecy</a></h3>
          <p>Compare public-interest refusal rates, late decisions, and FOI charges across 228 agencies, inspect 5,723 verified tables extracted from FOI PDFs, and browse ANAO performance audits.</p>
          <div class="desk-foot"><span>OAIC · ANAO · 40 logs</span><strong id="fp-foi-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/spend/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-spend.jpg?v=2" alt="Woodcut editorial illustration of a signed contract chained to escalating stacks of ledgers and coin towers" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-spend)">Public Spending</span>
          <h3><a href="/spend/">AusTender Blowouts &amp; Political Donors</a></h3>
          <p>Amended Commonwealth contracts ranked by dollar and percentage cost overrun, alongside exact legal-name cross-links to six years of AEC political party return receipts.</p>
          <div class="desk-foot"><span>AusTender OCDS · AEC</span><strong id="fp-spend-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/housing/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-housing.jpg?v=2" alt="Woodcut editorial illustration of a crane hoisting terraced houses past a tower of planning blueprints" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-housing)">Housing Supply</span>
          <h3><a href="/housing/">National 1.2M Target &amp; Council Backlogs</a></h3>
          <p>Official ABS monthly dwelling approvals tracked against the National Housing Accord's 240,000/year run-rate, paired with live NSW council DA determination times and backlogs.</p>
          <div class="desk-foot"><span>ABS BA_GCCSA · NSW DA</span><strong id="fp-housing-foot">Live</strong></div>
        </article>
      </section>

      <div class="section-rule-head">
        <h2>Public Services, Household Costs &amp; Environment</h2>
        <span>Zero ads · Zero affiliate rankings</span>
      </div>

      <section class="desk-trio">
        <article class="desk-col">
          <a href="/health/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-health.jpg?v=2" alt="Woodcut editorial illustration of a public hospital clock tower, waiting queue, and sunlit ward doorway" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-health)">Hospitals</span>
          <h3><a href="/health/">Public Hospital Wait Finder</a></h3>
          <p>Compare emergency department 4-hour performance, admitted patient bed-block, and Category 3 elective surgery waits across 351 Australian public hospitals.</p>
          <div class="desk-foot"><span>AIHW MyHospitals</span><strong id="fp-health-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/cost/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-cost.jpg?v=2" alt="Woodcut editorial illustration of a bank vault cliff, high-voltage power pylons, pressure dial, and scales" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-cost)">Cost of Living</span>
          <h3><a href="/cost/">Banking, Energy &amp; Wholesale Power</a></h3>
          <p>Ad-free tables straight from the Consumer Data Right API: variable mortgage rates across 101 banks, savings-account bonus cliffs, retail energy plans, and 5-minute AEMO NEM prices.</p>
          <div class="desk-foot"><span>CDR · AEMO · FuelWatch</span><strong id="fp-cost-foot">Live</strong></div>
        </article>

        <article class="desk-col">
          <a href="/environment/" class="plate-wrap">
            <img class="plate-img" src="/assets/desk-environment.jpg?v=2" alt="Woodcut editorial illustration of industrial smokestacks and mine strata transitioning to native Australian eucalyptus trees" loading="lazy">
          </a>
          <span class="kicker" style="color:var(--pillar-environment)">Environment</span>
          <h3><a href="/environment/">Industrial Pollution by Postcode</a></h3>
          <p>Look up fine particulate matter (PM2.5), sulfur dioxide, nitrogen oxides, lead, and mercury reported by 2,514 industrial sites across 923 Australian postcodes.</p>
          <div class="desk-foot"><span>DCCEEW · NPI</span><strong id="fp-env-foot">Live</strong></div>
        </article>
      </section>

      <div class="section-rule-head">
        <h2>Cross-Dataset Investigations &amp; Cause Prioritization</h2>
        <span>Original live joins across Australian &amp; global public records</span>
      </div>

      <section class="impact-feature" style="background:#806686;margin-bottom:1.5rem;" aria-label="Desk 08 Cross-Dataset Investigations feature">
        <a href="/crosslinks/" class="impact-feature-art" style="background:#806686;" aria-label="Open Desk 08 Cross-Dataset Investigations">
          <img src="/assets/desk-crosslinks.jpg" alt="Woodcut editorial illustration linking an archival ledger, terraced house, hospital clocktower, and industrial smokestacks with dashed survey lines" loading="lazy">
        </a>
        <div class="impact-feature-plate" style="background:#F2E2B8;">
          <span class="impact-feature-kicker">Desk 08 · Original Live Cross-Joins</span>
          <h3><a href="/crosslinks/">Connecting Housing, Hospitals, Pollution &amp; Secrecy</a></h3>
          <hr class="ql-wip-rule">
          <p class="impact-feature-dek">Ten live cross-dataset joins nobody else in Australia maintains: NSW housing pipelines vs overcrowded EDs (ρ = −0.51), 68 hospitals &amp; 245k schoolchildren near polluters, 141k family violence reports × SEIFA, BITRE road trauma vs Vision Zero, 5-pillar inequality atlas, and ATO Corporate Tax × Contractors &amp; FOI Secrecy.</p>
          <hr class="ql-wip-rule">
          <div class="impact-feature-meta">
            <span>AIHW × NSW DA × NPI × OAIC × AusTender × ATO</span>
            <strong>4 live cross-joins</strong>
          </div>
          <a class="ql-wip-btn" href="/crosslinks/">Explore Cross-Links &rarr;</a>
        </div>
      </section>

      <section class="impact-feature" aria-label="Desk 07 Impact Ledger feature">
        <a href="/impact/" class="impact-feature-art" aria-label="Open Desk 07 Impact Ledger">
          <img src="/assets/desk-impact.jpg?v=2" alt="Woodcut editorial illustration of four figures ascending from hardship to a sunlit replacement-level horizon" loading="lazy">
        </a>
        <div class="impact-feature-plate">
          <span class="impact-feature-kicker">Desk 07 · Global &amp; Australian Welfare Ledger</span>
          <h3><a href="/impact/">QLAR — Sizing &amp; Ranking Issues Against Replacement</a></h3>
          <hr class="ql-wip-rule">
          <p class="impact-feature-dek">Like WAR in sports analytics, Quality-of-Life-Years Against Replacement measures preventable shortfall below a healthy, non-poor baseline across deaths, illness/agony, and deprivation — then ranks 43 global and Australian issues quantitatively on Important × Neglected × Tractable.</p>
          <hr class="ql-wip-rule">
          <div class="impact-feature-meta">
            <span>GBD 2021 · WHO · World Bank PIP · AIHW · GiveWell · impactverse</span>
            <strong>3.14B global QLAR/yr · 43 issues</strong>
          </div>
          <a class="ql-wip-btn" href="/impact/">Open the Impact Ledger &rarr;</a>
        </div>
      </section>

      <section class="wip-utility" aria-label="Editorial independence and open data provenance">
        <svg class="wip-utility-icon" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <rect x="8" y="10" width="48" height="44" />
          <line x1="8" y1="20" x2="56" y2="20" />
          <line x1="22" y1="20" x2="22" y2="54" />
          <line x1="28" y1="30" x2="48" y2="30" />
          <line x1="28" y1="38" x2="44" y2="38" />
          <line x1="28" y1="46" x2="48" y2="46" />
          <circle cx="15" cy="15" r="1.5" fill="currentColor" />
          <circle cx="21" cy="15" r="1.5" fill="currentColor" />
        </svg>
        <div>
          <h2>Primary public records — zero ads, zero paywalls, zero affiliate bias.</h2>
          <p>Every desk on Public Figures rebuilds automatically from official Australian government APIs, disclosure logs, and peer-reviewed global datasets, with direct links back to every source document and downloadable CSV/JSON.</p>
        </div>
        <div class="wip-utility-actions">
          <a class="btn-wip-outline" href="/about/">Methodology &amp; Sources &rarr;</a>
          <a class="btn-wip-outline" href="https://x.com/publicfiguresau" target="_blank" rel="noopener">Follow @publicfiguresau</a>
        </div>
      </section>
    </div>
`;

const FOI_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-foi">
        <div class="ql-wip-art">
          <img src="/assets/desk-foi-banner.jpg" alt="Woodcut editorial illustration of chained archival cabinets unlocked to reveal statistical tables and a perched owl" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Freedom of Information &amp; Audit Desk</h1>
          <p class="ql-wip-byline"><strong>Desk 01 · Commonwealth Transparency</strong> &nbsp;·&nbsp; 228 Agencies &nbsp;·&nbsp; 5,723 Verified FOI Tables</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Official OAIC agency secrecy metrics, 5,723 verified statistical tables extracted from Commonwealth FOI disclosure logs, and recent ANAO performance audits.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: OAIC · ANAO · 40 Agency Logs &nbsp;·&nbsp; Snapshot: <span id="foi-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#foi-tabs">Explore Scorecard &amp; CSVs &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="FOI headline statistics">
        <div class="stat-cell">
          <div class="stat-k">Verified FOI Datasets</div>
          <div class="stat-v is-accent" id="kpi-foi-datasets">—</div>
          <div class="stat-sub" id="kpi-foi-datasets-sub">Loading manifest…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Public-Interest Refusal</div>
          <div class="stat-v is-bad" id="kpi-foi-refusal">—</div>
          <div class="stat-sub" id="kpi-foi-refusal-sub">Loading OAIC scorecard…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Late Decisions</div>
          <div class="stat-v" id="kpi-foi-late">—</div>
          <div class="stat-sub" id="kpi-foi-late-sub">Loading OAIC scorecard…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Annual Admin Cost</div>
          <div class="stat-v" id="kpi-foi-cost">—</div>
          <div class="stat-sub" id="kpi-foi-cost-sub">Loading OAIC scorecard…</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-foi)" aria-label="Key FOI findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from OAIC &amp; FOI Commons</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Highest Secrecy Rate</div><p class="finding-v" id="foi-find-1">Loading agency refusal rankings…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Late Decisions &amp; Volume</div><p class="finding-v" id="foi-find-2">Loading statutory turnaround data…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Latest ANAO Audit</div><p class="finding-v" id="foi-find-3">Loading Auditor-General releases…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="foi-tabs" role="tablist" aria-label="FOI Desk views">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-scorecard" data-tab="scorecard">1. OAIC Secrecy Scorecard</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-datasets" data-tab="datasets">2. Verified FOI Datasets (5,723)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-anao" data-tab="anao">3. ANAO Performance Audits</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-foi-pdfs" data-tab="foi-pdfs">4. 18k Federal FOI PDF Audit (GPU)</button>
      </div>

      <div id="oaic-status" class="desk-status"></div>

      <section id="panel-scorecard" class="tab-panel" role="tabpanel">
        <div class="figure-block">
          <h2 class="figure-title">43 Years of Commonwealth FOI Requests (1982–83 to 2024–25)</h2>
          <p class="figure-sub">Total requests received (ultramarine) vs non-personal / public-interest requests (brass). Personal requests are dominated by Home Affairs visa &amp; Services Australia records.</p>
          <div class="figure-svg-wrap" id="foi-history-svg"></div>
          <div class="figure-source">
            <span>Source: Office of the Australian Information Commissioner (OAIC) via data.gov.au</span>
            <span>Click column headers below to rank all 228 agencies</span>
          </div>
        </div>

        <div class="view-toggle-bar" role="group" aria-label="OAIC table view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-fview="overview" aria-pressed="true">Overview &amp; Refusals</button>
          <button type="button" class="ctl-btn" data-fview="exemptions" aria-pressed="false">Secrecy Exemptions (s34 / s47C) &amp; Cost</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="oaic-search" type="search" placeholder="Filter agency or portfolio…">
          <button type="button" class="ctl-btn" data-period="2024-25" aria-pressed="true">FY 2024–25</button>
          <button type="button" class="ctl-btn" data-period="ytd" aria-pressed="false">2025–26 Q1–Q3 YTD</button>
          <span class="ctl-count" id="oaic-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="oaic-table">
            <thead id="oaic-thead"></thead>
            <tbody id="oaic-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-datasets" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Verification standard:</strong> Every table below passed automated OCR/text-layer and arithmetic verification. Click any featured find or row to preview its rows inline, download clean CSV, or jump straight to the exact source PDF page.
        </div>

        <div class="featured-list" id="foi-featured-list"></div>

        <div class="controls-bar">
          <input class="ctl-input" id="ds-search" type="search" placeholder="Search titles, takeaways, topics, or agencies…">
          <select class="ctl-select" id="ds-agency" aria-label="Filter by agency">
            <option value="">All agencies</option>
          </select>
          <span class="ctl-count" id="ds-count">Loading…</span>
        </div>
        <div id="ds-status" class="desk-status"></div>

        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="Plain-English description of the statistical table extracted and verified from an agency FOI disclosure log PDF.">Verified Dataset &amp; Plain-English Summary</th>
                <th class="num" data-tip="Number of rows × columns in the stitched, arithmetic-checked CSV table.">Shape</th>
                <th class="num" data-tip="Total verified data cells checked against the original PDF text layer.">Facts</th>
                <th class="num" data-tip="Direct download link to the clean, machine-readable CSV file.">Data</th>
              </tr>
            </thead>
            <tbody id="ds-tbody"></tbody>
          </table>
        </div>
        <button type="button" class="ctl-btn" id="ds-more" hidden>Show more</button>
      </section>

      <section id="panel-anao" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="anao-search" type="search" placeholder="Search Auditor-General reports…">
          <select class="ctl-select" id="anao-fy" aria-label="Filter by financial year">
            <option value="">All years</option>
          </select>
          <span class="ctl-count" id="anao-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="Australian National Audit Office (ANAO) official performance audit report number.">Report</th>
                <th data-tip="Audit title and stated objective examining Commonwealth agency delivery and value for money.">Audit Title &amp; Objective</th>
                <th class="num" data-tip="Date the performance audit report was tabled in Parliament.">Published</th>
              </tr>
            </thead>
            <tbody id="anao-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-foi-pdfs" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Multi-Agency Federal FOI Disclosure Log PDF Audit (18,077 Downloaded PDFs · 29 Commonwealth Agencies · Open-Weights Qwen2.5-7B):</strong> Direct full-text extraction across <strong>1,720 deduplicated text-rich federal FOI disclosure PDFs</strong> auditing statutory FOI Act 1982 exemptions (<code>s22</code>, <code>s47F</code>, <code>s47E</code>, <code>s47C</code> deliberative, <code>s47G</code> commercial, <code>s34</code> Cabinet), dollar amounts, Big-4 consultant mentions, and deep structured findings. Read <a href="/dispatches/australia-18000-federal-foi-pdfs-secrecy-audit-2026/">Dispatch 52 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Federal FOI PDF audit metrics">
          <div class="stat-cell">
            <div class="stat-k">Federal FOI Archive</div>
            <div class="stat-v is-accent" id="kpi-fpdf-tot">—</div>
            <div class="stat-sub" id="kpi-fpdf-tot-sub">Loading FOI PDF audit…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">PDFs Citing Exemptions</div>
            <div class="stat-v is-bad" id="kpi-fpdf-ex">—</div>
            <div class="stat-sub" id="kpi-fpdf-ex-sub">Statutory FOI Act 1982 clauses</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Heavy Redactions (GPU)</div>
            <div class="stat-v is-bad" id="kpi-fpdf-heavy">—</div>
            <div class="stat-sub" id="kpi-fpdf-heavy-sub">Qwen2.5-7B structured severity audit</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">PDFs Citing $ Figures</div>
            <div class="stat-v" id="kpi-fpdf-aud">—</div>
            <div class="stat-sub" id="kpi-fpdf-aud-sub">Contracts, grants &amp; consultant bills</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="FOI PDF Audit view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-fpdf-view="agencies" aria-pressed="true">29 Agencies (Exemption %)</button>
          <button type="button" class="ctl-btn" data-fpdf-view="exemptions" aria-pressed="false">11 Statutory Exemptions</button>
          <button type="button" class="ctl-btn" data-fpdf-view="docs" aria-pressed="false">212 Deep-Audited Disclosures</button>
          <span class="view-toggle-hint">Sources: FOI Commons 18k PDF Archive · Qwen2.5-7B GPU ($0 API)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="fpdf-search" type="search" placeholder="Search agency, exemption (s47C, s34), topic, consultant, or finding…">
          <select class="ctl-select" id="fpdf-agency" aria-label="Filter by agency"><option value="ALL">All 30 agencies</option></select>
          <select class="ctl-select" id="fpdf-redaction" aria-label="Filter by redaction tier">
            <option value="ALL">All redaction tiers</option>
            <option value="Heavy">Heavy redaction</option>
            <option value="Moderate">Moderate redaction</option>
            <option value="Light">Light redaction</option>
            <option value="None">None / unredacted</option>
          </select>
          <span class="ctl-count" id="fpdf-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="fpdf-table">
            <thead id="fpdf-thead"></thead>
            <tbody id="fpdf-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const HOUSING_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-housing">
        <div class="ql-wip-art">
          <img src="/assets/desk-housing-banner.jpg" alt="Woodcut editorial illustration of a tower of blueprints beside a crane hoisting terraced houses toward a dotted target line" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Housing Supply &amp; Council Backlogs</h1>
          <p class="ql-wip-byline"><strong>Desk 02 · Housing &amp; Planning</strong> &nbsp;·&nbsp; National 1.2M Accord Tracker &nbsp;·&nbsp; 128 NSW Councils</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Official ABS national dwelling approvals measured against the 1.2-million Housing Accord target, paired with live NSW council DA turnaround speeds and pending backlogs.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: ABS BA_GCCSA · NSW OnlineDA API &nbsp;·&nbsp; Snapshot: <span id="housing-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#housing-tabs">Inspect Accord &amp; Councils &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Housing headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Rolling 12m Approvals</div>
          <div class="stat-v is-accent" id="kpi-h-rolling">—</div>
          <div class="stat-sub" id="kpi-h-rolling-sub">Loading ABS series…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Accord Cumulative Gap</div>
          <div class="stat-v is-bad" id="kpi-h-gap">—</div>
          <div class="stat-sub" id="kpi-h-gap-sub">Target 20,000/month since Jul 2024</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Attached &amp; Units Share</div>
          <div class="stat-v" id="kpi-h-units">—</div>
          <div class="stat-sub" id="kpi-h-units-sub">Share of rolling 12m approvals</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">NSW Live DA Backlog</div>
          <div class="stat-v" id="kpi-h-nsw">—</div>
          <div class="stat-sub" id="kpi-h-nsw-sub">Loading NSW Planning Portal…</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-housing)" aria-label="Key housing findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from ABS &amp; NSW OnlineDA</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · National Accord Pace</div><p class="finding-v" id="housing-find-1">Loading ABS national pace…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Slowest Council DA Wait</div><p class="finding-v" id="housing-find-2">Loading NSW council turnaround times…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Signed Rents &amp; Bond Claims</div><p class="finding-v" id="housing-find-3">Loading NSW signed rent &amp; bond data…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="housing-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-abs" data-tab="national">1. National 1.2M Target (ABS)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-rents" data-tab="rents">2. Signed Rents &amp; Bond Disputes (NSW &amp; VIC)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-councils" data-tab="councils">3. NSW Council DA League Table (128)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-major" data-tab="major">4. Major NSW Projects</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-insolvencies" data-tab="insolvencies">5. Builder &amp; Corporate Insolvencies (ASIC Dec 2026)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-ghost" data-tab="ghost">6. Satellite Ghost Approvals (327 NSW DAs)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-panels" data-tab="panels">7. NSW Planning Panels &amp; LEC Appeals (2,577)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-migration" data-tab="migration">8. Migration &amp; Population Reshuffle (Jun 2026)</button>
      </div>

      <div id="housing-status" class="desk-status"></div>

      <section id="panel-abs" class="tab-panel" role="tabpanel">
        <div class="figure-block">
          <h2 class="figure-title">Australian Monthly Dwelling Approvals vs National Housing Accord Pace</h2>
          <p class="figure-sub">Detached houses (ultramarine) and attached/apartments (brass), last 48 months. Darker bars mark the Housing Accord window starting July 2024.</p>
          <div class="figure-svg-wrap" id="housing-accord-svg"></div>
          <div class="figure-source">
            <span>Source: Australian Bureau of Statistics (ABS) Building Approvals, Australia (BA_GCCSA, Original)</span>
            <span>Target line: 20,000 dwellings/month = 1.2M over 5 years</span>
          </div>
        </div>

        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="Australian state or territory reported in ABS Building Approvals (BA_GCCSA).">State / Territory</th>
                <th class="num" data-tip="Total residential dwellings approved over the most recent rolling 12 months.">Rolling 12m</th>
                <th class="num" data-tip="Detached houses approved over the rolling 12-month window.">Houses</th>
                <th class="num" data-tip="Apartments, townhouses, and other attached dwellings approved over 12 months.">Units / Other</th>
                <th class="num" data-tip="Share of total approvals that are attached dwellings or apartments.">Units %</th>
                <th class="num" data-tip="Year-on-year percentage change in rolling 12-month dwelling approvals.">YoY %</th>
                <th class="num" data-tip="Single-month dwelling approvals in the latest ABS statistical release.">Latest Month</th>
              </tr>
            </thead>
            <tbody id="states-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-rents" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Actual signed leases — not asking prices:</strong> Built directly from official statutory rental bond registries — <strong>NSW Fair Trading</strong> (801,466 bond lodgements across 2021, 2025 &amp; Jun–Nov 2026 + 229,591 Q1–Q3 2026 bond refunds) and <strong>Homes Victoria RTBA</strong> (26 years of moving annual suburb median rents through Jun 2026).
        </div>

        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Signed rents headline metrics">
          <div class="stat-cell">
            <div class="stat-k">NSW Median Signed Rent</div>
            <div class="stat-v is-bad" id="kpi-r-nsw">—</div>
            <div class="stat-sub" id="kpi-r-nsw-sub">Loading NSW Fair Trading…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Metro Melbourne Median</div>
            <div class="stat-v is-accent" id="kpi-r-vic">—</div>
            <div class="stat-sub" id="kpi-r-vic-sub">Loading Homes Victoria…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">NSW Landlord Bond Claims</div>
            <div class="stat-v" id="kpi-r-claim">—</div>
            <div class="stat-sub" id="kpi-r-claim-sub">Share of Q1–Q3 2026 refunds with agent claim</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">NSW Median Tenancy Stay</div>
            <div class="stat-v" id="kpi-r-stay">—</div>
            <div class="stat-sub" id="kpi-r-stay-sub">Typical tenancy length before refund</div>
          </div>
        </section>

        <figure class="figure-block" style="margin-bottom:1.25rem;">
          <figcaption class="figure-head">
            <h2 class="figure-title">26 Years of Signed Victorian Rents — Metro Melbourne vs Regional Victoria (2000–2026)</h2>
            <p class="figure-sub">Moving annual median weekly rent (All Properties) from official Homes Victoria RTBA quarterly records — showing the flat 2019–2021 pause followed by the post-2021 surge.</p>
          </figcaption>
          <div class="figure-svg-wrap" id="rent-vic-chart"></div>
          <div class="figure-foot">
            <span>Source: Homes Victoria Rental Report (RTBA, Mar 2000 – Jun 2026)</span>
            <span id="rent-vic-foot">146 Victorian suburbs &amp; regional towns tracked</span>
          </div>
        </figure>

        <div class="view-toggle-bar" role="group" aria-label="Rental dataset view">
          <span class="view-toggle-lbl">Dataset:</span>
          <button type="button" class="ctl-btn" data-rview="nsw_rents" aria-pressed="true">NSW Signed Rents by Postcode (2021–2026)</button>
          <button type="button" class="ctl-btn" data-rview="nsw_disputes" aria-pressed="false">NSW Landlord Bond Claims &amp; Stay</button>
          <button type="button" class="ctl-btn" data-rview="vic_suburbs" aria-pressed="false">Victoria Suburb Rents (Jun 2026)</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="rent-search" type="search" placeholder="Search postcode, suburb, or region (e.g. 2026, Bondi, Parramatta, Docklands)…">
          <span class="ctl-count" id="rent-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="rent-table">
            <thead id="rent-thead"></thead>
            <tbody id="rent-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-councils" class="tab-panel" role="tabpanel" hidden>
        <div class="view-toggle-bar" role="group" aria-label="Council table view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-hview-c="speed" aria-pressed="true">Approvals &amp; Speed</button>
          <button type="button" class="ctl-btn" data-hview-c="backlog" aria-pressed="false">Backlog Queue Age &amp; Refusals</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="councils-search" type="search" placeholder="Search NSW council…">
          <span class="ctl-count" id="councils-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="councils-table">
            <thead id="councils-thead"></thead>
            <tbody id="councils-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-major" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="major-search" type="search" placeholder="Search suburb, council, PAN ID, or development type…">
          <span class="ctl-count" id="major-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="Suburb and NSW Local Government Area (council) of the major development application.">Location &amp; Council</th>
                <th data-tip="Proposed residential or mixed-use development description from NSW OnlineDA.">Development</th>
                <th class="num" data-tip="Number of new residential dwellings proposed in this application.">Dwellings</th>
                <th class="num" data-tip="Applicant's estimated construction cost (A$).">Est. Cost</th>
                <th class="num" data-tip="Calendar days from DA lodgement to determination (or current pending age).">Wait</th>
                <th data-tip="Current determination status (Approved, Refused, or Pending Assessment).">Outcome</th>
              </tr>
            </thead>
            <tbody id="major-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-insolvencies" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official ASIC Corporate Insolvency Statistics (Released 7 December 2026, through 22 Nov 2026):</strong> <strong>15,484 construction companies</strong> have entered external administration since July 2021 (1 in every 4 Australian corporate failures). Read <a href="/dispatches/asic-construction-insolvencies-housing/">Dispatch 18 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="ASIC insolvency headline metrics">
          <div class="stat-cell">
            <div class="stat-k">FY 2025–26 Total</div>
            <div class="stat-v is-bad" id="kpi-asic-fy26">—</div>
            <div class="stat-sub" id="kpi-asic-fy26-sub">Loading ASIC Dec 2026…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Builders Lost (Since FY22)</div>
            <div class="stat-v is-bad" id="kpi-asic-const">—</div>
            <div class="stat-sub" id="kpi-asic-const-sub">Construction industry collapses</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">FY 2026–27 YTD</div>
            <div class="stat-v is-accent" id="kpi-asic-ytd">—</div>
            <div class="stat-sub" id="kpi-asic-ytd-sub">Jul–22 Nov 2026 (provisional)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Hospitality (FY26)</div>
            <div class="stat-v" id="kpi-asic-hosp">—</div>
            <div class="stat-sub" id="kpi-asic-hosp-sub">Accommodation &amp; Food Services</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="ASIC insolvency view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-asic-view="industries" aria-pressed="true">By ANZSIC Industry (20)</button>
          <button type="button" class="ctl-btn" data-asic-view="states" aria-pressed="false">By State / Territory</button>
          <span class="view-toggle-hint">Source: ASIC Series 1 &amp; 2 (7 Dec 2026)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="asic-search" type="search" placeholder="Search industry or state (e.g. Construction, Retail, NSW)…">
          <span class="ctl-count" id="asic-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="asic-table">
            <thead id="asic-thead"></thead>
            <tbody id="asic-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-ghost" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>10m Sentinel-2 Satellite + Siamese DINOv2-Base Audit (April 2021 vs April 2026):</strong> Audited <strong>327 approved ≥10-dwelling NSW DAs (25,901 dwellings · A$3.77B)</strong> calibrated against 137 unchanged control lots. <em>Honest caveat:</em> 2023 approvals show 51.8% active change vs 5.0% for 2021 partly because active cranes/earthworks pop at 10m whereas finished dense infill roofs blend back into urban fabric. Read <a href="/dispatches/nsw-ghost-housing-approvals-satellite-audit-2026/">Dispatch 32 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Satellite Ghost Housing headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Approved Dwellings Audited</div>
            <div class="stat-v is-accent" id="kpi-gh-dw">—</div>
            <div class="stat-sub" id="kpi-gh-dw-sub">Loading Sentinel-2 audit…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Confirmed Construction (&gt;P95)</div>
            <div class="stat-v is-good" id="kpi-gh-built">—</div>
            <div class="stat-sub" id="kpi-gh-built-sub">Unmistakable macro-change</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Partial Change (P80–P95)</div>
            <div class="stat-v" id="kpi-gh-part">—</div>
            <div class="stat-sub" id="kpi-gh-part-sub">Moderate spectral/texture shift</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">No Macro-Change (≤P80)</div>
            <div class="stat-v is-bad" id="kpi-gh-ghost">—</div>
            <div class="stat-sub" id="kpi-gh-ghost-sub">Upper bound (incl. settled infill)</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Ghost Housing view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-gh-view="councils" aria-pressed="true">By NSW Council</button>
          <button type="button" class="ctl-btn" data-gh-view="ghost" aria-pressed="false">Largest Unchanged Sites (≤P80)</button>
          <button type="button" class="ctl-btn" data-gh-view="built" aria-pressed="false">Confirmed Active / Built (&gt;P95)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="gh-search" type="search" placeholder="Search council, suburb, or PAN ID (e.g. Blacktown, Sydney, Wollongong)…">
          <span class="ctl-count" id="gh-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="gh-table">
            <thead id="gh-thead"></thead>
            <tbody id="gh-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-panels" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>NSW Regional &amp; Sydney Planning Panels (2,577 matters, 2019–2026) × Land &amp; Environment Court Class 1 Appeals (220 decisions, Jul–Dec 2026):</strong> Scoring 544 raw pre-vote Council Assessment PDFs via 18 structured rubrics (<code>gemini-decision-2</code>, US$0.366 total) lifted out-of-sample refusal AUC from <strong>0.626 &rarr; 0.817</strong> and exposed 4 refused inner-Sydney affordable-housing proposals hidden behind generic portal titles. Read <a href="/dispatches/nsw-planning-panels-lec-appeals-2026/">Dispatch 36 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="NSW Planning Panels headline metrics">
          <div class="stat-cell">
            <div class="stat-k">NSW Panel Matters (2019–26)</div>
            <div class="stat-v is-accent" id="kpi-pp-matters">—</div>
            <div class="stat-sub" id="kpi-pp-matters-sub">Loading NSW Planning Portal…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Pre-Vote PDF Refusal AUC</div>
            <div class="stat-v is-good" id="kpi-pp-auc">—</div>
            <div class="stat-sub" id="kpi-pp-auc-sub">18-rubric calibrated ensemble</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">LEC Class 1 Developer Wins</div>
            <div class="stat-v is-bad" id="kpi-pp-lec">—</div>
            <div class="stat-sub" id="kpi-pp-lec-sub">Jul–Dec 2026 NSW Caselaw</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Median Panel Wait</div>
            <div class="stat-v" id="kpi-pp-wait">—</div>
            <div class="stat-sub" id="kpi-pp-wait-sub">Lodgement to determination</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="NSW Planning Panels view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-pp-view="live" aria-pressed="true">44 Live Pending Projects (Scored Pre-Vote)</button>
          <button type="button" class="ctl-btn" data-pp-view="panels" aria-pressed="false">9 NSW Panels Refusal Spread</button>
          <button type="button" class="ctl-btn" data-pp-view="lec" aria-pressed="false">Top 15 Councils in LEC Appeals</button>
          <span class="view-toggle-hint">Sources: NSW Planning Portal · NSW Caselaw · Decision-2</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="pp-search" type="search" placeholder="Search project, council, panel ref, or zone (e.g. Ballina, Ku-ring-gai, Woollahra, PPSNTH)…">
          <span class="ctl-count" id="pp-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="pp-table">
            <thead id="pp-thead"></thead>
            <tbody id="pp-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-migration" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australian Migration &amp; Population Reshuffle (ABS June 2026 · 27.99M Population):</strong> Live ABS SDMX cross-link of <strong>National &amp; State Components (<code>ERP_COMP_Q</code>)</strong>, <strong>Interstate Corridors (<code>ABS_DEM_QIM</code>)</strong>, <strong>13 Visa Streams (<code>OMAD_VISA</code>)</strong>, and <strong>all 340 SA3 regions (<code>RIME_ROME</code> 2022–2025)</strong> matched against Sep 2026 Childcare Fees. Read <a href="/dispatches/australia-migration-population-reshuffle-2026/">Dispatch 46 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Australian Migration June 2026 metrics">
          <div class="stat-cell">
            <div class="stat-k">Population (Jun 2026)</div>
            <div class="stat-v is-accent" id="kpi-mig-pop">—</div>
            <div class="stat-sub" id="kpi-mig-pop-sub">Loading ABS ERP_COMP_Q…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">FY 2025–26 Net Overseas</div>
            <div class="stat-v is-bad" id="kpi-mig-nom">—</div>
            <div class="stat-sub" id="kpi-mig-nom-sub">Down −46.8% from 538k peak · 73.6% of growth</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">4-Yr Interstate Reshuffle</div>
            <div class="stat-v" id="kpi-mig-nim">—</div>
            <div class="stat-sub" id="kpi-mig-nim-sub">NSW −109.3k vs QLD +95.6k &amp; WA +53.0k</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Top Corridor &amp; Fastest State</div>
            <div class="stat-v is-good" id="kpi-mig-top">—</div>
            <div class="stat-sub" id="kpi-mig-top-sub">340 SA3 regions · 318 matched to Childcare</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Australian Migration view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-mig-view="sa3" aria-pressed="true">All 340 SA3 Regions (4-Yr)</button>
          <button type="button" class="ctl-btn" data-mig-view="states" aria-pressed="false">8 States &amp; Territories</button>
          <button type="button" class="ctl-btn" data-mig-view="corridors" aria-pressed="false">Interstate Corridors</button>
          <button type="button" class="ctl-btn" data-mig-view="visas" aria-pressed="false">13 Visa Streams (2026)</button>
          <span class="view-toggle-hint">Sources: ABS ERP_COMP_Q · ABS_DEM_QIM · OMAD_VISA · RIME_ROME</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="mig-search" type="search" placeholder="Search SA3 region, state, corridor, or visa (e.g. Sydney, Melton, QLD, Student)…">
          <span class="ctl-count" id="mig-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="mig-table">
            <thead id="mig-thead"></thead>
            <tbody id="mig-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const SPEND_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-spend">
        <div class="ql-wip-art">
          <img src="/assets/desk-spend-banner.jpg" alt="Woodcut editorial illustration of a signed contract chained to escalating stacks of ledgers, coin towers, and parliament columns" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Public Spending &amp; Political Donors</h1>
          <p class="ql-wip-byline"><strong>Desk 03 · Federal Procurement &amp; Political Finance</strong> &nbsp;·&nbsp; AusTender OCDS × AEC Cross-Link</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Commonwealth AusTender contract amendments ranked by cost increase, cross-linked against six financial years of AEC political party return receipts.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: AusTender OCDS API · AEC Transparency Register &nbsp;·&nbsp; Snapshot: <span id="spend-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#spend-tabs">Inspect Blowouts &amp; Donors &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Spending headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Total Cost Increases</div>
          <div class="stat-v is-bad" id="kpi-sp-total">—</div>
          <div class="stat-sub" id="kpi-sp-total-sub">Loading AusTender…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Consultancy Overruns</div>
          <div class="stat-v" id="kpi-sp-consult">—</div>
          <div class="stat-sub" id="kpi-sp-consult-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Matched Donor-Contractors</div>
          <div class="stat-v is-accent" id="kpi-sp-aec-n">—</div>
          <div class="stat-sub" id="kpi-sp-aec-n-sub">Loading AEC cross-link…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Matched Party Receipts</div>
          <div class="stat-v" id="kpi-sp-aec-aud">—</div>
          <div class="stat-sub" id="kpi-sp-aec-aud-sub">Loading…</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-spend)" aria-label="Key spending findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from AusTender OCDS &amp; AEC</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Single Largest Blowout</div><p class="finding-v" id="spend-find-1">Loading top contract overrun…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Top Donor-Contractor Match</div><p class="finding-v" id="spend-find-2">Loading AEC corporate cross-links…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Consultancy Amendments</div><p class="finding-v" id="spend-find-3">Loading consultancy share…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="spend-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-blowouts" data-tab="blowouts">1. Contract Cost Overruns (400)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-aec" data-tab="donors">2. AEC Donors × AusTender</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-mp-expenses" data-tab="mp-expenses">3. MP Expenses (IPEA FY 2025–26)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-hansard" data-tab="hansard">4. Hansard × Donors &amp; QLAR (11k Speeches)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-anao-foi" data-tab="anao-foi">5. ANAO Audits (50) &amp; FOI Themes (12k)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-services-australia" data-tab="services-australia">6. Centrelink &amp; Services Australia (Q1 26–27)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-nsw-diaries" data-tab="nsw-diaries">7. NSW Ministerial Diaries (6,616 Mtgs)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-universities" data-tab="universities">8. Universities 2025 × ACNC (43)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-qld-diaries" data-tab="qld-diaries">9. QLD vs NSW Diaries (617 PDFs)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-grants-pork" data-tab="grants-pork">10. Federal Grants × 150 Seats (A$59.3B)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-lobbyists" data-tab="lobbyists">11. Lobbyists × Donors &amp; Diaries (501 Firms)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-inquiries" data-tab="inquiries">12. Parliamentary Inquiry Submissions (10 Inquiries)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-pokies" data-tab="pokies">13. Pokies Poverty Tax × SEIFA &amp; Donors (A$16.68B)</button>
      </div>

      <div id="spend-status" class="desk-status"></div>

      <section id="panel-blowouts" class="tab-panel" role="tabpanel">
        <div class="controls-bar">
          <input class="ctl-input" id="spend-search" type="search" placeholder="Search supplier, agency, or CN…">
          <button type="button" class="ctl-btn" id="spend-consult" aria-pressed="false">Consultancies only</button>
          <span class="ctl-count" id="spend-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="spend-table">
            <thead>
              <tr>
                <th data-sort="supplier" data-default-dir="asc" data-tip="Contracted supplier, Commonwealth buyer agency, and AusTender CN link.">Supplier, Agency &amp; Contract</th>
                <th class="num" data-sort="original_aud" data-tip="Initial signed value on the first AusTender Contract Notice.">Original</th>
                <th class="num" data-sort="final_aud" data-tip="Total contract value after all subsequent AusTender amendments.">Latest Value</th>
                <th class="num" data-sort="overrun_aud" data-tip="Dollar increase between the original signed contract and latest amended total.">Cost Increase</th>
                <th class="num" data-sort="overrun_pct" data-tip="Percentage increase above the original signed contract value.">Increase %</th>
                <th class="num" data-sort="n_amendments" data-tip="Total number of published contract amendment notices in this chain.">Amends</th>
              </tr>
            </thead>
            <tbody id="spend-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-aec" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Methodology note:</strong> <span id="aec-method-note">Exact canonical corporate-name matches between AusTender OCDS amended suppliers and AEC Political Party Return detailed receipts.</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="aec-search" type="search" placeholder="Search matched contractor or agency…">
          <span class="ctl-count" id="aec-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="aec-table">
            <thead>
              <tr>
                <th data-sort="supplier_display" data-default-dir="asc" data-tip="Federal contractor cross-matched by canonical legal entity against AEC political donor returns.">Contractor &amp; Agencies</th>
                <th class="num" data-sort="aec_total_aud" data-tip="Total declared political party donations and receipts across 6 financial years (AEC Transparency Register).">AEC Total</th>
                <th class="num" data-sort="labor_aud" data-tip="Declared receipts to Australian Labor Party branches over the tracked window.">Labor</th>
                <th class="num" data-sort="coalition_aud" data-tip="Declared receipts to Liberal and National Party branches over the tracked window.">Coalition</th>
                <th class="num" data-sort="contract_final_aud" data-tip="Total amended final value of AusTender Commonwealth contracts held by this supplier.">Contract Value</th>
                <th class="num" data-sort="contract_overrun_aud" data-tip="Net dollar increase added via AusTender amendments above original signed contract values.">Contract Overrun</th>
              </tr>
            </thead>
            <tbody id="aec-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-mp-expenses" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official IPEA Parliamentary Expenditure Ledger (FY 2025–26 · 155,967 Claims):</strong> Full-year federal MP, Senator, Minister &amp; Former Prime Minister claims stitched across all four FY 2025–26 quarterly extracts. Read <a href="/dispatches/federal-mp-expenses-ipea-fy26/">Dispatch 14 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="IPEA FY 2025-26 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">FY 2025–26 Total</div>
            <div class="stat-v is-accent" id="kpi-ipea-tot">—</div>
            <div class="stat-sub" id="kpi-ipea-tot-sub">Loading IPEA extracts…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Printing &amp; Comms</div>
            <div class="stat-v is-bad" id="kpi-ipea-print">—</div>
            <div class="stat-sub" id="kpi-ipea-print-sub">Electorate mailouts &amp; flyers</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Travel &amp; Flights</div>
            <div class="stat-v" id="kpi-ipea-trv">—</div>
            <div class="stat-sub" id="kpi-ipea-trv-sub">Staff, flights, COMCAR, family</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Former PMs &amp; MPs</div>
            <div class="stat-v" id="kpi-ipea-pm">—</div>
            <div class="stat-sub" id="kpi-ipea-pm-sub">Post-office statutory bills</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="IPEA quick filter">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-ipea-mode="all" aria-pressed="true">All 280 Offices</button>
          <button type="button" class="ctl-btn" data-ipea-mode="printing" aria-pressed="false">Top Printing &amp; Comms</button>
          <button type="button" class="ctl-btn" data-ipea-mode="family" aria-pressed="false">Top Family Travel</button>
          <button type="button" class="ctl-btn" data-ipea-mode="former" aria-pressed="false">Former PMs &amp; MPs</button>
          <span class="view-toggle-hint">Source: IPEA Q3 2025 – Q2 2026 (data.gov.au)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="ipea-search" type="search" placeholder="Search MP, Senator, electorate, or state…">
          <select class="ctl-select" id="ipea-party" aria-label="Filter by party"><option value="ALL">All parties</option></select>
          <span class="ctl-count" id="ipea-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="ipea-table">
            <thead>
              <tr>
                <th data-sort="name" data-default-dir="asc" data-tip="Federal Parliamentarian, Senator, or Former PM, with party, electorate, and claim count.">Parliamentarian &amp; Electorate</th>
                <th class="num" data-sort="total_aud" data-tip="Total IPEA-reported work expenses across all four quarters of FY 2025–26.">Total Spend</th>
                <th class="num" data-sort="office_fac_aud" data-tip="Electorate/parliamentary office leases, fitouts, and facilities.">Office Fac.</th>
                <th class="num" data-sort="printing_aud" data-tip="Taxpayer-funded printing, postage, newsletters, and communications.">Printing</th>
                <th class="num" data-sort="emp_travel_aud" data-tip="Combined employee travel, scheduled flights, and international travel.">Travel/Air</th>
                <th class="num" data-sort="comcar_aud" data-tip="Chauffeured COMCAR ground transport.">COMCAR</th>
                <th class="num" data-sort="family_aud" data-tip="Combined family/nominee travel and unscheduled charter flights.">Fam/Chart</th>
              </tr>
            </thead>
            <tbody id="ipea-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-hansard" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>2026 Federal Hansard (11,048 Speeches · 3,838 Question Time) × 15,554 AEC Receipts:</strong> GPU semantic topic classification + local open-weights <code>Qwen2.5-7B-Instruct</code> stance audit ($0 API cost). <em>Transparency note:</em> AEC sector totals include both corporate donors and industry-affiliated trade unions (e.g. Mining &amp; Energy Union A$4.03M; CFMEU Construction A$2.34M). Read <a href="/dispatches/australia-parliament-hansard-donors-qlar-2026/">Dispatch 33 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Hansard and Donors headline metrics">
          <div class="stat-cell">
            <div class="stat-k">2026 Speeches Audited</div>
            <div class="stat-v is-accent" id="kpi-han-sp">—</div>
            <div class="stat-sub" id="kpi-han-sp-sub">Loading Hansard corpus…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Partisan / Procedural QT</div>
            <div class="stat-v is-bad" id="kpi-han-part">—</div>
            <div class="stat-sub" id="kpi-han-part-sub">Share of Question Time speeches</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Foreign Aid + Gambling QT</div>
            <div class="stat-v is-bad" id="kpi-han-neg">—</div>
            <div class="stat-sub" id="kpi-han-neg-sub">0.4% Aid · 0.6% Gambling · 0.9% Roads</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Top Pro-Industry Sector</div>
            <div class="stat-v" id="kpi-han-ind">—</div>
            <div class="stat-sub" id="kpi-han-ind-sub">Local Qwen2.5-7B stance audit</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Hansard view mode">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-han-view="topics" aria-pressed="true">Question Time Airtime (17 Topics)</button>
          <button type="button" class="ctl-btn" data-han-view="donors" aria-pressed="false">AEC Donor Sectors × LLM Stance</button>
          <button type="button" class="ctl-btn" data-han-view="samples" aria-pressed="false">Sample LLM-Audited Speeches</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="han-search" type="search" placeholder="Search topic, donor sector, MP/Senator, or summary…">
          <span class="ctl-count" id="han-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="han-table">
            <thead id="han-thead"></thead>
            <tbody id="han-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-anao-foi" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Open-Weights AI Document Audit (<code>Qwen2.5-14B-Instruct</code> + <code>bge-small</code>, $0 API Cost):</strong> 100% valid structured extraction across <strong>50 live ANAO performance audits</strong> (Jun 2025 – Dec 2026), <strong>12,320 federal FOI disclosure requests</strong>, and <strong>230 GiveWell grants (US$1.66B)</strong>. Read <a href="/dispatches/australia-anao-audits-foi-givewell-llm-2026/">Dispatch 34 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="ANAO and FOI headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Clean 'Effective' ANAO Audits</div>
            <div class="stat-v is-bad" id="kpi-an-eff">0 / 50</div>
            <div class="stat-sub" id="kpi-an-eff-sub">Loading ANAO verdicts…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Formal ANAO Recommendations</div>
            <div class="stat-v is-accent" id="kpi-an-recs">—</div>
            <div class="stat-sub" id="kpi-an-recs-sub">54% Governance &amp; Oversight failures</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Federal FOIs Clustered</div>
            <div class="stat-v" id="kpi-an-foi">—</div>
            <div class="stat-sub" id="kpi-an-foi-sub">#1 Tax/ATO (20.3%) · #2 Env (14.2%)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">GiveWell Weak-Evidence Risk</div>
            <div class="stat-v is-bad" id="kpi-an-gw">—</div>
            <div class="stat-sub" id="kpi-an-gw-sub">US$1.66B · only 17.4% RCT-backed</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="ANAO & FOI view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-an-view="anao" aria-pressed="true">ANAO Performance Audits (50)</button>
          <button type="button" class="ctl-btn" data-an-view="foi" aria-pressed="false">Federal FOI Themes (12,320)</button>
          <button type="button" class="ctl-btn" data-an-view="givewell" aria-pressed="false">GiveWell Grants by Category (230)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="an-search" type="search" placeholder="Search agency, audit title, verdict, failure mode, or FOI theme…">
          <span class="ctl-count" id="an-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="an-table">
            <thead id="an-thead"></thead>
            <tbody id="an-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-services-australia" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Services Australia Service Delivery Operational Data (Q3 2023–24 to Q1 2026–27 · Released 8 Dec 2026):</strong> Robot-blocked congestion calls surged <strong>4.51× in 9 months</strong> back to <strong>1,329,953</strong> alongside 1,287,194 hang-ups (<strong>2.62M failed calls</strong>), while Older Australians wait <strong>38m 56s</strong> vs 1m 03s on Health PBS. Read <a href="/dispatches/services-australia-centrelink-wait-backlog-2026/">Dispatch 39 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Services Australia Q1 2026-27 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Failed Calls (Q1 26–27)</div>
            <div class="stat-v is-bad" id="kpi-sa-fail">—</div>
            <div class="stat-sub" id="kpi-sa-fail-sub">Loading Services Australia…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Congestion Rebound</div>
            <div class="stat-v is-bad" id="kpi-sa-cong">—</div>
            <div class="stat-sub" id="kpi-sa-cong-sub">vs Q2 25–26 trough (295k)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Overdue Backlogs</div>
            <div class="stat-v is-accent" id="kpi-sa-back">—</div>
            <div class="stat-sub" id="kpi-sa-back-sub">Child Support + Social Security</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Office Walkouts (318)</div>
            <div class="stat-v" id="kpi-sa-f2f">—</div>
            <div class="stat-sub" id="kpi-sa-f2f-sub">Face-to-face abandoned visits</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Services Australia view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-sa-view="telephony" aria-pressed="true">Phone Lines (26)</button>
          <button type="button" class="ctl-btn" data-sa-view="claims" aria-pressed="false">Payment Backlogs</button>
          <button type="button" class="ctl-btn" data-sa-view="centres" aria-pressed="false">318 Service Centres</button>
          <button type="button" class="ctl-btn" data-sa-view="lgas" aria-pressed="false">532 Councils (SEIFA)</button>
          <button type="button" class="ctl-btn" data-sa-view="trend" aria-pressed="false">11-Quarter Trend</button>
          <span class="view-toggle-hint">Source: Services Australia (data.gov.au, 8 Dec 2026) × ABS SEIFA</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="sa-search" type="search" placeholder="Search phone queue, payment, Service Centre, or council…">
          <span class="ctl-count" id="sa-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="sa-table">
            <thead id="sa-thead"></thead>
            <tbody id="sa-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-nsw-diaries" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>NSW Cabinet Office Ministers’ Diary Disclosures (164 PDFs · Q1 2025 – Q3 2026) × AEC Political Donors:</strong> Parsed <strong>6,616 meetings</strong> across 22 NSW cabinet ministers and classified/verified <strong>199 AEC donors (A$63.35M in receipts · 783 meetings)</strong> using open-weights GPU AI (Qwen2.5-7B-Instruct + BAAI/bge-small). Read <a href="/dispatches/nsw-ministerial-diaries-donors-2026/">Dispatch 40 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="NSW Ministerial Diaries metrics">
          <div class="stat-cell">
            <div class="stat-k">Meetings Parsed</div>
            <div class="stat-v is-accent" id="kpi-nd-mtgs">—</div>
            <div class="stat-sub" id="kpi-nd-mtgs-sub">Loading 164 NSW diary PDFs…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Verified AEC Donors</div>
            <div class="stat-v is-bad" id="kpi-nd-donors">—</div>
            <div class="stat-sub" id="kpi-nd-donors-sub">783 cabinet meetings (11.8%)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Generic Purpose Dodge</div>
            <div class="stat-v is-bad" id="kpi-nd-gen">—</div>
            <div class="stat-sub" id="kpi-nd-gen-sub">Daley 82.9% · Catley 81.1% · Kamper 80.8%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Top Donor Sector</div>
            <div class="stat-v" id="kpi-nd-sec">—</div>
            <div class="stat-sub" id="kpi-nd-sec-sub">Highest verified donor access share</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="NSW Ministerial Diaries view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-nd-view="donors" aria-pressed="true">199 Verified AEC Donors</button>
          <button type="button" class="ctl-btn" data-nd-view="ministers" aria-pressed="false">22 NSW Ministers (Dodge %)</button>
          <button type="button" class="ctl-btn" data-nd-view="sectors" aria-pressed="false">12 Lobby Sectors</button>
          <button type="button" class="ctl-btn" data-nd-view="orgs" aria-pressed="false">Top 250 Organisations</button>
          <span class="view-toggle-hint">Sources: NSW Cabinet Office (164 PDFs) × AEC Transparency Register</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="nd-search" type="search" placeholder="Search minister, org, donor, or sector (e.g. Manildra, HSU)…">
          <span class="ctl-count" id="nd-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="nd-table">
            <thead id="nd-thead"></thead>
            <tbody id="nd-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-universities" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australian Higher Education 2025 (1.57M Students) × ACNC 2024 University Finances &amp; Executive Pay:</strong> Exact cross-link of all <strong>43 Australian universities</strong> (Dept of Education Tables 2.5–2.8, 15.1–15.9, 17.3) with <strong>ACNC 2024 charity filings</strong> (42 matched; Torrens is private for-profit). Read <a href="/dispatches/australia-universities-international-attrition-pay-2026/">Dispatch 45 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Australian Universities 2025 metrics">
          <div class="stat-cell">
            <div class="stat-k">2025 University Students</div>
            <div class="stat-v is-accent" id="kpi-uni-tot">—</div>
            <div class="stat-sub" id="kpi-uni-tot-sub">Loading 43 Australian universities…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Overseas Concentration</div>
            <div class="stat-v is-bad" id="kpi-uni-intl">—</div>
            <div class="stat-sub" id="kpi-uni-intl-sub">53.2% of all PG coursework · 3 unis &gt;50%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Sector Revenue &amp; Deficits</div>
            <div class="stat-v" id="kpi-uni-rev">—</div>
            <div class="stat-sub" id="kpi-uni-rev-sub">Loading ACNC 2024 surpluses &amp; deficits…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Exec (KMP) Pay &amp; Attrition</div>
            <div class="stat-v is-bad" id="kpi-uni-kmp">—</div>
            <div class="stat-sub" id="kpi-uni-kmp-sub">Go8 4.7% vs Regional 18.3% dropout (3.9×)</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Australian Universities view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-uni-view="all" aria-pressed="true">All 43 Universities</button>
          <button type="button" class="ctl-btn" data-uni-view="intl" aria-pressed="false">International &amp; Completion</button>
          <button type="button" class="ctl-btn" data-uni-view="fin" aria-pressed="false">Finances &amp; Exec (KMP) Pay</button>
          <button type="button" class="ctl-btn" data-uni-view="groups" aria-pressed="false">6 University Groups</button>
          <span class="view-toggle-hint">Sources: Dept of Education 2025 × ACNC 2024 AIS</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="uni-search" type="search" placeholder="Search university, state, or group (e.g. Sydney, Monash, Group of Eight, WA)…">
          <span class="ctl-count" id="uni-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="uni-table">
            <thead id="uni-thead"></thead>
            <tbody id="uni-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-qld-diaries" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Queensland Ministerial &amp; Assistant Ministerial Diaries (617 PDFs · Jan 2025 – Oct 2026) × NSW Head-to-Head × AEC Donors:</strong> Parsed <strong>36,535 diary rows (16,014 external stakeholder meetings)</strong> across 28 Crisafulli LNP ministers via Qwen2.5-14B-Instruct — exposing <strong>50.7% generic "Portfolio Matters" non-answers (3.0× worse than NSW’s 16.9%)</strong> and <strong>196 verified AEC donors (A$58.85M)</strong>. Read <a href="/dispatches/qld-vs-nsw-ministerial-diaries-donors-2026/">Dispatch 47 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Queensland Ministerial Diaries metrics">
          <div class="stat-cell">
            <div class="stat-k">QLD Generic Dodge %</div>
            <div class="stat-v is-bad" id="kpi-qd-dodge">—</div>
            <div class="stat-sub" id="kpi-qd-dodge-sub">Loading 617 QLD diary PDFs…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">External Meetings</div>
            <div class="stat-v is-accent" id="kpi-qd-mtgs">—</div>
            <div class="stat-sub" id="kpi-qd-mtgs-sub">28 ministers · Jan 2025 – Oct 2026</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Verified AEC Donors</div>
            <div class="stat-v is-bad" id="kpi-qd-donors">—</div>
            <div class="stat-sub" id="kpi-qd-donors-sub">Strict federal AEC 6-yr match</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">QLD vs NSW Sector Shift</div>
            <div class="stat-v" id="kpi-qd-gap">—</div>
            <div class="stat-sub" id="kpi-qd-gap-sub">Same 12-sector taxonomy</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="QLD Ministerial Diaries view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-qd-view="ministers" aria-pressed="true">28 QLD Ministers (Dodge %)</button>
          <button type="button" class="ctl-btn" data-qd-view="showdown" aria-pressed="false">QLD LNP vs NSW Labor Sectors</button>
          <button type="button" class="ctl-btn" data-qd-view="donors" aria-pressed="false">196 Verified AEC Donors</button>
          <button type="button" class="ctl-btn" data-qd-view="orgs" aria-pressed="false">Top 250 Organisations</button>
          <span class="view-toggle-hint">Sources: cabinet.qld.gov.au (617 PDFs) × AEC Transparency Register</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="qd-search" type="search" placeholder="Search minister, org, donor, or sector (e.g. Nicholls, Frecklington, Santos, Sportsbet, QRC)…">
          <span class="ctl-count" id="qd-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="qd-table">
            <thead id="qd-thead"></thead>
            <tbody id="qd-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-grants-pork" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official Commonwealth GrantConnect (147,750 Awards · A$59.34B · Jan 2025 – Dec 2026) × AEC 2025 Final Electorate Margins:</strong> Exposes <strong>A$27.41B (46.2%)</strong> awarded via Closed Non-Competitive or Ad-Hoc processes (<strong>2.9× Open Competitive</strong>), a <strong>3.1× Q1 2025 pre-election grant surge</strong>, and an honest CBD-headquarters myth-check across all 150 federal seats. Read <a href="/dispatches/australia-federal-grants-marginal-electorates-2026/">Dispatch 51 &rarr;</a> or compare seats on <a href="/electorates/">My Federal Seat &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="GrantConnect 2025-26 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Total Federal Grants</div>
            <div class="stat-v is-accent" id="kpi-gc-tot">—</div>
            <div class="stat-sub" id="kpi-gc-tot-sub">Loading GrantConnect 2025–26…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Non-Competitive / Ad-Hoc</div>
            <div class="stat-v is-bad" id="kpi-gc-disc">—</div>
            <div class="stat-sub" id="kpi-gc-disc-sub">Closed Non-Comp vs Open Competitive</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Pre-Election Surge</div>
            <div class="stat-v is-bad" id="kpi-gc-surge">—</div>
            <div class="stat-sub" id="kpi-gc-surge-sub">Q1 2025 vs Q4 2025 awards</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Highest Non-Comp Dept</div>
            <div class="stat-v" id="kpi-gc-ag">—</div>
            <div class="stat-sub" id="kpi-gc-ag-sub">Departmental competition gap</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="GrantConnect view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-gc-view="electorates" aria-pressed="true">All 150 Federal Electorates</button>
          <button type="button" class="ctl-btn" data-gc-view="agencies" aria-pressed="false">25 Commonwealth Agencies</button>
          <button type="button" class="ctl-btn" data-gc-view="bands" aria-pressed="false">Margin Band Myth-Check</button>
          <button type="button" class="ctl-btn" data-gc-view="top_grants" aria-pressed="false">Top 150 Discretionary Grants</button>
          <span class="view-toggle-hint">Sources: grants.gov.au (8 Quarterly XLSX) × AEC 2025 Final Results</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="gc-search" type="search" placeholder="Search electorate, MP, agency, recipient, or grant program…">
          <select class="ctl-select" id="gc-band-filter" aria-label="Filter by margin band">
            <option value="ALL">All 150 seats</option>
            <option value="Marginal (<4%)">Marginal (&lt;4%)</option>
            <option value="Fairly Safe (4-10%)">Fairly Safe (4–10%)</option>
            <option value="Safe (>=10%)">Safe (&ge;10%)</option>
          </select>
          <span class="ctl-count" id="gc-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="gc-table">
            <thead id="gc-thead"></thead>
            <tbody id="gc-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-lobbyists" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australia’s Multi-State Lobbyists &amp; Political Influence Graph (501 Registered Firms · 4,666 Clients · 114 VIC Gov Affairs Directors):</strong> Live cross-join of the official <strong>NSW Electoral Commission</strong> and <strong>Victorian Lobbyists Registers</strong> against <strong>6 years of federal AEC political donations</strong> and <strong>22,630 external NSW &amp; QLD Ministerial Diary meetings</strong>. Exposes <strong>849 clients hiring ≥2 lobbying firms at once</strong> and <strong>103 Triple-Crown power players</strong>. Read <a href="/dispatches/australia-lobbyists-influence-graph-donors-diaries-2026/">Dispatch 53 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Lobbyists Influence Graph metrics">
          <div class="stat-cell">
            <div class="stat-k">Registered Lobby Firms</div>
            <div class="stat-v is-accent" id="kpi-lob-firms">—</div>
            <div class="stat-sub" id="kpi-lob-firms-sub">Loading NSW + VIC Registers…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Disclosed Corporate Clients</div>
            <div class="stat-v" id="kpi-lob-clients">—</div>
            <div class="stat-sub" id="kpi-lob-clients-sub">Multi-firm hedging across party lines</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Triple-Crown Players</div>
            <div class="stat-v is-bad" id="kpi-lob-triple">—</div>
            <div class="stat-sub" id="kpi-lob-triple-sub">Lobbyist + AEC Donor + Cabinet Diary</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Client AEC Donations</div>
            <div class="stat-v is-bad" id="kpi-lob-aec">—</div>
            <div class="stat-sub" id="kpi-lob-aec-sub">Strict canonical corporate match</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Lobbyists Influence view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-lob-view="firms" aria-pressed="true">501 Lobbying Firms</button>
          <button type="button" class="ctl-btn" data-lob-view="triple" aria-pressed="false">103 Triple-Crown Clients</button>
          <button type="button" class="ctl-btn" data-lob-view="multi" aria-pressed="false">Multi-Firm Clients (≥2 Firms)</button>
          <button type="button" class="ctl-btn" data-lob-view="gads" aria-pressed="false">114 VIC In-House Directors</button>
          <span class="view-toggle-hint">Sources: NSW Electoral Commission · VIC Register · AEC · NSW/QLD Diaries</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="lob-search" type="search" placeholder="Search lobbying firm, client, Santos, Sportsbet, Uber, Barton Deakin, PremierState…">
          <span class="ctl-count" id="lob-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="lob-table">
            <thead id="lob-thead"></thead>
            <tbody id="lob-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-inquiries" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australian Parliamentary Committee Inquiry Submissions Audit (10 Flagship Inquiries · Official APH PDFs × Colab GPU Qwen2.5-7B, $0 API Cost):</strong> Direct full-text classification of official submissions across Supermarket Prices, Cost of Living, Adopting AI, Housing/Rentals, Bank Closures, Greenwashing, Optus Outage, PwC Consultancies, Middle Arm Gas, and Online Gambling — cross-linked to AEC donors and registered lobbyists. Read <a href="/dispatches/australia-parliament-inquiries-submissions-gpu-audit-2026/">Dispatch 56 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Parliamentary Inquiries Audit metrics">
          <div class="stat-cell">
            <div class="stat-k">Official Submissions Audited</div>
            <div class="stat-v is-accent" id="kpi-inq-tot">—</div>
            <div class="stat-sub" id="kpi-inq-tot-sub">Loading APH submissions…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Anti-Regulation Gap</div>
            <div class="stat-v is-bad" id="kpi-inq-ind">—</div>
            <div class="stat-sub" id="kpi-inq-ind-sub">Industry vs Civil Society</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Commercial Self-Interest</div>
            <div class="stat-v is-bad" id="kpi-inq-self">—</div>
            <div class="stat-sub" id="kpi-inq-self-sub">Defending sector revenue vs public interest</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">AEC Donors &amp; Lobbyists</div>
            <div class="stat-v" id="kpi-inq-don">—</div>
            <div class="stat-sub" id="kpi-inq-don-sub">Cross-linked to political finance</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Parliamentary Inquiries view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-inq-view="inquiries" aria-pressed="true">10 Flagship Inquiries</button>
          <button type="button" class="ctl-btn" data-inq-view="types" aria-pressed="false">By Submitter Type</button>
          <button type="button" class="ctl-btn" data-inq-view="submissions" aria-pressed="false">Search All Audited PDFs</button>
          <span class="view-toggle-hint">Every row links directly to its official APH DocumentStore PDF</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="inq-search" type="search" placeholder="Search submitter, inquiry, or policy ask…">
          <select class="ctl-select" id="inq-filter" aria-label="Filter by inquiry"><option value="ALL">All 10 inquiries</option></select>
          <select class="ctl-select" id="inq-stance" aria-label="Filter by stance">
            <option value="ALL">All stances</option>
            <option value="Pro-Reform">Pro-Reform</option>
            <option value="Anti-Regulation">Anti-Regulation</option>
            <option value="Mixed">Mixed</option>
          </select>
          <span class="ctl-count" id="inq-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="inq-table">
            <thead id="inq-thead"></thead>
            <tbody id="inq-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-pokies" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australia&rsquo;s A$16.68B East Coast Pokies Poverty Tax (241 NSW, QLD &amp; VIC Councils &times; ABS SEIFA 2021 &times; AEC Gambling Donors &amp; Cabinet Diaries):</strong> Official Liquor &amp; Gaming NSW (FY25&ndash;26), QLD OLGR (Dec 2025&ndash;Nov 2026) &amp; VIC VGCCC (FY23&ndash;24) poker-machine losses joined directly to council disadvantage and political influence. Read <a href="/dispatches/australia-pokies-poverty-tax-seifa-donors-2026/">Dispatch 58 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="East Coast Pokies Poverty Tax KPIs">
          <div class="stat-cell">
            <div class="stat-k">Annual East Coast Losses</div>
            <div class="stat-v is-bad" id="kpi-pok-tot">—</div>
            <div class="stat-sub" id="kpi-pok-tot-sub">Loading 241 councils…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Poverty Tax Ratio</div>
            <div class="stat-v is-bad" id="kpi-pok-ratio">—</div>
            <div class="stat-sub" id="kpi-pok-ratio-sub">Deciles 1–2 vs Decile 10 per adult</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Worst Council (Fairfield)</div>
            <div class="stat-v is-bad" id="kpi-pok-top">—</div>
            <div class="stat-sub" id="kpi-pok-top-sub">SEIFA Decile 1 · Western Sydney</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Gambling Lobby Access</div>
            <div class="stat-v is-accent" id="kpi-pok-lobby">—</div>
            <div class="stat-sub" id="kpi-pok-lobby-sub">AEC receipts &amp; Cabinet meetings</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Pokies explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-pok-view="lgas" aria-pressed="true">All 241 Councils (LGAs)</button>
          <button type="button" class="ctl-btn" data-pok-view="deciles" aria-pressed="false">SEIFA Decile 1–10 Curve</button>
          <button type="button" class="ctl-btn" data-pok-view="donors" aria-pressed="false">Gambling AEC Donors (A$5.77M)</button>
          <button type="button" class="ctl-btn" data-pok-view="diaries" aria-pressed="false">Cabinet Diary Meetings (160)</button>
        </div>
        <div class="controls-bar" id="pok-controls">
          <input class="ctl-input" id="pok-search" type="search" placeholder="Search council, state, or gambling donor (e.g. Fairfield, ClubsNSW)…">
          <select class="ctl-select" id="pok-state" aria-label="Filter by state">
            <option value="ALL">All 3 States (NSW, QLD, VIC)</option>
            <option value="NSW">NSW (128 LGAs · FY25–26)</option>
            <option value="QLD">QLD (34 LGAs · Nov 2026)</option>
            <option value="VIC">VIC (79 LGAs · FY23–24)</option>
          </select>
          <select class="ctl-select" id="pok-decile" aria-label="Filter by SEIFA decile">
            <option value="ALL">All SEIFA Deciles (1–10)</option>
            <option value="POOR">Most Disadvantaged (Deciles 1–3)</option>
            <option value="MID">Middle (Deciles 4–7)</option>
            <option value="RICH">Least Disadvantaged (Deciles 8–10)</option>
          </select>
          <span class="ctl-count" id="pok-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="pok-table">
            <thead id="pok-thead"></thead>
            <tbody id="pok-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const HEALTH_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-health">
        <div class="ql-wip-art">
          <img src="/assets/desk-health-banner.jpg" alt="Woodcut editorial illustration of an Australian public hospital clock tower, waiting queue along a colonnade, and sunlit ward door" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Australian Public Hospital Wait Finder</h1>
          <p class="ql-wip-byline"><strong>Desk 04 · Public Health Systems</strong> &nbsp;·&nbsp; 663 Public Hospitals &nbsp;·&nbsp; 18 AIHW Metrics &nbsp;·&nbsp; 11 Surgical Procedures</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Hospital volume (admissions, ED visits &amp; elective surgeries), emergency 4-hour &amp; 90th-percentile waits, Category 1–3 surgery delays, Golden Staph infections, hand hygiene, and cost efficiency across Australia’s public hospitals.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Source: AIHW MyHospitals Public API &nbsp;·&nbsp; Snapshot: <span id="health-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#health-tabs">Search Public Hospitals &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Hospital headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Public Hospitals</div>
          <div class="stat-v is-accent" id="kpi-he-total">—</div>
          <div class="stat-sub" id="kpi-he-total-sub">Loading AIHW…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Median ED Within 4h</div>
          <div class="stat-v" id="kpi-he-ed">—</div>
          <div class="stat-sub" id="kpi-he-ed-sub">All-hospital median</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Lowest Major ED 4h</div>
          <div class="stat-v is-bad" id="kpi-he-worst">—</div>
          <div class="stat-sub" id="kpi-he-worst-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Cat 3 Surgery Median</div>
          <div class="stat-v" id="kpi-he-surg">—</div>
          <div class="stat-sub" id="kpi-he-surg-sub">Loading…</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-health)" aria-label="Key hospital findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from AIHW MyHospitals</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Lowest Major ED Rate</div><p class="finding-v" id="health-find-1">Loading emergency throughput…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Severe Bed-Block</div><p class="finding-v" id="health-find-2">Loading admitted patient wait times…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Longest Surgery Queue</div><p class="finding-v" id="health-find-3">Loading elective procedure waits…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="health-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-hospitals" data-tab="hospitals">1. Hospital Explorer (663)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-procedures" data-tab="procedures">2. Elective Surgery by Procedure</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-bulk-billing" data-tab="bulk-billing">3. GP Bulk Billing by Council (506)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-ndis" data-tab="ndis">4. NDIS Budgets &amp; Thin Markets (Sep 2026)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-pbs" data-tab="pbs">5. PBS Drug Spending (FY 2025–26)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-phi" data-tab="phi">6. Private Health &amp; Medical Gaps (APRA Sep 2026)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-aged-care" data-tab="aged-care">7. Aged Care Homes &amp; Bans (2,596)</button>
      </div>

      <div id="health-status" class="desk-status"></div>

      <section id="panel-hospitals" class="tab-panel" role="tabpanel">
        <div class="view-toggle-bar" role="group" aria-label="Hospital table metric view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-hview="overview" aria-pressed="true">Overview &amp; Size</button>
          <button type="button" class="ctl-btn" data-hview="ed" aria-pressed="false">Emergency Crowding (P90)</button>
          <button type="button" class="ctl-btn" data-hview="surgery" aria-pressed="false">Elective Surgery (Cat 1–3)</button>
          <button type="button" class="ctl-btn" data-hview="safety" aria-pressed="false">Safety &amp; Cost (AIHW)</button>
          <span class="view-toggle-hint">Hover any column header for definition · Click any row for all 18 metrics</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="health-search" type="search" placeholder="Search hospital or health network…">
          <select class="ctl-select" id="health-state" aria-label="Filter by state"><option value="">All states</option></select>
          <select class="ctl-select" id="health-peer" aria-label="Filter by peer group"><option value="">All peer groups</option></select>
          <span class="ctl-count" id="health-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="health-table">
            <thead id="health-thead"></thead>
            <tbody id="health-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-procedures" class="tab-panel" role="tabpanel" hidden>
        <div class="figure-block">
          <h2 class="figure-title">Elective Surgery Wait Spread Across Australian Public Hospitals</h2>
          <p class="figure-sub">Ultramarine bar shows national hospital median wait days; brass dot marks the longest hospital median recorded by AIHW.</p>
          <div class="figure-svg-wrap" id="health-proc-svg"></div>
          <div class="figure-source">
            <span>Source: AIHW MyHospitals Elective Surgery Waiting Times (2024–25)</span>
            <span>Median vs longest hospital wait (days)</span>
          </div>
        </div>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="Elective surgery procedure or clinical urgency category tracked by AIHW.">Procedure / Urgency Category</th>
                <th class="num" data-tip="Number of Australian public hospitals reporting median waits for this procedure.">Hospitals Reporting</th>
                <th class="num" data-tip="Typical (median) wait time in days across reporting public hospitals.">National Median</th>
                <th class="num" data-tip="Highest single-hospital median wait recorded nationally for this procedure.">Longest Hospital Median</th>
              </tr>
            </thead>
            <tbody id="proc-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-bulk-billing" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>AIHW Medicare GP Bulk Billing (506 Australian Councils · through Oct 2026):</strong> Track every Local Government Area's bulk-billing rate one year after the November 2025 universal bulk-billing expansion (+5.8 pp nationally to <strong>83.6%</strong>; +8.9 pp for ages 16–64; +A$1.41B in extra incentives). Read <a href="/dispatches/medicare-bulk-billing-one-year/">Dispatch 09 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Medicare bulk billing headline metrics">
          <div class="stat-cell">
            <div class="stat-k">National GP Rate</div>
            <div class="stat-v is-accent" id="kpi-bb-rate">—</div>
            <div class="stat-sub" id="kpi-bb-rate-sub">Loading AIHW monthly data…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Working-Age (16–64)</div>
            <div class="stat-v is-good" id="kpi-bb-adult">—</div>
            <div class="stat-sub" id="kpi-bb-adult-sub">Post-Nov 2025 rebound</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Added Incentive Spend</div>
            <div class="stat-v is-bad" id="kpi-bb-inc">—</div>
            <div class="stat-sub" id="kpi-bb-inc-sub">Extra 12m cost vs prior year</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Extra Cost / Added Visit</div>
            <div class="stat-v" id="kpi-bb-marg">—</div>
            <div class="stat-sub" id="kpi-bb-marg-sub">Inframarginal subsidy ratio</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Bulk billing quick filter">
          <span class="view-toggle-lbl">Filter:</span>
          <button type="button" class="ctl-btn" data-bb-mode="all" aria-pressed="true">All Councils (506)</button>
          <button type="button" class="ctl-btn" data-bb-mode="deserts" aria-pressed="false">Major Deserts (&lt;65%)</button>
          <button type="button" class="ctl-btn" data-bb-mode="jumpers" aria-pressed="false">Biggest Jumpers (+10 pp)</button>
          <span class="view-toggle-hint">Source: AIHW Monthly Medicare Data (Oct 2026)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="bb-search" type="search" placeholder="Search council / LGA or state (e.g. Subiaco, Bendigo, Fairfield, Darwin)…">
          <select class="ctl-select" id="bb-state" aria-label="Filter by state"><option value="">All states</option></select>
          <span class="ctl-count" id="bb-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="bb-table">
            <thead>
              <tr>
                <th data-sort="lga" data-default-dir="asc" data-tip="Australian Local Government Area (council) and state/territory.">Council (LGA) &amp; State</th>
                <th class="num" data-sort="rate_latest_pct" data-default-dir="asc" data-tip="Share of all GP attendances bulk billed in October 2026 (service date).">Oct 2026 %</th>
                <th class="num" data-sort="rate_oct25_pct" data-default-dir="asc" data-tip="Share of GP attendances bulk billed in October 2025 (final month before the Nov 2025 expansion).">Oct 2025 %</th>
                <th class="num" data-sort="delta_12m_pp" data-tip="12-month percentage-point change from October 2025 to October 2026.">12m Jump</th>
                <th class="num" data-sort="rate_16_64_pct" data-default-dir="asc" data-tip="Working-age adult (16–64) GP bulk-billing rate in October 2026.">Ages 16–64</th>
                <th class="num" data-sort="bb_services_12m" data-tip="Total bulk-billed GP attendances delivered over the 12 months Nov 2025–Oct 2026.">12m BB Visits</th>
              </tr>
            </thead>
            <tbody id="bb-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-ndis" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official NDIS Quarterly Open Data (30 September 2026):</strong> Explore <strong>792,304 active participants</strong>, <strong>A$68.93B</strong> in committed plans, <strong>80 Service Districts</strong> ranked by thin-market utilisation, and <strong>426 councils</strong> with 5-year growth (Dec 2021–Sep 2026). Read <a href="/dispatches/ndis-plan-budgets-thin-markets/">Dispatch 12 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="NDIS Sep 2026 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Active Participants</div>
            <div class="stat-v is-accent" id="kpi-ndis-ppl">—</div>
            <div class="stat-sub" id="kpi-ndis-ppl-sub">Loading NDIS Sep 2026 data…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Committed Budgets</div>
            <div class="stat-v" id="kpi-ndis-bud">—</div>
            <div class="stat-sub" id="kpi-ndis-bud-sub">Annualised support plans</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Children Aged 0–14</div>
            <div class="stat-v" id="kpi-ndis-kids">—</div>
            <div class="stat-sub" id="kpi-ndis-kids-sub">Share of active participants</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Remote vs Metro Gap</div>
            <div class="stat-v is-bad" id="kpi-ndis-gap">—</div>
            <div class="stat-sub" id="kpi-ndis-gap-sub">Thin-market utilisation chasm</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="NDIS explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-ndis-view="districts" aria-pressed="true">80 Service Districts (Thin Markets)</button>
          <button type="button" class="ctl-btn" data-ndis-view="lgas" aria-pressed="false">426 LGAs (5-Yr Growth)</button>
          <button type="button" class="ctl-btn" data-ndis-view="disabilities" aria-pressed="false">17 Disability Groups</button>
          <button type="button" class="ctl-btn" data-ndis-view="ages" aria-pressed="false">9 Age Bands</button>
          <span class="view-toggle-hint">Source: NDIA Data &amp; Insights (30 Sep 2026)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="ndis-search" type="search" placeholder="Search district, council, state, or disability…">
          <span class="ctl-count" id="ndis-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="ndis-table">
            <thead id="ndis-thead"></thead>
            <tbody id="ndis-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-pbs" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official PBS Date of Supply Microdata (FY 2025–26 · 334.2M Prescriptions):</strong> Published taxpayer expenditure (list price prior to confidential SPA manufacturer rebates) across Australia’s top subsidised medicines and WHO ATC classes. Read <a href="/dispatches/pbs-drug-spending-qlar-fy26/">Dispatch 16 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="PBS FY 2025-26 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Taxpayer Spend (List)</div>
            <div class="stat-v is-accent" id="kpi-pbs-govt">—</div>
            <div class="stat-sub" id="kpi-pbs-govt-sub">Loading PBS FY 2025–26…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Total Prescriptions</div>
            <div class="stat-v" id="kpi-pbs-scripts">—</div>
            <div class="stat-sub" id="kpi-pbs-scripts-sub">Dispensed across Australia</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">≥A$3k/Script Share</div>
            <div class="stat-v is-bad" id="kpi-pbs-high">—</div>
            <div class="stat-sub" id="kpi-pbs-high-sub">Ultra-high-cost specialty drugs</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">ADHD Scripts (FY26)</div>
            <div class="stat-v is-bad" id="kpi-pbs-adhd">—</div>
            <div class="stat-sub" id="kpi-pbs-adhd-sub">1-year dispensing surge</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="PBS explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-pbs-view="drugs" aria-pressed="true">Top 250 PBS Drugs</button>
          <button type="button" class="ctl-btn" data-pbs-view="surgers" aria-pressed="false">Fastest YoY Surgers</button>
          <button type="button" class="ctl-btn" data-pbs-view="atc" aria-pressed="false">WHO ATC Classes (15)</button>
          <span class="view-toggle-hint">Source: Dept. of Health PBS Date of Supply (pbs.gov.au)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="pbs-search" type="search" placeholder="Search medicine, brand, or ATC class (e.g. Ozempic, Dupilumab, Vyvanse)…">
          <span class="ctl-count" id="pbs-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="pbs-table">
            <thead id="pbs-thead"></thead>
            <tbody id="pbs-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-phi" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>APRA Quarterly Private Health Insurance Statistics (Sep 2026, released Nov 2026) × AIHW Public Hospitals:</strong> A$35.04B annual revenue, <strong>72.8% of hospital policies</strong> now carry reduced cover or exclusions (up from 36.4% in 2007), insurers booked <strong>A$5.83B in 3-year net profit</strong>, and just <strong>2.0% of specialist bills (&gt;200% MBS)</strong> caused 56.6% of Australia’s A$1.74B in-hospital out-of-pocket medical gaps. Read <a href="/dispatches/australia-private-health-insurance-gaps-apra-2026/">Dispatch 38 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="APRA PHI headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Insurance Revenue (YE Sep 26)</div>
            <div class="stat-v is-accent" id="kpi-phi-rev">—</div>
            <div class="stat-sub" id="kpi-phi-rev-sub">Loading APRA Sep 2026…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Excluded / Reduced Cover</div>
            <div class="stat-v is-bad" id="kpi-phi-excl">—</div>
            <div class="stat-sub" id="kpi-phi-excl-sub">Share of 6.30M hospital policies</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">In-Hospital Medical Gaps</div>
            <div class="stat-v is-bad" id="kpi-phi-oop">—</div>
            <div class="stat-sub" id="kpi-phi-oop-sub">Patient out-of-pocket (YE Sep 26)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Hospital Coverage (Sep 26)</div>
            <div class="stat-v" id="kpi-phi-cov">—</div>
            <div class="stat-sub" id="kpi-phi-cov-sub">Population with private hospital cover</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="APRA PHI explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-phi-view="states" aria-pressed="true">8 States: Coverage × Gaps × AIHW Waits</button>
          <button type="button" class="ctl-btn" data-phi-view="tiers" aria-pressed="false">MBS Fee Gap Tiers (&gt;200% MBS)</button>
          <button type="button" class="ctl-btn" data-phi-view="exclusions" aria-pressed="false">19-Yr Policy Exclusion Trend (2007–26)</button>
          <span class="view-toggle-hint">Sources: APRA Sep 2026 PHI · AIHW MyHospitals</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="phi-search" type="search" placeholder="Filter state, gap tier, or year (e.g. ACT, NSW, 200%, 2026)…">
          <span class="ctl-count" id="phi-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="phi-table">
            <thead id="phi-thead"></thead>
            <tbody id="phi-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-aged-care" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>AIHW Aged Care Homes Register (30 June 2026 · 2,596 Homes / 226,165 Beds) × ACQSC Banning Orders × NPI Top-300 Polluters:</strong> For-profit chains hold <strong>48.2% of beds in wealthy D9</strong> vs 18.4% in D5, <strong>132 nursing homes (11,975 beds)</strong> sit within 10 km of a Top-300 polluter, and worker banning orders surged <strong>+110% in 2026 (288 bans)</strong>. Read <a href="/dispatches/australia-aged-care-homes-pollution-bans-2026/">Dispatch 41 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Australian Aged Care headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Aged Care Homes</div>
            <div class="stat-v is-accent" id="kpi-ac-homes">—</div>
            <div class="stat-sub" id="kpi-ac-homes-sub">Loading AIHW June 2026 register…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">2026 Worker Bans</div>
            <div class="stat-v is-bad" id="kpi-ac-bans">—</div>
            <div class="stat-sub" id="kpi-ac-bans-sub">ACQSC Register of Banning Orders</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Within 10km of NPI</div>
            <div class="stat-v is-bad" id="kpi-ac-npi">—</div>
            <div class="stat-sub" id="kpi-ac-npi-sub">0.0% in SEIFA D10 vs 17.9% in D4</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Top 10 Providers</div>
            <div class="stat-v" id="kpi-ac-top10">—</div>
            <div class="stat-sub" id="kpi-ac-top10-sub">Opal/DPG &amp; Estia lead consolidation</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Aged Care explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-ac-view="npi" aria-pressed="true">132 Polluter-Exposed Homes</button>
          <button type="button" class="ctl-btn" data-ac-view="providers" aria-pressed="false">Top 100 Providers (661 Total)</button>
          <button type="button" class="ctl-btn" data-ac-view="states" aria-pressed="false">8 States &amp; Worker Bans</button>
          <button type="button" class="ctl-btn" data-ac-view="seifa" aria-pressed="false">Wealth Deciles (D1–D10)</button>
          <span class="view-toggle-hint">Sources: AIHW GEN (Jun 2026) · ACQSC (2023–26) · NPI Top-300</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="ac-search" type="search" placeholder="Search home, suburb, provider, or polluter (e.g. Morwell, Opal)…">
          <span class="ctl-count" id="ac-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="ac-table">
            <thead id="ac-thead"></thead>
            <tbody id="ac-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const COST_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-cost">
        <div class="ql-wip-art">
          <img src="/assets/desk-cost-banner.jpg" alt="Woodcut editorial illustration of a bank vault door on a cliff, electricity pylons with oscillating waves, pressure dial, and scales" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Ad-Free Cost of Living Register</h1>
          <p class="ql-wip-byline"><strong>Desk 05 · Consumer Data Right &amp; Energy</strong> &nbsp;·&nbsp; Zero Affiliate Links &nbsp;·&nbsp; Live AEMO &amp; CDR APIs</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Zero affiliate links or paid placements. Variable mortgages, savings bonus cliffs, retail energy standing-offer taxes, live AEMO 5-minute NEM wholesale power, and WA FuelWatch.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: CDR Banking &amp; Energy · AEMO · FuelWatch &nbsp;·&nbsp; Snapshot: <span id="cost-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#cost-tabs">Compare Live Rates &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Cost of living metrics">
        <div class="stat-cell">
          <div class="stat-k">Median Variable Mortgage</div>
          <div class="stat-v is-accent" id="kpi-c-mort">—</div>
          <div class="stat-sub" id="kpi-c-mort-sub">Loading CDR Banking…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Savings Loyalty Cliffs</div>
          <div class="stat-v is-bad" id="kpi-c-cliff">—</div>
          <div class="stat-sub" id="kpi-c-cliff-sub">Loading CDR Savings…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Energy Standing-Offer Tax</div>
          <div class="stat-v is-bad" id="kpi-c-energy">—</div>
          <div class="stat-sub" id="kpi-c-energy-sub">Loading CDR Energy…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">NSW1 Wholesale Power</div>
          <div class="stat-v" id="kpi-c-aemo">—</div>
          <div class="stat-sub" id="kpi-c-aemo-sub">Loading AEMO NEMWEB…</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-cost)" aria-label="Key cost of living findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from CDR Banking, Energy &amp; AEMO</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Lowest Variable Mortgage</div><p class="finding-v" id="cost-find-1">Loading CDR mortgage rates…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Steepest Savings Cliff</div><p class="finding-v" id="cost-find-2">Loading savings bonus hoops…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Energy Standing-Offer Gap</div><p class="finding-v" id="cost-find-3">Loading retail energy plans…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="cost-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-mort" data-tab="mortgages">1. Variable Mortgages (CDR)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-sav" data-tab="savings">2. Savings Bonus Cliffs (150)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-energy" data-tab="energy">3. Energy Plans, NEM &amp; Fuel</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-pokies" data-tab="pokies">4. Victoria Pokies (483 Venues)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-welfare" data-tab="welfare">5. DSS Welfare &amp; Rent Assistance (Sep 2026)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-solar" data-tab="solar">6. Solar &amp; Home Batteries (CER Oct 2026)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-super" data-tab="super">7. Superannuation Fees (APRA Aug 2026)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-childcare" data-tab="childcare">8. Childcare Fees &amp; Cap Trap (Sep 2026)</button>
      </div>

      <div id="cost-status" class="desk-status"></div>

      <section id="panel-mort" class="tab-panel" role="tabpanel">
        <div class="controls-bar">
          <input class="ctl-input" id="mort-search" type="search" placeholder="Search lender or mortgage product…">
          <span class="ctl-count" id="mort-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="mort-table">
            <thead>
              <tr>
                <th data-sort="brand" data-default-dir="asc" data-tip="Authorised bank or lender publishing live rates via the Australian Consumer Data Right (CDR) API.">Lender &amp; Lowest OO P&amp;I Variable</th>
                <th class="num" data-sort="var_rate_pct" data-default-dir="asc" data-tip="Lowest advertised owner-occupier principal-and-interest variable home loan rate.">Variable</th>
                <th class="num" data-sort="comp_rate_pct" data-default-dir="asc" data-tip="Statutory comparison rate combining interest rate plus standard upfront and ongoing fees.">Comparison</th>
                <th class="num" data-sort="fixed_2y_pct" data-default-dir="asc" data-tip="Lowest 2-year fixed owner-occupier P&amp;I rate published by this lender.">2y Fixed</th>
                <th data-sort="lvr_hint" data-default-dir="asc" data-tip="Maximum Loan-to-Value Ratio tier required to qualify for this headline rate (e.g. ≤60% LVR needs 40% deposit).">LVR Hint</th>
              </tr>
            </thead>
            <tbody id="mort-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-sav" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>What is the savings loyalty cliff?</strong> Miss a single monthly hoop (deposit threshold, card transactions, or balance growth) and headline bonus rates collapse to the base rate — often by more than 5 percentage points.
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="sav-search" type="search" placeholder="Search bank, savings account, or hoop condition…">
          <span class="ctl-count" id="sav-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="sav-table">
            <thead>
              <tr>
                <th data-sort="brand" data-default-dir="asc" data-tip="Australian bank and savings account retrieved live from ACCC Consumer Data Right (CDR) open banking feeds.">Bank &amp; Account</th>
                <th class="num" data-sort="base_pct" data-tip="Ongoing base interest rate paid if you miss even one monthly bonus condition (e.g. balance dip or card spend).">Base Rate</th>
                <th class="num" data-sort="headline_pct" data-tip="Advertised maximum interest rate when all monthly bonus hurdles are met.">Headline</th>
                <th class="num" data-sort="cliff_pp" data-tip="Percentage-point drop from Headline to Base Rate if you miss a monthly condition ('loyalty/hoop cliff').">Bonus Cliff</th>
                <th data-tip="Summary of the monthly hoops required to earn the headline bonus rate.">Monthly Condition</th>
              </tr>
            </thead>
            <tbody id="sav-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-energy" class="tab-panel" role="tabpanel" hidden>
        <div class="split-grid-5" id="aemo-regions"></div>
        <div class="split-grid-2 note-strip" id="fuel-summary" style="border-left-color:var(--brass)"></div>

        <div class="controls-bar">
          <input class="ctl-input" id="eng-search" type="search" placeholder="Search retailer, plan name, or network distributor…">
          <select class="ctl-select" id="eng-type" aria-label="Filter offer type">
            <option value="">All offer types</option>
            <option value="MARKET">Market offers</option>
            <option value="STANDING">Standing offers</option>
          </select>
          <span class="ctl-count" id="eng-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="eng-table">
            <thead>
              <tr>
                <th data-sort="brand" data-default-dir="asc" data-tip="Electricity retailer, tariff plan name, and local distribution network from ACCC CDR Energy.">Retailer, Plan &amp; Network</th>
                <th data-sort="type" data-default-dir="asc" data-tip="STANDING = default fallback tariff (often hundreds of dollars dearer); MARKET = competitive retail offer.">Offer</th>
                <th class="num" data-sort="est_4000kwh_aud" data-default-dir="asc" data-tip="Estimated annual electricity bill for a standard 4,000 kWh household (supply + usage charges).">Est. 4,000 kWh</th>
                <th class="num" data-sort="daily_supply_aud" data-default-dir="asc" data-tip="Fixed daily network &amp; metering supply charge (A$/day) paid before using any electricity.">Supply</th>
                <th class="num" data-sort="usage_cents_kwh" data-default-dir="asc" data-tip="Single-rate or peak electricity consumption tariff (cents per kWh).">Usage</th>
                <th class="num" data-sort="solar_fit_cents" data-tip="Solar feed-in tariff (cents per kWh) credited for excess rooftop solar exported to the grid.">Solar FiT</th>
              </tr>
            </thead>
            <tbody id="eng-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-pokies" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>VGCCC Victoria Venue-Level Pokies Register (FY 2024–25 · Excl. Crown Casino):</strong> Search every licensed pub and club in Victoria (<strong>483 venues</strong>, <strong>26,258 machines</strong>, <strong>A$3.15B</strong> annual losses = <strong>A$8.62M/day</strong>) and all <strong>70 councils</strong>. Read <a href="/dispatches/victoria-pokies-losses-venues/">Dispatch 13 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Victoria pokies headline metrics">
          <div class="stat-cell">
            <div class="stat-k">FY 2024–25 Losses</div>
            <div class="stat-v is-bad" id="kpi-pok-tot">—</div>
            <div class="stat-sub" id="kpi-pok-tot-sub">Loading VGCCC register…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Avg Loss / Machine</div>
            <div class="stat-v is-accent" id="kpi-pok-egm">—</div>
            <div class="stat-sub" id="kpi-pok-egm-sub">Across all operating EGMs</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Commercial Pubs Share</div>
            <div class="stat-v" id="kpi-pok-hot">—</div>
            <div class="stat-sub" id="kpi-pok-hot-sub">Hotels vs community clubs</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">#1 Single Venue</div>
            <div class="stat-v is-bad" id="kpi-pok-top">—</div>
            <div class="stat-sub" id="kpi-pok-top-sub">Highest-grossing suburban pub</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Victoria pokies explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-pokies-view="venues" aria-pressed="true">All 483 Pubs &amp; Clubs</button>
          <button type="button" class="ctl-btn" data-pokies-view="lgas" aria-pressed="false">70 Victorian Councils (LGAs)</button>
          <span class="view-toggle-hint">Source: VGCCC Official EGM Expenditure (FY 2024–25)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="pokies-search" type="search" placeholder="Search pub, RSL, club, or council (e.g. Brimbank, Plough, Bendigo)…">
          <select class="ctl-select" id="pokies-type" aria-label="Filter venue type">
            <option value="ALL">All venue types</option>
            <option value="Hotel">Hotels (Pubs)</option>
            <option value="Club">Clubs (RSL/Sporting)</option>
          </select>
          <span class="ctl-count" id="pokies-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="pokies-table">
            <thead id="pokies-thead"></thead>
            <tbody id="pokies-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-welfare" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official DSS Payment Recipient Demographics (Released 9 December 2026 · through Sep 2026):</strong> Track <strong>1.44M Commonwealth Rent Assistance</strong>, <strong>926k JobSeeker</strong>, <strong>856k DSP</strong> &amp; <strong>2.66M Age Pension</strong> recipients across all <strong>547 councils</strong> and <strong>150 federal electorates</strong> (joined with sitting MP expenses). Read <a href="/dispatches/dss-welfare-rent-assistance-pokies-sep2026/">Dispatch 20 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="DSS Sep 2026 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Rent Assistance (CRA)</div>
            <div class="stat-v is-bad" id="kpi-dss-cra">—</div>
            <div class="stat-sub" id="kpi-dss-cra-sub">Loading DSS Sep 2026…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">JobSeeker Recipients</div>
            <div class="stat-v is-accent" id="kpi-dss-js">—</div>
            <div class="stat-sub" id="kpi-dss-js-sub">Unemployed &amp; job seekers</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Disability Pension (DSP)</div>
            <div class="stat-v" id="kpi-dss-dsp">—</div>
            <div class="stat-sub" id="kpi-dss-dsp-sub">DSP &amp; Age Pension</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">VIC Pokies × CRA %</div>
            <div class="stat-v is-bad" id="kpi-dss-rho">—</div>
            <div class="stat-sub" id="kpi-dss-rho-sub">Spearman overlap (70 VIC LGAs)</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="DSS explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-dss-view="lgas" aria-pressed="true">547 Australian Councils (LGAs)</button>
          <button type="button" class="ctl-btn" data-dss-view="electorates" aria-pressed="false">150 Federal Electorates × MP Expenses</button>
          <span class="view-toggle-hint">Source: DSS Payment Demographics (9 Dec 2026)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="dss-search" type="search" placeholder="Search council, electorate, state, or MP (e.g. Playford, Whyalla, Forde, Fowler)…">
          <span class="ctl-count" id="dss-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="dss-table">
            <thead id="dss-thead"></thead>
            <tbody id="dss-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-solar" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Clean Energy Regulator (CER) Postcode Solar PV &amp; Cheaper Home Batteries (Jul 2025 – Oct 2026) × ABS SEIFA &amp; ATO:</strong> Track <strong>582,649 subsidised home batteries (16.24 GWh · ~A$4.84B STCs)</strong> and <strong>4.59M rooftop solar systems</strong> across <strong>2,121 Australian postcodes</strong>. Read <a href="/dispatches/australia-solar-battery-rebate-divide-2026/">Dispatch 26: Who Captured Australia’s A$4.84B Home Battery Boom &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="CER Solar and Battery headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Est. Battery Subsidies</div>
            <div class="stat-v is-accent" id="kpi-sol-sub">—</div>
            <div class="stat-sub" id="kpi-sol-sub-sub">Loading CER Oct 2026…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">IER Homeowner Divide</div>
            <div class="stat-v is-bad" id="kpi-sol-gap">—</div>
            <div class="stat-sub" id="kpi-sol-gap-sub">ABS Economic Resources D9–10 vs D1–2</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Batteries × ABS IER</div>
            <div class="stat-v is-good" id="kpi-sol-rho">—</div>
            <div class="stat-sub" id="kpi-sol-rho-sub">Spearman across populated postcodes</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Cumulative Rooftop PV</div>
            <div class="stat-v" id="kpi-sol-pv">—</div>
            <div class="stat-sub" id="kpi-sol-pv-sub">Small-scale solar installations</div>
          </div>
        </section>

        <div class="figure-block" style="padding:0.9rem 1.05rem;margin-bottom:1rem;">
          <div style="font-family:var(--font-meta);font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted);margin-bottom:0.2rem;">Federal Home Battery Subsidy per Resident by ABS SEIFA Economic Resources Decile (D1 = Highest Renters → D10 = Detached Homeowners)</div>
          <div id="solar-ier-bars"></div>
        </div>

        <div class="view-toggle-bar" role="group" aria-label="CER solar postcode view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-solar-view="top_subsidy" aria-pressed="true">Top 150 by Battery Subsidy ($)</button>
          <button type="button" class="ctl-btn" data-solar-view="top_rate" aria-pressed="false">Top 100 Per-Capita Battery Rate</button>
          <button type="button" class="ctl-btn" data-solar-view="deserts" aria-pressed="false">100 Lowest-Solar Postcodes</button>
          <span class="view-toggle-hint">Sources: CER (Oct 2026) · ABS SEIFA 2021 · ATO FY24</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="solar-search" type="search" placeholder="Search postcode, suburb, council, or state (e.g. 2765, Tarneit, Kellyville, Blacktown)…">
          <span class="ctl-count" id="solar-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="solar-table">
            <thead id="solar-thead"></thead>
            <tbody id="solar-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-super" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>APRA Comprehensive Product Performance Package (CPPP · As at 30 June 2026, released 28 August 2026):</strong> Compare all <strong>50 Australian MySuper funds</strong> (<strong>A$1.33T assets · 15.89M accounts · ~A$11.16B/yr fees</strong>) on 10-year net returns, APRA Performance Test margins, and fees. Read <a href="/dispatches/australia-mysuper-fees-performance-apra-2026/">Dispatch 28: A$1.33T in Default Super &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="APRA MySuper headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Total MySuper Assets</div>
            <div class="stat-v is-accent" id="kpi-sup-assets">—</div>
            <div class="stat-sub" id="kpi-sup-assets-sub">Loading APRA Aug 2026…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Trailed Simple Index (10y)</div>
            <div class="stat-v is-bad" id="kpi-sup-idx">—</div>
            <div class="stat-sub" id="kpi-sup-idx-sub">vs APRA passive reference portfolio</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Negative APRA Margin</div>
            <div class="stat-v is-bad" id="kpi-sup-neg">—</div>
            <div class="stat-sub" id="kpi-sup-neg-sub">Funds with &lt; 0 bps Performance Test</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Fee Spread (A$50k)</div>
            <div class="stat-v is-good" id="kpi-sup-fee">—</div>
            <div class="stat-sub" id="kpi-sup-fee-sub">Lowest vs highest total annual fee</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="APRA MySuper filter">
          <span class="view-toggle-lbl">Filter:</span>
          <button type="button" class="ctl-btn" data-super-filter="all" aria-pressed="true">All 50 MySuper Funds</button>
          <button type="button" class="ctl-btn" data-super-filter="public" aria-pressed="false">Public Offer Only</button>
          <button type="button" class="ctl-btn" data-super-filter="neg_pt" aria-pressed="false">Negative APRA Margin (15)</button>
          <button type="button" class="ctl-btn" data-super-filter="low_fee" aria-pressed="false">Low Fee (≤ A$360 / $50k)</button>
          <span class="view-toggle-hint">Source: APRA CPPP MySuper (28 Aug 2026)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="super-search" type="search" placeholder="Search fund or product (e.g. AustralianSuper, Hostplus, Vanguard, BUSSQ, ART, MLC)…">
          <span class="ctl-count" id="super-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="super-table">
            <thead id="super-thead"></thead>
            <tbody id="super-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-childcare" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Department of Education Child Care Subsidy Report (September Quarter 2026 · 318 SA3 Regions × ABS 2024 ERP):</strong> Federal CCS hit <strong>A$15.54B/yr</strong> across <strong>1.42M children</strong> and <strong>15,444 services</strong>, while <strong>38.2% (3,809/9,960)</strong> of long-day-care centres now charge above the federal hourly cap (ACT 83.4%, WA 48.7%, NSW 44.3%). Read <a href="/dispatches/australia-childcare-fees-cap-trap-2026/">Dispatch 43 &rarr;</a>
        </div>
        <section class="stat-ledger" aria-label="Childcare CCS headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Rolling 12m Federal CCS</div>
            <div class="stat-v is-accent" id="kpi-cc-ccs">—</div>
            <div class="stat-sub" id="kpi-cc-ccs-sub">Loading Dept of Education Sep 2026…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">CBDC Centres Above Cap</div>
            <div class="stat-v is-bad" id="kpi-cc-cap">—</div>
            <div class="stat-sub" id="kpi-cc-cap-sub">Parents pay 100% of excess out of pocket</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Mean CBDC Hourly Fee</div>
            <div class="stat-v" id="kpi-cc-fee">—</div>
            <div class="stat-sub" id="kpi-cc-fee-sub">Sep 2025 → Sep 2026 YoY inflation</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Priciest SA3 Region</div>
            <div class="stat-v is-bad" id="kpi-cc-top">—</div>
            <div class="stat-sub" id="kpi-cc-top-sub">3.6× national fee spread across 318 SA3s</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Childcare view mode">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-cc-view="sa3" aria-pressed="true">318 SA3 Regions (Fees &amp; Above Cap)</button>
          <button type="button" class="ctl-btn" data-cc-view="states" aria-pressed="false">8 States &amp; Territories</button>
          <button type="button" class="ctl-btn" data-cc-view="quarterly" aria-pressed="false">5-Quarter Trend (2025–2026)</button>
          <span class="view-toggle-hint">Click any column header to sort</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cc-search" type="search" placeholder="Search SA3 region or state (e.g. Mosman, Canberra, Pilbara, QLD)…">
          <span class="ctl-count" id="cc-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cc-table">
            <thead id="cc-thead"></thead>
            <tbody id="cc-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const ENV_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-environment">
        <div class="ql-wip-art">
          <img src="/assets/desk-environment-banner.jpg" alt="Woodcut editorial illustration of industrial smokestacks and layered mine strata transitioning into Australian eucalyptus trees" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Industrial Pollution &amp; Mortality Map</h1>
          <p class="ql-wip-byline"><strong>Desk 06 · Environmental Reporting</strong> &nbsp;·&nbsp; 2,514 NPI Facilities &nbsp;·&nbsp; 2,414 ABS SA2 Communities</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Official National Pollutant Inventory air emissions spatial-joined with ABS 2024 population to map estimated premature industrial PM2.5 mortality across Australia — plus postcode and facility lookup for PM2.5, SO&#8322;, NOx, lead, mercury, arsenic, and benzene.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: DCCEEW NPI &nbsp;·&nbsp; ABS 2024 SA2 ERP &nbsp;·&nbsp; WHO 2021 AQG &nbsp;·&nbsp; Updated: <span id="env-updated">Loading…</span></span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#env-tabs">Explore Mortality Map &amp; Postcodes &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Environment headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Industrial Facilities</div>
          <div class="stat-v is-accent" id="kpi-e-fac">—</div>
          <div class="stat-sub" id="kpi-e-fac-sub">Loading NPI…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">National PM2.5</div>
          <div class="stat-v" id="kpi-e-pm25">—</div>
          <div class="stat-sub" id="kpi-e-pm25-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">National SO&#8322;</div>
          <div class="stat-v" id="kpi-e-so2">—</div>
          <div class="stat-sub" id="kpi-e-so2-sub">Loading…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Est. Industrial Deaths / Yr</div>
          <div class="stat-v is-bad" id="kpi-e-mort">—</div>
          <div class="stat-sub" id="kpi-e-mort-sub">Loading spatial model…</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-environment)" aria-label="Key environment findings">
        <div class="desk-findings-head">
          <h2>What the Latest Records Show</h2>
          <span>Auto-computed from DCCEEW NPI &amp; ABS 2024 ERP</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Estimated Premature Deaths</div><p class="finding-v" id="env-find-3">Loading calibrated mortality model…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Top PM2.5 Postcode</div><p class="finding-v" id="env-find-1">Loading postcode emissions…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Largest Single Toxin Emitter</div><p class="finding-v" id="env-find-2">Loading industrial facilities…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="env-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-mort" data-tab="mortality">1. Mortality &amp; Exposure Map</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-pc" data-tab="postcodes">2. By Postcode (Top 300)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-fac" data-tab="facilities">3. Industrial Facilities (300)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-nat" data-tab="national">4. National Pollutant Trends</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-carbon" data-tab="carbon">5. Corporate Carbon × Tax (NGER FY25)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-heat" data-tab="heat">6. Urban Heat &amp; Canopy (1,128 SA2s)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-bushfire" data-tab="bushfire">7. Bushfire Smoke &amp; WUI Cliff</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-methane" data-tab="methane">8. Satellite Methane (58 AU Sites)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-flood" data-tab="flood">9. Floodplain &amp; Climate Cliff (2,349 SA2s)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-coal-trajectory" data-tab="coal-trajectory">10. 8-Yr Coal Mortality Trajectory (2018–25)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-electorate-heat" data-tab="electorate-heat">11. All-150 Electorates Heat Atlas</button>
      </div>

      <div id="env-status" class="desk-status"></div>

      <section id="panel-mort" class="tab-panel" role="tabpanel">
        <div class="note-strip" id="env-mort-note">
          <strong>Calibrated Industrial PM2.5 Mortality Model:</strong> Combines all 2,098 active 2024/25 NPI air-emitting facilities (primary PM2.5 + secondary sulfate/nitrate from SO&#8322; and NOx) with official ABS 2024 SA2 population (27.19M people across 2,414 communities) using the WHO 2021 AQG log-linear dose-response (RR = 1.08 per 10 &micro;g/m&sup3;), calibrated so active post-Liddell coal power stations match ~665 deaths/yr (Ewald 2018 / <em>Lethal Power</em> 2020). <strong>Honest caveats:</strong> isotropic radial dispersion does not model hourly wind roses, stack exit height, or inversions (most sensitive for extreme close-range SO&#8322; emitters like Mount Isa); figures reflect <em>industrial NPI point sources only</em> and exclude road traffic, woodsmoke, and bushfires (which drive the rest of Australia's ~3,200+ total annual air-pollution deaths).
        </div>

        <div class="view-toggle-bar" role="group" aria-label="Map region zoom">
          <span class="view-toggle-lbl">Zoom:</span>
          <button type="button" class="ctl-btn" data-mzoom="all" aria-pressed="true">All Australia</button>
          <button type="button" class="ctl-btn" data-mzoom="nsw" aria-pressed="false">NSW · Hunter / Sydney</button>
          <button type="button" class="ctl-btn" data-mzoom="vic" aria-pressed="false">VIC · Latrobe / Melb</button>
          <button type="button" class="ctl-btn" data-mzoom="qld_se" aria-pressed="false">QLD · SE / Gladstone</button>
          <button type="button" class="ctl-btn" data-mzoom="mt_isa" aria-pressed="false">QLD · Mount Isa</button>
          <button type="button" class="ctl-btn" data-mzoom="wa" aria-pressed="false">WA · Perth / Collie</button>
          <button type="button" class="ctl-btn" data-mzoom="sa" aria-pressed="false">SA · Port Pirie</button>
        </div>

        <div class="view-toggle-bar" role="group" aria-label="Map view mode and overlays">
          <span class="view-toggle-lbl">Map View:</span>
          <button type="button" class="ctl-btn" data-mlayer="sources" aria-pressed="true">Primary Sources + Plumes</button>
          <button type="button" class="ctl-btn" data-mlayer="sa2" aria-pressed="false">Suburb Dots (SA2)</button>
          <button type="button" class="ctl-btn" data-mlayer="both" aria-pressed="false">Both</button>
          <button type="button" class="ctl-btn" id="env-hosp-toggle" aria-pressed="false" data-tip-title="Public Hospitals Overlay" data-tip="Overlay Australia's 663 public hospitals (AIHW MyHospitals) on the industrial air-pollution map">+ Public Hospitals</button>
          <span class="view-toggle-lbl" id="env-metric-lbl" style="margin-left:0.5rem">Suburb Metric:</span>
          <button type="button" class="ctl-btn" data-mmetric="deaths" aria-pressed="true">Annual Deaths</button>
          <button type="button" class="ctl-btn" data-mmetric="rate" aria-pressed="false">Per-Capita (/100k)</button>
        </div>

        <div class="controls-bar env-map-jumpbar">
          <input class="ctl-input" id="env-map-jump" type="search" list="env-map-datalist" placeholder="Jump on map to facility, suburb, SA2, or hospital (e.g. Eraring, Mount Isa, Wollongong)…" autocomplete="off">
          <datalist id="env-map-datalist"></datalist>
          <button type="button" class="ctl-btn" id="env-map-jump-go">Zoom to Location</button>
          <button type="button" class="ctl-btn" id="env-map-reset">Reset Australia View</button>
        </div>

        <figure class="figure-block env-map-figure">
          <figcaption class="figure-head">
            <h2 class="figure-title" id="env-map-title">Primary Industrial Sources of Premature Air-Pollution Deaths — Australia</h2>
            <p class="figure-sub" id="env-map-sub">Proportional markers show Australia's highest-impact industrial emitters coloured by sector; click any facility to reveal its modeled 50% and 80% mortality reach rings, or switch to Suburb Dots (SA2) to inspect local communities.</p>
          </figcaption>
          <div class="env-map-wrap env-leaflet-host" id="env-mort-map" aria-label="Interactive pan-and-zoom map of estimated Australian industrial air-pollution mortality"></div>
          <div class="env-map-legend" id="env-map-legend"></div>
          <div class="figure-foot">
            <span>Sources: DCCEEW NPI (2024/25) &middot; ABS 2024 SA2 ERP &middot; WHO 2021 AQG (RR 1.08 / 10 &micro;g/m&sup3;) &middot; Basemap &copy; Esri / OSM</span>
            <span id="env-map-range">Uncertainty band: 0.65&times;&ndash;1.45&times; central estimate</span>
          </div>
        </figure>

        <figure class="figure-block" id="env-closure-block" style="margin-bottom:1.35rem;">
          <figcaption class="figure-head">
            <h2 class="figure-title">Projected Mortality Drop as Announced Coal Power Stations Retire (2025&ndash;2040)</h2>
            <p class="figure-sub">Modeled national industrial PM2.5 premature deaths/year if AEMO-announced coal retirement dates hold (holding non-coal industry constant). Every year an aging station like Eraring (144 deaths/yr) or Bayswater (106/yr) stays open carries a measurable mortality toll.</p>
          </figcaption>
          <div class="figure-svg-wrap" id="env-closure-chart"></div>
          <div class="figure-foot">
            <span>Retirement dates: AEMO 2024 ISP &amp; operator announcements (subject to state reliability extensions)</span>
            <span id="env-closure-foot">Projected saving by 2035: ~455 lives/yr (~5,235 QLARs/yr)</span>
          </div>
        </figure>

        <div class="view-toggle-bar" role="group" aria-label="Mortality breakdown table">
          <span class="view-toggle-lbl">Breakdown:</span>
          <button type="button" class="ctl-btn" data-mtab="facilities" aria-pressed="true">Top Emitting Facilities (120)</button>
          <button type="button" class="ctl-btn" data-mtab="communities" aria-pressed="false">Affected Communities (SA2)</button>
          <button type="button" class="ctl-btn" data-mtab="industries" aria-pressed="false">By Industry Sector</button>
          <button type="button" class="ctl-btn" data-mtab="states" aria-pressed="false">By State &amp; Territory</button>
          <span class="view-toggle-hint">Click any facility or community row to locate it on the map</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="env-mort-search" type="search" placeholder="Search facility, community, industry, or state…">
          <select class="ctl-select" id="env-mort-state" aria-label="Filter mortality table by state"><option value="">All states</option></select>
          <span class="ctl-count" id="env-mort-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="env-mort-table">
            <thead id="env-mort-thead"></thead>
            <tbody id="env-mort-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-pc" class="tab-panel" role="tabpanel" hidden>
        <div class="controls-bar">
          <input class="ctl-input" id="env-pc-search" type="search" placeholder="Search postcode, suburb, or emitter…">
          <select class="ctl-select" id="env-pc-state" aria-label="Filter by state"><option value="">All states</option></select>
          <span class="ctl-count" id="env-pc-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="env-pc-table">
            <thead>
              <tr>
                <th data-sort="postcode" data-default-dir="asc" data-tip="Australian postcode and suburbs containing NPI-reporting industrial sites.">Postcode &amp; Suburbs</th>
                <th data-sort="top_facility" data-default-dir="asc" data-tip="Single largest industrial emitter inside this postcode.">Largest Emitter</th>
                <th class="num" data-sort="pm25_tonnes" data-tip="Fine particulate matter ≤2.5 microns (tonnes/yr) — penetrates deep into lungs and bloodstream.">PM2.5</th>
                <th class="num" data-sort="so2_tonnes" data-tip="Sulfur dioxide emissions (tonnes/yr) — linked to coal combustion, smelting, and respiratory irritation.">SO&#8322;</th>
                <th class="num" data-sort="nox_tonnes" data-tip="Oxides of nitrogen (tonnes/yr) — industrial combustion byproduct driving smog and asthma.">NOx</th>
                <th class="num" data-sort="lead_kg" data-tip="Lead and lead compounds emitted to air/land/water (kg/yr) — neurotoxic heavy metal.">Lead</th>
                <th class="num" data-sort="mercury_kg" data-tip="Mercury and compounds emitted (kg/yr) — persistent bioaccumulative toxin.">Mercury</th>
              </tr>
            </thead>
            <tbody id="env-pc-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-fac" class="tab-panel" role="tabpanel" hidden>
        <div class="view-toggle-bar" role="group" aria-label="Facility pollutant view">
          <span class="view-toggle-lbl">Table View:</span>
          <button type="button" class="ctl-btn" data-eview="air" aria-pressed="true">Air &amp; Particulates (PM2.5, PM10, SO&#8322;, NOx)</button>
          <button type="button" class="ctl-btn" data-eview="toxins" aria-pressed="false">Heavy Metals &amp; Carcinogens (Lead, Mercury, Arsenic, Benzene)</button>
          <span class="view-toggle-hint">Hover any column header for definition</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="env-fac-search" type="search" placeholder="Search facility, company, industry, or town…">
          <button type="button" class="ctl-btn" data-fac-focus="all" aria-pressed="true">All Top 300</button>
          <button type="button" class="ctl-btn" data-fac-focus="pm25" aria-pressed="false">Top PM2.5</button>
          <button type="button" class="ctl-btn" data-fac-focus="so2" aria-pressed="false">Top SO&#8322;</button>
          <button type="button" class="ctl-btn" data-fac-focus="metals" aria-pressed="false">Heavy Metals</button>
          <span class="ctl-count" id="env-fac-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="env-fac-table">
            <thead id="env-fac-thead"></thead>
            <tbody id="env-fac-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-nat" class="tab-panel" role="tabpanel" hidden>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="Pollutant substance reported by industrial facilities to the National Pollutant Inventory (DCCEEW).">Pollutant</th>
                <th class="num" data-tip="Total national industrial emissions reported in the latest NPI reporting year (2024–25).">Latest Year</th>
                <th class="num" data-tip="Total national industrial emissions reported in the prior NPI reporting year (2023–24).">Previous Year</th>
                <th class="num" data-tip="Year-on-year percentage change in reported national industrial emissions.">YoY Change</th>
              </tr>
            </thead>
            <tbody id="env-national-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-carbon" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Clean Energy Regulator NGER 2024–25 × ATO 2024–25 Corporate Tax (Exact 11-Digit ABN Join):</strong> All 398 registered Australian corporate greenhouse emitters (294.6 Mt Scope 1 CO₂-e) joined deterministically against ATO Corporate Tax Transparency. Note: A$0 tax reflects net profit/write-down accounting; Stanwell &amp; CS Energy are Queensland state-owned corporations. Read <a href="/dispatches/australia-corporate-carbon-tax-global-footprint-2025/">Dispatch 24 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="NGER 2024-25 Corporate Carbon headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Total Scope 1 (NGER)</div>
            <div class="stat-v is-bad" id="kpi-ng-s1">—</div>
            <div class="stat-sub" id="kpi-ng-s1-sub">Loading CER NGER 2024–25…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">A$0-Tax Carbon Share</div>
            <div class="stat-v is-bad" id="kpi-ng-zero">—</div>
            <div class="stat-sub" id="kpi-ng-zero-sub">Exact-ABN matched FY25</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Global Equity Scale</div>
            <div class="stat-v is-accent" id="kpi-ng-lic">—</div>
            <div class="stat-sub" id="kpi-ng-lic-sub">Low-Income people equiv CO₂</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">ATO Tax Paid (Matched)</div>
            <div class="stat-v is-good" id="kpi-ng-tax">—</div>
            <div class="stat-sub" id="kpi-ng-tax-sub">Exact ABN matches</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="NGER filter mode">
          <span class="view-toggle-lbl">Filter:</span>
          <button type="button" class="ctl-btn" data-ng-mode="all" aria-pressed="true">Top 150 Corporate Emitters</button>
          <button type="button" class="ctl-btn" data-ng-mode="zero" aria-pressed="false">A$0 ATO-Tax Emitters (80)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="env-ng-search" type="search" placeholder="Search company or ABN (e.g. AGL, EnergyAustralia, Chevron, Woodside, Santos)…">
          <span class="ctl-count" id="env-ng-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="env-ng-table">
            <thead>
              <tr>
                <th data-sort="name" data-default-dir="asc" data-tip="Registered controlling corporation in the Clean Energy Regulator NGER 2024–25 register and its exact 11-digit ABN.">Corporation &amp; ABN</th>
                <th class="num" data-sort="scope1_t" data-tip="Direct greenhouse gas emissions (million tonnes CO₂-equivalent) released from facilities operated by this company inside Australia in FY 2024–25.">Scope 1 CO₂-e</th>
                <th class="num" data-sort="scope2_t" data-tip="Indirect greenhouse gas emissions (Mt CO₂-e) from grid electricity purchased and consumed by this company in FY 2024–25.">Scope 2</th>
                <th class="num" data-sort="lic_pop_equiv" data-tip="Number of people in Low-Income Countries whose combined annual CO₂ footprint (0.28 t/person, Global Carbon Project 2025) equals this single company’s Scope 1 emissions.">Low-Inc Pop Equiv</th>
                <th class="num" data-sort="ato_income" data-tip="Total gross income reported in the ATO 2024–25 Corporate Tax Transparency table (exact 11-digit ABN match; covers entities ≥A$100M income).">ATO Income (FY25)</th>
                <th class="num" data-sort="ato_tax" data-tip="ATO corporate income tax payable for FY 2024–25 (30% on net taxable profit after write-downs, prior losses & deductions). State-owned corporations (e.g. Stanwell, CS Energy) pay state tax equivalents instead.">ATO Tax (FY25)</th>
              </tr>
            </thead>
            <tbody id="env-ng-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-heat" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>50 NASA Landsat 8/9 30m Summer Scenes × 1,128 ABS SA2 Suburbs (16.34M People):</strong> Trained a GPU Multi-Scale Spatial Thermal ConvNet (OOS R² = 0.782 vs 0.699 linear) to map urban heat-island excess, tree canopy, cool-roof/tree-planting cooling counterfactuals, and nearest public hospital ED strain. Read <a href="/dispatches/australia-urban-heat-tree-canopy-divide-2026/">Dispatch 29 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Urban Heat headline metrics">
          <div class="stat-cell">
            <div class="stat-k">SEIFA D1 vs D10 Heat Gap</div>
            <div class="stat-v is-bad" id="kpi-uh-gap">—</div>
            <div class="stat-sub" id="kpi-uh-gap-sub">Loading Landsat 8/9 audit…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Tree Canopy Divide</div>
            <div class="stat-v is-bad" id="kpi-uh-can">—</div>
            <div class="stat-sub" id="kpi-uh-can-sub">D1 vs D10 vegetation cover</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Double-Jeopardy Suburbs</div>
            <div class="stat-v is-accent" id="kpi-uh-dj">—</div>
            <div class="stat-sub" id="kpi-uh-dj-sub">Hot + D1–4 + ED ≤4h ≤55%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Avoidable Heat Deaths / Yr</div>
            <div class="stat-v is-good" id="kpi-uh-save">—</div>
            <div class="stat-sub" id="kpi-uh-save-sub">From +15pp canopy &amp; cool roofs</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Urban Heat city filter">
          <span class="view-toggle-lbl">City:</span>
          <button type="button" class="ctl-btn" data-uh-city="ALL" aria-pressed="true">All 5 Capitals</button>
          <button type="button" class="ctl-btn" data-uh-city="sydney" aria-pressed="false">Sydney</button>
          <button type="button" class="ctl-btn" data-uh-city="melbourne" aria-pressed="false">Melbourne</button>
          <button type="button" class="ctl-btn" data-uh-city="brisbane" aria-pressed="false">Brisbane</button>
          <button type="button" class="ctl-btn" data-uh-city="adelaide" aria-pressed="false">Adelaide</button>
          <button type="button" class="ctl-btn" data-uh-city="perth" aria-pressed="false">Perth</button>
          <button type="button" class="ctl-btn" id="uh-dj-toggle" aria-pressed="false">Double-Jeopardy Only (134)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="uh-search" type="search" placeholder="Search suburb, city, or nearest hospital (e.g. Fairfield, Gawler, Penrith)…">
          <span class="ctl-count" id="uh-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="uh-table">
            <thead>
              <tr>
                <th data-sort="sa2_name" data-default-dir="asc" data-tip="ABS SA2 suburb name, metropolitan basin, and 2024 population.">Suburb &amp; City</th>
                <th class="num" data-sort="summer_lst_c" data-tip="Mean midday summer Land Surface Temperature (°C) from 10 NASA Landsat 8/9 thermal scenes per capital.">Summer LST</th>
                <th class="num" data-sort="uhi_excess_c" data-tip="Urban Heat Island excess (°C) above each capital city's rural/green-belt baseline.">UHI Excess</th>
                <th class="num" data-sort="canopy_pct" data-tip="Share of suburb pixels with vegetation/tree canopy cover (NDVI proxy).">Canopy</th>
                <th class="num" data-sort="irsd_decile" data-default-dir="asc" data-tip="ABS SEIFA Index of Relative Socio-economic Disadvantage decile (D1 = most disadvantaged, D10 = most advantaged).">SEIFA</th>
                <th class="num" data-sort="gpu_canopy_boost_drop_c" data-tip="GPU Spatial ConvNet counterfactual cooling (°C) from lifting suburb vegetation canopy by +15 percentage points.">+15pp Tree Cool</th>
                <th class="num" data-sort="nearest_hosp_ed_4h_pct" data-default-dir="asc" data-tip="Nearest AIHW public hospital emergency department % of patients seen within 4 hours.">Nearest ED ≤4h</th>
              </tr>
            </thead>
            <tbody id="uh-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-bushfire" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>11-Year NASA MODIS Burned Area (1,216 Scenes, 2015–2025) + GPU 2D Smoke-Plume Transport:</strong> Calibrated directly to the Borchers Arriagada et al. (MJA 2020) 417-death Black Summer anchor across 2,343 SA2s, compared head-to-head against chronic NPI coal/smelter PM2.5 (920 deaths/yr every year). Read <a href="/dispatches/australia-bushfire-smoke-vs-industrial-pollution-2026/">Dispatch 30 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Bushfire Smoke headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Bushfire Smoke (11-Yr Avg)</div>
            <div class="stat-v is-accent" id="kpi-bf-avg">—</div>
            <div class="stat-sub" id="kpi-bf-avg-sub">Loading MODIS 2015–2025…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Industrial Coal/Smelter Toll</div>
            <div class="stat-v is-bad" id="kpi-bf-npi">—</div>
            <div class="stat-sub" id="kpi-bf-npi-sub">Every single year (11.8× avg)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">High-Risk WUI Insurance Cliff</div>
            <div class="stat-v is-bad" id="kpi-bf-wui">—</div>
            <div class="stat-sub" id="kpi-bf-wui-sub">Suburbs with WUI score ≥40</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Disadvantaged WUI Share</div>
            <div class="stat-v" id="kpi-bf-d13">—</div>
            <div class="stat-sub" id="kpi-bf-d13-sub">SEIFA D1–3 residents in fire cliff</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Bushfire view mode">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-bf-view="wui" aria-pressed="true">Top 50 WUI Insurance Cliff</button>
          <button type="button" class="ctl-btn" data-bf-view="smoke" aria-pressed="false">Top 50 Smoke Mortality Suburbs</button>
          <button type="button" class="ctl-btn" data-bf-view="states" aria-pressed="false">State Comparison (Smoke vs Industrial)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="bf-search" type="search" placeholder="Search suburb or state (e.g. Orbost, Katoomba, Ulladulla, NSW)…">
          <span class="ctl-count" id="bf-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="bf-table">
            <thead id="bf-thead"></thead>
            <tbody id="bf-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-methane" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>4,798 Real Carbon Mapper Satellite CH₄ Plumes (295 Australia → 58 Persistent Clusters):</strong> GPU pairwise haversine clustering at 3.5 km radius with conservative persistence weighting and IEA 2024 abatement costs (US$4.5/t O&amp;G, US$11.5/t coal mine drainage). Read <a href="/dispatches/australia-satellite-methane-super-emitters-2026/">Dispatch 31 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Satellite Methane headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Australia 58 CH₄ Clusters</div>
            <div class="stat-v is-bad" id="kpi-ch4-au">—</div>
            <div class="stat-sub" id="kpi-ch4-au-sub">Loading Carbon Mapper feed…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Coal Mining Share (AU)</div>
            <div class="stat-v is-bad" id="kpi-ch4-coal">—</div>
            <div class="stat-sub" id="kpi-ch4-coal-sub">Appin, Mandalong, Hunter, Bowen</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Global Top-200 Sites</div>
            <div class="stat-v is-accent" id="kpi-ch4-glob">—</div>
            <div class="stat-sub" id="kpi-ch4-glob-sub">From 4,798 pure CH₄ plumes</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Leak Repair vs Batteries</div>
            <div class="stat-v is-good" id="kpi-ch4-cea">11.5×–29×</div>
            <div class="stat-sub" id="kpi-ch4-cea-sub">QLARs per US$1,000 abated</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Methane view mode">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-ch4-view="au" aria-pressed="true">Australia Top 30 Super-Emitters</button>
          <button type="button" class="ctl-btn" data-ch4-view="global" aria-pressed="false">Global Top 50 Super-Emitters</button>
          <button type="button" class="ctl-btn" data-ch4-view="cea" aria-pressed="false">QLAR/$1k vs GiveWell &amp; Batteries</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="ch4-search" type="search" placeholder="Search basin, sector, or intervention (e.g. Appin, Bowen, Hunter, Pilbara)…">
          <span class="ctl-count" id="ch4-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="ch4-table">
            <thead id="ch4-thead"></thead>
            <tbody id="ch4-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-flood" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>37-Year JRC Global Surface Water (25 Continental Tiles, 1984–2020) × MODIS Bushfire WUI × Landsat Urban Heat:</strong> Maps episodic floodplain exposure and combined climate uninsurability across <strong>2,349 ABS SA2s (27.19M Australians)</strong>. Flood risk is bimodal (coastal D8–10 + regional riverine D1–3), while combined Flood + Fire + Heat risk hits SEIFA Decile 1 hardest (31.7 vs 22.0). Read <a href="/dispatches/australia-floodplain-climate-uninsurability-atlas-2026/">Dispatch 35 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Floodplain and Climate Uninsurability headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Combined Climate Cliff</div>
            <div class="stat-v is-bad" id="kpi-fl-comb">—</div>
            <div class="stat-sub" id="kpi-fl-comb-sub">Loading JRC Floodplain Atlas…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">High-Flood Suburbs (≥35)</div>
            <div class="stat-v is-accent" id="kpi-fl-hi">—</div>
            <div class="stat-sub" id="kpi-fl-hi-sub">37-yr JRC floodplain + ICA basins</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Disadvantaged Combined Cliff</div>
            <div class="stat-v is-bad" id="kpi-fl-d13">—</div>
            <div class="stat-sub" id="kpi-fl-d13-sub">SEIFA D1–3 share of combined cliff</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Decile 1 vs Decile 10 Score</div>
            <div class="stat-v is-bad" id="kpi-fl-d1">31.7 vs 22.0</div>
            <div class="stat-sub" id="kpi-fl-d1-sub">+44% higher combined hazard in D1</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Floodplain view mode">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-fl-view="combined" aria-pressed="true">Top 60 Combined Climate Cliff</button>
          <button type="button" class="ctl-btn" data-fl-view="flood" aria-pressed="false">Top 60 Satellite Floodplain Suburbs</button>
          <button type="button" class="ctl-btn" data-fl-view="seifa" aria-pressed="false">By SEIFA Decile (D1–D10)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="fl-search" type="search" placeholder="Search suburb, state, or decile (e.g. Rockhampton, Port Macquarie, Brighton, NSW)…">
          <span class="ctl-count" id="fl-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="fl-table">
            <thead id="fl-thead"></thead>
            <tbody id="fl-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-coal-trajectory" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>8-Year NPI Industrial &amp; Coal Mortality Audit (2017/18–2024/25 · 1,008,823 Official NPI Rows × Fixed 2024 ABS SA2 Pop):</strong> National industrial deaths fell <strong>−20.4% (1,155 → 920/yr)</strong>, yet NSW rose after Liddell closed (51.9 → 0.0/yr) because neighbouring <strong>Bayswater surged +30% (81.5 → 105.7/yr)</strong>. Read <a href="/dispatches/australia-coal-pollution-mortality-trajectory-2018-2025/">Dispatch 44 &rarr;</a>
        </div>
        <section class="stat-ledger" aria-label="8-year NPI coal trajectory metrics">
          <div class="stat-cell">
            <div class="stat-k">7-Year National Drop</div>
            <div class="stat-v is-good" id="kpi-ct-drop">—</div>
            <div class="stat-sub" id="kpi-ct-drop-sub">Loading 8-year NPI trajectory…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Liddell vs Bayswater</div>
            <div class="stat-v is-bad" id="kpi-ct-lid">—</div>
            <div class="stat-sub" id="kpi-ct-lid-sub">Hunter Valley load-shifting rebound</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">2035 Coal Closure Dividend</div>
            <div class="stat-v is-good" id="kpi-ct-2035">—</div>
            <div class="stat-sub" id="kpi-ct-2035-sub">Under scheduled AEMO ISP retirements</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Cost of Eraring Delay</div>
            <div class="stat-v is-bad" id="kpi-ct-eraring">—</div>
            <div class="stat-sub" id="kpi-ct-eraring-sub">If not replaced by clean generation</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Coal trajectory view mode">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-ct-view="facilities" aria-pressed="true">Top 60 Industrial Sites (8-Yr)</button>
          <button type="button" class="ctl-btn" data-ct-view="yearly" aria-pressed="false">8-Year National &amp; State Ledger</button>
          <button type="button" class="ctl-btn" data-ct-view="projection" aria-pressed="false">2025–2040 Closure Dividend</button>
          <span class="view-toggle-hint">Click any column header to sort</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="ct-search" type="search" placeholder="Search plant, company, or state (e.g. Eraring, Bayswater, Liddell, Loy Yang)…">
          <span class="ctl-count" id="ct-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="ct-table">
            <thead id="ct-thead"></thead>
            <tbody id="ct-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-electorate-heat" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>All-150 Australian Federal Electorates Urban Heat, Tree Canopy &amp; Welfare Atlas (30m NASA Landsat 8/9 × DSS Sep 2026):</strong> Combines 93 metro SA2 basins with 57 regional/ACT/TAS/NT populated urban cores cross-linked to <strong>1.42M Rent Assistance households</strong>, ACARA ICSEA, and sitting Federal MPs. Read <a href="/dispatches/australia-150-electorates-heat-canopy-welfare-atlas-2026/">Dispatch 50 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="150-Electorate Heat Atlas metrics">
          <div class="stat-cell">
            <div class="stat-k">Hottest Federal Seat</div>
            <div class="stat-v is-bad" id="kpi-eh-hot">—</div>
            <div class="stat-sub" id="kpi-eh-hot-sub">Loading 150 seats…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Most Heat-Vulnerable</div>
            <div class="stat-v is-bad" id="kpi-eh-vuln">—</div>
            <div class="stat-sub" id="kpi-eh-vuln-sub">Heat + Low Canopy + Renters</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Party Vulnerability Gap</div>
            <div class="stat-v is-accent" id="kpi-eh-party">—</div>
            <div class="stat-sub" id="kpi-eh-party-sub">Nationals &amp; Labor vs Independents</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Rent Assistance Mapped</div>
            <div class="stat-v" id="kpi-eh-ra">—</div>
            <div class="stat-sub" id="kpi-eh-ra-sub">DSS Sep 2026 × Landsat 8/9</div>
          </div>
        </section>
        <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.15rem;">
          <div class="view-toggle-bar" style="margin-top:0;" role="group" aria-label="Electorate map metric">
            <span class="view-toggle-lbl">Map Colour:</span>
            <button type="button" class="ctl-btn" data-eh-metric="vuln" aria-pressed="true">Heat-Welfare Vulnerability (0–100)</button>
            <button type="button" class="ctl-btn" data-eh-metric="lst" aria-pressed="false">Summer Surface Temp (°C)</button>
            <button type="button" class="ctl-btn" data-eh-metric="canopy" aria-pressed="false">Urban Tree Canopy (%)</button>
            <span class="view-toggle-hint">Click any electorate on map for MP, LST, canopy &amp; renters</span>
          </div>
          <div id="eh-leaflet-map" style="height:450px;width:100%;border:1px solid var(--rule);border-radius:4px;background:#EAE6DA;" aria-label="Interactive choropleth map of all 150 Australian federal electorates by summer heat and canopy"></div>
        </div>
        <div class="view-toggle-bar" role="group" aria-label="Electorate heat table view">
          <span class="view-toggle-lbl">Table:</span>
          <button type="button" class="ctl-btn" data-eh-view="seats" aria-pressed="true">All 150 Federal Seats</button>
          <button type="button" class="ctl-btn" data-eh-view="parties" aria-pressed="false">By Parliamentary Party</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="eh-search" type="search" placeholder="Search electorate, state, MP, or party (e.g. Spence, Parkes, Grey, Blaxland, Fowler)…">
          <select class="ctl-select" id="eh-party-filter" aria-label="Filter by party">
            <option value="ALL">All parties (150)</option>
            <option value="Labor">Labor</option>
            <option value="Liberal / LNP">Liberal / LNP</option>
            <option value="Nationals">Nationals</option>
            <option value="Independent">Independent</option>
            <option value="Greens">Greens</option>
          </select>
          <span class="ctl-count" id="eh-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="eh-table">
            <thead id="eh-thead"></thead>
            <tbody id="eh-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const ABOUT_BODY = `
    <div class="wrap prose-main">
      <header class="prose-head">
        <span class="kicker">Charter &amp; Provenance</span>
        <h1>About Public Figures</h1>
        <p class="prose-standfirst">An independent Australian public-data register built so journalists, researchers, and citizens can inspect official government records without hunting through broken PDFs or ad-funded comparison tables.</p>
      </header>

      <div class="prose-body">
        <p>Australia publishes an extraordinary amount of public-interest data — inside agency Freedom of Information disclosure logs, quarterly statutory returns, procurement feeds, hospital scorecards, and open banking registries — yet most of it remains fragmented, inconsistently formatted, or locked inside scanned documents. Public Figures collects, verifies, and publishes these primary sources in one fast, citation-ready register.</p>

        <h2>Editorial independence</h2>
        <p>Public Figures is independently built and maintained by Pete Owen. It carries no display advertising, no sponsored placements, no referral commissions on mortgages or energy plans, and no government or corporate funding. Every number links back to its original official document or API release so readers can verify claims directly at the source.</p>

        <h2>Data pipelines &amp; update cadence (22 live registers · 28 Dispatches)</h2>
        <ul>
          <li><strong>FOI Commons &amp; Audits (<code>/foi/</code>):</strong> Harvests 40 Commonwealth agency disclosure logs (5,140+ verified tables, 221,000+ checked facts), refreshes OAIC quarterly secrecy returns across 228 agencies, and tracks ANAO performance audits.</li>
          <li><strong>Housing Supply, Rents &amp; Insolvencies (<code>/housing/</code>):</strong> Daily sync from NSW OnlineDA (128 councils), monthly ABS Building Approvals (<code>BA_GCCSA</code>) vs the 1.2M Accord target, NSW Fair Trading &amp; Homes Victoria signed rents/bond claims, and ASIC Series 1B corporate insolvencies.</li>
          <li><strong>Public Spending &amp; Integrity (<code>/spend/</code>):</strong> AusTender OCDS contract cost overruns cross-matched against AEC political party returns, ATO 2024–25 Corporate Tax Transparency, and quarterly IPEA federal parliamentarian expenses.</li>
          <li><strong>Public Hospitals, Medicare, PBS &amp; NDIS (<code>/health/</code>):</strong> AIHW MyHospitals (663 public hospitals × 18 metrics &amp; 1,650 surgery rows), AIHW monthly GP Bulk Billing by LGA, PBS FY 2025–26 Date-of-Supply prescription spending (334M scripts), and NDIA quarterly participant &amp; utilisation feeds.</li>
          <li><strong>Cost of Living, Welfare, Super &amp; Solar Equity (<code>/cost/</code>):</strong> Ad-free ACCC Consumer Data Right (CDR) mortgages, savings cliffs &amp; energy plans, AEMO 5-minute NEM wholesale prices, WA FuelWatch, VGCCC Victorian pokies venues, DSS September 2026 Rent Assistance &amp; JobSeeker demographics, CER Postcode Solar PV &amp; Cheaper Home Batteries (582k+ batteries through Oct 2026), and APRA August 2026 MySuper Performance &amp; Fees (50 funds · A$1.33T).</li>
          <li><strong>Environment &amp; Corporate Carbon (<code>/environment/</code>):</strong> DCCEEW National Pollutant Inventory (2,514 facilities × 2,414 ABS SA2 communities industrial air-pollution mortality map) and CER NGER 2024–25 corporate Scope 1/2 emissions joined by exact 11-digit ABN to ATO Corporate Tax.</li>
          <li><strong>Cross-Dataset Investigations (<code>/crosslinks/</code>):</strong> Ten live cross-agency joins covering NSW housing vs hospital crowding, 68 hospitals &amp; 9,784 ACARA schools near polluters, 5-pillar ABS SEIFA Inequality Atlas, BITRE Road Trauma (through Oct 2026), NSW BOCSAR &amp; VIC CSA Family Violence (Jun 2026), and FOI secrecy vs contract blowouts.</li>
          <li><strong>Global &amp; Australian Impact Ledger (<code>/impact/</code>):</strong> Interactive QLAR cause-prioritisation ledger (43 global &amp; Australian issues), ACNC 2024 register (54,233 charities) &amp; ATO DGR tax subsidies, DFAT FY 2024–25 IATI XML foreign aid audit, 29-country Global Perspective benchmarks, 13-nation Australia × Pacific Climate &amp; Cyclone Trigger audit, and the FY 2025–26 Stage 3 Personal ATO Tax &amp; QLAR Calculator.</li>
          <li><strong>My Local Record (<code>/local/</code>):</strong> Interactive pan-and-zoom map and shareable 12-register report card for 519 Australian councils with side-by-side LGA comparison.</li>
        </ul>

        <h2>Corrections &amp; contact</h2>
        <p>Spotted an upstream agency data error, a mis-matched corporate entity, or a broken source link? Reach out on X (<a href="https://x.com/publicfiguresau" target="_blank" rel="noopener">@publicfiguresau</a>) or Instagram (<a href="https://www.instagram.com/publicfiguresau/" target="_blank" rel="noopener">@publicfiguresau</a>). Corrections are logged transparently and fixed upstream in the automated pipelines.</p>
      </div>
    </div>
`;

/* ── SIMPLE MARKDOWN RENDERER FOR DEV-ONLY WORKING NOTES ── */
function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (kv) meta[kv[1].trim()] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: m[2] };
}

function renderDispatchEmbed(kind, id) {
  if (kind === 'map' && id === 'pollution-mortality') {
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Interactive Map: Primary Industrial Sources &amp; Mortality Reach Across Australia</h3>
        <p class="figure-sub">Proportional markers sized by estimated annual deaths and coloured by sector. Drag to pan, scroll to zoom, or click any facility to reveal its 50% and 80% modeled mortality reach rings.</p>
      </figcaption>
      <div class="view-toggle-bar dispatch-map-bar" role="group" aria-label="Jump to region">
        <span class="view-toggle-lbl">Jump to:</span>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-27.5" data-lon="134.2" data-z="4" aria-pressed="true">All Australia</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-33.25" data-lon="151.15" data-z="8" aria-pressed="false">NSW · Hunter &amp; Sydney</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-38.15" data-lon="146.1" data-z="8" aria-pressed="false">VIC · Latrobe Valley</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-20.73" data-lon="139.49" data-z="11" aria-pressed="false">QLD · Mount Isa</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="pollution-mortality" data-lat="-25.9" data-lon="151.8" data-z="7" aria-pressed="false">QLD · SE &amp; Gladstone</button>
      </div>
      <div class="env-map-wrap env-leaflet-host dispatch-leaflet-host" data-dispatch-map="pollution-mortality" aria-label="Interactive map of Australian industrial air-pollution mortality sources"></div>
      <div class="env-map-legend">
        <span class="env-leg-group">
          <strong>Primary Sources:</strong>
          <span><span class="env-leg-swatch" style="background:#96281B"></span>Coal Power</span>
          <span><span class="env-leg-swatch" style="background:#C26619"></span>Steel, Aluminium &amp; Smelters</span>
          <span><span class="env-leg-swatch" style="background:#1F4E79"></span>Refining &amp; Oil/Gas</span>
          <span><span class="env-leg-swatch" style="background:#596A47"></span>Mining</span>
          <span><span class="env-leg-swatch" style="background:#6A527A"></span>Other</span>
        </span>
        <span class="env-leg-group"><a href="/environment/" style="color:var(--accent);font-weight:600;">Open full-screen explorer &rarr;</a></span>
      </div>
    </figure>`;
  }

  if (kind === 'map' && id === 'hospitals-corridors') {
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Interactive Map: 68 Public Hospitals Inside 15 km Industrial Pollution Corridors</h3>
        <p class="figure-sub">Green <strong>+</strong> pins mark public hospitals located within 15 km of a Top-300 NPI industrial emitter (navy diamonds). Click any hospital or smokestack for distance, ED workload, and nearby emissions.</p>
      </figcaption>
      <div class="view-toggle-bar dispatch-map-bar" role="group" aria-label="Jump to corridor">
        <span class="view-toggle-lbl">Jump to:</span>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-27.5" data-lon="134.2" data-z="4" aria-pressed="true">All Australia</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-38.22" data-lon="146.42" data-z="10" aria-pressed="false">Latrobe Regional (VIC)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-23.85" data-lon="151.25" data-z="11" aria-pressed="false">Gladstone (QLD)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-34.43" data-lon="150.89" data-z="11" aria-pressed="false">Wollongong (NSW)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-20.73" data-lon="139.49" data-z="12" aria-pressed="false">Mount Isa (QLD)</button>
        <button type="button" class="ctl-btn" data-dmap-zoom="hospitals-corridors" data-lat="-33.19" data-lon="138.01" data-z="12" aria-pressed="false">Port Pirie (SA)</button>
      </div>
      <div class="env-map-wrap env-leaflet-host dispatch-leaflet-host" data-dispatch-map="hospitals-corridors" aria-label="Interactive map of 68 Australian public hospitals near major industrial polluters"></div>
      <div class="env-map-legend">
        <span class="env-leg-group">
          <span><span class="env-leg-hosp">+</span>Public Hospital within 15 km (68)</span>
          <span><span class="env-leg-diamond"></span>Top-300 NPI Industrial Emitter</span>
        </span>
        <span class="env-leg-group"><a href="/crosslinks/#pollution" style="color:var(--accent);font-weight:600;">Inspect full 5/15/25 km table &rarr;</a></span>
      </div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'pollution-states') {
    const rows = [
      { st: 'NSW', val: 524.4, rate: '6.2 / 100k', share: '57.0%', col: '#96281B' },
      { st: 'VIC', val: 185.4, rate: '2.7 / 100k', share: '20.2%', col: '#B84B28' },
      { st: 'QLD', val: 137.8, rate: '2.5 / 100k', share: '15.0%', col: '#C96D34' },
      { st: 'WA', val: 50.4, rate: '1.7 / 100k', share: '5.5%', col: '#D4924A' },
      { st: 'SA', val: 14.9, rate: '0.8 / 100k', share: '1.6%', col: '#A89B82' },
      { st: 'TAS / ACT / NT', val: 6.6, rate: '0.3–0.6 / 100k', share: '0.7%', col: '#A89B82' },
    ];
    const W = 860, rowH = 38, padL = 132, padR = 195, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const maxV = 560;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Estimated annual industrial PM2.5 premature deaths by Australian state">`;
    for (const t of [0, 100, 200, 300, 400, 500]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const bw = Math.max(4, x(r.val) - x(0));
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="12" font-weight="700" fill="var(--ink)">${r.st}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 10).toFixed(1)}" width="${bw.toFixed(1)}" height="20" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="var(--ink)">${r.val.toFixed(1)}/yr <tspan fill="var(--ink-muted)" font-weight="400">(${r.share} · ${r.rate})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">New South Wales Bears 57% of Australia's Industrial Air-Pollution Mortality</h3>
        <p class="figure-sub">Estimated annual premature deaths (central estimate), national share, and per-capita rate per 100,000 residents across all 2,414 ABS SA2 communities.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Public Figures Spatial Model (2024/25 NPI × ABS 2024 SA2 ERP)</span><span>National total: ~920/yr (598–1,333)</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'coal-closure') {
    const rows = [
      { yr: '2025 · Baseline', note: 'All 23 active coal units operating', val: 920, lo: 598, hi: 1333, saved: '(baseline)', col: '#96281B' },
      { yr: '2028 · Eraring & Yallourn', note: 'Eraring (2027), Collie (2027), Yallourn (2028)', val: 740, lo: 481, hi: 1073, saved: '−180/yr saved', col: '#B84B28' },
      { yr: '2033 · Vales Pt & Bayswater', note: 'Adds Vales Point, Bayswater & Muja D', val: 536, lo: 348, hi: 777, saved: '−383/yr saved', col: '#B84B28' },
      { yr: '2035 · Loy Yang A & Gladstone', note: 'Cuts national industrial toll in half', val: 464, lo: 302, hi: 673, saved: '−455/yr saved', col: '#2C6E58' },
      { yr: '2040 · Tarong & Mount Piper', note: 'Nearly all mainland coal retired', val: 342, lo: 222, hi: 496, saved: '−578/yr (−63%)', col: '#1A5C44' },
    ];
    const W = 940, rowH = 48, padL = 305, padR = 160, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const maxV = 1380;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Projected drop in industrial air-pollution deaths 2025 to 2040 as coal stations retire">`;
    for (const t of [0, 250, 500, 750, 1000, 1250]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}/yr</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 3).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.yr}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${r.note}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${(x(r.val) - x(0)).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<line x1="${x(r.lo).toFixed(1)}" y1="${ym.toFixed(1)}" x2="${x(r.hi).toFixed(1)}" y2="${ym.toFixed(1)}" stroke="var(--ink)" stroke-width="1.4" stroke-opacity="0.65"/>`;
      svg += `<line x1="${x(r.lo).toFixed(1)}" y1="${(ym - 4).toFixed(1)}" x2="${x(r.lo).toFixed(1)}" y2="${(ym + 4).toFixed(1)}" stroke="var(--ink)" stroke-width="1.4" stroke-opacity="0.65"/>`;
      svg += `<line x1="${x(r.hi).toFixed(1)}" y1="${(ym - 4).toFixed(1)}" x2="${x(r.hi).toFixed(1)}" y2="${(ym + 4).toFixed(1)}" stroke="var(--ink)" stroke-width="1.4" stroke-opacity="0.65"/>`;
      svg += `<text x="${(x(r.hi) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="${i === 0 ? 'var(--bad)' : 'var(--good)'}">${r.val}/yr ${r.saved}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Scheduled Coal Retirements Could Cut Australia's Industrial Death Toll in Half by 2035</h3>
        <p class="figure-sub">Modeled annual industrial PM2.5 premature deaths (bars) and 0.65×–1.45× uncertainty bands (whiskers) if AEMO 2024 ISP retirement dates hold.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AEMO 2024 ISP retirement schedule × Public Figures NPI Mortality Model</span><span>Holds non-coal industry constant</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'hospitals-pm25') {
    const pmRows = [
      { h: 'Latrobe Regional (VIC)', v: 1964.6, sub: '5 sites · Yallourn 12.4 km', col: '#96281B' },
      { h: 'Gladstone Hospital (QLD)', v: 813.6, sub: '8 sites · Power Stn 3.1 km', col: '#B84B28' },
      { h: 'Muswellbrook (NSW)', v: 519.6, sub: '5 coal mines · Mt Arthur 8.8 km', col: '#C96D34' },
      { h: 'Singleton Hospital (NSW)', v: 267.9, sub: 'Hunter coal corridor', col: '#D48A45' },
      { h: 'Collie Hospital (WA)', v: 264.4, sub: 'Bluewaters Power 6.8 km', col: '#D48A45' },
      { h: 'Whyalla Hospital (SA)', v: 223.6, sub: 'Whyalla Steelworks 2.8 km', col: '#D48A45' },
      { h: 'Wollongong (NSW)', v: 189.1, sub: 'BlueScope 4.3 km · 42.6t Benzene', col: '#7A3E65' },
    ];
    const W = 880, rowH = 40, padL = 210, padR = 175, padT = 18, padB = 26;
    const H = padT + pmRows.length * rowH + padB;
    const maxV = 2100;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top Australian public hospitals by industrial PM2.5 emitted within 15 km">`;
    for (const t of [0, 500, 1000, 1500, 2000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t.toLocaleString('en-AU')} t</text>`;
    }
    pmRows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.h}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">${r.sub}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${Math.max(4, x(r.v) - x(0)).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.v) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="11" font-weight="600" fill="var(--ink)">${r.v.toLocaleString('en-AU', { maximumFractionDigits: 1 })} t PM2.5</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Public Hospitals Surrounded by the Heaviest Industrial PM2.5 Emissions (15 km Radius)</h3>
        <p class="figure-sub">Combined annual PM2.5 emitted by Top-300 NPI facilities within 15 km of each public hospital. Separate smelter outliers: <strong>Mount Isa Base</strong> sits 1.1 km from <strong>92.7 t Lead + 44.0 t Arsenic</strong>; <strong>Port Pirie</strong> sits 1.9 km from <strong>92.2 t Lead</strong>.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW MyHospitals exact coordinates × DCCEEW NPI 2024/25 Top-300 emitters</span><span>Emissions mass ≠ ambient µg/m³</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ato-polluters-tax') {
    const rows = [
      { name: 'Ichthys LNG Pty Ltd', inc: 9.68, note: '546 t Benzene · A$0 tax & PRRT', col: '#96281B' },
      { name: 'EnergyAustralia Holdings', inc: 7.49, note: 'Yallourn (12.4 km) · A$0 tax', col: '#96281B' },
      { name: 'Boyne Smelters Ltd', inc: 1.48, note: 'Gladstone (32.5 t Benzene) · A$0 tax', col: '#B84B28' },
      { name: 'Queensland Alumina Ltd', inc: 0.93, note: 'Gladstone corridor · A$0 tax', col: '#C96D34' },
    ];
    const W = 920, rowH = 44, padL = 210, padR = 315, padT = 46, padB = 24;
    const H = padT + rows.length * rowH + padB;
    const maxV = 10.5;
    const x = (v) => padL + (v / maxV) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Matched Top-300 NPI polluters reporting A$0 corporate income tax in ATO 2024-25">`;
    // Top proportional split strip: 23 of 42 (55%) at A$0 tax
    const barW = W - padL - 24;
    const zeroW = barW * (23 / 42);
    svg += `<text x="${padL - 12}" y="22" text-anchor="end" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink-muted)">42 MATCHED POLLUTERS</text>`;
    svg += `<rect x="${padL}" y="10" width="${zeroW.toFixed(1)}" height="18" fill="#96281B"/>`;
    svg += `<rect x="${(padL + zeroW).toFixed(1)}" y="10" width="${(barW - zeroW).toFixed(1)}" height="18" fill="#2C6E58" fill-opacity="0.72"/>`;
    svg += `<text x="${(padL + zeroW / 2).toFixed(1)}" y="22.5" text-anchor="middle" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#FFFFFF">23 paid A$0 tax (55%)</text>`;
    svg += `<text x="${(padL + zeroW + (barW - zeroW) / 2).toFixed(1)}" y="22.5" text-anchor="middle" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="#FFFFFF">19 paid tax (45%)</text>`;
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.inc) - x(0)).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.86"/>`;
      svg += `<text x="${(x(r.inc) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="var(--ink)">A$${r.inc.toFixed(2)}B income <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">55% of Matched Top-300 Industrial Polluters Paid A$0 Federal Corporate Tax in FY 2024–25</h3>
        <p class="figure-sub">Total disclosed income for notable A$0-tax NPI operators in the ATO 2024–25 Corporate Tax Transparency dataset (corporate tax is levied on net profit after capex write-offs and prior-year losses).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO 2024–25 Report of Entity Tax Information × DCCEEW NPI</span><span><a href="/crosslinks/#tax">Explore all 42 matches &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-crunch-scatter') {
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Live Data Chart: NSW Dwelling Pipeline vs Public Hospital ED 4-Hour Performance (13 LHDs)</h3>
        <p class="figure-sub">Each bubble is a NSW Local Health District joining live NSW OnlineDA council dwelling pipelines (60-day approvals + pending backlog) against presentation-weighted AIHW ED ≤4h completion rates (Spearman ρ = −0.522).</p>
      </figcaption>
      <div class="figure-svg-wrap" data-dispatch-chart="nsw-crunch-scatter">
        <p style="padding:1.5rem;text-align:center;color:var(--ink-muted);font-family:var(--font-meta);font-size:0.8rem;">Loading live 13-LHD AIHW × NSW OnlineDA scatter chart…</p>
      </div>
      <div class="figure-foot"><span>Sources: AIHW MyHospitals × NSW Planning Portal OnlineDA (auto-updated)</span><span><a href="/crosslinks/#crunch">Explore full interactive table &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-bedblock') {
    const rows = [
      { h: 'Westmead Hospital', lhd: 'Western Sydney', ed4: 31, adm4: 17, p90: '22.2h P90' },
      { h: 'Maitland Hospital', lhd: 'Hunter New England', ed4: 32, adm4: 15, p90: '17.5h P90' },
      { h: 'Gosford Hospital', lhd: 'Central Coast', ed4: 34, adm4: 12, p90: 'Worst LHD (37.9%)' },
      { h: 'Nepean Hospital', lhd: 'Nepean Blue Mtns', ed4: 35, adm4: 15, p90: '16.1h P90' },
      { h: 'Liverpool Hospital', lhd: 'South Western Syd', ed4: 37, adm4: 17, p90: '15.1h P90' },
    ];
    const W = 860, rowH = 50, padL = 195, padR = 130, padT = 26, padB = 28;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 100) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Emergency department 4-hour throughput versus admitted patient bed-block across 5 NSW growth-corridor hospitals">`;
    for (const t of [0, 20, 40, 60, 80, 100]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 6}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    // National median reference line at 72%
    const xMed = x(72).toFixed(1);
    svg += `<line x1="${xMed}" y1="${padT - 8}" x2="${xMed}" y2="${H - padB}" stroke="#1A5C44" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    svg += `<text x="${xMed}" y="${padT - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1A5C44">National median (72%)</text>`;

    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="700" fill="var(--ink)">${r.h}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">${r.lhd}</text>`;
      // Upper bar: All ED <=4h
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 12).toFixed(1)}" width="${(x(r.ed4) - x(0)).toFixed(1)}" height="11" fill="#C96D34"/>`;
      svg += `<text x="${(x(r.ed4) + 6).toFixed(1)}" y="${(ym - 3).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">${r.ed4}% all ED</text>`;
      // Lower bar: Admitted <=4h
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym + 2).toFixed(1)}" width="${(x(r.adm4) - x(0)).toFixed(1)}" height="11" fill="#96281B"/>`;
      svg += `<text x="${(x(r.adm4) + 6).toFixed(1)}" y="${(ym + 11).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#96281B">${r.adm4}% admitted ≤4h</text>`;
      // Right callout: P90
      svg += `<text x="${W - 10}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="var(--bad)">${r.p90}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Inside the Choke Point: Fewer Than 1 in 5 Admitted Patients Gets a Ward Bed Within 4 Hours</h3>
        <p class="figure-sub">Comparing overall ED 4-hour throughput (ochre) against admitted-patient 4-hour bed-block (crimson) and 90th-percentile ED stay across NSW's five growth-corridor anchor hospitals.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW MyHospitals API (Public Figures Hospitals Desk)</span><span><a href="/health/">Inspect all 663 public hospitals &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-bond-divide') {
    const rows = [
      { lbl: '2144 · Auburn', any: 62.8, full: 29.5, high: true },
      { lbl: '2770 · Mount Druitt / Bidwill', any: 58.9, full: 36.2, high: true },
      { lbl: '2166 · Cabramatta', any: 57.9, full: 35.4, high: true },
      { lbl: '2199 · Yagoona', any: 57.1, full: 35.7, high: true },
      { lbl: '2195 · Lakemba / Wiley Park', any: 55.7, full: 27.2, high: true },
      { lbl: '2008 · Chippendale (students)', any: 55.2, full: 6.9, student: true },
      { lbl: '2095 · Manly', any: 22.9, full: 4.2, high: false },
      { lbl: '2088 · Mosman', any: 21.8, full: 4.1, high: false },
      { lbl: '2066 · Lane Cove', any: 21.4, full: 3.2, high: false },
      { lbl: '2090 · Cremorne', any: 17.5, full: 4.2, high: false },
    ];
    const W = 900, rowH = 34, padL = 225, padR = 165, padT = 30, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 70) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Highest and lowest NSW postcode landlord bond-claim and full-forfeiture rates in 2026">`;
    for (const t of [0, 15, 30, 45, 60]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 6}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    const xAvg = x(37.5).toFixed(1);
    svg += `<line x1="${xAvg}" y1="${padT - 8}" x2="${xAvg}" y2="${H - padB}" stroke="var(--ink)" stroke-width="1.3" stroke-dasharray="4 3" stroke-opacity="0.65"/>`;
    svg += `<text x="${xAvg}" y="${padT - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="var(--ink-soft)">NSW avg: 37.5% any claim</text>`;
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const bgCol = r.high ? '#D97236' : r.student ? '#3F7A8C' : '#6A9B85';
      const fgCol = r.high ? '#96281B' : r.student ? '#1F4E79' : '#1A5C44';
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.high ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      // Outer bar = Any landlord claim
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${(x(r.any) - x(0)).toFixed(1)}" height="18" fill="${bgCol}" fill-opacity="0.45"/>`;
      // Inner darker bar = Taken in FULL (A$0 to tenant)
      svg += `<rect x="${x(0).toFixed(1)}" y="${(ym - 9).toFixed(1)}" width="${(x(r.full) - x(0)).toFixed(1)}" height="18" fill="${fgCol}" fill-opacity="0.92"/>`;
      svg += `<text x="${(x(r.any) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="600" fill="${fgCol}">${r.any.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">(${r.full.toFixed(1)}% full)</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Two Sydneys at Lease End: Up to 36% Full Bond Forfeiture in the West vs 3–4% on the North Shore</h3>
        <p class="figure-sub">Light bar = share of Q1–Q3 2026 refunded bonds with <em>any</em> landlord claim; dark bar = share taken <em>in full</em> (A$0 returned to tenant). Filtered to postcodes with 300+ refunds.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NSW Fair Trading Rental Bond Refunds (Q1–Q3 2026, n = 229,591)</span><span><a href="/housing/#rents">Search all 427 NSW postcodes &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nsw-rent-surge') {
    const rows = [
      { lbl: '2133 · Croydon Park (NSW)', v21: 400, v26: 750, pct: '+87.5%', st: 'NSW' },
      { lbl: 'CBD–St Kilda Rd (VIC)', v21: 370, v26: 680, pct: '+83.8%', st: 'VIC' },
      { lbl: '2036 · Chifley / Eastgardens', v21: 600, v26: 1100, pct: '+83.3%', st: 'NSW' },
      { lbl: '2195 · Lakemba / Wiley Park', v21: 300, v26: 550, pct: '+83.3%', st: 'NSW' },
      { lbl: 'Docklands (VIC)', v21: 400, v26: 730, pct: '+82.5%', st: 'VIC' },
      { lbl: '2032 · Daceyville / Kingsford', v21: 450, v26: 819, pct: '+82.0%', st: 'NSW' },
      { lbl: '2008 · Chippendale / Darlington', v21: 500, v26: 880, pct: '+76.0%', st: 'NSW' },
      { lbl: '2017 · Waterloo / Zetland', v21: 610, v26: 1050, pct: '+72.1%', st: 'NSW' },
      { lbl: 'Morwell (Regional VIC)', v21: 250, v26: 400, pct: '+60.0%', st: 'VIC' },
    ];
    const W = 900, rowH = 34, padL = 225, padR = 165, padT = 26, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 1200) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="2021 versus 2026 actual signed weekly median rents in top surging NSW and Victoria suburbs">`;
    for (const t of [0, 300, 600, 900, 1200]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 6}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const col = r.st === 'NSW' ? '#96281B' : '#1F4E79';
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="600" fill="var(--ink)">${r.lbl}</text>`;
      // Dumbbell connector from 2021 to 2026
      svg += `<line x1="${x(r.v21).toFixed(1)}" y1="${ym.toFixed(1)}" x2="${x(r.v26).toFixed(1)}" y2="${ym.toFixed(1)}" stroke="${col}" stroke-width="3.2" stroke-opacity="0.75"/>`;
      svg += `<circle cx="${x(r.v21).toFixed(1)}" cy="${ym.toFixed(1)}" r="4.5" fill="var(--bg)" stroke="var(--ink-muted)" stroke-width="2"/>`;
      svg += `<circle cx="${x(r.v26).toFixed(1)}" cy="${ym.toFixed(1)}" r="5.5" fill="${col}"/>`;
      svg += `<text x="${(x(r.v26) + 10).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${col}">A$${r.v21} → A$${r.v26} <tspan font-weight="600">(${r.pct})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The Five-Year Rent Leap: Actual Signed Weekly Medians (2021 vs 2026)</h3>
        <p class="figure-sub">Hollow dot = 2021 baseline median weekly rent; solid dot = 2026 median signed rent (crimson = NSW Fair Trading; navy = Homes Victoria RTBA).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Sources: NSW Fair Trading (2021 vs Jun–Nov 2026) · Homes Victoria (Jun 2021 vs Jun 2026)</span><span><a href="/housing/#rents">Explore full table &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'aus-qlar-ladder') {
    const rows = [
      { lbl: 'AU Life Saving Drugs (LSDP)', val: 350000, tag: '~A$350,000 / QLAR', grp: 'dom' },
      { lbl: 'AU PBS Specialty Drugs (PBAC)', val: 55000, tag: '~A$55,000 / QLAR', grp: 'dom' },
      { lbl: 'AU Public Hospitals (Marginal)', val: 22000, tag: '~A$22,000 / QLAR', grp: 'dom' },
      { lbl: 'DFAT Bilateral Contractors / Infra', val: 5500, tag: '~A$5,500 / QLAR', grp: 'dfat' },
      { lbl: 'Current DFAT Aid (Blended Est.)', val: 2400, tag: '~A$2,400 / QLAR', grp: 'dfat' },
      { lbl: 'DFAT Health Security (A$648M)', val: 380, tag: '~A$380 / QLAR', grp: 'dfat' },
      { lbl: 'Pacific Cyclone Insurance (#52)', val: 320, tag: '~A$320 / QLAR', grp: 'ea' },
      { lbl: 'Zero-Dose Child Vaccines (Gavi)', val: 165, tag: '~A$165 / QLAR', grp: 'ea' },
      { lbl: 'Malaria Control (AMF / PNG)', val: 135, tag: '~A$135 / QLAR', grp: 'ea' },
      { lbl: 'Cataract Surgery (Fred Hollows)', val: 95, tag: '~A$95 / QLAR', grp: 'ea' },
      { lbl: 'Lead Paint & Battery Abatement', val: 80, tag: '~A$80 / QLAR', grp: 'ea' },
    ];
    const W = 920, rowH = 33, padL = 240, padR = 148, padT = 30, padB = 30;
    const H = padT + rows.length * rowH + padB;
    const minLog = Math.log10(30);
    const maxLog = Math.log10(600000);
    const x = (v) => padL + ((Math.log10(v) - minLog) / (maxLog - minLog)) * (W - padL - padR);
    const cols = { dom: '#1F4E79', dfat: '#C26619', ea: '#1A5C44' };
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Logarithmic comparison of Australian dollars per QLAR across domestic health, current DFAT foreign aid, and top global health interventions">`;
    for (const t of [100, 1000, 10000, 100000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 8}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
      svg += `<text x="${xt}" y="${H - 10}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t >= 1000 ? `${t / 1000}k` : t}</text>`;
    }
    svg += `<text x="${padL}" y="14" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1A5C44">&#9632; Top Global / Indo-Pacific Health</text>`;
    svg += `<text x="${padL + 225}" y="14" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#C26619">&#9632; Current DFAT Aid</text>`;
    svg += `<text x="${padL + 375}" y="14" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1F4E79">&#9632; Domestic Australian Health</text>`;
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const bw = Math.max(8, x(r.val) - padL);
      const col = cols[r.grp];
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.grp === 'ea' ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${bw.toFixed(1)}" height="18" fill="${col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${col}">${r.tag}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The 400-Fold Gap: Indicative Cost per Life-Year Gained (A$ / QLAR, Log Scale)</h3>
        <p class="figure-sub">Each grid step multiplies cost by <strong>10×</strong>. Shorter green bars mean more life-years saved per Australian dollar. Note: domestic healthcare provides universal social insurance and DFAT bilateral aid serves strategic diplomacy alongside welfare.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Sources: AIHW 2024–25 · PBAC literature · DFAT 2026–27 ODA · GiveWell &amp; impactverse models</span><span>Logarithmic X-axis (A$30 → A$600k)</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'aus-aid-simulator') {
    return `<figure class="figure-block dispatch-figure aid-sim-card" data-dispatch-chart="aus-aid-simulator">
      <figcaption class="figure-head">
        <h3 class="figure-title">Interactive Simulator: Reallocate Australia's Foreign Aid &amp; Set Your Own Domestic Priority Weight</h3>
        <p class="figure-sub">Adjust how much of DFAT's existing A$5.21B budget goes into verified high-impact Indo-Pacific &amp; global health (~A$145/QLAR), test lifting ODA/GNI from 0.17%, and choose how much higher you weight an Australian life-year.</p>
      </figcaption>
      <div class="aid-sim-controls">
        <div class="aid-sim-slider">
          <label for="sim-realloc"><strong>1. Shift Inside Existing A$5.21B DFAT Budget:</strong> <span id="sim-realloc-val" class="aid-sim-badge">10% (A$521M/yr)</span></label>
          <input type="range" id="sim-realloc" class="ql-range" min="0" max="25" step="1" value="10">
          <small>Moves funds from general bilateral/contractor lines (~A$4,500/QLAR) into evidence-first global &amp; Indo-Pacific health (~A$145/QLAR), keeping 75–100% of Pacific diplomacy untouched.</small>
        </div>
        <div class="aid-sim-slider">
          <label for="sim-gni"><strong>2. Total Australian ODA (% of GNI):</strong> <span id="sim-gni-val" class="aid-sim-badge">0.17% (Current A$5.21B)</span></label>
          <input type="range" id="sim-gni" class="ql-range" min="17" max="35" step="1" value="17">
          <small>Australia currently sits at 0.17% of GNI (24th of 33 OECD DAC donors). Lifting to 0.25% adds ~A$2.45B/yr (~A$3.10/wk per taxpayer).</small>
        </div>
        <div class="aid-sim-weights">
          <span class="view-toggle-lbl" style="display:block;margin-bottom:0.35rem;">3. Your Domestic Priority Weight (How many overseas QLARs equal 1 Australian QLAR?):</span>
          <div class="ql-btn-row" role="group" aria-label="Domestic priority moral weight">
            <button type="button" class="ctl-btn" data-au-weight="1" aria-pressed="false">1× Equal Global</button>
            <button type="button" class="ctl-btn" data-au-weight="5" aria-pressed="false">5× AU Priority</button>
            <button type="button" class="ctl-btn" data-au-weight="10" aria-pressed="true">10× AU Priority</button>
            <button type="button" class="ctl-btn" data-au-weight="50" aria-pressed="false">50× AU Priority</button>
            <button type="button" class="ctl-btn" data-au-weight="100" aria-pressed="false">100× AU Priority</button>
          </div>
        </div>
      </div>
      <div class="stat-ledger aid-sim-out">
        <div class="stat-cell">
          <div class="stat-k">Extra QLARs Gained / Yr</div>
          <div class="stat-v is-good" id="sim-out-qlars">—</div>
          <div class="stat-sub" id="sim-out-qlars-sub">Healthy life-years restored/saved</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Approx. Lives Saved / Yr</div>
          <div class="stat-v is-accent" id="sim-out-lives">—</div>
          <div class="stat-sub">Equivalent premature deaths averted (~35 QLARs/death)</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">PBS Cost For Same QLARs</div>
          <div class="stat-v is-bad" id="sim-out-pbs">—</div>
          <div class="stat-sub">At PBAC ~A$55,000/QLAR benchmark</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Extra Cost / Taxpayer</div>
          <div class="stat-v" id="sim-out-tax">A$0 / wk</div>
          <div class="stat-sub" id="sim-out-tax-sub">Zero budget increase via reallocation</div>
        </div>
      </div>
      <div class="note-strip" id="sim-verdict" style="margin-top:0.85rem;margin-bottom:0;">Calculating moral-weight verdict…</div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'acnc-donations-sectors') {
    const rows = [
      { lbl: 'Philanthropy, Trusts & Civic', val: 2.86, pct: '20.2%', col: '#586071' },
      { lbl: 'Health & Medical Research', val: 2.49, pct: '17.5%', col: '#1F4E79' },
      { lbl: 'International Aid & Overseas', val: 2.07, pct: '14.6%', col: '#1A5C44' },
      { lbl: 'Social & Public Welfare', val: 2.00, pct: '14.1%', col: '#3F7A8C' },
      { lbl: 'Religion & Faith (15,944)', val: 1.92, pct: '13.5%', col: '#806686' },
      { lbl: 'Universities & Higher Ed', val: 0.65, pct: '4.6%', col: '#C26619' },
      { lbl: 'Schools & Early Learning', val: 0.60, pct: '4.2%', col: '#C26619' },
      { lbl: 'Arts, Culture & Sport', val: 0.50, pct: '3.5%', col: '#A89B82' },
      { lbl: 'Education & Training', val: 0.42, pct: '3.0%', col: '#A89B82' },
      { lbl: 'Environment & Conservation', val: 0.36, pct: '2.6%', col: '#596A47' },
      { lbl: 'Animal Welfare', val: 0.32, pct: '2.3%', col: '#96281B' },
    ];
    const W = 900, rowH = 31, padL = 225, padR = 140, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 3.1) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Where Australia's A$14.20 billion in annual charitable donations goes by ACNC sector">`;
    for (const t of [0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t.toFixed(1)}B</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.lbl.includes('International') ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(6, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="600" fill="var(--ink)">A$${r.val.toFixed(2)}B <tspan fill="var(--ink-muted)" font-weight="400">(${r.pct})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where Australia's A$14.20 Billion in Annual Charitable Donations Goes (ACNC 2024)</h3>
        <p class="figure-sub">Public donations and bequests across all 54,233 reporting charities. Dedicated international aid receives 14.6% (A$2.07B); Effective Altruism Australia + Against Malaria Foundation combined receive A$8.92M (0.06%).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ACNC 2024 Annual Information Statement &amp; Charity Register (data.gov.au)</span><span><a href="/impact/#charities">Explore all charities &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'acnc-net-assets') {
    const rows = [
      { lbl: 'Universities & Higher Ed (197)', val: 80.6, col: '#1F4E79' },
      { lbl: 'Philanthropy, Trusts & Civic', val: 59.2, col: '#586071' },
      { lbl: 'Schools & Early Learning (5,114)', val: 48.2, col: '#C26619' },
      { lbl: 'Social & Public Welfare', val: 42.2, col: '#3F7A8C' },
      { lbl: 'Health & Medical Research', val: 39.3, col: '#2C6E58' },
      { lbl: 'Religion & Faith (15,944)', val: 35.8, col: '#806686' },
      { lbl: 'Education, Arts, Env & Animals', val: 21.7, col: '#A89B82' },
      { lbl: 'International Aid & Overseas (260)', val: 3.4, col: '#96281B' },
    ];
    const W = 900, rowH = 34, padL = 235, padR = 115, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 86) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Net assets held by Australian charity sectors in ACNC 2024 totalling A$330.45 billion">`;
    for (const t of [0, 20, 40, 60, 80]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}B</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${r.lbl.includes('International') || r.lbl.includes('Universities') ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.5" font-weight="700" fill="${r.col}">A$${r.val.toFixed(1)}B</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The A$330.45 Billion Balance Sheet: Net Assets Held Across Australian Charity Sectors</h3>
        <p class="figure-sub">Universities (A$80.6B) and private schools (A$48.2B) hold A$128.8B in combined net assets — nearly 38× the entire international aid sector (A$3.4B).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ACNC 2024 AIS (net assets/liabilities across 54,233 reporting charities)</span><span>Gross assets: A$505.45B</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'dgr-subsidy-brackets') {
    const rows = [
      { lbl: '$180,001 or more (47%)', tp: 6.1, sub: 52.4, aud: 'A$796.9M', note: 'incl. 11,933 millionaires (A$343M)', hi: true },
      { lbl: '$120,001 – $180,000 (39%)', tp: 10.7, sub: 14.4, aud: 'A$219.8M', note: '704k claimants', hi: false },
      { lbl: '$45,001 – $120,000 (34.5%)', tp: 45.6, sub: 28.8, aud: 'A$438.8M', note: '2.57M claimants', hi: false },
      { lbl: '$18,201 – $45,000 (20%)', tp: 24.2, sub: 4.4, aud: 'A$66.2M', note: '782k claimants', hi: false },
      { lbl: '$18,200 or less (0%)', tp: 13.4, sub: 0.0, aud: 'A$0*', note: 'non-taxable threshold', hi: false },
    ];
    const W = 920, rowH = 52, padL = 215, padR = 235, padT = 36, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 60) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of Australian taxpayers versus share of charitable gift tax subsidy by income bracket in 2023-24">`;
    // Legend
    svg += `<rect x="${padL}" y="10" width="12" height="10" fill="#B6AD9B"/>`;
    svg += `<text x="${padL + 17}" y="19" font-family="var(--font-meta)" font-size="10" fill="var(--ink-soft)">% of all 16.38M taxpayers</text>`;
    svg += `<rect x="${padL + 185}" y="10" width="12" height="10" fill="#96281B"/>`;
    svg += `<text x="${padL + 202}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">% of A$1.52B personal gift tax rebate</text>`;
    for (const t of [0, 15, 30, 45, 60]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const yt = padT + i * rowH + 8;
      svg += `<text x="${padL - 12}" y="${(yt + 15).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="${r.hi ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<text x="${padL - 12}" y="${(yt + 29).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">${r.note}</text>`;
      // Top thin bar: taxpayer share
      const wTp = Math.max(3, x(r.tp) - padL);
      svg += `<rect x="${padL}" y="${yt.toFixed(1)}" width="${wTp.toFixed(1)}" height="12" fill="#B6AD9B"/>`;
      svg += `<text x="${(padL + wTp + 6).toFixed(1)}" y="${(yt + 9.5).toFixed(1)}" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${r.tp.toFixed(1)}% of taxpayers</text>`;
      // Bottom thick bar: subsidy share
      const wSub = r.sub > 0 ? Math.max(4, x(r.sub) - padL) : 2;
      const barCol = r.hi ? '#96281B' : '#1F4E79';
      svg += `<rect x="${padL}" y="${(yt + 15).toFixed(1)}" width="${wSub.toFixed(1)}" height="15" fill="${barCol}" fill-opacity="0.9"/>`;
      svg += `<text x="${(padL + wSub + 6).toFixed(1)}" y="${(yt + 26.5).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${barCol}">${r.sub.toFixed(1)}% rebate (${r.aud})</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">6.1% of Taxpayers Capture 52.4% of Australia's Charitable Gift Tax Rebates</h3>
        <p class="figure-sub">Share of all individual income-tax lodgers (grey) vs share of the A$1.52B personal D9 gift tax subsidy (bars) across 2023–24 statutory brackets (including 2% Medicare levy). *Non-taxable returns counted at A$0 lower bound.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO Taxation Statistics 2023–24, Individuals Table 3A (data.gov.au)</span><span>4.63M claimants · A$4.31B gifts deducted</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ancillary-causes') {
    const rows = [
      { lbl: 'Welfare & Rights', val: 589.8, pct: '38.6%', col: '#1F4E79' },
      { lbl: 'Multi-Purpose DGRs', val: 266.4, pct: '17.5%', col: '#586071' },
      { lbl: 'Cultural Organisations (Arts)', val: 153.8, pct: '10.1%', col: '#C26619' },
      { lbl: 'Health', val: 140.7, pct: '9.2%', col: '#2C6E58' },
      { lbl: 'Specifically Listed (Legislated)', val: 110.6, pct: '7.2%', col: '#806686' },
      { lbl: 'Environment', val: 70.3, pct: '4.6%', col: '#596A47' },
      { lbl: 'Non-DGR / Charitable Trusts', val: 60.1, pct: '3.9%', col: '#A89B82' },
      { lbl: 'Education', val: 52.6, pct: '3.4%', col: '#A89B82' },
      { lbl: 'Research', val: 47.2, pct: '3.1%', col: '#A89B82' },
      { lbl: 'International Affairs (Aid)', val: 20.5, pct: '1.34%', col: '#96281B' },
    ];
    const W = 900, rowH = 32, padL = 225, padR = 160, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 640) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Where Australian Private and Public Ancillary Funds distributed A$1.53 billion in 2023-24 by cause">`;
    for (const t of [0, 150, 300, 450, 600]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const emph = r.lbl.includes('International') || r.lbl.includes('Cultural');
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11" font-weight="${emph ? '700' : '500'}" fill="${r.lbl.includes('International') ? '#96281B' : 'var(--ink)'}">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(6, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${emph ? r.col : 'var(--ink)'}">A$${r.val.toFixed(1)}M <tspan fill="var(--ink-muted)" font-weight="400">(${r.pct})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where Australia's A$17.53 Billion Family &amp; Public Foundations Send Money (2023–24)</h3>
        <p class="figure-sub">Combined Private Ancillary Fund (A$914.4M) and Public Ancillary Fund (A$612.8M) distributions across 3,714 funds. Arts &amp; culture received 7.5× more than developing-country international affairs.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO Taxation Statistics 2023–24, Charities Table 4A (data.gov.au)</span><span><a href="/impact/#charities">Inspect DGRs &amp; Postcodes &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'schools-icsea-gradient') {
    const rows = [
      { lbl: '<900 (Most Disadvantaged)', n: 361, exp: 20, pct: 5.5, pm: 9.1, col: '#96281B' },
      { lbl: '900–999 (Below Average)', n: 936, exp: 71, pct: 7.6, pm: 8.3, col: '#B84B28' },
      { lbl: '1000–1099 (Above Average)', n: 603, exp: 29, pct: 4.8, pm: 6.2, col: '#3F7A8C' },
      { lbl: '1100+ (Most Advantaged)', n: 259, exp: 4, pct: 1.5, pm: 2.4, col: '#1A5C44' },
    ];
    const W = 900, rowH = 48, padL = 225, padR = 235, padT = 18, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 9.0) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of NSW public schools within 10 km of a Top-300 NPI industrial polluter by ICSEA socio-educational advantage band">`;
    for (const t of [0, 2, 4, 6, 8]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="${i <= 1 || i === 3 ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">${r.exp} of ${r.n} NSW schools</text>`;
      svg += `<rect x="${padL}" y="${(ym - 10).toFixed(1)}" width="${Math.max(8, x(r.pct) - padL).toFixed(1)}" height="20" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.pct) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.4" font-weight="700" fill="${r.col}">${r.pct.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">· avg ${r.pm.toFixed(1)} t PM2.5 within 10 km</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Disadvantaged NSW Public Schools Are 4.5× More Likely to Sit Near Major Industrial Polluters</h3>
        <p class="figure-sub">Share of NSW public schools within 10 km of a Top-300 NPI emitter (bars) and mean nearby industrial PM2.5 across official ACARA ICSEA bands (7.0% below 1,000 vs 1.5% at 1,100+).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NSW Dept of Education (2,210 schools) × DCCEEW NPI 2024/25</span><span>Median ICSEA: 944 (≤5 km) vs 978 (&gt;10 km)</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'schools-corridors') {
    const rows = [
      { lbl: 'Port Kembla / Illawarra Steel', sub: '46 schools · BlueScope (42.6 t Benzene)', val: 15197, icsea: 'ICSEA 992', col: '#96281B' },
      { lbl: 'Newcastle / Tomago Smelter', sub: '32 schools · Tomago Aluminium (10.6k t SO₂)', val: 11176, icsea: 'ICSEA 906–965', col: '#B84B28' },
      { lbl: 'Lake Macq & Central Coast Coal', sub: '25 schools · Eraring & Vales Pt (58k t SO₂)', val: 9366, icsea: 'ICSEA 927–952', col: '#C96D34' },
      { lbl: 'Upper Hunter Coal Basin', sub: '11 schools · 519.6 t PM2.5 + 757 kg Lead', val: 3757, icsea: 'ICSEA 869–900', col: '#7A3E65' },
      { lbl: 'Wingecarribee / Berrima Cement', sub: '5 schools · Berrima Cement Works', val: 2438, icsea: 'ICSEA 1,015', col: '#586071' },
      { lbl: 'Lithgow / Mount Piper Coal', sub: '3 schools · 31.3k t SO₂ (lowest ICSEA)', val: 397, icsea: 'ICSEA 845', col: '#4A3870' },
    ];
    const W = 940, rowH = 44, padL = 265, padR = 195, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 16500) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Number of NSW public schoolchildren within 10 km of Top-300 industrial polluters by industrial corridor">`;
    for (const t of [0, 4000, 8000, 12000, 16000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t.toLocaleString('en-AU')}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym - 2).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="700" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<text x="${padL - 12}" y="${(ym + 11).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.1" fill="var(--ink-muted)">${r.sub}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9.5).toFixed(1)}" width="${Math.max(6, x(r.val) - padL).toFixed(1)}" height="19" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${r.col}">${r.val.toLocaleString('en-AU')} students <tspan fill="var(--ink-muted)" font-weight="400">(${r.icsea})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Six Industrial Corridors Account for 93% of Exposed NSW Public Schoolchildren (≤10 km)</h3>
        <p class="figure-sub">Enrolled FTE public-school students within 10 km of a Top-300 NPI facility, paired with each corridor's median school ICSEA and dominant pollutant source.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Public Figures Spatial Join (NSW Education × NPI 2024/25)</span><span><a href="/crosslinks/#schools">Search all 230 exposed schools &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'medicare-bb-states') {
    const rows = [
      { st: 'ACT', pre: 51.4, cur: 56.7, pk: 69.7, delta: '+5.3 pp', a16: '50.2%' },
      { st: 'WA', pre: 69.7, cur: 75.7, pk: 87.2, delta: '+6.0 pp', a16: '66.2%' },
      { st: 'Tas', pre: 72.8, cur: 80.8, pk: 79.7, delta: '+8.0 pp', a16: '74.6%' },
      { st: 'Qld', pre: 75.7, cur: 81.7, pk: 88.1, delta: '+6.0 pp', a16: '75.7%' },
      { st: 'SA', pre: 75.0, cur: 82.1, pk: 87.9, delta: '+7.1 pp', a16: '75.7%' },
      { st: 'Australia', pre: 77.8, cur: 83.6, pk: 88.8, delta: '+5.8 pp', a16: '78.7%', hi: true },
      { st: 'Vic', pre: 79.3, cur: 85.4, pk: 89.1, delta: '+6.1 pp', a16: '81.7%' },
      { st: 'NSW', pre: 82.2, cur: 87.0, pk: 90.9, delta: '+4.8 pp', a16: '83.8%' },
      { st: 'NT', pre: 78.7, cur: 90.7, pk: 91.2, delta: '+12.0 pp', a16: '89.1%' },
    ];
    const W = 900, rowH = 34, padL = 110, padR = 175, padT = 36, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + ((v - 45) / 52) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australian state GP bulk-billing rates in October 2025 vs October 2026 and June 2021 peak">`;
    // Legend
    svg += `<circle cx="${padL + 6}" cy="15" r="5" fill="#9A9080"/>`;
    svg += `<text x="${padL + 16}" y="19" font-family="var(--font-meta)" font-size="10" fill="var(--ink-soft)">Oct 2025 (Pre-Reform)</text>`;
    svg += `<circle cx="${padL + 172}" cy="15" r="6" fill="#1A5C44"/>`;
    svg += `<text x="${padL + 183}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="var(--ink)">Oct 2026 (Month 12)</text>`;
    svg += `<line x1="${padL + 332}" y1="9" x2="${padL + 332}" y2="21" stroke="#96281B" stroke-width="2"/>`;
    svg += `<text x="${padL + 340}" y="19" font-family="var(--font-meta)" font-size="10" fill="#96281B">Jun 2021 Peak</text>`;
    for (const t of [50, 60, 70, 80, 90]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      if (r.hi) svg += `<rect x="${padL}" y="${(ym - 14).toFixed(1)}" width="${W - padL - padR}" height="28" fill="var(--accent)" fill-opacity="0.06"/>`;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.5" font-weight="${r.hi || r.st === 'ACT' || r.st === 'NT' ? '700' : '500'}" fill="var(--ink)">${r.st}</text>`;
      svg += `<line x1="${x(r.pre).toFixed(1)}" y1="${ym.toFixed(1)}" x2="${x(r.cur).toFixed(1)}" y2="${ym.toFixed(1)}" stroke="${r.st === 'ACT' ? '#96281B' : '#1A5C44'}" stroke-width="3.5" stroke-opacity="0.85"/>`;
      svg += `<circle cx="${x(r.pre).toFixed(1)}" cy="${ym.toFixed(1)}" r="4.5" fill="#9A9080"/>`;
      svg += `<circle cx="${x(r.cur).toFixed(1)}" cy="${ym.toFixed(1)}" r="5.5" fill="${r.st === 'ACT' ? '#96281B' : '#1A5C44'}"/>`;
      svg += `<line x1="${x(r.pk).toFixed(1)}" y1="${(ym - 7).toFixed(1)}" x2="${x(r.pk).toFixed(1)}" y2="${(ym + 7).toFixed(1)}" stroke="#96281B" stroke-width="2" stroke-opacity="0.75"/>`;
      const lblX = Math.max(x(r.cur), x(r.pk)) + 10;
      svg += `<text x="${lblX.toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${r.st === 'ACT' ? '#96281B' : '#1A5C44'}">${r.cur.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">(${r.delta} · 16–64: ${r.a16})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Every State Rebounded After November 2025 — Yet ACT Remains Stuck at 56.7%</h3>
        <p class="figure-sub">GP bulk-billing rate in October 2025 (grey dot) vs October 2026 (solid dot) against each jurisdiction's June 2021 peak (red tick). Tasmania is the only state to surpass its 2021 peak.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW Monthly Medicare Bulk Billing Data (Table 2, Oct 2026)</span><span>NT jumped +12.0 pp to 90.7%</span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'medicare-bb-lgas') {
    const rows = [
      { lbl: 'Subiaco (WA)', val: 50.3, note: '+1.5 pp · 16–64: 40.9%', col: '#96281B' },
      { lbl: 'Mosman Park (WA)', val: 51.2, note: '+2.2 pp · 16–64: 41.6%', col: '#96281B' },
      { lbl: 'Mosman (NSW)', val: 54.0, note: '+4.4 pp · 16–64: 50.2%', col: '#96281B' },
      { lbl: 'Woollahra (NSW)', val: 57.4, note: '+4.3 pp · 16–64: 51.7%', col: '#B84B28' },
      { lbl: 'Queanbeyan-Palerang (NSW)', val: 59.3, note: '+5.0 pp · 16–64: 51.1%', col: '#B84B28' },
      { lbl: 'Mount Isa (Qld) — Big Jumper', val: 85.4, note: '+16.9 pp since Oct 2025', col: '#1F4E79' },
      { lbl: 'Kalgoorlie-Boulder (WA) — #1 Jump', val: 88.8, note: '+18.1 pp since Oct 2025', col: '#1F4E79' },
      { lbl: 'Greater Bendigo (Vic) — Big Jump', val: 91.8, note: '+14.7 pp since Oct 2025', col: '#1F4E79' },
      { lbl: 'Blacktown (NSW)', val: 97.9, note: '+2.2 pp · Westmead ED 32%', col: '#1A5C44' },
      { lbl: 'Fairfield (NSW) — #1 Highest', val: 99.0, note: '+1.7 pp · 16–64: 98.6%', col: '#1A5C44' },
    ];
    const W = 920, rowH = 33, padL = 245, padR = 205, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 100) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Lowest, biggest-jumping, and highest Australian Local Government Areas by GP bulk-billing rate in October 2026">`;
    for (const t of [0, 25, 50, 75, 100]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i === 0 || i === 6 || i === 9 ? '700' : '500'}" fill="var(--ink)">${r.lbl}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.val.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">(${r.note})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">A 49-Point Divide Across Australia's 506 Councils — Lowest, Biggest Jumpers, and Highest</h3>
        <p class="figure-sub">October 2026 GP bulk-billing rates for major LGAs (≥20,000 annual bulk-billed visits). Red = persistent bulk-billing deserts; blue = biggest regional post-reform jumpers; green = near-universal outer-metro councils.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW Monthly Medicare Bulk Billing Data (Table 3, Oct 2026)</span><span><a href="/health/#bulk-billing">Look up your council &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'donor-party-hedge') {
    const rows = [
      { name: 'Raytheon Australia', lab: 120.0, coa: 463.4, tot: 583.4 },
      { name: 'KPMG', lab: 264.9, coa: 286.4, tot: 551.3 },
      { name: 'Ernst & Young', lab: 316.9, coa: 49.8, tot: 366.7 },
      { name: 'Deloitte Touche Tohmatsu', lab: 178.4, coa: 175.0, tot: 353.4 },
      { name: 'Optus Networks', lab: 185.2, coa: 147.5, tot: 332.7 },
      { name: 'Telstra Limited', lab: 173.1, coa: 117.6, tot: 290.6 },
      { name: 'Built Pty Ltd', lab: 94.8, coa: 95.0, tot: 189.8 },
      { name: 'Sparke Helmore', lab: 0.0, coa: 160.9, tot: 160.9 },
      { name: 'Hanwha Defense AU (+A$67M ovr)', lab: 88.0, coa: 0.0, tot: 88.0 },
    ];
    const W = 900, rowH = 33, padL = 220, padR = 135, padT = 34, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 620) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="AEC political party receipts split between Labor and Coalition across top matched AusTender contractors">`;
    svg += `<rect x="${padL}" y="10" width="12" height="10" fill="#B52B27"/>`;
    svg += `<text x="${padL + 17}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">Labor (A$1.70M / 53% total)</text>`;
    svg += `<rect x="${padL + 205}" y="10" width="12" height="10" fill="#1F4E79"/>`;
    svg += `<text x="${padL + 222}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">Coalition (A$1.51M / 47% total)</text>`;
    for (const t of [0, 150, 300, 450, 600]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}k</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const wL = x(r.lab) - padL;
      const wC = x(r.coa) - padL;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 1 || i === 8 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      if (wL > 0) svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${wL.toFixed(1)}" height="17" fill="#B52B27" fill-opacity="0.9"/>`;
      if (wC > 0) svg += `<rect x="${(padL + wL).toFixed(1)}" y="${(ym - 8.5).toFixed(1)}" width="${wC.toFixed(1)}" height="17" fill="#1F4E79" fill-opacity="0.9"/>`;
      svg += `<text x="${(padL + wL + wC + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="var(--ink)">A$${r.tot.toFixed(0)}k</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Bipartisan Hedging: Top Federal Contractors Split A$3.21M Almost Evenly Between Labor &amp; Coalition</h3>
        <p class="figure-sub">Disclosed AEC Transparency Register party receipts (FY 2019–20 to FY 2024–25) among the 22 AusTender suppliers matched to A$5.98B in amended Commonwealth contracts.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AEC Transparency Register × AusTender OCDS (Public Figures exact-entity join)</span><span><a href="/spend/">Explore AusTender × AEC &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'contractors-ato-tax') {
    const rows = [
      { name: 'Team Global Express (AEC donor)', inc: 2987, tax: 0, note: 'A$0 tax · A$11k AEC', col: '#96281B' },
      { name: 'NTT Australia (Home Affairs / APRA)', inc: 1472, tax: 0, note: 'A$0 tax · +A$1.0M overrun', col: '#96281B' },
      { name: 'Fujitsu Australia (Defence)', inc: 916, tax: 0, note: 'A$0 tax · +A$4.5M overrun', col: '#96281B' },
      { name: 'Capgemini Australia (Health)', inc: 833, tax: 0, note: 'A$0 tax · +A$4.9M overrun', col: '#96281B' },
      { name: 'Hanwha Defense AU (AEC donor)', inc: 295, tax: 0, note: 'A$0 tax · +A$66.7M overrun · A$88k AEC', col: '#96281B' },
      { name: 'Unisys Australia (Home Affairs)', inc: 219, tax: 0, note: 'A$0 tax · +A$5.5M overrun', col: '#B84B28' },
      { name: 'Omni Executive (AEC donor)', inc: 102, tax: 0.02, note: 'A$18k tax (0.02%) · +A$16.0M overrun', col: '#C96D34' },
    ];
    const W = 920, rowH = 38, padL = 240, padR = 250, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 3200) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ATO 2024-25 total income for major federal contractors paying zero or minimal Australian corporate income tax">`;
    for (const t of [0, 750, 1500, 2250, 3000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t === 0 ? 'A$0' : `A$${(t / 1000).toFixed(2)}B`}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${r.name.includes('Hanwha') || r.name.includes('Omni') ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.inc) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.88"/>`;
      const incLbl = r.inc >= 1000 ? `A$${(r.inc / 1000).toFixed(2)}B` : `A$${r.inc}M`;
      svg += `<text x="${(x(r.inc) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${incLbl} <tspan fill="var(--ink-muted)" font-weight="400">(${r.note})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Zero- &amp; Ultra-Low-Tax Federal Contractors in the ATO 2024–25 Register</h3>
        <p class="figure-sub">Total reported ATO 2024–25 income (bars) for exact-ABN-matched AusTender contractors paying A$0 (or 0.02% for Omni Executive) in federal corporate income tax. Tax is levied on net profit after deductions and capital write-offs.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ATO 2024–25 Entity Tax Information × AusTender OCDS × AEC</span><span><a href="/crosslinks/#tax">Explore all 4,298 ATO entities &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'dfat-qlar-tiers') {
    const rows = [
      { name: 'Gov & Civil Society (DAC 151)', val: 794.6, pct: '15.8%', col: '#C47D2C', note: 'PFM, policing, women’s rights' },
      { name: 'Emergency Humanitarian (720–740)', val: 595.8, pct: '11.8%', col: '#2D608C', note: 'Myanmar, Rohingya, Gaza, WFP' },
      { name: 'DFAT Donor Admin (DAC 91010)', val: 311.5, pct: '6.2%', col: '#96281B', note: 'AU-5-Departmental bureaucracy' },
      { name: 'Direct Basic Health + HIV (122+13040)', val: 296.5, pct: '5.9%', col: '#1F6B4E', note: 'Vaccines, malaria, TB, nutrition' },
      { name: 'Australia Awards Scholarships (43081)', val: 283.8, pct: '5.6%', col: '#B54B34', note: 'Paid largely to AU universities' },
      { name: 'General Budget Support (51010)', val: 254.2, pct: '5.1%', col: '#7A6855', note: 'PNG loan (A$99.6M), Fiji (A$62M)' },
      { name: 'Gavi + Global Fund Combined', val: 134.0, pct: '2.7%', col: '#1B5E3F', note: 'Gavi A$70.2M + GFATM A$63.7M' },
      { name: 'Malaria + Nutrition + TB Combined', val: 51.4, pct: '1.0%', col: '#287D56', note: 'Malaria A$25M · TB A$14M · Nutr A$12M' },
    ];
    const W = 960, rowH = 38, padL = 250, padR = 325, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 850) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="FY 2024-25 DFAT Australian Aid spending by OECD DAC sector highlighting donor admin versus direct life-saving global health">`;
    for (const t of [0, 200, 400, 600, 800]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      const bold = i === 2 || i === 3 || i === 6;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${bold ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">A$${r.val.toFixed(1)}M (${r.pct}) <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where Australia’s A$5.03B Aid Budget Goes: DFAT Admin Outspends All Direct Basic Health &amp; Vaccines</h3>
        <p class="figure-sub">FY 2024–25 disbursements from DFAT’s official IATI XML register by OECD DAC 5-digit sector. Direct life-saving health (DAC 122xx + 13040 = A$296.5M) trails DFAT’s own departmental admin line (A$311.5M), while Malaria, TB, and Basic Nutrition combined receive just 1.0%.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: DFAT Official IATI Activity File (v2.03 XML, FY 2024–25)</span><span><a href="/impact/#aid-projects">Explore all 989 projects &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'dfat-channels-contractors') {
    const rows = [
      { name: 'Bilateral Projects (incl. Contractors)', val: 1959.7, pct: '38.9%', col: '#B84B28', note: '289 projects w/ Big Firms (A$1.78B)' },
      { name: 'Multilateral Core & Pooled (ADB/WB/UN)', val: 1040.6, pct: '20.7%', col: '#1F4E79', note: 'ADB ADF13, World Bank IDA, UN Core' },
      { name: 'Multilateral-Delivered Projects', val: 338.9, pct: '6.7%', col: '#3B6E9C', note: 'UNHCR, WFP, UNICEF, WHO projects' },
      { name: 'Partner Govt Budget Support', val: 320.6, pct: '6.4%', col: '#7A6855', note: 'PNG, Fiji, Pacific treasuries' },
      { name: 'DFAT Departmental / Donor Admin', val: 310.7, pct: '6.2%', col: '#96281B', note: 'Canberra & overseas post staffing' },
      { name: 'NGOs & Civil Society (Core + Projects)', val: 341.6, pct: '6.8%', col: '#1F6B4E', note: 'A$275.0M projects + A$66.6M core' },
      { name: 'AU Universities (Australia Awards)', val: 206.8, pct: '4.1%', col: '#C47D2C', note: 'E01 in-Australia scholarship tuition' },
      { name: 'Global Vertical Funds (Gavi / GFATM)', val: 195.3, pct: '3.9%', col: '#145A3E', note: 'B022 vertical health & climate funds' },
    ];
    const W = 960, rowH = 38, padL = 250, padR = 325, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 2100) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="FY 2024-25 DFAT Australian Aid delivery channels comparing bilateral contractor projects, multilaterals, NGOs, and vertical health funds">`;
    for (const t of [0, 500, 1000, 1500, 2000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t === 0 ? 'A$0' : `A$${(t / 1000).toFixed(1)}B`}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i === 0 || i === 5 || i === 7 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.9"/>`;
      const vLbl = r.val >= 1000 ? `A$${(r.val / 1000).toFixed(2)}B` : `A$${r.val.toFixed(0)}M`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${vLbl} (${r.pct}) <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">How Australia Delivers Aid: Commercial Managing Contractors Dominate Bilateral Flows</h3>
        <p class="figure-sub">FY 2024–25 disbursements grouped by official OECD DAC aid-type and implementing CRS channel. Note: bilateral projects with commercial managing contractors include multi-partner budgets (not solely contractor fees).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: DFAT IATI Activity File (default-aid-type &amp; CRS channel codes)</span><span><a href="/impact/#aid-projects">Inspect managing contractors &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ndis-disabilities-mix') {
    const rows = [
      { name: 'Autism', ppl: 363.1, bud: 17.07, avg: 'A$47k', col: '#1F4E79' },
      { name: 'Intellectual Disability', ppl: 101.6, bud: 14.33, avg: 'A$141k', col: '#96281B' },
      { name: 'Psychosocial Disability', ppl: 66.4, bud: 8.10, avg: 'A$122k', col: '#B84B28' },
      { name: 'Other Neurological', ppl: 27.0, bud: 5.79, avg: 'A$214k', col: '#C47D2C' },
      { name: 'Acquired Brain Injury (ABI)', ppl: 20.7, bud: 4.53, avg: 'A$219k', col: '#7A6855' },
      { name: 'Cerebral Palsy', ppl: 19.2, bud: 4.12, avg: 'A$215k', col: '#586B85' },
      { name: 'Stroke & Spinal Cord Injury', ppl: 18.1, bud: 4.10, avg: 'A$226k', col: '#2D608C' },
      { name: 'Dev Delay + Global Dev Delay', ppl: 72.8, bud: 1.75, avg: 'A$24k', col: '#1F6B4E' },
    ];
    const W = 960, rowH = 38, padL = 225, padR = 300, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 18) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="NDIS September 2026 committed plan budgets by primary disability group">`;
    for (const t of [0, 5, 10, 15]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}B</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 2 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.bud) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.bud) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">A$${r.bud.toFixed(2)}B <tspan fill="var(--ink-muted)" font-weight="400">· ${r.ppl.toFixed(1)}k people (avg ${r.avg})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">NDIS Plan Budgets by Disability (Sep 2026): High-Support Adult Disabilities vs High-Volume Child Cohorts</h3>
        <p class="figure-sub">Annualised committed plan budgets across 792,304 active participants. Autism &amp; Developmental Delay make up 55.0% of participants (435,906) but 27.3% of total committed funding.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NDIA Quarterly Open Data (30 September 2026)</span><span><a href="/health/#ndis">Explore all 17 disabilities &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ndis-thin-market-gap') {
    const rows = [
      { name: 'Darwin Remote (NT)', u: 53, note: 'A$28.8M unspent · 689 ppl', col: '#96281B' },
      { name: 'Wheat Belt (WA)', u: 56, note: 'A$52.2M unspent · 1,718 ppl', col: '#96281B' },
      { name: 'Far North SA', u: 57, note: 'A$28.3M unspent · 731 ppl', col: '#B84B28' },
      { name: 'East Arnhem (NT)', u: 60, note: 'A$15.1M unspent · 298 ppl', col: '#B84B28' },
      { name: 'Eyre & Western (SA)', u: 62, note: 'A$69.1M unspent · 1,998 ppl', col: '#C47D2C' },
      { name: 'National Average (All 80 Districts)', u: 74, note: 'A$17.92B unspent · 792,304 ppl', col: '#586B85' },
      { name: 'Southern Melbourne (VIC)', u: 79, note: '20,949 ppl · avg A$86k', col: '#1F6B4E' },
      { name: 'Western Sydney (NSW)', u: 80, note: '28,563 ppl · avg A$91k', col: '#1F6B4E' },
      { name: 'South Western Sydney (NSW)', u: 82, note: '37,529 ppl · +29 pp vs Darwin Remote', col: '#145A3E' },
    ];
    const W = 960, rowH = 36, padL = 230, padR = 290, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 95) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="NDIS plan budget utilisation gap across Australian Service Districts from 53% in Darwin Remote to 82% in South Western Sydney">`;
    for (const t of [0, 25, 50, 75]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i === 0 || i === 5 || i === 8 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.u) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.u) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.u}% <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The 29-Point Thin-Market Chasm: Remote NDIS Districts Leave Nearly Half of Approved Plans Unspent</h3>
        <p class="figure-sub">Plan budget utilisation rate (%) as at 30 September 2026 across lowest-utilisation remote/regional Service Districts vs highest-utilisation metro Sydney &amp; Melbourne districts.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NDIA Plan Budget Utilisation Release (30 September 2026)</span><span><a href="/health/#ndis">Search all 80 Service Districts &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'vic-pokies-lgas') {
    const rows = [
      { name: 'Brimbank (Outer West)', val: 175.9, note: '953 EGMs · A$185k/machine', col: '#96281B' },
      { name: 'Casey (Outer SE)', val: 166.6, note: '913 EGMs · A$182k/machine', col: '#96281B' },
      { name: 'Hume (Outer North)', val: 147.9, note: '833 EGMs · A$178k/machine', col: '#B84B28' },
      { name: 'Whittlesea (Outer North)', val: 144.3, note: '690 EGMs · A$209k/machine (#1)', col: '#B84B28' },
      { name: 'Greater Dandenong (SE)', val: 141.2, note: '928 EGMs · A$152k/machine', col: '#C47D2C' },
      { name: 'Greater Geelong (Regional)', val: 140.5, note: '1,345 EGMs · 25 venues', col: '#C47D2C' },
      { name: 'Wyndham (Outer West)', val: 132.4, note: '973 EGMs · A$136k/machine', col: '#C47D2C' },
      { name: 'Boroondara (Inner East)', val: 19.3, note: '161 EGMs · 9.1× less than Brimbank', col: '#1F6B4E' },
      { name: 'Bayside (Bayside)', val: 12.5, note: '138 EGMs · 14.1× less than Brimbank', col: '#145A3E' },
    ];
    const W = 960, rowH = 36, padL = 215, padR = 300, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 190) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="FY 2024-25 Victorian pokies losses by council comparing outer-suburban Brimbank and Casey with inner-east Boroondara and Bayside">`;
    for (const t of [0, 50, 100, 150]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i === 0 || i === 3 || i >= 7 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">A$${r.val.toFixed(1)}M <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The 14-to-1 Suburban Pokies Divide: Outer-Ring Councils vs Affluent Inner-East Melbourne</h3>
        <p class="figure-sub">FY 2024–25 non-casino EGM player losses by Victorian Local Government Area. Ten outer-ring councils absorb 43.5% (A$1.37B) of Victoria’s entire A$3.15B pub &amp; club pokies bill.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: VGCCC Official Venue-Level EGM Register (FY 2024–25)</span><span><a href="/cost/#pokies">Inspect all 70 councils &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'vic-pokies-venues') {
    const rows = [
      { name: 'Plough Hotel (Whittlesea)', val: 26.25, note: '100 EGMs · A$262k/machine', col: '#96281B' },
      { name: 'Skyways Taverner (Moonee Valley)', val: 26.03, note: '96 EGMs · A$271k/machine', col: '#96281B' },
      { name: 'Bundoora Taverner (Whittlesea)', val: 25.63, note: '96 EGMs · A$267k/machine', col: '#96281B' },
      { name: 'Epping Plaza Hotel (Whittlesea)', val: 25.35, note: '99 EGMs · A$256k/machine', col: '#B84B28' },
      { name: 'Kealba Hotel (Brimbank)', val: 25.08, note: '86 EGMs · A$292k/machine', col: '#B84B28' },
      { name: 'Gladstone Park Hotel (Hume)', val: 24.55, note: '86 EGMs · A$285k/machine', col: '#B84B28' },
      { name: 'Keysborough Hotel (Dandenong)', val: 24.11, note: '89 EGMs · A$271k/machine', col: '#C47D2C' },
      { name: 'Roxburgh Park Hotel (Hume)', val: 23.44, note: '80 EGMs · A$293k/machine (#1)', col: '#C47D2C' },
    ];
    const W = 960, rowH = 36, padL = 235, padR = 290, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 28) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Victoria's highest-grossing individual pokies pubs in FY 2024-25">`;
    for (const t of [0, 10, 20]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i === 0 || i === 7 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">A$${r.val.toFixed(2)}M <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The A$25 Million Suburban Mega-Pubs: Victoria’s Highest-Extracting Individual Venues</h3>
        <p class="figure-sub">Every one of Victoria’s top ten pokies venues is a commercial Hotel (pub) — extracting up to A$293,000 per machine per year (A$803/day per machine).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: VGCCC Detail Data 2024–25 (483 pubs &amp; clubs)</span><span><a href="/cost/#pokies">Search all 483 venues &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ipea-categories') {
    const rows = [
      { name: 'Office Facilities (Leases & Fitout)', val: 48.70, pct: '27.8%', col: '#1F4E79' },
      { name: 'Employee Travel (Staff)', val: 47.72, pct: '27.3%', col: '#3B6E9C' },
      { name: 'Printing & Comms (Mailouts)', val: 36.21, pct: '20.7%', col: '#96281B' },
      { name: 'Scheduled Commercial Flights', val: 11.99, pct: '6.8%', col: '#C47D2C' },
      { name: 'Other Office Admin & Supplies', val: 8.44, pct: '4.8%', col: '#7A6855' },
      { name: 'Travel Allowance (Overnight)', val: 7.62, pct: '4.4%', col: '#586B85' },
      { name: 'Cars & COMCAR Chauffeurs', val: 7.35, pct: '4.2%', col: '#B84B28' },
      { name: 'International, Family & Charter', val: 6.39, pct: '3.6%', col: '#1F6B4E' },
    ];
    const W = 960, rowH = 36, padL = 235, padR = 230, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 52) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="IPEA FY 2025-26 federal parliamentarians expenditure by category totalling A$175.12M">`;
    for (const t of [0, 15, 30, 45]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 2 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">A$${r.val.toFixed(2)}M (${r.pct})</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where A$175.12 Million in Federal Parliamentary Expenses Goes (FY 2025–26)</h3>
        <p class="figure-sub">All 155,967 IPEA line items across Q3 2025–Q2 2026. Office facilities, staff travel, and incumbent printing/communications account for over three-quarters of total outlays.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: IPEA Quarterly Data Extracts (Jul 2025 – Jun 2026)</span><span><a href="/spend/#mp-expenses">Search all 280 offices &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'ipea-printing-former') {
    const rows = [
      { name: 'Julian Leeser MP (Lib · Berowra)', val: 322.5, note: 'Printing & Comms', col: '#1F4E79' },
      { name: 'Tim Wilson MP (Lib · Goldstein)', val: 320.1, note: 'Printing & Comms', col: '#1F4E79' },
      { name: 'Tanya Plibersek MP (ALP · Sydney)', val: 315.1, note: 'Printing & Comms', col: '#B52B27' },
      { name: 'Dai Le MP (Ind · Fowler)', val: 299.3, note: 'Printing & Comms', col: '#1F6B4E' },
      { name: 'Ali France MP (ALP · Dickson)', val: 298.1, note: 'Printing & Comms', col: '#B52B27' },
      { name: 'Malcolm Turnbull (Former PM)', val: 402.7, note: 'Total post-office (A$356k office)', col: '#7A6855' },
      { name: 'Tony Abbott (Former PM)', val: 355.4, note: 'Total post-office (A$314k office)', col: '#7A6855' },
      { name: 'John Howard (Former PM)', val: 354.0, note: 'Total post-office (A$301k office)', col: '#7A6855' },
    ];
    const W = 960, rowH = 36, padL = 240, padR = 285, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 430) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top FY 2025-26 incumbent Printing and Communications spenders alongside Former Prime Ministers annual office bills">`;
    for (const t of [0, 100, 200, 300, 400]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}k</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i === 0 || i === 5 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">A$${r.val.toFixed(1)}k <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Top Incumbent Printing Bills &amp; Former Prime Ministers’ Annual Post-Office Costs</h3>
        <p class="figure-sub">FY 2025–26 top Printing &amp; Communications claims (taxpayer-funded electorate mailouts) alongside total post-office bills for Australia’s highest-claiming former Prime Ministers.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: IPEA Quarterly Data Extracts (FY 2025–26)</span><span><a href="/spend/#mp-expenses">Filter Former PMs &amp; Printing &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'squeeze-double-deserts') {
    const rows = [
      { name: 'Moora (WA · Wheat Belt)', bb: 66.4, u: 56, score: 83.5, col: '#96281B' },
      { name: 'Queanbeyan-Palerang (NSW)', bb: 59.3, u: 68, score: 66.3, col: '#96281B' },
      { name: 'Mansfield (VIC)', bb: 61.6, u: 68, score: 62.1, col: '#B84B28' },
      { name: 'Lower Eyre Peninsula (SA)', bb: 73.5, u: 62, score: 55.7, col: '#B84B28' },
      { name: 'Clarence (TAS · 1,824 NDIS)', bb: 62.8, u: 70, score: 55.0, col: '#B84B28' },
      { name: 'Central Highlands (QLD)', bb: 68.6, u: 67, score: 52.0, col: '#C47D2C' },
      { name: 'Isaac (QLD)', bb: 67.0, u: 70, score: 47.4, col: '#C47D2C' },
      { name: 'Barossa (SA · 1,019 NDIS)', bb: 74.9, u: 69, score: 35.7, col: '#C47D2C' },
    ];
    const W = 960, rowH = 36, padL = 230, padR = 310, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 90) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Regional Double Access Deserts combining low GP bulk billing and thin NDIS utilisation">`;
    for (const t of [0, 25, 50, 75]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">Score ${t}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 1 || i === 4 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.score) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.score) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.score.toFixed(1)} <tspan fill="var(--ink-muted)" font-weight="400">· GP BB ${r.bb}% · NDIS util ${r.u}%</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Australia’s Regional Double Access Deserts: Low GP Bulk Billing + Thin NDIS Markets</h3>
        <p class="figure-sub">Composite access-shortfall score (0–100) across councils simultaneously below 75% GP bulk billing (AIHW Oct 2026) and ≤71% NDIS plan utilisation (NDIA Sep 2026).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: AIHW Medicare (Oct 2026) × NDIA NDIS (Sep 2026)</span><span><a href="/crosslinks/#squeeze">Inspect all 409 joined councils &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'squeeze-outer-corridors') {
    const rows = [
      { name: 'Melton (VIC)', grw: 103.7, note: '8,805 NDIS · A$95.7M pokies (A$183k/EGM)', col: '#96281B' },
      { name: 'Wyndham (VIC)', grw: 80.3, note: '10,648 NDIS · A$132.4M pokies', col: '#96281B' },
      { name: 'Casey (VIC)', grw: 72.8, note: '12,166 NDIS · A$166.6M pokies (#2 VIC)', col: '#B84B28' },
      { name: 'Whittlesea (VIC)', grw: 71.4, note: '7,756 NDIS · A$144.3M (A$209k/EGM #1)', col: '#B84B28' },
      { name: 'Hume (VIC)', grw: 62.2, note: '9,943 NDIS · A$147.9M pokies (#3 VIC)', col: '#C47D2C' },
      { name: 'Logan (QLD)', grw: 98.4, note: '14,663 NDIS · 90.1% GP bulk billing', col: '#1F4E79' },
      { name: 'Camden (NSW)', grw: 88.5, note: '4,455 NDIS · 95.0% GP bulk billing', col: '#1F4E79' },
      { name: 'Wanneroo (WA)', grw: 83.9, note: '6,434 NDIS · 73.1% GP bulk billing', col: '#2D608C' },
    ];
    const W = 960, rowH = 36, padL = 175, padR = 340, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 115) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Outer-suburban growth corridors combining rapid 5-year NDIS surges with heavy pokies extraction">`;
    for (const t of [0, 25, 50, 75, 100]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">+${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 2 || i === 5 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.grw) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.grw) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">+${r.grw.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The Outer-Suburban Squeeze: NDIS 5-Year Surge (+62% to +104%) Overlapping Victorian Pokies Belts</h3>
        <p class="figure-sub">Across 69 triple-joined Victorian councils, pokies losses per machine correlate positively with 5-year NDIS growth (Spearman ρ = +0.353).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NDIA 20-Quarter LGA Panel (Dec 21–Sep 26) × VGCCC (FY 24–25)</span><span><a href="/crosslinks/#squeeze">Filter VIC triple-joined councils &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'pbs-top-drugs') {
    const rows = [
      { name: 'Dupilumab (Dupixent · Eczema/Asthma)', val: 510.9, note: '295k scripts · A$1,733/script', col: '#96281B' },
      { name: 'Semaglutide (Ozempic · GLP-1 T2D)', val: 395.9, note: '3.25M scripts · A$122/script', col: '#B84B28' },
      { name: 'Aflibercept (Eylea · Eye Injection)', val: 361.5, note: '483k scripts · A$749/script', col: '#C47D2C' },
      { name: 'Upadacitinib (Rinvoq · Autoimmune)', val: 360.3, note: '246k scripts · A$1,462/script', col: '#C47D2C' },
      { name: 'Apixaban (Eliquis · Blood Thinner)', val: 305.9, note: '4.68M scripts · A$65/script', col: '#1F4E79' },
      { name: 'Daratumumab (Darzalex · Myeloma)', val: 265.2, note: '38k scripts · A$7,022/script', col: '#7A6855' },
      { name: 'Denosumab (Prolia · Osteoporosis)', val: 250.4, note: '1.30M scripts · A$192/script', col: '#3B6E9C' },
      { name: 'Tafamidis (Vyndaqel · Amyloidosis)', val: 243.4, note: '24k scripts · A$10,012/script', col: '#96281B' },
      { name: 'Benchmark: All AU Basic Health Aid', val: 296.5, note: 'DFAT vaccines+malaria+TB+HIV', col: '#1F6B4E' },
    ];
    const W = 960, rowH = 36, padL = 260, padR = 300, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 550) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top taxpayer-funded PBS drugs in FY 2025-26 compared with Australia's global basic health aid budget">`;
    for (const t of [0, 150, 300, 450]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 1 || i >= 7 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">A$${r.val.toFixed(1)}M <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Australia’s Top PBS Taxpayer-Funded Drugs (FY 2025–26, Published List Price)</h3>
        <p class="figure-sub">Government contribution prior to confidential SPA manufacturer rebates. Australia’s #1 eczema/asthma biologic (Dupilumab, A$510.9M) exceeds all Australian direct basic health foreign aid (A$296.5M).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Dept. of Health PBS Date of Supply (FY 2025–26) &amp; DFAT IATI</span><span><a href="/health/#pbs">Search top 250 PBS drugs &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'pbs-surgers-adhd') {
    const rows = [
      { name: 'Dupilumab (Dupixent)', val: 100.2, note: '+24.4% YoY → A$510.9M', col: '#96281B' },
      { name: 'Tafamidis (Vyndaqel)', val: 100.1, note: '+69.9% YoY → A$243.4M', col: '#96281B' },
      { name: 'Daratumumab (Darzalex)', val: 75.1, note: '+39.5% YoY → A$265.2M', col: '#B84B28' },
      { name: 'Upadacitinib (Rinvoq)', val: 73.2, note: '+25.5% YoY → A$360.3M', col: '#B84B28' },
      { name: 'Faricimab (Vabysmo)', val: 65.0, note: '+49.8% YoY → A$195.5M', col: '#C47D2C' },
      { name: 'Bimekizumab (Bimzelx)', val: 64.4, note: '+112.1% YoY → A$121.9M', col: '#C47D2C' },
      { name: 'Semaglutide (Ozempic)', val: 54.4, note: '+15.9% YoY → A$395.9M (3.25M)', col: '#1F4E79' },
      { name: 'Progesterone + Estradiol (HRT)', val: 49.1, note: '+658.2% YoY → 1.19M scripts', col: '#1F6B4E' },
    ];
    const W = 960, rowH = 36, padL = 225, padR = 305, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 110) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fastest 1-year dollar increases in PBS published taxpayer spending from FY 2024-25 to FY 2025-26">`;
    for (const t of [0, 25, 50, 75, 100]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">+A$${t}M</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 1 || i === 7 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.val) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.val) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">+A$${r.val.toFixed(1)}M <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Fastest Single-Year Dollar Surges on the PBS (FY 2024–25 &rarr; FY 2025–26)</h3>
        <p class="figure-sub">One-year increase in published PBS government cost. Separately, combined ADHD stimulant scripts (Vyvanse, Methylphenidate, Dexamfetamine) jumped +27.8% to 6.75 million prescriptions.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: PBS Date of Supply Microdata (FY 2024–25 vs FY 2025–26)</span><span><a href="/health/#pbs">Explore fastest PBS surgers &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'national-schools-icsea-gap') {
    const rows = [
      { name: 'ICSEA <900 (Most Disadvantaged)', pct: 11.47, note: '23,854 students · 108 schools (5.6×)', col: '#96281B' },
      { name: 'ICSEA 900–999 (Below Average)', pct: 8.82, note: '101,876 students · 279 schools (4.3×)', col: '#B84B28' },
      { name: 'ICSEA 1000–1099 (Above Average)', pct: 5.44, note: '98,826 students · 200 schools (2.7×)', col: '#C47D2C' },
      { name: 'ICSEA 1100+ (Most Advantaged)', pct: 2.05, note: '21,054 students · 29 schools (1.0×)', col: '#1F6B4E' },
    ];
    const W = 960, rowH = 44, padL = 250, padR = 320, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 13) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of Australian schoolchildren within 10 km of a Top-300 industrial polluter by ICSEA band showing a 5.6x gap">`;
    for (const t of [0, 3, 6, 9, 12]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="${i === 0 || i === 3 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 10).toFixed(1)}" width="${Math.max(8, x(r.pct) - padL).toFixed(1)}" height="20" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.pct) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${r.col}">${r.pct.toFixed(2)}% <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The 5.6× National Classroom Pollution Gradient (All 9,784 Australian Schools, 2026)</h3>
        <p class="figure-sub">Share of students attending Government, Catholic, and Independent schools within 10 km of a Top-300 NPI industrial facility by school ICSEA band (4.21 million students).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ACARA School Profile &amp; Location (2026) × NPI Top-300 (2024/25)</span><span><a href="/crosslinks/#schools-national">Search all 619 exposed schools &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'national-schools-segregation') {
    const rows = [
      { name: 'Government (ICSEA 1011 · 12.8/FTE)', all: 62.6, bot: 79.2, top: 50.4, ind: 80.6, col: '#1F4E79' },
      { name: 'Catholic (ICSEA 1057 · 13.4/FTE)', all: 18.7, bot: 12.1, top: 19.5, ind: 11.4, col: '#C47D2C' },
      { name: 'Independent (ICSEA 1094 · 11.6/FTE)', all: 18.6, bot: 8.7, top: 30.1, ind: 8.0, col: '#96281B' },
    ];
    const W = 960, rowH = 66, padL = 250, padR = 135, padT = 34, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 90) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australian 2026 school sector shares of total students, Bottom-SEA students, Top-SEA students, and Indigenous students">`;
    svg += `<rect x="${padL}" y="10" width="11" height="10" fill="#1F4E79"/><text x="${padL + 16}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">Bottom-SEA Quarter Share</text>`;
    svg += `<rect x="${padL + 190}" y="10" width="11" height="10" fill="#C47D2C"/><text x="${padL + 206}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">All Students Share</text>`;
    svg += `<rect x="${padL + 345}" y="10" width="11" height="10" fill="#1F6B4E"/><text x="${padL + 361}" y="19" font-family="var(--font-meta)" font-size="10" font-weight="600" fill="var(--ink)">Top-SEA Quarter Share</text>`;
    for (const t of [0, 20, 40, 60, 80]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const y0 = padT + i * rowH + 10;
      svg += `<text x="${padL - 12}" y="${(y0 + 24).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="700" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${y0}" width="${(x(r.bot) - padL).toFixed(1)}" height="12" fill="#1F4E79" fill-opacity="0.9"/><text x="${(x(r.bot) + 6).toFixed(1)}" y="${y0 + 10}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1F4E79">${r.bot}% Bot-SEA (${r.ind}% Indig)</text>`;
      svg += `<rect x="${padL}" y="${y0 + 15}" width="${(x(r.all) - padL).toFixed(1)}" height="12" fill="#C47D2C" fill-opacity="0.85"/><text x="${(x(r.all) + 6).toFixed(1)}" y="${y0 + 25}" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${r.all}% All Students</text>`;
      svg += `<rect x="${padL}" y="${y0 + 30}" width="${(x(r.top) - padL).toFixed(1)}" height="12" fill="#1F6B4E" fill-opacity="0.9"/><text x="${(x(r.top) + 6).toFixed(1)}" y="${y0 + 40}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1F6B4E">${r.top}% Top-SEA</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Australia’s 2026 School Segregation Ledger (4.21 Million Students Across 9,784 Schools)</h3>
        <p class="figure-sub">Government schools teach 62.6% of all students but 79.2% of Bottom-SEA-Quartile and 80.6% of Indigenous students; Independent schools teach 18.6% of students but 30.1% of Top-SEA-Quartile students (at 11.6 kids/FTE teacher).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ACARA National School Profile (2026)</span><span><a href="/crosslinks/#schools-national">Explore national schools data &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'asic-fy-wave') {
    const rows = [
      { fy: 'FY20 (Pre-COVID)', n: 7362, col: '#586B85' },
      { fy: 'FY21 (JobKeeper)', n: 4235, col: '#7A8C9E' },
      { fy: 'FY22 (Moratoria)', n: 4912, col: '#7A8C9E' },
      { fy: 'FY23 (Rate Hikes)', n: 7942, col: '#C47D2C' },
      { fy: 'FY24 (ATO Catch-up)', n: 11053, col: '#B84B28' },
      { fy: 'FY25 (Record Wave)', n: 14722, col: '#96281B' },
      { fy: 'FY26 (Sustained)', n: 14153, col: '#96281B' },
      { fy: 'FY27 YTD (Jul–Nov 26)', n: 5337, col: '#1F4E79' },
    ];
    const W = 960, rowH = 36, padL = 200, padR = 230, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 16000) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australian annual corporate insolvencies from FY20 to FY27 YTD showing the surge to over 14,000 per year">`;
    for (const t of [0, 5000, 10000, 15000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t.toLocaleString('en-AU')}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i >= 5 ? '700' : '500'}" fill="var(--ink)">${r.fy}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.n) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.n) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.n.toLocaleString('en-AU')} companies</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Australia’s Corporate Insolvency Wave: Nearly Triple FY22 and Nearly Double Pre-COVID FY20</h3>
        <p class="figure-sub">ASIC Series 1 (companies entering external administration for the first time, FY20–FY27 YTD through 22 Nov 2026).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ASIC Australian Insolvency Statistics (Released 7 December 2026)</span><span><a href="/housing/#insolvencies">Explore by industry &amp; state &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'asic-industries-fy26') {
    const rows = [
      { name: 'Construction (1 in 4 failures)', n: 3472, note: '24.5% · 15,484 since Jul 2021', col: '#96281B' },
      { name: 'Accommodation & Food (Hospitality)', n: 2078, note: '14.7% · 2.82× FY22', col: '#B84B28' },
      { name: 'Other Services', n: 1384, note: '9.8% · 1.96× FY22', col: '#C47D2C' },
      { name: 'Retail Trade', n: 1006, note: '7.1% · 3.15× FY22', col: '#C47D2C' },
      { name: 'Professional, Scientific & Tech', n: 993, note: '7.0% · 3.99× FY22', col: '#1F4E79' },
      { name: 'Transport, Postal & Warehousing', n: 813, note: '5.7% · 4.15× FY22', col: '#1F4E79' },
      { name: 'Administrative & Support Services', n: 745, note: '5.3% · 3.36× FY22', col: '#586B85' },
      { name: 'Manufacturing', n: 667, note: '4.7% · 3.69× FY22', col: '#586B85' },
    ];
    const W = 960, rowH = 36, padL = 240, padR = 290, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 3700) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="FY 2025-26 Australian corporate insolvencies by ANZSIC industry division led by Construction">`;
    for (const t of [0, 1000, 2000, 3000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t.toLocaleString('en-AU')}</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 1 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.n) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.n) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.n.toLocaleString('en-AU')} <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Construction Accounts for 1 in Every 4 Australian Corporate Failures (FY 2025–26)</h3>
        <p class="figure-sub">Companies entering external administration by ANZSIC division. Construction (3,472) and Hospitality (2,078) combined represent 39.2% of all Australian insolvencies.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ASIC Series 1 Microdata (FY 2025–26)</span><span><a href="/housing/#insolvencies">Inspect all 20 industries &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'seifa-private-extraction') {
    const bonds = [53.0, 39.5, 38.1, 39.5, 35.7, 35.2, 32.0, 31.2, 29.9, 26.4];
    const pokies = [null, 890.2, 626.3, 420.5, 421.0, 552.3, 452.5, 496.3, 490.6, 291.3];
    const W = 960, H = 290, padL = 72, padR = 72, padT = 42, padB = 42;
    const x = (i) => padL + (i / 9) * (W - padL - padR);
    const yB = (v) => padT + (1 - v / 60) * (H - padT - padB);
    const yP = (v) => padT + (1 - v / 1000) * (H - padT - padB);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ABS SEIFA Decile 1 to Decile 10 curves for NSW landlord bond claims and Victoria per-resident pokies losses">`;
    svg += `<rect x="${padL}" y="12" width="12" height="10" fill="#96281B"/><text x="${padL + 17}" y="21" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="#96281B">NSW Landlord Bond Claims % (Left axis · 53.0% &rarr; 26.4%, ρ = −0.62)</text>`;
    svg += `<rect x="${padL + 470}" y="12" width="12" height="10" fill="#1F4E79"/><text x="${padL + 487}" y="21" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="#1F4E79">VIC Pokies A$/Resident (Right axis · A$890 &rarr; A$291)</text>`;
    for (const t of [0, 20, 40, 60]) {
      const yt = yB(t).toFixed(1);
      svg += `<line x1="${padL}" y1="${yt}" x2="${W - padR}" y2="${yt}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
      svg += `<text x="${padL - 8}" y="${(Number(yt) + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10" fill="#96281B">${t}%</text>`;
    }
    for (const t of [0, 300, 600, 900]) {
      const yt = yP(t).toFixed(1);
      svg += `<text x="${W - padR + 8}" y="${(Number(yt) + 4).toFixed(1)}" text-anchor="start" font-family="var(--font-meta)" font-size="10" fill="#1F4E79">A$${t}</text>`;
    }
    const bPts = bonds.map((v, i) => `${x(i).toFixed(1)},${yB(v).toFixed(1)}`).join(' ');
    svg += `<polyline fill="none" stroke="#96281B" stroke-width="2.6" points="${bPts}"/>`;
    const pPts = pokies.map((v, i) => (v != null ? `${x(i).toFixed(1)},${yP(v).toFixed(1)}` : null)).filter(Boolean).join(' ');
    svg += `<polyline fill="none" stroke="#1F4E79" stroke-width="2.6" stroke-dasharray="6 3" points="${pPts}"/>`;
    bonds.forEach((v, i) => {
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${yB(v).toFixed(1)}" r="4" fill="#96281B"/>`;
      svg += `<text x="${x(i).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">D${i + 1}</text>`;
      if (i === 0 || i === 9) svg += `<text x="${x(i).toFixed(1)}" y="${(yB(v) - 8).toFixed(1)}" text-anchor="${i === 0 ? 'start' : 'end'}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#96281B">${v}%</text>`;
    });
    pokies.forEach((v, i) => {
      if (v == null) return;
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${yP(v).toFixed(1)}" r="4" fill="#1F4E79"/>`;
      if (i === 1 || i === 9) svg += `<text x="${x(i).toFixed(1)}" y="${(yP(v) - 9).toFixed(1)}" text-anchor="${i === 1 ? 'start' : 'end'}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#1F4E79">A$${Math.round(v)}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Private-Market Extraction Gradient: Landlord Bond Claims &amp; Pokies Losses Across ABS SEIFA Deciles</h3>
        <p class="figure-sub">D1 = Most Disadvantaged, D10 = Most Advantaged (ABS SEIFA 2021 IRSD). Both landlord bond claims (2.0×) and Victorian per-resident pokies losses (3.1×) fall steeply as community advantage rises.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ABS SEIFA 2021 × NSW Fair Trading Bonds (427 POAs) × VGCCC Pokies (70 VIC LGAs)</span><span><a href="/crosslinks/#inequality">Inspect full decile table &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'seifa-public-safetynet') {
    const bb = [96.5, 93.8, 91.3, 92.3, 88.5, 87.6, 85.8, 82.8, 77.9, 68.7];
    const util = [67.0, 71.4, 70.8, 69.8, 69.5, 71.5, 70.3, 73.4, 72.8, 74.7];
    const W = 960, H = 290, padL = 68, padR = 68, padT = 42, padB = 42;
    const x = (i) => padL + (i / 9) * (W - padL - padR);
    const y = (v) => padT + (1 - (v - 60) / 42) * (H - padT - padB);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Medicare GP bulk billing versus NDIS plan utilisation across ABS SEIFA deciles">`;
    svg += `<rect x="${padL}" y="12" width="12" height="10" fill="#1F6B4E"/><text x="${padL + 17}" y="21" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="#1F6B4E">Medicare GP Bulk Billing (96.5% D1 &rarr; 68.7% D10)</text>`;
    svg += `<rect x="${padL + 410}" y="12" width="12" height="10" fill="#B84B28"/><text x="${padL + 427}" y="21" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="#B84B28">NDIS Plan Utilisation (67.0% D1 &rarr; 74.7% D10)</text>`;
    for (const t of [60, 70, 80, 90, 100]) {
      const yt = y(t).toFixed(1);
      svg += `<line x1="${padL}" y1="${yt}" x2="${W - padR}" y2="${yt}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
      svg += `<text x="${padL - 8}" y="${(Number(yt) + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    svg += `<polyline fill="none" stroke="#1F6B4E" stroke-width="2.6" points="${bb.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`;
    svg += `<polyline fill="none" stroke="#B84B28" stroke-width="2.6" points="${util.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`;
    bb.forEach((v, i) => {
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4" fill="#1F6B4E"/>`;
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(util[i]).toFixed(1)}" r="4" fill="#B84B28"/>`;
      svg += `<text x="${x(i).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">D${i + 1}</text>`;
      if (i === 0) {
        svg += `<text x="${x(i).toFixed(1)}" y="${(y(v) - 8).toFixed(1)}" text-anchor="start" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#1F6B4E">${v}%</text>`;
        svg += `<text x="${x(i).toFixed(1)}" y="${(y(util[i]) + 15).toFixed(1)}" text-anchor="start" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#B84B28">${util[i]}%</text>`;
      } else if (i === 9) {
        svg += `<text x="${x(i).toFixed(1)}" y="${(y(util[i]) - 9).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#B84B28">${util[i]}%</text>`;
        svg += `<text x="${x(i).toFixed(1)}" y="${(y(v) + 16).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#1F6B4E">${v}%</text>`;
      }
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Two Public Safety Nets Moving in Opposite Directions: Medicare Bulk Billing vs NDIS Utilisation</h3>
        <p class="figure-sub">Medicare GP bulk billing shields Australia’s poorest Decile 1 councils (96.5%), whereas NDIS thin markets leave Decile 1 participants spending just 67.0% of approved plans despite 1.9× higher disability need (4.03% vs 2.16% of pop).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ABS SEIFA 2021 × AIHW Medicare (Oct 2026) × NDIA NDIS (Sep 2026)</span><span><a href="/local/">Check your own council &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'dss-top-cra-councils') {
    const rows = [
      { name: 'Brighton (TAS)', pct: 13.69, note: '2,600 CRA · Decile 1', col: '#96281B' },
      { name: 'Nambucca Valley (NSW)', pct: 13.06, note: '2,665 CRA · 6.3% JobSeeker', col: '#96281B' },
      { name: 'Playford (SA)', pct: 12.24, note: '12,140 CRA · 8.7% JobSeeker', col: '#96281B' },
      { name: 'Fraser Coast (QLD)', pct: 11.35, note: '12,605 CRA · 7.4% DSP', col: '#B84B28' },
      { name: 'Armidale (NSW)', pct: 11.12, note: '3,240 CRA · 5.2% JobSeeker', col: '#B84B28' },
      { name: 'Kempsey (NSW)', pct: 11.06, note: '3,395 CRA · 7.8% DSP', col: '#B84B28' },
      { name: 'Fairfield (NSW)', pct: 11.00, note: '22,930 CRA · 5.9% JobSeeker', col: '#C47D2C' },
      { name: 'Logan (QLD)', pct: 10.67, note: '36,825 CRA · #1 raw outer-ring', col: '#C47D2C' },
    ];
    const W = 960, rowH = 36, padL = 215, padR = 300, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 15) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Highest share of residents receiving Commonwealth Rent Assistance across major Australian councils in September 2026">`;
    for (const t of [0, 5, 10, 15]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${t}%</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 2 || i === 7 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.pct) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.pct) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.pct.toFixed(1)}% <tspan fill="var(--ink-muted)" font-weight="400">· ${r.note}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where Rent Stress Concentrates: Top Major Councils by Commonwealth Rent Assistance Share (Sep 2026)</h3>
        <p class="figure-sub">CRA recipients (Sep 2026) as a percentage of Usual Resident Population across councils with ≥15,000 residents. Separately, Whyalla SA leads major towns in JobSeeker share at 9.98%.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: DSS Payment Demographics (9 Dec 2026) × ABS SEIFA Population</span><span><a href="/cost/#welfare">Search all 547 councils &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'dss-electorates-hardship') {
    const rows = [
      { name: 'Forde (QLD · ALP)', cra: 20770, js: 8490, col: '#96281B' },
      { name: 'Longman (QLD · Lib)', cra: 19790, js: 8185, col: '#1F4E79' },
      { name: 'Spence (SA · ALP)', cra: 19710, js: 14265, col: '#96281B' },
      { name: 'Blair (QLD · ALP)', cra: 19110, js: 9005, col: '#96281B' },
      { name: 'Cowper (NSW · Nat)', cra: 18995, js: 8380, col: '#1F6B4E' },
      { name: 'Fowler (NSW · Ind)', cra: 18555, js: 10665, col: '#C47D2C' },
      { name: 'Hinkler (QLD · Nat)', cra: 17395, js: 8245, col: '#1F6B4E' },
      { name: 'Paterson (NSW · ALP)', cra: 16235, js: 6250, col: '#96281B' },
    ];
    const W = 960, rowH = 36, padL = 200, padR = 290, padT = 16, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 22000) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Federal electorates with the highest numbers of Commonwealth Rent Assistance recipients in September 2026">`;
    for (const t of [0, 5000, 10000, 15000, 20000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${(t / 1000).toFixed(0)}k</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 12}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 2 || i === 5 ? '700' : '500'}" fill="var(--ink)">${r.name}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 8.5).toFixed(1)}" width="${Math.max(8, x(r.cra) - padL).toFixed(1)}" height="17" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.cra) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.cra.toLocaleString('en-AU')} CRA <tspan fill="var(--ink-muted)" font-weight="400">· ${r.js.toLocaleString('en-AU')} JobSeeker</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Federal Seats Carrying Australia’s Heaviest Rent-Assistance &amp; JobSeeker Loads (Sep 2026)</h3>
        <p class="figure-sub">Commonwealth Rent Assistance recipients by Federal Electorate (CED), coloured by sitting party. Spence SA carries 19,710 CRA, 14,265 JobSeeker, and 12,120 DSP recipients.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: DSS Electorate Demographics (Sep 2026) × IPEA FY26</span><span><a href="/cost/#welfare">Compare all 150 electorates &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'family-violence-trends') {
    const nsw = [
      { y: '17', v: 28755 }, { y: '18', v: 28727 }, { y: '19', v: 30566 }, { y: '20', v: 31888 }, { y: '21', v: 32953 },
      { y: '22', v: 31981 }, { y: '23', v: 35087 }, { y: '24', v: 37634 }, { y: '25', v: 38345 }, { y: '26', v: 38844 },
    ];
    const vic = [
      { y: '2022', v: 90536, k: 7506 }, { y: '2023', v: 93107, k: 8497 }, { y: '2024', v: 98806, k: 8962 },
      { y: '2025', v: 106338, k: 8965 }, { y: '2026', v: 102653, k: 8643 },
    ];
    const W = 960, H = 300;
    const p1L = 62, p1R = 455, p2L = 538, p2R = 930, top = 54, bot = 252;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Separate state trend panels for NSW BOCSAR domestic violence criminal assaults (2017 to 2026) and Victoria CSA police-attended family incidents (2022 to 2026)">`;
    // Panel 1: NSW BOCSAR
    svg += `<text x="${p1L}" y="22" font-family="var(--font-serif)" font-size="13.5" font-weight="700" fill="var(--ink)">NSW · Recorded Criminal DV Assaults (BOCSAR)</text>`;
    svg += `<text x="${p1L}" y="38" font-family="var(--font-meta)" font-size="10" fill="#96281B" font-weight="700">+35.1% in 10 yrs (28,755 → 38,844) · +5.0%/yr 5-yr trend</text>`;
    for (const t of [0, 15000, 30000, 45000]) {
      const yy = bot - (t / 45000) * (bot - top);
      svg += `<line x1="${p1L}" y1="${yy.toFixed(1)}" x2="${p1R}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${p1L - 8}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${t ? (t / 1000) + 'k' : '0'}</text>`;
    }
    const bw1 = (p1R - p1L) / nsw.length;
    nsw.forEach((d, i) => {
      const x = p1L + i * bw1 + 6;
      const w = bw1 - 12;
      const h = (d.v / 45000) * (bot - top);
      const y = bot - h;
      const isLast = i === nsw.length - 1;
      svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${isLast ? '#96281B' : '#B86B5E'}" fill-opacity="${isLast ? '0.95' : '0.78'}"/>`;
      svg += `<text x="${(x + w / 2).toFixed(1)}" y="${bot + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="${isLast ? '700' : '400'}" fill="${isLast ? '#96281B' : 'var(--ink-muted)'}">FY${d.y}</text>`;
      if (i === 0 || isLast) {
        svg += `<text x="${(x + w / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${isLast ? '#96281B' : 'var(--ink)'}">${(d.v / 1000).toFixed(1)}k</text>`;
      }
    });

    // Divider
    svg += `<line x1="490" y1="16" x2="490" y2="${H - 14}" stroke="var(--rule)" stroke-dasharray="3 3"/>`;

    // Panel 2: VIC CSA
    svg += `<text x="${p2L}" y="22" font-family="var(--font-serif)" font-size="13.5" font-weight="700" fill="var(--ink)">Victoria · Police Family Incidents (CSA)</text>`;
    svg += `<text x="${p2L}" y="38" font-family="var(--font-meta)" font-size="10" fill="#1F4E79" font-weight="700">+13.4% in 4 yrs (90.5k → 102.7k) · 8,643 children 0–17 in 2026</text>`;
    for (const t of [0, 40000, 80000, 120000]) {
      const yy = bot - (t / 120000) * (bot - top);
      svg += `<line x1="${p2L}" y1="${yy.toFixed(1)}" x2="${p2R}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${p2L - 8}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${t ? (t / 1000) + 'k' : '0'}</text>`;
    }
    const bw2 = (p2R - p2L) / vic.length;
    vic.forEach((d, i) => {
      const x = p2L + i * bw2 + 14;
      const w = bw2 - 28;
      const h = (d.v / 120000) * (bot - top);
      const y = bot - h;
      const isPeak = d.y === '2025';
      const isLast = d.y === '2026';
      svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${isLast ? '#1F4E79' : isPeak ? '#96281B' : '#587899'}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x + w / 2).toFixed(1)}" y="${bot + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="${isLast ? '700' : '400'}" fill="var(--ink-muted)">YE Jun ${d.y.slice(2)}</text>`;
      svg += `<text x="${(x + w / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${isPeak ? '#96281B' : '#1F4E79'}">${(d.v / 1000).toFixed(1)}k</text>`;
    });
    svg += `<text x="${p1L}" y="${H - 8}" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">Note: Different legal definitions &amp; y-axes — NSW counts criminal assaults; VIC counts all police family callouts.</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Separate Scales, Same Decade-Long Climb: NSW Criminal DV Assaults vs Victoria Police Family Incidents</h3>
        <p class="figure-sub">NSW hit a 10-year record of 38,844 domestic-violence assaults in FY 2025–26, while Victoria eased 3.5% off FY25’s peak to 102,653 police-attended incidents (75.3% female AFMs; 8,643 children 0–17).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: NSW Bureau of Crime Statistics and Research &amp; Crime Statistics Agency Victoria (YE June 2026)</span><span><a href="/crosslinks/#safety">Inspect all 198 councils &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'family-violence-seifa') {
    const nswDec = [
      { d: 'D1', v: 1223.0 }, { d: 'D2', v: 768.2 }, { d: 'D3', v: 817.9 }, { d: 'D4', v: 706.4 }, { d: 'D5', v: 630.0 },
      { d: 'D6', v: 544.8 }, { d: 'D7', v: 504.1 }, { d: 'D8', v: 362.2 }, { d: 'D9', v: 315.1 }, { d: 'D10', v: 188.5 },
    ];
    const vicDec = [
      { d: 'D2', v: 1714.5 }, { d: 'D3', v: 2574.4 }, { d: 'D4', v: 2566.8 }, { d: 'D5', v: 2499.6 }, { d: 'D6', v: 2044.8 },
      { d: 'D7', v: 1862.8 }, { d: 'D8', v: 1140.5 }, { d: 'D9', v: 1056.3 }, { d: 'D10', v: 793.2 },
    ];
    const W = 960, H = 310;
    const p1L = 60, p1R = 456, p2L = 540, p2R = 934, top = 56, bot = 256;
    const barCol = (lbl) => (['D1', 'D2', 'D3'].includes(lbl) ? '#96281B' : ['D4', 'D5'].includes(lbl) ? '#C85A32' : ['D6', 'D7'].includes(lbl) ? '#D9A441' : ['D8', 'D9'].includes(lbl) ? '#586B85' : '#1F6B4E');
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Median council domestic and family violence rates across ABS SEIFA 2021 disadvantage deciles in NSW and Victoria">`;
    // NSW panel
    svg += `<text x="${p1L}" y="22" font-family="var(--font-serif)" font-size="13.5" font-weight="700" fill="var(--ink)">NSW Median DV Assault Rate (/100k)</text>`;
    svg += `<text x="${p1L}" y="38" font-family="var(--font-meta)" font-size="10" fill="#96281B" font-weight="700">119 LGAs · SEIFA ρ = −0.735 · JobSeeker ρ = +0.778</text>`;
    for (const t of [0, 400, 800, 1200]) {
      const yy = bot - (t / 1350) * (bot - top);
      svg += `<line x1="${p1L}" y1="${yy.toFixed(1)}" x2="${p1R}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${p1L - 8}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${t}</text>`;
    }
    const bw1 = (p1R - p1L) / nswDec.length;
    nswDec.forEach((d, i) => {
      const x = p1L + i * bw1 + 5;
      const w = bw1 - 10;
      const h = (d.v / 1350) * (bot - top);
      const y = bot - h;
      const c = barCol(d.d);
      svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${c}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x + w / 2).toFixed(1)}" y="${bot + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="600" fill="var(--ink-muted)">${d.d}</text>`;
      if (i === 0 || i === 2 || i === 9) {
        svg += `<text x="${(x + w / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${c}">${Math.round(d.v)}</text>`;
      }
    });

    svg += `<line x1="490" y1="16" x2="490" y2="${H - 14}" stroke="var(--rule)" stroke-dasharray="3 3"/>`;

    // VIC panel
    svg += `<text x="${p2L}" y="22" font-family="var(--font-serif)" font-size="13.5" font-weight="700" fill="var(--ink)">Victoria Median Family Incident Rate (/100k)</text>`;
    svg += `<text x="${p2L}" y="38" font-family="var(--font-meta)" font-size="10" fill="#96281B" font-weight="700">79 LGAs · SEIFA ρ = −0.812 · CRA ρ = +0.730 (no VIC D1 LGA)</text>`;
    for (const t of [0, 1000, 2000, 3000]) {
      const yy = bot - (t / 3000) * (bot - top);
      svg += `<line x1="${p2L}" y1="${yy.toFixed(1)}" x2="${p2R}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${p2L - 8}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${t.toLocaleString('en-AU')}</text>`;
    }
    const bw2 = (p2R - p2L) / vicDec.length;
    vicDec.forEach((d, i) => {
      const x = p2L + i * bw2 + 6;
      const w = bw2 - 12;
      const h = (d.v / 3000) * (bot - top);
      const y = bot - h;
      const c = barCol(d.d);
      svg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${c}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x + w / 2).toFixed(1)}" y="${bot + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="600" fill="var(--ink-muted)">${d.d}</text>`;
      if (i === 0 || i === 1 || i === 8) {
        svg += `<text x="${(x + w / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${c}">${Math.round(d.v).toLocaleString('en-AU')}</text>`;
      }
    });
    svg += `<text x="${p1L}" y="${H - 8}" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">D1 = Most Disadvantaged → D10 = Most Advantaged. VIC has 0 national D1 LGAs; metro D2 sits below regional D3–D4 towns.</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The Steepest Socio-Economic Gradient on Public Figures: Family Violence by ABS SEIFA Decile</h3>
        <p class="figure-sub">Median LGA rate drops 6.5× from Decile 1 to Decile 10 in NSW (1,223 → 189/100k) and 3.2× from Decile 3 to Decile 10 in Victoria (2,574 → 793/100k).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: ABS SEIFA 2021 × NSW BOCSAR &amp; VIC CSA (YE June 2026)</span><span><a href="/local/">Explore interactive Australia map &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'global-health-efficiency') {
    const rows = [
      { n: 'Japan', le: 84.7, u5: 2.4, hs: '$5.4k', col: '#1F6B4E' },
      { n: '★ Australia', le: 83.9, u5: 3.6, hs: '$7.7k', col: '#132A4A' },
      { n: 'Sweden', le: 83.3, u5: 2.4, hs: '$7.8k', col: '#1F6B4E' },
      { n: 'United Kingdom', le: 81.3, u5: 4.7, hs: '$6.6k', col: '#586B85' },
      { n: 'United States', le: 79.3, u5: 6.5, hs: '$13.5k', col: '#C47D2C' },
      { n: 'Indonesia', le: 71.1, u5: 17.7, hs: '$0.4k', col: '#C85A32' },
      { n: 'Papua New Guinea', le: 66.1, u5: 39.4, hs: '$0.13k', col: '#96281B' },
      { n: 'Low-Income Avg', le: 64.9, u5: 64.7, hs: 'Low', col: '#96281B' },
      { n: 'Nigeria', le: 54.5, u5: 115.6, hs: '$0.26k', col: '#7C1B15' },
    ];
    const W = 960, rowH = 34, top = 46, bot = 22;
    const H = top + rows.length * rowH + bot;
    const p1L = 152, p1R = 458, p2L = 548, p2R = 860;
    const x1 = (v) => p1L + ((v - 45) / 45) * (p1R - p1L);
    const x2 = (v) => p2L + (v / 120) * (p2R - p2L);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Life expectancy and under-5 child mortality across Australia, peer democracies, middle-income neighbours, and low-income nations">`;
    svg += `<text x="${p1L}" y="20" font-family="var(--font-serif)" font-size="13" font-weight="700" fill="var(--ink)">Life Expectancy (Years, UN WPP)</text>`;
    svg += `<text x="${p1L}" y="35" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">With WHO Health Spend / Capita (PPP)</text>`;
    svg += `<text x="${p2L}" y="20" font-family="var(--font-serif)" font-size="13" font-weight="700" fill="var(--ink)">Under-5 Mortality (/1,000 Births, 2024)</text>`;
    svg += `<text x="${p2L}" y="35" font-family="var(--font-meta)" font-size="9.5" fill="#96281B" font-weight="700">PNG 10.9× · Low-Income 18.0× · Nigeria 32.1× AU</text>`;
    svg += `<line x1="518" y1="14" x2="518" y2="${H - 12}" stroke="var(--rule)" stroke-dasharray="3 3"/>`;
    rows.forEach((r, i) => {
      const ym = top + i * rowH + rowH / 2;
      const isAus = r.n.startsWith('★');
      svg += `<text x="${p1L - 10}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${isAus ? '700' : '500'}" fill="${isAus ? '#132A4A' : 'var(--ink)'}">${r.n}</text>`;
      svg += `<rect x="${p1L}" y="${(ym - 8).toFixed(1)}" width="${Math.max(8, x1(r.le) - p1L).toFixed(1)}" height="16" fill="${r.col}" fill-opacity="${isAus ? '0.95' : '0.82'}"/>`;
      svg += `<text x="${(x1(r.le) + 6).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${r.col}">${r.le.toFixed(1)}y <tspan fill="var(--ink-muted)" font-weight="400">(${r.hs})</tspan></text>`;
      svg += `<rect x="${p2L}" y="${(ym - 8).toFixed(1)}" width="${Math.max(4, x2(r.u5) - p2L).toFixed(1)}" height="16" fill="${r.u5 >= 30 ? '#96281B' : r.u5 >= 10 ? '#C85A32' : r.col}" fill-opacity="0.88"/>`;
      svg += `<text x="${(x2(r.u5) + 6).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${r.u5 >= 30 ? '#96281B' : 'var(--ink)'}">${r.u5.toFixed(1)}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Australia in Global Health Perspective: Longevity, Health Efficiency &amp; Child Survival</h3>
        <p class="figure-sub">Australia lives 4.6 years longer than the United States at 43% lower per-capita health spend — yet sits 4 km from PNG, where child mortality is 11× higher and health spending is 58× lower.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: UN WPP · UN IGME (2024) · WHO Health Expenditure (via OWID)</span><span><a href="/impact/#global-perspective">Explore all 29 countries &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'global-aid-co2-peers') {
    const dac = [
      { n: 'Norway', v: 1.03, col: '#1F6B4E' },
      { n: 'Sweden', v: 0.85, col: '#1F6B4E' },
      { n: 'Netherlands', v: 0.58, col: '#2D608C' },
      { n: 'Germany', v: 0.56, col: '#2D608C' },
      { n: 'United Kingdom', v: 0.43, col: '#586B85' },
      { n: 'France', v: 0.42, col: '#586B85' },
      { n: 'Japan', v: 0.35, col: '#586B85' },
      { n: 'Canada', v: 0.32, col: '#586B85' },
      { n: 'New Zealand', v: 0.27, col: '#C47D2C' },
      { n: '★ Australia', v: 0.18, col: '#96281B' },
      { n: 'United States', v: 0.09, col: '#96281B' },
    ];
    const co2 = [
      { n: 'United States', v: 14.50, col: '#96281B' },
      { n: '★ Australia', v: 14.04, col: '#96281B' },
      { n: 'Canada', v: 13.64, col: '#B84B28' },
      { n: 'China', v: 8.77, col: '#C47D2C' },
      { n: 'Japan', v: 7.80, col: '#586B85' },
      { n: 'Germany', v: 6.82, col: '#586B85' },
      { n: 'United Kingdom', v: 4.60, col: '#1F6B4E' },
      { n: 'Sweden', v: 3.75, col: '#1F6B4E' },
      { n: 'Indonesia', v: 2.88, col: '#1F6B4E' },
      { n: 'PNG', v: 0.81, col: '#1F6B4E' },
      { n: 'Low-Income Avg', v: 0.28, col: '#1F6B4E' },
    ];
    const W = 960, rowH = 29, top = 46, bot = 22;
    const H = top + dac.length * rowH + bot;
    const p1L = 135, p1R = 435, p2L = 620, p2R = 900;
    const x1 = (v) => p1L + (v / 1.1) * (p1R - p1L);
    const x2 = (v) => p2L + (v / 15.5) * (p2R - p2L);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="2025 OECD DAC foreign aid as a share of GNI and 2025 CO2 emissions per capita comparing Australia to peer democracies and low-income nations">`;
    svg += `<text x="${p1L}" y="20" font-family="var(--font-serif)" font-size="13" font-weight="700" fill="var(--ink)">Foreign Aid / ODA (% of GNI, 2025)</text>`;
    svg += `<text x="${p1L}" y="35" font-family="var(--font-meta)" font-size="9.5" fill="#96281B" font-weight="700">AU 0.18% = 10th of 11 OECD peers (UN target 0.70%)</text>`;
    const xUn = x1(0.70);
    svg += `<line x1="${xUn.toFixed(1)}" y1="${top - 4}" x2="${xUn.toFixed(1)}" y2="${H - bot}" stroke="#1F6B4E" stroke-dasharray="3 3" stroke-opacity="0.7"/>`;
    svg += `<text x="${xUn.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-family="var(--font-meta)" font-size="9" fill="#1F6B4E">UN 0.70%</text>`;

    svg += `<line x1="490" y1="14" x2="490" y2="${H - 12}" stroke="var(--rule)" stroke-dasharray="3 3"/>`;

    svg += `<text x="${p2L}" y="20" font-family="var(--font-serif)" font-size="13" font-weight="700" fill="var(--ink)">CO₂ Emissions / Capita (t, 2025)</text>`;
    svg += `<text x="${p2L}" y="35" font-family="var(--font-meta)" font-size="9.5" fill="#96281B" font-weight="700">AU 14.0t = 3.1× UK · 17× PNG · 50× Low-Income</text>`;

    dac.forEach((r, i) => {
      const ym = top + i * rowH + rowH / 2;
      const isAus = r.n.startsWith('★');
      svg += `<text x="${p1L - 8}" y="${(ym + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${isAus ? '700' : '500'}" fill="${isAus ? '#96281B' : 'var(--ink)'}">${r.n}</text>`;
      svg += `<rect x="${p1L}" y="${(ym - 7).toFixed(1)}" width="${Math.max(5, x1(r.v) - p1L).toFixed(1)}" height="14" fill="${r.col}" fill-opacity="${isAus ? '0.96' : '0.82'}"/>`;
      svg += `<text x="${(x1(r.v) + 5).toFixed(1)}" y="${(ym + 3.5).toFixed(1)}" font-family="var(--font-meta)" font-size="9.3" font-weight="700" fill="${r.col}">${r.v.toFixed(2)}%</text>`;
    });
    co2.forEach((r, i) => {
      const ym = top + i * rowH + rowH / 2;
      const isAus = r.n.startsWith('★');
      svg += `<text x="${p2L - 8}" y="${(ym + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${isAus ? '700' : '500'}" fill="${isAus ? '#96281B' : 'var(--ink)'}">${r.n}</text>`;
      svg += `<rect x="${p2L}" y="${(ym - 7).toFixed(1)}" width="${Math.max(4, x2(r.v) - p2L).toFixed(1)}" height="14" fill="${r.col}" fill-opacity="${isAus ? '0.96' : '0.82'}"/>`;
      svg += `<text x="${(x2(r.v) + 5).toFixed(1)}" y="${(ym + 3.5).toFixed(1)}" font-family="var(--font-meta)" font-size="9.3" font-weight="700" fill="${r.col}">${r.v.toFixed(1)}t</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Where Australia Trails Comparable Wealthy Democracies: Foreign Aid &amp; Carbon Footprint (2025)</h3>
        <p class="figure-sub">Australia sits near the bottom of OECD DAC peers on foreign-aid share (0.18% GNI) and near the top on per-capita CO₂ emissions (14.0 tonnes/person).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: OECD DAC (2025) &amp; Global Carbon Project (2025) via OWID</span><span><a href="/impact/#aid-projects">Audit DFAT’s A$5.03B aid budget &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'bitre-road-trend-vision-zero') {
    const pts = [
      { y: '2012', v: 1300 }, { y: '2013', v: 1186 }, { y: '2014', v: 1150 }, { y: '2015', v: 1206 },
      { y: '2016', v: 1294 }, { y: '2017', v: 1223 }, { y: '2018', v: 1135 }, { y: '2019', v: 1186 },
      { y: '2020', v: 1097 }, { y: '2021', v: 1129 }, { y: '2022', v: 1182 }, { y: '2023', v: 1252 },
      { y: '2024', v: 1291 }, { y: '2025', v: 1306 }, { y: 'Oct 26*', v: 1306 },
    ];
    const W = 960, H = 310, padL = 62, padR = 255, padT = 30, padB = 38;
    const x = (i) => padL + (i / (pts.length - 1)) * (W - padL - padR);
    const y = (v) => padT + ((1450 - v) / (1450 - 450)) * (H - padT - padB);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australian annual road deaths from 2012 to October 2026 compared against Sweden Vision Zero and Australia 2030 target">`;
    for (const t of [600, 800, 1000, 1200, 1400]) {
      const yt = y(t).toFixed(1);
      svg += `<line x1="${padL}" y1="${yt}" x2="${W - padR}" y2="${yt}" stroke="var(--rule)" stroke-dasharray="2 3"/>`;
      svg += `<text x="${padL - 8}" y="${(y(t) + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.8" fill="var(--ink-muted)">${t.toLocaleString('en-AU')}</text>`;
    }
    // Vision Zero reference lines
    const ySwe = y(852);
    svg += `<line x1="${padL}" y1="${ySwe.toFixed(1)}" x2="${W - padR}" y2="${ySwe.toFixed(1)}" stroke="#1F6B4E" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    svg += `<text x="${W - padR + 8}" y="${(ySwe + 3.5).toFixed(1)}" font-family="var(--font-meta)" font-size="9.8" font-weight="700" fill="#1F6B4E">Sweden rate (3.1): ~852/yr (−454 lives)</text>`;

    const yTgt = y(550);
    svg += `<line x1="${padL}" y1="${yTgt.toFixed(1)}" x2="${W - padR}" y2="${yTgt.toFixed(1)}" stroke="#1F4E79" stroke-width="1.6" stroke-dasharray="4 4"/>`;
    svg += `<text x="${W - padR + 8}" y="${(yTgt + 3.5).toFixed(1)}" font-family="var(--font-meta)" font-size="9.8" font-weight="700" fill="#1F4E79">AU 2030 Strategy Goal (~550/yr)</text>`;

    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
    svg += `<path d="${pathD}" fill="none" stroke="#96281B" stroke-width="2.8"/>`;
    pts.forEach((p, i) => {
      const cx = x(i), cy = y(p.v);
      const hi = i === 8 || i === pts.length - 1;
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${hi ? 4.5 : 3}" fill="${hi ? '#96281B' : '#FAF7F0'}" stroke="#96281B" stroke-width="1.8"/>`;
      if (i % 2 === 0 || i === pts.length - 1) {
        svg += `<text x="${cx.toFixed(1)}" y="${H - 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">${p.y}</text>`;
      }
      if (i === 8) svg += `<text x="${cx.toFixed(1)}" y="${(cy + 16).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="var(--ink)">1,097 (2020 low)</text>`;
      if (i === pts.length - 1) svg += `<text x="${(cx + 8).toFixed(1)}" y="${(cy + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="#96281B">1,306 (Trailing 12m)</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">13 Years of Road-Safety Progress Erased: Australia’s Road Toll (2012 – Oct 2026) vs Vision Zero</h3>
        <p class="figure-sub">*Oct 26 shows trailing 12-month fatalities (Nov 2025 – Oct 2026 = 1,306; 52,874 Years of Life Lost). Matching Sweden’s 3.1/100k rate prevents 454 deaths/yr.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: BITRE Australian Road Deaths Database (7 Dec 2026) &amp; WHO GHO</span><span><a href="/crosslinks/#roads">Inspect 480+ councils &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'bitre-road-seifa-remoteness') {
    const dec = [
      { d: 'D1', v: 6.56 }, { d: 'D2', v: 6.41 }, { d: 'D3', v: 7.74 }, { d: 'D4', v: 8.94 }, { d: 'D5', v: 9.42 },
      { d: 'D6', v: 4.89 }, { d: 'D7', v: 4.88 }, { d: 'D8', v: 3.67 }, { d: 'D9', v: 3.50 }, { d: 'D10', v: 2.12 },
    ];
    const rem = [
      { n: 'Major Cities (~72% pop)', pct: 36.3, d: '2,239', col: '#586B85' },
      { n: 'Inner Regional', pct: 33.1, d: '2,042', col: '#C85A32' },
      { n: 'Outer Regional', pct: 22.1, d: '1,362', col: '#96281B' },
      { n: 'Remote Australia', pct: 4.6, d: '282', col: '#7C1B15' },
      { n: 'Very Remote', pct: 3.9, d: '243', col: '#7C1B15' },
    ];
    const W = 960, H = 295;
    const p1L = 56, p1R = 456, top = 54, bot = 248;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australian road death rate by ABS SEIFA decile and 5-year fatality share by remoteness">`;
    svg += `<text x="${p1L}" y="22" font-family="var(--font-serif)" font-size="13.2" font-weight="700" fill="var(--ink)">Road Death Rate (/100k) by SEIFA Decile</text>`;
    svg += `<text x="${p1L}" y="38" font-family="var(--font-meta)" font-size="9.6" fill="#96281B" font-weight="700">Q1 (6.44) vs Q5 (2.84) = 2.3× gap · D10 (2.12) = Norway!</text>`;
    for (const t of [0, 3, 6, 9]) {
      const yy = bot - (t / 10.5) * (bot - top);
      svg += `<line x1="${p1L}" y1="${yy.toFixed(1)}" x2="${p1R}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${p1L - 8}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${t}</text>`;
    }
    const bw = (p1R - p1L) / dec.length;
    dec.forEach((d, i) => {
      const bx = p1L + i * bw + 5;
      const w = bw - 10;
      const h = (d.v / 10.5) * (bot - top);
      const by = bot - h;
      const col = i <= 4 ? '#96281B' : i <= 6 ? '#D9A441' : i <= 8 ? '#586B85' : '#1F6B4E';
      svg += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${bot + 15}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${d.d}</text>`;
      if (i === 0 || i === 4 || i === 9) {
        svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${(by - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${col}">${d.v.toFixed(1)}</text>`;
      }
    });

    svg += `<line x1="490" y1="14" x2="490" y2="${H - 12}" stroke="var(--rule)" stroke-dasharray="3 3"/>`;

    const p2L = 655, p2R = 885;
    svg += `<text x="520" y="22" font-family="var(--font-serif)" font-size="13.2" font-weight="700" fill="var(--ink)">Share of 5-Yr Fatalities by Remoteness</text>`;
    svg += `<text x="520" y="38" font-family="var(--font-meta)" font-size="9.6" fill="#96281B" font-weight="700">63.7% occur outside Major Cities (~28% of pop)</text>`;
    rem.forEach((r, i) => {
      const ym = 76 + i * 36;
      const w = (r.pct / 40) * (p2R - p2L);
      svg += `<text x="${p2L - 10}" y="${ym + 4}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i <= 2 ? '600' : '400'}" fill="var(--ink)">${r.n}</text>`;
      svg += `<rect x="${p2L}" y="${ym - 8}" width="${Math.max(8, w).toFixed(1)}" height="16" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(p2L + Math.max(8, w) + 6).toFixed(1)}" y="${ym + 4}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${r.col}">${r.pct}% <tspan fill="var(--ink-muted)" font-weight="400">(${r.d})</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Regional Highways &amp; Disadvantaged Councils Carry the Fatal Burden (Nov 2021 – Oct 2026)</h3>
        <p class="figure-sub">Wealthiest Decile 10 councils already match Norway’s 2.1/100k rate, while regional Deciles 3–5 run 3.7–4.4× higher — dominated by undivided 100+ km/h highways.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: BITRE ARDD (Oct 2026) × ABS SEIFA 2021</span><span><a href="/local/">Check road trauma in your council &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nger-top-emitters-tax') {
    const rows = [
      { n: 'AGL Energy', mt: 30.44, tag: 'A$0 tax on A$13.1B', col: '#96281B' },
      { n: 'EnergyAustralia', mt: 17.58, tag: 'A$0 tax on A$7.5B', col: '#96281B' },
      { n: 'Stanwell Corp (QLD Gov)', mt: 16.23, tag: 'State-owned coal', col: '#C47D2C' },
      { n: 'Origin Energy', mt: 15.80, tag: 'A$199M tax on A$19.0B', col: '#586B85' },
      { n: 'Chevron Australia', mt: 13.07, tag: 'A$2.91B tax on A$17.3B', col: '#1F6B4E' },
      { n: 'Pioneer Sail (Alinta)', mt: 10.46, tag: 'A$151M tax on A$5.1B', col: '#586B85' },
      { n: 'CS Energy (QLD Gov)', mt: 10.41, tag: 'State-owned coal', col: '#C47D2C' },
      { n: 'Woodside Energy', mt: 8.18, tag: 'A$1.06B tax on A$17.6B', col: '#1F6B4E' },
      { n: 'Rio Tinto', mt: 7.41, tag: 'A$5.24B tax on A$48.1B', col: '#1F6B4E' },
      { n: 'NRG Victoria (Loy Yang B)', mt: 6.37, tag: 'Not in ATO >$100M', col: '#C47D2C' },
      { n: 'INPEX Australia', mt: 6.26, tag: 'A$567M tax on A$6.4B', col: '#1F6B4E' },
      { n: 'BlueScope Steel', mt: 6.22, tag: 'A$3.7M tax on A$6.9B', col: '#C85A32' },
    ];
    const W = 960, rowH = 30, padL = 205, padR = 250, padT = 18, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 32) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australia top 12 NGER 2024-25 Scope 1 corporate greenhouse emitters coloured by exact-ABN ATO FY25 corporate tax status">`;
    for (const t of [0, 10, 20, 30]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.8" fill="var(--ink-muted)">${t} Mt</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 10}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.5" font-weight="${i <= 1 ? '700' : '500'}" fill="var(--ink)">${r.n}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 7.5).toFixed(1)}" width="${Math.max(8, x(r.mt) - padL).toFixed(1)}" height="15" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.mt) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="9.6" font-weight="700" fill="${r.col}">${r.mt.toFixed(1)} Mt <tspan fill="var(--ink-muted)" font-weight="400">· ${r.tag}</tspan></text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Australia’s Top 12 Corporate Carbon Emitters (NGER FY25) &amp; Exact-ABN ATO Corporate Tax Status</h3>
        <p class="figure-sub">Crimson = A$0 ATO income tax in FY 2024–25 (legal write-downs/losses); amber = QLD state-owned coal / not in ATO >$100M; green = major corporate taxpayers.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: CER NGER 2024–25 × ATO 2024–25 Entity Tax (Exact ABN Join)</span><span><a href="/environment/#carbon">Search all 150 corporate emitters &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'nger-global-climate-scale') {
    const rows = [
      { n: 'All 398 NGER Corps (294.6 Mt)', ppl: 1052, col: '#7C1B15' },
      { n: '99 A$0-Tax Emitters (93.3 Mt)', ppl: 333, col: '#96281B' },
      { n: 'AGL Energy Alone (30.4 Mt)', ppl: 109, col: '#B84B28' },
      { n: 'EnergyAustralia Alone (17.6 Mt)', ppl: 63, col: '#C85A32' },
      { n: 'Stanwell Corp Alone (16.2 Mt)', ppl: 58, col: '#C47D2C' },
      { n: 'Origin Energy Alone (15.8 Mt)', ppl: 56, col: '#586B85' },
    ];
    const W = 960, rowH = 38, padL = 240, padR = 210, padT = 18, padB = 26;
    const H = padT + rows.length * rowH + padB;
    const x = (v) => padL + (v / 1100) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Annual carbon footprint of Australian NGER corporations expressed as equivalent populations in Low-Income Countries at 0.28 tonnes CO2 per person">`;
    for (const t of [0, 250, 500, 750, 1000]) {
      const xt = x(t).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${t === 0 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.8" fill="var(--ink-muted)">${t === 1000 ? '1.0B' : t + 'M'} ppl</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 10}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="${i <= 2 ? '700' : '500'}" fill="var(--ink)">${r.n}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, x(r.ppl) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(x(r.ppl) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${r.col}">${r.ppl >= 1000 ? '1.05 Billion' : r.ppl + ' Million'} low-inc ppl</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Global Perspective: How Many Low-Income Citizens’ Annual CO₂ Each Australian Emitter Equals</h3>
        <p class="figure-sub">Dividing NGER FY 2024–25 Scope 1 CO₂-e by the Global Carbon Project’s 2025 Low-Income Countries average (0.28 tonnes/person/yr). Australia’s 398 reporting companies equal 1.05 billion people.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: CER NGER 2024–25 × Global Carbon Project (2025)</span><span><a href="/impact/#global-perspective">Compare CO₂ across 29 countries &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'playbook-qlar-ladder') {
    const rows = [
      { n: 'Lift AU Aid to UK 0.43% (10% to Health)', q: 5000000, lbl: '~5.0M QLARs/yr (Global)', col: '#1F6B4E' },
      { n: 'Reallocate 10% DFAT Aid to Tier 1 Health', q: 1400000, lbl: '+1.40M QLARs/yr (A$0 extra tax)', col: '#1F6B4E' },
      { n: 'Redirect 1% of AU Charity Giving (ACNC)', q: 1050000, lbl: '+1.05M QLARs/yr (Individual lever)', col: '#2D608C' },
      { n: 'Retire Top 6 AU Coal Fleets (~100 Mt CO₂)', q: 250000, lbl: '7.6k AU + ~22k Bressler global deaths', col: '#132A4A' },
      { n: 'Vision Zero Highways (Match Sweden 3.1)', q: 18569, lbl: '18,569 AU QLARs/yr (454 lives)', col: '#96281B' },
      { n: 'Eliminate Coal PM2.5 Plumes (Domestic Only)', q: 7600, lbl: '~7,600 AU QLARs/yr (~660 lives)', col: '#C85A32' },
    ];
    const W = 960, rowH = 38, padL = 275, padR = 255, padT = 18, padB = 28;
    const H = padT + rows.length * rowH + padB;
    // Log10 scale from 10^3 (1,000) to 10^7 (10,000,000)
    const lx = (v) => padL + ((Math.log10(Math.max(1000, v)) - 3) / 4) * (W - padL - padR);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Log-scale comparison of annual QLAR welfare upside across top Australian global and domestic policy levers">`;
    for (const [v, t] of [[1000, '1k'], [10000, '10k'], [100000, '100k'], [1000000, '1M'], [10000000, '10M']]) {
      const xt = lx(v).toFixed(1);
      svg += `<line x1="${xt}" y1="${padT - 4}" x2="${xt}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="${v === 1000 ? 'none' : '2 3'}"/>`;
      svg += `<text x="${xt}" y="${H - 8}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.6" fill="var(--ink-muted)">${t} QLAR/yr</text>`;
    }
    rows.forEach((r, i) => {
      const ym = padT + i * rowH + rowH / 2;
      svg += `<text x="${padL - 10}" y="${(ym + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-ui)" font-size="10.4" font-weight="${i <= 2 ? '700' : '500'}" fill="var(--ink)">${r.n}</text>`;
      svg += `<rect x="${padL}" y="${(ym - 9).toFixed(1)}" width="${Math.max(8, lx(r.q) - padL).toFixed(1)}" height="18" fill="${r.col}" fill-opacity="0.9"/>`;
      svg += `<text x="${(lx(r.q) + 8).toFixed(1)}" y="${(ym + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${r.col}">${r.lbl}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The Scale Ladder (Log Scale): Annual QLAR Potential Across Australia’s Highest-Return Levers</h3>
        <p class="figure-sub">Logarithmic scale makes both worlds legible at once: global health &amp; aid reallocation operate 50×–300× higher per dollar, while coal retirement and Vision Zero highways lead domestic Australian impact.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Public Figures Primary Pipelines (DFAT IATI, ACNC, CER NGER, NPI, BITRE)</span><span><a href="/impact/">Explore full 43-cause QLAR Ledger &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'playbook-influence-matrix') {
    const pts = [
      { n: '1% Private Giving → Global Health', x: 87, y: 84, r: 15, col: '#1F6B4E', dx: 0, dy: 28, anchor: 'middle' },
      { n: 'DFAT 10% Aid Reallocation', x: 56, y: 90, r: 18, col: '#1F6B4E', dx: -24, dy: 4, anchor: 'end' },
      { n: 'Coal Retirement (Triple Dividend)', x: 63, y: 70, r: 14, col: '#132A4A', dx: 20, dy: 4, anchor: 'start' },
      { n: 'Vision Zero Rural Highways', x: 74, y: 55, r: 12, col: '#96281B', dx: 18, dy: 4, anchor: 'start' },
      { n: 'Mandatory Pokies Pre-Commitment', x: 70, y: 40, r: 11, col: '#C85A32', dx: 16, dy: 4, anchor: 'start' },
      { n: 'Mt Isa / Port Pirie Lead Controls', x: 58, y: 26, r: 10, col: '#C47D2C', dx: -16, dy: 4, anchor: 'end' },
      { n: 'NDIS Thin-Market Salaried Teams', x: 42, y: 45, r: 11, col: '#586B85', dx: -16, dy: 4, anchor: 'end' },
      { n: 'Regional DV Crisis Housing', x: 48, y: 63, r: 12, col: '#96281B', dx: -17, dy: 4, anchor: 'end' },
      { n: 'Open APIs & FOI Sunlight', x: 83, y: 20, r: 10, col: '#2D608C', dx: 0, dy: 22, anchor: 'middle' },
    ];
    const W = 960, H = 385, padL = 72, padR = 45, padT = 36, padB = 50;
    const x = (v) => padL + (v / 100) * (W - padL - padR);
    const y = (v) => padT + ((100 - v) / 100) * (H - padT - padB);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Actionability versus welfare scale quadrant mapping Australia top 9 domestic and global levers">`;
    svg += `<rect x="${x(50).toFixed(1)}" y="${padT}" width="${(x(100) - x(50)).toFixed(1)}" height="${(y(50) - padT).toFixed(1)}" fill="#1F6B4E" fill-opacity="0.06"/>`;
    svg += `<line x1="${x(50).toFixed(1)}" y1="${padT}" x2="${x(50).toFixed(1)}" y2="${H - padB}" stroke="var(--rule)" stroke-dasharray="4 4"/>`;
    svg += `<line x1="${padL}" y1="${y(50).toFixed(1)}" x2="${W - padR}" y2="${y(50).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="4 4"/>`;
    svg += `<rect x="${padL}" y="${padT}" width="${W - padL - padR}" height="${H - padT - padB}" fill="none" stroke="var(--rule-strong)"/>`;
    svg += `<text x="${x(100).toFixed(1)}" y="${padT - 10}" text-anchor="end" font-family="var(--font-meta)" font-size="9.8" font-weight="700" fill="#1F6B4E">TOP-RIGHT QUADRANT: HIGHEST ACTIONABILITY × HIGHEST SCALE</text>`;
    svg += `<text x="${(padL + (W - padL - padR) / 2).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">Actionability &amp; Tractability for Australians (Individual / State / Federal) &rarr;</text>`;
    svg += `<text x="18" y="${(padT + (H - padT - padB) / 2).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)" transform="rotate(-90 18 ${(padT + (H - padT - padB) / 2).toFixed(1)})">Welfare Scale (QLARs / yr) &rarr;</text>`;
    pts.forEach((p) => {
      const cx = x(p.x), cy = y(p.y);
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${p.r}" fill="${p.col}" fill-opacity="0.82" stroke="#FAF7F0" stroke-width="1.5"/>`;
      svg += `<text x="${(cx + p.dx).toFixed(1)}" y="${(cy + p.dy).toFixed(1)}" text-anchor="${p.anchor}" font-family="var(--font-ui)" font-size="10.2" font-weight="600" fill="var(--ink)">${p.n}</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The Australian Influence Matrix: Actionability vs Human-Welfare Scale</h3>
        <p class="figure-sub">Top-right sweet spot pairs immediate individual &amp; legislative tractability with the largest verified annual life-year gains.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Public Figures Synthesis (27 Dispatches · 21 Automated Feeds)</span><span><a href="/local/">Inspect your local community &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'solar-battery-ier-gradient') {
    const decs = [
      { d: 'D1', v: 97.2, col: '#586B85' }, { d: 'D2', v: 132.0, col: '#586B85' },
      { d: 'D3', v: 150.5, col: '#1F6B4E' }, { d: 'D4', v: 164.2, col: '#1F6B4E' },
      { d: 'D5', v: 177.4, col: '#1F6B4E' }, { d: 'D6', v: 188.4, col: '#1F6B4E' },
      { d: 'D7', v: 205.3, col: '#1F6B4E' }, { d: 'D8', v: 220.1, col: '#1F6B4E' },
      { d: 'D9', v: 238.1, col: '#C85A32' }, { d: 'D10', v: 342.8, col: '#96281B' },
    ];
    const W = 760, H = 300, l = 66, r = 24, t = 28, b = 46;
    const pw = W - l - r, ph = H - t - b, maxV = 380;
    const bw = (pw / decs.length) * 0.68;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Federal Home Battery Subsidy per Resident across ABS SEIFA Economic Resources Deciles 1 to 10">`;
    for (const tick of [0, 100, 200, 300]) {
      const yy = t + ph - (tick / maxV) * ph;
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10.5" fill="var(--ink-muted)">A$${tick}</text>`;
    }
    decs.forEach((row, i) => {
      const cx = l + (i + 0.5) * (pw / decs.length);
      const bh = (row.v / maxV) * ph;
      const yy = t + ph - bh;
      svg += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${row.col}" opacity="0.9"/>`;
      svg += `<text x="${cx.toFixed(1)}" y="${(yy - 6).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="10.5" font-weight="700" fill="${row.col}">$${Math.round(row.v)}</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - b + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="10.5" font-weight="600" fill="var(--ink)">${row.d}</text>`;
    });
    svg += `<text x="${l}" y="${H - 8}" font-family="var(--font-ui)" font-size="10.5" fill="var(--ink-muted)">← Lowest Economic Resources / Highest Renters (A$97/res)</text>`;
    svg += `<text x="${W - r}" y="${H - 8}" text-anchor="end" font-family="var(--font-ui)" font-size="10.5" font-weight="600" fill="#96281B">Detached Homeowner Decile 10 (A$343/res · 3.53×) →</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Federal Home Battery Subsidy per Resident by ABS Economic Resources Decile (Jul 2025 – Oct 2026)</h3>
        <p class="figure-sub">Across 2,121 Australian postcodes, every step up the ABS IER homeownership &amp; resources ladder raises per-capita federal battery subsidies — climbing 3.53× from D1 (A$97) to D10 (A$343).</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Sources: CER Validated Battery STCs (Oct 2026, valued at A$38/STC) × ABS SEIFA 2021 IER</span><span><a href="/cost/#solar">Explore all postcodes &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'solar-battery-top-postcodes') {
    const rows = [
      { n: '2765 Riverstone / Marsden Park (NSW · IER D10)', m: 51.94, sub: '4,691 batts · A$1,139/res', col: '#96281B' },
      { n: '3029 Tarneit / Hoppers Crossing (VIC · IER D7)', m: 45.92, sub: '4,391 batts · A$354/res', col: '#1F6B4E' },
      { n: '2155 Kellyville / Rouse Hill (NSW · IER D10)', m: 44.95, sub: '3,996 batts · A$594/res', col: '#96281B' },
      { n: '3030 Werribee / Point Cook (VIC · IER D7)', m: 33.43, sub: '3,306 batts · A$280/res', col: '#1F6B4E' },
      { n: '2153 Baulkham Hills / Winston Hills (NSW · IER D10)', m: 27.96, sub: '2,544 batts · A$446/res', col: '#96281B' },
      { n: '3064 Craigieburn / Mickleham (VIC · IER D7)', m: 27.85, sub: '2,760 batts · A$243/res', col: '#1F6B4E' },
      { n: '3977 Cranbourne / Botanic Ridge (VIC · IER D8)', m: 23.67, sub: '2,546 batts · A$202/res', col: '#586B85' },
      { n: '2170 Liverpool / Prestons (NSW · IER D3)', m: 23.35, sub: '2,246 batts · A$204/res', col: '#586B85' },
    ];
    const W = 760, H = 315, l = 292, r = 158, t = 22, rh = 33;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top 8 Australian postcodes by estimated federal home battery subsidies">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.m / 55) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.4" font-weight="${i < 3 ? '700' : '500'}" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.9"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${row.col}">A$${row.m.toFixed(1)}M</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.6" fill="var(--ink-muted)">Crimson = IER Decile 10 detached suburbs · Green = outer-ring mortgage growth corridors · Slate = middle-ring</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Top 8 Australian Postcodes by Federal Cheaper Home Batteries Subsidy (Jul 2025 – Oct 2026)</h3>
        <p class="figure-sub">Single outer-Sydney and outer-Melbourne detached-house postcodes collected A$23M–A$52M each in validated battery STCs in 16 months.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Sources: CER Small-Scale Battery STCs (Oct 2026, A$38/STC) × ABS SEIFA 2021</span><span><a href="/cost/#solar">Search your postcode &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'pacific-carbon-vs-aid') {
    const bars = [
      { lbl: 'Australia Territorial CO₂ (26.5M ppl)', v: 371.37, txt: '371.4 Mt (14.0t/cap)', col: '#96281B' },
      { lbl: 'AGL Energy Alone (1 AU firm, A$0 tax)', v: 30.44, txt: '30.4 Mt (2.36× all Pacific!)', col: '#C85A32' },
      { lbl: 'All 13 Pacific Neighbours Combined (14.5M ppl)', v: 12.88, txt: '12.9 Mt (0.89t/cap)', col: '#1F6B4E' },
    ];
    const W = 760, H = 220, l = 290, r = 175, t = 28, rh = 52;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australia vs AGL Energy vs All 13 Pacific Neighbours CO2 emissions">`;
    bars.forEach((b, i) => {
      const y = t + i * rh;
      const w = Math.max(12, (b.v / 380) * pw);
      svg += `<text x="${l - 12}" y="${y + 18}" text-anchor="end" font-family="var(--font-ui)" font-size="11.2" font-weight="600" fill="var(--ink)">${b.lbl}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="24" fill="${b.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 19}" font-family="var(--font-meta)" font-size="10.8" font-weight="700" fill="${b.col}">${b.txt}</text>`;
    });
    svg += `<text x="12" y="${H - 12}" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">Australia emits 28.8× more CO₂ total (15.8× per person) than all 13 Pacific neighbours + Timor-Leste combined.</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">The Regional Carbon Asymmetry: Australia vs One Coal Utility vs 13 Pacific Nations</h3>
        <p class="figure-sub">Annual territorial CO₂ emissions (Mt) — before counting Australia’s exported coal and LNG.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Sources: Global Carbon Project (2025) · CER NGER 2024–25 (AGL Scope 1)</span><span><a href="/impact/#pacific">Open Australia × Pacific Explorer &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'pacific-cyclone-trigger-gap') {
    const models = [
      { name: 'Wind-Only Cat-in-a-Box (Legacy)', missed: 50.0, sub: '12/24 · Vaianu MISSED', col: '#96281B' },
      { name: 'Day-1 NASA IMERG + WorldPop 1km', missed: 37.5, sub: '9/24 · Vaianu PAID Day-1', col: '#1F6B4E' },
      { name: '5-Day ERA5 Gust + WorldPop 1km', missed: 33.3, sub: '8/24 · +US$20M to crises', col: '#132A4A' },
    ];
    const W = 760, H = 225, l = 242, r = 246, t = 28, rh = 54;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Missed Pacific cyclone disasters across parametric insurance trigger models">`;
    models.forEach((m, i) => {
      const y = t + i * rh;
      const w = (m.missed / 55) * pw;
      svg += `<text x="${l - 12}" y="${y + 18}" text-anchor="end" font-family="var(--font-ui)" font-size="10.8" font-weight="600" fill="var(--ink)">${m.name}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="24" fill="${m.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 19}" font-family="var(--font-meta)" font-size="10.0" font-weight="700" fill="${m.col}">${m.missed.toFixed(1)}% (${m.sub})</text>`;
    });
    svg += `<text x="12" y="${H - 10}" font-family="var(--font-meta)" font-size="9.4" fill="var(--ink-muted)">Matched US$135M payout budget (27 × US$5M) across 224 South Pacific storm passes (2015–2026) &amp; 24 IFRC disasters.</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">Share of Real South Pacific Cyclone Disasters Missed by Parametric Triggers (Lower Is Better)</h3>
        <p class="figure-sub">Replacing coarse wind-only boxes with 1 km WorldPop outer-island exposure + Day-1 satellite rainfall cuts missed disasters by a quarter to a third at zero added premium.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: Public Figures / impactverse Cyclone Trigger M4 (IBTrACS × IMERG × ERA5 × WorldPop 1km)</span><span><a href="/impact/#pacific">Inspect full Pacific table &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'super-return-vs-fee') {
    const pts = [
      { n: 'CFS FirstChoice (9.27%)', fee: 370, ret: 9.27, col: '#1F6B4E', dx: 8, dy: 4, anch: 'start' },
      { n: 'Team Super (9.27%)', fee: 340, ret: 9.27, col: '#1F6B4E', dx: -8, dy: -8, anch: 'end' },
      { n: 'ART Lifecycle (8.58%)', fee: 365, ret: 8.58, col: '#132A4A', dx: -8, dy: 4, anch: 'end' },
      { n: 'HOSTPLUS (8.70% · $655)', fee: 655, ret: 8.70, col: '#132A4A', dx: -8, dy: 4, anch: 'end' },
      { n: 'Mercer (8.55%)', fee: 415, ret: 8.55, col: '#586B85', dx: 8, dy: 4, anch: 'start' },
      { n: 'MLC ($500 · 7.29%)', fee: 500, ret: 7.29, col: '#C85A32', dx: -8, dy: -8, anch: 'end' },
      { n: 'First Super ($560 · 7.25%)', fee: 560, ret: 7.25, col: '#C85A32', dx: 0, dy: -11, anch: 'middle' },
      { n: 'Prime Super ($505 · 7.00%)', fee: 505, ret: 7.00, col: '#96281B', dx: -8, dy: 12, anch: 'end' },
      { n: 'Aus Ethical ($595 · 6.99%)', fee: 595, ret: 6.99, col: '#96281B', dx: 0, dy: 17, anch: 'middle' },
      { n: 'BUSSQ FAIL ($470 · 6.66%)', fee: 470, ret: 6.66, col: '#96281B', dx: 8, dy: 4, anch: 'start' },
      { n: 'REI Super ($480 · 6.45%)', fee: 480, ret: 6.45, col: '#96281B', dx: -8, dy: 4, anch: 'end' },
    ];
    const W = 760, H = 310, l = 66, r = 28, t = 28, b = 52;
    const pw = W - l - r, ph = H - t - b;
    const x = (f) => l + ((f - 280) / (680 - 280)) * pw;
    const y = (v) => t + ph - ((v - 6.2) / (9.6 - 6.2)) * ph;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="APRA MySuper 10-year net return vs annual fee on A$50,000">`;
    for (const rv of [6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.5]) {
      const yy = y(rv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">${rv.toFixed(1)}%</text>`;
    }
    for (const fv of [300, 400, 500, 600]) {
      const xx = x(fv);
      svg += `<line x1="${xx.toFixed(1)}" y1="${t}" x2="${xx.toFixed(1)}" y2="${H - b}" stroke="var(--rule)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${xx.toFixed(1)}" y="${H - b + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">A$${fv}</text>`;
    }
    svg += `<rect x="${x(460).toFixed(1)}" y="${y(7.4).toFixed(1)}" width="${(W - r - x(460)).toFixed(1)}" height="${(H - b - y(7.4)).toFixed(1)}" fill="#96281B" fill-opacity="0.06"/>`;
    svg += `<text x="${W - r - 6}" y="${(H - b - 6).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#96281B">HIGH-FEE / LOW-RETURN TRAP</text>`;
    pts.forEach((p) => {
      const cx = x(p.fee), cy = y(p.ret);
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="${p.col}" stroke="#FAF7F0" stroke-width="1.5"/>`;
      svg += `<text x="${(cx + p.dx).toFixed(1)}" y="${(cy + p.dy).toFixed(1)}" text-anchor="${p.anch}" font-family="var(--font-ui)" font-size="9.6" font-weight="600" fill="var(--ink)">${p.n}</text>`;
    });
    svg += `<text x="${l + pw / 2}" y="${H - 10}" text-anchor="middle" font-family="var(--font-meta)" font-size="10" fill="var(--ink-muted)">Annual Total Fee &amp; Investment Cost on a A$50,000 Balance (A$/yr) →</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">10-Year Net Return vs Annual Fee Across Major Public-Offer MySuper Funds (APRA Aug 2026)</h3>
        <p class="figure-sub">Top-left = low fees + high net returns. Bottom-right shaded zone = high fees paired with bottom-quartile net performance.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: APRA CPPP MySuper (as at 30 June 2026)</span><span><a href="/cost/#super">Compare all 50 MySuper funds &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'chart' && id === 'super-compounding-gap') {
    const rows = [
      { n: 'CFS FirstChoice / Team Super (9.27% · Lifecycle)', b: 2.15, col: '#1F6B4E' },
      { n: 'HOSTPLUS Balanced (8.70% · Single Strategy)', b: 1.90, col: '#132A4A' },
      { n: 'Australian Retirement Trust (8.58% · <50 Stage)', b: 1.85, col: '#132A4A' },
      { n: 'MySuper Asset-Weighted Average (8.09%)', b: 1.67, col: '#586B85' },
      { n: 'MLC Super / First Super (7.25–7.29%)', b: 1.40, col: '#C85A32' },
      { n: 'Australian Ethical / Prime Super (6.99–7.00%)', b: 1.32, col: '#C85A32' },
      { n: 'BUSSQ — APRA Statutory FAIL (6.66%)', b: 1.24, col: '#96281B' },
      { n: 'REI Super — Lowest Public-Offer 10y (6.45%)', b: 1.18, col: '#96281B' },
    ];
    const W = 760, H = 310, l = 296, r = 95, t = 22, rh = 33;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustrative 30-year superannuation balance across MySuper 10-year net returns">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.b / 2.3) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i === 0 || i >= 6 ? '700' : '500'}" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10.4" font-weight="700" fill="${row.col}">A$${row.b.toFixed(2)}M</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.4" fill="var(--ink-muted)">Illustrative 30-year balance: A$50k starting super + A$10k/yr employer SG compounded at APRA 10-yr net returns (gap: A$966k).</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure">
      <figcaption class="figure-head">
        <h3 class="figure-title">How a 2.8% Annual Return Gap Compounds Into A$966,000 Over 30 Years</h3>
        <p class="figure-sub">Starting at A$50,000 with A$10,000/yr employer contributions — showing why both fees and young-worker growth allocation matter enormously.</p>
      </figcaption>
      <div class="figure-svg-wrap">${svg}</div>
      <div class="figure-foot"><span>Source: APRA August 2026 CPPP 10-Year Net Returns ($50k representative member)</span><span><a href="/cost/#super">Check your super fund &rarr;</a></span></div>
    </figure>`;
  }

  if (kind === 'calc' && id === 'personal-impact') {
    return '<div data-personal-impact-calc></div>';
  }

  // --- Dispatches 29-34 Inline Editorial SVG Charts ---
  if (kind === 'chart' && id === 'heat-seifa-cities') {
    const rows = [
      { n: 'Greater Adelaide (100 SA2s · ρ=−0.67)', g: 3.96, c: '−65.1pp canopy', col: '#96281B' },
      { n: 'Greater Sydney (325 SA2s · ρ=−0.52)', g: 3.43, c: '−22.0pp canopy', col: '#96281B' },
      { n: 'Greater Melbourne (335 SA2s · ρ=−0.55)', g: 3.04, c: '−22.1pp canopy', col: '#C85A32' },
      { n: 'Greater Perth (147 SA2s · ρ=−0.32)', g: 1.33, c: '−5.9pp canopy', col: '#B88428' },
      { n: 'Greater Brisbane (221 SA2s · ρ=−0.03)', g: -0.22, c: '−1.1pp (CBD core hot)', col: '#586B85' },
    ];
    const W = 760, H = 250, l = 285, r = 135, t = 22, rh = 40;
    const pw = W - l - r;
    const x0 = l + (0.5 / 5.0) * pw;
    const x = (v) => x0 + (v / 4.5) * (pw - (x0 - l));
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="SEIFA Decile 1-2 vs Decile 9-10 summer surface heat gap across 5 Australian capitals">`;
    svg += `<line x1="${x0.toFixed(1)}" y1="${t - 4}" x2="${x0.toFixed(1)}" y2="${H - 34}" stroke="var(--ink)" stroke-width="1.2"/>`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const xv = x(row.g);
      const bx = Math.min(x0, xv), bw = Math.max(4, Math.abs(xv - x0));
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.4" font-weight="600" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${bx.toFixed(1)}" y="${y + 2}" width="${bw.toFixed(1)}" height="20" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(Math.max(x0, xv) + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${row.col}">${row.g >= 0 ? '+' : ''}${row.g.toFixed(2)}°C · ${row.c}</text>`;
    });
    svg += `<text x="12" y="${H - 10}" font-family="var(--font-meta)" font-size="9.4" fill="var(--ink-muted)">D1–2 (most disadvantaged) minus D9–10 summer LST (°C); coastal-distance-controlled Spearman ρ shown in brackets.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Summer Heat &amp; Shade Divide by Capital City (SEIFA D1–2 vs D9–10)</h3><p class="figure-sub">In 4 of 5 capitals, poorer suburbs stay +1.3°C to +4.0°C hotter even after controlling for distance from the coast.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: 50 NASA Landsat 8/9 30m scenes × ABS SEIFA 2021 (1,128 SA2s)</span><span><a href="/environment/#heat">Search all 1,128 suburbs &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'heat-double-jeopardy') {
    const rows = [
      { n: 'Adelaide (+15pp Canopy / Cool Roofs)', c: 2.36, r: 1.20 },
      { n: 'Melbourne (+15pp Canopy / Cool Roofs)', c: 1.89, r: 0.01 },
      { n: 'Perth (+15pp Canopy / Cool Roofs)', c: 1.53, r: 0.96 },
      { n: 'Sydney (+15pp Canopy / Cool Roofs)', c: 1.11, r: 0.77 },
      { n: 'Brisbane (+15pp Canopy / Cool Roofs)', c: 0.51, r: 0.55 },
    ];
    const W = 760, H = 245, l = 250, r = 95, t = 24, rh = 38;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="GPU ConvNet estimated summer cooling from +15pp tree canopy and cool roofs">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const wc = (row.c / 2.6) * pw, wr = (row.r / 2.6) * pw;
      svg += `<text x="${l - 10}" y="${y + 16}" text-anchor="end" font-family="var(--font-ui)" font-size="10.4" font-weight="600" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${Math.max(2, wc).toFixed(1)}" height="12" fill="#1F6B4E" opacity="0.92"/>`;
      svg += `<text x="${(l + wc + 6).toFixed(1)}" y="${y + 11}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1F6B4E">−${row.c.toFixed(2)}°C canopy</text>`;
      svg += `<rect x="${l}" y="${y + 16}" width="${Math.max(2, wr).toFixed(1)}" height="10" fill="#132A4A" opacity="0.85"/>`;
      svg += `<text x="${(l + wr + 6).toFixed(1)}" y="${y + 24}" font-family="var(--font-meta)" font-size="9.2" fill="#132A4A">−${row.r.toFixed(2)}°C cool roofs</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.4" fill="var(--ink-muted)">Spatial ConvNet (OOS R²=0.782) estimated cooling; combined interventions avert ~89 of 469 urban-heat deaths/yr.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Estimated Summer Cooling: +15pp Tree Canopy vs Cool Roofs (GPU Spatial ConvNet)</h3><p class="figure-sub">Tree canopy delivers the largest cooling across arid &amp; temperate capitals; cool roofs add extra relief in Adelaide, Perth &amp; Sydney.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Public Figures Urban Heat GPU Model (NVIDIA L4)</span><span><a href="/environment/#heat">Filter 134 Double-Jeopardy suburbs &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'bushfire-vs-industrial') {
    const yrs = [
      { y: 2015, d: 60 }, { y: 2016, d: 71 }, { y: 2017, d: 57 }, { y: 2018, d: 52 },
      { y: 2019, d: 283, bs: true }, { y: 2020, d: 134, bs: true }, { y: 2021, d: 40 },
      { y: 2022, d: 32 }, { y: 2023, d: 56 }, { y: 2024, d: 40 }, { y: 2025, d: 29 },
    ];
    const W = 760, H = 290, l = 58, r = 24, t = 34, b = 46;
    const pw = W - l - r, ph = H - t - b;
    const y = (v) => t + ph - (v / 1050) * ph;
    const bw = pw / yrs.length;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Annual bushfire smoke premature deaths 2015-2025 vs constant 920/yr industrial coal and smelter deaths">`;
    for (const tv of [0, 250, 500, 750, 1000]) {
      const yy = y(tv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${tv === 0 ? 'none' : '3,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.8" fill="var(--ink-muted)">${tv}</text>`;
    }
    const yNpi = y(920);
    svg += `<line x1="${l}" y1="${yNpi.toFixed(1)}" x2="${W - r}" y2="${yNpi.toFixed(1)}" stroke="#132A4A" stroke-width="2.4" stroke-dasharray="7,4"/>`;
    svg += `<text x="${l + 8}" y="${(yNpi - 7).toFixed(1)}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="#132A4A">CHRONIC INDUSTRIAL COAL/SMELTER PM2.5: 920 DEATHS EVERY SINGLE YEAR (11.8× 11-yr smoke avg)</text>`;
    yrs.forEach((row, i) => {
      const cx = l + i * bw + bw / 2;
      const barH = (row.d / 1050) * ph;
      const col = row.bs ? '#96281B' : '#C85A32';
      svg += `<rect x="${(cx - bw * 0.34).toFixed(1)}" y="${(y(row.d)).toFixed(1)}" width="${(bw * 0.68).toFixed(1)}" height="${barH.toFixed(1)}" fill="${col}" opacity="0.92"/>`;
      svg += `<text x="${cx.toFixed(1)}" y="${(y(row.d) - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${col}">${row.d}</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - b + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.8" fill="var(--ink-muted)">${row.y}</text>`;
    });
    svg += `<text x="${l}" y="${H - 8}" font-family="var(--font-meta)" font-size="9.3" fill="var(--ink-muted)">Red bars = 2019–20 Black Summer (417-death MJA 2020 anchor). Normal-year bushfire smoke average: 48.5 deaths/yr.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">11 Years of Bushfire Smoke Deaths vs Chronic Industrial Coal/Smelter PM2.5</h3><p class="figure-sub">Even Black Summer’s acute catastrophe (417 deaths across 2019–20) sits far below the 920 premature deaths caused silently every single year by industrial point sources.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: 1,216 NASA MODIS MCD64A1 scenes + DCCEEW NPI 2024/25</span><span><a href="/environment/#bushfire">Explore WUI insurance-cliff suburbs &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'bushfire-state-burden') {
    const rows = [
      { st: 'NSW', sm: 36.0, ind: 524.4 },
      { st: 'VIC', sm: 5.1, ind: 185.4 },
      { st: 'QLD', sm: 17.7, ind: 137.8 },
      { st: 'WA', sm: 12.7, ind: 50.4 },
      { st: 'SA', sm: 2.1, ind: 14.9 },
      { st: 'ACT', sm: 2.6, ind: 2.8 },
    ];
    const W = 760, H = 240, l = 66, r = 90, t = 22, rh = 33;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="State comparison of annual bushfire smoke vs industrial pollution premature deaths">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const wi = (row.ind / 560) * pw, ws = (row.sm / 560) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-meta)" font-size="11" font-weight="700" fill="var(--ink)">${row.st}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${Math.max(3, wi).toFixed(1)}" height="11" fill="#132A4A" opacity="0.92"/>`;
      svg += `<text x="${(l + wi + 6).toFixed(1)}" y="${y + 11}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#132A4A">${row.ind.toFixed(0)}/yr industrial</text>`;
      svg += `<rect x="${l}" y="${y + 15}" width="${Math.max(3, ws).toFixed(1)}" height="9" fill="#C85A32" opacity="0.92"/>`;
      svg += `<text x="${(l + ws + 6).toFixed(1)}" y="${y + 23}" font-family="var(--font-meta)" font-size="9.2" fill="#C85A32">${row.sm.toFixed(1)}/yr smoke</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">State-by-State Annual Mortality: Chronic Industrial PM2.5 vs 11-Year Bushfire Smoke</h3><p class="figure-sub">In NSW (524 vs 36), VIC (185 vs 5), and QLD (138 vs 18), year-round coal/smelter pollution dominates total air-quality deaths.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Public Figures MODIS Bushfire Plume Model × NPI Mortality Model</span><span><a href="/environment/#bushfire">Full state &amp; suburb tables &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'methane-top-au') {
    const rows = [
      { n: 'Appin / Illawarra Coal (NSW · 12 plumes)', kt: 978.7, col: '#96281B' },
      { n: 'Pilbara / Gorgon / Carnarvon LNG (WA · 6)', kt: 735.2, col: '#C85A32' },
      { n: 'Mandalong / Lake Macq Coal #1 (NSW · 5)', kt: 684.1, col: '#96281B' },
      { n: 'Mandalong / Lake Macq Coal #2 (NSW · 7)', kt: 594.3, col: '#96281B' },
      { n: 'Hunter Valley Coal (NSW · max 11.3 t/h)', kt: 543.5, col: '#96281B' },
      { n: 'Appin / Illawarra Coal #2 (NSW · 7)', kt: 530.4, col: '#96281B' },
      { n: 'Bowen Basin Central — Grasstree (QLD · 12)', kt: 447.6, col: '#96281B' },
      { n: 'Bowen Basin North — Moranbah (QLD · 30)', kt: 430.8, col: '#96281B' },
    ];
    const W = 760, H = 290, l = 292, r = 95, t = 18, rh = 32;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top 8 Australian satellite methane super-emitter clusters in kt CO2e per year">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.kt / 1050) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="600" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 7).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${row.col}">${row.kt.toFixed(0)} kt/yr</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.3" fill="var(--ink-muted)">GWP100 = 28× CO₂ (multiply by 2.89× for 20-year GWP20 warming impact). Crimson = coal mining; orange = LNG/oil &amp; gas.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Top 8 Australian Satellite-Confirmed Methane Super-Emitter Clusters (kt CO₂e/yr, GWP100)</h3><p class="figure-sub">75% of Australia’s satellite-tracked super-emitter methane comes from underground and open-cut coal mines in NSW &amp; QLD.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Carbon Mapper Open Data Portal (295 AU pure CH₄ plumes, 3.5 km GPU clustering)</span><span><a href="/environment/#methane">Explore all 58 AU &amp; Top 50 Global sites &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'methane-qlar-cea') {
    const rows = [
      { n: 'Malaria Nets (AMF — GiveWell)', q: 11.10, col: '#1F6B4E' },
      { n: 'Seasonal Malaria Chemoprevention (SMC)', q: 10.50, col: '#1F6B4E' },
      { n: 'GiveDirectly Cash Transfers', q: 3.10, col: '#C85A32' },
      { n: 'Oil & Gas Methane Leak Plugging ($4.5/t)', q: 1.17, col: '#132A4A' },
      { n: 'AU Coal Mine Methane Drainage ($11.5/t)', q: 0.46, col: '#132A4A' },
      { n: 'Landfill Methane Capture ($14/t)', q: 0.38, col: '#586B85' },
      { n: 'AU Coal Power Retirement ($25/t + PM2.5)', q: 0.35, col: '#96281B' },
      { n: 'AU Uncapped Home Battery Rebate ($135/t)', q: 0.04, col: '#96281B' },
    ];
    const W = 760, H = 290, l = 292, r = 90, t = 18, rh = 32;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="QLARs per US$1,000 comparing methane leak plugging, Australian climate policies, and GiveWell global health">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = Math.max(3, (row.q / 11.8) * pw);
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i === 3 || i === 4 || i === 7 ? '700' : '500'}" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 7).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${row.col}">${row.q.toFixed(2)} QLARs</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.3" fill="var(--ink-muted)">Estimated QLARs per US$1,000 (Bressler 2021 carbon mortality + UNEP ozone co-benefit vs GiveWell 2026 benchmarks).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Methane Leak-Plugging vs Home Batteries vs GiveWell (QLARs per US$1,000)</h3><p class="figure-sub">Plugging coal &amp; O&amp;G methane leaks beats uncapped home batteries by 11.5×–29×, while global health still leads philanthropic QLARs.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: IEA Global Methane Tracker 2024 × Public Figures QLAR Ledger</span><span><a href="/environment/#methane">Compare in Methane Explorer &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'ghost-housing-years') {
    const rows = [
      { yr: '2021 Approvals (154 sites · 12,486 dw)', built: 5.0, part: 13.9, ghost: 81.1 },
      { yr: '2022 Approvals (151 sites · 12,021 dw)', built: 20.8, part: 20.6, ghost: 58.6 },
      { yr: '2023 Approvals (22 sites · 1,394 dw)', built: 51.8, part: 10.3, ghost: 37.9 },
      { yr: 'All Audited 2021–23 (327 sites · 25,901 dw)', built: 14.9, part: 16.8, ghost: 68.3 },
    ];
    const W = 760, H = 194, l = 278, r = 24, t = 28, rh = 38;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Sentinel-2 DINOv2 construction status by NSW DA approval year">`;
    svg += `<text x="${l}" y="15" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1F6B4E">■ Confirmed Built/Active (&gt;P95)</text><text x="${l + 185}" y="15" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#C85A32">■ Partial (P80–P95)</text><text x="${l + 320}" y="15" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#586B85">■ No Macro-Change (≤P80)</text>`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const wb = (row.built / 100) * pw, wp = (row.part / 100) * pw, wg = (row.ghost / 100) * pw;
      svg += `<text x="${l - 10}" y="${y + 16}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i === 3 ? '700' : '500'}" fill="var(--ink)">${row.yr}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${wb.toFixed(1)}" height="20" fill="#1F6B4E"/>`;
      svg += `<rect x="${(l + wb).toFixed(1)}" y="${y + 3}" width="${wp.toFixed(1)}" height="20" fill="#C85A32"/>`;
      svg += `<rect x="${(l + wb + wp).toFixed(1)}" y="${y + 3}" width="${wg.toFixed(1)}" height="20" fill="#586B85" opacity="0.72"/>`;
      if (row.built >= 12) svg += `<text x="${(l + wb / 2).toFixed(1)}" y="${y + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#FAF7F0">${row.built.toFixed(1)}%</text>`;
      svg += `<text x="${(l + wb + wp + wg / 2).toFixed(1)}" y="${y + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#FAF7F0">${row.ghost.toFixed(1)}%</text>`;
    });
    svg += `</svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Satellite Construction Detection by Approval Year (25,901 Approved NSW Dwellings)</h3><p class="figure-sub">Calibrated against 137 unchanged control sites using matched April 2021 vs April 2026 10m Sentinel-2 imagery. Note: 2023 sites show higher 2026 change partly because active earthworks/cranes stand out more sharply at 10m than settled infill roofs.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: NSW OnlineDA × ESA Sentinel-2 L2A Siamese DINOv2-Base</span><span><a href="/housing/#ghost">Inspect all 327 sites &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'ghost-housing-councils') {
    const rows = [
      { n: 'Blacktown (46 sites · 5,762 dw)', b: 1506, g: 3842 },
      { n: 'City of Sydney (27 sites · 3,594 dw)', b: 202, g: 2855 },
      { n: 'Wollongong (17 sites · 1,334 dw)', b: 18, g: 1294 },
      { n: 'Canterbury-Bankstown (16 · 1,247 dw)', b: 141, g: 826 },
      { n: 'Cumberland (14 sites · 1,182 dw)', b: 210, g: 864 },
      { n: 'Parramatta (12 sites · 1,115 dw)', b: 175, g: 812 },
    ];
    const W = 760, H = 240, l = 250, r = 90, t = 22, rh = 34;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top NSW councils by audited approved dwellings in satellite ghost housing audit">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const wb = (row.b / 6000) * pw, wg = (row.g / 6000) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="600" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${Math.max(2, wb).toFixed(1)}" height="18" fill="#1F6B4E"/>`;
      svg += `<rect x="${(l + wb).toFixed(1)}" y="${y + 3}" width="${Math.max(2, wg).toFixed(1)}" height="18" fill="#586B85" opacity="0.78"/>`;
      svg += `<text x="${(l + wb + wg + 7).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.6" font-weight="700" fill="var(--ink)">${row.g.toLocaleString('en-AU')} ≤P80</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Top 6 NSW Councils by Audited Multi-Dwelling Approvals (Green = &gt;P95 Active · Slate = ≤P80)</h3><p class="figure-sub">Greenfield growth council Blacktown records the highest confirmed macro-construction share (26.1% of dwellings).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Public Figures Sentinel-2 Ghost Housing Audit</span><span><a href="/housing/#ghost">Open Council Table &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'hansard-qt-airtime') {
    const rows = [
      { n: 'Partisan Politics & Procedural', p: 33.1, col: '#132A4A' },
      { n: 'Tax, Superannuation & Budget', p: 28.9, col: '#586B85' },
      { n: 'Agriculture, Mining & Resources', p: 8.0, col: '#B88428' },
      { n: 'Housing & Construction', p: 5.4, col: '#586B85' },
      { n: 'Banking, Finance & Insurance', p: 4.3, col: '#586B85' },
      { n: 'Air Pollution, Bushfire & Environment', p: 3.2, col: '#C85A32' },
      { n: 'Hospitals, Medicare & Mental Health', p: 1.9, col: '#C85A32' },
      { n: 'Road Safety & Transport (1,306 deaths)', p: 0.9, col: '#96281B' },
      { n: 'Gambling & Pokies (A$31.5B/yr losses)', p: 0.6, col: '#96281B' },
      { n: 'Foreign Aid & Global Health', p: 0.4, col: '#96281B' },
    ];
    const W = 760, H = 330, l = 278, r = 72, t = 18, rh = 30;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="2026 Federal Question Time airtime share across 3,838 speeches">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = Math.max(3, (row.p / 36) * pw);
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i === 0 || i >= 7 ? '700' : '500'}" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${w.toFixed(1)}" height="17" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 7).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${row.col}">${row.p.toFixed(1)}%</text>`;
    });
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">What Federal Parliament Spends Question Time Talking About (3,838 Speeches, 2026)</h3><p class="figure-sub">Crimson bars highlight high-QLAR preventable harms &amp; foreign aid receiving under 1% of Question Time each.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: OpenAustralia Federal Hansard XML (Jun–Nov 2026) × GPU bge-small embeddings</span><span><a href="/spend/#hansard">Explore Hansard table &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'hansard-donor-stance') {
    const rows = [
      { n: 'Fossil Fuels & Mining (A$12.0M*)', ind: 26.7, ref: 66.7 },
      { n: 'Banking, Finance & Insur. (A$27.4M)', ind: 10.0, ref: 76.7 },
      { n: 'Big-4 Consulting & Lobbying (A$4.0M)', ind: 6.7, ref: 90.0 },
      { n: 'Supermarkets & Retail (A$1.3M)', ind: 6.7, ref: 90.0 },
      { n: 'Property & Developers (A$6.0M*)', ind: 3.3, ref: 70.0 },
      { n: 'Gambling, Pokies & Alcohol (A$1.4M)', ind: 0.0, ref: 86.7 },
    ];
    const W = 760, H = 255, l = 268, r = 75, t = 28, rh = 34;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Local LLM Parliamentary stance by AEC donor sector">`;
    svg += `<text x="${l}" y="15" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#96281B">■ Pro-Industry / Deregulation %</text><text x="${l + 215}" y="15" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#1F6B4E">■ Pro-Reform / Regulation %</text>`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const wi = (row.ind / 100) * pw, wr = (row.ref / 100) * pw;
      svg += `<text x="${l - 10}" y="${y + 16}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="600" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${Math.max(2, wi).toFixed(1)}" height="11" fill="#96281B"/>`;
      svg += `<text x="${(l + wi + 6).toFixed(1)}" y="${y + 11}" font-family="var(--font-meta)" font-size="9.3" font-weight="700" fill="#96281B">${row.ind.toFixed(1)}%</text>`;
      svg += `<rect x="${l}" y="${y + 15}" width="${Math.max(2, wr).toFixed(1)}" height="9" fill="#1F6B4E" opacity="0.88"/>`;
      svg += `<text x="${(l + wr + 6).toFixed(1)}" y="${y + 23}" font-family="var(--font-meta)" font-size="9.1" fill="#1F6B4E">${row.ref.toFixed(1)}%</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">*Sector AEC receipts include industry unions (Mining &amp; Energy Union A$4.0M; CFMEU A$2.3M) alongside corporate donors.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Local LLM Parliamentary Stance Audit Across 6 AEC Donor Sectors (180 Speeches)</h3><p class="figure-sub">Fossil fuels get openly Pro-Industry floor advocacy (26.7%), whereas gambling gets 0% floor praise yet almost zero Question Time (0.6%).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Local Qwen2.5-7B-Instruct ($0 API cost) × AEC Transparency Register</span><span><a href="/spend/#hansard">Inspect audited speeches &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'anao-verdicts-failures') {
    const rows = [
      { n: 'Partly Effective (32 / 50 audits)', v: 64, col: '#C85A32' },
      { n: 'Largely Effective (17 / 50 audits)', v: 34, col: '#132A4A' },
      { n: 'Ineffective — Home Affairs SETS (1 / 50)', v: 2, col: '#96281B' },
      { n: 'Clean Unqualified "Effective" (0 / 50)', v: 0, col: '#1F6B4E' },
    ];
    const W = 760, H = 200, l = 282, r = 80, t = 22, rh = 38;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ANAO performance audit verdicts across 50 consecutive federal audits 2025-2026">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = Math.max(row.v > 0 ? 6 : 2, (row.v / 70) * pw);
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.4" font-weight="600" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="20" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 16}" font-family="var(--font-meta)" font-size="10.4" font-weight="700" fill="${row.col}">${row.v}%</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.3" fill="var(--ink-muted)">Top failure mode: Governance &amp; Oversight (27/50 = 54%), Procurement (7), Service Delivery &amp; Delays (5). 151 total recs.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">50 Consecutive Federal ANAO Performance Audit Verdicts (Jun 2025 – Dec 2026)</h3><p class="figure-sub">Zero unqualified clean passes across 50 high-risk federal audits — with Governance &amp; Oversight driving 54% of failures.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Live anao.gov.au audit conclusions parsed by Qwen2.5-14B-Instruct ($0 API cost)</span><span><a href="/spend/#anao-foi">Search all 50 ANAO audits &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'givewell-risks-evidence') {
    const rows = [
      { n: 'Weak Evidence / Uncertain Effect Size (133)', v: 57.8, col: '#96281B' },
      { n: 'Implementation / Govt Capacity (39)', v: 17.0, col: '#C85A32' },
      { n: 'Counterfactual / Fungibility (21)', v: 9.1, col: '#B88428' },
      { n: 'Other / Context Risks (29)', v: 12.6, col: '#586B85' },
      { n: 'Low Uptake / Demand (8)', v: 3.5, col: '#132A4A' },
    ];
    const W = 760, H = 225, l = 292, r = 80, t = 20, rh = 36;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Primary risks cited across 230 GiveWell grant pages totalling US$1.66B">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.v / 65) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i === 0 ? '700' : '500'}" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="19" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${row.col}">${row.v.toFixed(1)}%</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.3" fill="var(--ink-muted)">Evidence tier mix across 230 grants (US$1.66B): 17.4% High (RCT), 47.4% Medium (Quasi-exp), 32.2% Low/Exploratory.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Primary Risk Flagged Across 230 GiveWell Grants (US$1.66B · Qwen2.5-14B Audit)</h3><p class="figure-sub">Unlike Commonwealth programs audited by ANAO, GiveWell explicitly documents its #1 uncertainty upfront on every grant.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: 230 GiveWell grant pages parsed at 100% valid JSON ($0 API cost)</span><span><a href="/spend/#anao-foi">Inspect GiveWell breakdown &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'flood-seifa-bimodal') {
    const decs = [
      { d: 1, fl: 7.5, cb: 31.7 }, { d: 2, fl: 7.7, cb: 19.7 }, { d: 3, fl: 9.4, cb: 23.6 },
      { d: 4, fl: 7.9, cb: 19.4 }, { d: 5, fl: 9.8, cb: 24.0 }, { d: 6, fl: 8.6, cb: 21.0 },
      { d: 7, fl: 9.3, cb: 23.9 }, { d: 8, fl: 9.6, cb: 22.0 }, { d: 9, fl: 10.7, cb: 21.6 },
      { d: 10, fl: 10.5, cb: 22.0 },
    ];
    const W = 760, H = 270, l = 58, r = 24, t = 34, b = 46;
    const pw = W - l - r, ph = H - t - b;
    const y = (v) => t + ph - (v / 36) * ph;
    const bw = pw / decs.length;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Flood hazard vs combined Flood+Fire+Heat climate uninsurability score across SEIFA deciles 1 to 10">`;
    svg += `<text x="${l}" y="16" font-family="var(--font-meta)" font-size="9.6" font-weight="700" fill="#96281B">■ Combined Climate Cliff (Flood + Fire + Heat)</text><text x="${l + 305}" y="16" font-family="var(--font-meta)" font-size="9.6" font-weight="700" fill="#132A4A">■ Satellite Flood Hazard Alone (Bimodal, ρ=+0.099)</text>`;
    for (const tv of [0, 10, 20, 30]) {
      const yy = y(tv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${tv === 0 ? 'none' : '3,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.6" fill="var(--ink-muted)">${tv}</text>`;
    }
    decs.forEach((row, i) => {
      const cx = l + i * bw + bw / 2;
      const hCb = (row.cb / 36) * ph, hFl = (row.fl / 36) * ph;
      svg += `<rect x="${(cx - bw * 0.36).toFixed(1)}" y="${y(row.cb).toFixed(1)}" width="${(bw * 0.34).toFixed(1)}" height="${hCb.toFixed(1)}" fill="${row.d === 1 ? '#96281B' : '#C85A32'}" opacity="0.92"/>`;
      svg += `<rect x="${(cx + bw * 0.02).toFixed(1)}" y="${y(row.fl).toFixed(1)}" width="${(bw * 0.34).toFixed(1)}" height="${hFl.toFixed(1)}" fill="#132A4A" opacity="0.9"/>`;
      if (row.d === 1 || row.d === 9 || row.d === 10) {
        svg += `<text x="${(cx - bw * 0.19).toFixed(1)}" y="${(y(row.cb) - 4).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="#96281B">${row.cb.toFixed(1)}</text>`;
        svg += `<text x="${(cx + bw * 0.19).toFixed(1)}" y="${(y(row.fl) - 4).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="#132A4A">${row.fl.toFixed(1)}</text>`;
      }
      svg += `<text x="${cx.toFixed(1)}" y="${H - b + 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.8" fill="var(--ink-muted)">D${row.d}</text>`;
    });
    svg += `<text x="${l}" y="${H - 8}" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">ABS SEIFA IRSD Decile (D1 = Most Disadvantaged → D10 = Most Advantaged). Pop-weighted across 2,349 SA2s.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Flood Alone Skews Coastal (D8–10), But Combined Flood + Fire + Heat Hits Decile 1 Hardest</h3><p class="figure-sub">SEIFA Decile 1 averages 31.7 on the combined climate uninsurability index (+44% above Decile 10 at 22.0).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: 25 JRC Surface Water tiles × MODIS Bushfire × Landsat Urban Heat</span><span><a href="/environment/#flood">Inspect SEIFA decile table &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'flood-combined-cliff') {
    const rows = [
      { n: 'Port Macquarie – South (NSW · D6 · 17k)', s: 58.8, col: '#132A4A' },
      { n: 'Rockhampton City (QLD · D1 · 3k)', s: 58.3, col: '#96281B' },
      { n: 'Townsville – South (QLD · D7 · 6k)', s: 57.2, col: '#132A4A' },
      { n: 'Yarrabah (QLD · D1 · 3k)', s: 52.8, col: '#96281B' },
      { n: 'Mermaid Beach – Broadbeach (QLD · D7 · 16k)', s: 50.2, col: '#132A4A' },
      { n: 'St Kilda – West (VIC · D8 · 16k)', s: 49.6, col: '#132A4A' },
      { n: 'Brighton (VIC · D10 · 24k)', s: 49.4, col: '#132A4A' },
      { n: 'Port Macquarie – West (NSW · D3 · 23k)', s: 49.3, col: '#96281B' },
    ];
    const W = 760, H = 285, l = 296, r = 75, t = 18, rh = 31;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Top 8 Australian suburbs by 37-year JRC satellite floodplain hazard score">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.s / 66) * pw;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="600" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 7).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${row.col}">${row.s.toFixed(1)} / 100</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">Crimson = SEIFA D1–3 working-class river/coastal towns; Navy = wealthier coastal/tidal suburbs.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Top 8 Populated Suburbs on Australia’s 37-Year JRC Satellite Floodplain Index</h3><p class="figure-sub">Highlighting the stark bimodal split between affluent beachfront suburbs and disadvantaged regional river towns.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: JRC Global Surface Water (1984–2020) × ABS SEIFA 2021</span><span><a href="/environment/#flood">Search all Top 60 Flood &amp; Combined suburbs &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'nsw-panels-refusal-spread') {
    const rows = [
      { n: 'Hunter & Central Coast Regional (234)', p: 18.38, col: '#96281B' },
      { n: 'Sydney South Planning Panel (131)', p: 18.32, col: '#96281B' },
      { n: 'Sydney Central City Panel (457)', p: 15.32, col: '#C85A32' },
      { n: 'Sydney North Planning Panel (332)', p: 14.16, col: '#C85A32' },
      { n: 'Northern Regional Panel (220)', p: 11.82, col: '#586B85' },
      { n: 'Southern Regional Panel (242)', p: 10.33, col: '#586B85' },
      { n: 'Sydney Western City Panel (355)', p: 8.45, col: '#132A4A' },
      { n: 'Sydney Eastern City Panel (241)', p: 5.39, col: '#1F6B4E' },
      { n: 'Western Regional Panel (203)', p: 3.45, col: '#1F6B4E' },
    ];
    const W = 760, H = 310, l = 284, r = 74, t = 20, rh = 30;
    const pw = W - l - r;
    const avgX = l + (11.8 / 21) * pw;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Refusal rate spread across all 9 NSW Regional and Sydney Planning Panels 2019-2026">`;
    svg += `<line x1="${avgX.toFixed(1)}" y1="14" x2="${avgX.toFixed(1)}" y2="${H - 24}" stroke="var(--ink-muted)" stroke-dasharray="4,3"/>`;
    svg += `<text x="${(avgX + 4).toFixed(1)}" y="14" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="var(--ink-muted)">NSW Avg 11.8%</text>`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.p / 21) * pw;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i < 2 || i >= 7 ? '700' : '500'}" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 7).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="${row.col}">${row.p.toFixed(1)}%</text>`;
    });
    svg += `<text x="12" y="${H - 7}" font-family="var(--font-meta)" font-size="9.2" fill="var(--ink-muted)">2,415 binary determinations (2019–2026). Hunter/CC (18.4%) refuses at 5.3× the rate of Western Regional (3.5%).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Refusal Rates Across NSW’s Nine Statutory Planning Panels (2019–2026)</h3><p class="figure-sub">A 5.3× regional divergence across 2,415 binary determinations (parentheses show determined matter counts).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: NSW Planning Portal Regional &amp; Sydney Planning Panels</span><span><a href="/housing/#panels">Inspect 44 live pending projects &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'nsw-panels-auc-lec') {
    const models = [
      { n: 'M0: Tabular Portal Metadata Only', a: 0.6257, col: '#586B85' },
      { n: 'M1: Metadata + NSW Open GIS Layers', a: 0.6189, col: '#586B85' },
      { n: 'M2: 6-Rubric Pre-Vote PDFs (Decision-2)', a: 0.7511, col: '#B88428' },
      { n: 'M3: 18-Rubric Pre-Vote PDFs (77.3% Top-Q)', a: 0.8107, col: '#1F6B4E' },
      { n: 'M5: Calibrated Ensemble v2 (CV 0.840)', a: 0.8168, col: '#132A4A' },
    ];
    const W = 760, H = 225, l = 294, r = 82, t = 22, rh = 35;
    const pw = W - l - r;
    const xOf = (v) => l + ((v - 0.5) / 0.4) * pw;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Out-of-sample 2025-2026 ROC-AUC progression from tabular metadata to 18-rubric pre-vote PDF scoring">`;
    for (const tv of [0.5, 0.6, 0.7, 0.8, 0.9]) {
      const xx = xOf(tv);
      svg += `<line x1="${xx.toFixed(1)}" y1="16" x2="${xx.toFixed(1)}" y2="${H - 28}" stroke="var(--rule)" stroke-dasharray="${tv === 0.5 ? 'none' : '3,3'}"/>`;
      svg += `<text x="${xx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.4" fill="var(--ink-muted)">${tv.toFixed(1)}</text>`;
    }
    models.forEach((m, i) => {
      const y = t + i * rh;
      const w = Math.max(4, xOf(m.a) - l);
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i >= 3 ? '700' : '500'}" fill="var(--ink)">${m.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="19" fill="${m.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 7).toFixed(1)}" y="${y + 16}" font-family="var(--font-meta)" font-size="10.1" font-weight="700" fill="${m.col}">${m.a.toFixed(3)}</text>`;
    });
    svg += `<text x="12" y="${H - 2}" font-family="var(--font-meta)" font-size="9.1" fill="var(--ink-muted)">Chronological 2025–2026 out-of-sample ROC-AUC (strictly pre-vote PDFs, zero leakage; 544 PDFs scored for US$0.366 total).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Predicting Planning Panel Refusals Pre-Vote: Metadata vs Raw Council PDFs (OOS AUC)</h3><p class="figure-sub">Tabular portal fields barely beat chance (0.626); reading raw assessment PDFs lifts OOS AUC by +0.191 points to 0.817.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Public Figures / aushousing v2 Benchmark · Gemini Decision-2</span><span><a href="/housing/#panels">View 44 Live Risk Scores &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'animal-ledger-headcount') {
    const rows = [
      { n: 'Wild + Farmed Prawns (ABARES MC*)', v: 1450.1, txt: '~1,450M (uncounted in headcount!)', col: '#96281B' },
      { n: 'Meat Chickens / Broilers (ABS exact)', v: 785.7, txt: '785.7M (94.6% of all land animals)', col: '#C85A32' },
      { n: 'Wild + Farmed Finfish (ABARES MC*)', v: 292.5, txt: '~292.5M (incl. 19.0M Tas salmon)', col: '#B88428' },
      { n: 'Lambs & Sheep (ABS exact)', v: 29.2, txt: '29.2M (21.8M lambs · 7.4M sheep)', col: '#586B85' },
      { n: 'Cattle & Calves (ABS exact)', v: 10.0, txt: '10.0M (9.6M cattle · 0.4M calves)', col: '#586B85' },
      { n: 'Pigs (ABS exact)', v: 5.8, txt: '5.8M', col: '#586B85' },
    ];
    const W = 760, H = 252, l = 252, r = 216, t = 18, rh = 34;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Australia annual farmed and harvested animal headcount comparing ABS land slaughter with ABARES tonnage-converted prawns and finfish">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = Math.max(4, (row.v / 1500) * pw);
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i < 3 ? '700' : '500'}" fill="var(--ink)">${row.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="19" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 16}" font-family="var(--font-meta)" font-size="9.6" font-weight="700" fill="${row.col}">${row.txt}</text>`;
    });
    svg += `<text x="12" y="${H - 8}" font-family="var(--font-meta)" font-size="9.1" fill="var(--ink-muted)">*ABARES reports seafood only in tonnes; P10–P90 Monte Carlo bands: Prawns 1,190M–1,771M · Finfish 184M–472M.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Australia’s 2.57 Billion Annual Animal Ledger (ABS Land Census vs Tonnage-Hidden Seafood)</h3><p class="figure-sub">Prawns and finfish outnumber all Australian land animals combined by more than 2-to-1, yet disappear behind tonnage reporting.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: ABS Livestock Products (2025-Q4 to 2026-Q3) · ABARES Fisheries Monte Carlo</span><span><a href="/impact/#moral-weights">Open Moral-Weight Simulator &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'animal-breakeven-frontier') {
    const bars = [
      { n: 'Cage-Free Hens (at RP chicken med 0.332)', q: 64.8, col: '#1F6B4E', lbl: '64.8 QLARs/$1k (98.4% beats AMF · w*=0.057)' },
      { n: 'GiveWell AMF Malaria Nets (10× Bar)', q: 11.12, col: '#132A4A', lbl: '11.1 QLARs/$1k (US$89.9/QLAR human benchmark)' },
      { n: 'Shrimp Stunning SWP (at RP med 0.031)', q: 4.2, col: '#96281B', lbl: '4.2 QLARs/$1k (31.9% beats AMF · w*=0.082)' },
      { n: 'GiveDirectly Direct Cash (1× Bar)', q: 1.11, col: '#586B85', lbl: '1.1 QLARs/$1k (baseline cash transfer)' },
    ];
    const W = 760, H = 205, l = 272, r = 248, t = 22, rh = 39;
    const pw = W - l - r;
    const xAmf = l + (11.12 / 70) * pw;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="QLARs per US$1,000 comparison between lapse-adjusted cage-free hens, shrimp stunning, and GiveWell AMF at Rethink Priorities median moral weights">`;
    svg += `<line x1="${xAmf.toFixed(1)}" y1="14" x2="${xAmf.toFixed(1)}" y2="${H - 24}" stroke="#132A4A" stroke-dasharray="4,3" stroke-width="1.3"/>`;
    bars.forEach((b, i) => {
      const y = t + i * rh;
      const w = Math.max(4, (b.q / 70) * pw);
      svg += `<text x="${l - 10}" y="${y + 16}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i < 2 ? '700' : '500'}" fill="var(--ink)">${b.n}</text>`;
      svg += `<rect x="${l}" y="${y + 4}" width="${w.toFixed(1)}" height="19" fill="${b.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 17}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${b.col}">${b.lbl}</text>`;
    });
    svg += `<text x="12" y="${H - 7}" font-family="var(--font-meta)" font-size="9.1" fill="var(--ink-muted)">50,000 Monte Carlo draws (impactverse Wave 10); Cage-Free includes 0.55–0.85 empirical AU/NZ &amp; APAC pledge-lapse haircut.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Animal Welfare vs GiveWell AMF at Rethink Priorities Median Weights (QLARs / US$1,000)</h3><p class="figure-sub">Lapse-adjusted cage-free hens clear AMF above w*=0.057; shrimp stunning sits below AMF at RP's 0.031 median and needs w*=0.082.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: Rethink Priorities (2022) · GiveWell Oct 2026 · 22-Firm Pledge Audit</span><span><a href="/impact/#moral-weights">Drag the interactive sliders &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'phi-exclusion-creep') {
    const pts = [
      { yr: '2007', ex: 36.4, fu: 63.6 }, { yr: '2010', ex: 46.0, fu: 54.0 },
      { yr: '2013', ex: 52.8, fu: 47.2 }, { yr: '2016', ex: 57.9, fu: 42.1 },
      { yr: '2019', ex: 64.0, fu: 36.0 }, { yr: '2022', ex: 69.2, fu: 30.8 },
      { yr: '2026', ex: 72.8, fu: 27.2 },
    ];
    const W = 760, H = 245, l = 52, r = 92, t = 28, b = 42;
    const pw = W - l - r, ph = H - t - b;
    const x = (i) => l + (i / (pts.length - 1)) * pw;
    const y = (v) => t + ph - (v / 100) * ph;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="19-year shift in Australian private hospital policies from full cover to restricted or excluded cover 2007 to 2026">`;
    for (const tv of [0, 25, 50, 75, 100]) {
      const yy = y(tv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${tv === 0 ? 'none' : '3,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${tv}%</text>`;
    }
    const pEx = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.ex).toFixed(1)}`).join(' ');
    const pFu = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.fu).toFixed(1)}`).join(' ');
    svg += `<polyline fill="none" stroke="#96281B" stroke-width="2.8" points="${pEx}"/>`;
    svg += `<polyline fill="none" stroke="#1F6B4E" stroke-width="2.4" stroke-dasharray="5,3" points="${pFu}"/>`;
    pts.forEach((p, i) => {
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.ex).toFixed(1)}" r="4" fill="#96281B"/>`;
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.fu).toFixed(1)}" r="3.5" fill="#1F6B4E"/>`;
      svg += `<text x="${x(i).toFixed(1)}" y="${H - 14}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.6" fill="var(--ink-muted)">${p.yr}</text>`;
    });
    svg += `<text x="${(x(pts.length - 1) + 8).toFixed(1)}" y="${(y(72.8) + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#96281B">72.8% Excl.</text>`;
    svg += `<text x="${(x(pts.length - 1) + 8).toFixed(1)}" y="${(y(27.2) + 4).toFixed(1)}" font-family="var(--font-meta)" font-size="10" font-weight="700" fill="#1F6B4E">27.2% Full</text>`;
    svg += '</svg>';
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The 19-Year Policy Downgrade: Full Cover Collapsed From 63.6% to 27.2% (2007–2026)</h3><p class="figure-sub">Across 6.30 million active private hospital policies in September 2026, nearly three-quarters carry reduced cover or lifetime exclusions.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: APRA Quarterly PHI Membership &amp; Benefits (Sep 2026)</span><span><a href="/health/#phi">Inspect full annual trend &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'phi-state-gap-vs-wait') {
    const rows = [
      { s: 'ACT (54.8% cov · 223d pub wait)', p: 38.7, txt: '38.7% · A$109/serv', col: '#96281B' },
      { s: 'NT (39.0% cov · 250d pub wait)', p: 26.5, txt: '26.5% · A$76/serv', col: '#C85A32' },
      { s: 'NSW (47.5% cov · 282d pub wait)', p: 22.4, txt: '22.4% · A$625M OOP', col: '#C85A32' },
      { s: 'QLD (42.2% cov · 232d pub wait)', p: 21.7, txt: '21.7% · A$395M OOP', col: '#B88428' },
      { s: 'VIC (43.6% cov · 100d pub wait)', p: 17.5, txt: '17.5% · A$384M OOP', col: '#586B85' },
      { s: 'WA (55.5% cov · 134d pub wait)', p: 17.1, txt: '17.1% · A$156M OOP', col: '#586B85' },
      { s: 'SA (46.2% cov · 119d pub wait)', p: 15.0, txt: '15.0% · A$30/serv', col: '#1F6B4E' },
      { s: 'TAS (42.9% cov · 213d pub wait)', p: 15.0, txt: '15.0% · A$37/serv', col: '#1F6B4E' },
    ];
    const W = 760, H = 285, l = 248, r = 135, t = 18, rh = 31;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="State out-of-pocket medical gap share of billed in-hospital specialist charges YE Sep 2026">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.p / 42) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.2" font-weight="${i === 0 || i === 2 ? '700' : '500'}" fill="var(--ink)">${row.s}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.6" font-weight="700" fill="${row.col}">${row.txt}</text>`;
    });
    svg += `<text x="12" y="${H - 7}" font-family="var(--font-meta)" font-size="9.1" fill="var(--ink-muted)">Patient out-of-pocket medical gap as % of billed in-hospital charges (YE Sep 2026) paired with AIHW median public elective wait.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The 2.6× State Specialist Gap Divide Alongside AIHW Public Elective Waits</h3><p class="figure-sub">ACT has Australia’s #2 highest private hospital cover (54.8%) yet suffers 38.7% medical gaps alongside a 223-day public elective wait.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: APRA Medical Gap (Sep 2026) × AIHW MyHospitals</span><span><a href="/health/#phi">Compare all 8 states &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'sa-congestion-rebound') {
    const pts = [
      { q: 'Q3 23-24', c: 3.823, col: '#96281B' },
      { q: 'Q4 23-24', c: 2.319, col: '#C85A32' },
      { q: 'Q1 24-25', c: 0.803, col: '#586B85' },
      { q: 'Q2 24-25', c: 0.234, col: '#1F6B4E' },
      { q: 'Q3 24-25', c: 0.466, col: '#586B85' },
      { q: 'Q4 24-25', c: 0.458, col: '#586B85' },
      { q: 'Q1 25-26', c: 0.544, col: '#586B85' },
      { q: 'Q2 25-26', c: 0.295, col: '#1F6B4E' },
      { q: 'Q3 25-26', c: 0.647, col: '#B88428' },
      { q: 'Q4 25-26', c: 1.006, col: '#C85A32' },
      { q: 'Q1 26-27', c: 1.330, col: '#96281B' },
    ];
    const W = 760, H = 250, l = 56, r = 24, t = 28, b = 46;
    const pw = W - l - r, ph = H - t - b;
    const bw = pw / pts.length;
    const y = (v) => t + ph - (v / 4.2) * ph;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Services Australia quarterly robot-blocked congestion calls from Q3 2023-24 to Q1 2026-27">`;
    for (const tv of [0, 1, 2, 3, 4]) {
      const yy = y(tv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${tv === 0 ? 'none' : '3,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${tv}M</text>`;
    }
    pts.forEach((p, i) => {
      const bx = l + i * bw + 7;
      const w = bw - 14;
      const yy = y(p.c);
      const bh = y(0) - yy;
      svg += `<rect x="${bx.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}" fill="${p.col}" opacity="0.92"/>`;
      svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${(yy - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="${p.col}">${p.c >= 1 ? p.c.toFixed(2) + 'M' : Math.round(p.c * 1000) + 'k'}</text>`;
      svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${H - 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.4" fill="var(--ink-muted)">${p.q}</text>`;
    });
    svg += `<text x="12" y="${H - 3}" font-family="var(--font-meta)" font-size="8.9" fill="var(--ink-muted)">Robot-blocked congestion messages per quarter (Q3 23–24 to Q1 26–27). Up 4.51× in 9 months from 295k (Q2 25–26) to 1.33M (Q1 26–27).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The 4.5× Congestion Rebound: Blocked Centrelink Calls Across 11 Quarters (2024–2026)</h3><p class="figure-sub">Emergency hiring cut blocked calls from 3.82M (Q3 23–24) to 234k–295k — before a 9-month rebound to 1.33M in Q1 2026–27.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Services Australia Quarterly Operational Data (8 Dec 2026)</span><span><a href="/spend/#services-australia">Inspect all 11 quarters &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'sa-wait-divide') {
    const rows = [
      { s: 'Older Australians (Age Pension)', m: 38.9, txt: '38m 56s · 32.0% failed', col: '#96281B' },
      { s: 'Disability and Carers', m: 37.3, txt: '37m 19s · 38.2% failed', col: '#96281B' },
      { s: 'Youth and Students', m: 35.7, txt: '35m 43s · 33.5% failed', col: '#C85A32' },
      { s: 'Families and Parenting', m: 33.6, txt: '33m 35s · 54.4% failed (554k blocked)', col: '#96281B' },
      { s: 'Employment Services (JobSeeker)', m: 30.7, txt: '30m 42s · 42.8% failed (454k blocked)', col: '#C85A32' },
      { s: 'Child Support (Mainstream)', m: 20.4, txt: '20m 25s · 12.0% failed', col: '#B88428' },
      { s: 'Medicare Customer', m: 13.5, txt: '13m 28s · 0 blocked', col: '#586B85' },
      { s: 'Health Provider (Doctors/Clinics)', m: 5.6, txt: '5m 35s · 0 blocked', col: '#2D6A4F' },
      { s: 'Health PBS (Pharmacists)', m: 1.05, txt: '1m 03s · 0 blocked (37× faster)', col: '#1F6B4E' },
    ];
    const W = 760, H = 310, l = 232, r = 195, t = 18, rh = 30;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Services Australia Q1 2026-27 average speed of answer by phone queue">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = Math.max(4, (row.m / 42) * pw);
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.1" font-weight="${i <= 4 || i === 8 ? '700' : '500'}" fill="var(--ink)">${row.s}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="${row.col}">${row.txt}</text>`;
    });
    svg += `<text x="12" y="${H - 7}" font-family="var(--font-meta)" font-size="9.0" fill="var(--ink-muted)">Average Speed of Answer (ASA) &amp; combined failure rate (robot-blocked + customer hang-ups) in Q1 2026–27 (Jul–Sep 2026).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The 37× Phone Wait Divide: Age Pensioners &amp; Families vs Providers (Q1 2026–27)</h3><p class="figure-sub">More than half of Families &amp; Parenting calls failed (54.4%) while Older Australians waited 38m 56s — vs 1m 03s on Health PBS.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Services Australia Q1 2026–27 Telephony Register</span><span><a href="/spend/#services-australia">Search all 26 queues &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'nsw-diary-sectors') {
    const rows = [
      { s: 'Charities, Social & Community', m: 1372, dp: 4.6, col: '#586B85' },
      { s: 'Finance, Super & Consulting', m: 1051, dp: 18.0, col: '#132A4A' },
      { s: 'Local Councils & Gov Bodies', m: 985, dp: 8.8, col: '#586B85' },
      { s: 'Unions & Labour (A$22.7M AEC)', m: 843, dp: 32.9, col: '#96281B' },
      { s: 'Transport & Infrastructure', m: 819, dp: 22.1, col: '#C85A32' },
      { s: 'Mining, Fossil Fuels & Energy', m: 700, dp: 23.6, col: '#C85A32' },
      { s: 'Property & Development', m: 692, dp: 16.3, col: '#B88428' },
      { s: 'Tech, Data Centres & Media', m: 152, dp: 40.8, col: '#96281B' },
    ];
    const W = 760, H = 290, l = 232, r = 165, t = 18, rh = 31;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="NSW Cabinet Ministerial Diary meetings by lobby sector and AEC donor share 2025-2026">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = (row.m / 1450) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="10.0" font-weight="${row.dp >= 22 ? '700' : '500'}" fill="var(--ink)">${row.s}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="${row.col}">${row.m.toLocaleString()} mtgs · ${row.dp}% donors</text>`;
    });
    svg += `<text x="12" y="${H - 7}" font-family="var(--font-meta)" font-size="9.0" fill="var(--ink-muted)">6,616 scheduled meetings across 164 NSW Cabinet PDFs (Q1 2025 – Q3 2026), sector-tagged &amp; AEC-verified by Qwen2.5-7B-Instruct.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">NSW Cabinet Access by Sector &amp; Verified AEC Donor Share (2025–2026)</h3><p class="figure-sub">Tech/Media (40.8%), Unions (32.9%), Mining/Energy (23.6%), and Transport (22.1%) carry the highest verified political donor concentration.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: NSW Cabinet Office (164 PDFs) × AEC Receipts</span><span><a href="/spend/#nsw-diaries">Explore all 12 sectors &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'nsw-diary-generic') {
    const rows = [
      { s: 'Michael Daley (Attorney General)', p: 82.9, col: '#96281B' },
      { s: 'Yasmin Catley (Police)', p: 81.1, col: '#96281B' },
      { s: 'Steve Kamper (Lands, Property & Sport)', p: 80.8, col: '#96281B' },
      { s: 'Prue Car (Deputy Premier & Education)', p: 41.5, col: '#C85A32' },
      { s: 'Jihad Dib (Customer & Emergency Serv.)', p: 34.3, col: '#C85A32' },
      { s: 'David Harris (Gaming & Racing)', p: 22.0, col: '#B88428' },
      { s: 'Courtney Houssos (Finance & Nat. Res.)', p: 18.8, col: '#B88428' },
      { s: 'NSW Cabinet Average (22 Ministers)', p: 16.9, col: '#132A4A' },
      { s: 'Paul Scully / Ryan Park / John Graham', p: 1.1, col: '#1F6B4E' },
    ];
    const W = 760, H = 310, l = 254, r = 115, t = 18, rh = 30;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of NSW Cabinet diary meetings using generic boilerplate purposes by minister">`;
    rows.forEach((row, i) => {
      const y = t + i * rh;
      const w = Math.max(4, (row.p / 90) * pw);
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.9" font-weight="${i <= 2 || i === 7 ? '700' : '500'}" fill="var(--ink)">${row.s}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${row.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 8).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.4" font-weight="700" fill="${row.col}">${row.p.toFixed(1)}% generic</text>`;
    });
    svg += `<text x="12" y="${H - 7}" font-family="var(--font-meta)" font-size="9.0" fill="var(--ink-muted)">Share of diary entries listing boilerplate phrases (e.g. "Discussion on portfolio related matters", "Industry issues") instead of specific topics.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The Transparency Dodge: Generic Non-Answer Purposes by NSW Minister</h3><p class="figure-sub">Three ministers log generic boilerplate on >80% of their diary — while John Graham (0.0%), Paul Scully (1.5%), and Ryan Park (1.7%) name specific topics.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: NSW Cabinet Office Diaries (2025–2026)</span><span><a href="/spend/#nsw-diaries">Compare all 22 ministers &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'aged-care-seifa-fp') {
    const pts = [
      { d: 'D1', fp: 35.4, npi: 6.1 }, { d: 'D2', fp: 34.5, npi: 3.5 },
      { d: 'D3', fp: 24.3, npi: 7.0 }, { d: 'D4', fp: 21.7, npi: 17.9 },
      { d: 'D5', fp: 18.4, npi: 4.6 }, { d: 'D6', fp: 36.4, npi: 0.5 },
      { d: 'D7', fp: 39.8, npi: 13.4 }, { d: 'D8', fp: 41.7, npi: 6.8 },
      { d: 'D9', fp: 48.2, npi: 4.7 }, { d: 'D10', fp: 41.0, npi: 0.0 },
    ];
    const W = 760, H = 250, l = 52, r = 24, t = 28, b = 46;
    const pw = W - l - r, ph = H - t - b;
    const bw = pw / 10;
    const y = (v) => t + ph - (v / 56) * ph;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="For-profit residential aged care bed share by ABS SEIFA wealth decile 2026">`;
    for (const tv of [0, 15, 30, 45]) {
      const yy = y(tv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${tv === 0 ? 'none' : '3,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${tv}%</text>`;
    }
    pts.forEach((p, i) => {
      const bx = l + i * bw + 8;
      const w = bw - 16;
      const yy = y(p.fp);
      const col = p.fp >= 40 ? '#96281B' : p.fp <= 25 ? '#1F6B4E' : '#586B85';
      svg += `<rect x="${bx.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${(y(0) - yy).toFixed(1)}" fill="${col}" opacity="0.92"/>`;
      svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${(yy - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="${col}">${p.fp.toFixed(1)}%</text>`;
      svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${H - 17}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.0" fill="var(--ink-muted)">${p.d}</text>`;
    });
    svg += `<text x="12" y="${H - 3}" font-family="var(--font-meta)" font-size="8.9" fill="var(--ink-muted)">For-profit share of operational residential aged care beds by ABS SEIFA 2021 decile (June 2026: 2,596 homes / 226,165 beds).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">For-Profit Aged Care Cherry-Picking: 48.2% in Wealthy D9 vs 18.4% in D5</h3><p class="figure-sub">Corporate operators cluster in high-wealth metropolitan deciles (D8–D10 hold 52% of beds), leaving Not-for-Profits to serve regional D3–D5 markets.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: AIHW GEN Aged Care Homes (30 June 2026) × ABS SEIFA</span><span><a href="/health/#aged-care">Search all 2,596 homes &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'aged-care-bans-yr') {
    const pts = [
      { yr: '2023', n: 97, col: '#586B85' },
      { yr: '2024', n: 142, col: '#B88428' },
      { yr: '2025', n: 137, col: '#B88428' },
      { yr: '2026', n: 288, col: '#96281B' },
    ];
    const W = 760, H = 225, l = 60, r = 40, t = 26, b = 42;
    const pw = W - l - r, ph = H - t - b;
    const bw = pw / 4;
    const y = (v) => t + ph - (v / 320) * ph;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ACQSC Aged Care Worker Banning Orders issued per year 2023 to 2026">`;
    for (const tv of [0, 100, 200, 300]) {
      const yy = y(tv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${tv === 0 ? 'none' : '3,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="var(--ink-muted)">${tv}</text>`;
    }
    pts.forEach((p, i) => {
      const bx = l + i * bw + 34;
      const w = bw - 68;
      const yy = y(p.n);
      svg += `<rect x="${bx.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${(y(0) - yy).toFixed(1)}" fill="${p.col}" opacity="0.92"/>`;
      svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${(yy - 6).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="10.2" font-weight="700" fill="${p.col}">${p.n} bans${i === 3 ? ' (+110%)' : ''}</text>`;
      svg += `<text x="${(bx + w / 2).toFixed(1)}" y="${H - 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.8" font-weight="700" fill="var(--ink)">${p.yr}</text>`;
    });
    svg += `<text x="12" y="${H - 3}" font-family="var(--font-meta)" font-size="8.9" fill="var(--ink-muted)">664 total ACQSC Banning Orders on the live register (2023–2026); 373 (56.2%) are permanent lifetime prohibitions.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">ACQSC Aged Care Worker Banning Orders More Than Doubled in 2026</h3><p class="figure-sub">Annual banning orders jumped +110% from 137 (2025) to 288 (2026), with 56.2% permanent lifetime bans.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: ACQSC Register of Banning Orders (2023–2026)</span><span><a href="/health/#aged-care">See state ban rates &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'malaria-5km-lift') {
    const pts = [
      { b: '$50M', t: 37.2, f: 31.1 },
      { b: '$100M', t: 33.4, f: 27.5 },
      { b: '$250M', t: 29.4, f: 22.8 },
      { b: '$500M', t: 25.6, f: 21.2 },
      { b: '$1.0B', t: 20.8, f: 18.8 },
    ];
    const W = 760, H = 250, l = 56, r = 90, t = 28, b = 46;
    const pw = W - l - r, ph = H - t - b;
    const x = (i) => l + (i / (pts.length - 1)) * pw;
    const y = (v) => t + ph - ((v - 8) / 34) * ph;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Province-targeted 5 km malaria ITN cost-effectiveness vs country-flat allocation across $50M to $1B">`;
    for (const tv of [10, 20, 30, 40]) {
      const yy = y(tv);
      svg += `<line x1="${l}" y1="${yy.toFixed(1)}" x2="${W - r}" y2="${yy.toFixed(1)}" stroke="${tv === 10 ? '#1F6B4E' : 'var(--rule)'}" stroke-dasharray="${tv === 10 ? '4,3' : '3,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" fill="${tv === 10 ? '#1F6B4E' : 'var(--ink-muted)'}">${tv}×</text>`;
    }
    svg += `<polyline fill="none" stroke="#96281B" stroke-width="2.8" points="${pts.map((p, i) => `${x(i).toFixed(1)},${y(p.t).toFixed(1)}`).join(' ')}"/>`;
    svg += `<polyline fill="none" stroke="#132A4A" stroke-width="2.2" stroke-dasharray="5,3" points="${pts.map((p, i) => `${x(i).toFixed(1)},${y(p.f).toFixed(1)}`).join(' ')}"/>`;
    pts.forEach((p, i) => {
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.t).toFixed(1)}" r="4.2" fill="#96281B"/>`;
      svg += `<text x="${x(i).toFixed(1)}" y="${(y(p.t) - 8).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="#96281B">${p.t.toFixed(1)}×</text>`;
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.f).toFixed(1)}" r="3.6" fill="#132A4A"/>`;
      svg += `<text x="${x(i).toFixed(1)}" y="${(y(p.f) + 14).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="#132A4A">${p.f.toFixed(1)}×</text>`;
      svg += `<text x="${x(i).toFixed(1)}" y="${H - 16}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="var(--ink)">${p.b}</text>`;
    });
    svg += `<text x="${(x(4) + 8).toFixed(1)}" y="${(y(20.8) + 3).toFixed(1)}" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="#96281B">5 km Targeted</text>`;
    svg += `<text x="${(x(4) + 8).toFixed(1)}" y="${(y(18.8) + 3).toFixed(1)}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="#132A4A">Country-Flat</text>`;
    svg += `<text x="12" y="${H - 3}" font-family="var(--font-meta)" font-size="8.8" fill="var(--ink-muted)">Expected ITN cost-effectiveness (× direct cash; GiveWell bar = 10×) across 263 ADM1 provinces in 18 African countries.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">5 km Province-Targeting Beats Country-Flat Allocation by +21% to +29%</h3><p class="figure-sub">Targeting the highest-mortality provinces lifts the next US$100M from 27.5× to 33.4× cash (+654,768 extra QLARs) and US$250M from 22.8× to 29.4×.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: MAP Aug 2025 5 km Rasters × GiveWell Oct 2026</span><span><a href="/impact/#malaria-map">Open live interactive map &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'childcare-state-cap') {
    const rows = [
      { s: 'ACT (A$16.85/hr)', p: 83.4, c: '#96281B' },
      { s: 'WA (A$15.30/hr)', p: 48.7, c: '#96281B' },
      { s: 'NSW (A$15.20/hr)', p: 44.3, c: '#B85D19' },
      { s: 'VIC (A$15.00/hr)', p: 38.9, c: '#B85D19' },
      { s: 'Australia Avg (A$14.95)', p: 38.2, c: '#132A4A' },
      { s: 'SA (A$14.50/hr)', p: 26.2, c: '#5B6770' },
      { s: 'QLD (A$14.50/hr)', p: 23.5, c: '#2D6A4F' },
      { s: 'NT (A$13.60/hr)', p: 11.6, c: '#2D6A4F' },
      { s: 'TAS (A$13.85/hr)', p: 10.4, c: '#2D6A4F' },
    ];
    const W = 760, H = 290, l = 178, r = 74, t = 18, b = 30;
    const x = (v) => l + (v / 92) * (W - l - r);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Share of Australian long-day-care centres charging above the federal CCS hourly cap by state">`;
    [0, 20, 40, 60, 80].forEach((v) => {
      svg += `<line x1="${x(v).toFixed(1)}" y1="${t}" x2="${x(v).toFixed(1)}" y2="${H - b}" stroke="var(--rule)" stroke-dasharray="${v ? '2,3' : '0'}"/>`;
      svg += `<text x="${x(v).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">${v}%</text>`;
    });
    const step = (H - t - b) / rows.length;
    rows.forEach((rw, i) => {
      const y = t + i * step + 4;
      const bh = step - 8;
      svg += `<text x="${l - 8}" y="${(y + bh * 0.72).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.5" font-weight="${i <= 2 || i === 4 ? '700' : '400'}" fill="var(--ink)">${escHtml(rw.s)}</text>`;
      svg += `<rect x="${l}" y="${y.toFixed(1)}" width="${(x(rw.p) - l).toFixed(1)}" height="${bh.toFixed(1)}" fill="${rw.c}" opacity="0.92"/>`;
      svg += `<text x="${(x(rw.p) + 6).toFixed(1)}" y="${(y + bh * 0.72).toFixed(1)}" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="${rw.c}">${rw.p.toFixed(1)}%</text>`;
    });
    svg += `</svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Share of Long-Day-Care Centres Charging Above the Federal CCS Cap (Sep Q 2026)</h3><p class="figure-sub">38.2% of Australian CBDC centres (3,809 / 9,960) exceed the federal hourly cap — led by ACT (83.4%) and WA (48.7%).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Australian Government Dept of Education (Sep Q 2026 CCS Data Tables)</span><span><a href="/cost/#childcare">Search all 318 SA3 regions &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'childcare-top-sa3') {
    const rows = [
      { n: 'Eastern Suburbs – North (NSW)', v: 19.42, cap: '100% cap', c: '#96281B' },
      { n: 'North Sydney – Mosman (NSW)', v: 18.91, cap: '97% cap', c: '#96281B' },
      { n: 'Stonnington – West (VIC)', v: 18.04, cap: '92% cap', c: '#96281B' },
      { n: 'Manly (NSW)', v: 17.76, cap: '95% cap', c: '#B85D19' },
      { n: 'North Canberra (ACT)', v: 17.40, cap: '86% cap', c: '#B85D19' },
      { n: 'Woden Valley (ACT, +10.6%)', v: 17.38, cap: '82% cap', c: '#B85D19' },
      { n: 'West Pilbara (WA, Mining)', v: 17.11, cap: '73% cap', c: '#B85D19' },
      { n: 'Australia Mean (CBDC)', v: 14.95, cap: '38% cap', c: '#132A4A' },
      { n: 'Alice Springs (NT)', v: 8.83, cap: '4% cap', c: '#2D6A4F' },
    ];
    const W = 760, H = 290, l = 212, r = 112, t = 18, b = 30;
    const x = (v) => l + (v / 21) * (W - l - r);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Highest and lowest Australian SA3 childcare hourly fees Sep 2026">`;
    [0, 5, 10, 15, 20].forEach((v) => {
      svg += `<line x1="${x(v).toFixed(1)}" y1="${t}" x2="${x(v).toFixed(1)}" y2="${H - b}" stroke="var(--rule)" stroke-dasharray="${v ? '2,3' : '0'}"/>`;
      svg += `<text x="${x(v).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">A$${v}/hr</text>`;
    });
    const step = (H - t - b) / rows.length;
    rows.forEach((rw, i) => {
      const y = t + i * step + 4;
      const bh = step - 8;
      svg += `<text x="${l - 8}" y="${(y + bh * 0.72).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9.3" font-weight="${i <= 2 || i === 7 ? '700' : '400'}" fill="var(--ink)">${escHtml(rw.n)}</text>`;
      svg += `<rect x="${l}" y="${y.toFixed(1)}" width="${(x(rw.v) - l).toFixed(1)}" height="${bh.toFixed(1)}" fill="${rw.c}" opacity="0.92"/>`;
      svg += `<text x="${(x(rw.v) + 6).toFixed(1)}" y="${(y + bh * 0.72).toFixed(1)}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="${rw.c}">A$${rw.v.toFixed(2)} · ${rw.cap}</text>`;
    });
    svg += `</svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Australia’s 3.6× Regional Childcare Fee Spread (Mean CBDC Hourly Fee, Sep 2026)</h3><p class="figure-sub">Eastern Suburbs North (A$19.42/hr, 61/61 above cap) &amp; West Pilbara (A$17.11/hr) vs national average (A$14.95/hr).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Dept of Education Sep Q 2026 (Table 9.1 CBDC Fees)</span><span><a href="/cost/#childcare">Explore live table &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'coal-trajectory-8yr') {
    const pts = [
      { y: '17/18', tot: 1155.2, nsw: 586.9, coal: 800.5 },
      { y: '18/19', tot: 1159.8, nsw: 629.8, coal: 785.2 },
      { y: '19/20', tot: 1046.6, nsw: 546.5, coal: 708.4 },
      { y: '20/21', tot: 1006.7, nsw: 519.8, coal: 690.2 },
      { y: '21/22', tot: 990.1, nsw: 507.5, coal: 680.6 },
      { y: '22/23', tot: 948.3, nsw: 514.9, coal: 663.2 },
      { y: '23/24', tot: 951.1, nsw: 522.2, coal: 675.1 },
      { y: '24/25', tot: 919.5, nsw: 524.4, coal: 664.4 },
    ];
    const W = 760, H = 260, l = 56, r = 104, t = 24, b = 46;
    const x = (i) => l + (i / (pts.length - 1)) * (W - l - r);
    const y = (v) => H - b - ((v - 400) / 820) * (H - t - b);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="8-year Australian industrial and NSW pollution mortality trajectory 2017-18 to 2024-25">`;
    [400, 600, 800, 1000, 1200].forEach((v) => {
      svg += `<line x1="${l}" y1="${y(v).toFixed(1)}" x2="${W - r}" y2="${y(v).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${v > 400 ? '2,3' : '0'}"/>`;
      svg += `<text x="${l - 8}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">${v}</text>`;
    });
    // Liddell closure vertical marker at 22/23
    svg += `<line x1="${x(5).toFixed(1)}" y1="${t}" x2="${x(5).toFixed(1)}" y2="${H - b}" stroke="#2D6A4F" stroke-width="1.3" stroke-dasharray="4,3"/>`;
    svg += `<text x="${(x(5) + 4).toFixed(1)}" y="${t + 10}" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="#2D6A4F">Liddell closes (Apr 2023)</text>`;
    const poly = (k) => pts.map((p, i) => `${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join(' ');
    svg += `<polyline fill="none" stroke="#132A4A" stroke-width="2.6" points="${poly('tot')}"/>`;
    svg += `<polyline fill="none" stroke="#96281B" stroke-width="2.4" points="${poly('coal')}"/>`;
    svg += `<polyline fill="none" stroke="#B85D19" stroke-width="2.2" stroke-dasharray="5,3" points="${poly('nsw')}"/>`;
    pts.forEach((p, i) => {
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.tot).toFixed(1)}" r="3.6" fill="#132A4A"/>`;
      if (i === 0 || i === 7) svg += `<text x="${x(i).toFixed(1)}" y="${(y(p.tot) - 8).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="#132A4A">${Math.round(p.tot)}</text>`;
      svg += `<circle cx="${x(i).toFixed(1)}" cy="${y(p.nsw).toFixed(1)}" r="3.2" fill="#B85D19"/>`;
      if (i === 4 || i === 7) svg += `<text x="${x(i).toFixed(1)}" y="${(y(p.nsw) + 13).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="#B85D19">${Math.round(p.nsw)}</text>`;
      svg += `<text x="${x(i).toFixed(1)}" y="${H - 18}" text-anchor="middle" font-family="var(--font-meta)" font-size="9" font-weight="700" fill="var(--ink)">${p.y}</text>`;
    });
    svg += `<text x="${(x(7) + 8).toFixed(1)}" y="${(y(919.5) + 3).toFixed(1)}" font-family="var(--font-meta)" font-size="9" font-weight="700" fill="#132A4A">All AU (−20%)</text>`;
    svg += `<text x="${(x(7) + 8).toFixed(1)}" y="${(y(664.4) + 3).toFixed(1)}" font-family="var(--font-meta)" font-size="9" font-weight="700" fill="#96281B">Coal Power</text>`;
    svg += `<text x="${(x(7) + 8).toFixed(1)}" y="${(y(524.4) + 3).toFixed(1)}" font-family="var(--font-meta)" font-size="9" font-weight="700" fill="#B85D19">NSW (+3% post-22)</text>`;
    svg += `<text x="12" y="${H - 4}" font-family="var(--font-meta)" font-size="8.6" fill="var(--ink-muted)">Estimated annual premature deaths (fixed 2024 ABS SA2 population &amp; calibrated dispersion kernel across 1.01M NPI rows).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">8-Year Industrial Pollution Mortality Trajectory (2017–18 to 2024–25)</h3><p class="figure-sub">National deaths fell −20.4% (1,155 → 920/yr), but NSW ticked up from 508 → 524/yr as Bayswater surged +30% after Liddell closed.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: data.gov.au NPI 2017/18–2024/25 × ABS 2024 SA2 ERP</span><span><a href="/environment/#coal-trajectory">Explore all 60 sites &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'coal-closure-dividend') {
    const pts = [
      { y: '2025', s: 0, tot: 920 },
      { y: '2027', s: 152, tot: 768 },
      { y: '2028', s: 193, tot: 727 },
      { y: '2030', s: 196, tot: 723 },
      { y: '2033', s: 389, tot: 530 },
      { y: '2035', s: 455, tot: 464 },
      { y: '2040', s: 571, tot: 349 },
    ];
    const W = 760, H = 240, l = 56, r = 34, t = 24, b = 42;
    const step = (W - l - r) / pts.length;
    const y = (v) => H - b - (v / 640) * (H - t - b);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Projected annual Australian lives saved by scheduled coal power station retirements 2025 to 2040">`;
    [0, 200, 400, 600].forEach((v) => {
      svg += `<line x1="${l}" y1="${y(v).toFixed(1)}" x2="${W - r}" y2="${y(v).toFixed(1)}" stroke="var(--rule)" stroke-dasharray="${v ? '2,3' : '0'}"/>`;
      svg += `<text x="${l - 8}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">+${v}</text>`;
    });
    pts.forEach((p, i) => {
      const xm = l + (i + 0.5) * step;
      const bw = step * 0.56;
      const h = (H - b) - y(p.s);
      svg += `<rect x="${(xm - bw / 2).toFixed(1)}" y="${y(p.s).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, h).toFixed(1)}" fill="${p.s >= 350 ? '#2D6A4F' : '#132A4A'}" opacity="0.92"/>`;
      svg += `<text x="${xm.toFixed(1)}" y="${(y(p.s) - 6).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="${p.s >= 350 ? '#2D6A4F' : '#132A4A'}">+${p.s}/yr</text>`;
      svg += `<text x="${xm.toFixed(1)}" y="${H - 18}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.2" font-weight="700" fill="var(--ink)">${p.y}</text>`;
    });
    svg += `<text x="12" y="${H - 4}" font-family="var(--font-meta)" font-size="8.6" fill="var(--ink-muted)">Projected annual Australian lives saved relative to 2024/25 under AEMO ISP coal closure dates (Eraring 2027 · Yallourn 2028 · Bayswater/Vales Point 2033 · Loy Yang A 2035).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The 2025–2040 Coal Closure Health Dividend (Lives Saved per Year)</h3><p class="figure-sub">Scheduled closures save +455 lives/yr (5,236 QLARs/yr) by 2035 — 2,306 cumulative Australian lives saved in one decade.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: NPI 2024/25 × AEMO 2024 ISP Retirement Dates</span><span><a href="/environment/#coal-trajectory">Open interactive schedule &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'uni-group-divide') {
    const groups = [
      { g: 'Group of Eight (8)', intl: 45.2, att: 4.7, comp: 77.1, rev: 'A$21.2B', col: '#132A4A' },
      { g: 'ATN Tech Unis (6)', intl: 32.3, att: 10.3, comp: 63.1, rev: 'A$7.3B', col: '#3B6E8C' },
      { g: 'Other Public (9)', intl: 29.8, att: 12.5, comp: 60.5, rev: 'A$7.4B', col: '#586B85' },
      { g: 'IRU Innovative (7)', intl: 28.9, att: 13.1, comp: 56.9, rev: 'A$5.3B', col: '#B88428' },
      { g: 'Private / Spec. (6)', intl: 31.6, att: 12.6, comp: 60.6, rev: 'A$0.6B', col: '#7A6855' },
      { g: 'Regional RUN (7)', intl: 19.1, att: 18.3, comp: 49.6, rev: 'A$2.9B', col: '#96281B' },
    ];
    const W = 760, H = 266, l = 152, mid = 415, r = 24, t = 28, rh = 34;
    const lw = 195, rw = 210;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Two-speed Australian university groups: 6-year completion vs domestic first-year attrition">`;
    svg += `<text x="${l}" y="16" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="var(--ink)">6-YR COMPLETION RATE (%)</text>`;
    svg += `<text x="${mid + 64}" y="16" font-family="var(--font-meta)" font-size="9.5" font-weight="700" fill="#96281B">1ST-YR DOMESTIC ATTRITION (%)</text>`;
    groups.forEach((d, i) => {
      const y = t + i * rh;
      const w1 = (d.comp / 95) * lw;
      const w2 = (d.att / 22) * rw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.8" font-weight="${i === 0 || i === 5 ? '700' : '500'}" fill="var(--ink)">${d.g}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w1.toFixed(1)}" height="18" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w1 + 6).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="${d.col}">${d.comp.toFixed(1)}%</text>`;
      svg += `<rect x="${mid + 64}" y="${y + 3}" width="${w2.toFixed(1)}" height="18" fill="${d.att >= 15 ? '#96281B' : d.att <= 6 ? '#1F6B4E' : '#C85A32'}" opacity="0.92"/>`;
      svg += `<text x="${(mid + 64 + w2 + 6).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="${d.att >= 15 ? '#96281B' : d.att <= 6 ? '#1F6B4E' : '#C85A32'}">${d.att.toFixed(1)}% · ${d.rev}</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.6" fill="var(--ink-muted)">Go8 (45.2% intl · A$21.16B · 4.7% dropout · 77.1% 6-yr comp) vs Regional RUN (19.1% intl · A$2.94B · 18.3% dropout · 49.6% comp).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Australia’s Two-Speed University System: Completion &amp; Attrition by Group</h3><p class="figure-sub">Regional universities suffer a 3.9× higher domestic dropout rate (18.3% vs 4.7%) and sub-50% 6-year completion alongside 68% government funding dependence.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: Dept of Education 2025 (Tables 15.1 &amp; 17.3) × ACNC 2024 AIS</span><span><a href="/spend/#universities">Explore all 43 universities &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'uni-intl-vs-surplus') {
    const rows = [
      { n: 'The University of Sydney (50.6% intl)', s: 545.3, col: '#1F6B4E' },
      { n: 'The University of Melbourne (43.4% intl)', s: 217.3, col: '#1F6B4E' },
      { n: 'UNSW (47.9% intl)', s: 203.5, col: '#1F6B4E' },
      { n: 'Monash University (49.3% intl)', s: 180.8, col: '#1F6B4E' },
      { n: 'Western Sydney Univ. (24.0% intl)', s: -38.8, col: '#C85A32' },
      { n: 'Univ. of New England (5.3% intl)', s: -41.3, col: '#96281B' },
      { n: 'Charles Sturt Univ. (12.3% intl)', s: -46.2, col: '#96281B' },
      { n: 'La Trobe University (25.0% intl)', s: -54.2, col: '#96281B' },
      { n: 'UTS (27.4% intl · A$7.9M KMP)', s: -80.8, col: '#96281B' },
    ];
    const W = 760, H = 306, l = 258, r = 90, t = 20, rh = 29;
    const x0 = l + 96; // zero axis
    const posScale = (W - r - x0) / 560;
    const negScale = (x0 - l) / 100;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="2024 ACNC university net surpluses and deficits: top 4 Go8 vs biggest deficits">`;
    svg += `<line x1="${x0}" y1="${t - 4}" x2="${x0}" y2="${t + rows.length * rh}" stroke="var(--ink)" stroke-width="1.2"/>`;
    rows.forEach((d, i) => {
      const y = t + i * rh;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.5" font-weight="${i === 0 || i === 8 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      if (d.s >= 0) {
        const w = d.s * posScale;
        svg += `<rect x="${x0}" y="${y + 2}" width="${w.toFixed(1)}" height="17" fill="${d.col}" opacity="0.92"/>`;
        svg += `<text x="${(x0 + w + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="${d.col}">+A$${d.s.toFixed(1)}M</text>`;
      } else {
        const w = Math.abs(d.s) * negScale;
        svg += `<rect x="${(x0 - w).toFixed(1)}" y="${y + 2}" width="${w.toFixed(1)}" height="17" fill="${d.col}" opacity="0.92"/>`;
        svg += `<text x="${(x0 + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="${d.col}">−A$${Math.abs(d.s).toFixed(1)}M</text>`;
      }
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.6" fill="var(--ink-muted)">ACNC 2024 net surplus/deficit across 42 matched universities (sector total +A$2.12B; 15 in deficit; USyd alone = 25.7% of all surplus).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Nine-Figure Go8 Surpluses vs 15 Universities in Deficit (ACNC 2024)</h3><p class="figure-sub">Sydney (+A$545.3M), Melbourne, UNSW, and Monash generated 54% of the sector’s net surplus while 15 universities ran deficits led by UTS (−A$80.8M).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: ACNC 2024 Annual Information Statement × Dept of Education 2025</span><span><a href="/spend/#universities">Sort all 42 financial filings &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'mig-fy-nom-vs-nat') {
    const pts = [
      { fy: '19/20', nom: 192.7, nat: 134.8 },
      { fy: '20/21', nom: -85.0, nat: 139.4 },
      { fy: '21/22', nom: 207.9, nat: 125.5 },
      { fy: '22/23', nom: 538.3, nat: 102.8 },
      { fy: '23/24', nom: 429.2, nat: 105.2 },
      { fy: '24/25', nom: 301.4, nat: 105.9 },
      { fy: '25/26', nom: 286.4, nat: 102.8 },
    ];
    const W = 760, H = 264, l = 58, r = 24, t = 24, b = 46;
    const step = (W - l - r) / pts.length;
    const y = (v) => H - b - ((v + 110) / 690) * (H - t - b);
    const y0 = y(0);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Australian annual Net Overseas Migration vs Natural Increase FY 2019-20 to FY 2025-26">`;
    [-100, 0, 200, 400, 550].forEach((v) => {
      svg += `<line x1="${l}" y1="${y(v).toFixed(1)}" x2="${W - r}" y2="${y(v).toFixed(1)}" stroke="${v === 0 ? 'var(--ink)' : 'var(--rule)'}" stroke-width="${v === 0 ? '1.2' : '0.9'}" stroke-dasharray="${v === 0 ? 'none' : '2,3'}"/>`;
      svg += `<text x="${l - 8}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" font-family="var(--font-meta)" font-size="9" fill="var(--ink-muted)">${v === 0 ? '0' : `${v}k`}</text>`;
    });
    pts.forEach((p, i) => {
      const xm = l + (i + 0.5) * step;
      const bw = step * 0.34;
      const yNom = y(p.nom);
      const hNom = Math.abs(yNom - y0);
      const colNom = p.nom < 0 ? '#586B85' : p.nom >= 400 ? '#96281B' : '#132A4A';
      svg += `<rect x="${(xm - bw - 1).toFixed(1)}" y="${Math.min(yNom, y0).toFixed(1)}" width="${bw.toFixed(1)}" height="${hNom.toFixed(1)}" fill="${colNom}" opacity="0.93"/>`;
      svg += `<text x="${(xm - bw / 2 - 1).toFixed(1)}" y="${p.nom >= 0 ? (yNom - 5).toFixed(1) : (yNom + 11).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="${colNom}">${p.nom > 0 ? '+' : ''}${Math.round(p.nom)}k</text>`;
      const yNat = y(p.nat);
      svg += `<rect x="${(xm + 1).toFixed(1)}" y="${yNat.toFixed(1)}" width="${bw.toFixed(1)}" height="${(y0 - yNat).toFixed(1)}" fill="#2D6A4F" opacity="0.88"/>`;
      if (i === 0 || i === 3 || i === 6) {
        svg += `<text x="${(xm + bw / 2 + 1).toFixed(1)}" y="${(yNat - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-meta)" font-size="8.3" font-weight="700" fill="#2D6A4F">+${Math.round(p.nat)}k</text>`;
      }
      svg += `<text x="${xm.toFixed(1)}" y="${H - 18}" text-anchor="middle" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="var(--ink)">${p.fy}</text>`;
    });
    svg += `<text x="12" y="${H - 4}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Navy/Red = Net Overseas Migration (NOM) · Green = Natural Increase (Births − Deaths). FY 2025–26: +286.4k NOM (73.6% of growth).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Net Overseas Migration vs Natural Increase (FY 2019–20 to FY 2025–26)</h3><p class="figure-sub">NOM fell −46.8% from its 2022–23 peak (538k → 286k), but shrinking natural increase (103k) leaves overseas arrivals driving 73.6% of growth.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: ABS National, State &amp; Territory Population (ERP_COMP_Q, Jun 2026)</span><span><a href="/housing/#migration">Explore all 340 SA3s &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'mig-state-4yr-split') {
    const sts = [
      { s: 'Queensland (+1.60% 1y)', nim: 95.6, nom: 271.6 },
      { s: 'Western Australia (+2.14%)', nim: 53.0, nom: 210.0 },
      { s: 'South Australia (+0.99%)', nim: -4.8, nom: 89.1 },
      { s: 'ACT (+1.16%)', nim: -5.3, nom: 23.2 },
      { s: 'Northern Territory (+1.58%)', nim: -7.4, nom: 16.0 },
      { s: 'Tasmania (+0.52%)', nim: -8.2, nom: 15.0 },
      { s: 'Victoria (+1.52%)', nim: -13.6, nom: 452.4 },
      { s: 'New South Wales (+1.10%)', nim: -109.3, nom: 477.9 },
    ];
    const W = 760, H = 290, l = 178, r = 82, t = 22, rh = 30;
    const x0 = l + 158;
    const posS = (W - r - x0) / 500;
    const negS = 98 / 120;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="4-year cumulative net overseas vs net interstate migration by Australian state FY 2022-23 to FY 2025-26">`;
    svg += `<line x1="${x0}" y1="${t - 4}" x2="${x0}" y2="${t + sts.length * rh}" stroke="var(--ink)" stroke-width="1.2"/>`;
    sts.forEach((d, i) => {
      const y = t + i * rh;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.5" font-weight="${i === 0 || i === 1 || i === 7 ? '700' : '500'}" fill="var(--ink)">${d.s}</text>`;
      const wNom = d.nom * posS;
      svg += `<rect x="${x0}" y="${y + 2}" width="${wNom.toFixed(1)}" height="10" fill="#132A4A" opacity="0.90"/>`;
      svg += `<text x="${(x0 + wNom + 5).toFixed(1)}" y="${y + 10}" font-family="var(--font-meta)" font-size="8.3" font-weight="700" fill="#132A4A">+${d.nom.toFixed(0)}k NOM</text>`;
      if (d.nim >= 0) {
        const wNim = d.nim * posS;
        svg += `<rect x="${x0}" y="${y + 13}" width="${wNim.toFixed(1)}" height="9" fill="#2D6A4F" opacity="0.92"/>`;
        svg += `<text x="${(x0 + wNim + 5).toFixed(1)}" y="${y + 21}" font-family="var(--font-meta)" font-size="8.2" font-weight="700" fill="#2D6A4F">+${d.nim.toFixed(1)}k dom</text>`;
      } else {
        const wNim = Math.abs(d.nim) * negS;
        svg += `<rect x="${(x0 - wNim).toFixed(1)}" y="${y + 13}" width="${wNim.toFixed(1)}" height="9" fill="#96281B" opacity="0.92"/>`;
        svg += `<text x="${(x0 - wNim - 4).toFixed(1)}" y="${y + 21}" text-anchor="end" font-family="var(--font-meta)" font-size="8.2" font-weight="700" fill="#96281B">−${Math.abs(d.nim).toFixed(1)}k</text>`;
      }
    });
    svg += `<text x="12" y="${H - 5}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">4-yr cumulative (2022-Q3 – 2026-Q2): Navy = Net Overseas (NOM), Green/Red = Net Interstate (NIM). NSW −109.3k dom vs QLD +95.6k &amp; WA +53.0k.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Four-Year State Reshuffle: Overseas Inflows vs Interstate Exodus (2022–2026)</h3><p class="figure-sub">NSW and Victoria absorbed 930k overseas migrants while NSW lost −109,318 residents interstate — mostly to Queensland (+95,556) and WA (+52,984).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: ABS ERP_COMP_Q (16 quarters through June 2026)</span><span><a href="/housing/#migration">Compare states &amp; corridors &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'qld-vs-nsw-transparency') {
    const rows = [
      { n: 'Tim Nicholls MP (Health · QLD)', v: 89.4, col: '#96281B' },
      { n: 'Donna Kirkland MP (Mental Health · QLD)', v: 88.6, col: '#96281B' },
      { n: 'David Janetzki MP (Treasurer · QLD)', v: 81.7, col: '#96281B' },
      { n: 'Deb Frecklington MP (Integrity · QLD)', v: 80.1, col: '#96281B' },
      { n: 'Brent Mickelberg MP (Transport · QLD)', v: 72.8, col: '#C85A32' },
      { n: 'David Crisafulli MP (Premier · QLD)', v: 56.7, col: '#C85A32' },
      { n: 'QLD Cabinet Average (28 Mins · 16,014)', v: 50.7, col: '#132A4A' },
      { n: 'NSW Cabinet Average (22 Mins · 6,616)', v: 16.9, col: '#1F6B4E' },
      { n: 'Ann Leahy MP (Local Gov · QLD)', v: 3.3, col: '#2D6A4F' },
      { n: 'Jarrod Bleijie MP (Deputy Premier · QLD)', v: 1.3, col: '#2D6A4F' },
    ];
    const W = 760, H = 320, l = 258, r = 80, t = 22, rh = 27;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Queensland vs NSW Ministerial Diary generic purpose dodge rates">`;
    [0, 25, 50, 75, 100].forEach((v) => {
      const x = l + (v / 100) * pw;
      svg += `<line x1="${x.toFixed(1)}" y1="${t - 4}" x2="${x.toFixed(1)}" y2="${t + rows.length * rh}" stroke="var(--rule)" stroke-dasharray="2,3"/>`;
      svg += `<text x="${x.toFixed(1)}" y="14" text-anchor="middle" font-family="var(--font-meta)" font-size="8.6" fill="var(--ink-muted)">${v}%</text>`;
    });
    rows.forEach((d, i) => {
      const y = t + i * rh;
      const w = Math.max(3, (d.v / 100) * pw);
      const bold = i === 0 || i === 3 || i === 6 || i === 7 || i === 9;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.4" font-weight="${bold ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="16" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="${d.col}">${d.v.toFixed(1)}%</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Share of external stakeholder meetings logged only as "Portfolio Matters", "Meeting", or boilerplate (617 QLD PDFs vs 164 NSW PDFs).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The "Portfolio Matters" Dodge: 50.7% in Queensland vs 16.9% in NSW</h3><p class="figure-sub">Queensland’s Health Minister (89.4%), Treasurer (81.7%), and Minister for Integrity (80.1%) hide four-fifths of external meetings — while Deputy Premier Bleijie (1.3%) proves real disclosure is possible.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: cabinet.qld.gov.au (617 PDFs) × NSW Cabinet Office (164 PDFs)</span><span><a href="/spend/#qld-diaries">Explore all 28 QLD ministers &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'qld-vs-nsw-sectors') {
    const secs = [
      { s: 'Local Councils & Shires', q: 24.1, n: 14.9 },
      { s: 'Agriculture, Water & Env.', q: 13.0, n: 7.8 },
      { s: 'Gambling, Racing & Hosp.', q: 7.6, n: 4.0 },
      { s: 'Property & Development', q: 13.1, n: 10.5 },
      { s: 'Finance, Super & Consult.', q: 17.6, n: 15.9 },
      { s: 'Unions & Labour', q: 10.2, n: 12.7 },
      { s: 'Mining, Fossil Fuels & Energy', q: 5.9, n: 10.6 },
      { s: 'Transport & Infrastructure', q: 6.2, n: 12.4 },
    ];
    const W = 760, H = 288, l = 192, r = 84, t = 24, rh = 30;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="QLD LNP vs NSW Labor ministerial diary stakeholder sector shares">`;
    svg += `<text x="${l}" y="14" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="#132A4A">■ QLD LNP (16,014 ext. mtgs)</text>`;
    svg += `<text x="${l + 190}" y="14" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="#C85A32">■ NSW Labor (6,616 mtgs)</text>`;
    secs.forEach((d, i) => {
      const y = t + i * rh;
      const wq = (d.q / 28) * pw;
      const wn = (d.n / 28) * pw;
      const diff = d.q - d.n;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.5" font-weight="600" fill="var(--ink)">${d.s}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${wq.toFixed(1)}" height="10" fill="#132A4A" opacity="0.92"/>`;
      svg += `<text x="${(l + wq + 5).toFixed(1)}" y="${y + 10}" font-family="var(--font-meta)" font-size="8.3" font-weight="700" fill="#132A4A">${d.q.toFixed(1)}% (${diff >= 0 ? '+' : ''}${diff.toFixed(1)}pp)</text>`;
      svg += `<rect x="${l}" y="${y + 14}" width="${wn.toFixed(1)}" height="9" fill="#C85A32" opacity="0.88"/>`;
      svg += `<text x="${(l + wn + 5).toFixed(1)}" y="${y + 21}" font-family="var(--font-meta)" font-size="8.2" fill="#C85A32">${d.n.toFixed(1)}%</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Identical 12-sector taxonomy classified via Qwen2.5 + BAAI/bge-small. Note: multi-attendee meetings can count in &gt;1 sector.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Who Gets in the Room? QLD LNP vs NSW Labor Sector Airtime</h3><p class="figure-sub">Queensland ministers spend markedly higher shares meeting councils (+9.2pp), agriculture (+5.2pp), gambling/racing (+3.6pp), and property (+2.6pp) vs NSW Labor’s heavier union and transport tilt.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: QLD 617 Diary PDFs × NSW 164 Diary PDFs</span><span><a href="/spend/#qld-diaries">Compare all 12 sectors &amp; 196 donors &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'vaccines-301-frontier') {
    const pts = [
      { l: 'Mongala, DRC (DTP3 5.9%)', cct: 36.9, mob: 11.4 },
      { l: 'Tshuapa, DRC (7.7%)', cct: 28.6, mob: 8.8 },
      { l: 'Kebbi, Nigeria (25.1%)', cct: 24.9, mob: 8.5 },
      { l: 'Sankuru, DRC (25.6%)', cct: 24.1, mob: 8.3 },
      { l: 'Chari-Baguirmi, Chad (5.5%)', cct: 22.1, mob: 6.8 },
      { l: 'Sud-Ubangi, DRC (23.6%)', cct: 21.5, mob: 7.3 },
      { l: 'Sokoto, Nigeria (15.7%)', cct: 18.9, mob: 6.1 },
      { l: 'Kaduna, Nigeria (46.7%)', cct: 18.6, mob: 7.4 },
      { l: 'Uniform 301-Prov Avg', cct: 9.6, mob: 3.2 },
    ];
    const W = 760, H = 304, l = 212, r = 92, t = 26, rh = 28;
    const pw = W - l - r;
    const x10 = l + (10 / 40) * pw;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Clinic CCT vs Gavi $156 Mobile Outreach return across top African zero-dose vaccine provinces">`;
    svg += `<line x1="${x10.toFixed(1)}" y1="${t - 6}" x2="${x10.toFixed(1)}" y2="${t + pts.length * rh}" stroke="#132A4A" stroke-width="1.4" stroke-dasharray="4,3"/>`;
    svg += `<text x="${(x10 + 4).toFixed(1)}" y="15" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="#132A4A">GiveWell 10× Bar</text>`;
    pts.forEach((d, i) => {
      const y = t + i * rh;
      const wc = (d.cct / 40) * pw;
      const wm = (d.mob / 40) * pw;
      const isUnif = i === pts.length - 1;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.4" font-weight="${isUnif || i < 3 ? '700' : '500'}" fill="var(--ink)">${d.l}</text>`;
      svg += `<rect x="${l}" y="${y + 2}" width="${wc.toFixed(1)}" height="11" fill="${isUnif ? '#586B85' : '#1F6B4E'}" opacity="0.93"/>`;
      svg += `<text x="${(l + wc + 5).toFixed(1)}" y="${y + 11}" font-family="var(--font-meta)" font-size="8.5" font-weight="700" fill="${isUnif ? '#586B85' : '#1F6B4E'}">${d.cct.toFixed(1)}× CCT</text>`;
      svg += `<rect x="${l}" y="${y + 14}" width="${wm.toFixed(1)}" height="8" fill="#C85A32" opacity="0.88"/>`;
      svg += `<text x="${(l + wm + 5).toFixed(1)}" y="${y + 21}" font-family="var(--font-meta)" font-size="8.0" fill="#C85A32">${d.mob.toFixed(1)}× Mob</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Green = Clinic CCT (New Incentives $18–$39, additionality-adjusted) · Coral = Gavi $156 Mobile Outreach. 61 vs 1 provinces clear 10×.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Clinic CCTs vs US$156 Mobile Outreach Across Africa’s Zero-Dose Hotspots</h3><p class="figure-sub">Targeting the highest-mortality provinces lifts US$100M impact by +51.1% (+6,789 extra under-5 lives) — and 61 provinces clear 10× under Clinic CCTs vs just 1 under mobile teams.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: Live DHS STATcompiler (2014–2025) × UN IGME × 50,000-draw MC</span><span><a href="/impact/#vaccines-map">Open interactive 301-province map &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'electorate-heat-vuln') {
    const seats = [
      { n: 'Spence, SA (Labor · 19.7k RA)', v: 95.3, lst: '43.8°C · 13.9% can', col: '#96281B' },
      { n: 'Parkes, NSW (Nationals · 13.3k RA)', v: 94.0, lst: '46.5°C · 20.7% can', col: '#96281B' },
      { n: 'Grey, SA (Liberal · 10.0k RA)', v: 91.6, lst: '49.8°C · 1.4% can', col: '#96281B' },
      { n: 'Leichhardt, QLD (Labor · 12.0k RA)', v: 86.5, lst: '45.5°C · 42.9% can', col: '#C85A32' },
      { n: 'Watson, NSW (Labor · 14.4k RA)', v: 86.4, lst: '45.0°C · 50.9% can', col: '#C85A32' },
      { n: 'Blaxland, NSW (Labor · 15.2k RA)', v: 85.9, lst: '44.5°C · 51.5% can', col: '#C85A32' },
      { n: 'Mallee, VIC (Nationals · 10.3k RA)', v: 85.0, lst: '43.4°C · 8.9% can', col: '#C85A32' },
      { n: 'Fowler, NSW (Ind · 18.6k RA)', v: 84.7, lst: '44.0°C · 55.5% can', col: '#C85A32' },
      { n: 'Nationals Avg (15 seats)', v: 58.4, lst: '39.1°C · 60.0% can', col: '#132A4A' },
      { n: 'Independent Avg (13 seats)', v: 42.4, lst: '38.6°C · 71.7% can', col: '#1F6B4E' },
    ];
    const W = 760, H = 320, l = 238, r = 136, t = 22, rh = 27;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Australia most heat-vulnerable federal electorates combining Landsat LST, tree canopy, and DSS Rent Assistance">`;
    seats.forEach((d, i) => {
      const y = t + i * rh;
      const w = (d.v / 100) * pw;
      const bold = i < 3 || i >= 8;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.3" font-weight="${bold ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="16" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="${d.col}">${d.v.toFixed(1)} (${d.lst})</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Heat-Welfare Vulnerability Index (0–100): 40% Landsat summer LST + 30% low canopy + 20% Rent Assistance + 10% JobSeeker.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Australia’s Most Heat-Vulnerable Federal Electorates (30m Landsat × DSS)</h3><p class="figure-sub">Northern Adelaide (Spence), inland NSW/SA (Parkes, Grey), and south-west Sydney renter belts (Watson, Blaxland, Fowler) top the nation’s heat-equity risk.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: NASA Landsat 8/9 (2023–26) × ABS CED × DSS Sep 2026</span><span><a href="/environment/#electorate-heat">Open interactive 150-seat Australia map &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'rct-691-rigor') {
    const doms = [
      { d: 'Vaccines & Immunisation (n=90)', low: 27.8, sh: 27.7, col: '#1F6B4E' },
      { d: 'Vision & Cataracts (n=93)', low: 25.8, sh: 36.4, col: '#1F6B4E' },
      { d: 'Nutrition & Vitamin A (n=91)', low: 23.1, sh: 28.8, col: '#1F6B4E' },
      { d: 'Deworming & Helminths (n=65)', low: 15.4, sh: 29.6, col: '#132A4A' },
      { d: 'Malaria ITN/SMC/Vax (n=83)', low: 7.2, sh: 36.7, col: '#C85A32' },
      { d: 'Global Mental Health (n=96)', low: 6.2, sh: 40.9, col: '#96281B' },
      { d: 'Cash Transfers & Econ (n=83)', low: 6.0, sh: 37.5, col: '#96281B' },
      { d: 'Water & Sanitation WASH (n=90)', low: 4.4, sh: 35.8, col: '#96281B' },
    ];
    const W = 760, H = 294, l = 216, mid = 468, t = 28, rh = 30;
    const lw = 190, rw = 195;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="691 Global Health RCTs audited: Low RoB-2 rate vs recommended shrinkage across 8 domains">`;
    svg += `<text x="${l}" y="16" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="#1F6B4E">COCHRANE LOW RoB-2 (%)</text>`;
    svg += `<text x="${mid + 20}" y="16" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="#96281B">REC. SHRINKAGE DISCOUNT (%)</text>`;
    doms.forEach((r, i) => {
      const y = t + i * rh;
      const w1 = (r.low / 32) * lw;
      const w2 = (r.sh / 46) * rw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.4" font-weight="${i === 0 || i === 5 || i === 7 ? '700' : '500'}" fill="var(--ink)">${r.d}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w1.toFixed(1)}" height="16" fill="${r.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w1 + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="${r.col}">${r.low.toFixed(1)}%</text>`;
      svg += `<rect x="${mid + 20}" y="${y + 3}" width="${w2.toFixed(1)}" height="16" fill="${r.sh >= 37 ? '#96281B' : r.sh <= 30 ? '#1F6B4E' : '#C85A32'}" opacity="0.90"/>`;
      svg += `<text x="${(mid + 20 + w2 + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="${r.sh >= 37 ? '#96281B' : r.sh <= 30 ? '#1F6B4E' : '#C85A32'}">−${r.sh.toFixed(1)}%</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Full-text Methods + Results audit of 691 PMC Open-Access RCTs (2010–2026) via Qwen2.5-7B + regex trial-registry verification.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">6.3× Evidence-Rigor Gap Across 691 Full-Text Global Health RCTs</h3><p class="figure-sub">Blinded biomedical domains (Vaccines 27.8%, Nutrition 23.1%) clear Low RoB-2 up to 6× more often than open-label field trials (WASH 4.4%, Mental Health 6.2%).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: PubMed Central Open-Access Full-Text XML (n=691) · Qwen2.5-7B RoB-2</span><span><a href="/impact/#rct-audit">Search all 691 audited RCTs &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'grants-selection-split') {
    const rows = [
      { n: 'Closed Non-Competitive (19,869)', v: 24.56, pct: 41.4, col: '#96281B' },
      { n: 'Demand-Driven (109,500)', v: 15.13, pct: 25.5, col: '#132A4A' },
      { n: 'Open Competitive (7,895)', v: 8.41, pct: 14.2, col: '#1F6B4E' },
      { n: 'Targeted / Restricted Comp. (5,342)', v: 6.45, pct: 10.9, col: '#3B6E8C' },
      { n: 'Ad-Hoc / One-Off (1,821)', v: 2.85, pct: 4.8, col: '#C85A32' },
      { n: 'Open Non-Competitive (3,323)', v: 1.94, pct: 3.3, col: '#B07D2B' },
    ];
    const W = 760, H = 250, l = 232, r = 128, t = 22, rh = 34;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Commonwealth GrantConnect A$59.34B by selection process">`;
    rows.forEach((d, i) => {
      const y = t + i * rh;
      const w = (d.v / 26) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.6" font-weight="${i === 0 || i === 2 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="18" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 7).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="9.0" font-weight="700" fill="${d.col}">A$${d.v.toFixed(2)}B (${d.pct.toFixed(1)}%)</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Official GrantConnect Jan 2025 – Dec 2026 (147,750 grants · A$59.34B). Closed Non-Competitive alone is 2.9× Open Competitive.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">How A$59.34 Billion in Federal Grants Was Awarded (2025–2026)</h3><p class="figure-sub">Closed Non-Competitive (A$24.56B) and Ad-Hoc (A$2.85B) account for 46.2% of all Commonwealth grant dollars — nearly 3× Open Competitive (A$8.41B).</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Official Commonwealth GrantConnect (8 quarterly exports, Jan 2025 – Dec 2026)</span><span><a href="/spend/#grants-pork">Explore all 150 seats &amp; 25 agencies &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'grants-margin-mythcheck') {
    const groups = [
      { n: 'Nationals (9 seats)', med: 86.3, mean: 112.4, col: '#1F6B4E' },
      { n: 'Independents / Other (12)', med: 68.5, mean: 156.8, col: '#7C5A2B' },
      { n: 'Safe Seats ≥10% (65)', med: 67.5, mean: 141.6, col: '#132A4A' },
      { n: 'Fairly Safe 4–10% (52)', med: 55.2, mean: 98.4, col: '#3B6E8C' },
      { n: 'Labor (94 seats)', med: 51.3, mean: 136.9, col: '#B83227' },
      { n: 'Liberal / LNP (34 seats)', med: 50.6, mean: 70.1, col: '#1B4F8A' },
      { n: 'Marginal Seats <4% (33)', med: 37.5, mean: 129.9, col: '#96281B' },
    ];
    const W = 760, H = 290, l = 196, r = 105, t = 28, rh = 34;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Discretionary grants per electorate: Median vs Mean CBD headquarters effect">`;
    svg += `<text x="${l}" y="15" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="var(--ink)">SOLID BAR = MEDIAN PER SEAT (A$M) · FADED BAR = MEAN (CBD HQ SKEW)</text>`;
    groups.forEach((d, i) => {
      const y = t + i * rh;
      const wMean = (d.mean / 170) * pw;
      const wMed = (d.med / 170) * pw;
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.4" font-weight="${i === 0 || i === 4 || i === 6 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 4}" width="${wMean.toFixed(1)}" height="16" fill="${d.col}" opacity="0.28"/>`;
      svg += `<rect x="${l}" y="${y + 4}" width="${wMed.toFixed(1)}" height="16" fill="${d.col}" opacity="0.94"/>`;
      svg += `<text x="${(l + wMean + 6).toFixed(1)}" y="${y + 15}" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="${d.col}">Med A$${d.med.toFixed(1)}M · Mean A$${d.mean.toFixed(1)}M</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Localised grants (≤A$50M/grant) mapped by delivery postcode to AEC 2025 seats. Medians strip out CBD national-HQ distortion.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">The CBD Headquarters Myth-Check: Median vs Mean Discretionary Grants</h3><p class="figure-sub">Raw averages look like a Labor blowout (A$136.9M vs A$70.1M), because inner-city CBD seats house hospitals and national NGOs — median Labor (A$51.3M) and Liberal (A$50.6M) seats are nearly identical, while Nationals seats lead at A$86.3M.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: GrantConnect 2025–26 × AEC 2025 Final Results (150 seats)</span><span><a href="/electorates/">Compare any two federal seats &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'foi-exemptions-audit') {
    const ags = [
      { n: 'Industry, Science & Resources', v: 90.0, sub: '23% s47G · 20% s47C', col: '#96281B' },
      { n: 'Director of National Parks', v: 86.7, sub: '17% s47C', col: '#96281B' },
      { n: 'Climate Change & Energy (DCCEEW)', v: 85.0, sub: '17% s47C · 12% s47G', col: '#96281B' },
      { n: 'ARENA (Renewable Energy)', v: 83.3, sub: '19% heavy', col: '#C85A32' },
      { n: 'Agriculture, Fisheries & Forestry', v: 83.3, sub: '10% s47C', col: '#C85A32' },
      { n: 'Foreign Affairs & Trade (DFAT)', v: 78.3, sub: '35% s33 sec · 25% hvy', col: '#C85A32' },
      { n: 'Department of the Treasury', v: 76.7, sub: '20% heavy', col: '#B07D2B' },
      { n: 'Department of Defence', v: 75.0, sub: '15% s33 sec', col: '#B07D2B' },
      { n: 'ANAO (Audit Office)', v: 73.3, sub: '10% s34 Cab · 30% hvy', col: '#132A4A' },
      { n: '29-Agency Corpus Average', v: 55.6, sub: 's22 41.5% · s47F 21.5%', col: '#3B6E8C' },
    ];
    const W = 760, H = 318, l = 236, r = 152, t = 22, rh = 27;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Share of released federal FOI PDFs citing statutory exemptions by Commonwealth agency">`;
    ags.forEach((d, i) => {
      const y = t + i * rh;
      const w = (d.v / 100) * pw;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.3" font-weight="${i < 3 || i === 5 || i === 9 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="16" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="${d.col}">${d.v.toFixed(1)}% (${d.sub})</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Stratified full-text audit of 1,720 deduplicated federal FOI disclosure PDFs across 29 agencies (18,077-PDF archive) + Qwen2.5-7B GPU audit.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Which Commonwealth Agencies Black Out the Most Inside Released FOI PDFs?</h3><p class="figure-sub">Even on public disclosure logs, 55.6% of federal PDFs cite statutory FOI Act 1982 exemptions — rising to 90.0% at Industry, 85.0% at DCCEEW, and 35.0% s33 national-security citations at DFAT.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: FOI Commons 18,077-PDF Archive · Qwen2.5-7B GPU ($0 API)</span><span><a href="/foi/#foi-pdfs">Explore all 29 agencies &amp; 212 GPU disclosures &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'lobbyists-top-firms') {
    const firms = [
      { n: 'Barton Deakin (NSW)', c: 293, sub: '22 donors A$6.0M · 170 mtgs', col: '#96281B' },
      { n: 'PremierState (NSW)', c: 265, sub: '37 donors A$4.9M · 198 mtgs', col: '#96281B' },
      { n: 'GRACosway (NSW+VIC)', c: 233, sub: '81 lobbyists · 98 mtgs', col: '#132A4A' },
      { n: 'PremierNational (NSW+VIC)', c: 224, sub: '33 donors A$4.1M · 174 mtgs', col: '#C85A32' },
      { n: 'Envoy Public Affairs (NSW+VIC)', c: 188, sub: '32 donors A$5.1M · 99 mtgs', col: '#C85A32' },
      { n: 'Chikarovski & Assoc (NSW+VIC)', c: 179, sub: '15 lobbyists · 26 mtgs', col: '#3B6E8C' },
      { n: 'SEC Newgate (NSW)', c: 175, sub: '56 lobbyists · 101 mtgs', col: '#132A4A' },
      { n: 'Cornerstone Group (NSW)', c: 138, sub: '30 lobbyists · 57 mtgs', col: '#3B6E8C' },
      { n: 'Hawker Britton Group (NSW)', c: 114, sub: '12 donors A$1.6M · 67 mtgs', col: '#B07D2B' },
    ];
    const W = 760, H = 294, l = 224, r = 178, t = 22, rh = 28;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Australia largest registered lobbying firms by client roster and cabinet access">`;
    firms.forEach((d, i) => {
      const y = t + i * rh;
      const w = (d.c / 310) * pw;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.3" font-weight="${i < 5 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="16" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.4" font-weight="700" fill="${d.col}">${d.c} (${d.sub})</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Official NSW Electoral Commission + Victorian Register of Lobbyists (501 firms, 4,666 unique clients) × AEC 6-yr returns × NSW/QLD diaries.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Australia’s Largest Registered Lobbying Firms by Client Roster &amp; Cabinet Access</h3><p class="figure-sub">Barton Deakin (293 clients, A$6.0M client donations) and PremierState (265 clients, 198 Cabinet meetings) lead Australia’s third-party influence network.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: NSW Electoral Commission · VIC Lobbyists Register · AEC · NSW/QLD Diaries</span><span><a href="/spend/#lobbyists">Explore all 501 firms &amp; 103 Triple-Crown clients &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'lobbyists-triple-crown') {
    const clients = [
      { n: 'Santos Limited (4 firms)', m: 21, sub: 'A$660k AEC · 5 NSW / 16 QLD', col: '#96281B' },
      { n: 'JBS Australia (1 firm)', m: 21, sub: 'A$210k AEC · 13 NSW / 8 QLD', col: '#96281B' },
      { n: 'Airbnb (1 firm)', m: 17, sub: 'A$60k AEC · 16 NSW / 1 QLD', col: '#C85A32' },
      { n: 'Origin Energy (2 firms)', m: 17, sub: 'A$10k AEC · 14 NSW / 3 QLD', col: '#C85A32' },
      { n: 'Sportsbet (7 firms!)', m: 14, sub: 'A$760k AEC · 1 NSW / 13 QLD', col: '#96281B' },
      { n: 'Macquarie Tech Group (1)', m: 14, sub: 'A$320k AEC · 0 NSW / 14 QLD', col: '#132A4A' },
      { n: 'FCAI Automotive (4 firms)', m: 13, sub: 'A$210k AEC · 13 NSW / 0 QLD', col: '#132A4A' },
      { n: 'The Lottery Corp (1 firm)', m: 13, sub: 'A$180k AEC · 1 NSW / 12 QLD', col: '#B07D2B' },
      { n: 'Aust. Energy Producers (1)', m: 13, sub: 'A$180k AEC · 2 NSW / 11 QLD', col: '#B07D2B' },
    ];
    const W = 760, H = 294, l = 204, r = 192, t = 22, rh = 28;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Top Triple-Crown corporate clients hiring lobbyists, donating to AEC parties, and meeting Cabinet Ministers">`;
    clients.forEach((d, i) => {
      const y = t + i * rh;
      const w = (d.m / 23) * pw;
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.3" font-weight="${i === 0 || i === 4 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="16" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.4" font-weight="700" fill="${d.col}">${d.m} mtgs (${d.sub})</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">103 Triple-Crown organisations simultaneously hire registered lobbyists, donate to AEC parties, and hold NSW/QLD Cabinet meetings.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Top “Triple-Crown” Clients: Registered Lobbyists + AEC Donations + Cabinet Meetings</h3><p class="figure-sub">Santos (4 firms, A$660k, 21 meetings) and Sportsbet (7 firms, A$760k, 14 meetings) exemplify Australia’s multi-channel influence loop.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Strict canonical corporate name join · 2025–26 diaries &amp; 6-yr AEC receipts</span><span><a href="/spend/#lobbyists">Filter all 103 Triple-Crown players &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'edge-malaria-recovery') {
    const doms = [
      { n: 'Clean Reference Lab', std: 97.04, da: 96.90, conf: 99.22, cov: '88.8% auto' },
      { n: 'Unseen Giemsa Stain Shift', std: 95.68, da: 96.73, conf: 99.23, cov: '87.6% auto' },
      { n: 'Cheap Rural Android Phone', std: 69.85, da: 93.65, conf: 98.96, cov: '73.0% auto' },
      { n: 'Harsh Field Blur + Stain', std: 51.89, da: 86.43, conf: 97.27, cov: '61.9% auto' },
    ];
    const W = 760, H = 266, l = 192, r = 112, t = 28, rh = 52;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Rural clinic malaria AI accuracy: clean-trained baseline vs 1.61MB domain-adapted vs Split Conformal safety valve">`;
    svg += `<text x="${l}" y="15" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="var(--ink)">CORAL = LAB BASELINE · NAVY = 1.61 MB ADAPTED · GREEN = CONFORMAL AUTO-READ</text>`;
    doms.forEach((d, i) => {
      const y = t + i * rh;
      svg += `<text x="${l - 10}" y="${y + 22}" text-anchor="end" font-family="var(--font-ui)" font-size="9.5" font-weight="${i >= 2 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      const w1 = (d.std / 100) * pw;
      const w2 = (d.da / 100) * pw;
      const w3 = (d.conf / 100) * pw;
      svg += `<rect x="${l}" y="${y + 2}" width="${w1.toFixed(1)}" height="11" fill="#C85A32" opacity="0.88"/>`;
      svg += `<text x="${(l + w1 + 5).toFixed(1)}" y="${y + 11}" font-family="var(--font-meta)" font-size="8.2" font-weight="700" fill="#C85A32">${d.std.toFixed(1)}%</text>`;
      svg += `<rect x="${l}" y="${y + 15}" width="${w2.toFixed(1)}" height="11" fill="#132A4A" opacity="0.92"/>`;
      svg += `<text x="${(l + w2 + 5).toFixed(1)}" y="${y + 24}" font-family="var(--font-meta)" font-size="8.2" font-weight="700" fill="#132A4A">${d.da.toFixed(1)}%</text>`;
      svg += `<rect x="${l}" y="${y + 28}" width="${w3.toFixed(1)}" height="11" fill="#1F6B4E" opacity="0.94"/>`;
      svg += `<text x="${(l + w3 + 5).toFixed(1)}" y="${y + 37}" font-family="var(--font-meta)" font-size="8.2" font-weight="700" fill="#1F6B4E">${d.conf.toFixed(1)}% (${d.cov})</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">n=5,512 held-out NIH malaria blood smears. 1.61 MB INT8 ONNX runs 100 cells in 1.15s on 1 CPU thread (zero internet).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Why Clean-Lab AI Fails in Rural Clinics — and How Domain Adaptation + Abstention Fixes It</h3><p class="figure-sub">Baseline collapses from 97.0% to 51.9% on harsh field smears; our 1.61 MB stain+phone model recovers +34.5 pp and Split Conformal sustains 97.3%–99.2% safe auto-read accuracy.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: impactverse Edge Malaria M3 (NIH 27,558 smears · ONNX INT8 CPU benchmark)</span><span><a href="/impact/#malaria-edge">Try the interactive clinic safety simulator &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'companies-zero-tax-power') {
    const corps = [
      { n: 'IAG Insurance (4/7 regs)', v: 17.78, sub: 'A$17.8B inc · A$0 tax · A$321k AEC · 6m', col: '#C85A32' },
      { n: 'EnergyAustralia (4/7 regs)', v: 7.49, sub: 'A$7.49B inc · A$0 tax · 17.6Mt CO₂ · 5m', col: '#96281B' },
      { n: 'Santos Limited (6/7 regs!)', v: 5.12, sub: 'A$5.12B inc · A$0 tax · 2.8Mt · A$18M gr · 21m', col: '#96281B' },
      { n: 'Mineral Resources (4/7)', v: 4.81, sub: 'A$4.81B inc · A$0 tax · 0.7Mt · A$647k AEC', col: '#C85A32' },
      { n: 'Transurban Holdings (4/7)', v: 2.86, sub: 'A$2.86B inc · A$0 tax · A$258k AEC · 20m', col: '#B07D2B' },
      { n: 'Tabcorp Holdings (4/7)', v: 2.26, sub: 'A$2.26B inc · A$0 tax · A$549k · 3L · 6m', col: '#132A4A' },
      { n: 'Lion Pty Ltd (5/7 regs)', v: 2.02, sub: 'A$2.02B inc · A$0 tax · A$355k · 3L · 5m', col: '#132A4A' },
      { n: 'Star Entertainment (5/7)', v: 1.38, sub: 'A$1.38B inc · A$0 tax · A$192k · 5L · 8m', col: '#3B6E8C' },
      { n: 'Queensland Alumina (Grants)', v: 0.93, sub: 'A$0.93B inc · A$0 tax · A$103.4M Grants!', col: '#96281B' },
    ];
    const W = 760, H = 294, l = 198, r = 248, t = 22, rh = 28;
    const pw = W - l - r;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Zero-tax Australian corporations connected across carbon, federal grants, donations, lobbyists, and Cabinet diaries">`;
    corps.forEach((d, i) => {
      const y = t + i * rh;
      const w = Math.max(8, (d.v / 18.5) * pw);
      svg += `<text x="${l - 10}" y="${y + 14}" text-anchor="end" font-family="var(--font-ui)" font-size="9.2" font-weight="${i === 1 || i === 2 || i === 8 ? '700' : '500'}" fill="var(--ink)">${d.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w.toFixed(1)}" height="16" fill="${d.col}" opacity="0.92"/>`;
      svg += `<text x="${(l + w + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.2" font-weight="700" fill="${d.col}">${d.sub}</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Exact 11-digit ABN &amp; canonical join across ATO FY25, NGER FY25, GrantConnect 25-26, AusTender, AEC 6-yr, Lobbyists &amp; Diaries.</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">Inside Australia’s Zero-Tax Corporate Power Footprint (FY 2024–25)</h3><p class="figure-sub">Across 4,267 ATO entities, 1,140 paid A$0 corporate income tax on A$626.8B income — including 97 major carbon emitters (93.2 Mt), 103 politically active firms, and 26 federal grant/contract recipients.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Sources: ATO FY25 · NGER FY25 · GrantConnect · AusTender · AEC · Lobbyists &amp; Diaries</span><span><a href="/companies/">Search all 524 connected corporations &rarr;</a></span></div></figure>`;
  }

  if (kind === 'chart' && id === 'senate-inquiries-gap') {
    const groups = [
      { n: 'Industry Peak Bodies (n=23)', anti: 30.4, self: 17.4, col: '#96281B' },
      { n: 'Corporations (n=13)', anti: 15.4, self: 30.8, col: '#C85A32' },
      { n: 'Citizens / Small Farms (n=51)', anti: 13.7, self: 5.9, col: '#B07D2B' },
      { n: 'Gov / Regulators (n=23)', anti: 8.7, self: 8.7, col: '#3B6E8C' },
      { n: 'Academics / Experts (n=27)', anti: 3.7, self: 0.0, col: '#132A4A' },
      { n: 'Charities / NGOs (n=48)', anti: 0.0, self: 0.0, col: '#1F6B4E' },
      { n: 'Unions (n=6)', anti: 0.0, self: 0.0, col: '#1F6B4E' },
    ];
    const W = 760, H = 278, l = 216, mid = 468, t = 28, rh = 32;
    const lw = 186, rw = 192;
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="191 Australian Parliamentary Inquiry submissions: Anti-Regulation vs Commercial Self-Interest by submitter type">`;
    svg += `<text x="${l}" y="16" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="#96281B">ANTI-REGULATION (%)</text>`;
    svg += `<text x="${mid + 20}" y="16" font-family="var(--font-meta)" font-size="8.8" font-weight="700" fill="#C85A32">COMMERCIAL SELF-INTEREST (%)</text>`;
    groups.forEach((r, i) => {
      const y = t + i * rh;
      const w1 = Math.max(3, (r.anti / 35) * lw);
      const w2 = Math.max(3, (r.self / 35) * rw);
      svg += `<text x="${l - 10}" y="${y + 15}" text-anchor="end" font-family="var(--font-ui)" font-size="9.3" font-weight="${i <= 1 || i >= 5 ? '700' : '500'}" fill="var(--ink)">${r.n}</text>`;
      svg += `<rect x="${l}" y="${y + 3}" width="${w1.toFixed(1)}" height="16" fill="${r.anti >= 15 ? '#96281B' : r.anti === 0 ? '#1F6B4E' : '#B07D2B'}" opacity="0.92"/>`;
      svg += `<text x="${(l + w1 + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="${r.anti >= 15 ? '#96281B' : '#1F6B4E'}">${r.anti.toFixed(1)}%</text>`;
      svg += `<rect x="${mid + 20}" y="${y + 3}" width="${w2.toFixed(1)}" height="16" fill="${r.self >= 15 ? '#C85A32' : r.self === 0 ? '#1F6B4E' : '#3B6E8C'}" opacity="0.90"/>`;
      svg += `<text x="${(mid + 20 + w2 + 6).toFixed(1)}" y="${y + 14}" font-family="var(--font-meta)" font-size="8.6" font-weight="700" fill="${r.self >= 15 ? '#C85A32' : '#1F6B4E'}">${r.self.toFixed(1)}%</text>`;
    });
    svg += `<text x="12" y="${H - 6}" font-family="var(--font-meta)" font-size="8.5" fill="var(--ink-muted)">Full-text Qwen2.5-7B GPU audit of 191 official APH submissions across 10 inquiries (99.5% valid JSON, $0 API cost).</text></svg>`;
    return `<figure class="figure-block dispatch-figure"><figcaption class="figure-head"><h3 class="figure-title">3.8× Anti-Regulation &amp; 6.9× Commercial Self-Interest Gap in Parliamentary Inquiries</h3><p class="figure-sub">Industry Peak Bodies (30.4% anti-reg) and Corporations (30.8% self-interest) drive deregulation pushback, while Charities/NGOs (n=48) and Unions (n=6) are 100% Pro-Reform.</p></figcaption><div class="figure-svg-wrap">${svg}</div><div class="figure-foot"><span>Source: Parliament of Australia (aph.gov.au, 10 inquiries · n=191) · Qwen2.5-7B GPU</span><span><a href="/spend/#inquiries">Search all 191 official PDFs &rarr;</a></span></div></figure>`;
  }

  return '';
}

function mdToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let inList = false;
  let inTable = false;
  let tableRows = [];

  const inline = (s) =>
    escHtml(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  const flushList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  const flushTable = () => {
    if (!inTable || !tableRows.length) return;
    const parseCells = (row) =>
      row
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());
    const headers = parseCells(tableRows[0]);
    const bodyStart = tableRows.length > 1 && /^[\s|:-]+$/.test(tableRows[1]) ? 2 : 1;
    const bodyRows = tableRows.slice(bodyStart).map(parseCells);
    out.push(
      `<div class="table-wrap dispatch-table-wrap"><table class="almanac-table"><thead><tr>${headers
        .map((h) => `<th>${inline(h)}</th>`)
        .join('')}</tr></thead><tbody>${bodyRows
        .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`
    );
    inTable = false;
    tableRows = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      flushTable();
      continue;
    }
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushList();
      inTable = true;
      tableRows.push(trimmed);
      continue;
    }
    flushTable();

    const embedMatch = trimmed.match(/^\{\{(map|chart|calc):([a-z0-9-]+)\}\}$/);
    if (embedMatch) {
      flushList();
      flushTable();
      out.push(renderDispatchEmbed(embedMatch[1], embedMatch[2]));
      continue;
    }

    if (trimmed === '---') {
      flushList();
      out.push('<hr style="border:0;border-top:1px solid var(--rule);margin:1.75rem 0;">');
    } else if (trimmed.startsWith('## ')) {
      flushList();
      out.push(`<h2>${inline(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith('### ')) {
      flushList();
      out.push(`<h3>${inline(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith('> ')) {
      flushList();
      out.push(`<blockquote class="dispatch-callout">${inline(trimmed.slice(2))}</blockquote>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${inline(trimmed.replace(/^[-*]\s+/, ''))}</li>`);
    } else {
      flushList();
      out.push(`<p>${inline(trimmed)}</p>`);
    }
  }
  flushList();
  flushTable();
  return out.join('\n');
}

function buildDispatches() {
  if (!fs.existsSync(DISPATCHES_DIR)) return [];
  const preferredOrder = [
    'global-anaemia-road-safety-mental-health-desert-2026.md',
    'global-lead-paint-tobacco-tax-hypertension-2026.md',
    'global-cookstove-smoke-wash-ors-sepsis-2026.md',
    'global-hpv-drowning-rabies-preventable-killers-2026.md',
    'global-three-pennies-a-life-policy-blind-spots-2026.md',
    'australia-pokies-poverty-tax-seifa-donors-2026.md',
    'nhmrc-medical-research-vs-disease-burden-2026.md',
    'australia-parliament-inquiries-submissions-gpu-audit-2026.md',
    'australia-follow-the-dollar-corporate-power-dossier-2026.md',
    'rural-clinic-edge-malaria-phone-ai-conformal-2026.md',
    'australia-lobbyists-influence-graph-donors-diaries-2026.md',
    'australia-18000-federal-foi-pdfs-secrecy-audit-2026.md',
    'australia-federal-grants-marginal-electorates-2026.md',
    'australia-150-electorates-heat-canopy-welfare-atlas-2026.md',
    'global-health-rcts-rob2-shrinkage-audit-2026.md',
    'global-zero-dose-vaccines-allocation-map-2026.md',
    'qld-vs-nsw-ministerial-diaries-donors-2026.md',
    'australia-migration-population-reshuffle-2026.md',
    'australia-universities-international-attrition-pay-2026.md',
    'australia-coal-pollution-mortality-trajectory-2018-2025.md',
    'australia-childcare-fees-cap-trap-2026.md',
    'global-malaria-aid-5km-allocation-map-2026.md',
    'australia-aged-care-homes-pollution-bans-2026.md',
    'nsw-ministerial-diaries-donors-2026.md',
    'services-australia-centrelink-wait-backlog-2026.md',
    'australia-private-health-insurance-gaps-apra-2026.md',
    'australia-farmed-animals-moral-weight-qlar-2026.md',
    'nsw-planning-panels-lec-appeals-2026.md',
    'australia-floodplain-climate-uninsurability-atlas-2026.md',
    'australia-solar-battery-rebate-divide-2026.md',
    'australian-do-good-playbook-qlar-2026.md',
    'australia-corporate-carbon-tax-global-footprint-2025.md',
    'australia-road-trauma-vision-zero-2026.md',
    'australia-in-global-perspective-world-bank.md',
    'australia-family-violence-disadvantage-2026.md',
    'dss-welfare-rent-assistance-pokies-sep2026.md',
    'australia-wellbeing-inequality-atlas-seifa.md',
    'asic-construction-insolvencies-housing.md',
    'australia-schools-pollution-segregation-2026.md',
    'pbs-drug-spending-qlar-fy26.md',
    'council-squeeze-two-speed-australia.md',
    'federal-mp-expenses-ipea-fy26.md',
    'victoria-pokies-losses-venues.md',
    'ndis-plan-budgets-thin-markets.md',
    'dfat-aid-projects-iati-audit.md',
    'accountability-triangle-donors-contracts-tax.md',
    'medicare-bulk-billing-one-year.md',
    'nsw-schools-industrial-pollution.md',
    'australia-charity-tax-subsidy.md',
    'australia-charity-giving-acnc.md',
    'australia-aid-vs-health-qlar.md',
    'nsw-rent-surge-bond-claims.md',
    'industrial-pollution-deaths.md',
    'hospitals-pollution-corridors.md',
    'nsw-housing-hospital-crunch.md',
  ];
  const allFiles = fs.readdirSync(DISPATCHES_DIR).filter((f) => f.endsWith('.md'));
  const files = [
    ...preferredOrder.filter((f) => allFiles.includes(f)),
    ...allFiles.filter((f) => !preferredOrder.includes(f)).sort(),
  ];

  const items = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(DISPATCHES_DIR, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const slug = meta.slug || file.replace(/\.md$/, '');
    items.push({ slug, meta, body });
  }

  // Render individual dispatch essay pages
  for (const d of items) {
    const m = d.meta;
    const kpis = [1, 2, 3, 4]
      .filter((n) => m[`kpi${n}_k`] && m[`kpi${n}_v`])
      .map(
        (n) => `<div class="stat-cell">
          <div class="stat-k">${escHtml(m[`kpi${n}_k`])}</div>
          <div class="stat-v${n === 1 ? ' is-bad' : n === 4 ? ' is-accent' : ''}">${escHtml(m[`kpi${n}_v`])}</div>
          <div class="stat-sub">${escHtml(m[`kpi${n}_sub`] || '')}</div>
        </div>`
      )
      .join('');

    const others = items
      .filter((x) => x.slug !== d.slug)
      .map(
        (x) => `<a class="index-entry" href="/dispatches/${escHtml(x.slug)}/">
          <div class="index-meta"><span>${escHtml(x.meta.kicker || 'Dispatch')}</span><span>${escHtml(x.meta.read_time || '')}</span></div>
          <span class="index-title">${escHtml(x.meta.title)}</span>
          <p class="index-dek">${escHtml(x.meta.subtitle || '')}</p>
        </a>`
      )
      .join('');

    const essayBody = `
      <div class="wrap desk-main">
        <header class="ql-wip-cover ${escHtml(m.theme || 'theme-environment')}">
          <div class="ql-wip-art">
            <img src="${escHtml(m.banner || '/assets/home-cover-banner.jpg')}" alt="${escHtml(m.title)}" fetchpriority="high">
          </div>
          <div class="ql-wip-plate">
            <h1>${escHtml(m.title)}</h1>
            <p class="ql-wip-byline"><strong>${escHtml(m.kicker || 'Public Figures Dispatch')}</strong> &nbsp;·&nbsp; ${escHtml(m.date || '')} &nbsp;·&nbsp; ${escHtml(m.read_time || '5 min read')} &nbsp;·&nbsp; By Pete Owen</p>
            <hr class="ql-wip-rule">
            <p class="ql-wip-dek">${escHtml(m.subtitle || '')}</p>
            <hr class="ql-wip-rule">
            <div class="ql-wip-foot">
              <span class="ql-wip-sources">Sources: ${escHtml(m.sources || 'Australian public records')}</span>
              <div class="ql-wip-actions">
                ${m.cta_href ? `<a class="ql-wip-btn" href="${escHtml(m.cta_href)}">${escHtml(m.cta_label || 'Explore Live Data')} &rarr;</a>` : ''}
                <a class="ql-wip-btn ql-wip-btn-ghost" href="/dispatches/">All Dispatches</a>
              </div>
            </div>
          </div>
        </header>

        ${kpis ? `<section class="stat-ledger" aria-label="Dispatch headline figures">${kpis}</section>` : ''}

        <article class="dispatch-article">
          <div class="dispatch-prose">
            ${mdToHtml(d.body)}
          </div>

          <aside class="dispatch-cta-band">
            <div>
              <div class="finding-k">Inspect the Underlying Primary Data</div>
              <p style="margin:0.25rem 0 0;color:var(--ink-soft);">Every table, map, and statistic in this dispatch updates automatically from primary government feeds on Public Figures.</p>
            </div>
            ${m.cta_href ? `<a class="ql-wip-btn" href="${escHtml(m.cta_href)}">${escHtml(m.cta_label || 'Open Interactive Desk')} &rarr;</a>` : ''}
          </aside>

          <section class="dispatch-more" aria-label="More Public Figures Dispatches">
            <div class="section-rule-head" style="margin-top:2rem;">
              <h2>More Public Figures Dispatches</h2>
              <a href="/dispatches/" style="color:var(--ink);font-weight:600;text-decoration:none;">View all &rarr;</a>
            </div>
            <div class="dispatch-more-grid">${others}</div>
          </section>
        </article>
      </div>`;

    const needsMap = /\{\{map:[a-z0-9-]+\}\}/.test(d.body);
    const needsCalc = /\{\{calc:[a-z0-9-]+\}\}/.test(d.body);
    const needsLiveChart = /\{\{chart:(nsw-crunch-scatter|aus-aid-simulator)\}\}/.test(d.body);
    writeOut(
      `dispatches/${d.slug}/index.html`,
      renderPage({
        title: m.title,
        description: m.subtitle || m.title,
        canonicalPath: `/dispatches/${d.slug}/`,
        navKey: 'dispatches',
        body: essayBody,
        script: needsMap || needsLiveChart ? 'dispatch-visuals.js' : null,
        extraHead: needsMap ? '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css?v=1">' : '',
        extraBodyEnd:
          (needsMap ? '<script src="/vendor/leaflet/leaflet.js?v=1"></script>' : '') +
          (needsCalc ? `<script type="module" src="/js/impact-calc.js?v=${ASSET_V}"></script>` : ''),
      })
    );
  }

  // Render /dispatches/ index page
  const lead = items[0];
  const leadHtml = lead
    ? `<header class="ql-wip-cover ${escHtml(lead.meta.theme || 'theme-environment')}">
        <a href="/dispatches/${escHtml(lead.slug)}/" class="ql-wip-art" style="display:block;text-decoration:none;">
          <img src="${escHtml(lead.meta.banner || '/assets/home-cover-banner.jpg')}" alt="${escHtml(lead.meta.title)}" fetchpriority="high">
        </a>
        <div class="ql-wip-plate">
          <h1><a href="/dispatches/${escHtml(lead.slug)}/" style="color:inherit;text-decoration:none;">${escHtml(lead.meta.title)}</a></h1>
          <p class="ql-wip-byline"><strong>Lead Investigation · ${escHtml(lead.meta.kicker || '')}</strong> &nbsp;·&nbsp; ${escHtml(lead.meta.date || '')} &nbsp;·&nbsp; ${escHtml(lead.meta.read_time || '')}</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">${escHtml(lead.meta.subtitle || '')}</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: ${escHtml(lead.meta.sources || '')}</span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="/dispatches/${escHtml(lead.slug)}/">Read Full Investigation &rarr;</a>
              ${lead.meta.cta_href ? `<a class="ql-wip-btn ql-wip-btn-ghost" href="${escHtml(lead.meta.cta_href)}">Open Live Map</a>` : ''}
            </div>
          </div>
        </div>
      </header>`
    : '';

  const cardsHtml = items
    .map(
      (d) => `<article class="desk-col">
        <a href="/dispatches/${escHtml(d.slug)}/" class="plate-wrap">
          <img class="plate-img" src="${escHtml(d.meta.card_img || d.meta.banner)}" alt="${escHtml(d.meta.title)}" loading="lazy">
        </a>
        <span class="kicker">${escHtml(d.meta.kicker || 'Dispatch')}</span>
        <h3><a href="/dispatches/${escHtml(d.slug)}/">${escHtml(d.meta.title)}</a></h3>
        <p>${escHtml(d.meta.subtitle || '')}</p>
        <div class="desk-foot"><span>${escHtml(d.meta.date || '')} · ${escHtml(d.meta.read_time || '')}</span><strong>Read dispatch &rarr;</strong></div>
      </article>`
    )
    .join('\n');

  writeOut(
    'dispatches/index.html',
    renderPage({
      title: 'Dispatches & Investigations',
      description: 'Original Australian public-data investigations from Public Figures: industrial air-pollution mortality, public hospitals in pollution corridors, and NSW housing vs hospital capacity.',
      canonicalPath: '/dispatches/',
      navKey: 'dispatches',
      body: `<div class="wrap desk-main">
        ${leadHtml}
        <div class="section-rule-head" style="margin-top:2rem;">
          <h2>All Published Dispatches (${items.length})</h2>
          <span>Reproducible methods · Primary government sources · Honest caveats</span>
        </div>
        <section class="desk-trio">${cardsHtml}</section>
      </div>`,
    })
  );

  return items;
}

function buildDrafts() {
  if (!INCLUDE_DRAFTS || !fs.existsSync(DRAFTS_DIR)) return 0;
  const files = fs.readdirSync(DRAFTS_DIR).filter((f) => f.endsWith('.md')).sort();
  const items = [];
  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    const { meta, body } = parseFrontmatter(fs.readFileSync(path.join(DRAFTS_DIR, file), 'utf8'));
    const title = meta.title || slug;
    const dek = meta.description || 'Unpublished working notes (bullet findings & caveats — Pete writes all final prose).';
    const date = meta.date || '';
    items.push({ slug, title, dek, date, desk: meta.desk || 'Working Notes' });

    const pageBody = `
      <div class="wrap prose-main">
        <header class="prose-head">
          <span class="kicker kicker-brass">DRAFT WORKING NOTES · UNPUBLISHED · ${escHtml(meta.desk || '')}</span>
          <h1>${escHtml(title)}</h1>
          <p class="prose-standfirst">${escHtml(dek)}</p>
        </header>
        <div class="prose-body">
          ${mdToHtml(body)}
        </div>
      </div>`;

    writeOut(
      `drafts/${slug}/index.html`,
      renderPage({
        title: `[Draft] ${title}`,
        description: dek,
        canonicalPath: `/drafts/${slug}/`,
        navKey: 'drafts',
        body: pageBody,
        noindex: true,
      })
    );
  }

  const listHtml = items.length
    ? items
        .map(
          (d) => `<a class="index-entry" href="/drafts/${escHtml(d.slug)}/">
            <div class="index-meta"><span>${escHtml(d.desk)}</span><span>${escHtml(d.date)}</span></div>
            <span class="index-title">${escHtml(d.title)}</span>
            <p class="index-dek">${escHtml(d.dek)}</p>
          </a>`
        )
        .join('\n')
    : '<p class="desk-status">No working notes in content/drafts/ yet.</p>';

  writeOut(
    'drafts/index.html',
    renderPage({
      title: 'Working Notes (Dev Only)',
      description: 'Unpublished research bullet notes for Pete — excluded from production builds.',
      canonicalPath: '/drafts/',
      navKey: 'drafts',
      body: `<div class="wrap prose-main">
        <header class="prose-head">
          <span class="kicker kicker-brass">DEV PREVIEW ONLY · EXCLUDED FROM PUBLICFIGURES.COM.AU</span>
          <h1>Working Notes &amp; Story Ideas</h1>
          <p class="prose-standfirst">Structured bullet findings, verified stats, and caveats for Pete to turn into essays in his own voice. Never shipped to production.</p>
        </header>
        <div style="max-inline-size:46rem">${listHtml}</div>
      </div>`,
      noindex: true,
    })
  );
  return items.length;
}

/* ── MAIN BUILD ── */
const t0 = performance.now();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const CROSSLINKS_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-crosslinks">
        <div class="ql-wip-art">
          <img src="/assets/desk-crosslinks-banner.jpg" alt="Woodcut editorial illustration linking an archival ledger, terraced house, hospital clocktower, and industrial smokestacks with dashed survey lines" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Cross-Dataset Australian Investigations</h1>
          <p class="ql-wip-byline"><strong>Desk 08 · Original Live Cross-Joins</strong> &nbsp;·&nbsp; Housing × Hospitals &nbsp;·&nbsp; Pollution × Hospitals &nbsp;·&nbsp; FOI × Blowouts &nbsp;·&nbsp; ATO Tax × Contractors</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Live, auto-updating joins across official government datasets that agencies publish in separate silos — computed directly from Public Figures’s primary AIHW, NSW OnlineDA, NPI, OAIC, AusTender, AEC, and 2024–25 ATO Corporate Tax feeds.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: AIHW · NSW OnlineDA · NPI · OAIC · AusTender · AEC · ATO 2024–25</span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#cl-tabs">Explore 4 Live Cross-Joins &darr;</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Cross-dataset headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Housing × ED Correlation</div>
          <div class="stat-v is-bad" id="kpi-cl-rho">—</div>
          <div class="stat-sub" id="kpi-cl-rho-sub">Loading NSW LHD join…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Hospitals Near Polluters</div>
          <div class="stat-v is-accent" id="kpi-cl-poll">—</div>
          <div class="stat-sub" id="kpi-cl-poll-sub">Loading 15 km spatial join…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Defence Overruns</div>
          <div class="stat-v is-bad" id="kpi-cl-def">—</div>
          <div class="stat-sub" id="kpi-cl-def-sub">Loading FOI × AusTender…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Agencies Cross-Matched</div>
          <div class="stat-v" id="kpi-cl-matched">—</div>
          <div class="stat-sub" id="kpi-cl-matched-sub">OAIC FOI × AusTender OCDS</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-crosslinks)" aria-label="Key cross-dataset findings">
        <div class="desk-findings-head">
          <h2>What the Cross-Joins Reveal</h2>
          <span>Computed live across 5 government APIs</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Growth Corridor Crunch</div><p class="finding-v" id="cl-find-1">Joining NSW councils to Local Health Districts…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Toxic Hospital Corridors</div><p class="finding-v" id="cl-find-2">Running Haversine spatial join (663 hospitals × 300 emitters)…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Secrecy × Blowouts Hotspot</div><p class="finding-v" id="cl-find-3">Joining OAIC FOI refusals to AusTender overruns…</p></div>
        </div>
      </section>

      <div class="desk-tabs" id="cl-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-crunch" data-tab="crunch">1. NSW Housing × Hospitals</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-poll" data-tab="pollution">2. Hospitals × Pollution</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-sec" data-tab="secrecy">3. FOI Secrecy × Blowouts</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-ato" data-tab="tax">4. ATO Corporate Tax (2024–25)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-schools" data-tab="schools">5. NSW Schools × Pollution (127)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-squeeze" data-tab="squeeze">6. Council Squeeze (409 LGAs)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-schools-national" data-tab="schools-national">7. All-Australia Schools 2026 (619)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-inequality" data-tab="inequality">8. 5-Pillar SEIFA Inequality Atlas</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-safety" data-tab="safety">9. Family Violence × Disadvantage (198)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-roads" data-tab="roads">10. Road Trauma × Vision Zero (480+)</button>
      </div>

      <div id="cl-status" class="desk-status"></div>

      <section id="panel-crunch" class="tab-panel" role="tabpanel">
        <div class="note-strip">
          <strong>Honest caveat:</strong> Metro hospitals also treat higher-acuity patients than regional towns, so housing approvals did not cause today’s ED waits. The policy insight is forward-looking: NSW is queuing tens of thousands of new households directly into hospital catchments already operating at 31–43% ED ≤4h.
        </div>
        <div class="figure-block">
          <h2 class="figure-title">NSW Housing Pipeline vs Local Health District Emergency Throughput</h2>
          <p class="figure-sub">Bubble area = annual LHD emergency presentations. Top-left quadrant flags high-growth catchments whose hospitals are already most overcrowded.</p>
          <div class="figure-svg-wrap" id="cl-crunch-svg"></div>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-crunch-table">
            <thead>
              <tr>
                <th data-sort="lhd" data-default-dir="asc" data-tip="Official NSW Health Local Health District mapped to its constituent councils.">NSW Local Health District</th>
                <th class="num" data-sort="approved" data-tip="New dwellings approved by constituent councils in the recent 60-day NSW OnlineDA window.">Approved (60d)</th>
                <th class="num" data-sort="backlog" data-tip="Proposed dwellings currently sitting in undecided council DA backlogs.">Backlog Homes</th>
                <th class="num" data-sort="pipeline" data-tip="Combined recent approvals + undecided backlog dwellings entering this hospital catchment.">Total Pipeline</th>
                <th class="num" data-sort="w_ed4" data-default-dir="asc" data-tip="Presentation-weighted share of emergency patients departing within 4 hours across all LHD public hospitals.">Weighted ED &le;4h</th>
                <th data-tip="Most overcrowded anchor hospital inside this Local Health District.">Most Stretched Hospital</th>
              </tr>
            </thead>
            <tbody id="cl-crunch-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-poll" class="tab-panel" role="tabpanel" hidden>
        <div class="view-toggle-bar" role="group" aria-label="Spatial join radius">
          <span class="view-toggle-lbl">Search Radius:</span>
          <button type="button" class="ctl-btn" data-radius="5" aria-pressed="false">Within 5 km</button>
          <button type="button" class="ctl-btn" data-radius="15" aria-pressed="true">Within 15 km</button>
          <button type="button" class="ctl-btn" data-radius="25" aria-pressed="false">Within 25 km</button>
          <span class="view-toggle-hint">Exact Haversine distance (663 public hospitals × Top 300 NPI facilities)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-poll-search" type="search" placeholder="Search hospital, state, or nearby emitter…">
          <select class="ctl-select" id="cl-poll-state" aria-label="Filter by state"><option value="">All states</option></select>
          <span class="ctl-count" id="cl-poll-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-poll-table">
            <thead>
              <tr>
                <th data-sort="hospital_name" data-default-dir="asc" data-tip="Public hospital and closest Top-300 NPI industrial facility within the selected radius.">Hospital &amp; Nearest Major Emitter</th>
                <th class="num" data-sort="ed_presentations" data-tip="Annual emergency department presentations at this public hospital.">ED Visits/yr</th>
                <th class="num" data-sort="pm25_t" data-tip="Combined annual PM2.5 fine particulate emissions (tonnes) from Top-300 industrial sites within radius.">PM2.5</th>
                <th class="num" data-sort="so2_t" data-tip="Combined annual sulfur dioxide emissions (tonnes) within radius.">SO&#8322;</th>
                <th class="num" data-sort="lead_kg" data-tip="Combined annual lead emissions (kg) within radius.">Lead</th>
                <th class="num" data-sort="benzene_kg" data-tip="Combined annual carcinogenic benzene emissions (kg) within radius.">Benzene</th>
                <th class="num" data-sort="arsenic_kg" data-tip="Combined annual carcinogenic arsenic emissions (kg) within radius.">Arsenic</th>
              </tr>
            </thead>
            <tbody id="cl-poll-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-sec" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Honest statistical finding:</strong> Across all 43 matched agencies, FOI refusal rate does <em>not</em> correlate linearly with overrun size (ρ = 0.00) because small regulators like ASIC refuse heavily despite tiny procurement budgets. Instead, risk concentrates sharply in top-right outliers led by <strong>Defence</strong> (72% of all federal blowouts, 69.5% YTD PI refusal) and <strong>Home Affairs</strong> (63.5% late decisions, #1 in Cabinet &amp; Deliberative secrecy).
        </div>
        <div class="view-toggle-bar" role="group" aria-label="FOI reporting period">
          <span class="view-toggle-lbl">FOI Period:</span>
          <button type="button" class="ctl-btn" data-sec-period="ytd" aria-pressed="true">FY 2025–26 Q1–Q3 YTD</button>
          <button type="button" class="ctl-btn" data-sec-period="full" aria-pressed="false">FY 2024–25 Full Year</button>
          <span class="view-toggle-hint">Bubble size = matched AEC political donor-contractors</span>
        </div>
        <div class="figure-block">
          <h2 class="figure-title">Accountability Quadrant — Public-Interest FOI Refusals vs AusTender Overruns</h2>
          <p class="figure-sub">Each dot is a Commonwealth agency matched across OAIC FOI statistics and AusTender OCDS contract amendments.</p>
          <div class="figure-svg-wrap" id="cl-secrecy-svg"></div>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-sec-search" type="search" placeholder="Search Commonwealth agency or top supplier…">
          <span class="ctl-count" id="cl-sec-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-sec-table">
            <thead>
              <tr>
                <th data-sort="agency" data-default-dir="asc" data-tip="Commonwealth agency matched across OAIC FOI scorecard and AusTender OCDS.">Commonwealth Agency &amp; Top Supplier</th>
                <th class="num" data-sort="overrun_aud" data-tip="Combined upward contract amendments in AusTender OCDS window.">Overruns</th>
                <th class="num" data-sort="ref_pct" data-tip="Share of decided public-interest FOI requests refused in full.">PI Refused %</th>
                <th class="num" data-sort="late_pct" data-tip="Share of FOI decisions finalised past statutory deadlines.">Late %</th>
                <th class="num" data-sort="s34_cab" data-tip="Section 34 Cabinet secrecy / Section 47C Deliberative exemptions cited (FY 2024–25).">Cab s34 / s47C</th>
                <th class="num" data-sort="donors" data-tip="Amended AusTender contractors for this agency matched to AEC political party donor returns.">AEC Donors</th>
              </tr>
            </thead>
            <tbody id="cl-sec-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-ato" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Important accounting context:</strong> Corporate income tax is levied on net taxable profit (30%), not gross revenue — companies with major capital write-offs, prior-year losses, or low margins can legally record A$0 tax payable in a given year. Below are exact ABN matches to AusTender federal contractors and canonical matches to Top-300 NPI industrial polluters from the official <strong>ATO 2024–25 Report of Entity Tax Information</strong> (4,298 corporations ≥ A$100M income; 1,149 / 26.7% recorded A$0 tax payable).
        </div>
        <div class="view-toggle-bar" role="group" aria-label="ATO corporate tax cross-link view">
          <span class="view-toggle-lbl">Dataset View:</span>
          <button type="button" class="ctl-btn" data-atoview="polluters" aria-pressed="true">ATO × Top Polluters (42)</button>
          <button type="button" class="ctl-btn" data-atoview="contractors" aria-pressed="false">ATO × AusTender Contractors (28)</button>
          <button type="button" class="ctl-btn" data-atoview="zero" aria-pressed="false">Largest A$0-Tax Entities (250)</button>
          <button type="button" class="ctl-btn" data-atoview="top" aria-pressed="false">Top Corporate Taxpayers (150)</button>
          <span class="view-toggle-hint">Source: ATO 2024–25 Entity Tax &amp; PRRT (data.gov.au)</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-ato-search" type="search" placeholder="Search company, ABN, agency, or state…">
          <span class="ctl-count" id="cl-ato-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-ato-table">
            <thead id="cl-ato-thead"></thead>
            <tbody id="cl-ato-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-schools" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>NSW Public Schools × Top-300 Industrial Polluters (2,210 schools joined):</strong> <strong>42,564 students across 127 public schools</strong> sit within 10 km of a Top-300 NPI emitter (9,379 within 5 km · 80,878 within 15 km), and below-average ICSEA schools (&lt;1,000) face <strong>4.5×</strong> the exposure rate of advantaged schools (1,100+). Read <a href="/dispatches/nsw-schools-industrial-pollution/">Dispatch 08 &rarr;</a>
        </div>
        <div class="view-toggle-bar" role="group" aria-label="School pollution radius">
          <span class="view-toggle-lbl">Radius:</span>
          <button type="button" class="ctl-btn" data-sch-radius="5" aria-pressed="false">Within 5 km (31)</button>
          <button type="button" class="ctl-btn" data-sch-radius="10" aria-pressed="true">Within 10 km (127)</button>
          <button type="button" class="ctl-btn" data-sch-radius="15" aria-pressed="false">Within 15 km (230)</button>
          <span class="view-toggle-hint">NSW Education Master CSV × NPI 2024/25</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-sch-search" type="search" placeholder="Search school, suburb, LGA, or emitter…">
          <select class="ctl-select" id="cl-sch-lga" aria-label="Filter by LGA"><option value="">All LGAs</option></select>
          <span class="ctl-count" id="cl-sch-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-sch-table">
            <thead>
              <tr>
                <th data-sort="name" data-default-dir="asc" data-tip="NSW public school, suburb, LGA, and nearest Top-300 NPI industrial facility.">Public School &amp; Nearest Emitter</th>
                <th class="num" data-sort="enrol" data-tip="Latest annual full-time equivalent (FTE) student enrolments.">Students</th>
                <th class="num" data-sort="icsea" data-default-dir="asc" data-tip="ACARA Index of Community Socio-Educational Advantage (1,000 = Australian average; lower = greater disadvantage).">ICSEA</th>
                <th class="num" data-sort="min_km" data-default-dir="asc" data-tip="Exact Haversine distance (km) to the nearest Top-300 NPI industrial facility.">Dist.</th>
                <th class="num" data-sort="pm25" data-tip="Combined annual PM2.5 (tonnes) emitted by Top-300 NPI facilities within the active radius.">PM2.5 (t)</th>
                <th class="num" data-sort="so2" data-tip="Combined annual Sulphur Dioxide (SO₂, tonnes) emitted within the active radius.">SO&#8322; (t)</th>
                <th class="num" data-sort="tox" data-tip="Combined Lead (kg) and carcinogenic Benzene (kg) emitted within the active radius.">Lead / Benzene</th>
              </tr>
            </thead>
            <tbody id="cl-sch-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-squeeze" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Multi-Agency Council Cross-Join (409 Australian Councils):</strong> Links AIHW Medicare GP Bulk Billing (Oct 2026) × NDIA NDIS 5-Year Growth &amp; Service District Utilisation (Sep 2026) × VGCCC Victoria Pokies Losses (FY 2024–25). Read <a href="/dispatches/council-squeeze-two-speed-australia/">Dispatch 15 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Council Squeeze headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Joined Councils</div>
            <div class="stat-v is-accent" id="kpi-sq-n">—</div>
            <div class="stat-sub" id="kpi-sq-n-sub">Loading 409-council join…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Double Access Deserts</div>
            <div class="stat-v is-bad" id="kpi-sq-des">—</div>
            <div class="stat-sub" id="kpi-sq-des-sub">Low GP BB + low NDIS util</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">High-Growth Corridors</div>
            <div class="stat-v" id="kpi-sq-grw">—</div>
            <div class="stat-sub" id="kpi-sq-grw-sub">Outer suburbs surging +65–125%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">VIC Pokies × NDIS</div>
            <div class="stat-v is-bad" id="kpi-sq-rho">—</div>
            <div class="stat-sub" id="kpi-sq-rho-sub">Spearman rank correlation</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Council squeeze filter">
          <span class="view-toggle-lbl">Filter:</span>
          <button type="button" class="ctl-btn" data-sq-mode="all" aria-pressed="true">All 409 Joined Councils</button>
          <button type="button" class="ctl-btn" data-sq-mode="deserts" aria-pressed="false">Double Access Deserts (10)</button>
          <button type="button" class="ctl-btn" data-sq-mode="growth" aria-pressed="false">High-Growth Corridors (36)</button>
          <button type="button" class="ctl-btn" data-sq-mode="vic" aria-pressed="false">VIC Triple-Joined w/ Pokies (69)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-sq-search" type="search" placeholder="Search council, state, or district (e.g. Melton, Queanbeyan, Brimbank, Clarence)…">
          <span class="ctl-count" id="cl-sq-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-sq-table">
            <thead>
              <tr>
                <th data-sort="lga" data-default-dir="asc" data-tip="Local Government Area, state, empirical squeeze regime, and NDIS Service District.">Council, State &amp; Squeeze Regime</th>
                <th class="num" data-sort="bb_rate_pct" data-default-dir="asc" data-tip="AIHW GP Bulk Billing rate (Oct 2026).">GP Bulk Bill</th>
                <th class="num" data-sort="ndis_util_pct" data-default-dir="asc" data-tip="NDIS plan budget utilisation % for this council's Service District (Sep 2026).">NDIS Util %</th>
                <th class="num" data-sort="ndis_growth_5yr_pct" data-tip="5-year NDIS participant growth (Dec 2021 to Sep 2026).">NDIS 5y Grw</th>
                <th class="num" data-sort="ndis_participants" data-tip="Active NDIS participants as at 30 Sep 2026.">NDIS People</th>
                <th class="num" data-sort="pokies_loss_aud" data-tip="VGCCC FY 2024–25 pub &amp; club pokies losses (Victoria councils only).">VIC Pokies</th>
              </tr>
            </thead>
            <tbody id="cl-sq-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-schools-national" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>ACARA 2026 All-Australia Schools (9,784 Schools · 4.21M Students) × NPI Top-300 Polluters:</strong> <strong>245,612 students across 619 schools</strong> sit within 10 km of a Top-300 emitter (5.6× national ICSEA gap). Read <a href="/dispatches/australia-schools-pollution-segregation-2026/">Dispatch 17 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="All-Australia Schools 2026 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Students Within 10 km</div>
            <div class="stat-v is-bad" id="kpi-ns-exp">—</div>
            <div class="stat-sub" id="kpi-ns-exp-sub">Loading ACARA 2026 join…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">National ICSEA Gap</div>
            <div class="stat-v is-bad" id="kpi-ns-gap">—</div>
            <div class="stat-sub" id="kpi-ns-gap-sub">Disadvantaged vs advantaged rate</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Public Equity Load</div>
            <div class="stat-v is-accent" id="kpi-ns-gov">—</div>
            <div class="stat-sub" id="kpi-ns-gov-sub">Bottom-SEA share in Gov schools</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">National Universe</div>
            <div class="stat-v" id="kpi-ns-tot">—</div>
            <div class="stat-sub" id="kpi-ns-tot-sub">All AU schools audited</div>
          </div>
        </section>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-ns-search" type="search" placeholder="Search school, suburb, state, or polluter (e.g. Mount Isa, Port Pirie, Morwell, Collie)…">
          <select class="ctl-select" id="cl-ns-state" aria-label="Filter by state">
            <option value="ALL">All states</option>
            <option value="NSW">NSW</option><option value="VIC">VIC</option><option value="QLD">QLD</option>
            <option value="SA">SA</option><option value="WA">WA</option><option value="NT">NT</option><option value="TAS">TAS</option>
          </select>
          <select class="ctl-select" id="cl-ns-sector" aria-label="Filter by school sector">
            <option value="ALL">All sectors</option>
            <option value="Government">Government</option>
            <option value="Catholic">Catholic</option>
            <option value="Independent">Independent</option>
          </select>
          <span class="ctl-count" id="cl-ns-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-ns-table">
            <thead>
              <tr>
                <th data-sort="name" data-default-dir="asc" data-tip="ACARA 2026 school, sector, suburb, LGA, and nearest Top-300 NPI facility.">School, Sector &amp; Nearest Polluter</th>
                <th class="num" data-sort="enrol" data-tip="Total 2026 student enrolments (ACARA).">Students</th>
                <th class="num" data-sort="icsea" data-default-dir="asc" data-tip="ACARA 2026 ICSEA score (1,000 = Australian average; lower = greater disadvantage).">ICSEA</th>
                <th class="num" data-sort="nearest_km" data-default-dir="asc" data-tip="Haversine distance to the nearest Top-300 industrial polluter.">Nearest</th>
                <th class="num" data-sort="pm25_10km_t" data-tip="Combined annual PM2.5 (tonnes) emitted within 10 km.">PM2.5 (10km)</th>
                <th class="num" data-sort="lead_10km_kg" data-tip="Combined annual Lead (Pb) emitted within 10 km.">Lead (10km)</th>
              </tr>
            </thead>
            <tbody id="cl-ns-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-inequality" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australia’s Five-Pillar Socio-Economic Well-Being Inequality Atlas (ABS SEIFA 2021 IRSD Deciles 1–10):</strong> Compare how Australia’s poorest vs most advantaged communities fare across landlord bond confiscation, Victorian per-capita pokies losses, NDIS need &amp; thin-market utilisation, Medicare GP bulk billing, and industrial air-pollution mortality. Read <a href="/dispatches/australia-wellbeing-inequality-atlas-seifa/">Dispatch 19 &rarr;</a> or <a href="/local/">look up your own council &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="SEIFA Inequality Atlas headline metrics">
          <div class="stat-cell">
            <div class="stat-k">NSW Landlord Bonds</div>
            <div class="stat-v is-bad" id="kpi-in-bond">—</div>
            <div class="stat-sub" id="kpi-in-bond-sub">Loading SEIFA atlas…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">VIC Pokies / Resident</div>
            <div class="stat-v is-bad" id="kpi-in-pok">—</div>
            <div class="stat-sub" id="kpi-in-pok-sub">Dec 1–2 vs Dec 9–10</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">NDIS Inverse Care Law</div>
            <div class="stat-v is-bad" id="kpi-in-ndis">—</div>
            <div class="stat-sub" id="kpi-in-ndis-sub">Higher need, lower utilisation</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Medicare Bulk Billing</div>
            <div class="stat-v is-good" id="kpi-in-bb">—</div>
            <div class="stat-sub" id="kpi-in-bb-sub">Progressive GP safety net</div>
          </div>
        </section>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="ABS SEIFA 2021 Index of Relative Socio-economic Disadvantage (IRSD) national decile (1 = most disadvantaged, 10 = most advantaged).">ABS SEIFA IRSD Decile</th>
                <th class="num" data-tip="Median % of ending NSW leases with a landlord/agent bond claim (427 postcodes).">NSW Bond Claim %</th>
                <th class="num" data-tip="Annual Victorian pub &amp; club pokies losses divided by Usual Resident Population (70 VIC councils).">VIC Pokies / Res</th>
                <th class="num" data-tip="Active NDIS participants as a share of Usual Resident Population (Sep 2026).">NDIS % of Pop</th>
                <th class="num" data-tip="Mean NDIS Service District plan budget utilisation % (Sep 2026).">NDIS Util %</th>
                <th class="num" data-tip="Median AIHW GP Bulk Billing rate across councils in this decile (Oct 2026).">GP Bulk Bill %</th>
                <th class="num" data-tip="Estimated annual premature deaths per 100k from long-range industrial PM2.5 plumes (SA2).">Air Deaths / 100k</th>
              </tr>
            </thead>
            <tbody id="cl-ineq-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-safety" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Methodological rule (NSW BOCSAR vs VIC CSA, Year Ending June 2026):</strong> NSW BOCSAR records <em>criminal domestic-violence-related assaults</em>, whereas Victoria CSA records <em>all police-attended family violence incidents</em> (including non-criminal interventions). Switch cleanly between states below — raw rates are never compared across borders. Read <a href="/dispatches/australia-family-violence-disadvantage-2026/">Dispatch 21 &rarr;</a> or <a href="/local/">click any council on the interactive map &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Family violence headline metrics">
          <div class="stat-cell">
            <div class="stat-k">NSW DV Assaults (FY26)</div>
            <div class="stat-v is-bad" id="kpi-fv-nsw">—</div>
            <div class="stat-sub" id="kpi-fv-nsw-sub">Loading NSW BOCSAR…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">VIC Family Incidents (FY26)</div>
            <div class="stat-v is-bad" id="kpi-fv-vic">—</div>
            <div class="stat-sub" id="kpi-fv-vic-sub">Loading VIC CSA…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">SEIFA Disadvantage Link</div>
            <div class="stat-v is-bad" id="kpi-fv-rho">—</div>
            <div class="stat-sub" id="kpi-fv-rho-sub">Steepest correlation on Public Figures</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">DSS Hardship Overlap</div>
            <div class="stat-v is-accent" id="kpi-fv-dss">—</div>
            <div class="stat-sub" id="kpi-fv-dss-sub">JobSeeker &amp; Rent Assistance</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Jurisdiction toggle">
          <span class="view-toggle-lbl">State Register:</span>
          <button type="button" class="ctl-btn" data-fv-state="nsw" aria-pressed="true">NSW BOCSAR · DV Assaults (119 LGAs)</button>
          <button type="button" class="ctl-btn" data-fv-state="vic" aria-pressed="false">VIC CSA · Family Incidents &amp; Kids (79 LGAs)</button>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-fv-search" type="search" placeholder="Search NSW or Victoria council (e.g. Tamworth, Blacktown, Latrobe, East Gippsland)…">
          <span class="ctl-count" id="cl-fv-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-fv-table">
            <thead id="cl-fv-thead"></thead>
            <tbody id="cl-fv-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-roads" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>BITRE Australian Road Deaths Database (Current to Oct 2026 · 6,168 five-year fatalities):</strong> Annualised 5-year road fatality rates per 100k residents, Years of Life Lost (QLARs), heavy-truck share, and 100+ km/h highway share across 480+ Australian councils. Note: highway through-traffic LGAs carry non-resident freight exposure. Read <a href="/dispatches/australia-road-trauma-vision-zero-2026/">Dispatch 23 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="BITRE road trauma headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Trailing 12m Deaths</div>
            <div class="stat-v is-bad" id="kpi-rd-12m">—</div>
            <div class="stat-sub" id="kpi-rd-12m-sub">Loading BITRE ARDD…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Annual Years of Life Lost</div>
            <div class="stat-v is-bad" id="kpi-rd-yll">—</div>
            <div class="stat-sub" id="kpi-rd-yll-sub">QLARs lost below 86.5y frontier</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">SEIFA Q1 vs Q5 Gap</div>
            <div class="stat-v is-bad" id="kpi-rd-gap">—</div>
            <div class="stat-sub" id="kpi-rd-gap-sub">Disadvantage inequality ratio</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Sweden Vision Zero Gap</div>
            <div class="stat-v is-good" id="kpi-rd-vz">—</div>
            <div class="stat-sub" id="kpi-rd-vz-sub">Preventable Australian lives/yr</div>
          </div>
        </section>
        <div class="controls-bar">
          <input class="ctl-input" id="cl-rd-search" type="search" placeholder="Search Australian council or remoteness (e.g. Isaac, Moira, Fraser Coast, Brisbane)…">
          <select class="ctl-select" id="cl-rd-state" aria-label="Filter road deaths by state">
            <option value="ALL">All states</option>
            <option value="NSW">NSW</option><option value="VIC">VIC</option><option value="QLD">QLD</option>
            <option value="SA">SA</option><option value="WA">WA</option><option value="NT">NT</option><option value="TAS">TAS</option><option value="ACT">ACT</option>
          </select>
          <span class="ctl-count" id="cl-rd-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="cl-rd-table">
            <thead>
              <tr>
                <th data-sort="lga" data-default-dir="asc" data-tip="Australian Local Government Area, ABS remoteness classification, and median road-fatality victim age (BITRE 5-year window to Oct 2026).">Council (LGA) &amp; Remoteness</th>
                <th class="num" data-sort="decile" data-default-dir="asc" data-tip="ABS SEIFA 2021 IRSD national decile (D1 = most disadvantaged, D10 = most advantaged).">SEIFA</th>
                <th class="num" data-sort="rate_100k" data-tip="Annualised road deaths per 100,000 usual residents (Nov 2021 – Oct 2026). Note: rural highway corridors reflect non-resident freight/through-traffic exposure. UK/Sweden Vision Zero = 3.1–3.2.">Rate / 100k</th>
                <th class="num" data-sort="deaths_5y" data-tip="Total recorded road fatalities inside this council’s boundaries over the 5 years ending October 2026 (BITRE ARDD).">5-Yr Deaths</th>
                <th class="num" data-sort="yll_yr" data-tip="Estimated annual Years of Life Lost (QLARs/yr) below Australia’s 86.5-year replacement frontier, computed from each victim’s exact age.">YLL / Yr</th>
                <th class="num" data-sort="high_spd_pct" data-tip="Share of fatal crashes inside this LGA occurring on roads signed at 100 km/h or higher.">100+ km/h</th>
                <th class="num" data-sort="truck_pct" data-tip="Share of fatal crashes inside this LGA involving a heavy rigid or articulated truck.">Heavy Truck</th>
              </tr>
            </thead>
            <tbody id="cl-rd-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
`;

const IMPACT_BODY = `
    <div class="wrap desk-main ql-desk-main">
      <header class="ql-wip-cover theme-impact">
        <div class="ql-wip-art">
          <img src="/assets/desk-impact-banner.jpg" alt="Woodcut editorial illustration of four figures ascending from a stormy pit up stone steps through a classical arch to a sunlit plateau aligned with a dotted replacement horizon" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <div class="ql-wip-title-row">
            <h1>QLAR — Sizing &amp; Ranking Issues Against Replacement</h1>
            <p class="ql-wip-byline"><strong>Desk 07 · Global &amp; Australian Welfare Ledger</strong> &nbsp;·&nbsp; 43 Issues &nbsp;·&nbsp; 12 impactverse Models</p>
          </div>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Like WAR in sports analytics, Quality-of-Life-Years Against Replacement (QLAR) measures preventable life-years lost below a healthy, non-poor baseline across premature death, illness/agony, and deprivation — then ranks issues quantitatively on Important &times; Neglected &times; Tractable.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: GBD 2021 · WHO · World Bank PIP · AIHW · GiveWell · impactverse</span>
            <div class="ql-wip-actions">
              <a class="ql-wip-btn" href="#ql-controls">Adjust Weights &amp; Baselines &darr;</a>
              <a class="ql-wip-btn ql-wip-btn-ghost" href="/assets/qlar_causes_v1.json" download>Download JSON (43 causes)</a>
            </div>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="QLAR headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Total Burden (Active Lens)</div>
          <div class="stat-v" id="kpi-q-total">—</div>
          <div class="stat-sub" id="kpi-q-total-sub">Annual replacement life-years lost</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">#1 Problem by Scale (I)</div>
          <div class="stat-v" id="kpi-q-scale">—</div>
          <div class="stat-sub" id="kpi-q-scale-sub">—</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">#1 Overall INT Priority</div>
          <div class="stat-v is-accent" id="kpi-q-int">—</div>
          <div class="stat-sub" id="kpi-q-int-sub">—</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Top Marginal Dollar (T)</div>
          <div class="stat-v is-good" id="kpi-q-marg">—</div>
          <div class="stat-sub" id="kpi-q-marg-sub">—</div>
        </div>
      </section>

      <section class="desk-findings" style="--desk-pillar:var(--pillar-impact)" aria-label="Key QLAR findings">
        <div class="desk-findings-head">
          <h2>What the Active Weights &amp; Baseline Show</h2>
          <span>Live recalculation across active lens</span>
        </div>
        <div class="findings-grid">
          <div class="finding-item"><div class="finding-k">01 · Biggest Welfare Shortfall</div><p class="finding-v" id="qlar-find-1">Calculating active lens…</p></div>
          <div class="finding-item"><div class="finding-k">02 · Top Overall INT Priority</div><p class="finding-v" id="qlar-find-2">Calculating INT score…</p></div>
          <div class="finding-item"><div class="finding-k">03 · Highest Marginal Return</div><p class="finding-v" id="qlar-find-3">Calculating QLAR per $1k…</p></div>
        </div>
      </section>

      <section class="ql-control-panel" id="ql-controls" aria-label="Lens, Replacement Baseline and Moral Weight Controls">
        <div>
          <div class="ql-ctl-lbl">0. Cause Universe / Lens</div>
          <div class="ql-btn-row" id="lens-group" role="group" aria-label="Cause Universe">
            <button type="button" class="ctl-btn" data-lens="global_human" aria-pressed="true">Global Human (45)</button>
            <button type="button" class="ctl-btn" data-lens="global_plus_au" aria-pressed="false">+ Australia Domestic (70)</button>
            <button type="button" class="ctl-btn" data-lens="global_plus_ea" aria-pressed="false">+ Animal &amp; X-Risk (50)</button>
            <button type="button" class="ctl-btn" data-lens="all" aria-pressed="false">All 75 Issues</button>
            <button type="button" class="ctl-btn" data-lens="australia_only" aria-pressed="false">Australia Only (25)</button>
          </div>
          <p class="ql-ctl-desc" id="lens-desc">Expanded 45 global human welfare &amp; health causes (WHO/GBD/Lancet NCDI Poverty, Surgery &amp; high-poverty suffering).</p>
        </div>

        <div class="ql-ctl-row">
          <div>
            <div class="ql-ctl-lbl">1. Replacement Baseline</div>
            <div class="ql-btn-row" id="baseline-group" role="group" aria-label="Replacement Baseline">
              <button type="button" class="ctl-btn" data-baseline="oecd_frontier" aria-pressed="true">OECD Frontier (86.5 yr)</button>
              <button type="button" class="ctl-btn" data-baseline="decent_floor" aria-pressed="false">Decent Floor (75 yr)</button>
              <button type="button" class="ctl-btn" data-baseline="global_median" aria-pressed="false">Global Median (73 yr)</button>
            </div>
            <p class="ql-ctl-desc" id="baseline-desc">Preventable shortfall vs healthy high-income living standard (~86.5 yr LE, 7.2/10 Cantril Ladder).</p>
          </div>
          <div>
            <div class="ql-ctl-lbl">2. Moral-Weight Presets</div>
            <div class="ql-btn-row" id="preset-group" role="group" aria-label="Moral Weight Presets">
              <button type="button" class="ctl-btn" data-preset="balanced" aria-pressed="true">Balanced QLAR</button>
              <button type="button" class="ctl-btn" data-preset="daly" aria-pressed="false">Standard DALY</button>
              <button type="button" class="ctl-btn" data-preset="suffering" aria-pressed="false">Suffering-Focused</button>
              <button type="button" class="ctl-btn" data-preset="wellby" aria-pressed="false">Flourishing / WELLBY</button>
            </div>
            <p class="ql-ctl-desc" id="preset-desc">Weights death, illness, and material deprivation 1:1 on the Replacement scale, with a 1.5× lift for excruciating agony.</p>
          </div>
        </div>

        <div class="ql-sliders">
          <div>
            <div class="ql-sl-head"><label for="sl-mort">Premature Death (YLL)</label><span class="ql-sl-val" id="val-mort">1.0×</span></div>
            <input type="range" class="ql-range" id="sl-mort" min="0" max="2.5" step="0.1" value="1.0">
          </div>
          <div>
            <div class="ql-sl-head"><label for="sl-health">Illness &amp; Disability (YLD)</label><span class="ql-sl-val" id="val-health">1.0×</span></div>
            <input type="range" class="ql-range" id="sl-health" min="0" max="3.0" step="0.1" value="1.0">
          </div>
          <div>
            <div class="ql-sl-head"><label for="sl-agony">Severe Agony Multiplier</label><span class="ql-sl-val" id="val-agony">1.5×</span></div>
            <input type="range" class="ql-range" id="sl-agony" min="1.0" max="5.0" step="0.25" value="1.5">
          </div>
          <div>
            <div class="ql-sl-head"><label for="sl-dep">Poverty &amp; Deprivation (QOL)</label><span class="ql-sl-val" id="val-dep">1.0×</span></div>
            <input type="range" class="ql-range" id="sl-dep" min="0" max="2.5" step="0.1" value="1.0">
          </div>
        </div>
      </section>

      <div class="figure-block" style="margin-top:1.1rem;margin-bottom:0.5rem;">
        <div class="figure-svg-wrap" id="qlar-shortfall-svg"></div>
      </div>

      <div class="desk-tabs" role="tablist">
        <button class="desk-tab" role="tab" aria-selected="true" aria-controls="panel-leaderboard" data-tab="leaderboard">1. Cause Leaderboard</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-matrix" data-tab="matrix">2. INT Priority Matrix</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-charities" data-tab="charities">3. Australian Charities (ACNC 2024)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-aid-projects" data-tab="aid-projects">4. DFAT Aid Projects (IATI)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-global-perspective" data-tab="global-perspective">5. Australia vs World (29)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-my-impact" data-tab="my-impact">6. My Tax &amp; Impact Calculator</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-pacific" data-tab="pacific">7. Australia × Pacific (13)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-moral-weights" data-tab="moral-weights">8. Animal Moral-Weight Slider</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-malaria-map" data-tab="malaria-map">9. 5 km Malaria Aid Map (263 Provinces)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-vaccines-map" data-tab="vaccines-map">10. Zero-Dose Vaccine Map (301 Provinces)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-rct-audit" data-tab="rct-audit">11. Global Health RCT RoB-2 Auditor</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-malaria-edge" data-tab="malaria-edge">12. 8-Disease Offline Phone AI</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-bottlenecks" data-tab="bottlenecks">13. Bottleneck &amp; Flow Registry (75)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-neglected-gaps" data-tab="neglected-gaps">14. Three Policy Blind Spots (208 Nations)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-preventable-gaps" data-tab="preventable-gaps">15. HPV, Drowning &amp; Rabies (200 Nations)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-neglected-infra" data-tab="neglected-infra">16. Cookstoves, ORS &amp; WASH (214 Nations)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-ncd-lead-gaps" data-tab="ncd-lead-gaps">17. Lead Paint, Tobacco &amp; BP (197 Nations)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-fortification-road-mental" data-tab="fortification-road-mental">18. Anaemia, Roads &amp; Psychiatrists (196 Nations)</button>
        <button class="desk-tab" role="tab" aria-selected="false" aria-controls="panel-method" data-tab="method">19. Methodology &amp; Caveats</button>
      </div>

      <section id="panel-leaderboard" class="tab-panel" role="tabpanel">
        <details class="calc-explainer" style="margin-top:0.15rem;">
          <summary>
            <span><span class="calc-explainer-tag">Glossary &amp; Scope</span>Plain-English guide: Global vs Australia lens, QLAR, INT, LMICs &amp; DALY</span>
            <span class="calc-explainer-chev" aria-hidden="true"></span>
          </summary>
          <div class="calc-explainer-body">
            <div class="calc-glossary-grid">
              <div class="calc-glossary-item"><strong>Global vs Australia Scope:</strong> The default 45-issue view tracks <strong>worldwide</strong> problems (which is why Extreme Material Poverty &lt;US$2.15/day appears at 242M QLAR/yr — virtually nobody in Australia falls under that line). Click <strong>Australia Only (25)</strong> or <strong>Global + Australia (70)</strong> below to inspect all 25 Australian domestic issues on the exact same scale.</div>
              <div class="calc-glossary-item"><strong>QLAR (Quality-Adjusted Life-Year above Replacement):</strong> Combines premature death (years lost vs a healthy ~86.5 yr OECD frontier) with life-years lost to illness, severe pain/agony, and poverty/deprivation. <strong>1 QLAR</strong> = 1 extra year of healthy, secure life.</div>
              <div class="calc-glossary-item"><strong>INT Priority Score (0–100):</strong> Weighted composite of <strong>Importance</strong> (25% — total QLARs lost/yr), <strong>Neglectedness</strong> (30% — current US$ spent per QLAR lost), and <strong>Tractability</strong> (45% — marginal QLARs gained per US$1,000 spent).</div>
              <div class="calc-glossary-item"><strong>LMICs, DALY &amp; GiveWell xCash:</strong> <strong>LMICs</strong> = Low- &amp; Middle-Income Countries (~6.8B people worldwide). <strong>DALY</strong> = WHO health-only Disability-Adjusted Life Year (excludes poverty/deprivation). <strong>xCash</strong> = how many times more effective an intervention is than direct cash transfers (GiveDirectly = 1×).</div>
            </div>
            <div class="calc-explainer-foot"><strong>Currency &amp; Units:</strong> All global-comparison costs in this ledger use <strong>US dollars (US$)</strong> to match WHO, GBD, OECD DAC, and GiveWell models cleanly. Click any row to expand deaths, spend, INT subscores, sources, and honest caveats.</div>
          </div>
        </details>

        <div class="ql-inline-lens" role="group" aria-label="Quick scope filter">
          <span class="ql-inline-lens-lbl">Scope:</span>
          <button type="button" class="ctl-btn" style="padding:0.2rem 0.5rem;font-size:0.74rem;" data-lens="global_human" aria-pressed="true">Global Only (45)</button>
          <button type="button" class="ctl-btn" style="padding:0.2rem 0.5rem;font-size:0.74rem;" data-lens="global_plus_au" aria-pressed="false">Global + Australia (70)</button>
          <button type="button" class="ctl-btn" style="padding:0.2rem 0.5rem;font-size:0.74rem;" data-lens="australia_only" aria-pressed="false">Australia Only (25)</button>
          <button type="button" class="ctl-btn" style="padding:0.2rem 0.5rem;font-size:0.74rem;" data-lens="all" aria-pressed="false">All 75 Issues</button>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="qlar-search" type="search" placeholder="Search cause, intervention, or category…">
          <select class="ctl-select" id="qlar-cat" aria-label="Filter by category"><option value="ALL">All categories</option></select>
          <select class="ctl-select" id="qlar-ev" aria-label="Filter by evidence">
            <option value="ALL">All evidence tiers</option>
            <option value="High">High (RCT / GiveWell)</option>
            <option value="Medium">Medium (Pilots / Policy)</option>
            <option value="Speculative">Speculative</option>
          </select>
          <label style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer;">
            <input type="checkbox" id="qlar-iv-only"> impactverse models only
          </label>
          <span class="ctl-count" id="qlar-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="qlar-table">
            <thead>
              <tr>
                <th data-tip="Rank under active sort order and moral weights.">#</th>
                <th data-key="name" data-tip="Welfare or health issue paired with its highest-leverage marginal intervention.">Cause &amp; Best Marginal Intervention</th>
                <th data-tip="Share of annual QLAR lost from Premature Death (blue), Illness &amp; Severe Agony (coral), and Poverty/Deprivation (ochre).">3-Pillar Mix</th>
                <th class="num" data-key="qlar_total_m" data-tip="Total annual Quality-of-Life-Years lost below your selected Replacement Baseline (millions/yr).">Size (QLAR/yr)</th>
                <th class="num" data-key="usd_per_qlar" data-tip="Current global aid and public spending per QLAR lost — lower numbers mean a more neglected problem.">$/QLAR</th>
                <th class="num" data-key="marg_qlar_per_1k" data-tip="Estimated marginal QLAR gained per US$1,000 spent on the best proven intervention (GiveWell &amp; impactverse models).">QLAR/$1k</th>
                <th class="num" data-key="int_score" aria-sort="descending" data-tip="Composite 0–100 priority score combining Importance (25%), Neglectedness (30%), and Tractability (45%).">INT</th>
              </tr>
            </thead>
            <tbody id="qlar-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-matrix" class="tab-panel" role="tabpanel" hidden>
        <div class="figure-block">
          <h2 class="figure-title">Quantitative INT Priority Matrix — Neglectedness vs Empirical Tractability</h2>
          <p class="figure-sub">Bubble area = annual QLAR lost under active weights. Reversed log X-axis puts ultra-neglected causes on the right; top-right quadrant is the donor sweet spot. Click any bubble to inspect its full breakdown.</p>
          <div class="figure-svg-wrap" id="qlar-matrix-svg"></div>
          <div class="ql-legend-row" id="qlar-cat-legend"></div>
        </div>
      </section>

      <section id="panel-charities" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official ACNC 2024 Register &amp; ATO 2023–24 Tax Subsidies:</strong> Search <strong>54,233 reporting charities</strong> (A$14.20B donations · A$2.44B overseas grants · A$330.45B net assets), all <strong>34,197 DGR tax categories</strong>, and the <strong>Top 150 postcodes by charitable tax rebates</strong> — now paired with sortable <strong>Est. QLARs/yr</strong> (indicative sector-tier healthy life-years + AMF opportunity-cost counterfactual on hover). Read <a href="/dispatches/australia-charity-giving-acnc/">Dispatch 06</a> &amp; <a href="/dispatches/australia-charity-tax-subsidy/">Dispatch 07 &rarr;</a>
        </div>

        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="ACNC 2024 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Reporting Charities</div>
            <div class="stat-v is-accent" id="kpi-acnc-n">—</div>
            <div class="stat-sub" id="kpi-acnc-n-sub">Loading ACNC 2024 AIS…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Public Donations</div>
            <div class="stat-v" id="kpi-acnc-don">—</div>
            <div class="stat-sub" id="kpi-acnc-don-sub">Donations &amp; bequests (2024)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Grants Sent Overseas</div>
            <div class="stat-v is-good" id="kpi-acnc-os">—</div>
            <div class="stat-sub" id="kpi-acnc-os-sub">Share of donations sent abroad</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Total Net Assets</div>
            <div class="stat-v" id="kpi-acnc-net">—</div>
            <div class="stat-sub" id="kpi-acnc-net-sub">Across all reporting charities</div>
          </div>
        </section>

        <div class="view-toggle-bar" role="group" aria-label="ACNC charity explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-acnc-view="donations" aria-pressed="true">Top 200 by Donations</button>
          <button type="button" class="ctl-btn" data-acnc-view="overseas" aria-pressed="false">Top 150 Overseas Aid</button>
          <button type="button" class="ctl-btn" data-acnc-view="assets" aria-pressed="false">Top 150 Net Assets</button>
          <button type="button" class="ctl-btn" data-acnc-view="kmp" aria-pressed="false">Top 150 Exec (KMP) Pay</button>
          <button type="button" class="ctl-btn" data-acnc-view="dgr" aria-pressed="false">DGR Categories (34,197)</button>
          <button type="button" class="ctl-btn" data-acnc-view="postcodes" aria-pressed="false">Top 150 Postcodes (Tax Rebates)</button>
          <span class="view-toggle-hint">Sources: ACNC 2024 AIS &amp; ATO 2023–24</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="acnc-search" type="search" placeholder="Search charity, ABN, sector, or state…">
          <span class="ctl-count" id="acnc-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="acnc-table">
            <thead id="acnc-thead"></thead>
            <tbody id="acnc-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-aid-projects" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Official DFAT Australia Aid IATI XML Register (FY 2024–25):</strong> Every active Australian foreign aid project scored by OECD DAC 5-digit sector, QLAR cost-effectiveness tier, recipient country, and commercial managing contractors. Read <a href="/dispatches/dfat-aid-projects-iati-audit/">Dispatch 11: Inside Australia’s A$5.03B Foreign Aid Budget &rarr;</a>
        </div>

        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="DFAT IATI FY 2024-25 headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Total Aid (IATI)</div>
            <div class="stat-v is-accent" id="kpi-dfat-tot">—</div>
            <div class="stat-sub" id="kpi-dfat-tot-sub">Loading DFAT IATI XML…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">DFAT Donor Admin</div>
            <div class="stat-v is-bad" id="kpi-dfat-admin">—</div>
            <div class="stat-sub" id="kpi-dfat-admin-sub">DAC 91010 overhead</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Direct Basic Health + HIV</div>
            <div class="stat-v is-good" id="kpi-dfat-health">—</div>
            <div class="stat-sub" id="kpi-dfat-health-sub">Vaccines, malaria, TB, nutrition</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">10% Shift Counterfactual</div>
            <div class="stat-v is-good" id="kpi-dfat-shift">—</div>
            <div class="stat-sub" id="kpi-dfat-shift-sub">Extra QLARs/yr at zero added cost</div>
          </div>
        </section>

        <div class="figure-block" style="padding:0.9rem 1.05rem;margin-bottom:1rem;">
          <div style="font-family:var(--font-meta);font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--ink-muted);margin-bottom:0.45rem;">FY 2024–25 Australian Aid (A$5.034B) by Empirical QLAR Tier</div>
          <div id="dfat-tier-bar"></div>
        </div>

        <div class="view-toggle-bar" role="group" aria-label="DFAT IATI explorer view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-dfat-view="projects" aria-pressed="true">Top 250 Projects</button>
          <button type="button" class="ctl-btn" data-dfat-view="sectors" aria-pressed="false">DAC Sectors (35)</button>
          <button type="button" class="ctl-btn" data-dfat-view="countries" aria-pressed="false">Recipient Countries (40)</button>
          <button type="button" class="ctl-btn" data-dfat-view="contractors" aria-pressed="false">Managing Contractors</button>
          <span class="view-toggle-hint">Source: DFAT IATI v2.03 XML (data.gov.au)</span>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="dfat-search" type="search" placeholder="Search project, country, sector, or partner…">
          <select class="ctl-select" id="dfat-tier" aria-label="Filter by QLAR tier">
            <option value="ALL">All QLAR tiers</option>
            <option value="tier1_direct_health">Tier 1 · Direct Health &amp; WASH</option>
            <option value="tier2_humanitarian">Tier 2 · Humanitarian &amp; Food</option>
            <option value="tier3_systems">Tier 3 · Systems, IDA &amp; Ag</option>
            <option value="tier4_governance_infra">Tier 4 · Governance &amp; Infra</option>
            <option value="tier5_donor_retained">Tier 5 · Donor Admin &amp; Awards</option>
          </select>
          <span class="ctl-count" id="dfat-count">Loading…</span>
        </div>

        <div class="table-wrap">
          <table class="almanac-table" id="dfat-table">
            <thead id="dfat-thead"></thead>
            <tbody id="dfat-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-global-perspective" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australia in Global Perspective (UN WPP · UN IGME 2024 · WHO · OECD DAC 2025 · World Bank 2025 · GCP 2025):</strong> Always read domestic Australian stats alongside comparable wealthy democracies (UK, US, EU, Sweden, Japan), middle-income neighbours (Indonesia, India, Brazil), and low-income &amp; aid-priority nations (PNG, Timor-Leste, Nigeria, Malawi). Read <a href="/dispatches/australia-in-global-perspective-world-bank/">Dispatch 22 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Global perspective headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Life Expectancy</div>
            <div class="stat-v is-good" id="kpi-gb-le">—</div>
            <div class="stat-sub" id="kpi-gb-le-sub">Loading global benchmarks…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">AU vs PNG Health Spend</div>
            <div class="stat-v is-bad" id="kpi-gb-hs">—</div>
            <div class="stat-sub" id="kpi-gb-hs-sub">4 km across Torres Strait</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Foreign Aid (2025)</div>
            <div class="stat-v is-bad" id="kpi-gb-oda">—</div>
            <div class="stat-sub" id="kpi-gb-oda-sub">OECD DAC peer rank</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Child Mortality / 1k</div>
            <div class="stat-v is-accent" id="kpi-gb-u5">—</div>
            <div class="stat-sub" id="kpi-gb-u5-sub">AU vs Low-Income Countries</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Global peer group filter">
          <span class="view-toggle-lbl">Compare Australia vs:</span>
          <button type="button" class="ctl-btn" data-gb-group="ALL" aria-pressed="true">All 29 Benchmarks</button>
          <button type="button" class="ctl-btn" data-gb-group="peer" aria-pressed="false">Rich Peers (UK, US, EU, JP)</button>
          <button type="button" class="ctl-btn" data-gb-group="middle" aria-pressed="false">Middle-Income &amp; Neighbours</button>
          <button type="button" class="ctl-btn" data-gb-group="low_aid" aria-pressed="false">Low-Income &amp; Aid-Priority</button>
          <button type="button" class="ctl-btn" data-gb-group="aggregate" aria-pressed="false">World &amp; Income Groups</button>
        </div>
        <div class="controls-bar">
          <span class="ctl-count" id="gb-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="gb-table">
            <thead id="gb-thead"></thead>
            <tbody id="gb-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-my-impact" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>FY 2025–26 Stage 3 ATO Tax &amp; Personal QLAR Calculator:</strong> Enter your taxable income and annual giving to see exactly how much of your federal tax funds Defence, Health, NDIS, vs DFAT basic health — and how many healthy life-years (QLARs) your personal giving unlocks after ATO DGR tax deductibility. Read <a href="/dispatches/australian-do-good-playbook-qlar-2026/">Dispatch 25: The Australian Do-Good Playbook &rarr;</a>
        </div>
        <div data-personal-impact-calc></div>
      </section>

      <section id="panel-pacific" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Australia × 13 Pacific Neighbours (Climate, Health, DFAT FY25 Aid &amp; Parametric Cyclone Insurance):</strong> Australia emits <strong>28.8× more CO₂</strong> than all 13 Pacific neighbours combined (AGL alone = 2.36×), while DFAT’s A$1.60B bilateral Pacific aid spends <strong>21.8% on governance vs 3.5% on direct basic health</strong>. Read <a href="/dispatches/australia-pacific-climate-cyclone-aid-2026/">Dispatch 27 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Australia x Pacific headline metrics">
          <div class="stat-cell">
            <div class="stat-k">Carbon Asymmetry</div>
            <div class="stat-v is-bad" id="kpi-pac-co2">—</div>
            <div class="stat-sub" id="kpi-pac-co2-sub">Loading Global Carbon Project…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">DFAT Pacific Aid (FY25)</div>
            <div class="stat-v is-accent" id="kpi-pac-aid">—</div>
            <div class="stat-sub" id="kpi-pac-aid-sub">Bilateral + Oceania regional</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Bilateral Basic Health</div>
            <div class="stat-v is-bad" id="kpi-pac-bh">—</div>
            <div class="stat-sub" id="kpi-pac-bh-sub">Direct malaria, vaccines &amp; primary care</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Cyclone Trigger Upgrade</div>
            <div class="stat-v is-good" id="kpi-pac-cyc">—</div>
            <div class="stat-sub" id="kpi-pac-cyc-sub">Missed Pacific disasters (2015–2026)</div>
          </div>
        </section>

        <div class="table-wrap" style="margin-bottom:1.25rem;">
          <table class="almanac-table" id="pac-table">
            <thead>
              <tr>
                <th data-tip="Australia benchmark pinned at top, followed by 13 Pacific Island Forum &amp; near-neighbour partners sorted by DFAT FY25 aid.">Country &amp; Subregion</th>
                <th class="num" data-tip="UN World Population Prospects life expectancy at birth (years).">Life Exp</th>
                <th class="num" data-tip="UN IGME under-5 child deaths per 1,000 live births (Australia = 3.6).">Child Mort /1k</th>
                <th class="num" data-tip="Global Carbon Project territorial CO₂ emissions per resident (tonnes/year).">CO₂ t/cap</th>
                <th class="num" data-tip="Total territorial CO₂ emissions (million tonnes/year).">Total CO₂</th>
                <th class="num" data-tip="DFAT IATI FY 2024–25 bilateral aid disbursements allocated to this country (A$M).">DFAT FY25</th>
                <th class="num" data-tip="Share of DFAT bilateral aid allocated to direct basic health, malaria, vaccines &amp; nutrition (OECD DAC 122xx/13040).">Basic Health %</th>
                <th class="num" data-tip="Share of DFAT bilateral aid allocated to governance, policing &amp; civil society (OECD DAC 151/152).">Governance %</th>
              </tr>
            </thead>
            <tbody id="pac-tbody"></tbody>
          </table>
        </div>

        <div class="figure-block" style="padding:1rem 1.15rem;">
          <h3 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 0.25rem;">Public Figures / impactverse South Pacific Parametric Cyclone Trigger Audit (2004–2026)</h3>
          <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 0.75rem;">Across 422 storm passes and 30 IFRC-verified disasters, coarse city maps miss <strong>73.3%</strong> of outer-island disasters (115,568 exposed in Fiji Cyclone Bina; 89,271 in Vanuatu Cyclone Lola). Adding 1 km WorldPop + Day-1 NASA IMERG rainfall cuts missed payouts without raising premiums.</p>
          <div class="table-wrap" id="pac-cyclone-table"></div>
        </div>
      </section>

      <section id="panel-moral-weights" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Animal Welfare × QLAR Break-Even Frontier (impactverse Wave 10 · 50,000 Monte Carlo Draws):</strong> Rather than picking one ethical stance on non-human sentience, drag the sliders below to set your own moral weight (relative to 1 human QLAR) and empirical corporate cage-free pledge fulfilment haircut — then see exactly where <strong>Shrimp Stunning (SWP)</strong> and <strong>Cage-Free Hen Campaigns</strong> cross <strong>GiveWell’s AMF 10× Cash bar (~US$89.9/QLAR = 11.1 QLARs/US$1k)</strong>.
        </div>

        <div class="figure-block" style="padding:1.15rem 1.25rem;margin-top:0.85rem;margin-bottom:1.15rem;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.6rem;margin-bottom:0.9rem;">
            <div>
              <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;">Interactive Sentience &amp; Pledge Haircut Simulator</div>
              <h3 style="font-family:var(--font-serif);font-size:1.28rem;margin:0.12rem 0 0;">At What Moral Weight Do Animal Welfare Charities Beat GiveWell AMF?</h3>
            </div>
            <div class="view-toggle-bar" style="margin:0;" role="group" aria-label="Moral weight presets">
              <button type="button" class="ctl-btn" data-mw-preset="rp" aria-pressed="true">Rethink Priorities Medians</button>
              <button type="button" class="ctl-btn" data-mw-preset="breakeven" aria-pressed="false">AMF Break-Even (w*)</button>
              <button type="button" class="ctl-btn" data-mw-preset="conservative" aria-pressed="false">Skeptical / Low</button>
              <button type="button" class="ctl-btn" data-mw-preset="high" aria-pressed="false">High Sentience / AU Pace</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem 1.4rem;margin-bottom:1.1rem;">
            <div>
              <div class="ql-sl-head"><label for="mw-shrimp">Shrimp Moral Weight (log scale)</label><span class="ql-sl-val" id="mw-shrimp-val">0.031× human</span></div>
              <input type="range" class="ql-range" id="mw-shrimp" min="-3.0" max="0.0" step="0.01" value="-1.509">
              <div style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.2rem;">RP median: 0.031 · Break-even vs AMF: <strong>0.082</strong></div>
            </div>
            <div>
              <div class="ql-sl-head"><label for="mw-chicken">Chicken Moral Weight (log scale)</label><span class="ql-sl-val" id="mw-chicken-val">0.332× human</span></div>
              <input type="range" class="ql-range" id="mw-chicken" min="-2.3" max="0.0" step="0.01" value="-0.479">
              <div style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.2rem;">RP median: 0.332 · Break-even (70% fulfil): <strong>0.057</strong></div>
            </div>
            <div>
              <div class="ql-sl-head"><label for="mw-fulfil">Cage-Free Pledge Fulfilment</label><span class="ql-sl-val" id="mw-fulfil-val">70%</span></div>
              <input type="range" class="ql-range" id="mw-fulfil" min="35" max="100" step="1" value="70">
              <div style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.2rem;">Empirical 22-firm audit: APAC 55.8% · AU/NZ 87.2%</div>
            </div>
          </div>

          <section class="stat-ledger" style="margin-bottom:1.05rem;" aria-label="Live animal moral weight outputs">
            <div class="stat-cell">
              <div class="stat-k">Shrimp Stunning (SWP)</div>
              <div class="stat-v is-bad" id="mw-kpi-shrimp">4.20 QLARs</div>
              <div class="stat-sub" id="mw-kpi-shrimp-sub">Per US$1,000 vs AMF 11.1</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Cage-Free Hens (Lapse-Adj.)</div>
              <div class="stat-v is-good" id="mw-kpi-hen">64.8 QLARs</div>
              <div class="stat-sub" id="mw-kpi-hen-sub">Per US$1,000 vs AMF 11.1</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Shrimp Break-Even vs AMF</div>
              <div class="stat-v is-accent" id="mw-kpi-be-shrimp">w* = 0.082</div>
              <div class="stat-sub">P10–P90: 0.047–0.144 (31.9% RP beats)</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Hen Break-Even (Active Haircut)</div>
              <div class="stat-v is-accent" id="mw-kpi-be-hen">w* = 0.057</div>
              <div class="stat-sub">98.4% of RP chicken draws beat AMF</div>
            </div>
          </section>

          <div class="figure-svg-wrap" id="mw-compare-svg"></div>
        </div>

        <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.15rem;">
          <h3 style="font-family:var(--font-serif);font-size:1.15rem;margin:0 0 0.25rem;">Australian Annual Farmed-Animal Ledger — Headcount, Tonnage, Life-Years &amp; Live QLAR-eq (ABS 2025–26 × ABARES)</h3>
          <p style="font-size:0.84rem;color:var(--ink-muted);margin:0 0 0.75rem;">Official ABS quarterly slaughter records count <strong>830.6M land animals/yr</strong> (<strong>94.6% chickens</strong>), while ABARES reports seafood only in tonnes — hiding roughly <strong>1.45 billion prawns</strong> and <strong>292M finfish</strong> every year. Drag the Shrimp &amp; Chicken moral-weight sliders above to watch Australia’s total <strong>moral-weighted QLAR-equivalent life-years</strong> update live below.</p>
          <div class="table-wrap">
            <table class="almanac-table" id="mw-ledger-table">
              <thead id="mw-ledger-thead">
                <tr>
                  <th class="is-sortable" data-mw-sort="name" data-default-dir="asc" data-tip="Animal group across ABS Livestock Products (2025-Q4 to 2026-Q3) and ABARES fisheries/aquaculture Monte Carlo conversions, paired with primary welfare risk." tabindex="0">Species / Group &amp; Welfare Risk</th>
                  <th class="num is-sortable" data-mw-sort="headM" data-default-dir="desc" data-tip="Annual individual animals slaughtered or harvested in Australia (millions)." tabindex="0">Headcount</th>
                  <th class="num is-sortable" data-mw-sort="tonnesK" data-default-dir="desc" data-tip="Approximate annual Australian carcass/harvest output (thousand tonnes/yr)." tabindex="0">Est. Volume</th>
                  <th class="num is-sortable" data-mw-sort="animYrsM" data-default-dir="desc" data-tip="Total animal life-years lived per year (Headcount × typical lifespan/farming duration)." tabindex="0">Animal-Yrs / yr</th>
                  <th class="num is-sortable" data-mw-sort="w" data-default-dir="desc" data-tip="Moral weight relative to 1 human QLAR: Prawns &amp; Chickens update LIVE from the sliders above; other species use Rethink Priorities medians." tabindex="0">Moral Weight (w)</th>
                  <th class="num is-sortable" data-mw-sort="qlarEqM" data-default-dir="desc" data-tip="Total moral-weighted animal life-years lived per year (Headcount × Lifespan × Active Moral Weight w). Multiply by net suffering/welfare fraction for net welfare QLARs." tabindex="0">Live QLAR-eq / yr ▼</th>
                </tr>
              </thead>
              <tbody id="mw-ledger-tbody"></tbody>
            </table>
          </div>
        </div>

        <div class="figure-block" style="padding:1rem 1.15rem;">
          <h3 style="font-family:var(--font-serif);font-size:1.12rem;margin:0 0 0.25rem;">Corporate Cage-Free Egg Pledge Survival (22 AU/NZ &amp; APAC Firms)</h3>
          <p style="font-size:0.83rem;color:var(--ink-muted);margin:0 0 0.7rem;">Corporate welfare pledges routinely slip — Avian Influenza pushed Coles branded shell eggs from <strong>2025 &rarr; 2030 (+5 yrs)</strong>. Factoring empirical fulfilment (0.55–0.85) prevents overstating campaign ROI. Read <a href="/dispatches/australia-farmed-animals-moral-weight-qlar-2026/">Dispatch 37 &rarr;</a></p>
          <div class="table-wrap">
            <table class="almanac-table">
              <thead>
                <tr>
                  <th data-tip="Geographic cohort of tracked retail, QSR, hospitality &amp; foodservice cage-free egg commitments.">Region / Cohort</th>
                  <th class="num" data-tip="Number of tracked corporate commitments.">Firms</th>
                  <th class="num" data-tip="Mean reported 2025 cage-free fulfilment percentage.">2025 Avg</th>
                  <th class="num" data-tip="Share of firms meeting their original deadline on time at 100%.">On-Time %</th>
                </tr>
              </thead>
              <tbody>
                <tr><td><strong>Australia &amp; New Zealand</strong><span class="cell-sub">Coles/Woolworths own-brand 100%; branded slipped 2–5y</span></td><td class="num cell-mono">12</td><td class="num cell-mono" style="color:var(--good);font-weight:700">87.2%</td><td class="num cell-mono">50.0%</td></tr>
                <tr><td><strong>Asia-Pacific Regional</strong><span class="cell-sub">Unilever 100%; hotels/QSRs 15%–72% (3–5y slips)</span></td><td class="num cell-mono">10</td><td class="num cell-mono" style="color:var(--bad);font-weight:700">55.8%</td><td class="num cell-mono" style="color:var(--bad)">10.0%</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="panel-malaria-map" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Interactive 5 km Global Malaria Aid Allocator (MAP Aug 2025 × 263 African Provinces × GiveWell Oct 2026):</strong> Drag the budget slider below to watch which exact sub-national provinces receive the next <strong>US$25M to US$1.0B</strong> in malaria bednets — saving <strong>+21.4% to +29.0% more lives per dollar</strong> than country-level funding. Read <a href="/dispatches/global-malaria-aid-5km-allocation-map-2026/">Dispatch 42 &rarr;</a>
        </div>

        <div class="figure-block" style="padding:1rem 1.15rem;margin-top:0.85rem;margin-bottom:1.15rem;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem 1.25rem;margin-bottom:0.85rem;">
            <div style="flex:1 1 320px;">
              <label for="mal-budget-slider" style="display:flex;justify-content:space-between;font-family:var(--font-meta);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.35rem;">
                <span>Global Malaria ITN Scale-Up Budget</span>
                <strong id="mal-budget-val" style="color:var(--bad);font-size:0.95rem;">US$100M</strong>
              </label>
              <input id="mal-budget-slider" type="range" min="25" max="1000" step="25" value="100" style="width:100%;accent-color:var(--bad);">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-meta);font-size:0.7rem;color:var(--ink-muted);">
                <span>US$25M</span><span>US$100M</span><span>US$250M</span><span>US$500M</span><span>US$1.0B</span>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
              <button type="button" class="ctl-btn" data-mal-budget="50">$50M</button>
              <button type="button" class="ctl-btn" data-mal-budget="100" aria-pressed="true">$100M</button>
              <button type="button" class="ctl-btn" data-mal-budget="250">$250M</button>
              <button type="button" class="ctl-btn" data-mal-budget="500">$500M</button>
              <button type="button" class="ctl-btn" data-mal-budget="1000">$1.0B</button>
            </div>
          </div>

          <section class="stat-ledger" style="margin:0 0 0.9rem;" aria-label="Live Malaria Allocation metrics">
            <div class="stat-cell">
              <div class="stat-k">Targeted Avg Return</div>
              <div class="stat-v is-good" id="mal-kpi-xcash">—</div>
              <div class="stat-sub" id="mal-kpi-xcash-sub">5 km province-ranked ITN return</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Lift vs Country-Flat</div>
              <div class="stat-v is-accent" id="mal-kpi-lift">—</div>
              <div class="stat-sub" id="mal-kpi-lift-sub">Extra QLARs from same budget</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Provinces Funded</div>
              <div class="stat-v" id="mal-kpi-provs">—</div>
              <div class="stat-sub" id="mal-kpi-provs-sub">Highlighted in gold on map below</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Total QLARs Created</div>
              <div class="stat-v is-good" id="mal-kpi-qlars">—</div>
              <div class="stat-sub" id="mal-kpi-qlars-sub">At ~US$90/QLAR = 10× GiveWell bar</div>
            </div>
          </section>

          <div id="mal-leaflet-map" style="height:460px;width:100%;border:1px solid var(--rule);border-radius:4px;background:#EAE6DA;" aria-label="Interactive 18-country 5 km malaria cost-effectiveness choropleth map"></div>
          <p style="font-size:0.78rem;color:var(--ink-muted);margin:0.55rem 0 0;">Click or hover any of the 263 African provinces for exact MAP Aug 2025 mortality, P10–P90 Monte Carlo range, and 3-year campaign cost. <strong>Gold borders</strong> mark provinces funded by the active budget slider above.</p>
        </div>

        <div class="controls-bar">
          <input class="ctl-input" id="mal-search" type="search" placeholder="Search province or country (e.g. Niger, Kano, Nampula, Maradi, DRC)…">
          <span class="ctl-count" id="mal-count">Loading 263 provinces…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="mal-table">
            <thead id="mal-thead"></thead>
            <tbody id="mal-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-vaccines-map" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Interactive 19-Country Africa Zero-Dose Vaccine Targeting Map (Live DHS 2014–2025 × UN IGME × 301 Provinces):</strong> Compare <strong>Clinic CCTs (New Incentives model: $18–$39/child, additionality-adjusted)</strong> vs <strong>Gavi $156 Full 13-Dose Mobile Outreach</strong> across <strong>13.39M annual zero-dose infants</strong> — sub-national targeting saves <strong>+51.1% more children (+6,789 lives)</strong> per US$100M. Read <a href="/dispatches/global-zero-dose-vaccines-allocation-map-2026/">Dispatch 48 &rarr;</a>
        </div>
        <div class="figure-block" style="padding:1rem 1.15rem;margin-top:0.85rem;margin-bottom:1.15rem;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem 1.25rem;margin-bottom:0.85rem;">
            <div style="flex:1 1 300px;">
              <label for="vax-budget-slider" style="display:flex;justify-content:space-between;font-family:var(--font-meta);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.35rem;">
                <span>Global Zero-Dose Vaccine Budget</span>
                <strong id="vax-budget-val" style="color:var(--bad);font-size:0.95rem;">US$100M</strong>
              </label>
              <input id="vax-budget-slider" type="range" min="25" max="500" step="25" value="100" style="width:100%;accent-color:var(--bad);">
              <div style="display:flex;justify-content:space-between;font-family:var(--font-meta);font-size:0.7rem;color:var(--ink-muted);">
                <span>US$25M</span><span>US$100M</span><span>US$250M</span><span>US$500M</span>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
              <button type="button" class="ctl-btn" data-vax-mode="cct" aria-pressed="true">Clinic CCT (New Incentives)</button>
              <button type="button" class="ctl-btn" data-vax-mode="mobile" aria-pressed="false">Gavi $156 Mobile Outreach</button>
              <button type="button" class="ctl-btn" data-vax-budget="50">$50M</button>
              <button type="button" class="ctl-btn" data-vax-budget="100" aria-pressed="true">$100M</button>
              <button type="button" class="ctl-btn" data-vax-budget="250">$250M</button>
            </div>
          </div>
          <section class="stat-ledger" style="margin:0 0 0.9rem;" aria-label="Live Zero-Dose Vaccine Allocation metrics">
            <div class="stat-cell">
              <div class="stat-k">Under-5 Lives Saved</div>
              <div class="stat-v is-good" id="vax-kpi-lives">—</div>
              <div class="stat-sub" id="vax-kpi-lives-sub">Loading 301 African provinces…</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Lift vs Uniform Spend</div>
              <div class="stat-v is-accent" id="vax-kpi-lift">—</div>
              <div class="stat-sub" id="vax-kpi-lift-sub">Extra children saved from same budget</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Targeted Avg Return</div>
              <div class="stat-v is-good" id="vax-kpi-xcash">—</div>
              <div class="stat-sub" id="vax-kpi-xcash-sub">GiveWell 10× cash benchmark</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Provinces Funded</div>
              <div class="stat-v" id="vax-kpi-provs">—</div>
              <div class="stat-sub" id="vax-kpi-provs-sub">61 clear 10× CCT vs 1 Mobile</div>
            </div>
          </section>
          <div id="vax-leaflet-map" style="height:450px;width:100%;border:1px solid var(--rule);border-radius:4px;background:#EAE6DA;" aria-label="Interactive 19-country Africa zero-dose vaccine targeting choropleth map"></div>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="vax-search" type="search" placeholder="Search province or country (e.g. Mongala, Kebbi, Sokoto, Kaduna, Ethiopia, Kenya)…">
          <span class="ctl-count" id="vax-count">Loading 301 provinces…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="vax-table">
            <thead id="vax-thead"></thead>
            <tbody id="vax-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-rct-audit" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Full-Text Global Health RCT Cochrane RoB-2 &amp; Evidence Shrinkage Auditor (PubMed Central Open-Access XML × Colab GPU Qwen2.5):</strong> Audits Methods &amp; Results full text across <strong>8 global-health domains</strong> (Malaria, Deworming, WASH, Cash Transfers, Vaccines, Nutrition, Mental Health, Vision) to quantify pre-registration, blinding, self-report bias inflation, and recommended GiveWell-style internal-validity shrinkage. Read <a href="/dispatches/global-health-rcts-rob2-shrinkage-audit-2026/">Dispatch 49 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin-top:0.85rem;margin-bottom:1.15rem;" aria-label="Global Health RCT RoB-2 metrics">
          <div class="stat-cell">
            <div class="stat-k">Full-Text RCTs Audited</div>
            <div class="stat-v is-accent" id="kpi-rct-tot">—</div>
            <div class="stat-sub" id="kpi-rct-tot-sub">Loading PMC Open-Access corpus…</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Cochrane RoB-2 Split</div>
            <div class="stat-v" id="kpi-rct-low">—</div>
            <div class="stat-sub" id="kpi-rct-low-sub">Low vs High risk of bias</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Pre-Reg &amp; Objective</div>
            <div class="stat-v" id="kpi-rct-bias">—</div>
            <div class="stat-sub" id="kpi-rct-bias-sub">Verified registry ID &amp; objective outcomes</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Mean Evidence Shrinkage</div>
            <div class="stat-v is-bad" id="kpi-rct-shrink">—</div>
            <div class="stat-sub" id="kpi-rct-shrink-sub">Recommended validity discount</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="RCT Auditor view">
          <span class="view-toggle-lbl">View:</span>
          <button type="button" class="ctl-btn" data-rct-view="domains" aria-pressed="true">8 Domains Comparison</button>
          <button type="button" class="ctl-btn" data-rct-view="trials" aria-pressed="false">Search All Audited RCTs</button>
          <span class="view-toggle-hint">Every trial links directly to its PubMed Central full text</span>
        </div>
        <div class="controls-bar">
          <input class="ctl-input" id="rct-search" type="search" placeholder="Search trial title, journal, country, NCT/ISRCTN ID, or RoB-2 note…">
          <select class="ctl-select" id="rct-dom-filter" aria-label="Filter by domain"><option value="ALL">All 8 domains</option></select>
          <select class="ctl-select" id="rct-rob-filter" aria-label="Filter by RoB-2 tier">
            <option value="ALL">All RoB-2 tiers</option>
            <option value="Low">Low Risk of Bias</option>
            <option value="Some concerns">Some concerns</option>
            <option value="High">High Risk of Bias</option>
          </select>
          <span class="ctl-count" id="rct-count">Loading…</span>
        </div>
        <div class="table-wrap">
          <table class="almanac-table" id="rct-table">
            <thead id="rct-thead"></thead>
            <tbody id="rct-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-malaria-edge" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>8-Disease Offline Rural Phone AI Suite (v8 Move 37 · 4 Microscope Diseases + 3 Zero-Hardware Village Camera Diseases + Pediatric Pneumonia X-Ray Lightbox Phone AI · <code>5.8–10.6 MB</code> ONNX · 0 Bytes Uploaded):</strong> Click any of the <strong>22 real clinical images</strong> below (Malaria, TB, Intestinal Worms, Sickle Cell, Severe Anaemia Eyelid, Card-Free Newborn Jaundice, Pediatric Pneumonia Lightbox X-Ray, or <strong>Venomous Snakebite Field-Photo Triage</strong>!) to run 100% locally in Airplane Mode. Read <a href="/dispatches/rural-clinic-edge-malaria-phone-ai-conformal-2026/">Dispatch 54 &rarr;</a>
        </div>
        <div id="ml-web-demo-host" class="figure-block" style="padding:1.1rem 1.25rem;margin-top:0.85rem;margin-bottom:1.15rem;border-top:3px solid var(--pillar-impact);">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:0.75rem;margin-bottom:0.8rem;">
            <div>
              <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;">Live 100% Offline 8-Disease In-Browser Rural Phone AI Suite (ONNX Runtime Web · WASM)</div>
              <h3 style="font-family:var(--font-serif);font-size:1.25rem;margin:0.12rem 0 0;">4 Microscope + 3 Zero-Hardware Camera + Pediatric Pneumonia Lightbox AI — Zero Upload</h3>
              <p style="font-size:0.84rem;color:var(--ink-muted);margin:0.25rem 0 0;">Microscope: <strong>Malaria YOLO11n/Pyramid</strong>, <strong>2-Continent TB</strong>, <strong>11-Species Worms</strong>, <strong>Sickle Cell</strong>. Zero-Scope Camera: <strong>Severe Anaemia</strong>, <strong>Card-Free Newborn Jaundice</strong> &amp; <strong>Venomous Snakebite Triage (22 Species, +13.1 pp night-panic AUROC)</strong>. Lightbox Phone: <strong>Pediatric Pneumonia X-Ray (+40 pp glare AUROC)</strong>!</p>
            </div>
            <div class="view-toggle-bar" style="margin:0;flex-wrap:wrap;" role="group" aria-label="Disease mode">
              <button type="button" class="ctl-btn" data-ml-mode="malaria" aria-pressed="true">1. Malaria (6)</button>
              <button type="button" class="ctl-btn" data-ml-mode="tb" aria-pressed="false">2. TB (3)</button>
              <button type="button" class="ctl-btn" data-ml-mode="helminth" aria-pressed="false">3. Worms (3)</button>
              <button type="button" class="ctl-btn" data-ml-mode="sickle" aria-pressed="false">4. Sickle Cell (2)</button>
              <button type="button" class="ctl-btn" data-ml-mode="anemia" aria-pressed="false">5. Anaemia · No Scope (2)</button>
              <button type="button" class="ctl-btn" data-ml-mode="jaundice" aria-pressed="false">6. Jaundice · No Scope (2)</button>
              <button type="button" class="ctl-btn" data-ml-mode="pneumonia" aria-pressed="false">7. Child Pneumonia X-Ray (2)</button>
              <button type="button" class="ctl-btn" data-ml-mode="snakebite" aria-pressed="false">8. Snakebite · No Scope (2)</button>
            </div>
          </div>
          <div id="ml-malaria-engine-row" style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;margin-bottom:0.65rem;padding:0.45rem 0.65rem;border-radius:5px;background:var(--bg-elev);border:1px solid var(--rule);" role="group" aria-label="Malaria detection engine">
            <span style="font-family:var(--font-meta);font-size:0.73rem;text-transform:uppercase;letter-spacing:0.04em;color:var(--ink-muted);font-weight:700;margin-right:0.2rem;">Malaria Engine:</span>
            <button type="button" class="ctl-btn" data-ml-engine="yolo" aria-pressed="true">YOLO11-Nano Exact WHO Boxes (10.6 MB)</button>
            <button type="button" class="ctl-btn" data-ml-engine="pyramid" aria-pressed="false">Fast 2-Scale Pyramid Triage (5.8 MB · Best for 4K Thick)</button>
          </div>
          <div id="ml-demos-malaria" style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Real clinical malaria demo slides">
            <button type="button" class="ctl-btn" data-ml-demo="ug_kiruddu" aria-pressed="false">1. Uganda Kiruddu (Makerere · YOLO)</button>
            <button type="button" class="ctl-btn" data-ml-demo="gh_accra" aria-pressed="false">2. Ghana Accra (Unseen West Africa · YOLO)</button>
            <button type="button" class="ctl-btn" data-ml-demo="br_pv" aria-pressed="false">3. Brazil P. vivax (South America · YOLO)</button>
            <button type="button" class="ctl-btn" data-ml-demo="tz_inf" aria-pressed="false">4. Tanzania 4K Thick (Infected)</button>
            <button type="button" class="ctl-btn" data-ml-demo="tz_uninf" aria-pressed="false">5. Tanzania 4K Thick (Uninfected)</button>
            <button type="button" class="ctl-btn" data-ml-demo="eu_pf" aria-pressed="false">6. Europe MP-IDB P. falciparum</button>
          </div>
          <div id="ml-demos-tb" hidden style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Real clinical tuberculosis demo slides">
            <button type="button" class="ctl-btn" data-ml-demo="tb_pos" aria-pressed="false">1. Uganda ZN Sputum — AFB-Positive TB</button>
            <button type="button" class="ctl-btn" data-ml-demo="tb_neg" aria-pressed="false">2. Uganda ZN Sputum — AFB-Negative Control</button>
            <button type="button" class="ctl-btn" data-ml-demo="tb_usa" aria-pressed="false">3. USA ARUP Labs Kinyoun — AFB-Positive (2nd Continent)</button>
          </div>
          <div id="ml-demos-helminth" hidden style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Real clinical helminth egg demo slides">
            <button type="button" class="ctl-btn" data-ml-demo="egg_ascaris" aria-pressed="false">1. Ascaris lumbricoides (Roundworm)</button>
            <button type="button" class="ctl-btn" data-ml-demo="egg_hookworm" aria-pressed="false">2. Hookworm Egg (Childhood Anaemia)</button>
            <button type="button" class="ctl-btn" data-ml-demo="egg_trichuris" aria-pressed="false">3. Trichuris trichiura (Whipworm)</button>
          </div>
          <div id="ml-demos-sickle" hidden style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Real clinical sickle cell demo slides">
            <button type="button" class="ctl-btn" data-ml-demo="sc_pos" aria-pressed="false">1. Sickle Cell Disease (Crescent RBCs)</button>
            <button type="button" class="ctl-btn" data-ml-demo="sc_norm" aria-pressed="false">2. Normal RBC Control (Non-Sickle)</button>
          </div>
          <div id="ml-demos-anemia" hidden style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Zero-hardware pediatric anaemia eyelid demos">
            <button type="button" class="ctl-btn" data-ml-demo="an_pos" aria-pressed="false">1. Ghana Child Eyelid — Anaemic (No Microscope!)</button>
            <button type="button" class="ctl-btn" data-ml-demo="an_norm" aria-pressed="false">2. Ghana Child Eyelid — Non-Anaemic Control</button>
          </div>
          <div id="ml-demos-jaundice" hidden style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Zero-hardware card-free neonatal jaundice demos">
            <button type="button" class="ctl-btn" data-ml-demo="jn_pos" aria-pressed="false">1. Newborn Skin — Neonatal Jaundice Positive (Card-Free!)</button>
            <button type="button" class="ctl-btn" data-ml-demo="jn_norm" aria-pressed="false">2. Newborn Skin — Healthy Control</button>
          </div>
          <div id="ml-demos-pneumonia" hidden style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Pediatric pneumonia chest X-ray lightbox demos">
            <button type="button" class="ctl-btn" data-ml-demo="pn_pos" aria-pressed="false">1. Child Chest X-Ray — Pediatric Pneumonia Positive (Lightbox Phone AI)</button>
            <button type="button" class="ctl-btn" data-ml-demo="pn_norm" aria-pressed="false">2. Child Chest X-Ray — Normal Clear Lungs Control</button>
          </div>
          <div id="ml-demos-snakebite" hidden style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.85rem;" role="group" aria-label="Zero-hardware venomous snakebite field-photo demos">
            <button type="button" class="ctl-btn" data-ml-demo="sn_ven" aria-pressed="false">1. Many-banded Krait (B. multicinctus) — WHO Cat 1 Venomous (Night Flash!)</button>
            <button type="button" class="ctl-btn" data-ml-demo="sn_non" aria-pressed="false">2. Radiated Rat Snake (C. radiatus) — Non-Venomous Field Lookalike</button>
          </div>
          <div id="ml-web-drop" style="border:1.5px dashed var(--rule);border-radius:6px;background:var(--bg-elev);padding:0.75rem 1rem;margin-bottom:0.85rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.65rem;cursor:pointer;transition:border-color 0.15s,background 0.15s;">
            <div style="font-size:0.84rem;color:var(--ink-muted);">
              <strong style="color:var(--ink);">Or drop your own Malaria, TB, Stool Egg, or Sickle Cell JPG / PNG here</strong> (processed 100% locally — 0 bytes leave your device).
            </div>
            <label style="display:inline-flex;align-items:center;gap:0.4rem;cursor:pointer;font-family:var(--font-meta);font-size:0.76rem;font-weight:600;padding:0.35rem 0.7rem;border:1px solid var(--rule);border-radius:4px;background:var(--bg);">
              <span>Choose Slide Image</span>
              <input id="ml-web-file" type="file" accept="image/*" style="display:none;">
            </label>
          </div>
          <div id="ml-web-status" style="font-family:var(--font-meta);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.75rem;">Ready — pick a disease mode and click any of the 22 real clinical images above (or drop your own microscope / camera photo) to run 100% offline WASM detection.</div>
          <section class="stat-ledger" style="margin:0 0 0.9rem;" aria-label="Live offline microscopy inference readouts">
            <div class="stat-cell">
              <div class="stat-k">Conformal Triage Verdict</div>
              <div class="stat-v" id="ml-res-verdict" style="font-size:1.05rem;">—</div>
              <div class="stat-sub" id="ml-res-verdict-sub">Click a slide to run local AI</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Detected Objects / Regions</div>
              <div class="stat-v" id="ml-res-boxes" style="font-size:1.05rem;">—</div>
              <div class="stat-sub" id="ml-res-boxes-sub">Red = Parasite/AFB/Egg/Sickle · Navy = WBC</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Species / WHO Density / Class</div>
              <div class="stat-v" id="ml-res-who" style="font-size:1.05rem;">—</div>
              <div class="stat-sub" id="ml-res-who-sub">Exact WHO parasites/&mu;L · 4-Species · 11-Egg</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Focus Gate &amp; Speed</div>
              <div class="stat-v" id="ml-res-gate" style="font-size:1.05rem;">—</div>
              <div class="stat-sub" id="ml-res-gate-sub">Laplacian sharpness + local WASM ms</div>
            </div>
          </section>
          <div style="background:#0B1320;border-radius:6px;padding:0.5rem;text-align:center;overflow:hidden;">
            <canvas id="ml-web-canvas" width="760" height="360" style="max-width:100%;height:auto;display:block;margin:0 auto;border-radius:4px;background:#111B2E;"></canvas>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.5rem;margin-top:0.55rem;font-family:var(--font-meta);font-size:0.74rem;color:var(--ink-muted);">
            <span><strong style="color:#B42318;">&#9632; Red box</strong> = Parasite / TB AFB / Egg / Sickle &nbsp;&middot;&nbsp; <strong style="color:#1B4965;">&#9632; Navy box</strong> = Human WBC anchor &nbsp;&middot;&nbsp; <strong style="color:#D97706;">&#9634; Dashed amber</strong> = Rejected stain artifact</span>
            <span>Research prototype (not a certified medical device) &middot; MIT-licensed ONNX weights</span>
          </div>
        </div>
        <div class="figure-block" style="padding:1.05rem 1.2rem;margin-top:0.85rem;margin-bottom:1.15rem;">
          <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);margin-bottom:0.35rem;">v1 Thin-Smear Simulator (<span id="em-onnx-size">1.61 MB INT8</span> · <span id="em-onnx-speed">1.15s / 100 cells</span> on 1 CPU thread)</div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;margin-bottom:0.85rem;">
            <div>
              <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-impact);font-weight:700;">Interactive Clinic Hardware &amp; Human-Deferral Simulator</div>
              <h3 style="font-family:var(--font-serif);font-size:1.22rem;margin:0.1rem 0 0;">Pick a Rural Clinic Environment &amp; Adjust the Safety Cutoff</h3>
            </div>
            <div class="view-toggle-bar" style="margin:0;" role="group" aria-label="Simulated clinic domain">
              <button type="button" class="ctl-btn" data-em-dom="clean_lab" aria-pressed="false">Clean Lab</button>
              <button type="button" class="ctl-btn" data-em-dom="clinic_b_stain_shift" aria-pressed="false">Stain Shift</button>
              <button type="button" class="ctl-btn" data-em-dom="clinic_c_cheap_phone" aria-pressed="true">Cheap Rural Phone</button>
              <button type="button" class="ctl-btn" data-em-dom="clinic_d_harsh_field" aria-pressed="false">Harsh Field Blur</button>
            </div>
          </div>
          <p id="em-domain-desc" style="font-size:0.85rem;color:var(--ink-muted);margin:0 0 0.8rem;">Budget phone clipped to eyepiece: dim light, grainy sensor noise, mild blur, heavy JPEG compression (Q28).</p>
          <div style="margin-bottom:0.9rem;">
            <label for="em-safety-slider" style="display:flex;justify-content:space-between;font-family:var(--font-meta);font-size:0.78rem;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.3rem;">
              <span>Human-Deferral Safety Valve (Strictness — higher defers more blurry smears to a human)</span>
              <strong id="em-safety-val" style="color:var(--good);">92% confidence cutoff</strong>
            </label>
            <input id="em-safety-slider" type="range" min="50" max="98" step="1" value="92" style="width:100%;accent-color:var(--good);">
            <div style="display:flex;justify-content:space-between;font-family:var(--font-meta);font-size:0.7rem;color:var(--ink-muted);">
              <span>50% (Auto-read 100%, no safety valve)</span><span>92% (Calibrated Conformal Sweet Spot)</span><span>98% (Max Safety)</span>
            </div>
          </div>
          <section class="stat-ledger" style="margin:0;" aria-label="Live Edge Malaria simulation metrics">
            <div class="stat-cell">
              <div class="stat-k">Standard Lab AI</div>
              <div class="stat-v is-bad" id="em-sim-std">—</div>
              <div class="stat-sub" id="em-sim-std-sub">Baseline without domain adaptation</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Adapted 1.61 MB AI</div>
              <div class="stat-v is-accent" id="em-sim-da">—</div>
              <div class="stat-sub" id="em-sim-da-sub">Stain+phone invariant MobileNetV3</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Safe Auto-Read Acc.</div>
              <div class="stat-v is-good" id="em-sim-conf">—</div>
              <div class="stat-sub" id="em-sim-conf-sub">Accuracy on non-deferred cells</div>
            </div>
            <div class="stat-cell">
              <div class="stat-k">Sent to Human Tech</div>
              <div class="stat-v" id="em-sim-def">—</div>
              <div class="stat-sub" id="em-sim-def-sub">Workload shifted off clinic staff</div>
            </div>
          </section>
        </div>
        <div class="table-wrap">
          <table class="almanac-table">
            <thead>
              <tr>
                <th data-tip="Simulated clinic hardware and Giemsa staining environment across 5,512 held-out NIH blood smears.">Test Clinic Domain (n = 5,512 smears)</th>
                <th class="num" data-tip="Accuracy of a standard MobileNetV3-Small trained only on clean reference lab images.">Clean Baseline</th>
                <th class="num" data-tip="Accuracy of our 1.61 MB Stain+Phone Domain-Adapted model on 100% of smears.">Domain-Adapted</th>
                <th class="num" data-tip="Percentage-point accuracy gain over the clean-trained baseline.">Gain</th>
                <th class="num" data-tip="Accuracy on smears accepted by the Split Conformal safety valve (calibrated τ = 0.925).">Conformal Acc.</th>
                <th class="num" data-tip="Share of smears read automatically offline vs deferred to a human microscopist.">Auto / Human Split</th>
              </tr>
            </thead>
            <tbody id="em-tbody"></tbody>
          </table>
        </div>
        <div id="em-thick-panel" class="figure-block" style="padding:1.05rem 1.2rem;margin-top:1.15rem;"></div>
      </section>

      <section id="panel-bottlenecks" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Global &amp; Australian Bottleneck &amp; Care-Cascade Registry (All 75 QLAR Causes &middot; 375 Causal Stages):</strong> Click any cause below to inspect its exact <strong>5-stage end-to-end flow (Stage 0 &rarr; Stage 4)</strong>, see which stage is actually killing people or causing suffering, spot <strong>neglected quick-win steps</strong> nobody has fixed yet, and check active startups/NGOs &amp; published baselines.
        </div>
        <section class="stat-ledger" style="margin:0.85rem 0 1rem;" aria-label="Bottleneck Registry summary KPIs">
          <div class="stat-cell">
            <div class="stat-k">QLAR Causes Mapped</div>
            <div class="stat-v" id="bn-kpi-causes">75</div>
            <div class="stat-sub" id="bn-kpi-causes-sub">45 Global &middot; 25 Australia &middot; 5 Frontier</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Causal Stages Audited</div>
            <div class="stat-v" id="bn-kpi-stages">375</div>
            <div class="stat-sub">5-stage flow per cause (Exposure &rarr; Outcome)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Fixes Already Built Live</div>
            <div class="stat-v is-good" id="bn-kpi-built">—</div>
            <div class="stat-sub">Live tools, maps &amp; offline AI models</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Neglected Quick-Win Queue</div>
            <div class="stat-v is-accent" id="bn-kpi-next">—</div>
            <div class="stat-sub" id="bn-kpi-next-sub">Next Data/AI builds + Policy/Data levers</div>
          </div>
        </section>
        <div class="figure-block" style="padding:0.9rem 1.1rem;margin-bottom:0.95rem;">
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;justify-content:space-between;margin-bottom:0.65rem;">
            <div class="view-toggle-bar" style="margin:0;flex-wrap:wrap;" role="group" aria-label="Filter bottlenecks by scope">
              <button type="button" class="ctl-btn" data-bn-lens="ALL" aria-pressed="true">All 75 Causes</button>
              <button type="button" class="ctl-btn" data-bn-lens="global_human" aria-pressed="false">Global Human (45)</button>
              <button type="button" class="ctl-btn" data-bn-lens="australia" aria-pressed="false">Australia Domestic (25)</button>
              <button type="button" class="ctl-btn" data-bn-lens="frontier_ea" aria-pressed="false">Frontier &amp; Animals (5)</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
              <select id="bn-sat-filter" class="ctl-input" style="min-width:190px;" aria-label="Filter by field saturation">
                <option value="ALL">All Saturation Tiers</option>
                <option value="Completely Neglected">Completely Neglected (20)</option>
                <option value="Under-Served Niche">Under-Served Niche (22)</option>
                <option value="Active (Gap Remains)">Active — Gap Remains (30)</option>
                <option value="Crowded (Target Niche)">Crowded — Target Niche (3)</option>
              </select>
              <select id="bn-status-filter" class="ctl-input" style="min-width:210px;" aria-label="Filter by action status">
                <option value="ALL">All Action Statuses</option>
                <option value="built_live">We Built a Live Fix (44)</option>
                <option value="next_ai_build">Quick Neglected Data/AI Fix Next (2)</option>
                <option value="policy_data_lever">Policy / Public-Data Lever (27)</option>
                <option value="capital_partner">Capital / Logistics Partner (2)</option>
              </select>
              <input id="bn-search" type="search" class="ctl-input" placeholder="Search cause, org, stage, drug (e.g. pesticide, rabies, morphine)..." style="min-width:250px;">
            </div>
          </div>
          <div id="bn-count" style="font-family:var(--font-meta);font-size:0.78rem;color:var(--ink-muted);">Loading 58-cause Bottleneck &amp; Care-Cascade Registry...</div>
        </div>
        <div class="table-wrap">
          <table id="bn-table" class="almanac-table">
            <thead>
              <tr>
                <th data-sort="name" class="is-sortable" data-tip="Click any cause row to expand its full 5-stage visual flow pipeline (Stage 0 to Stage 4).">Cause &amp; Scope (Click Row to Open Flow)</th>
                <th data-sort="annual_deaths_k" class="num is-sortable" data-tip="Estimated annual deaths (thousands/yr) or non-fatal morbidity/welfare burden.">Annual Deaths</th>
                <th data-sort="spend_usd_m" class="num is-sortable" data-tip="Approximate annual global or domestic funding targeting this issue (US$M/yr).">Annual Spend</th>
                <th data-sort="killer_stage" class="is-sortable" data-tip="The single stage in the 5-step pipeline causing the largest share of deaths or suffering.">Primary (#1 Killer) Stage</th>
                <th data-sort="neglected_score" class="num is-sortable" aria-sort="descending" data-tip="Composite 0-100 score weighting how neglected AND fixable the weakest bottleneck step is.">Neglected Fix Score</th>
                <th data-sort="action_status" class="is-sortable" data-tip="Whether we already built a live tool/model, have a fast zero-hardware Data/AI build next, or need policy/capital leverage.">Registry Status</th>
              </tr>
            </thead>
            <tbody id="bn-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-neglected-gaps" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Three Pennies-a-Life Global Policy Blind Spots (208 Countries &middot; 100% Official UN/WHO/PAN Data):</strong> Joining <strong>WHO/UNICEF WUENIC 2025</strong> (<code>HepB_BD</code> vs <code>HepB3</code>), <strong>UN INCB Narcotic Drugs 2025</strong> (2022&ndash;24 opioid S-DDD), <strong>WHO GHO</strong> (oral morphine &amp; 2000&ndash;2023 suicide), and <strong>PAN International 7th Ed. (Dec 2024)</strong>. Read <a href="/dispatches/global-three-pennies-a-life-policy-blind-spots-2026/">Dispatch 59 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin:0.85rem 0 1rem;" aria-label="Three Policy Blind Spots headline KPIs">
          <div class="stat-cell">
            <div class="stat-k">Unprotected Newborns / Yr</div>
            <div class="stat-v is-bad" id="ng-kpi-hepb">74.0M</div>
            <div class="stat-sub" id="ng-kpi-hepb-sub">WHO Africa: 10.8% BD vs 75.6% HepB3 (35.8M/yr)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Below INCB Morphine Floor</div>
            <div class="stat-v is-bad" id="ng-kpi-morph">6.02B (74.7%)</div>
            <div class="stat-sub" id="ng-kpi-morph-sub">1,045&times; high-vs-low income opioid S-DDD gap</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">No Public Oral Morphine</div>
            <div class="stat-v is-accent" id="ng-kpi-oral">84 / 183</div>
            <div class="stat-sub" id="ng-kpi-oral-sub">WHO NCD survey (31/44 African nations)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Paraquat Still Unbanned</div>
            <div class="stat-v is-bad" id="ng-kpi-pest">95 / 166</div>
            <div class="stat-sub" id="ng-kpi-pest-sub">Legal in India, USA &amp; AU &middot; Al-phosphide 3 bans</div>
          </div>
        </section>
        <div id="ng-exp-strip" class="figure-block" style="padding:0.85rem 1.05rem;margin-bottom:0.9rem;display:none;"></div>
        <div class="view-toggle-bar" role="group" aria-label="Neglected policy blind spot view">
          <span class="view-toggle-lbl">Blind Spot:</span>
          <button type="button" class="ctl-btn" data-ng-view="all" aria-pressed="true">All 3 Blind Spots (208 Nations)</button>
          <button type="button" class="ctl-btn" data-ng-view="hepb" aria-pressed="false">1. $0.25 Hep-B Birth Dose</button>
          <button type="button" class="ctl-btn" data-ng-view="morphine" aria-pressed="false">2. $0.01 Morphine Desert (INCB)</button>
          <button type="button" class="ctl-btn" data-ng-view="pesticides" aria-pressed="false">3. Lethal Pesticide Bans &times; Suicide</button>
        </div>
        <div class="controls-bar" style="flex-wrap:wrap;gap:0.5rem;">
          <select id="ng-region-filter" class="ctl-input" style="min-width:190px;" aria-label="Filter by WHO region">
            <option value="ALL">All WHO Regions</option>
            <option value="AFR">Africa (WHO AFRO)</option>
            <option value="SEAR">South-East Asia (SEARO)</option>
            <option value="EMR">Eastern Mediterranean (EMRO)</option>
            <option value="AMR">Americas (AMRO)</option>
            <option value="WPR">Western Pacific (WPRO)</option>
            <option value="EUR">Europe (EURO)</option>
          </select>
          <select id="ng-income-filter" class="ctl-input" style="min-width:185px;" aria-label="Filter by income group">
            <option value="ALL">All Income Groups</option>
            <option value="Low income">Low income</option>
            <option value="Lower middle income">Lower middle income</option>
            <option value="Upper middle income">Upper middle income</option>
            <option value="High income">High income</option>
          </select>
          <input id="ng-search" type="search" class="ctl-input" placeholder="Search country (e.g. Nigeria, Uganda, Australia, India, Sri Lanka)..." style="min-width:240px;">
          <span class="ctl-count" id="ng-count">Loading 208 countries…</span>
        </div>
        <div class="table-wrap">
          <table id="ng-table" class="almanac-table">
            <thead id="ng-thead"></thead>
            <tbody id="ng-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-preventable-gaps" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Three More Zero-Excuse Global Killers (200 Countries &middot; 100% Official WHO &amp; UNICEF Feeds):</strong> Joining <strong>WHO/UNICEF WUENIC 2025</strong> (<code>IM_HPV</code>) &times; <strong>WHO Cervical Screening</strong>, <strong>WHO Global Health Estimates 2021 Drowning</strong> (2000&ndash;2021), and <strong>WHO NTD Rabies 2024</strong> (<code>NTD_RAB2</code>). Read <a href="/dispatches/global-hpv-drowning-rabies-preventable-killers-2026/">Dispatch 60 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin:0.85rem 0 1rem;" aria-label="HPV, Drowning and Rabies headline KPIs">
          <div class="stat-cell">
            <div class="stat-k">Global HPV Coverage (2025)</div>
            <div class="stat-v is-accent" id="pg-kpi-hpv">29.8%</div>
            <div class="stat-sub" id="pg-kpi-hpv-sub">WHO Africa 54.2% &gt; Europe 41.0% &middot; 87 nations 0%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">LMIC Cervical Screening</div>
            <div class="stat-v is-bad" id="pg-kpi-scr">6.1%</div>
            <div class="stat-sub" id="pg-kpi-scr-sub">vs High-Income 74.2% (Australia 79.0% HPV DNA)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Annual Drownings (WHO 2021)</div>
            <div class="stat-v is-bad" id="pg-kpi-dr">297,494</div>
            <div class="stat-sub" id="pg-kpi-dr-sub">Low-income 3.2&times; rich &middot; Bangladesh &minus;67.7%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Rabies Officially Reported</div>
            <div class="stat-v is-bad" id="pg-kpi-rab">3,439 / yr</div>
            <div class="stat-sub" id="pg-kpi-rab-sub">Only 5.8% of ~59k est. &middot; Americas 17/yr (&minus;95%)</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Preventable killers view">
          <span class="view-toggle-lbl">Killer:</span>
          <button type="button" class="ctl-btn" data-pg-view="all" aria-pressed="true">All 3 Killers (200 Nations)</button>
          <button type="button" class="ctl-btn" data-pg-view="hpv" aria-pressed="false">1. 1-Dose HPV &amp; Cervical Cancer</button>
          <button type="button" class="ctl-btn" data-pg-view="drowning" aria-pressed="false">2. Childhood &amp; Global Drowning</button>
          <button type="button" class="ctl-btn" data-pg-view="rabies" aria-pressed="false">3. Dog-Mediated Rabies</button>
        </div>
        <div class="controls-bar" style="flex-wrap:wrap;gap:0.5rem;">
          <select id="pg-region-filter" class="ctl-input" style="min-width:190px;" aria-label="Filter by WHO region">
            <option value="ALL">All WHO Regions</option>
            <option value="AFR">Africa (WHO AFRO)</option>
            <option value="SEAR">South-East Asia (SEARO)</option>
            <option value="EMR">Eastern Mediterranean (EMRO)</option>
            <option value="AMR">Americas (AMRO)</option>
            <option value="WPR">Western Pacific (WPRO)</option>
            <option value="EUR">Europe (EURO)</option>
          </select>
          <select id="pg-income-filter" class="ctl-input" style="min-width:185px;" aria-label="Filter by income group">
            <option value="ALL">All Income Groups</option>
            <option value="Low income">Low income</option>
            <option value="Lower middle income">Lower middle income</option>
            <option value="Upper middle income">Upper middle income</option>
            <option value="High income">High income</option>
          </select>
          <input id="pg-search" type="search" class="ctl-input" placeholder="Search country (e.g. Tanzania, India, Bangladesh, Philippines, Australia)..." style="min-width:240px;">
          <span class="ctl-count" id="pg-count">Loading 200 countries…</span>
        </div>
        <div class="table-wrap">
          <table id="pg-table" class="almanac-table">
            <thead id="pg-thead"></thead>
            <tbody id="pg-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-neglected-infra" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Three Silent Household &amp; Clinic Killers (214 Countries &middot; 100% Official WHO GHO 2023&ndash;24 &amp; UNICEF Feeds):</strong> Joining <strong>Clean Cooking Fuels &amp; Household Air Deaths</strong> (<code>AIR_11</code>), <strong>Child Diarrhoea $0.10 ORS &amp; WASH Deaths</strong> (<code>UNICEF_ORS</code> &times; <code>WSH_10</code>), and <strong>Basic Soap-and-Water Handwashing &amp; Safe Sanitation</strong> (upstream of 1.27M AMR sepsis deaths/yr). Read <a href="/dispatches/global-cookstove-smoke-wash-ors-sepsis-2026/">Dispatch 61 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin:0.85rem 0 1rem;" aria-label="Cookstove, ORS and WASH headline KPIs">
          <div class="stat-cell">
            <div class="stat-k">Polluting Cookstoves (2024)</div>
            <div class="stat-v is-bad" id="ni-kpi-cook">1.96B</div>
            <div class="stat-sub" id="ni-kpi-cook-sub">2.75M deaths/yr &middot; WHO Africa 25.2% clean</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Sick Kids Getting $0.10 ORS</div>
            <div class="stat-v is-accent" id="ni-kpi-ors">44.9%</div>
            <div class="stat-sub" id="ni-kpi-ors-sub">WHO Africa 38.1% vs Bangladesh 77.0%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">No Basic Soap &amp; Water</div>
            <div class="stat-v is-bad" id="ni-kpi-hyg">1.45B</div>
            <div class="stat-sub" id="ni-kpi-hyg-sub">WHO Africa 28.2% hygiene &middot; 27.7% safe san</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">WASH Diarrhoea Deaths</div>
            <div class="stat-v is-bad" id="ni-kpi-wsh">831,385 / yr</div>
            <div class="stat-sub" id="ni-kpi-wsh-sub">Incl. 275,953 children under 5 (WHO 2023)</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Household & clinic killers view">
          <span class="view-toggle-lbl">Focus:</span>
          <button type="button" class="ctl-btn" data-ni-view="all" aria-pressed="true">All 3 Killers (214 Nations)</button>
          <button type="button" class="ctl-btn" data-ni-view="cook" aria-pressed="false">1. Indoor Cookstove Smoke</button>
          <button type="button" class="ctl-btn" data-ni-view="ors" aria-pressed="false">2. Child Diarrhoea &amp; $0.10 ORS</button>
          <button type="button" class="ctl-btn" data-ni-view="wash" aria-pressed="false">3. Soap, Sanitation &amp; AMR Upstream</button>
        </div>
        <div class="controls-bar" style="flex-wrap:wrap;gap:0.5rem;">
          <select id="ni-region-filter" class="ctl-input" style="min-width:190px;" aria-label="Filter by WHO region">
            <option value="ALL">All WHO Regions</option>
            <option value="AFR">Africa (WHO AFRO)</option>
            <option value="SEAR">South-East Asia (SEARO)</option>
            <option value="EMR">Eastern Mediterranean (EMRO)</option>
            <option value="AMR">Americas (AMRO)</option>
            <option value="WPR">Western Pacific (WPRO)</option>
            <option value="EUR">Europe (EURO)</option>
          </select>
          <select id="ni-income-filter" class="ctl-input" style="min-width:185px;" aria-label="Filter by income group">
            <option value="ALL">All Income Groups</option>
            <option value="Low income">Low income</option>
            <option value="Lower middle income">Lower middle income</option>
            <option value="Upper middle income">Upper middle income</option>
            <option value="High income">High income</option>
          </select>
          <input id="ni-search" type="search" class="ctl-input" placeholder="Search country (e.g. Uganda, Ethiopia, Nigeria, India, Bangladesh)..." style="min-width:240px;">
          <span class="ctl-count" id="ni-count">Loading 214 countries…</span>
        </div>
        <div class="table-wrap">
          <table id="ni-table" class="almanac-table">
            <thead id="ni-thead"></thead>
            <tbody id="ni-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-ncd-lead-gaps" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Three Silent Policy &amp; NCD Blind Spots (197 Countries &middot; 100% Official WHO GHO 2024 &amp; MPOWER Feeds):</strong> Joining <strong>Legally-Binding Lead Paint Controls</strong> (<code>LEADCONTROL 2024</code>), <strong>Cigarette Total Tax Share vs WHO&rsquo;s 75% Floor</strong> (<code>TOBACCO_MPOWER_R_TAX 2024</code>), and the <strong>4-Stage Hypertension Care Cascade</strong> (<code>Prevalent &rarr; Diagnosed &rarr; Treated &rarr; Controlled</code>, adults 30&ndash;79). Read <a href="/dispatches/global-lead-paint-tobacco-tax-hypertension-2026/">Dispatch 62 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin:0.85rem 0 1rem;" aria-label="Lead paint, tobacco tax and hypertension headline KPIs">
          <div class="stat-cell">
            <div class="stat-k">No Binding Lead Paint Law</div>
            <div class="stat-v is-bad" id="nl-kpi-lead">70 / 164 nations</div>
            <div class="stat-sub" id="nl-kpi-lead-sub">1.30B people &middot; WHO Africa 32/39 (82.1%) lack laws</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Below 75% Tobacco Tax Floor</div>
            <div class="stat-v is-bad" id="nl-kpi-tob">154 / 194 nations</div>
            <div class="stat-sub" id="nl-kpi-tob-sub">6.81B (84.7%) &middot; Only 1/47 Africa (Mauritius)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Global BP Controlled (30&ndash;79)</div>
            <div class="stat-v is-accent" id="nl-kpi-hyp">18.8% controlled</div>
            <div class="stat-sub" id="nl-kpi-hyp-sub">Global 33.3% prev &rarr; 50.6% diag &rarr; 38.9% treat</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Triple-Failure Countries</div>
            <div class="stat-v is-bad" id="nl-kpi-triple">58 countries</div>
            <div class="stat-sub" id="nl-kpi-triple-sub">1.10B people fail all 3 WHO benchmarks at once</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Lead, tobacco and hypertension view">
          <span class="view-toggle-lbl">Focus:</span>
          <button type="button" class="ctl-btn" data-nl-view="all" aria-pressed="true">All 3 Policy Gaps (197 Nations)</button>
          <button type="button" class="ctl-btn" data-nl-view="lead" aria-pressed="false">1. Lead Paint Laws (164)</button>
          <button type="button" class="ctl-btn" data-nl-view="tobacco" aria-pressed="false">2. Tobacco Tax Floor (194)</button>
          <button type="button" class="ctl-btn" data-nl-view="hypertension" aria-pressed="false">3. Hypertension 4-Stage Cascade (194)</button>
        </div>
        <div class="controls-bar" style="flex-wrap:wrap;gap:0.5rem;">
          <select id="nl-region-filter" class="ctl-input" style="min-width:190px;" aria-label="Filter by WHO region">
            <option value="ALL">All WHO Regions</option>
            <option value="Africa">Africa (WHO AFRO)</option>
            <option value="South-East Asia">South-East Asia (SEARO)</option>
            <option value="Eastern Mediterranean">Eastern Mediterranean (EMRO)</option>
            <option value="Americas">Americas (AMRO)</option>
            <option value="Western Pacific">Western Pacific (WPRO)</option>
            <option value="Europe">Europe (EURO)</option>
          </select>
          <select id="nl-income-filter" class="ctl-input" style="min-width:185px;" aria-label="Filter by income group">
            <option value="ALL">All Income Groups</option>
            <option value="Low income">Low income</option>
            <option value="Lower middle income">Lower middle income</option>
            <option value="Upper middle income">Upper middle income</option>
            <option value="High income">High income</option>
          </select>
          <label style="display:inline-flex;align-items:center;gap:0.35rem;font-family:var(--font-meta);font-size:0.78rem;color:var(--ink);cursor:pointer;padding:0.25rem 0.55rem;border:1px solid var(--rule);border-radius:4px;background:var(--bg-elev);">
            <input id="nl-triple-only" type="checkbox">
            <span>Triple-Fail Only (58)</span>
          </label>
          <input id="nl-search" type="search" class="ctl-input" placeholder="Search country (e.g. Nigeria, Indonesia, Australia, Canada, India, USA)..." style="min-width:240px;">
          <span class="ctl-count" id="nl-count">Loading 197 countries…</span>
        </div>
        <div class="table-wrap">
          <table id="nl-table" class="almanac-table">
            <thead id="nl-thead"></thead>
            <tbody id="nl-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-fortification-road-mental" class="tab-panel" role="tabpanel" hidden>
        <div class="note-strip">
          <strong>Three Hidden Global Burden &amp; Workforce Deserts (196 Countries &middot; 100% Official WHO GHO Feeds):</strong> Joining <strong>Child &amp; Maternal Anaemia</strong> (<code>NUTRITION_ANAEMIA_*</code>), <strong>Road Traffic Deaths &amp; Child Car-Seat Laws</strong> (<code>RS_196 / RS_198 / RS_213</code>), and the <strong>129&times; Global Psychiatrist Workforce Desert</strong> (<code>WHO Mental Health Atlas MH_6 / MH_7 / MH_9</code>). Read <a href="/dispatches/global-anaemia-road-safety-mental-health-desert-2026/">Dispatch 63 &rarr;</a>
        </div>
        <section class="stat-ledger" style="margin:0.85rem 0 1rem;" aria-label="Anaemia, road safety and mental health headline KPIs">
          <div class="stat-cell">
            <div class="stat-k">Anaemic Children (6&ndash;59 mo)</div>
            <div class="stat-v is-bad" id="frm-kpi-an">269.2M kids</div>
            <div class="stat-sub" id="frm-kpi-an-sub">61 nations &ge;40% severe &middot; WHO Africa 59.3%</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Road Traffic Deaths</div>
            <div class="stat-v is-bad" id="frm-kpi-rd">1.16M / yr</div>
            <div class="stat-sub" id="frm-kpi-rd-sub">91/175 nations lack child car-seat laws</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Psychiatrist Rich/Poor Gap</div>
            <div class="stat-v is-accent" id="frm-kpi-mh">128.7&times; gap</div>
            <div class="stat-sub" id="frm-kpi-mh-sub">High-income 11.58 vs low-income 0.09/100k (3.36B &lt;1)</div>
          </div>
          <div class="stat-cell">
            <div class="stat-k">Triple-Crisis Countries</div>
            <div class="stat-v is-bad" id="frm-kpi-tri">32 countries</div>
            <div class="stat-sub" id="frm-kpi-tri-sub">2.35B people in all 3 crises simultaneously</div>
          </div>
        </section>
        <div class="view-toggle-bar" role="group" aria-label="Anaemia, road safety and mental health view">
          <span class="view-toggle-lbl">Focus:</span>
          <button type="button" class="ctl-btn" data-frm-view="all" aria-pressed="true">All 3 Deserts (196 Nations)</button>
          <button type="button" class="ctl-btn" data-frm-view="anaemia" aria-pressed="false">1. Child &amp; Maternal Anaemia (195)</button>
          <button type="button" class="ctl-btn" data-frm-view="roads" aria-pressed="false">2. Road Deaths &amp; Car-Seat Laws (195)</button>
          <button type="button" class="ctl-btn" data-frm-view="mental" aria-pressed="false">3. Psychiatrist Workforce Desert (146)</button>
        </div>
        <div class="controls-bar" style="flex-wrap:wrap;gap:0.5rem;">
          <select id="frm-region-filter" class="ctl-input" style="min-width:190px;" aria-label="Filter by WHO region">
            <option value="ALL">All WHO Regions</option>
            <option value="Africa">Africa (WHO AFRO)</option>
            <option value="South-East Asia">South-East Asia (SEARO)</option>
            <option value="Eastern Mediterranean">Eastern Mediterranean (EMRO)</option>
            <option value="Americas">Americas (AMRO)</option>
            <option value="Western Pacific">Western Pacific (WPRO)</option>
            <option value="Europe">Europe (EURO)</option>
          </select>
          <select id="frm-income-filter" class="ctl-input" style="min-width:185px;" aria-label="Filter by income group">
            <option value="ALL">All Income Groups</option>
            <option value="Low income">Low income</option>
            <option value="Lower middle income">Lower middle income</option>
            <option value="Upper middle income">Upper middle income</option>
            <option value="High income">High income</option>
          </select>
          <label style="display:inline-flex;align-items:center;gap:0.35rem;font-family:var(--font-meta);font-size:0.78rem;color:var(--ink);cursor:pointer;padding:0.25rem 0.55rem;border:1px solid var(--rule);border-radius:4px;background:var(--bg-elev);">
            <input id="frm-triple-only" type="checkbox">
            <span>Triple-Crisis Only (32)</span>
          </label>
          <input id="frm-search" type="search" class="ctl-input" placeholder="Search country (e.g. India, Nigeria, Kenya, Tanzania, Australia, USA)..." style="min-width:240px;">
          <span class="ctl-count" id="frm-count">Loading 196 countries…</span>
        </div>
        <div class="table-wrap">
          <table id="frm-table" class="almanac-table">
            <thead id="frm-thead"></thead>
            <tbody id="frm-tbody"></tbody>
          </table>
        </div>
      </section>

      <section id="panel-method" class="tab-panel" role="tabpanel" hidden>
        <div class="ql-method-grid">
          <div class="ql-method-item">
            <h3>1. Why Replacement Level (WAR for Welfare)?</h3>
            <p>In sports analytics, Wins Above Replacement measures performance against a freely available baseline. For global welfare, QLAR flips the sign to measure preventable shortfall below a healthy, non-poor baseline — defaulting to the <strong>OECD Frontier (86.5 yr LE, 7.2/10 Cantril Ladder)</strong> with live toggles for <strong>Decent Floor (75 yr)</strong> and <strong>Global Median (73 yr)</strong>.</p>
          </div>
          <div class="ql-method-item">
            <h3>2. Three Non-Double-Counted Pillars</h3>
            <p><strong>Premature Death (YLL)</strong> multiplies annual deaths by remaining replacement life expectancy at age of death. <strong>Illness &amp; Severe Agony (YLD)</strong> splits GBD clinical disability to apply an explicit agony multiplier. <strong>Material Deprivation (QOL)</strong> captures chronic poverty, displacement, and illiteracy via Gallup WELLBYs — with zero mortality assigned to poverty rows so deaths are never double-counted.</p>
          </div>
          <div class="ql-method-item">
            <h3>3. Quantitative INT Scoring (0–100)</h3>
            <p><strong>Importance (25%)</strong> log-scales annual QLAR lost. <strong>Neglectedness (30%)</strong> log-inverts real annual global aid &amp; public spend per QLAR lost (<code>$/QLAR</code>). <strong>Tractability (45%)</strong> measures marginal QLAR gained per $1,000 via the best proven intervention — linked directly to GiveWell Oct 2026 CEAs and 12 verified <code>impactverse</code> models.</p>
          </div>
          <div class="ql-method-item">
            <h3>4. Honest Caveats</h3>
            <p>High-leverage policy advocacy (tobacco taxes, lead paint regulation, morphine reform) carries real political failure risk compared to RCT-backed bednets; check the Evidence Confidence badge on every row. Frontier Animal &amp; Catastrophic Risk lenses depend heavily on subjective moral weights and tail probabilities and are strictly opt-in.</p>
          </div>
        </div>
      </section>
    </div>
    <div class="ql-tooltip" id="qlar-tooltip" role="tooltip"></div>
`;

copyDir(path.join(SRC, 'fonts'), path.join(DIST, 'fonts'));
copyDir(path.join(SRC, 'assets'), path.join(DIST, 'assets'));
copyDir(path.join(SRC, 'styles'), path.join(DIST, 'styles'));
copyDir(path.join(SRC, 'js'), path.join(DIST, 'js'));
// Keep ES module imports version-aligned with <script type="module" src="/js/...?.js?v=..."> so browsers never load stale core.js
for (const entry of fs.readdirSync(path.join(DIST, 'js'))) {
  if (!entry.endsWith('.js')) continue;
  const fp = path.join(DIST, 'js', entry);
  const src = fs.readFileSync(fp, 'utf8');
  const next = src
    .replace(/(from\s+['"]\.\/[^'"]+\.js)(['"])/g, `$1?v=${ASSET_V}$2`)
    .replace(/(['"]\/assets\/[^'"?]+\.json)(['"])/g, `$1?v=${ASSET_V}$2`);
  if (next !== src) fs.writeFileSync(fp, next, 'utf8');
}
copyDir(path.join(SRC, 'vendor'), path.join(DIST, 'vendor'));

const LOCAL_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-crosslinks">
        <div class="ql-wip-art">
          <img src="/assets/desk-crosslinks-banner.jpg" alt="Woodcut editorial illustration of interconnected Australian public data records" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>My Local Record — Community Well-Being Lookup</h1>
          <p class="ql-wip-byline"><strong>Unified Local Dossier &amp; Interactive Map</strong> &nbsp;·&nbsp; <span id="local-total-n">519</span> Australian Councils Merged Across 12 Official Registers</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Click any council on the interactive Australia map — or compare any two councils side-by-side — across ABS SEIFA disadvantage, nearest hospital ED wait, GP bulk billing, NDIS, DSS Rent Assistance &amp; JobSeeker, BITRE road trauma, NSW/VIC family violence, CER solar &amp; home batteries, exposed schools, federal MP expenses, VIC pokies, and NSW DA backlogs.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: ABS SEIFA · AIHW Hospitals &amp; Medicare · NDIA Sep 2026 · DSS Sep 2026 · BITRE Oct 2026 · NSW BOCSAR &amp; VIC CSA · ACARA × NPI · IPEA FY26 · VGCCC · NSW OnlineDA</span>
          </div>
        </div>
      </header>

      <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.15rem;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0.5rem;margin-bottom:0.65rem;">
          <h2 class="figure-title" style="margin:0;">Interactive Australia Well-Being Map (519 Mapped Councils)</h2>
          <span style="font-family:var(--font-meta);font-size:0.74rem;color:var(--ink-muted);">Click any council dot to load its 12-register Report Card &amp; Side-by-Side Comparison below</span>
        </div>
        <div class="view-toggle-bar" style="margin-bottom:0.55rem;" role="group" aria-label="Map metric colour layer">
          <span class="view-toggle-lbl">Colour by:</span>
          <button type="button" class="ctl-btn" data-local-metric="seifa" aria-pressed="true">SEIFA Disadvantage</button>
          <button type="button" class="ctl-btn" data-local-metric="cra" aria-pressed="false">Rent Assistance (%)</button>
          <button type="button" class="ctl-btn" data-local-metric="bb" aria-pressed="false">GP Bulk Billing</button>
          <button type="button" class="ctl-btn" data-local-metric="ndis_u" aria-pressed="false">NDIS Utilisation</button>
          <button type="button" class="ctl-btn" data-local-metric="ed" aria-pressed="false">Hospital ED ≤4h</button>
          <button type="button" class="ctl-btn" data-local-metric="rd" aria-pressed="false">Road Deaths (BITRE)</button>
          <button type="button" class="ctl-btn" data-local-metric="fv" aria-pressed="false">Family Violence (NSW/VIC)</button>
          <button type="button" class="ctl-btn" data-local-metric="bat" aria-pressed="false">Home Batteries (CER)</button>
        </div>
        <div class="view-toggle-bar" style="margin-bottom:0.65rem;" role="group" aria-label="Map region jump">
          <span class="view-toggle-lbl">Zoom to:</span>
          <button type="button" class="ctl-btn" data-local-zoom="all">Australia</button>
          <button type="button" class="ctl-btn" data-local-zoom="nsw">Sydney / NSW</button>
          <button type="button" class="ctl-btn" data-local-zoom="vic">Melbourne / VIC</button>
          <button type="button" class="ctl-btn" data-local-zoom="qld">SE QLD</button>
          <button type="button" class="ctl-btn" data-local-zoom="sa">Adelaide / SA</button>
          <button type="button" class="ctl-btn" data-local-zoom="wa">Perth / WA</button>
          <button type="button" class="ctl-btn" data-local-zoom="tas_nt">Tasmania</button>
        </div>
        <div class="env-map-wrap env-leaflet-host" id="local-council-map" style="height:410px;" aria-label="Interactive pan-and-zoom map of 519 Australian councils coloured by community well-being indicators"></div>
        <div class="env-map-legend" id="local-map-legend" style="margin-top:0.55rem;"></div>
      </div>

      <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.15rem;">
        <div class="controls-bar" style="margin-bottom:0.65rem;">
          <input class="ctl-input" id="local-search" type="search" placeholder="Type any Australian council or electorate (e.g. Latrobe, Brimbank, Blacktown, Tamworth, Whyalla, Mount Isa)…" style="max-width:580px;flex:1;" aria-label="Search Australian council">
        </div>
        <div id="local-matches" style="margin-bottom:0.55rem;"></div>
        <div class="view-toggle-bar" style="margin:0;">
          <span class="view-toggle-lbl">Jump to notable communities:</span>
          <button type="button" class="ctl-btn" data-quick-lga="Latrobe">Latrobe (VIC)</button>
          <button type="button" class="ctl-btn" data-quick-lga="Brimbank">Brimbank (VIC)</button>
          <button type="button" class="ctl-btn" data-quick-lga="Blacktown">Blacktown (NSW)</button>
          <button type="button" class="ctl-btn" data-quick-lga="Tamworth">Tamworth (NSW)</button>
          <button type="button" class="ctl-btn" data-quick-lga="Whyalla">Whyalla (SA)</button>
          <button type="button" class="ctl-btn" data-quick-lga="Mount Isa">Mount Isa (QLD)</button>
          <button type="button" class="ctl-btn" data-quick-lga="Logan">Logan (QLD)</button>
          <button type="button" class="ctl-btn" data-quick-lga="Waverley">Waverley (NSW)</button>
        </div>
      </div>

      <div id="local-report">
        <div class="note-strip">Loading unified 519-council well-being dossier…</div>
      </div>
    </div>
`;

const ELECTORATES_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-spend">
        <div class="ql-wip-art">
          <img src="/assets/desk-spend-banner.jpg" alt="Woodcut editorial illustration of Australian parliament columns, ledgers, and electoral records" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>My Federal Seat — All 150 Australian Electorates</h1>
          <p class="ql-wip-byline"><strong>Interactive Federal Electorate Report Card &amp; Seat Comparator</strong> &nbsp;·&nbsp; 150 Seats × 6 Official Registers</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Pick any two of Australia’s 150 federal electorates — or click any seat on the national choropleth map — to compare official AEC 2025 Final 2CP margins, 2025–26 GrantConnect federal grants, IPEA FY 2025–26 MP expenses, 30m NASA Landsat summer heat &amp; tree canopy, DSS Sep 2026 Rent Assistance &amp; JobSeeker, ACARA 2026 school ICSEA, and CER rooftop solar &amp; batteries.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: AEC 2025 Final Results · GrantConnect 2025–26 · IPEA FY26 · NASA Landsat 8/9 · DSS Sep 2026 · ACARA 2026 · CER Oct 2026</span>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Federal Electorates headline metrics">
        <div class="stat-cell">
          <div class="stat-k">Federal Electorates</div>
          <div class="stat-v is-accent" id="kpi-el-seats">150</div>
          <div class="stat-sub">Every House of Reps seat (AEC 2025)</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Marginal Seats (&lt;4%)</div>
          <div class="stat-v is-bad" id="kpi-el-marg">—</div>
          <div class="stat-sub">Official AEC 2025 Final 2CP margin</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Local Federal Grants</div>
          <div class="stat-v" id="kpi-el-grants">—</div>
          <div class="stat-sub">2025–26 single-postcode awards &le;A$50M</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Rent Assistance</div>
          <div class="stat-v is-accent" id="kpi-el-ra">—</div>
          <div class="stat-sub">DSS Sep 2026 mapped across 150 seats</div>
        </div>
      </section>

      <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.15rem;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;margin-bottom:0.85rem;">
          <div>
            <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-spend);font-weight:700;">Head-to-Head Electorate Comparator (Shareable URL)</div>
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;margin:0.1rem 0 0;">Compare Any Two Australian Federal Seats Side-by-Side</h2>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <label for="el-select-a" style="font-family:var(--font-meta);font-size:0.75rem;font-weight:700;">Seat A:</label>
            <select class="ctl-select" id="el-select-a" aria-label="Select primary federal electorate"></select>
            <label for="el-select-b" style="font-family:var(--font-meta);font-size:0.75rem;font-weight:700;">vs Seat B:</label>
            <select class="ctl-select" id="el-select-b" aria-label="Select comparison federal electorate"></select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1rem;">
          <div id="el-card-a"><div class="note-strip">Loading primary electorate report card…</div></div>
          <div id="el-card-b"><div class="note-strip">Loading comparison electorate report card…</div></div>
        </div>
      </div>

      <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.15rem;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0.5rem;margin-bottom:0.65rem;">
          <h2 class="figure-title" style="margin:0;">Interactive 150-Seat Australia Choropleth Map</h2>
          <span style="font-family:var(--font-meta);font-size:0.74rem;color:var(--ink-muted);">Gold borders highlight your two selected seats · Click any electorate to load its Report Card</span>
        </div>
        <div class="view-toggle-bar" style="margin-bottom:0.65rem;" role="group" aria-label="Electorate map layer">
          <span class="view-toggle-lbl">Colour by:</span>
          <button type="button" class="ctl-btn" data-el-metric="margin" aria-pressed="true">2025 Margin (Tightest = Red)</button>
          <button type="button" class="ctl-btn" data-el-metric="party" aria-pressed="false">Sitting Party (AEC 2025)</button>
          <button type="button" class="ctl-btn" data-el-metric="grants" aria-pressed="false">Discretionary Grants (A$M)</button>
          <button type="button" class="ctl-btn" data-el-metric="vuln" aria-pressed="false">Heat-Welfare Vulnerability</button>
        </div>
        <div id="el-leaflet-map" style="height:450px;width:100%;border:1px solid var(--rule);border-radius:4px;background:#EAE6DA;" aria-label="Interactive choropleth map of all 150 Australian federal electorates"></div>
      </div>

      <div class="controls-bar">
        <input class="ctl-input" id="el-search" type="search" placeholder="Search electorate, state, sitting MP, or party (e.g. Spence, Ryan, Kooyong, Parkes)…">
        <select class="ctl-select" id="el-party-filter" aria-label="Filter by sitting party">
          <option value="ALL">All parties (150)</option>
          <option value="Labor">Labor</option>
          <option value="Liberal / LNP">Liberal / LNP</option>
          <option value="Nationals">Nationals</option>
          <option value="Independent / Other">Independent / Other</option>
          <option value="Greens">Greens</option>
        </select>
        <span class="ctl-count" id="el-count">Loading 150 federal electorates…</span>
      </div>
      <div class="table-wrap">
        <table class="almanac-table" id="el-table">
          <thead id="el-thead"></thead>
          <tbody id="el-tbody"></tbody>
        </table>
      </div>
    </div>
`;

const COMPANIES_BODY = `
    <div class="wrap desk-main">
      <header class="ql-wip-cover theme-spend">
        <div class="ql-wip-art">
          <img src="/assets/desk-spend-banner.jpg" alt="Woodcut editorial illustration of Australian corporate ledgers, tax scales, and parliament columns" fetchpriority="high">
        </div>
        <div class="ql-wip-plate">
          <h1>Follow the Dollar — Corporate Power Dossier</h1>
          <p class="ql-wip-byline"><strong>Unified 7-Register Australian Corporate Lookup</strong> &nbsp;·&nbsp; 4,267 ATO Corps Joined by Exact ABN</p>
          <hr class="ql-wip-rule">
          <p class="ql-wip-dek">Compare any two major Australian corporations side-by-side across all 7 official public registers: ATO FY 2024–25 corporate tax &amp; PRRT, NGER Scope 1 greenhouse emissions, 2025–26 GrantConnect federal grants (exact ABN), AusTender amended contracts, 6-year AEC political donations, NSW/VIC registered lobbyists, and NSW/QLD Cabinet Minister diary meetings.</p>
          <hr class="ql-wip-rule">
          <div class="ql-wip-foot">
            <span class="ql-wip-sources">Sources: ATO FY25 · NGER FY25 · GrantConnect 25–26 · AusTender · AEC 6-Yr · NSW/VIC Lobbyists · NSW/QLD Diaries</span>
          </div>
        </div>
      </header>

      <section class="stat-ledger" aria-label="Corporate Power Dossier headline metrics">
        <div class="stat-cell">
          <div class="stat-k">ATO FY25 Corporations</div>
          <div class="stat-v is-accent" id="kpi-co-tot">4,267</div>
          <div class="stat-sub" id="kpi-co-tot-sub">Loading ATO FY 2024–25…</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Paid A$0 Corporate Tax</div>
          <div class="stat-v is-bad" id="kpi-co-zt">—</div>
          <div class="stat-sub" id="kpi-co-zt-sub">Income &amp; Scope 1 CO₂ footprint</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Zero-Tax Public Money</div>
          <div class="stat-v is-bad" id="kpi-co-pub">—</div>
          <div class="stat-sub" id="kpi-co-pub-sub">GrantConnect (ABN) + AusTender</div>
        </div>
        <div class="stat-cell">
          <div class="stat-k">Zero-Tax Political Access</div>
          <div class="stat-v" id="kpi-co-inf">—</div>
          <div class="stat-sub" id="kpi-co-inf-sub">AEC donors · lobbyists · diaries</div>
        </div>
      </section>

      <div class="figure-block" style="padding:1rem 1.15rem;margin-bottom:1.15rem;">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;margin-bottom:0.85rem;">
          <div>
            <div style="font-family:var(--font-meta);font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--pillar-spend);font-weight:700;">Head-to-Head Corporate Dossier (Shareable URL)</div>
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;margin:0.1rem 0 0;">Compare Any Two Australian Corporations Across 7 Registers</h2>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;">
            <label for="co-select-a" style="font-family:var(--font-meta);font-size:0.75rem;font-weight:700;">Company A:</label>
            <select class="ctl-select" id="co-select-a" aria-label="Select primary corporation"></select>
            <label for="co-select-b" style="font-family:var(--font-meta);font-size:0.75rem;font-weight:700;">vs Company B:</label>
            <select class="ctl-select" id="co-select-b" aria-label="Select comparison corporation"></select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1rem;">
          <div id="co-card-a"><div class="note-strip">Loading primary corporate dossier…</div></div>
          <div id="co-card-b"><div class="note-strip">Loading comparison corporate dossier…</div></div>
        </div>
      </div>

      <div class="view-toggle-bar" role="group" aria-label="Corporate filter">
        <span class="view-toggle-lbl">Filter:</span>
        <button type="button" class="ctl-btn" data-co-filter="ALL" aria-pressed="true">All 524 Top Connected Corps</button>
        <button type="button" class="ctl-btn" data-co-filter="zero_tax_inf" aria-pressed="false">A$0 Tax + Political / Public Money</button>
        <button type="button" class="ctl-btn" data-co-filter="multi4" aria-pressed="false">On ≥4 Public Registers</button>
        <button type="button" class="ctl-btn" data-co-filter="polluters" aria-pressed="false">NGER Carbon Emitters</button>
        <button type="button" class="ctl-btn" data-co-filter="public_money" aria-pressed="false">Grants / AusTender Recipients</button>
      </div>

      <div class="controls-bar">
        <input class="ctl-input" id="co-search" type="search" placeholder="Search company name, ABN, or lobbying firm (e.g. Santos, Woolworths, CBA, Transurban, Hanwha)…">
        <span class="ctl-count" id="co-count">Loading 524 corporations…</span>
      </div>
      <div class="table-wrap">
        <table class="almanac-table" id="co-table">
          <thead id="co-thead"></thead>
          <tbody id="co-tbody"></tbody>
        </table>
      </div>
    </div>
`;

const PAGES = [
  {
    out: 'index.html',
    canonicalPath: '/',
    title: 'Public Figures',
    description: 'Independent Australian public data & records: FOI archive, housing approvals, AusTender spending, public hospitals, cost of living, and industrial pollution.',
    navKey: 'home',
    body: HOME_BODY,
    script: 'front.js',
  },
  {
    out: 'foi/index.html',
    canonicalPath: '/foi/',
    title: 'FOI & Audits',
    description: 'OAIC agency secrecy scorecard across 228 Commonwealth agencies, 5,723 verified FOI disclosure-log datasets, and ANAO performance audits.',
    navKey: 'foi',
    body: FOI_BODY,
    script: 'desk-foi.js',
  },
  {
    out: 'housing/index.html',
    canonicalPath: '/housing/',
    title: 'Housing Supply',
    description: 'Official ABS national dwelling approvals vs the 1.2M Housing Accord target, plus live NSW council DA determination times and backlogs.',
    navKey: 'housing',
    body: HOUSING_BODY,
    script: 'desk-housing.js',
  },
  {
    out: 'spend/index.html',
    canonicalPath: '/spend/',
    title: 'Public Spending',
    description: 'AusTender federal contract cost overruns cross-linked against six years of AEC political party return receipts.',
    navKey: 'spend',
    body: SPEND_BODY,
    script: 'desk-spend.js',
  },
  {
    out: 'health/index.html',
    canonicalPath: '/health/',
    title: 'Public Hospitals',
    description: 'AIHW MyHospitals emergency department 4-hour performance, admitted bed-block, and elective surgery wait times across 351 Australian public hospitals.',
    navKey: 'health',
    body: HEALTH_BODY,
    script: 'desk-health.js',
  },
  {
    out: 'cost/index.html',
    canonicalPath: '/cost/',
    title: 'Cost of Living',
    description: 'Ad-free Australian CDR variable mortgages, savings bonus cliffs, retail energy standing-offer taxes, AEMO wholesale prices, and WA FuelWatch.',
    navKey: 'cost',
    body: COST_BODY,
    script: 'desk-cost.js',
  },
  {
    out: 'environment/index.html',
    canonicalPath: '/environment/',
    title: 'Environment',
    description: 'Interactive Australian industrial air-pollution mortality map and National Pollutant Inventory emissions across 2,514 facilities and 2,414 ABS SA2 communities.',
    navKey: 'environment',
    body: ENV_BODY,
    script: 'desk-environment.js',
    extraHead: '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css?v=1">',
    extraBodyEnd: '<script src="/vendor/leaflet/leaflet.js?v=1"></script>',
  },
  {
    out: 'crosslinks/index.html',
    canonicalPath: '/crosslinks/',
    title: 'Cross-Dataset Investigations',
    description: 'Live cross-dataset Australian public data joins: NSW housing pipelines vs hospital ED crowding, 68 public hospitals near top industrial polluters, and agency FOI secrecy vs AusTender blowouts.',
    navKey: 'crosslinks',
    body: CROSSLINKS_BODY,
    script: 'desk-crosslinks.js',
  },
  {
    out: 'impact/index.html',
    canonicalPath: '/impact/',
    title: 'Impact Ledger (QLAR)',
    description: 'Interactive global and Australian cause-prioritization ledger measuring 43 welfare and health issues by Quality-of-Life-Years Against Replacement (QLAR) and quantitative INT scoring.',
    navKey: 'impact',
    body: IMPACT_BODY,
    script: 'desk-impact.js',
    extraHead: '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css?v=1">',
    extraBodyEnd: `<script src="/vendor/leaflet/leaflet.js?v=1"></script><script type="module" src="/js/malaria-web-demo.js?v=${ASSET_V}"></script>`,
  },
  {
    out: 'local/index.html',
    canonicalPath: '/local/',
    title: 'My Local Record — Interactive Australia Council Well-Being Map & Lookup',
    description: 'Interactive map and instant 12-register report card for 519 Australian councils: ABS SEIFA, nearest public hospital ED wait, GP bulk billing, NDIS, DSS Rent Assistance & JobSeeker, BITRE road trauma, NSW/VIC family violence, CER solar & batteries, exposed schools, federal MP expenses, VIC pokies, and NSW DA waits.',
    navKey: 'local',
    body: LOCAL_BODY,
    script: 'desk-local.js',
    extraHead: '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css?v=1">',
    extraBodyEnd: '<script src="/vendor/leaflet/leaflet.js?v=1"></script>',
  },
  {
    out: 'electorates/index.html',
    canonicalPath: '/electorates/',
    title: 'My Federal Seat — All 150 Australian Electorates Report Card',
    description: 'Interactive head-to-head report card and choropleth map for all 150 Australian federal electorates: AEC 2025 margins, 2025–26 GrantConnect federal grants, IPEA MP expenses, NASA Landsat heat & tree canopy, DSS Rent Assistance, ACARA schools, and CER clean energy.',
    navKey: 'electorates',
    body: ELECTORATES_BODY,
    script: 'desk-electorates.js',
    extraHead: '<link rel="stylesheet" href="/vendor/leaflet/leaflet.css?v=1">',
    extraBodyEnd: '<script src="/vendor/leaflet/leaflet.js?v=1"></script>',
  },
  {
    out: 'companies/index.html',
    canonicalPath: '/companies/',
    title: 'Follow the Dollar — 7-Register Australian Corporate Power Dossier',
    description: 'Search and compare major Australian corporations side-by-side across ATO FY 2024–25 corporate tax, NGER greenhouse emissions, GrantConnect federal grants (exact ABN), AusTender contracts, AEC political donations, NSW/VIC registered lobbyists, and NSW/QLD Cabinet Minister diaries.',
    navKey: 'companies',
    body: COMPANIES_BODY,
    script: 'desk-companies.js',
  },
  {
    out: 'about/index.html',
    canonicalPath: '/about/',
    title: 'About & Methodology',
    description: 'Editorial charter, open-data provenance, and automated update schedules for Public Figures.',
    navKey: 'about',
    body: ABOUT_BODY,
  },
];

for (const page of PAGES) {
  writeOut(page.out, renderPage(page));
}

const dispatches = buildDispatches();
const draftCount = buildDrafts();

/* Cloudflare Pages headers, robots.txt, sitemap.xml, minimal RSS, llms.txt & feeds.json */
writeOut(
  '_headers',
  `/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=604800
/llms.txt
  Content-Type: text/plain; charset=utf-8
  Access-Control-Allow-Origin: *
/feeds.json
  Content-Type: application/json; charset=utf-8
  Access-Control-Allow-Origin: *
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`
);

writeOut(
  'robots.txt',
  INCLUDE_DRAFTS
    ? `User-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n# Machine-readable index for AI agents: ${SITE_URL}/llms.txt\n`
);

const today = new Date().toISOString().slice(0, 10);
const allSitemapPaths = [
  ...PAGES.map((p) => p.canonicalPath),
  '/dispatches/',
  ...dispatches.map((d) => `/dispatches/${d.slug}/`),
];
writeOut(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allSitemapPaths
    .map((cp) => `  <url><loc>${SITE_URL}${cp}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`
);

// Auto-discover all live public R2 JSON feeds referenced by src/js/*.js
const jsDir = path.join(SRC, 'js');
const discoveredFeeds = new Map();
for (const fname of fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort()) {
  const code = fs.readFileSync(path.join(jsDir, fname), 'utf8');
  for (const m of code.matchAll(/fetchJson\(\s*['"]([^'"$]+)['"]/g)) {
    const rawPath = m[1].split('?')[0].replace(/^\//, '');
    const url = rawPath.startsWith('http') ? rawPath : `https://data.inthegame.blog/${rawPath}`;
    const desk = fname.replace(/^desk-/, '').replace(/\.js$/, '');
    if (!discoveredFeeds.has(url)) {
      discoveredFeeds.set(url, { url, path: rawPath, desk, domain: rawPath.split('/')[0] || 'other' });
    }
  }
}
const feedList = [...discoveredFeeds.values()].sort((a, b) => a.url.localeCompare(b.url));

writeOut(
  'feeds.json',
  JSON.stringify(
    {
      site: 'Public Figures',
      url: SITE_URL,
      description: 'Open Australian public-record datasets, reproducible civic investigations, and global cost-effectiveness registers.',
      generated_at: new Date().toISOString(),
      llms_txt: `${SITE_URL}/llms.txt`,
      sitemap: `${SITE_URL}/sitemap.xml`,
      rss: `${SITE_URL}/feed.xml`,
      desks: PAGES.filter((p) => p.canonicalPath !== '/').map((p) => ({
        title: p.title,
        url: `${SITE_URL}${p.canonicalPath}`,
        description: p.description,
      })),
      dispatches: dispatches.map((d) => ({
        slug: d.slug,
        title: d.meta.title,
        subtitle: d.meta.subtitle || '',
        date: d.meta.date || '',
        kicker: d.meta.kicker || '',
        url: `${SITE_URL}/dispatches/${d.slug}/`,
      })),
      data_feeds: feedList,
    },
    null,
    2
  ) + '\n'
);

const deskLines = PAGES.filter((p) => p.canonicalPath !== '/')
  .map((p) => `- [${p.title}](${SITE_URL}${p.canonicalPath}): ${p.description}`)
  .join('\n');
const dispatchLines = dispatches
  .map((d) => `- [${d.meta.title}](${SITE_URL}/dispatches/${d.slug}/)${d.meta.subtitle ? `: ${d.meta.subtitle}` : ''}`)
  .join('\n');
const feedsByDomain = new Map();
for (const f of feedList) {
  if (!feedsByDomain.has(f.domain)) feedsByDomain.set(f.domain, []);
  feedsByDomain.get(f.domain).push(f.url);
}
const feedDomainLines = [...feedsByDomain.entries()]
  .map(([dom, urls]) => `- **${dom}** (${urls.length} JSON feeds): ${urls.slice(0, 5).join(', ')}${urls.length > 5 ? ` (+${urls.length - 5} more in ${SITE_URL}/feeds.json)` : ''}`)
  .join('\n');

writeOut(
  'llms.txt',
  `# Public Figures

> The numbers behind Australian public life. Independent, reproducible Australian civic data journalism and open public-record registers covering FOI, corporate tax & lobbyists, federal grants, hospitals, housing, environment, cost of living, and global cost-effectiveness (QLAR).

- Site: ${SITE_URL}/
- Machine-readable feed & dispatch catalog (JSON): ${SITE_URL}/feeds.json
- RSS feed: ${SITE_URL}/feed.xml
- XML sitemap: ${SITE_URL}/sitemap.xml
- Updated: ${today}

## Interactive Desks & Registers

${deskLines}

## Live Public Data Feeds (${feedList.length} JSON endpoints on R2)

Every interactive table and chart reads public, open-access JSON feeds hosted on \`https://data.inthegame.blog/\`. Full machine-readable index: ${SITE_URL}/feeds.json

${feedDomainLines}

## Published Dispatches (${dispatches.length} Investigations)

${dispatchLines}
`
);

const rssItems = dispatches
  .map(
    (d) => `    <item>
      <title>${escHtml(d.meta.title)}</title>
      <link>${SITE_URL}/dispatches/${escHtml(d.slug)}/</link>
      <guid>${SITE_URL}/dispatches/${escHtml(d.slug)}/</guid>
      <description>${escHtml(d.meta.subtitle || '')}</description>
    </item>`
  )
  .join('\n');

writeOut(
  'feed.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Public Figures</title>
    <link>${SITE_URL}/</link>
    <description>The numbers behind Australian public life. Official records, open data and reporting — FOI, housing, public spending, hospitals, cost of living, environment, and original data dispatches.</description>
    <language>en-AU</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`
);

// Also copy root /favicon.ico for crawlers & legacy browsers
const rootFaviconSrc = path.join(SRC, 'assets', 'brand', 'favicon.ico');
if (fs.existsSync(rootFaviconSrc)) {
  fs.copyFileSync(rootFaviconSrc, path.join(DIST, 'favicon.ico'));
}

const ms = (performance.now() - t0).toFixed(0);
console.log(
  `Built Public Figures -> dist/ in ${ms}ms (${PAGES.length + dispatches.length + 1} pages${INCLUDE_DRAFTS ? ` + ${draftCount} dev draft(s)` : ', production — 0 drafts'})`
);
