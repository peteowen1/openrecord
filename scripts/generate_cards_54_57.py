"""Generate high-contrast, visually verified 1500x844 navy-masthead chart share-cards for:
- Dispatch 54: 4-Continent Offline Malaria AI + Live Airplane-Mode Browser Tester
- Dispatch 57: A$6.27B NHMRC Federal Medical Research vs AIHW Disease Burden (2020-2026)
"""
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from generate_flagship_cards import (
    make_navy_canvas, draw_panel, OUT_DIR,
    BG, PANEL, INK, MUTED, RULE, NAVY, CRIMSON, ORANGE, GOLD, GOLD_BAR, FOREST, SLATE
)

DOWNLOADS_CARDS = Path(r"C:\Users\peteo\Downloads\publicfigures-launch-cards")
DOWNLOADS_CARDS.mkdir(parents=True, exist_ok=True)


def save_card(fig, stem: str):
    p_og = OUT_DIR / f"{stem}.jpg"
    p_dl = DOWNLOADS_CARDS / f"{stem}.png"
    fig.savefig(p_og, dpi=125, facecolor=BG, pil_kwargs={"quality": 93})
    fig.savefig(p_dl, dpi=125, facecolor=BG)
    plt.close(fig)
    print(f"Saved {p_og} & {p_dl}")


def build_dispatch_54():
    fig, ax = make_navy_canvas(
        pill="Dispatch 54 · Global Health AI",
        title="5.81 MB Offline Malaria AI Across 4 Continents",
        subtitle="Standard lab AI collapses to 0.32 AUROC on unseen East Africa — multi-scale + DINOv2 distillation jumps it to 0.9814",
        footer_src="Sources: NIH Bangladesh (290 pts), Tanzania 4K (2,210), Brazil BBBC041 (1,328), Europe MP-IDB (210)",
        url_slug="impact/#malaria-edge",
    )

    # Left panel: Zero-shot & Universal AUROC across 4 continents
    draw_panel(ax, 46, 76, 540, 444, FOREST,
               "4-CONTINENT OUT-OF-SAMPLE BLOOD SMEAR AUROC",
               "Strict zero-overlap patients & unseen continents (1.00 = perfect, 0.50 = coin flip)")
    ax1 = fig.add_axes([0.185, 0.165, 0.285, 0.49], facecolor=PANEL)
    labels = [
        "Tanzania 4K\n(v3 Fixed Scale\nZERO-SHOT)",
        "Tanzania 4K\n(v4 Multi-Scale\nZERO-SHOT!)",
        "Bangladesh\n(290 Patients\n5-Fold OOF)",
        "Europe MP-IDB\n(4 Species\nZERO-SHOT!)",
        "Brazil BBBC041\n(v5 DINOv2\n5.81 MB)",
        "Tanzania 4K\n(v5 DINOv2\nHeld-Out)",
    ][::-1]
    vals = [0.320, 0.981, 0.980, 0.898, 0.887, 1.000][::-1]
    cols = [CRIMSON, FOREST, NAVY, GOLD, SLATE, FOREST][::-1]
    y = np.arange(len(labels))
    bars = ax1.barh(y, vals, height=0.62, color=cols, edgecolor="none", zorder=3)
    ax1.axvline(0.50, color=MUTED, ls="--", lw=1.0, zorder=2)
    ax1.text(0.51, -0.58, "0.50 coin flip", fontsize=7.6, color=MUTED, va="top")
    for b, v, c in zip(bars, vals, cols):
        ax1.text(min(v + 0.02, 1.03), b.get_y() + b.get_height() / 2, f"{v:.3f}",
                 va="center", ha="left", fontsize=9.2, fontweight="bold", color=c)
    ax1.set_yticks(y)
    ax1.set_yticklabels(labels, fontsize=8.3, color=INK, fontweight="bold")
    ax1.set_xlim(0, 1.18)
    ax1.set_ylim(-0.7, len(labels) - 0.3)
    ax1.spines[["top", "right", "bottom"]].set_visible(False)
    ax1.xaxis.set_visible(False)
    ax1.tick_params(axis="y", length=0, pad=6)

    # Right panel: Rural Phone Failure -> Recovery + Live Browser Tester callout
    draw_panel(ax, 614, 76, 540, 444, CRIMSON,
               "RURAL PHONE FAILURE & SAFETY-VALVE RECOVERY",
               "Held-out NIH blood smears (n = 5,512) + Auto-WBC Physical Ruler across 4 continents")
    ax2 = fig.add_axes([0.565, 0.395, 0.375, 0.265], facecolor=PANEL)
    cats = ["Clean\nLab", "Stain\nShift", "Cheap\nPhone", "Harsh\nBlur"]
    base = [97.0, 95.7, 69.9, 51.9]
    da = [96.9, 96.7, 93.7, 86.4]
    conf = [99.2, 99.2, 99.0, 97.3]
    x = np.arange(len(cats))
    w = 0.25
    b1 = ax2.bar(x - w, base, w, label="Clean Lab Baseline", color=CRIMSON, zorder=3)
    b2 = ax2.bar(x, da, w, label="Adapted Model", color=NAVY, zorder=3)
    b3 = ax2.bar(x + w, conf, w, label="+ Human Safety Valve", color=FOREST, zorder=3)
    for b in b1:
        ax2.text(b.get_x() + b.get_width() / 2, b.get_height() + 1.8, f"{b.get_height():.0f}%", ha="center", fontsize=7.5, color=CRIMSON, fontweight="bold")
    for b in b3:
        ax2.text(b.get_x() + b.get_width() / 2, b.get_height() + 1.8, f"{b.get_height():.0f}%", ha="center", fontsize=7.5, color=FOREST, fontweight="bold")
    ax2.set_xticks(x)
    ax2.set_xticklabels(cats, fontsize=8.3, fontweight="bold", color=INK)
    ax2.set_ylim(0, 116)
    ax2.set_ylabel("Accuracy (%)", fontsize=8.0, color=MUTED)
    ax2.grid(axis="y", color=RULE, lw=0.7, zorder=1)
    ax2.spines[["top", "right"]].set_visible(False)
    ax2.legend(loc="lower left", fontsize=7.3, frameon=True, facecolor=BG, edgecolor=RULE)

    # Bottom callout box inside right panel — clean padding & zero overflow
    ax.add_patch(patches.FancyBboxPatch((634, 92), 500, 112, boxstyle="round,pad=0.3,rounding_size=6",
                                        facecolor=NAVY, edgecolor=GOLD_BAR, lw=1.3, zorder=3))
    ax.text(650, 184, "LIVE 100% OFFLINE BROWSER TESTER (AIRPLANE MODE)",
            fontsize=8.0, fontweight="bold", color="#F5D37D", va="center", zorder=4)
    ax.text(650, 155, "Drop any slide at publicfigures.com.au/impact/#malaria-edge",
            fontsize=8.6, fontweight="bold", color="#FAF7F0", va="center", zorder=4)
    ax.text(650, 121, "5.81 MB ONNX WASM local (<1s, 0 bytes uploaded) · Red = Parasite, Navy = WBC\nAuto-WBC Ruler: BD 68 px -> EU 110 px -> Brazil 116 px -> Tanzania 387 px",
            fontsize=7.6, color="#D5DFEC", va="center", zorder=4)

    save_card(fig, "og-dispatch-54")


def build_dispatch_57():
    fig, ax = make_navy_canvas(
        pill="Dispatch 57 · Federal Research Audit",
        title="A$6.27B NHMRC Grants vs Australia's Disease Burden",
        subtitle="4,783 federal medical grants (2020–Dec 2026) vs AIHW's 5.8M lost healthy years (DALYs) — back pain gets 30x less per DALY than infectious",
        footer_src="Sources: NHMRC Funding Outcomes 2020–2026 (4,783 grants) × AIHW ABDS 2024 × ABS",
        url_slug="impact/",
    )

    # Left panel: A$ per DALY/yr
    draw_panel(ax, 46, 76, 560, 444, CRIMSON,
               "NHMRC FUNDING PER HEALTHY YEAR LOST (A$/DALY)",
               "DALY = 1 healthy life-year lost to illness or early death (AIHW ABDS 2024; 7-yr avg)")
    ax1 = fig.add_axes([0.192, 0.165, 0.295, 0.495], facecolor=PANEL)
    groups = [
        "Infectious*",
        "Cancer",
        "Neurological",
        "Cardiovascular",
        "Mental Health",
        "Injuries",
        "Respiratory",
        "Musculoskeletal",
        "Oral & Dental",
    ][::-1]
    vals = [1009.7, 151.7, 119.7, 108.8, 94.5, 75.1, 72.2, 33.4, 18.0][::-1]
    disp_vals = [min(v, 195) for v in vals]
    cols = [SLATE, NAVY, NAVY, NAVY, ORANGE, ORANGE, ORANGE, CRIMSON, CRIMSON][::-1]
    y = np.arange(len(groups))
    bars = ax1.barh(y, disp_vals, height=0.64, color=cols, zorder=3)
    for b, v, c in zip(bars, vals, cols):
        if v > 195:
            ax1.text(200, b.get_y() + b.get_height() / 2, f"A${v:,.0f}*", va="center", ha="left", fontsize=8.6, fontweight="bold", color=SLATE)
        else:
            ax1.text(v + 5, b.get_y() + b.get_height() / 2, f"A${v:.0f}", va="center", ha="left", fontsize=8.6, fontweight="bold", color=c)
    ax1.set_yticks(y)
    ax1.set_yticklabels(groups, fontsize=8.6, fontweight="bold", color=INK)
    ax1.set_xlim(0, 290)
    ax1.set_ylim(-0.6, len(groups) - 0.35)
    ax1.spines[["top", "right", "bottom"]].set_visible(False)
    ax1.xaxis.set_visible(False)
    ax1.tick_params(axis="y", length=0, pad=6)
    ax.text(62, 92, "*Infectious R&D carries global pandemic & AMR public goods beyond AU DALYs.",
            fontsize=7.6, color=MUTED, style="italic", zorder=4)

    # Right panel: State per-capita NHMRC spend
    draw_panel(ax, 634, 76, 520, 444, NAVY,
               "7-YEAR NHMRC SPEND PER RESIDENT BY STATE",
               "Victoria captures 44.7% of all federal medical grants (A$2.80B) — 5.6x WA per capita")
    ax2 = fig.add_axes([0.585, 0.255, 0.355, 0.40], facecolor=PANEL)
    states = ["NT*", "VIC", "ACT", "SA", "NSW", "QLD", "TAS", "WA"][::-1]
    svals = [423.5, 397.4, 260.3, 215.0, 200.5, 151.5, 87.0, 71.5][::-1]
    scols = [FOREST, GOLD, SLATE, SLATE, NAVY, SLATE, ORANGE, CRIMSON][::-1]
    sy = np.arange(len(states))
    sbars = ax2.barh(sy, svals, height=0.62, color=scols, zorder=3)
    for b, v, st in zip(sbars, svals, states):
        extra = " (44.7%)" if st == "VIC" else (" (27.3%)" if st == "NSW" else (" (3.4%)" if st == "WA" else ""))
        ax2.text(v + 8, b.get_y() + b.get_height() / 2, f"A${v:.0f}{extra}",
                 va="center", ha="left", fontsize=8.4, fontweight="bold", color=INK)
    ax2.set_yticks(sy)
    ax2.set_yticklabels(states, fontsize=8.8, fontweight="bold", color=INK)
    ax2.set_xlim(0, 565)
    ax2.spines[["top", "right", "bottom"]].set_visible(False)
    ax2.xaxis.set_visible(False)
    ax2.tick_params(axis="y", length=0, pad=6)

    ax.add_patch(patches.FancyBboxPatch((654, 92), 480, 62, boxstyle="round,pad=0.3,rounding_size=5",
                                        facecolor="#EFE8D8", edgecolor=RULE, lw=1.0, zorder=3))
    ax.text(668, 134, "TOP 3 INSTITUTIONS = 39.3% OF ALL GRANTS (A$2.47B)",
            fontsize=8.2, fontweight="bold", color=NAVY, va="center", zorder=4)
    ax.text(668, 108, "Uni Melb A$941M · Monash A$789M · USYD A$736M · *NT = Menzies/Indig.",
            fontsize=7.6, color=MUTED, va="center", zorder=4)

    save_card(fig, "og-dispatch-57")


if __name__ == "__main__":
    build_dispatch_54()
    build_dispatch_57()
