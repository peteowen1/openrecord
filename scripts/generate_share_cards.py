"""Generate 4 publication-grade 1200x675 (16:9) Public Figures editorial social share cards
for Pete's flagship launch threads (Dispatches 22, 23, 24, and 25).

Outputs crisp PNGs to:
  C:/dev/publicfigures/content/drafts/share-cards/
"""

from __future__ import annotations

import math
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches

# Disable matplotlib $...$ math parsing so A$ / US$ render cleanly
plt.rcParams["text.parse_math"] = False

OUT_DIR = Path(__file__).resolve().parent.parent / "content" / "drafts" / "share-cards"
OUT_DIR.mkdir(parents=True, exist_ok=True)

BG = "#FAF7F0"
PANEL = "#F2EDE1"
INK = "#141821"
MUTED = "#5A606D"
RULE = "#D6CEBF"
NAVY = "#132A4A"
CRIMSON = "#96281B"
ORANGE = "#C85A32"
GOLD = "#B88428"
FOREST = "#1F6B4E"
SLATE = "#586B85"


def make_canvas(kicker: str, kicker_col: str, title_lines: list[str], subtitle: str, footer_src: str, url_slug: str):
    fig = plt.figure(figsize=(12, 6.75), dpi=100, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 1200)
    ax.set_ylim(0, 675)
    ax.axis("off")

    # Top broadsheet double rule
    ax.add_patch(patches.Rectangle((0, 667), 1200, 8, facecolor=NAVY, edgecolor="none"))
    ax.add_patch(patches.Rectangle((0, 661), 1200, 2, facecolor=NAVY, edgecolor="none"))

    # Masthead & badge
    ax.text(52, 624, "Public Figures.", fontsize=22, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="center")
    ax.text(308, 623, "AUSTRALIAN PUBLIC DATA & RECORDS", fontsize=9.2, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="center")
    ax.text(1148, 624, kicker.upper(), fontsize=9.8, fontweight="bold", fontfamily="DejaVu Sans", color=kicker_col, va="center", ha="right")
    ax.plot([52, 1148], [598, 598], color=RULE, lw=1.2)

    # Headline
    y = 560
    for ln in title_lines:
        ax.text(52, y, ln, fontsize=25.5, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top")
        y -= 37
    ax.text(52, y - 4, subtitle, fontsize=12, fontfamily="DejaVu Sans", color=MUTED, va="top")

    # Footer bar
    ax.plot([52, 1148], [56, 56], color=RULE, lw=1.2)
    ax.text(52, 29, footer_src, fontsize=9.2, fontfamily="DejaVu Sans", color=MUTED, va="center")
    ax.text(1148, 29, f"publicfigures.com.au/{url_slug}", fontsize=10.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="center", ha="right")
    return fig, ax


def draw_stat_box(ax, x, y, w, h, label, value, sub, val_col=INK):
    ax.add_patch(patches.Rectangle((x, y), w, h, facecolor=PANEL, edgecolor=RULE, lw=1.1))
    ax.add_patch(patches.Rectangle((x, y + h - 4), w, 4, facecolor=val_col, edgecolor="none"))
    ax.text(x + 15, y + h - 16, label.upper(), fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top")
    ax.text(x + 15, y + h - 38, value, fontsize=20.5, fontweight="bold", fontfamily="DejaVu Serif", color=val_col, va="top")
    ax.text(x + 15, y + 12, sub, fontsize=8.6, fontfamily="DejaVu Sans", color=MUTED, va="bottom")


def card_22_global_perspective():
    fig, ax = make_canvas(
        kicker="Dispatch 22 · Global Perspective (29 Countries)",
        kicker_col=NAVY,
        title_lines=[
            "Australia in Global Perspective:",
            "Top-2 Longevity, 10th/11 on Aid & 58× PNG Gap",
        ],
        subtitle="Official UN, WHO, World Bank & 2025 OECD DAC benchmarks across rich peers, middle-income & low-income nations.",
        footer_src="Sources: UN WPP · UN IGME (2024) · WHO · OECD DAC (2025) · Global Carbon Project (2025)",
        url_slug="impact/#global-perspective",
    )
    draw_stat_box(ax, 52, 314, 336, 108, "Life Expectancy (UN WPP)", "83.9 yrs", "+4.6y over US (79.3y) at 43% lower cost", FOREST)
    draw_stat_box(ax, 52, 195, 336, 108, "AU vs PNG Health Spend", "57.8× gap", "US$7,691 vs US$133/person (4 km away)", CRIMSON)
    draw_stat_box(ax, 52, 76, 336, 108, "Under-5 Child Mortality", "3.6 vs 64.7", "Per 1,000 births: AU vs Low-Income (18×)", ORANGE)

    ax.add_patch(patches.Rectangle((410, 76), 738, 346, facecolor="#F6F2E8", edgecolor=RULE, lw=1.1))
    ax.text(432, 397, "2025 Foreign Aid Generosity (% of GNI — OECD DAC)", fontsize=13.5, fontweight="bold", fontfamily="DejaVu Serif", color=INK)
    ax.text(432, 376, "Australia fell to 0.18% — 10th of 11 comparable wealthy democracies (UN target 0.70%)", fontsize=9.6, color=CRIMSON, fontweight="bold")

    dac = [
        ("Norway", 1.03, FOREST), ("Sweden", 0.85, FOREST), ("Netherlands", 0.58, SLATE),
        ("Germany", 0.56, SLATE), ("United Kingdom", 0.43, SLATE), ("France", 0.42, SLATE),
        ("Japan", 0.35, SLATE), ("Canada", 0.32, SLATE), ("New Zealand", 0.27, GOLD),
        ("★ Australia", 0.18, CRIMSON), ("United States", 0.09, CRIMSON),
    ]
    bar_x0, bar_w = 575, 475
    x_un = bar_x0 + (0.70 / 1.10) * bar_w
    ax.plot([x_un, x_un], [92, 360], color=FOREST, ls="--", lw=1.3, alpha=0.75)
    ax.text(x_un + 5, 96, "UN 0.70%", fontsize=8.5, fontweight="bold", color=FOREST)

    for i, (nm, val, col) in enumerate(dac):
        yy = 345 - i * 24
        is_aus = nm.startswith("★")
        ax.text(bar_x0 - 10, yy, nm, fontsize=10, fontweight="bold" if is_aus else "normal", color=CRIMSON if is_aus else INK, ha="right", va="center")
        w = (val / 1.10) * bar_w
        ax.add_patch(patches.Rectangle((bar_x0, yy - 7.5), w, 15, facecolor=col, alpha=0.95 if is_aus else 0.82))
        ax.text(bar_x0 + w + 8, yy, f"{val:.2f}%", fontsize=9.5, fontweight="bold", color=col, va="center")

    fig.savefig(OUT_DIR / "share-card-22-global-perspective.png", dpi=100)
    plt.close(fig)


def card_23_road_trauma():
    fig, ax = make_canvas(
        kicker="Dispatch 23 · BITRE Road Trauma (Oct 2026)",
        kicker_col=CRIMSON,
        title_lines=[
            "52,874 Years of Life Lost Every Year:",
            "Australia’s Road Toll Erased 13 Years of Progress",
        ],
        subtitle="1,306 deaths to Oct 2026 (median age 43) — 64% outside major cities & 454 lives/yr savable at Sweden’s rate.",
        footer_src="Sources: BITRE Australian Road Deaths Database (7 Dec 2026) · ABS SEIFA 2021 · WHO GHO",
        url_slug="crosslinks/#roads",
    )
    draw_stat_box(ax, 52, 314, 336, 108, "Trailing 12m Deaths", "1,306", "Median age 43.0 · 40.9 QLARs/death", CRIMSON)
    draw_stat_box(ax, 52, 195, 336, 108, "Sweden Vision Zero Gap", "454 lives/yr", "18,569 QLARs/yr saved at 3.1/100k", FOREST)
    draw_stat_box(ax, 52, 76, 336, 108, "Regional & SEIFA Divide", "63.7% Regional", "2.3× fatality rate: SEIFA D1–2 vs D9–10", ORANGE)

    ax.add_patch(patches.Rectangle((410, 76), 738, 346, facecolor="#F6F2E8", edgecolor=RULE, lw=1.1))
    ax.text(432, 397, "Australian Annual Road Deaths (2012 – Oct 2026) vs Vision Zero", fontsize=13.5, fontweight="bold", fontfamily="DejaVu Serif", color=INK)
    ax.text(432, 376, "National 2030 Strategy aimed to halve deaths (~550/yr) — instead deaths rose +19% since 2020", fontsize=9.5, color=CRIMSON, fontweight="bold")

    pts = [
        ("12", 1300), ("13", 1186), ("14", 1150), ("15", 1206), ("16", 1294),
        ("17", 1223), ("18", 1135), ("19", 1186), ("20", 1097), ("21", 1129),
        ("22", 1182), ("23", 1252), ("24", 1291), ("25", 1306), ("Oct26", 1306),
    ]
    px0, px1, py0, py1 = 468, 1018, 110, 348
    def gx(i): return px0 + (i / (len(pts) - 1)) * (px1 - px0)
    def gy(v): return py0 + ((v - 450) / (1450 - 450)) * (py1 - py0)

    for t in [600, 800, 1000, 1200, 1400]:
        yy = gy(t)
        ax.plot([px0, px1], [yy, yy], color=RULE, ls=":", lw=0.9)
        ax.text(px0 - 8, yy, f"{t:,}", fontsize=8.8, color=MUTED, ha="right", va="center")

    y_swe = gy(852)
    ax.plot([px0, px1], [y_swe, y_swe], color=FOREST, ls="--", lw=1.6)
    ax.text(px1 + 8, y_swe, "Sweden (3.1)\n~852/yr", fontsize=8.8, fontweight="bold", color=FOREST, va="center")
    y_tgt = gy(550)
    ax.plot([px0, px1], [y_tgt, y_tgt], color=NAVY, ls="--", lw=1.5)
    ax.text(px1 + 8, y_tgt, "2030 Target\n~550/yr", fontsize=8.8, fontweight="bold", color=NAVY, va="center")

    xs = [gx(i) for i in range(len(pts))]
    ys = [gy(p[1]) for p in pts]
    ax.plot(xs, ys, color=CRIMSON, lw=3.0)
    for i, (lbl, _val) in enumerate(pts):
        hi = i in (8, len(pts) - 1)
        ax.scatter([xs[i]], [ys[i]], s=52 if hi else 22, color=CRIMSON if hi else BG, edgecolor=CRIMSON, lw=1.8, zorder=5)
        if i % 2 == 0 or i == len(pts) - 1:
            ax.text(xs[i], py0 - 16, lbl, fontsize=8.5, color=MUTED, ha="center")
    ax.text(xs[8], ys[8] - 20, "1,097 (2020 low)", fontsize=8.8, fontweight="bold", color=INK, ha="center")
    ax.text(xs[-1] + 8, ys[-1], "1,306\n(12m Oct 26)", fontsize=9.2, fontweight="bold", color=CRIMSON, va="center")

    fig.savefig(OUT_DIR / "share-card-23-road-trauma.png", dpi=100)
    plt.close(fig)


def card_24_corporate_carbon_tax():
    fig, ax = make_canvas(
        kicker="Dispatch 24 · CER NGER 2024–25 × ATO Tax",
        kicker_col=CRIMSON,
        title_lines=[
            "41% of Big-Corporate Carbon Comes From",
            "A$0-Tax Firms — Equal to 1.05B Low-Income People",
        ],
        subtitle="Exact 11-digit ABN join linking 398 NGER corporate emitters (294.6 Mt Scope 1) to ATO FY 2024–25 corporate tax.",
        footer_src="Sources: Clean Energy Regulator NGER 2024–25 · ATO 2024–25 Entity Tax · Global Carbon Project (2025)",
        url_slug="environment/#carbon",
    )
    draw_stat_box(ax, 52, 314, 336, 108, "A$0-Tax Carbon Share", "93.3 Mt (41%)", "99 exact-ABN firms (AGL, EnergyAustralia)", CRIMSON)
    draw_stat_box(ax, 52, 195, 336, 108, "Global Climate Equity", "1.05B people", "398 AU firms = 1.05B low-inc citizens’ CO₂", NAVY)
    draw_stat_box(ax, 52, 76, 336, 108, "Coal Triple Dividend", "~660 lives/yr", "+ 245k kids + ~100 Mt CO₂ eliminated", FOREST)

    ax.add_patch(patches.Rectangle((410, 76), 738, 346, facecolor="#F6F2E8", edgecolor=RULE, lw=1.1))
    ax.text(432, 397, "Top 8 Australian Corporate Scope 1 Emitters (FY 2024–25)", fontsize=13.5, fontweight="bold", fontfamily="DejaVu Serif", color=INK)
    ax.text(432, 376, "Crimson = A$0 ATO tax (write-downs/losses) · Amber = QLD state-owned · Green = paid tax", fontsize=9.1, color=MUTED, fontweight="bold")

    corps = [
        ("AGL Energy", 30.44, "A$0 tax · 109M LIC", CRIMSON),
        ("EnergyAustralia", 17.58, "A$0 tax · 63M LIC", CRIMSON),
        ("Stanwell (QLD Gov)", 16.23, "State-owned coal", GOLD),
        ("Origin Energy", 15.80, "A$199M on A$19B", SLATE),
        ("Chevron Australia", 13.07, "A$2.91B on A$17B", FOREST),
        ("Pioneer Sail (Alinta)", 10.46, "A$151M on A$5B", SLATE),
        ("CS Energy (QLD Gov)", 10.41, "State-owned coal", GOLD),
        ("Woodside Energy", 8.18, "A$1.06B on A$18B", FOREST),
    ]
    bar_x0, bar_w = 588, 325
    for i, (nm, mt, note, col) in enumerate(corps):
        yy = 344 - i * 33
        ax.text(bar_x0 - 10, yy, nm, fontsize=10, fontweight="bold" if i <= 1 else "normal", color=INK, ha="right", va="center")
        w = (mt / 32.0) * bar_w
        ax.add_patch(patches.Rectangle((bar_x0, yy - 9.5), w, 19, facecolor=col, alpha=0.92))
        ax.text(bar_x0 + w + 8, yy, f"{mt:.1f} Mt · {note}", fontsize=9.0, fontweight="bold", color=col, va="center")

    fig.savefig(OUT_DIR / "share-card-24-corporate-carbon-tax.png", dpi=100)
    plt.close(fig)


def card_25_dogood_playbook():
    fig, ax = make_canvas(
        kicker="Dispatch 25 · Flagship Synthesis (25 Dispatches)",
        kicker_col=FOREST,
        title_lines=[
            "The Australian Do-Good Playbook:",
            "10 Data-Backed Ways to Save 1.4M–5.0M QLARs/Yr",
        ],
        subtitle="Synthesising 19 live government feeds & 29 global benchmarks into where Australians hold maximum leverage.",
        footer_src="Sources: Public Figures Archive (DFAT IATI, ACNC, ATO, NGER, NPI, BITRE, NDIA, BOCSAR)",
        url_slug="impact/#my-impact",
    )
    draw_stat_box(ax, 52, 314, 336, 108, "Global Aid Reallocation", "+1.4M QLARs/yr", "Shift 10% DFAT to health (A$0 extra tax)", FOREST)
    draw_stat_box(ax, 52, 195, 336, 108, "1% Private Giving Shift", "+1.05M QLARs/yr", "Move 1% of A$14.2B AU giving to AMF/GW", NAVY)
    draw_stat_box(ax, 52, 76, 336, 108, "Top Domestic Levers", "454 + 660 lives/yr", "Vision Zero highways + Coal retirement", CRIMSON)

    ax.add_patch(patches.Rectangle((410, 76), 738, 346, facecolor="#F6F2E8", edgecolor=RULE, lw=1.1))
    ax.text(432, 397, "Annual Welfare Upside Across Top Australian Levers (Log Scale)", fontsize=13.2, fontweight="bold", fontfamily="DejaVu Serif", color=INK)
    ax.text(432, 376, "Global health buys ~400× more QLARs/$ (~A$135 vs A$55k), while coal & roads lead at home", fontsize=9.2, color=MUTED, fontweight="bold")

    levers = [
        ("Lift AU Aid to UK 0.43%", 5_000_000, "~5.0M QLAR/yr", FOREST),
        ("Shift 10% DFAT to Health", 1_400_000, "+1.40M QLAR/yr", FOREST),
        ("Move 1% AU Private Giving", 1_050_000, "+1.05M QLAR/yr", NAVY),
        ("Retire Top 6 AU Coal Fleets", 250_000, "7.6k AU + ~22k global", SLATE),
        ("Vision Zero Roads (Sweden)", 18_569, "18.6k AU QLAR/yr", CRIMSON),
        ("Eliminate Coal PM2.5 (AU)", 7_600, "7.6k AU QLAR/yr", ORANGE),
    ]
    bar_x0, bar_w = 640, 325
    for v, lbl in [(1000, "1k"), (10000, "10k"), (100000, "100k"), (1000000, "1M"), (10000000, "10M")]:
        xx = bar_x0 + ((math.log10(v) - 3) / 4.0) * bar_w
        ax.plot([xx, xx], [105, 355], color=RULE, ls=":", lw=0.9)
        ax.text(xx, 92, lbl, fontsize=8.8, color=MUTED, ha="center")

    for i, (nm, q, tag, col) in enumerate(levers):
        yy = 335 - i * 42
        ax.text(bar_x0 - 10, yy, nm, fontsize=9.8, fontweight="bold" if i <= 2 else "normal", color=INK, ha="right", va="center")
        w = max(8, ((math.log10(q) - 3) / 4.0) * bar_w)
        ax.add_patch(patches.Rectangle((bar_x0, yy - 11), w, 22, facecolor=col, alpha=0.92))
        ax.text(bar_x0 + w + 8, yy, tag, fontsize=9.2, fontweight="bold", color=col, va="center")

    fig.savefig(OUT_DIR / "share-card-25-dogood-playbook.png", dpi=100)
    plt.close(fig)


def main() -> int:
    card_22_global_perspective()
    card_23_road_trauma()
    card_24_corporate_carbon_tax()
    card_25_dogood_playbook()
    for p in sorted(OUT_DIR.glob("*.png")):
        print(f"OK {p} ({p.stat().st_size:,} B)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
