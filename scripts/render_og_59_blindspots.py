#!/usr/bin/env python3
"""Render flagship 3-panel navy-masthead OG/X share card for Dispatch 59: Three Pennies-a-Life Policy Blind Spots."""
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

DATA = json.loads(Path(r"C:\dev\impactverse\analysis\global-neglected-policy-gaps\global_neglected_policy_gaps_2026.json").read_text(encoding="utf-8"))
OUT_OG = Path(r"C:\dev\publicfigures\src\assets\og\og-dispatch-59.jpg")
OUT_DL = Path(r"C:\Users\peteo\Downloads\publicfigures-launch-cards\og-dispatch-59.png")

NAVY = "#0B1E38"
GOLD = "#D99B26"
CREAM = "#F8F5EE"
INK = "#141A24"
MUTED = "#5A6577"
CRIMSON = "#B42318"
RUST = "#C85A32"
SLATE = "#3B5578"
TEAL = "#1A5C44"
GRID = "#DFD8C8"

by_iso = {c["iso3"]: c for c in DATA["countries"]}
by_exp = {e["iso3"]: e for e in DATA["natural_experiments"]}

fig = plt.figure(figsize=(12.6, 6.75), dpi=160, facecolor=CREAM)

# Top navy masthead band
hdr = fig.add_axes([0, 0.805, 1, 0.195])
hdr.set_facecolor(NAVY)
hdr.set_xticks([]); hdr.set_yticks([])
for s in hdr.spines.values():
    s.set_visible(False)
hdr.add_patch(Rectangle((0, 0), 1, 0.045, transform=hdr.transAxes, facecolor=GOLD, edgecolor="none"))
hdr.text(0.03, 0.72, "PUBLIC FIGURES  ·  DISPATCH 59  ·  WHO/UNICEF WUENIC 2025 × UN INCB 2025 × PAN 7TH ED. × WHO GHO",
         color=GOLD, fontsize=8.8, fontweight="bold", family="sans-serif", va="center", parse_math=False)
hdr.text(0.03, 0.33, "Three Pennies-a-Life Policy Blind Spots Affecting Billions Worldwide",
         color="#FFFFFF", fontsize=17.4, fontweight="bold", family="serif", va="center", parse_math=False)

# ==============================================================================
# PANEL A: Hep-B 24-Hr Birth Dose vs Routine 6-Wk HepB3 (Cold Chain Exists!)
# ==============================================================================
ax1 = fig.add_axes([0.095, 0.17, 0.255, 0.535], facecolor=CREAM)
hepb_rows = [
    ("Uganda", by_iso["UGA"]["hepb3_pct"], by_iso["UGA"]["hepbb_pct"]),
    ("Bangladesh", by_iso["BGD"]["hepb3_pct"], by_iso["BGD"]["hepbb_pct"]),
    ("Kenya", by_iso["KEN"]["hepb3_pct"], by_iso["KEN"]["hepbb_pct"]),
    ("Tanzania", by_iso["TZA"]["hepb3_pct"], by_iso["TZA"]["hepbb_pct"]),
    ("Ethiopia", by_iso["ETH"]["hepb3_pct"], by_iso["ETH"]["hepbb_pct"]),
    ("DR Congo", by_iso["COD"]["hepb3_pct"], by_iso["COD"]["hepbb_pct"]),
    ("Nigeria", by_iso["NGA"]["hepb3_pct"], by_iso["NGA"]["hepbb_pct"]),
]
y1 = np.arange(len(hepb_rows))
h = 0.34
h3_vals = [r[1] for r in hepb_rows]
bd_vals = [r[2] for r in hepb_rows]
ax1.barh(y1 - h / 2, h3_vals, height=h, color=SLATE, edgecolor=INK, linewidth=0.45, label="Routine HepB3 (6–14 wk)", zorder=3)
ax1.barh(y1 + h / 2, [max(v, 1.2) if v == 0 else v for v in bd_vals], height=h,
         color=CRIMSON, edgecolor=INK, linewidth=0.45, label="24-Hr Birth Dose ($0.25)", zorder=3)
ax1.set_yticks(y1)
ax1.set_yticklabels([r[0] for r in hepb_rows], fontsize=8.0, fontweight="bold", color=INK, parse_math=False)
ax1.invert_yaxis()
ax1.set_xlim(0, 122)
ax1.set_xlabel("Coverage (% of infants, 2025)", fontsize=8.0, fontweight="bold", color=INK, parse_math=False)
ax1.grid(axis="x", color=GRID, linewidth=0.65, zorder=0)
for i, (nm, h3, bd) in enumerate(hepb_rows):
    ax1.text(h3 + 2.2, i - h / 2, f"{h3:.0f}%", va="center", ha="left", fontsize=7.0, fontweight="bold", color=SLATE, parse_math=False)
    lbl = "0% (none)" if bd == 0 else f"{bd:.0f}%"
    ax1.text(max(bd, 1.2) + 2.2, i + h / 2, lbl, va="center", ha="left", fontsize=7.0, fontweight="bold", color=CRIMSON, parse_math=False)
ax1.legend(loc="lower right", frameon=True, facecolor="#FFFFFF", edgecolor=GRID, fontsize=6.7)
ax1.set_title("1. $0.25 Hep-B Birth Dose\nWHO Africa: 11% BD vs 76% HepB3",
              fontsize=9.3, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax1.spines["top"].set_visible(False); ax1.spines["right"].set_visible(False)

# ==============================================================================
# PANEL B: Global Morphine & Strong Opioid Desert (UN INCB 2022-24 3-Yr Avg)
# ==============================================================================
ax2 = fig.add_axes([0.435, 0.17, 0.245, 0.535], facecolor=CREAM)
op_list = [
    ("USA", by_iso["USA"]["all_opioid_sddd_3yr"], TEAL),
    ("Australia", by_iso["AUS"]["all_opioid_sddd_3yr"], TEAL),
    ("UK", by_iso["GBR"]["all_opioid_sddd_3yr"], TEAL),
    ("Bangladesh", by_iso["BGD"]["all_opioid_sddd_3yr"], RUST),
    ("India", by_iso["IND"]["all_opioid_sddd_3yr"], CRIMSON),
    ("Nigeria", by_iso["NGA"]["all_opioid_sddd_3yr"], CRIMSON),
    ("Ethiopia", by_iso["ETH"]["all_opioid_sddd_3yr"], CRIMSON),
    ("DR Congo", by_iso["COD"]["all_opioid_sddd_3yr"], CRIMSON),
    ("Pakistan", by_iso["PAK"]["all_opioid_sddd_3yr"], CRIMSON),
]
y2 = np.arange(len(op_list))
# Plot log10(val + 0.1) so 0.11 -> 22,563 all read cleanly with exact labels
vals2 = [r[1] for r in op_list]
cols2 = [r[2] for r in op_list]
ax2.barh(y2, [max(v, 0.1) for v in vals2], height=0.62, color=cols2, edgecolor=INK, linewidth=0.45, zorder=3)
ax2.set_xscale("log")
ax2.set_xlim(0.08, 180000)
ax2.axvline(200, color=GOLD, linestyle="--", linewidth=1.6, zorder=4)
ax2.text(230, 8.35, "INCB floor\n200 S-DDD", fontsize=6.8, fontweight="bold", color="#9A6B0E", va="bottom", ha="left", parse_math=False)
ax2.set_yticks(y2)
ax2.set_yticklabels([r[0] for r in op_list], fontsize=8.0, fontweight="bold", color=INK, parse_math=False)
ax2.invert_yaxis()
ax2.set_xlabel("Opioid daily doses / M / day (S-DDD, log)", fontsize=7.6, fontweight="bold", color=INK, parse_math=False)
ax2.grid(axis="x", color=GRID, linewidth=0.65, zorder=0)
for i, v in enumerate(vals2):
    txt = f"{v:,.0f}" if v >= 100 else (f"{v:.1f}" if v >= 1 else f"{v:.2f}")
    ax2.text(max(v, 0.1) * 1.25, i, txt, va="center", ha="left", fontsize=7.1, fontweight="bold",
             color=TEAL if v >= 200 else CRIMSON, parse_math=False)
ax2.set_title("2. $0.01 Morphine Desert\n6.0B People (75%) Below Floor",
              fontsize=9.3, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax2.spines["top"].set_visible(False); ax2.spines["right"].set_visible(False)

# ==============================================================================
# PANEL C: Lethal Pesticide Bans Collapse National Suicide (WHO MH_12 2000-23)
# ==============================================================================
ax3 = fig.add_axes([0.745, 0.17, 0.225, 0.535], facecolor=CREAM)
series_specs = [
    ("LKA", "Sri Lanka (-66%)", TEAL, 2.3, 0.0),
    ("KOR", "S. Korea (-37% '10–23)", NAVY, 2.1, 0.8),
    ("CHN", "China (-60%)", SLATE, 1.9, -0.5),
    ("IND", "India (Paraquat legal)", CRIMSON, 1.9, 0.8),
]
for iso, lbl, col, lw, dy in series_specs:
    pts = by_exp[iso]["series"]
    xs = [p["year"] for p in pts]
    ys = [p["asr"] for p in pts]
    ax3.plot(xs, ys, color=col, linewidth=lw, zorder=3)
    ax3.scatter([xs[-1]], [ys[-1]], color=col, s=18, zorder=4)
    ax3.text(xs[-1] + 0.4, ys[-1] + dy, f"{ys[-1]:.1f}", fontsize=7.0, fontweight="bold", color=col, va="center", parse_math=False)

# Direct clean labels in open whitespace (zero line overlap)
ax3.text(2000.5, 43.2, "Sri Lanka 40.7→14.0 (−66%)", fontsize=6.9, fontweight="bold", color=TEAL, parse_math=False)
ax3.text(2014.8, 30.2, "S. Korea\n37.3→23.4 (−37%)", fontsize=6.7, fontweight="bold", color=NAVY, ha="left", parse_math=False)
ax3.text(2011.6, 13.0, "India (Paraquat legal)", fontsize=6.6, fontweight="bold", color=CRIMSON, parse_math=False)
ax3.text(2011.6, 4.4, "China 20.1→8.0 (−60%)", fontsize=6.8, fontweight="bold", color=SLATE, parse_math=False)

ax3.axvline(2011, color=GOLD, linestyle=":", linewidth=1.5, zorder=2)
ax3.annotate("2011 Paraquat ban", xy=(2011, 39.2), xytext=(2013.6, 39.2),
             fontsize=6.4, fontweight="bold", color="#9A6B0E", va="center", parse_math=False,
             arrowprops=dict(arrowstyle="->", color="#9A6B0E", lw=0.9))

ax3.set_xlim(1999.5, 2026.8)
ax3.set_ylim(0, 47.5)
ax3.set_xticks([2000, 2008, 2016, 2023])
ax3.set_xticklabels(["2000", "2008", "2016", "2023"], fontsize=7.8, color=INK)
ax3.set_ylabel("Age-Std Suicide Rate / 100k", fontsize=8.0, fontweight="bold", color=INK, parse_math=False)
ax3.set_xlabel("Year (WHO GHO MH_12)", fontsize=8.0, fontweight="bold", color=INK, parse_math=False)
ax3.grid(axis="y", color=GRID, linewidth=0.65, zorder=0)
ax3.set_title("3. Lethal Pesticide Bans\nParaquat Legal in 95+ Nations",
              fontsize=9.3, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax3.spines["top"].set_visible(False); ax3.spines["right"].set_visible(False)

# Bottom broadsheet strip
fig.text(0.03, 0.048,
         "35.8M African babies/yr miss $0.25 Hep-B birth dose  ·  1,045× high-vs-low income opioid S-DDD gap (84/183 nations lack public oral morphine)  ·  Paraquat still legal in India, USA & Australia",
         fontsize=7.4, fontweight="bold", color=NAVY, parse_math=False)
fig.text(0.03, 0.018,
         "Sources: WHO/UNICEF WUENIC 2025, UN WPP 2024, UN INCB Narcotic Drugs 2025 (2015–24), WHO GHO (MH_12 & NCD_CCS_OralMorph), PAN 7th Ed. (Dec 2024)  ·  publicfigures.com.au/impact/#neglected-gaps",
         fontsize=6.9, color=MUTED, parse_math=False)

OUT_OG.parent.mkdir(parents=True, exist_ok=True)
OUT_DL.parent.mkdir(parents=True, exist_ok=True)
fig.savefig(OUT_OG, dpi=160, format="jpeg", pil_kwargs={"quality": 92})
fig.savefig(OUT_DL, dpi=160, format="png")
plt.close(fig)
print(f"Saved {OUT_OG} ({OUT_OG.stat().st_size:,} bytes) & {OUT_DL}")
