#!/usr/bin/env python3
"""Render flagship 3-panel navy-masthead OG/X share card for Dispatch 61: Cookstove Smoke, ORS & WASH Hygiene."""
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

DATA = json.loads(Path(r"C:\dev\impactverse\analysis\global-household-clinic-killers\global_cookstove_wash_ors_2026.json").read_text(encoding="utf-8"))
OUT_OG = Path(r"C:\dev\publicfigures\src\assets\og\og-dispatch-61.jpg")
OUT_DL = Path(r"C:\Users\peteo\Downloads\publicfigures-launch-cards\og-dispatch-61.png")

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
hdr.text(0.03, 0.72, "PUBLIC FIGURES  ·  DISPATCH 61  ·  WHO GHO 2023–2024 CLEAN COOKING × UNICEF ORS × JMP WASH HYGIENE",
         color=GOLD, fontsize=8.8, fontweight="bold", family="sans-serif", va="center", parse_math=False)
hdr.text(0.03, 0.33, "Three Silent Killers: 2.75M Cookstove Deaths, $0.10 ORS & Handwashing",
         color="#FFFFFF", fontsize=17.0, fontweight="bold", family="serif", va="center", parse_math=False)

# ==============================================================================
# PANEL A: Clean Cooking Access (2024) — 1.96B Still Breathing Indoor Smoke
# ==============================================================================
ax1 = fig.add_axes([0.095, 0.17, 0.245, 0.535], facecolor=CREAM)
cook_rows = [
    ("WHO Europe", by_reg["EUR"]["clean_cooking_pw_pct"], TEAL),
    ("China", by_iso["CHN"]["clean_cooking_pct"], TEAL),
    ("India", by_iso["IND"]["clean_cooking_pct"], SLATE),
    ("Pakistan", by_iso["PAK"]["clean_cooking_pct"], RUST),
    ("Bangladesh", by_iso["BGD"]["clean_cooking_pct"], CRIMSON),
    ("Nigeria", by_iso["NGA"]["clean_cooking_pct"], CRIMSON),
    ("WHO Africa", by_reg["AFR"]["clean_cooking_pw_pct"], CRIMSON),
    ("Tanzania", by_iso["TZA"]["clean_cooking_pct"], CRIMSON),
    ("Ethiopia", by_iso["ETH"]["clean_cooking_pct"], CRIMSON),
    ("DR Congo", by_iso["COD"]["clean_cooking_pct"], CRIMSON),
    ("Uganda", by_iso["UGA"]["clean_cooking_pct"], CRIMSON),
]
y1 = np.arange(len(cook_rows))
v1 = [r[1] for r in cook_rows]
c1 = [r[2] for r in cook_rows]
ax1.barh(y1, v1, height=0.64, color=c1, edgecolor=INK, linewidth=0.45, zorder=3)
ax1.set_yticks(y1)
ax1.set_yticklabels([r[0] for r in cook_rows], fontsize=7.4, fontweight="bold", color=INK, parse_math=False)
ax1.invert_yaxis()
ax1.set_xlim(0, 118)
ax1.set_xlabel("Clean Cooking Fuels (% pop, 2024)", fontsize=7.6, fontweight="bold", color=INK, parse_math=False)
ax1.grid(axis="x", color=GRID, linewidth=0.65, zorder=0)
for i, (nm, v, c) in enumerate(cook_rows):
    ax1.text(v + 2.0, i, f"{v:.0f}%", va="center", ha="left", fontsize=6.9, fontweight="bold", color=c, parse_math=False)
ax1.set_title("1. Indoor Cookstove Smoke\n1.96B Uncovered · 2.75M Deaths/Yr",
              fontsize=9.0, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax1.spines["top"].set_visible(False); ax1.spines["right"].set_visible(False)

# ==============================================================================
# PANEL B: $0.10 Oral Rehydration Salts (ORS) for Sick Under-5s (WHO/UNICEF)
# ==============================================================================
ax2 = fig.add_axes([0.435, 0.17, 0.235, 0.535], facecolor=CREAM)
ors_rows = [
    ("Bangladesh", by_iso["BGD"]["ors_coverage_pct"], TEAL),
    ("India", by_iso["IND"]["ors_coverage_pct"], SLATE),
    ("Uganda", by_iso["UGA"]["ors_coverage_pct"], RUST),
    ("Tanzania", by_iso["TZA"]["ors_coverage_pct"], RUST),
    ("DR Congo", by_iso["COD"]["ors_coverage_pct"], CRIMSON),
    ("Pakistan", by_iso["PAK"]["ors_coverage_pct"], CRIMSON),
    ("Nigeria", by_iso["NGA"]["ors_coverage_pct"], CRIMSON),
    ("Ethiopia", by_iso["ETH"]["ors_coverage_pct"], CRIMSON),
    ("Côte d'Ivoire", by_iso["CIV"]["ors_coverage_pct"], CRIMSON),
    ("Cameroon", by_iso["CMR"]["ors_coverage_pct"], CRIMSON),
    ("Madagascar", by_iso["MDG"]["ors_coverage_pct"], CRIMSON),
]
y2 = np.arange(len(ors_rows))
v2 = [r[1] for r in ors_rows]
c2 = [r[2] for r in ors_rows]
ax2.barh(y2, v2, height=0.64, color=c2, edgecolor=INK, linewidth=0.45, zorder=3)
ax2.set_yticks(y2)
ax2.set_yticklabels([r[0] for r in ors_rows], fontsize=7.4, fontweight="bold", color=INK, parse_math=False)
ax2.invert_yaxis()
ax2.set_xlim(0, 100)
ax2.axvline(44.9, color=GOLD, linestyle="--", linewidth=1.4, zorder=4)
ax2.text(46.8, 10.4, "Global\navg 45%", fontsize=6.4, fontweight="bold", color="#9A6B0E", va="bottom", parse_math=False)
ax2.set_xlabel("Sick Kids <5 Getting $0.10 ORS (%)", fontsize=7.6, fontweight="bold", color=INK, parse_math=False)
ax2.grid(axis="x", color=GRID, linewidth=0.65, zorder=0)
for i, (nm, v, c) in enumerate(ors_rows):
    ax2.text(v + 1.8, i, f"{v:.0f}%", va="center", ha="left", fontsize=6.9, fontweight="bold", color=c, parse_math=False)
ax2.set_title("2. Child Diarrhoea $0.10 ORS\n831k WASH Deaths · Africa 38% ORS",
              fontsize=9.0, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax2.spines["top"].set_visible(False); ax2.spines["right"].set_visible(False)

# ==============================================================================
# PANEL C: Soap-and-Water Handwashing & Safe Sanitation by WHO Region (2024)
# ==============================================================================
ax3 = fig.add_axes([0.755, 0.17, 0.215, 0.535], facecolor=CREAM)
reg_order = [("AFR", "Africa"), ("EMR", "E. Med"), ("SEAR", "SE Asia"), ("AMR", "Americas"), ("WPR", "W. Pac"), ("EUR", "Europe")]
y3 = np.arange(len(reg_order))
h = 0.34
hyg_v = [by_reg[r[0]]["basic_hygiene_pw_pct"] for r in reg_order]
san_v = [by_reg[r[0]]["safe_sanitation_pw_pct"] for r in reg_order]
ax3.barh(y3 - h / 2, hyg_v, height=h, color=TEAL, edgecolor=INK, linewidth=0.45, label="Basic Soap & Water", zorder=3)
ax3.barh(y3 + h / 2, san_v, height=h, color=SLATE, edgecolor=INK, linewidth=0.45, label="Safe Sanitation", zorder=3)
ax3.set_yticks(y3)
ax3.set_yticklabels([r[1] for r in reg_order], fontsize=7.6, fontweight="bold", color=INK, parse_math=False)
ax3.invert_yaxis()
ax3.set_xlim(0, 118)
ax3.set_xlabel("Population Coverage (%, 2024)", fontsize=7.6, fontweight="bold", color=INK, parse_math=False)
ax3.grid(axis="x", color=GRID, linewidth=0.65, zorder=0)
for i, (hv, sv) in enumerate(zip(hyg_v, san_v)):
    ax3.text(hv + 2.0, i - h / 2, f"{hv:.0f}%", va="center", ha="left", fontsize=6.7, fontweight="bold", color=TEAL, parse_math=False)
    ax3.text(sv + 2.0, i + h / 2, f"{sv:.0f}%", va="center", ha="left", fontsize=6.7, fontweight="bold", color=SLATE, parse_math=False)
ax3.legend(loc="upper right", frameon=True, facecolor="#FFFFFF", edgecolor=GRID, fontsize=6.4)
ax3.set_title("3. Soap, Water & AMR Sepsis\n1.45B Lack Basic Handwashing",
              fontsize=9.0, fontweight="bold", loc="left", color=INK, pad=8, parse_math=False)
ax3.spines["top"].set_visible(False); ax3.spines["right"].set_visible(False)

# Footer
fig.text(0.03, 0.048,
         "WHO Africa: 25.2% clean cooking (925M exposed) · 28.2% soap & water handwashing · 27.7% safe sanitation · 38.1% ORS coverage — upstream of 1.27M AMR sepsis deaths/yr",
         fontsize=7.2, fontweight="bold", color=NAVY, parse_math=False)
fig.text(0.03, 0.018,
         "Sources: WHO GHO (PHE_HHAIR_PROP_POP_CLEAN_FUELS 2024, AIR_11 2023, UNICEF_ORS, WSH_WATER_BASIC, WSH_HYGIENE_BASIC, WSH_SANITATION_SAFELY_MANAGED, WSH_10 2023) · publicfigures.com.au/impact/#neglected-infra",
         fontsize=6.6, color=MUTED, parse_math=False)

OUT_OG.parent.mkdir(parents=True, exist_ok=True)
OUT_DL.parent.mkdir(parents=True, exist_ok=True)
fig.savefig(OUT_OG, dpi=160, format="jpeg", pil_kwargs={"quality": 92})
fig.savefig(OUT_DL, dpi=160, format="png")
plt.close(fig)
print(f"Saved {OUT_OG} ({OUT_OG.stat().st_size:,} bytes) & {OUT_DL}")
