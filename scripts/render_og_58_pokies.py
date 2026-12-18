#!/usr/bin/env python3
"""Render flagship navy-masthead dual-panel OG/X share card for Dispatch 58: Australia's Pokies Poverty Tax."""
import json
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

DATA = json.loads(Path(r"C:\dev\ausspend\data\public\pokies_seifa_donors_2026.json").read_text(encoding="utf-8"))
OUT_OG = Path(r"C:\dev\publicfigures\src\assets\og\og-dispatch-58.jpg")
OUT_DL = Path(r"C:\Users\peteo\Downloads\publicfigures-launch-cards\og-dispatch-58.png")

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

fig = plt.figure(figsize=(12.0, 6.75), dpi=160, facecolor=CREAM)

# Top navy masthead band
hdr = fig.add_axes([0, 0.80, 1, 0.20])
hdr.set_facecolor(NAVY)
hdr.set_xticks([]); hdr.set_yticks([])
for s in hdr.spines.values(): s.set_visible(False)
hdr.add_patch(Rectangle((0, 0), 1, 0.045, transform=hdr.transAxes, facecolor=GOLD, edgecolor="none"))
hdr.text(0.035, 0.72, "PUBLIC FIGURES  ·  DISPATCH 58  ·  NSW FY25–26 × QLD NOV 2026 × VIC VGCCC × ABS SEIFA × AEC",
         color=GOLD, fontsize=9.2, fontweight="bold", family="sans-serif", va="center")
hdr.text(0.035, 0.34, "Australia's A$16.68B Pokies Poverty Tax: 3.1× Heavier in Our Poorest Councils",
         color="#FFFFFF", fontsize=17.2, fontweight="bold", family="serif", va="center")

# Panel A: SEIFA Decile 1 (Poorest) -> Decile 10 (Wealthiest) Loss per Adult
ax1 = fig.add_axes([0.075, 0.17, 0.41, 0.54], facecolor=CREAM)
curve = DATA["decile_curve"]
decs = [d["decile"] for d in curve]
vals = [d["loss_per_adult"] for d in curve]
cols = [CRIMSON if d <= 2 else (RUST if d == 3 else (TEAL if d >= 9 else SLATE)) for d in decs]
bars = ax1.bar(decs, vals, width=0.72, color=cols, edgecolor=INK, linewidth=0.55, zorder=3)
ax1.set_xticks(decs)
ax1.set_xticklabels(["D1\nPoorest", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9", "D10\nRichest"], fontsize=8.0, color=INK)
ax1.set_ylabel("Annual Pokies Loss per Adult (A$)", fontsize=8.8, fontweight="bold", color=INK)
ax1.set_ylim(0, 5200)
ax1.grid(axis="y", color=GRID, linewidth=0.7, zorder=0)
for b, v in zip(bars, vals):
    ax1.text(b.get_x() + b.get_width()/2, v + 95, f"A${v:,.0f}", ha="center", va="bottom",
             fontsize=7.3, fontweight="bold", color=CRIMSON if v >= 1800 else INK)
ax1.annotate("Deciles 1–2 avg: A$2,217/adult\n3.06× Decile 10 (A$725/adult)\nNSW r = −0.55  ·  VIC r = −0.51",
             xy=(1.5, 3550), xytext=(3.6, 3850),
             fontsize=8.1, fontweight="bold", color=CRIMSON, parse_math=False,
             bbox=dict(boxstyle="round,pad=0.38", facecolor="#FFF5F4", edgecolor=CRIMSON, lw=1.0),
             arrowprops=dict(arrowstyle="->", color=CRIMSON, lw=1.2))
ax1.set_title("A. Annual Pokies Loss per Adult by ABS SEIFA Decile (241 LGAs)",
              fontsize=10.2, fontweight="bold", loc="left", color=INK, pad=10)
ax1.spines["top"].set_visible(False); ax1.spines["right"].set_visible(False)

# Panel B: Top 8 Hardest-Hit Major LGAs (Pop >= 25k, A$/Adult)
ax2 = fig.add_axes([0.585, 0.17, 0.375, 0.54], facecolor=CREAM)
top8 = sorted([r for r in DATA["lgas"] if r["pop"] >= 25000], key=lambda x: -x["loss_per_adult"])[:8]
y = np.arange(len(top8))
lbls = [f"{r['lga'].replace(' (NSW)', '')} ({r['state']} · D{r['decile']})" for r in top8]
v2 = [r["loss_per_adult"] for r in top8]
c2 = [CRIMSON if r["decile"] <= 2 else (RUST if r["decile"] <= 4 else SLATE) for r in top8]
ax2.barh(y, v2, height=0.64, color=c2, edgecolor=INK, linewidth=0.55, zorder=3)
ax2.set_yticks(y)
ax2.set_yticklabels(lbls, fontsize=8.3, fontweight="bold", color=INK)
ax2.invert_yaxis()
ax2.set_xlim(0, 5750)
ax2.set_xlabel("Annual Pokies Loss per Adult (A$)", fontsize=8.8, fontweight="bold", color=INK)
ax2.grid(axis="x", color=GRID, linewidth=0.7, zorder=0)
for i, r in enumerate(top8):
    ax2.text(r["loss_per_adult"] + 85, i, f"A${r['loss_per_adult']:,.0f}  (A${r['loss_aud']/1e6:.0f}M)",
             va="center", ha="left", fontsize=7.6, fontweight="bold", color=CRIMSON if r["decile"] <= 2 else INK, parse_math=False)
ax2.set_title("B. Top 8 Hardest-Hit Councils (Pop ≥25k · A$/Adult & Total)",
              fontsize=10.2, fontweight="bold", loc="left", color=INK, pad=10, parse_math=False)
ax2.spines["top"].set_visible(False); ax2.spines["right"].set_visible(False)

# Bottom broadsheet strip with AEC & Diary punchline
fig.text(0.035, 0.048,
         "3 Western Sydney Decile 1–2 councils (Fairfield, Canterbury-Bankstown, Cumberland) lost A$2.10B  ·  Gambling lobbies: A$5.77M AEC (72% Labor / 28% Coa) & 160 Cabinet mtgs",
         fontsize=7.6, fontweight="bold", color=NAVY, parse_math=False)
fig.text(0.035, 0.018,
         "Sources: Liquor & Gaming NSW (FY25–26), QLD OLGR (Dec 2025–Nov 2026), VIC VGCCC (FY23–24), ABS SEIFA 2021, AEC & NSW/QLD Cabinet Diaries  ·  publicfigures.com.au/spend/#pokies",
         fontsize=7.2, color=MUTED, parse_math=False)

OUT_OG.parent.mkdir(parents=True, exist_ok=True)
OUT_DL.parent.mkdir(parents=True, exist_ok=True)
fig.savefig(OUT_OG, dpi=160, format="jpeg", pil_kwargs={"quality": 92})
fig.savefig(OUT_DL, dpi=160, format="png")
plt.close(fig)
print(f"Saved {OUT_OG} ({OUT_OG.stat().st_size:,} bytes) & {OUT_DL}")
