#!/usr/bin/env python3
"""Render flagship 3-panel navy-masthead OG/X share card for Dispatch 60: HPV, Drowning & Rabies."""
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

DATA = json.loads(Path(r"C:\dev\impactverse\analysis\global-preventable-killers\global_three_preventable_killers_2026.json").read_text(encoding="utf-8"))
OUT_OG = Path(r"C:\dev\publicfigures\src\assets\og\og-dispatch-60.jpg")
OUT_DL = Path(r"C:\Users\peteo\Downloads\publicfigures-launch-cards\og-dispatch-60.png")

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
by_reg = {r["who_region"]: r for r in DATA["by_who_region"]}

fig = plt.figure(figsize=(12.6, 6.75), dpi=160, facecolor=CREAM)

# Masthead
hdr = fig.add_axes([0, 0.805, 1, 0.195])
hdr.set_facecolor(NAVY)
hdr.set_xticks([]); hdr.set_yticks([])
for s in hdr.spines.values():
    s.set_visible(False)
hdr.add_patch(Rectangle((0, 0), 1, 0.045, transform=hdr.transAxes, facecolor=GOLD, edgecolor="none"))
hdr.text(0.03, 0.72, "PUBLIC FIGURES  ·  DISPATCH 60  ·  WHO/UNICEF WUENIC 2025 × WHO GHE 2021 × WHO NTD RABIES 2024",
         color=GOLD, fontsize=8.8, fontweight="bold", family="sans-serif", va="center", parse_math=False)
hdr.text(0.03, 0.33, "Three More Zero-Excuse Killers: 1-Dose HPV, Childhood Drowning & Rabies",
         color="#FFFFFF", fontsize=17.0, fontweight="bold", family="serif", va="center", parse_math=False)

# ==============================================================================
# PANEL A: 1-Dose HPV Vaccine Surge (Africa 54% > Europe 41%, yet India/China 0%)
# ==============================================================================
ax1 = fig.add_axes([0.095, 0.17, 0.25, 0.535], facecolor=CREAM)
hpv_rows = [
    ("Tanzania (1-dose)", by_iso["TZA"]["hpv_cov_pct"], TEAL),
    ("Nepal (1-dose)", by_iso["NPL"]["hpv_cov_pct"], TEAL),
    ("Australia", by_iso["AUS"]["hpv_cov_pct"], SLATE),
    ("Nigeria (1-dose)", by_iso["NGA"]["hpv_cov_pct"], TEAL),
    ("WHO Africa avg", by_reg["AFR"]["hpv_pop_weighted_pct"], TEAL),
    ("WHO Europe avg", by_reg["EUR"]["hpv_pop_weighted_pct"], SLATE),
    ("Philippines", by_iso["PHL"]["hpv_cov_pct"], RUST),
    ("Bangladesh", by_iso["BGD"]["hpv_cov_pct"], CRIMSON),
    ("India & China", 0.0, CRIMSON),
]
y1 = np.arange(len(hpv_rows))
vals1 = [r[1] for r in hpv_rows]
cols1 = [r[2] for r in hpv_rows]
ax1.barh(y1, [max(v, 1.4) if v == 0 else v for v in vals1], height=0.62, color=cols1, edgecolor=INK, linewidth=0.45, zorder=3)
ax1.set_yticks(y1)
ax1.set_yticklabels([r[0] for r in hpv_rows], fontsize=7.6, fontweight="bold", color=INK, parse_math=False)
ax1.invert_yaxis()
ax1.set_xlim(0, 122)
ax1.set_xlabel("Girls HPV Coverage (%, 2025)", fontsize=7.8, fontweight="bold", color=INK, parse_math=False)
ax1.grid(axis="x", color=GRID, linewidth=0.65, zorder=0)
for i, (nm, v, c) in enumerate(hpv_rows):
    lbl = "0% (2.86B pop)" if v == 0 else f"{v:.0f}%"
    ax1.text(max(v, 1.4) + 2.2, i, lbl, va="center", ha="left", fontsize=7.0, fontweight="bold", color=c, parse_math=False)
ax1.set_title("1. 1-Dose HPV Vaccine (2025)\nAfrica (54%) Beats Europe (41%)",
              fontsize=9.1, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax1.spines["top"].set_visible(False); ax1.spines["right"].set_visible(False)

# ==============================================================================
# PANEL B: Drowning Burden (WHO GHE 2021 — 297,494 deaths/yr; Bangladesh -68%)
# ==============================================================================
ax2 = fig.add_axes([0.435, 0.17, 0.24, 0.535], facecolor=CREAM)
dr_rows = [
    ("China", by_iso["CHN"]["est_drowning_deaths_yr"], by_iso["CHN"]["drowning_chg_2000_2021_pct"]),
    ("India", by_iso["IND"]["est_drowning_deaths_yr"], by_iso["IND"]["drowning_chg_2000_2021_pct"]),
    ("Pakistan", by_iso["PAK"]["est_drowning_deaths_yr"], by_iso["PAK"]["drowning_chg_2000_2021_pct"]),
    ("Nigeria", by_iso["NGA"]["est_drowning_deaths_yr"], by_iso["NGA"]["drowning_chg_2000_2021_pct"]),
    ("Bangladesh", by_iso["BGD"]["est_drowning_deaths_yr"], by_iso["BGD"]["drowning_chg_2000_2021_pct"]),
    ("DR Congo", by_iso["COD"]["est_drowning_deaths_yr"], by_iso["COD"]["drowning_chg_2000_2021_pct"]),
    ("Viet Nam", by_iso["VNM"]["est_drowning_deaths_yr"], by_iso["VNM"]["drowning_chg_2000_2021_pct"]),
    ("Thailand", by_iso["THA"]["est_drowning_deaths_yr"], by_iso["THA"]["drowning_chg_2000_2021_pct"]),
]
y2 = np.arange(len(dr_rows))
v2 = [r[1] / 1000.0 for r in dr_rows]
c2 = [TEAL if r[0] == "Bangladesh" else (CRIMSON if (r[2] or 0) > 10 else RUST) for r in dr_rows]
ax2.barh(y2, v2, height=0.62, color=c2, edgecolor=INK, linewidth=0.45, zorder=3)
ax2.set_yticks(y2)
ax2.set_yticklabels([r[0] for r in dr_rows], fontsize=7.8, fontweight="bold", color=INK, parse_math=False)
ax2.invert_yaxis()
ax2.set_xlim(0, 82)
ax2.set_xlabel("Annual Drowning Deaths (thousands)", fontsize=7.8, fontweight="bold", color=INK, parse_math=False)
ax2.grid(axis="x", color=GRID, linewidth=0.65, zorder=0)
for i, (nm, d, chg) in enumerate(dr_rows):
    sign = "+" if (chg or 0) > 0 else ""
    lbl = f"{d/1000:.1f}k ({sign}{chg:.0f}%)"
    ax2.text(d / 1000.0 + 1.4, i, lbl, va="center", ha="left", fontsize=6.8, fontweight="bold",
             color=TEAL if nm == "Bangladesh" else (CRIMSON if (chg or 0) > 10 else INK), parse_math=False)
ax2.annotate("Anchal crèches &\nSwimSafe: −68%\nrate since 2000", xy=(25, 4.0), xytext=(39, 5.4),
             fontsize=6.6, fontweight="bold", color=TEAL, parse_math=False,
             bbox=dict(boxstyle="round,pad=0.28", facecolor="#EDF7F2", edgecolor=TEAL, lw=0.85),
             arrowprops=dict(arrowstyle="->", color=TEAL, lw=1.0))
ax2.set_title("2. Childhood Drowning (2021)\n297k Deaths/Yr · 2000→21 Rate Δ",
              fontsize=9.1, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax2.spines["top"].set_visible(False); ax2.spines["right"].set_visible(False)

# ==============================================================================
# PANEL C: Dog Rabies Surveillance Void (~59k Est vs 3,439 Officially Reported)
# ==============================================================================
ax3 = fig.add_axes([0.755, 0.17, 0.215, 0.535], facecolor=CREAM)
rab_bars = [
    ("WHO Est.\nGlobal\nDeaths", 59.0, CRIMSON),
    ("Reported\nGlobal\n(WHO)", 3.44, SLATE),
    ("Africa\nReported", 1.99, RUST),
    ("SE Asia\nReported", 0.44, RUST),
    ("Americas\n(Dog Vax)", 0.02, TEAL),
]
x3 = np.arange(len(rab_bars))
v3 = [r[1] for r in rab_bars]
c3 = [r[2] for r in rab_bars]
ax3.bar(x3, [max(v, 0.8) for v in v3], width=0.62, color=c3, edgecolor=INK, linewidth=0.45, zorder=3)
ax3.set_xticks(x3)
ax3.set_xticklabels([r[0] for r in rab_bars], fontsize=6.7, fontweight="bold", color=INK, parse_math=False)
ax3.set_ylim(0, 72)
ax3.set_ylabel("Human Rabies Deaths / Yr (thousands)", fontsize=7.6, fontweight="bold", color=INK, parse_math=False)
ax3.grid(axis="y", color=GRID, linewidth=0.65, zorder=0)
lbls3 = ["~59,000", "3,439\n(5.8%)", "1,992", "443", "17\n(−95%)"]
for i, (v, l) in enumerate(zip(v3, lbls3)):
    ax3.text(i, max(v, 0.8) + 1.6, l, ha="center", va="bottom", fontsize=6.8, fontweight="bold",
             color=c3[i], parse_math=False)
ax3.annotate("94% of rabies deaths\nnever reach WHO!\n$2 dog vax (70% cov)\nbreaks transmission",
             xy=(1.0, 12), xytext=(1.55, 39),
             fontsize=6.6, fontweight="bold", color=NAVY, parse_math=False,
             bbox=dict(boxstyle="round,pad=0.32", facecolor="#FFF8EB", edgecolor=GOLD, lw=0.9),
             arrowprops=dict(arrowstyle="->", color=GOLD, lw=1.0))
ax3.set_title("3. Dog-Mediated Rabies (2024)\n100% Fatal · 100% Preventable",
              fontsize=9.1, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax3.spines["top"].set_visible(False); ax3.spines["right"].set_visible(False)

# Bottom broadsheet strip
fig.text(0.03, 0.048,
         "87 nations lack national HPV programmes (India: 0% HPV, 1% screening)  ·  Low-income drowning 3.2× high-income (AU 0.77/100k)  ·  Americas cut dog rabies >95% via mass dog vax",
         fontsize=7.3, fontweight="bold", color=NAVY, parse_math=False)
fig.text(0.03, 0.018,
         "Sources: WHO/UNICEF WUENIC 2025 (IM_HPV), WHO GHO (NCD_CXCA_SCREENED, NTD_RAB2 2024), WHO GHE 2021 Drowning (via OWID), UN WPP 2024  ·  publicfigures.com.au/impact/#preventable-gaps",
         fontsize=6.8, color=MUTED, parse_math=False)

OUT_OG.parent.mkdir(parents=True, exist_ok=True)
OUT_DL.parent.mkdir(parents=True, exist_ok=True)
fig.savefig(OUT_OG, dpi=160, format="jpeg", pil_kwargs={"quality": 92})
fig.savefig(OUT_DL, dpi=160, format="png")
plt.close(fig)
print(f"Saved {OUT_OG} ({OUT_OG.stat().st_size:,} bytes) & {OUT_DL}")
