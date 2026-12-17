#!/usr/bin/env python3
"""
Build verified NHMRC Federal Medical Research Grants (2020-2026, 4,783 grants, A$6.271B)
vs AIHW Australian Burden of Disease Study 2024 (ABDS 2024, 5.8M DALYs) feed for Public Figures
Dispatch 57 + interactive register table.
"""
import glob, json, re
from collections import defaultdict
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / "data_cache" / "nhmrc"
OUT = ROOT / "scripts" / "data_cache" / "nhmrc_research_vs_burden_2026.json"

# Verified primary AIHW ABDS 2024 (5,800,000 total DALYs in Australia, 54% YLD / 46% YLL)
# Infectious exact: COVID-19 = 43,950 DALYs = 29% of infectious group (AIHW ABDS 2024) -> 151,552 DALYs (2.61%)
TOTAL_AU_DALYS = 5_800_000
AIHW_2024 = {
    "Cancer & neoplasms": {"daly_pct": 16.4, "dalys": 951200, "fatal_note": "Mostly fatal (YLL)", "source": "AIHW ABDS 2024 Table 1.1"},
    "Mental health & substance use": {"daly_pct": 14.8, "dalys": 858400, "fatal_note": "Mostly non-fatal (YLD)", "source": "AIHW ABDS 2024 Table 1.1"},
    "Musculoskeletal conditions": {"daly_pct": 12.7, "dalys": 736600, "fatal_note": "Almost all non-fatal (YLD)", "source": "AIHW ABDS 2024 Table 1.1"},
    "Cardiovascular diseases": {"daly_pct": 11.8, "dalys": 684400, "fatal_note": "Predominantly fatal (YLL)", "source": "AIHW ABDS 2024 Table 1.1"},
    "Neurological conditions": {"daly_pct": 8.4, "dalys": 487200, "fatal_note": "Mixed (dementia, migraine)", "source": "AIHW ABDS 2024 Table 1.1"},
    "Injuries & trauma": {"daly_pct": 7.9, "dalys": 458200, "fatal_note": "Predominantly fatal (YLL)", "source": "AIHW ABDS 2024"},
    "Respiratory diseases": {"daly_pct": 7.2, "dalys": 417600, "fatal_note": "Mixed (COPD + asthma)", "source": "AIHW ABDS 2024"},
    "Infectious diseases": {"daly_pct": 2.61, "dalys": 151550, "fatal_note": "Global pandemic/AMR externality", "source": "AIHW ABDS 2024 (COVID 43,950 = 29%)"},
    "Oral & dental disorders": {"daly_pct": 2.3, "dalys": 133400, "fatal_note": "Almost 100% non-fatal (YLD)", "source": "AIHW ABDS 2024"},
}

# ABS mid-2025 state populations (millions) for per-capita NHMRC spend
STATE_POP_M = {"NSW": 8.55, "VIC": 7.05, "QLD": 5.62, "WA": 3.01, "SA": 1.89, "TAS": 0.576, "ACT": 0.478, "NT": 0.256}

DISEASE_RULES = [
    ("Cancer & neoplasms", r"\bcancer\b|\boncolog|\btumou?r|\bleuka?emi|\blymphoma|\bmelanoma|\bcarcinoma|\bmyeloma|\bsarcoma|\bglioma|\bglioblastoma|\bmesothelioma|\bneoplasm|\bmetasta|\bchemotherapy|\bradiotherapy"),
    ("Mental health & substance use", r"\bmental health|\bdepressi|\banxiety|\bschizophren|\bpsychiatr|\bpsychos|\bbipolar|\bsuicid|\bself[- ]harm|\beating disorder|\banorexia|\bautis|\badhd|\bsubstance use|\balcohol use|\baddiction|\bopioid|\bmethamphetamine|\btobacco|\bvaping|\bsmoking|\bptsd|\btrauma[- ]informed"),
    ("Musculoskeletal conditions", r"\bmusculoskeletal|\barthritis|\bosteoarthritis|\brheumatoid|\bback pain|\bspinal pain|\blow back|\bosteoporosis|\bfracture|\bjoint replacement|\bsarcopenia|\bmuscular|\bskeletal|\btendon|\bcartilage|\bgout\b|\bfibromyalgia"),
    ("Cardiovascular diseases", r"\bcardiovascular|\bcardiac|\bheart\b|\bcoronary|\bstroke\b|\bhypertension|\batherosclerosis|\bmyocardial|\bvascular|\barrhythmia|\batrial fibrillation|\bthrombosis|\bcardiomyopathy|\baortic|\bheart failure|\bischemi|\bischaemi"),
    ("Neurological conditions", r"\bdementia|\balzheimer|\bparkinson|\bepilep|\bseizure|\bmigraine|\bmultiple sclerosis|\bmotor neuron|\bals\b|\bhuntington|\bneurodegenerat|\bneuropath|\bbrain injury|\bconcussion|\bcerebral palsy"),
    ("Infectious diseases", r"\binfectious|\bvirus|\bviral\b|\bbacteri|\bpathogen|\bmalaria|\btuberculosis|\bhiv\b|\baids\b|\bhepatitis|\binfluenza|\bcovid|\bsars-cov|\bdengue|\bsepsis|\bantimicrobial|\bantibiotic|\bvaccine|\bvaccin|\bimmunis|\bpneumonia|\bmicrobiome|\bparasit|\bfungal|\bstaphylococc|\bstreptococc|\bmeningit|\bchlamydia|\bsyphilis|\brsv\b"),
    ("Respiratory diseases", r"\brespiratory|\basthma|\bcopd\b|\blung\b|\bpulmonary|\bcystic fibrosis|\bbronch|\bairway|\bsleep apnoea|\bsleep apnea|\bemphysema|\bsilicosis|\bbreath"),
    ("Injuries & trauma", r"\binjur|\btrauma\b|\bburns?\b|\bfalls?\b|\broad safety|\btraffic|\bdrowning|\bpoisoning|\bviolence|\bdomestic violence|\bworkplace safety|\bspinal cord|\borthopaedic trauma"),
    ("Endocrine & diabetes", r"\bdiabet|\bendocrin|\binsulin|\bthyroid|\bmetabolic syndrome|\bobesity|\boverweight|\bglycaemi|\bglycemi|\badipose|\bpancrea"),
    ("Gastrointestinal & liver", r"\bgastrointestinal|\bliver\b|\bhepatic|\bcirrhosis|\bcrohn|\bcolitis|\bibd\b|\bibs\b|\bbowel\b|\bgut\b|\bceliac|\bcoeliac|\bgastr|\bpancreatitis|\boesophag"),
    ("Kidney & urinary diseases", r"\bkidney|\brenal\b|\bnephro|\bdialysis|\burinary|\bbladder|\burolog|\bchronic kidney"),
    ("Reproductive & maternal", r"\bmaternal|\bpregnan|\bobstetric|\bgynaecolog|\bgynecolog|\bendometriosis|\bfertilit|\bivf\b|\bplacenta|\bpre[- ]?eclampsia|\bmenopaus|\bpcos\b|\bpolycystic|\breproductive|\bstillbirth|\bpreterm|\bneonat|\bperinatal"),
    ("Hearing & vision disorders", r"\bhearing|\bdeaf|\baudiolog|\bcochlear|\bvision|\bblind|\beye\b|\bretina|\bglaucoma|\bmacular|\bcataract|\bophthalm|\bmyopia"),
    ("Oral & dental disorders", r"\bdental|\boral health|\bperiodont|\bcaries|\btooth\b|\bteeth\b"),
    ("Skin disorders", r"\bdermatit|\beczema|\bpsoriasis|\bskin disease|\bdermatolog|\bacne\b|\balopecia|\bvitiligo|\bwound healing"),
]

# Normalize institution aliases across 2020-2026 workbooks
def norm_inst(s):
    s = re.sub(r"\s+", " ", s.strip())
    s = re.sub(r"^The\s+", "", s)
    aliases = {
        "University of New South Wales": "UNSW Sydney",
        "University of Sydney": "University of Sydney",
        "University of Melbourne": "University of Melbourne",
        "University of Queensland": "University of Queensland",
        "Walter and Eliza Hall Institute of Medical Research": "WEHI (Walter & Eliza Hall Inst.)",
        "Murdoch Childrens Research Institute": "Murdoch Children's Research Institute",
        "Murdoch Children's Research Institute": "Murdoch Children's Research Institute",
        "Council of the Queensland Institute of Medical Research": "QIMR Berghofer",
        "QIMR Berghofer Medical Research Institute": "QIMR Berghofer",
        "University of Adelaide": "University of Adelaide / Adelaide Uni",
        "Adelaide University": "University of Adelaide / Adelaide Uni",
        "University of South Australia": "University of South Australia",
        "Burnet Institute": "Burnet Institute",
        "Macfarlane Burnet Institute for Medical Research and Public Health Ltd": "Burnet Institute",
    }
    return aliases.get(s, s)

grants = []
by_year = defaultdict(lambda: {"n": 0, "amt": 0.0})
by_inst = defaultdict(lambda: {"n": 0, "amt": 0.0, "state": ""})
by_state = defaultdict(lambda: {"n": 0, "amt": 0.0})
by_scheme = defaultdict(lambda: {"n": 0, "amt": 0.0})
by_grp = defaultdict(lambda: {"n": 0.0, "amt": 0.0})
indigenous = {"n": 0, "amt": 0.0}
unclassified = {"n": 0, "amt": 0.0}

for fp in sorted(CACHE.glob("nhmrc_*.xlsx")):
    yr = int(re.search(r"(\d{4})", fp.name).group(1))
    wb = openpyxl.load_workbook(fp, read_only=True, data_only=True)
    ws = wb["GRANTS DATA"]
    rows = ws.iter_rows(values_only=True)
    hdr = [str(c).strip() if c is not None else "" for c in next(rows)]
    hmap = {h.lower(): i for i, h in enumerate(hdr)}

    def get_col(r, *cands):
        for c in cands:
            idx = hmap.get(c.lower())
            if idx is not None and idx < len(r):
                return r[idx]
        return None

    for r in rows:
        app_id = get_col(r, "APP ID", "Application ID")
        if not app_id or str(app_id).strip().lower() in ("total", "grand total", ""):
            continue
        amt = get_col(r, "Total", "Total amount awarded")
        try:
            amt = float(amt)
        except Exception:
            continue
        if amt <= 0:
            continue
        title = str(get_col(r, "Grant Title") or "").strip()
        inst = norm_inst(str(get_col(r, "Admin Institution", "Administering Institution") or ""))
        st = str(get_col(r, "State", "State or Territory") or "").strip().upper()
        scheme = str(get_col(r, "Grant Type", "Funding Scheme") or "").strip()
        for_str = str(get_col(r, "Field of Research", "Field(s) of Research", "Fields of Research") or "").strip()
        kws = " ".join(str(get_col(r, k) or "") for k in ("Res KW1", "Res KW2", "Res KW3", "Res KW4", "Research Keywords"))
        plain = str(get_col(r, "Plain Description") or "").strip()
        txt = f"{title} | {for_str} | {kws} | {plain}".lower()

        by_year[yr]["n"] += 1
        by_year[yr]["amt"] += amt
        by_inst[inst]["n"] += 1
        by_inst[inst]["amt"] += amt
        if st in STATE_POP_M:
            by_inst[inst]["state"] = st
            by_state[st]["n"] += 1
            by_state[st]["amt"] += amt
        by_scheme[scheme]["n"] += 1
        by_scheme[scheme]["amt"] += amt

        if re.search(r"\bindigenous|\baboriginal|\btorres strait|\bfirst nations", txt):
            indigenous["n"] += 1
            indigenous["amt"] += amt

        matched = [name for name, pat in DISEASE_RULES if re.search(pat, txt)]
        if not matched:
            unclassified["n"] += 1
            unclassified["amt"] += amt
        else:
            share = amt / len(matched)
            for name in matched:
                by_grp[name]["n"] += 1.0 / len(matched)
                by_grp[name]["amt"] += share
        grants.append((yr, amt, inst, st, scheme, title))
    wb.close()

total_n = len(grants)
total_amt = sum(g[1] for g in grants)
# Annualized divisor: 2020-2025 are 6 full calendar rounds + 2026 through 11 Dec 2026 (~6.65 effective rounds, or exact 7-yr avg = /7.0; use 7.0 rounds explicitly labeled!)
N_ROUNDS = 7.0
tot_classified = sum(v["amt"] for v in by_grp.values())

# Build exact 9 verified AIHW ABDS 2024 vs NHMRC comparison rows
burden_rows = []
for name, meta in AIHW_2024.items():
    g = by_grp[name]
    ann_amt = g["amt"] / N_ROUNDS
    per_daly = ann_amt / meta["dalys"]
    burden_rows.append({
        "disease_group": name,
        "nhmrc_total_m": round(g["amt"] / 1e6, 1),
        "nhmrc_annual_m": round(ann_amt / 1e6, 1),
        "nhmrc_share_pct": round(g["amt"] / tot_classified * 100, 1),
        "n_grants": round(g["n"], 1),
        "aihw_daly_pct": meta["daly_pct"],
        "aihw_dalys": meta["dalys"],
        "aud_per_daly_yr": round(per_daly, 1),
        "funding_to_burden_ratio": round((g["amt"] / tot_classified * 100) / meta["daly_pct"], 2),
        "fatal_note": meta["fatal_note"],
        "source": meta["source"],
    })
burden_rows.sort(key=lambda r: -r["aud_per_daly_yr"])

other_groups = []
for name, v in sorted(by_grp.items(), key=lambda kv: -kv[1]["amt"]):
    if name not in AIHW_2024:
        other_groups.append({
            "disease_group": name,
            "nhmrc_total_m": round(v["amt"] / 1e6, 1),
            "nhmrc_annual_m": round(v["amt"] / N_ROUNDS / 1e6, 1),
            "nhmrc_share_pct": round(v["amt"] / tot_classified * 100, 1),
            "n_grants": round(v["n"], 1),
        })

state_rows = []
for st, pop_m in STATE_POP_M.items():
    v = by_state[st]
    state_rows.append({
        "state": st,
        "nhmrc_total_m": round(v["amt"] / 1e6, 1),
        "n_grants": v["n"],
        "share_pct": round(v["amt"] / total_amt * 100, 1),
        "pop_m": pop_m,
        "aud_per_capita_7yr": round(v["amt"] / (pop_m * 1e6), 1),
        "aud_per_capita_yr": round(v["amt"] / N_ROUNDS / (pop_m * 1e6), 1),
    })
state_rows.sort(key=lambda r: -r["aud_per_capita_7yr"])

inst_rows = []
for inst, v in sorted(by_inst.items(), key=lambda kv: -kv[1]["amt"])[:25]:
    inst_rows.append({
        "institution": inst,
        "state": v["state"],
        "nhmrc_total_m": round(v["amt"] / 1e6, 1),
        "n_grants": v["n"],
        "share_pct": round(v["amt"] / total_amt * 100, 1),
    })

year_rows = [{"year": yr, "n_grants": v["n"], "total_m": round(v["amt"] / 1e6, 1)} for yr, v in sorted(by_year.items())]

payload = {
    "meta": {
        "title": "NHMRC Federal Medical Research Grants (2020-2026) vs Australian Disease Burden (AIHW ABDS 2024)",
        "updated": "2026-12-18",
        "sources": [
            "NHMRC Outcomes of Funding Rounds 2020-2026 (through 11 Dec 2026, 7 official Sapphire workbooks)",
            "AIHW Australian Burden of Disease Study 2024 (5.8M total DALYs)",
            "ABS National, State and Territory Population (2025)",
        ],
        "total_grants": total_n,
        "total_aud_b": round(total_amt / 1e9, 3),
        "classified_aud_b": round(tot_classified / 1e9, 3),
        "unclassified_basic_science_m": round(unclassified["amt"] / 1e6, 1),
        "unclassified_n": unclassified["n"],
        "indigenous_tagged_m": round(indigenous["amt"] / 1e6, 1),
        "indigenous_tagged_pct": round(indigenous["amt"] / total_amt * 100, 1),
        "indigenous_tagged_n": indigenous["n"],
        "n_rounds": int(N_ROUNDS),
    },
    "burden_vs_funding": burden_rows,
    "other_classified_groups": other_groups,
    "by_state": state_rows,
    "top_institutions": inst_rows,
    "by_year": year_rows,
}

OUT.write_text(json.dumps(payload, indent=2), encoding="utf-8")
print(f"Wrote {OUT} ({OUT.stat().st_size/1024:.1f} KB)")
print("\n=== DOLLARS PER AUSTRALIAN DALY/YR (9 Verified AIHW ABDS 2024 Groups = 84.1% of AU Burden) ===")
for r in burden_rows:
    print(f"  {r['disease_group']:<32} A${r['nhmrc_total_m']:6.1f}M ({r['nhmrc_share_pct']:4.1f}%) | AIHW {r['aihw_daly_pct']:4.1f}% ({r['aihw_dalys']:>7,} DALYs) | A${r['aud_per_daly_yr']:6.1f}/DALY/yr | Ratio={r['funding_to_burden_ratio']:.2f}x")
print("\n=== PER-CAPITA NHMRC BY STATE (7-YR TOTAL) ===")
for s in state_rows:
    print(f"  {s['state']:<4} A${s['nhmrc_total_m']:6.1f}M ({s['share_pct']:4.1f}%) | A${s['aud_per_capita_7yr']:5.1f}/person (A${s['aud_per_capita_yr']:4.1f}/yr)")
print("\n=== TOP 10 INSTITUTIONS ===")
for x in inst_rows[:10]:
    print(f"  {x['institution']:<42} ({x['state']}) A${x['nhmrc_total_m']:6.1f}M ({x['share_pct']:4.1f}%)  n={x['n_grants']}")
