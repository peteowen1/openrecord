"""Generate high-contrast, chart-driven 1500x844 (16:9, dpi=125) editorial social & OG cards
for Public Figures flagship Dispatches 27, 28, 29, 30, 35, 36, and 37.

Matches the exact visual language of og-dispatch-26.jpg:
- Deep-navy (#132A4A) top masthead banner with gold accent bar (#D49B2A)
- Exact data-coordinate padded Golden Wattle circular emblem (zero cropping)
- Two side-by-side verified data visual panels on archival cream (#FAF7F0)
- Clean source footer and publicfigures.com.au deep link
"""

from __future__ import annotations

from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from PIL import Image, ImageDraw

plt.rcParams["text.parse_math"] = False

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "src" / "assets" / "og"
OUT_DIR.mkdir(parents=True, exist_ok=True)
BRAND_ICON = ROOT / "src" / "assets" / "brand" / "icon-light-192.png"

BG = "#FAF7F0"
PANEL = "#F5F0E4"
INK = "#141821"
MUTED = "#5A606D"
RULE = "#D6CEBF"
NAVY = "#132A4A"
CRIMSON = "#96281B"
ORANGE = "#C85A32"
GOLD = "#B88428"
GOLD_BAR = "#D49B2A"
FOREST = "#1F6B4E"
SLATE = "#586B85"
DOMAIN = "publicfigures.com.au"


def _load_padded_circle(pad_ratio: float = 0.22):
    if not BRAND_ICON.exists():
        return None
    size = 192
    im = Image.open(BRAND_ICON).convert("RGBA")
    inner = int(round(size * (1.0 - 2.0 * pad_ratio)))
    im_small = im.resize((inner, inner), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (247, 244, 236, 255))
    off = (size - inner) // 2
    canvas.paste(im_small, (off, off), im_small)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((2, 2, size - 3, size - 3), fill=255)
    canvas.putalpha(mask)
    return canvas


_ICON = _load_padded_circle()


def make_navy_canvas(pill: str, title: str, subtitle: str, footer_src: str, url_slug: str):
    fig = plt.figure(figsize=(12, 6.75), dpi=125, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 1200)
    ax.set_ylim(0, 675)
    ax.axis("off")

    # Top deep-navy masthead + gold accent rule
    ax.add_patch(patches.Rectangle((0, 606), 1200, 69, facecolor=NAVY, edgecolor="none", zorder=1))
    ax.add_patch(patches.Rectangle((0, 602), 1200, 4, facecolor=GOLD_BAR, edgecolor="none", zorder=2))

    word_x = 46
    if _ICON is not None:
        ax.imshow(_ICON, extent=[46, 92, 617.5, 663.5], zorder=4)
        ax.add_patch(patches.Circle((69, 640.5), 23.0, facecolor="none", edgecolor=GOLD_BAR, lw=1.4, zorder=5))
        word_x = 106
    ax.text(word_x, 640.5, "Public Figures.", fontsize=20.5, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", va="center", zorder=4)
    ax.text(word_x + 258, 639.5, "AUSTRALIAN PUBLIC DATA", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans", color="#B9C6D8", va="center", zorder=4)

    # Right pill
    pill_w = max(255, min(335, len(pill) * 9.5 + 34))
    px = 1154 - pill_w
    ax.add_patch(patches.FancyBboxPatch((px, 625), pill_w, 31, boxstyle="round,pad=0.2,rounding_size=4", facecolor="#1F3E6B", edgecolor=GOLD_BAR, lw=1.0, zorder=3))
    ax.text(px + pill_w / 2, 640.5, pill.upper(), fontsize=8.6, fontweight="bold", fontfamily="DejaVu Sans", color="#F5D37D", va="center", ha="center", zorder=4)

    # Headline & subhead (auto-size headline cleanly so long titles never clip)
    title_fs = 23.2 if len(title) <= 52 else (21.5 if len(title) <= 60 else 20.0)
    ax.text(46, 586, title, fontsize=title_fs, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top", zorder=3)
    ax.text(46, 545, subtitle, fontsize=10.5, fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)

    # Footer
    ax.plot([46, 1154], [52, 52], color=RULE, lw=1.1, zorder=2)
    ax.text(46, 27, footer_src, fontsize=8.6, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)
    ax.text(1154, 27, f"{DOMAIN}/{url_slug}", fontsize=10.2, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="center", ha="right", zorder=3)
    return fig, ax


def draw_panel(ax, x, y, w, h, top_col, title, sub):
    ax.add_patch(patches.Rectangle((x, y), w, h, facecolor=PANEL, edgecolor=RULE, lw=1.2, zorder=1))
    ax.add_patch(patches.Rectangle((x, y + h - 4), w, 4, facecolor=top_col, edgecolor="none", zorder=2))
    ax.text(x + 18, y + h - 18, title.upper(), fontsize=10.8, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top", zorder=3)
    ax.text(x + 18, y + h - 38, sub, fontsize=8.6, fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)


def save_card(fig, filename: str):
    out = OUT_DIR / filename
    fig.savefig(out, dpi=125, format="jpeg", pil_kwargs={"quality": 90, "optimize": True})
    plt.close(fig)
    print(f"OK {filename:24s} {out.stat().st_size:>8,d} B")


def card_27_pacific():
    fig, ax = make_navy_canvas(
        pill="DFAT FY25 × GLOBAL CARBON",
        title="28.8× Their Carbon, 3.5% Basic Health: Australia × Pacific",
        subtitle="DFAT A$2.17B Pacific aid joined to Global Carbon Project emissions, UN mortality & 422 cyclone passes.",
        footer_src="Sources: DFAT IATI FY25 · Global Carbon Project (2025) · CER NGER · IBTrACS × IMERG × WorldPop 1km",
        url_slug="impact/#pacific",
    )

    # Left panel: CO2 Asymmetry
    lx, ly, lw, lh = 46, 72, 574, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Annual Territorial CO₂ Emissions (Mt / yr)", "Before counting Australia's exported coal & LNG")

    bars = [
        ("Australia\n(26.5M people)", 371.4, "371.4 Mt\n(14.0 t/cap)", CRIMSON),
        ("AGL Energy Alone\n(1 A$0-tax firm)", 30.4, "30.4 Mt\n(2.36× Pacific)", ORANGE),
        ("All 13 Pacific\nNeighbours Combined", 12.9, "12.9 Mt\n(0.89 t/cap)", FOREST),
    ]
    bx0, max_w = lx + 165, lw - 270
    for i, (lbl, val, txt, col) in enumerate(bars):
        yc = ly + 315 - i * 102
        ax.text(bx0 - 12, yc, lbl, fontsize=9.8, fontweight="bold" if i == 0 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        bw = max(14, (val / 385.0) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc - 22), bw, 44, facecolor=col, edgecolor="none", alpha=0.94, zorder=3))
        ax.text(bx0 + bw + 10, yc, txt, fontsize=9.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 332, ly + 114), 224, 96, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 444, ly + 178, "28.8× MORE CO₂", fontsize=13.2, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 444, ly + 142, "15.8× per person\nAGL alone = 2.36× all 13", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", linespacing=1.4, zorder=7)

    ax.text(lx + 18, ly + 18, "Under-5 mortality: AU 3.6/1k vs PNG 39.4/1k (11×) & Kiribati 53.1/1k (15×)", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Top = DFAT Aid Mix, Bottom = Cyclone Trigger Upgrade
    rx, ry, rw, rh = 640, 72, 514, 442
    draw_panel(ax, rx, ry, rw, rh, FOREST, "DFAT Pacific Aid Mix & Cyclone Trigger Fix", "A$1.60B bilateral Pacific aid (FY25) + 24 IFRC cyclone disasters")

    # Aid split bars
    ax.text(rx + 18, ry + rh - 68, "1. DFAT BILATERAL PACIFIC AID SHARE (A$1.60B)", fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans", color=NAVY, va="top", zorder=3)
    aid = [
        ("Governance & Policing", 21.8, "21.8% (A$349M)", NAVY),
        ("Direct Basic Health", 3.5, "3.5% (A$55.8M · PNG 1.9%)", CRIMSON),
    ]
    for i, (lbl, pct, txt, col) in enumerate(aid):
        yy = ry + 328 - i * 50
        ax.text(rx + 18, yy + 14, lbl, fontsize=9.2, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="bottom", zorder=3)
        bw = max(12, (pct / 26.0) * (rw - 210))
        ax.add_patch(patches.Rectangle((rx + 18, yy - 8), bw, 17, facecolor=col, alpha=0.93, zorder=3))
        ax.text(rx + 26 + bw, yy, txt, fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.plot([rx + 18, rx + rw - 18], [ry + 240, ry + 240], color=RULE, lw=1.0, zorder=2)

    # Cyclone trigger bars
    ax.text(rx + 18, ry + 225, "2. REAL CYCLONE DISASTERS MISSED (LOWER IS BETTER)", fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans", color=NAVY, va="top", zorder=3)
    cyc = [
        ("Legacy Wind-Only Box", 50.0, "50.0% (12/24 · Vaianu MISSED)", CRIMSON),
        ("Day-1 IMERG + WorldPop 1km", 37.5, "37.5% (9/24 · Vaianu PAID)", ORANGE),
        ("5-Day ERA5 + WorldPop 1km", 33.3, "33.3% (8/24 · +US$20M crises)", FOREST),
    ]
    for i, (lbl, pct, txt, col) in enumerate(cyc):
        yy = ry + 178 - i * 52
        ax.text(rx + 18, yy + 13, lbl, fontsize=9.0, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="bottom", zorder=3)
        bw = (pct / 60.0) * (rw - 255)
        ax.add_patch(patches.Rectangle((rx + 18, yy - 7), bw, 16, facecolor=col, alpha=0.93, zorder=3))
        ax.text(rx + 26 + bw, yy + 1, txt, fontsize=8.3, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.text(rx + 18, ry + 18, "Coarse city maps miss 73.3% of outer-island disasters (422 passes audited).", fontsize=8.2, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)
    save_card(fig, "og-dispatch-27.jpg")


def card_28_mysuper():
    fig, ax = make_navy_canvas(
        pill="APRA AUG 2026 MYSUPER",
        title="A$1.33T in Default Super: 80% Trail a Simple Index",
        subtitle="All 50 Australian MySuper funds (15.89M accounts · A$11.16B/yr fees) audited from APRA's Aug 2026 release.",
        footer_src="Source: APRA Comprehensive Product Performance Package (CPPP) — MySuper (as at 30 June 2026)",
        url_slug="cost/#super",
    )

    # Left panel: 30-Year Compounding Gap
    lx, ly, lw, lh = 46, 72, 654, 442
    draw_panel(ax, lx, ly, lw, lh, FOREST, "30-Year Super Balance at Actual 10-Yr Net Returns", "A$50k start + A$10k/yr employer SG (APRA 10-yr net returns to Jun 2026)")

    funds = [
        ("CFS / Team Super (9.27%)", 2.15, FOREST),
        ("HOSTPLUS Balanced (8.70%)", 1.90, NAVY),
        ("ART Lifecycle <50 (8.58%)", 1.85, NAVY),
        ("MySuper Weighted Avg (8.09%)", 1.67, SLATE),
        ("MLC / First Super (7.27%)", 1.40, ORANGE),
        ("Aus Ethical / Prime (7.00%)", 1.32, ORANGE),
        ("BUSSQ — APRA FAIL (6.66%)", 1.24, CRIMSON),
        ("REI Super — Lowest (6.45%)", 1.18, CRIMSON),
    ]
    bx0 = lx + 234
    max_w = lw - 372
    for i, (lbl, val, col) in enumerate(funds):
        yc = ly + 358 - i * 42
        ax.text(bx0 - 10, yc, lbl, fontsize=9.1, fontweight="bold" if i in (0, 6, 7) else "normal", fontfamily="DejaVu Sans", color=CRIMSON if i >= 6 else INK, ha="right", va="center", zorder=3)
        bw = (val / 2.25) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 11), bw, 22, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + bw + 8, yc, f"A${val:.2f}M", fontsize=9.2, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    # Gap callout badge cleanly right of the bottom bars
    ax.add_patch(patches.FancyBboxPatch((lx + 462, ly + 52), 176, 60, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 550, ly + 93, "A$966k GAP", fontsize=13.2, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 550, ly + 70, "Top vs Bottom (30 yrs)", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    ax.text(lx + 18, ly + 18, "Driven by both annual fees & young workers defaulting into lower-growth mixes.", fontsize=8.2, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: APRA Performance Test & Fee Trap Snapshot
    rx, ry, rw, rh = 720, 72, 434, 442
    draw_panel(ax, rx, ry, rw, rh, CRIMSON, "3 Red Flags Inside APRA's 2026 Audit", "50 funds · 15.89M member accounts · A$11.16B/yr fees")

    cards = [
        ("TRAILED PASSIVE INDEX (10Y)", "37 of 46 (80.4%)", "Only 9 MySuper funds beat APRA's\nsimple passive reference portfolio.", CRIMSON),
        ("NEGATIVE APRA TEST MARGIN", "3.53M Accounts", "A$250.3B in 15 funds <0 bps\n(incl. BUSSQ statutory FAIL −52.2 bps).", ORANGE),
        ("THE HIGH-FEE / LOW-RETURN TRAP", "2.67× Fee Spread", "Vanguard A$245 vs Hostplus A$655 (8.70%);\nwatch A$500–595 funds delivering ~7%.", NAVY),
    ]
    yc = ry + rh - 72
    for lbl, val, desc, col in cards:
        ax.add_patch(patches.Rectangle((rx + 18, yc - 98), rw - 36, 98, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
        ax.add_patch(patches.Rectangle((rx + 18, yc - 98), 6, 98, facecolor=col, edgecolor="none", zorder=3))
        ax.text(rx + 34, yc - 10, lbl, fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
        ax.text(rx + 34, yc - 29, val, fontsize=16.5, fontweight="bold", fontfamily="DejaVu Serif", color=col, va="top", zorder=3)
        ax.text(rx + 34, yc - 60, desc, fontsize=8.0, fontfamily="DejaVu Sans", color=INK, va="top", linespacing=1.35, zorder=3)
        yc -= 112

    ax.text(rx + 18, ry + 18, "Zero ads or affiliate links — compare all 50 MySuper funds live.", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans", color=FOREST, va="center", zorder=3)
    save_card(fig, "og-dispatch-28.jpg")


def card_29_urban_heat():
    fig, ax = make_navy_canvas(
        pill="LANDSAT 8/9 30M × SEIFA",
        title="+3.3°C Hotter, 26pp Less Shade: Australia’s Urban Heat Divide",
        subtitle="50 NASA Landsat 8/9 summer thermal scenes across 1,128 ABS suburbs (16.34M people) × AIHW hospital EDs.",
        footer_src="Sources: NASA Landsat 8/9 30m Thermal · ABS SEIFA 2021 · AIHW MyHospitals · GPU Spatial ConvNet (R²=0.782)",
        url_slug="environment/#heat",
    )

    # Left panel: 5-Capital Heat Gap
    lx, ly, lw, lh = 46, 72, 610, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Summer Heat Gap by Capital (SEIFA D1–2 vs D9–10)", "Poorer suburbs stay hotter even after controlling for distance from coast")

    cities = [
        ("Adelaide (ρ=−0.67)", 3.96, "−65.1pp shade", CRIMSON),
        ("Sydney (ρ=−0.52)", 3.43, "−22.0pp shade", CRIMSON),
        ("Melbourne (ρ=−0.55)", 3.04, "−22.1pp shade", ORANGE),
        ("Perth (ρ=−0.32)", 1.33, "−5.9pp shade", GOLD),
        ("Brisbane (CBD hot)", -0.22, "−1.1pp", SLATE),
    ]
    x_zero = lx + 188
    scale = (lw - 405) / 4.0
    ax.plot([x_zero, x_zero], [ly + 52, ly + 372], color=INK, lw=1.2, zorder=2)
    for i, (nm, g, sh, col) in enumerate(cities):
        yc = ly + 334 - i * 62
        ax.text(x_zero - 24, yc, nm, fontsize=9.4, fontweight="bold" if i < 3 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        bw = max(8, abs(g) * scale)
        bx = x_zero if g >= 0 else x_zero - bw
        ax.add_patch(patches.Rectangle((bx, yc - 15), bw, 30, facecolor=col, alpha=0.93, zorder=3))
        ax.text(max(x_zero, bx + bw) + 9, yc, f"{g:+.2f}°C · {sh}", fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 338, ly + 56), 252, 60, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 464, ly + 97, "+3.3°C & −26pp", fontsize=13.2, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 464, ly + 74, "D1 41.9°C vs D10 38.7°C nationwide", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    ax.text(lx + 18, ly + 18, "134 Double-Jeopardy suburbs (2.17M ppl): hot + SEIFA D1–4 + ED ≤4h ≤55%.", fontsize=8.3, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: GPU ConvNet Counterfactual Cooling
    rx, ry, rw, rh = 676, 72, 478, 442
    draw_panel(ax, rx, ry, rw, rh, FOREST, "GPU Model: +15pp Tree Canopy vs Cool Roofs", "Estimated summer surface cooling (OOS R² = 0.782 · NVIDIA L4)")

    cool = [
        ("Adelaide", 2.36, 1.20),
        ("Melbourne", 1.89, 0.01),
        ("Perth", 1.53, 0.96),
        ("Sydney", 1.11, 0.77),
        ("Brisbane", 0.51, 0.55),
    ]
    bx0 = rx + 106
    max_w = rw - 208
    for i, (c, tr, rf) in enumerate(cool):
        yc = ry + 340 - i * 60
        ax.text(bx0 - 10, yc, c, fontsize=9.8, fontweight="bold", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w1 = max(4, (tr / 2.6) * max_w)
        w2 = max(4, (rf / 2.6) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc + 2), w1, 14, facecolor=FOREST, alpha=0.94, zorder=3))
        ax.text(bx0 + w1 + 7, yc + 9, f"−{tr:.2f}°C", fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=FOREST, va="center", zorder=4)
        ax.add_patch(patches.Rectangle((bx0, yc - 15), w2, 13, facecolor=NAVY, alpha=0.88, zorder=3))
        ax.text(bx0 + w2 + 7, yc - 8.5, f"−{rf:.2f}°C", fontsize=8.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 13), 10, 10, facecolor=FOREST, zorder=3))
    ax.text(rx + 34, ry + 18, "+15pp Tree Canopy", fontsize=8.3, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)
    ax.add_patch(patches.Rectangle((rx + 188, ry + 13), 10, 10, facecolor=NAVY, zorder=3))
    ax.text(rx + 204, ry + 18, "Cool Roofs (~89 heat deaths/yr averted)", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)
    save_card(fig, "og-dispatch-29.jpg")


def card_30_bushfire_vs_coal():
    fig, ax = make_navy_canvas(
        pill="11-YR NASA MODIS × NPI",
        title="Coal Pollution Kills 11.8× More Than Bushfire Smoke",
        subtitle="1,216 NASA MODIS satellite tiles (2015–2025, 5.01M km² burned) vs year-round NPI coal & smelter PM2.5.",
        footer_src="Sources: NASA MODIS MCD64A1 (2015–2025) · MJA Black Summer Anchor (417) · DCCEEW NPI × ABS SA2",
        url_slug="environment/#bushfire",
    )

    # Left panel: 11-Year Bushfire Smoke vs 920/yr Industrial Line
    lx, ly, lw, lh = 46, 72, 650, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Annual Bushfire Smoke Deaths vs Coal/Smelter Toll", "Even Black Summer's acute peak sits far below one normal year of industrial PM2.5")

    yrs = [
        ("15", 60), ("16", 71), ("17", 57), ("18", 52), ("19", 283),
        ("20", 134), ("21", 40), ("22", 32), ("23", 56), ("24", 40), ("25", 29),
    ]
    cx0, cx1 = lx + 56, lx + lw - 22
    cy0, cy1 = ly + 56, ly + lh - 72
    max_v = 1040.0

    for t in [0, 250, 500, 750, 1000]:
        yy = cy0 + (t / max_v) * (cy1 - cy0)
        ax.plot([cx0, cx1], [yy, yy], color=RULE, ls=":" if t > 0 else "-", lw=1.0, zorder=2)
        ax.text(cx0 - 8, yy, str(t), fontsize=8.3, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)

    # 920/yr industrial band + line
    y920 = cy0 + (920 / max_v) * (cy1 - cy0)
    ax.plot([cx0, cx1], [y920, y920], color=CRIMSON, lw=2.6, ls="--", zorder=5)
    ax.add_patch(patches.FancyBboxPatch((cx0 + 26, y920 - 54), 456, 46, boxstyle="round,pad=0.3,rounding_size=5", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.3, zorder=6))
    ax.text(cx0 + 254, y920 - 22, "CHRONIC COAL & SMELTERS: ~920 / YR", fontsize=10.4, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(cx0 + 254, y920 - 41, "11.8× higher than 11-yr smoke avg (78/yr) · 19× normal year", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    step = (cx1 - cx0) / len(yrs)
    bw = step * 0.68
    for i, (yr, d) in enumerate(yrs):
        bx = cx0 + i * step + (step - bw) / 2
        bh = (d / max_v) * (cy1 - cy0)
        col = ORANGE if yr in ("19", "20") else SLATE
        ax.add_patch(patches.Rectangle((bx, cy0), bw, bh, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx + bw / 2, cy0 + bh + 6, str(d), fontsize=8.3, fontweight="bold" if yr in ("19", "20") else "normal", fontfamily="DejaVu Sans Mono", color=col, ha="center", va="bottom", zorder=4)
        ax.text(bx + bw / 2, cy0 - 10, f"'{yr}", fontsize=8.4, fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.text(cx0 + 4.2 * step, cy0 + (283 / max_v) * (cy1 - cy0) + 26, "Black Summer\n(417 total)", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans", color=ORANGE, ha="center", va="bottom", zorder=5)
    ax.text(cx0, ly + 18, "11-yr bushfire smoke average: 78 premature deaths/yr (49/yr outside Black Summer).", fontsize=8.2, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: State-by-state Industrial vs Smoke
    rx, ry, rw, rh = 716, 72, 438, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "State Split: Coal vs Smoke Deaths / Yr", "Chronic NPI coal/smelters vs 11-yr average bushfire smoke")

    states = [
        ("NSW", 524, 36),
        ("VIC", 185, 5),
        ("QLD", 138, 18),
        ("WA", 50, 13),
    ]
    bx0 = rx + 64
    max_w = rw - 165
    for i, (st, ind, smk) in enumerate(states):
        yc = ry + 332 - i * 68
        ax.text(bx0 - 10, yc, st, fontsize=10.5, fontweight="bold", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w1 = max(6, (ind / 540.0) * max_w)
        w2 = max(4, (smk / 540.0) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc + 2), w1, 16, facecolor=CRIMSON, alpha=0.94, zorder=3))
        ax.text(bx0 + w1 + 7, yc + 10, f"{ind}/yr coal", fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=CRIMSON, va="center", zorder=4)
        ax.add_patch(patches.Rectangle((bx0, yc - 16), w2, 14, facecolor=ORANGE, alpha=0.90, zorder=3))
        ax.text(bx0 + w2 + 7, yc - 9, f"{smk}/yr smoke", fontsize=8.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=ORANGE, va="center", zorder=4)

    # WUI callout box
    ax.add_patch(patches.Rectangle((rx + 18, ry + 18), rw - 36, 74, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 18), 6, 74, facecolor=ORANGE, zorder=3))
    ax.text(rx + 34, ry + 78, "HIGH-RISK BUSHFIRE WUI SUBURBS (PROPERTY)", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 57, "298 Suburbs · 2.62M Residents", fontsize=12.8, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 32, "44% (1.15M) live in Australia's bottom 3 SEIFA deciles.", fontsize=8.3, fontfamily="DejaVu Sans", color=ORANGE, fontweight="bold", va="top", zorder=3)
    save_card(fig, "og-dispatch-30.jpg")


def card_35_climate_cliff():
    fig, ax = make_navy_canvas(
        pill="JRC FLOOD × MODIS × LANDSAT",
        title="3.48M Australians in the Climate Uninsurability Cliff",
        subtitle="37-yr satellite floodplains × 11-yr bushfire WUI × 30m urban heat across all 2,349 ABS suburbs (27.2M ppl).",
        footer_src="Sources: JRC Global Surface Water (1984–2020) · NASA MODIS · Landsat 8/9 · ABS SEIFA 2021",
        url_slug="environment/#flood",
    )

    # Left panel: 10-decile grouped Flood vs Combined Cliff
    lx, ly, lw, lh = 46, 72, 646, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Flood Alone vs Combined Flood + Fire + Heat by SEIFA", "Flood alone is bimodal (coastal D8–10 + rivers) — stacked hazards hit D1 hardest")

    decs = [
        (1, 7.5, 31.7), (2, 7.7, 19.7), (3, 9.4, 23.6), (4, 7.9, 19.4), (5, 9.8, 24.0),
        (6, 8.6, 21.0), (7, 9.3, 23.9), (8, 9.6, 22.0), (9, 10.7, 21.6), (10, 10.5, 22.0),
    ]
    cx0, cx1 = lx + 48, lx + lw - 22
    cy0, cy1 = ly + 56, ly + lh - 74
    max_v = 36.0
    for t in [0, 10, 20, 30]:
        yy = cy0 + (t / max_v) * (cy1 - cy0)
        ax.plot([cx0, cx1], [yy, yy], color=RULE, ls=":" if t > 0 else "-", lw=1.0, zorder=2)
        ax.text(cx0 - 8, yy, str(t), fontsize=8.4, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)

    step = (cx1 - cx0) / 10
    bw = step * 0.36
    for i, (d, fl, cb) in enumerate(decs):
        xm = cx0 + (i + 0.5) * step
        h_cb = (cb / max_v) * (cy1 - cy0)
        h_fl = (fl / max_v) * (cy1 - cy0)
        c_cb = CRIMSON if d == 1 else ORANGE
        ax.add_patch(patches.Rectangle((xm - bw - 1, cy0), bw, h_cb, facecolor=c_cb, alpha=0.94, zorder=3))
        ax.add_patch(patches.Rectangle((xm + 1, cy0), bw, h_fl, facecolor=NAVY, alpha=0.90, zorder=3))
        if d in (1, 10):
            ax.text(xm - bw / 2 - 1, cy0 + h_cb + 5, f"{cb:.1f}", fontsize=8.6, fontweight="bold", fontfamily="DejaVu Sans Mono", color=c_cb, ha="center", va="bottom", zorder=4)
        ax.text(xm, cy0 - 10, f"D{d}", fontsize=8.6, fontweight="bold" if d in (1, 10) else "normal", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 205, ly + 292), 348, 54, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 379, ly + 328, "+44% HIGHER IN DECILE 1", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 379, ly + 306, "D1 score 31.7 vs D10 22.0 · 1.52M in D1–3 cliff", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    ax.add_patch(patches.Rectangle((cx0, ly + 13), 10, 10, facecolor=ORANGE, zorder=3))
    ax.text(cx0 + 16, ly + 18, "Combined Flood + Fire + Heat", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)
    ax.add_patch(patches.Rectangle((cx0 + 230, ly + 13), 10, 10, facecolor=NAVY, zorder=3))
    ax.text(cx0 + 246, ly + 18, "Satellite Flood Alone (bimodal ρ=+0.099)", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)

    # Right panel: Top 6 Floodplain Suburbs (bimodal mix)
    rx, ry, rw, rh = 712, 72, 442, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Bimodal Floodplain Index: Top Suburbs", "Affluent coastal strips alongside disadvantaged river towns")

    subs = [
        ("Port Macquarie – South (NSW)", 58.8, "SEIFA D6 · Pop 17k", NAVY),
        ("Rockhampton City (QLD)", 58.3, "SEIFA D1 · River town", CRIMSON),
        ("Townsville – South (QLD)", 57.2, "SEIFA D7 · Coastal", NAVY),
        ("Yarrabah (QLD)", 52.8, "SEIFA D1 · Remote", CRIMSON),
        ("St Kilda – West (VIC)", 49.6, "SEIFA D8 · Bayside", NAVY),
        ("Brighton (VIC)", 49.4, "SEIFA D10 · Beachfront", NAVY),
    ]
    bar_l = rx + 18
    max_w = rw - 110
    yc = ry + rh - 76
    for nm, sc, sub, col in subs:
        ax.text(bar_l, yc, nm, fontsize=9.4, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
        bw_s = (sc / 64.0) * max_w
        ax.add_patch(patches.Rectangle((bar_l, yc - 27), bw_s, 13, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bar_l + bw_s + 8, yc - 20.5, f"{sc:.1f}/100", fontsize=9.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
        ax.text(bar_l, yc - 32, sub, fontsize=7.9, fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
        yc -= 57

    ax.add_patch(patches.Rectangle((rx + 18, ry + 12), 10, 10, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 33, ry + 17, "SEIFA D1–3 river towns", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)
    ax.add_patch(patches.Rectangle((rx + 210, ry + 12), 10, 10, facecolor=NAVY, zorder=3))
    ax.text(rx + 225, ry + 17, "Affluent coastal/tidal suburbs", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)
    save_card(fig, "og-dispatch-35.jpg")


def card_36_nsw_panels():
    fig, ax = make_navy_canvas(
        pill="NSW PANELS × LEC APPEALS",
        title="5.3× Panel Refusal Gap & 88.2% Court Overturns in NSW",
        subtitle="2,577 NSW Planning Panel matters (2019–26) · 544 pre-vote PDFs ($0.37, 0.817 AUC) · 220 LEC Class 1 appeals.",
        footer_src="Sources: NSW Planning Portal (2,577 matters) · NSW Caselaw LEC Class 1 (220) · Gemini Decision-2 (18 rubrics)",
        url_slug="housing/#panels",
    )

    # Left panel: 9 NSW Panels Refusal Spread
    lx, ly, lw, lh = 46, 72, 620, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Refusal Rate Across NSW's 9 Planning Panels", "2,415 binary determinations (2019–2026) · NSW average 11.8%")

    panels = [
        ("Hunter & Central Coast", 18.38, CRIMSON),
        ("Sydney South", 18.32, CRIMSON),
        ("Sydney Central City", 15.32, ORANGE),
        ("Sydney North", 14.16, ORANGE),
        ("Northern Regional", 11.82, SLATE),
        ("Southern Regional", 10.33, SLATE),
        ("Sydney Western City", 8.45, NAVY),
        ("Sydney Eastern City", 5.39, FOREST),
        ("Western Regional", 3.45, FOREST),
    ]
    bx0 = lx + 196
    max_w = lw - 278
    x_avg = bx0 + (11.8 / 20.5) * max_w
    ax.plot([x_avg, x_avg], [ly + 42, ly + 382], color=MUTED, ls="--", lw=1.1, zorder=2)
    for i, (nm, pct, col) in enumerate(panels):
        yc = ly + 364 - i * 37
        ax.text(bx0 - 10, yc, nm, fontsize=9.1, fontweight="bold" if i in (0, 1, 8) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        bw = (pct / 20.5) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 10), bw, 20, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + bw + 7, yc, f"{pct:.1f}%", fontsize=9.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", bbox=dict(boxstyle="square,pad=0.12", facecolor=PANEL, edgecolor="none"), zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 408, ly + 62), 194, 58, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 505, ly + 101, "5.3× SPREAD", fontsize=13.0, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 505, ly + 79, "18.4% vs 3.5% refusal rate", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    ax.text(lx + 18, ly + 18, "Median wait: 275 days (320d refused) · 4 refused Sydney affordable-housing DAs hidden.", fontsize=8.0, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: LEC Developer Win Rate by Council + AUC Jump
    rx, ry, rw, rh = 686, 72, 468, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "LEC Class 1 Appeals: 88.2% Developer Wins", "220 decisions (Jul–Dec 2026) · 72.7% settled via s34 consent")

    lec = [
        ("Sutherland Shire (11/11)", 100.0, CRIMSON),
        ("Randwick City (10/10)", 100.0, CRIMSON),
        ("North Sydney (9/9)", 100.0, CRIMSON),
        ("Woollahra (17/18)", 94.4, CRIMSON),
        ("Ku-ring-gai (17/19)", 89.5, ORANGE),
        ("Mosman (6/11 · contests)", 54.5, FOREST),
    ]
    bx0 = rx + 198
    max_w = rw - 275
    for i, (nm, pct, col) in enumerate(lec):
        yc = ry + 354 - i * 42
        ax.text(bx0 - 10, yc, nm, fontsize=8.9, fontweight="bold" if i in (3, 4, 5) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        bw = (pct / 105.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 10), bw, 20, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + bw + 7, yc, f"{pct:.1f}%", fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    # Pre-vote PDF AUC strip at bottom
    ax.add_patch(patches.Rectangle((rx + 18, ry + 18), rw - 36, 86, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 18), 6, 86, facecolor=FOREST, zorder=3))
    ax.text(rx + 34, ry + 92, "PRE-VOTE PDF RISK MODEL (544 PDFs · US$0.37 TOTAL)", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 70, "0.626 → 0.817 OOS AUC", fontsize=15.0, fontweight="bold", fontfamily="DejaVu Serif", color=FOREST, va="top", zorder=3)
    ax.text(rx + 34, ry + 38, "77.3% top-quintile refusal hit rate · 44 live projects scored.", fontsize=8.3, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-36.jpg")


def card_37_animal_welfare():
    fig, ax = make_navy_canvas(
        pill="ABS × ABARES × QLAR",
        title="2.57 Billion Farmed Animals & the Moral-Weight Frontier",
        subtitle="ABS counts 830.6M land animals/yr (94.6% chickens) while ABARES hides ~1.74B prawns & fish in tonnage.",
        footer_src="Sources: ABS Livestock Products (2025-Q4–2026-Q3) · ABARES Fisheries MC · Rethink Priorities · GiveWell",
        url_slug="impact/#moral-weights",
    )

    # Left panel: Australian Annual Farmed-Animal Ledger
    lx, ly, lw, lh = 46, 72, 626, 442
    draw_panel(ax, lx, ly, lw, lh, ORANGE, "Australia's Annual Animal Ledger (Millions / Yr)", "ABS official land counts vs ABARES tonnage-hidden aquatic headcount")

    sp = [
        ("Wild + Farmed Prawns*", 1450.1, "~1,450M (uncounted!)", CRIMSON),
        ("Meat Chickens (ABS)", 785.7, "785.7M (94.6% land)", ORANGE),
        ("Wild + Farmed Finfish*", 292.5, "~292.5M (tonnage MC)", GOLD),
        ("Lambs & Sheep (ABS)", 29.2, "29.2M", SLATE),
        ("Cattle & Calves (ABS)", 10.0, "10.0M", SLATE),
        ("Pigs (ABS)", 5.8, "5.8M", SLATE),
    ]
    bx0 = lx + 190
    max_w = lw - 350
    for i, (nm, val, txt, col) in enumerate(sp):
        yc = ly + 350 - i * 52
        ax.text(bx0 - 10, yc, nm, fontsize=9.3, fontweight="bold" if i < 3 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        bw = max(8, (val / 1550.0) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc - 13), bw, 26, facecolor=col, alpha=0.94, zorder=3))
        ax.text(bx0 + bw + 8, yc, txt, fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 344, ly + 84), 262, 60, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 475, ly + 124, "~1.74B HIDDEN", fontsize=13.2, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 475, ly + 101, "Aquatic animals reported only in tonnes", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    ax.text(lx + 18, ly + 18, "*P10–P90 Monte Carlo: Prawns 1,190M–1,771M · Finfish 184M–472M (19M Tas salmon).", fontsize=8.0, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Break-even moral weight vs GiveWell AMF 10x
    rx, ry, rw, rh = 692, 72, 462, 442
    draw_panel(ax, rx, ry, rw, rh, FOREST, "Break-Even Weight vs GiveWell AMF (10×)", "50,000 Monte Carlo draws · US$89.9/QLAR (11.1 QLARs/$1k)")

    items = [
        ("CAGE-FREE HENS (LAPSE-ADJUSTED)", "w* = 0.057", "RP chicken median = 0.332 → clears AMF in\n98.4% of draws (64.8 QLARs / US$1,000).", FOREST),
        ("SHRIMP STUNNING (SWP)", "w* = 0.082", "RP shrimp median = 0.031 → clears AMF in\n31.9% of draws (4.2 QLARs / US$1,000).", CRIMSON),
        ("22-FIRM CAGE-FREE PLEDGE SURVIVAL", "87.2% vs 55.8%", "AU/NZ avg 87.2% (50% on-time) vs APAC\n55.8% (10% on-time · Coles +5y bird-flu slip).", NAVY),
    ]
    yc = ry + rh - 72
    for lbl, val, desc, col in items:
        ax.add_patch(patches.Rectangle((rx + 18, yc - 98), rw - 36, 98, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
        ax.add_patch(patches.Rectangle((rx + 18, yc - 98), 6, 98, facecolor=col, edgecolor="none", zorder=3))
        ax.text(rx + 34, yc - 10, lbl, fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
        ax.text(rx + 34, yc - 29, val, fontsize=16.2, fontweight="bold", fontfamily="DejaVu Serif", color=col, va="top", zorder=3)
        ax.text(rx + 34, yc - 60, desc, fontsize=8.1, fontfamily="DejaVu Sans", color=INK, va="top", linespacing=1.35, zorder=3)
        yc -= 112

    ax.text(rx + 18, ry + 18, "Slide your own moral weights live on the Impact Desk.", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans", color=FOREST, va="center", zorder=3)
    save_card(fig, "og-dispatch-37.jpg")


def card_38_phi():
    fig, ax = make_navy_canvas(
        pill="APRA SEP 2026 × AIHW",
        title="A$35B Private Health: 72.8% Excluded & A$1.74B Gaps",
        subtitle="APRA Sep 2026 Private Health Insurance × AIHW public hospital waits · A$5.83B in 3-year insurer profits.",
        footer_src="Sources: APRA Quarterly PHI Statistics (Sep 2026, released Nov 2026) · AIHW MyHospitals",
        url_slug="health/#phi",
    )

    # Left panel: 19-year Exclusion Creep Line/Area Chart (2007 -> 2026)
    lx, ly, lw, lh = 46, 72, 622, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "19-Year Policy Downgrade: Full Cover vs Exclusions", "Share of active Australian private hospital policies (Jun 2007 – Sep 2026)")

    pts = [
        ("07", 36.4, 63.6), ("10", 46.0, 54.0), ("13", 52.8, 47.2),
        ("16", 57.9, 42.1), ("19", 64.0, 36.0), ("22", 69.2, 30.8), ("26", 72.8, 27.2),
    ]
    cx0, cx1 = lx + 56, lx + lw - 28
    cy0, cy1 = ly + 62, ly + lh - 74
    for t in [0, 25, 50, 75, 100]:
        yy = cy0 + (t / 100.0) * (cy1 - cy0)
        ax.plot([cx0, cx1], [yy, yy], color=RULE, ls=":" if t > 0 else "-", lw=1.0, zorder=2)
        ax.text(cx0 - 8, yy, f"{t}%", fontsize=8.3, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)

    xs = [cx0 + (i / (len(pts) - 1)) * (cx1 - cx0) for i in range(len(pts))]
    y_ex = [cy0 + (p[1] / 100.0) * (cy1 - cy0) for p in pts]
    y_fu = [cy0 + (p[2] / 100.0) * (cy1 - cy0) for p in pts]
    ax.plot(xs, y_ex, color=CRIMSON, lw=3.0, marker="o", ms=6, zorder=4)
    ax.plot(xs, y_fu, color=FOREST, lw=2.6, ls="--", marker="s", ms=5.5, zorder=4)

    ax.text(xs[0] + 6, y_ex[0] - 16, "36.4% excluded", fontsize=8.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=CRIMSON, zorder=5)
    ax.text(xs[-1] - 4, y_ex[-1] + 12, "72.8% EXCLUDED", fontsize=9.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=CRIMSON, ha="right", zorder=5)
    ax.text(xs[0] + 6, y_fu[0] + 10, "63.6% full cover", fontsize=8.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=FOREST, zorder=5)
    ax.text(xs[-1] - 4, y_fu[-1] - 18, "27.2% full cover", fontsize=9.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=FOREST, ha="right", zorder=5)

    for x, (yr, _, _) in zip(xs, pts):
        ax.text(x, cy0 - 12, f"20{yr}", fontsize=8.5, fontweight="bold" if yr in ("07", "26") else "normal", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 340, ly + 196), 252, 54, boxstyle="round,pad=0.3,rounding_size=6", facecolor=NAVY, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 466, ly + 232, "A$5.83B NET PROFIT", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 466, ly + 210, "3-yr after-tax (Oct 2023 – Sep 2026)", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#B9C6D8", ha="center", va="center", zorder=7)

    ax.text(lx + 18, ly + 18, "A$35.04B revenue · Hosp payout 85.8% · Extras 81.3% · A$3.49B/yr admin.", fontsize=8.1, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: State Out-of-Pocket Gap % + >200% MBS Shock
    rx, ry, rw, rh = 688, 72, 466, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "State Medical Gap (% of Billed Fees)", "2.6× gap across states · 2.0% of bills (>200% MBS) = 56.6% of OOP")

    states = [
        ("ACT (54.8% cov)", 38.7, "38.7% · A$109/serv", CRIMSON),
        ("NT (39.0% cov)", 26.5, "26.5% · A$76/serv", ORANGE),
        ("NSW (47.5% cov)", 22.4, "22.4% · A$625M", ORANGE),
        ("QLD (42.2% cov)", 21.7, "21.7% · A$395M", GOLD),
        ("VIC (43.6% cov)", 17.5, "17.5% · A$384M", SLATE),
        ("WA (55.5% cov)", 17.1, "17.1% · A$156M", SLATE),
        ("SA / TAS", 15.0, "15.0% · A$30–37", FOREST),
    ]
    bx0 = rx + 138
    max_w = rw - 274
    for i, (nm, pct, txt, col) in enumerate(states):
        yc = ry + 356 - i * 37
        ax.text(bx0 - 10, yc, nm, fontsize=8.8, fontweight="bold" if i in (0, 2, 6) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        bw = (pct / 42.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 9.5), bw, 19, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + bw + 7, yc, txt, fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 18), rw - 36, 78, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 18), 6, 78, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 86, "THE >200% MBS SPECIALIST GAP TAIL (YE SEP 2026)", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 64, "A$987.4M from 2.0% of Bills", fontsize=13.5, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 36, "874k 'No Agreement' >200% MBS bills avg A$1,129 OOP each.", fontsize=8.1, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-38.jpg")


def card_39_services_australia():
    fig, ax = make_navy_canvas(
        pill="SERVICES AUSTRALIA Q1 26–27",
        title="2.62M Failed Calls & a 4.5× Centrelink Congestion Rebound",
        subtitle="11 quarters through Sep 2026 (released 8 Dec 2026): 1.33M robot-blocked calls, 37× wait gap & 52.9% overdue Child Support.",
        footer_src="Sources: Services Australia Quarterly Operational Data (Q3 23–24 to Q1 26–27, 8 Dec 2026) · ABS SEIFA 2021",
        url_slug="spend/#services-australia",
    )

    # Left panel: 11-quarter Centrelink Congestion Surge (bar chart)
    lx, ly, lw, lh = 46, 72, 622, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Blocked Centrelink Calls Across 11 Quarters (2024–26)", "Post-surge relief faded: robot-blocked congestion rebounded 4.51× in 9 months")

    pts = [
        ("Q3\n23-24", 3.823, CRIMSON),
        ("Q4\n23-24", 2.319, ORANGE),
        ("Q1\n24-25", 0.803, SLATE),
        ("Q2\n24-25", 0.234, FOREST),
        ("Q3\n24-25", 0.466, SLATE),
        ("Q4\n24-25", 0.458, SLATE),
        ("Q1\n25-26", 0.544, SLATE),
        ("Q2\n25-26", 0.295, FOREST),
        ("Q3\n25-26", 0.647, GOLD),
        ("Q4\n25-26", 1.006, ORANGE),
        ("Q1\n26-27", 1.330, CRIMSON),
    ]
    cx0, cx1 = lx + 50, lx + lw - 20
    cy0, cy1 = ly + 72, ly + lh - 74
    max_v = 4.25
    for tv in [0, 1, 2, 3, 4]:
        yy = cy0 + (tv / max_v) * (cy1 - cy0)
        ax.plot([cx0, cx1], [yy, yy], color=RULE, ls=":" if tv > 0 else "-", lw=1.0, zorder=2)
        ax.text(cx0 - 8, yy, f"{tv}M", fontsize=8.4, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)

    step = (cx1 - cx0) / len(pts)
    bw = step * 0.68
    for i, (ql, val, col) in enumerate(pts):
        xm = cx0 + (i + 0.5) * step
        bh = (val / max_v) * (cy1 - cy0)
        ax.add_patch(patches.Rectangle((xm - bw / 2, cy0), bw, bh, facecolor=col, alpha=0.93, zorder=3))
        if i in (0, 1, 3, 7, 9, 10):
            lbl = f"{val:.2f}M" if val >= 1.0 else f"{int(round(val * 1000))}k"
            ax.text(xm, cy0 + bh + 5, lbl, fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, ha="center", va="bottom", zorder=4)
        ax.text(xm, cy0 - 8, ql, fontsize=7.3, fontweight="bold" if i in (0, 7, 10) else "normal", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 265, ly + 264), 312, 54, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 421, ly + 300, "4.51× SURGE IN 9 MONTHS", fontsize=11.6, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 421, ly + 278, "295k (Q2 25–26) → 1.33M blocked (Q1 26–27)", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    ax.text(lx + 18, ly + 18, "Plus 1.29M hang-ups on hold = 2.62M failed calls (24.9% fail rate on Centrelink).", fontsize=8.0, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: 37× Phone Wait Divide + Backlog Box
    rx, ry, rw, rh = 688, 72, 466, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "The 37× Phone Wait Divide (Q1 26–27)", "Average Speed of Answer (min) · Citizens vs Providers")

    queues = [
        ("Older Australians", 38.9, "38m 56s", CRIMSON),
        ("Disability & Carers", 37.3, "37m 19s", CRIMSON),
        ("Youth & Students", 35.7, "35m 43s", ORANGE),
        ("Families & Parenting", 33.6, "33m 35s · 54% fail", CRIMSON),
        ("Employment (JobSeeker)", 30.7, "30m 42s · 43% fail", ORANGE),
        ("Child Support", 20.4, "20m 25s", GOLD),
        ("Medicare Customer", 13.5, "13m 28s · 0 blk", SLATE),
        ("Health PBS (Pharm.)", 1.05, "1m 03s (37× faster)", FOREST),
    ]
    bx0 = rx + 162
    max_w = rw - 294
    for i, (nm, mins, txt, col) in enumerate(queues):
        yc = ry + 356 - i * 33
        ax.text(bx0 - 10, yc, nm, fontsize=8.4, fontweight="bold" if i in (0, 3, 7) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(5, (mins / 42.0) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc - 8.5), w, 17, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 7, yc, txt, fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 74, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 74, facecolor=NAVY, zorder=3))
    ax.text(rx + 34, ry + 81, "OVERDUE BACKLOGS & WALKOUTS (Q1 26–27)", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 60, "52.9% Child Support · 1,224 Seniors >200d", fontsize=11.6, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 34, "51% Hardship Childcare · 59,110 walkouts across 318 offices.", fontsize=7.9, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-39.jpg")


def card_40_nsw_diaries():
    fig, ax = make_navy_canvas(
        pill="NSW CABINET DIARIES × AEC",
        title="6,616 Cabinet Meetings, 199 Verified Donors & 80% Dodges",
        subtitle="164 NSW Ministerial Diary PDFs (2025–26) audited with Qwen2.5-7B-Instruct × 6 yrs of AEC political receipts.",
        footer_src="Sources: NSW Cabinet Office Diaries (164 PDFs, Q1 25–Q3 26) · AEC Receipts · Qwen2.5-7B-Instruct",
        url_slug="spend/#nsw-diaries",
    )

    # Left panel: Transparency Dodge (Generic Non-Answer %)
    lx, ly, lw, lh = 46, 72, 606, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "The Transparency Dodge: Generic Purpose % by Minister", "Boilerplate ('Discussion on portfolio related matters') vs specific topics")

    mins = [
        ("Michael Daley (AG)", 82.9, CRIMSON),
        ("Yasmin Catley (Police)", 81.1, CRIMSON),
        ("Steve Kamper (Lands)", 80.8, CRIMSON),
        ("Prue Car (Dep. Premier)", 41.5, ORANGE),
        ("Jihad Dib (Cust. Serv.)", 34.3, ORANGE),
        ("David Harris (Gaming)", 22.0, GOLD),
        ("Courtney Houssos (Fin.)", 18.8, GOLD),
        ("Cabinet Avg (22 Mins)", 16.9, NAVY),
        ("Scully / Park / Graham", 1.1, FOREST),
    ]
    bx0 = lx + 206
    max_w = lw - 302
    for i, (nm, pct, col) in enumerate(mins):
        yc = ry_c = ly + 356 - i * 36
        ax.text(bx0 - 10, yc, nm, fontsize=8.4, fontweight="bold" if i <= 2 or i == 7 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(5, (pct / 90.0) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc - 8.5), w, 17, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 7, yc, f"{pct:.1f}%", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.text(lx + 18, ly + 18, "John Graham (0.0% across 413 mtgs) & Ryan Park (1.7%) name specific topics.", fontsize=8.0, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Top Verified AEC Donors by Cabinet Access
    rx, ry, rw, rh = 672, 72, 482, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Top Verified AEC Donors by Access", "199 verified donors (A$63.35M AEC) held 783 meetings (11.8% of total)")

    dons = [
        ("Health Services Union", 58, "58 mtgs · A$1.38M", CRIMSON),
        ("Manildra Group (12 mins)", 38, "38 mtgs · A$0.61M", CRIMSON),
        ("Port of Newcastle", 33, "33 mtgs · A$40k", ORANGE),
        ("Electrical Trades Union", 29, "29 mtgs · A$1.32M", CRIMSON),
        ("United Workers Union", 24, "24 mtgs · A$8.68M", CRIMSON),
        ("RTBU Rail & Bus Union", 24, "24 mtgs · A$0.20M", ORANGE),
        ("IAG (Insurance, 9 mins)", 20, "20 mtgs · A$22k", GOLD),
        ("Transurban (Toll Roads)", 17, "17 mtgs · A$0.26M", NAVY),
    ]
    bx1 = rx + 188
    max_w2 = rw - 328
    for i, (nm, m, txt, col) in enumerate(dons):
        yc = ry + 356 - i * 33
        ax.text(bx1 - 10, yc, nm, fontsize=8.3, fontweight="bold" if i <= 4 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(5, (m / 62.0) * max_w2)
        ax.add_patch(patches.Rectangle((bx1, yc - 8.0), w, 16, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx1 + w + 7, yc, txt, fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 72, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 72, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 79, "HIGHEST DONOR SHARE BY PORTFOLIO", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 58, "Graham 26.2% · Mookhey 25.6%", fontsize=12.4, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 32, "Cotsis 23.0% · Scully 16.9% · Houssos #1 org: Minerals Council (21).", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-40.jpg")


def card_41_aged_care():
    fig, ax = make_navy_canvas(
        pill="AIHW AGED CARE × ACQSC × NPI",
        title="2,596 Nursing Homes: Wealth Skew, Pollution & 2.1× Bans",
        subtitle="226,165 beds (Jun 2026): 48.2% For-Profit in D9 vs 18.4% in D5, 11,975 beds near Top NPI & 288 bans in 2026.",
        footer_src="Sources: AIHW GEN Aged Care Register (Jun 2026) · ACQSC Banning Orders · NPI Top-300 · ABS SEIFA",
        url_slug="health/#aged-care",
    )

    # Left panel: For-Profit Bed Share by SEIFA Decile
    lx, ly, lw, lh = 46, 72, 622, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "For-Profit Aged Care Bed Share by SEIFA Decile", "Wealthy D8–D10 hold 52% of AU beds & peak at 48.2% For-Profit (vs 18.4% D5)")

    decs = [35.4, 34.5, 24.3, 21.7, 18.4, 36.4, 39.8, 41.7, 48.2, 41.0]
    cx0, cx1 = lx + 48, lx + lw - 20
    cy0, cy1 = ly + 66, ly + lh - 74
    max_v = 56.0
    for tv in [0, 15, 30, 45]:
        yy = cy0 + (tv / max_v) * (cy1 - cy0)
        ax.plot([cx0, cx1], [yy, yy], color=RULE, ls=":" if tv > 0 else "-", lw=1.0, zorder=2)
        ax.text(cx0 - 8, yy, f"{tv}%", fontsize=8.4, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)
    step = (cx1 - cx0) / 10
    bw = step * 0.66
    for i, val in enumerate(decs):
        xm = cx0 + (i + 0.5) * step
        bh = (val / max_v) * (cy1 - cy0)
        col = CRIMSON if val >= 40 else (FOREST if val <= 25 else SLATE)
        ax.add_patch(patches.Rectangle((xm - bw / 2, cy0), bw, bh, facecolor=col, alpha=0.93, zorder=3))
        ax.text(xm, cy0 + bh + 5, f"{val:.1f}%", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, ha="center", va="bottom", zorder=4)
        ax.text(xm, cy0 - 10, f"D{i+1}", fontsize=8.4, fontweight="bold" if i in (4, 8, 9) else "normal", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 114, ly + 296), 270, 52, boxstyle="round,pad=0.3,rounding_size=6", facecolor=NAVY, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 249, ly + 331, "2.6× FOR-PROFIT SKEW", fontsize=11.0, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 249, ly + 310, "D9 wealthy: 48.2% vs D5: 18.4%", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans", color="#B9C6D8", ha="center", va="center", zorder=7)
    ax.text(lx + 18, ly + 18, "Top 10 chains hold 30.4% of beds (DPG/Opal 15.1k · Estia 9.9k · Bolton Clarke 8.7k).", fontsize=7.9, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: 2.1x Banning Orders Surge + 11,975 Polluter-Exposed Beds
    rx, ry, rw, rh = 688, 72, 466, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "ACQSC Worker Banning Orders (2023–2026)", "More than doubled in 2026 (+110%) · 56.2% (373/664) are permanent")

    yrs = [("2023", 97, SLATE), ("2024", 142, GOLD), ("2025", 137, GOLD), ("2026", 288, CRIMSON)]
    bx0, bx1 = rx + 50, rx + rw - 24
    by0, by1 = ry + 154, ry + rh - 76
    for tv in [0, 100, 200, 300]:
        yy = by0 + (tv / 320.0) * (by1 - by0)
        ax.plot([bx0, bx1], [yy, yy], color=RULE, ls=":" if tv > 0 else "-", lw=1.0, zorder=2)
        ax.text(bx0 - 8, yy, str(tv), fontsize=8.2, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)
    st_b = (bx1 - bx0) / 4
    for i, (yr, n, col) in enumerate(yrs):
        xm = bx0 + (i + 0.5) * st_b
        bh = (n / 320.0) * (by1 - by0)
        ax.add_patch(patches.Rectangle((xm - st_b * 0.3, by0), st_b * 0.6, bh, facecolor=col, alpha=0.93, zorder=3))
        ax.text(xm, by0 + bh + 5, f"{n}" + (" (+110%)" if i == 3 else ""), fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, ha="center", va="bottom", zorder=4)
        ax.text(xm, by0 - 10, yr, fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 94, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 94, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 101, "INDUSTRIAL POLLUTION EXPOSURE (10 KM NPI JOIN)", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 80, "132 Nursing Homes · 11,975 Beds", fontsize=12.6, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 54, "0.0% in SEIFA D10 vs 17.9% in D4 · Morwell (1,213t PM2.5),", fontsize=7.9, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 36, "Mount Isa & Port Pirie (92t Lead), Port Kembla (501 beds).", fontsize=7.9, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-41.jpg")


def card_42_malaria_5km():
    fig, ax = make_navy_canvas(
        pill="MAP 5 KM × GIVEWELL (GPU MC)",
        title="Where Should the Next US$100M in Malaria Aid Go?",
        subtitle="263 African provinces across 18 nations (631k deaths/yr): 5 km targeting lifts returns +21.4% (+655k extra QLARs).",
        footer_src="Sources: Malaria Atlas Project (Aug 2025 5 km) · geoBoundaries ADM1 (263) · GiveWell Oct 2026 Anchors",
        url_slug="impact/#malaria-map",
    )

    # Left panel: Targeted vs Country-Flat Allocation Curve ($50M -> $1B)
    lx, ly, lw, lh = 46, 72, 616, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "5 km Province Targeting vs Country-Flat ($50M–$1.0B)", "Expected ITN cost-effectiveness (× direct cash · GiveWell bar = 10×)")

    bs = [50, 100, 250, 500, 1000]
    yt = [37.2, 33.4, 29.4, 25.6, 20.8]
    yf = [31.1, 27.5, 22.8, 21.2, 18.8]
    cx0, cx1 = lx + 64, lx + lw - 34
    cy0, cy1 = ly + 66, ly + lh - 74
    mx_y = lambda v: cy0 + ((v - 8.0) / 34.0) * (cy1 - cy0)

    for tv in [10, 20, 30, 40]:
        yy = mx_y(tv)
        ax.plot([cx0, cx1], [yy, yy], color=FOREST if tv == 10 else RULE, ls="--" if tv == 10 else ":", lw=1.2 if tv == 10 else 0.9, zorder=2)
        ax.text(cx0 - 8, yy, f"{tv}×", fontsize=8.4, fontfamily="DejaVu Sans Mono", color=FOREST if tv == 10 else MUTED, fontweight="bold" if tv == 10 else "normal", ha="right", va="center", zorder=3)

    px = [cx0 + (i / (len(bs) - 1)) * (cx1 - cx0) for i in range(len(bs))]
    pyt = [mx_y(v) for v in yt]
    pyf = [mx_y(v) for v in yf]
    ax.fill_between(px, pyf, pyt, color=CRIMSON, alpha=0.12, zorder=2)
    ax.plot(px, pyt, "-o", color=CRIMSON, lw=2.8, markersize=6.5, zorder=4)
    ax.plot(px, pyf, "--s", color=NAVY, lw=2.2, markersize=5.5, zorder=4)
    for b, x, v1, v2 in zip(bs, px, yt, yf):
        ax.text(x, mx_y(v1) + 10, f"{v1:.1f}×", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans Mono", color=CRIMSON, ha="center", va="bottom", zorder=5)
        ax.text(x, mx_y(v2) - 12, f"{v2:.1f}×", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, ha="center", va="top", zorder=5)
        ax.text(x, cy0 - 12, "$1B" if b == 1000 else f"${b}M", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 275, ly + 286), 300, 54, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 425, ly + 322, "+21.4% ON NEXT $100M", fontsize=11.6, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 425, ly + 300, "+654,768 extra QLARs · +29.0% at $250M", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)
    ax.text(lx + 18, ly + 18, "Red = 5 km Province-Targeted · Navy dashed = Country-Flat · Green = 10× GiveWell bar.", fontsize=7.9, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Top Priority Provinces for the Next $100M
    rx, ry, rw, rh = 682, 72, 472, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Top Priority Provinces (Next $100M)", "Expected × Cash (50,000-draw GPU MC) · 194/263 clear 10× bar")

    provs = [
        ("Dossa & Maradi (Niger)", 43.1, "43.1× · 11.1k/yr", CRIMSON),
        ("Atsimo-Atsinanana (Mad.)", 43.4, "43.4× · $1.1M", CRIMSON),
        ("Mbomou / Sangha (CAR)", 39.8, "39.8× · $0.7M", CRIMSON),
        ("Nampula (Mozambique)", 34.4, "34.4× · 3.6k/yr", ORANGE),
        ("Zambézia (Mozambique)", 34.4, "34.4× · 4.1k/yr", ORANGE),
        ("Nzerekore (Guinea)", 34.1, "34.1× · 3.2k/yr", ORANGE),
        ("Boucle du Mouhoun (BFA)", 31.4, "31.4× · 4.7k/yr", GOLD),
        ("Alibori (Benin)", 30.5, "30.5× · 1.6k/yr", GOLD),
    ]
    bx1 = rx + 190
    max_w2 = rw - 322
    for i, (nm, xval, txt, col) in enumerate(provs):
        yc = ry + 356 - i * 33
        ax.text(bx1 - 10, yc, nm, fontsize=8.3, fontweight="bold" if i <= 4 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (xval / 46.0) * max_w2
        ax.add_patch(patches.Rectangle((bx1, yc - 8.0), w, 16, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx1 + w + 7, yc, txt, fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 72, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 72, facecolor=FOREST, zorder=3))
    ax.text(rx + 34, ry + 79, "INTERACTIVE 263-PROVINCE CHOROPLETH LIVE", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 58, "64 Provinces Clear 20× Cash", fontsize=12.4, fontweight="bold", fontfamily="DejaVu Serif", color=FOREST, va="top", zorder=3)
    ax.text(rx + 34, ry + 32, "Drag the US$25M–$1.0B budget slider live on Public Figures.", fontsize=7.9, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-42.jpg")


def card_43_childcare():
    fig, ax = make_navy_canvas(
        pill="DEPT OF EDUCATION · SEP Q 2026",
        title="A$15.54B in Childcare Subsidies — 38.2% Above the Cap",
        subtitle="1.42M children across 318 SA3 regions: 3,809 long-day-care centres exceed the federal hourly cap (ACT 83.4% · Eastern Suburbs 100%).",
        footer_src="Sources: Australian Government Dept of Education (Child Care Subsidy Sep Q 2026) · ABS 2024 SA2 ERP",
        url_slug="cost/#childcare",
    )

    # Left panel: State % Above Federal CCS Cap
    lx, ly, lw, lh = 46, 72, 578, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Long-Day-Care Centres Above Federal Cap (%)", "Parents pay 100% of every dollar above the cap out of pocket")

    rows = [
        ("ACT  (A$16.85/hr)", 83.4, CRIMSON),
        ("WA   (A$15.30/hr)", 48.7, CRIMSON),
        ("NSW  (A$15.20/hr)", 44.3, ORANGE),
        ("VIC  (A$15.00/hr)", 38.9, ORANGE),
        ("Australia Avg", 38.2, NAVY),
        ("SA   (A$14.50/hr)", 26.2, SLATE),
        ("QLD  (A$14.50/hr)", 23.5, FOREST),
        ("NT   (A$13.60/hr)", 11.6, FOREST),
        ("TAS  (A$13.85/hr)", 10.4, FOREST),
    ]
    bx0 = lx + 158
    max_w = lw - 234
    for i, (nm, pct, col) in enumerate(rows):
        yc = ly + 358 - i * 35
        ax.text(bx0 - 10, yc, nm, fontsize=8.4, fontweight="bold" if i in (0, 1, 4) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (pct / 90.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 8.5), w, 17, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 7, yc, f"{pct:.1f}%", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.text(lx + 18, ly + 18, "26 SA3 regions sit ≥80% above cap · 80 SA3 regions sit ≥50% above cap.", fontsize=8.0, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Most Expensive SA3 Regions (CBDC $/hr)
    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Priciest SA3 Childcare Markets (Sep Q 2026)", "Mean CBDC hourly fee (A$/hr · 3.6× national spread across 318 regions)")

    sa3s = [
        ("Eastern Suburbs N (NSW)", 19.42, "A$19.42 · 100%", CRIMSON),
        ("North Sydney–Mosman", 18.91, "A$18.91 · 97%", CRIMSON),
        ("Stonnington West (VIC)", 18.04, "A$18.04 · 92%", CRIMSON),
        ("Manly (NSW)", 17.76, "A$17.76 · 95%", ORANGE),
        ("North Canberra (ACT)", 17.40, "A$17.40 · 86%", ORANGE),
        ("Woden Valley (ACT)", 17.38, "A$17.38 · +11%", ORANGE),
        ("Ku-ring-gai (NSW)", 17.13, "A$17.13 · 91%", GOLD),
        ("West Pilbara (WA)", 17.11, "A$17.11 · 73%", GOLD),
    ]
    bx1 = rx + 186
    max_w2 = rw - 318
    for i, (nm, val, txt, col) in enumerate(sa3s):
        yc = ry + 356 - i * 33
        ax.text(bx1 - 10, yc, nm, fontsize=8.3, fontweight="bold" if i <= 2 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 21.0) * max_w2
        ax.add_patch(patches.Rectangle((bx1, yc - 8.0), w, 16, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx1 + w + 7, yc, txt, fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 72, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 72, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 79, "ROLLING 12-MONTH FEDERAL SUBSIDY", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 58, "A$15.54B / yr · +4.0% Fees", fontsize=12.4, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 32, "1.01M families · 15,444 services · Colac–Corangamite +16.8% YoY.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-43.jpg")


def card_44_coal_trajectory():
    fig, ax = make_navy_canvas(
        pill="NPI 8-YEAR AUDIT (2018–2025)",
        title="Liddell Closed — Why Didn’t NSW’s Death Toll Fall?",
        subtitle="1.01M NPI rows across 8 years: AU deaths fell −20.4% (1,155 → 920/yr), but NSW rose as Bayswater surged +30%.",
        footer_src="Sources: data.gov.au National Pollutant Inventory (2017/18–2024/25) · ABS 2024 SA2 ERP · AEMO ISP",
        url_slug="environment/#coal-trajectory",
    )

    # Left panel: 8-Year Trajectory (All AU vs Coal vs NSW)
    lx, ly, lw, lh = 46, 72, 620, 442
    draw_panel(ax, lx, ly, lw, lh, NAVY, "8-Year Industrial Mortality Trajectory (2017–25)", "Attributable premature deaths/yr on fixed 2024 ABS SA2 population")

    yrs = ["17/18", "18/19", "19/20", "20/21", "21/22", "22/23", "23/24", "24/25"]
    tot = [1155.2, 1159.8, 1046.6, 1006.7, 990.1, 948.3, 951.1, 919.5]
    coal = [800.5, 785.2, 708.4, 690.2, 680.6, 663.2, 675.1, 664.4]
    nsw = [586.9, 629.8, 546.5, 519.8, 507.5, 514.9, 522.2, 524.4]

    cx0, cx1 = lx + 56, lx + lw - 96
    cy0, cy1 = ly + 66, ly + lh - 74
    mx_x = lambda i: cx0 + (i / 7.0) * (cx1 - cx0)
    mx_y = lambda v: cy0 + ((v - 400.0) / 840.0) * (cy1 - cy0)

    for tv in [400, 600, 800, 1000, 1200]:
        yy = mx_y(tv)
        ax.plot([cx0, cx1], [yy, yy], color=RULE, ls=":" if tv > 400 else "-", lw=1.0, zorder=2)
        ax.text(cx0 - 8, yy, str(tv), fontsize=8.2, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)

    # Liddell closure line at index 5 (22/23)
    ax.plot([mx_x(5), mx_x(5)], [cy0, cy1], color=FOREST, ls="--", lw=1.4, zorder=2)
    ax.text(mx_x(5) - 4, cy1 - 6, "Liddell closes\n(Apr 2023)", fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans", color=FOREST, ha="right", va="top", zorder=4)

    xs = [mx_x(i) for i in range(8)]
    ax.plot(xs, [mx_y(v) for v in tot], color=NAVY, lw=2.8, zorder=4)
    ax.plot(xs, [mx_y(v) for v in coal], color=CRIMSON, lw=2.5, zorder=4)
    ax.plot(xs, [mx_y(v) for v in nsw], color=ORANGE, lw=2.3, ls="--", zorder=4)

    for i in range(8):
        ax.scatter([xs[i]], [mx_y(tot[i])], color=NAVY, s=28, zorder=5)
        ax.scatter([xs[i]], [mx_y(nsw[i])], color=ORANGE, s=24, zorder=5)
        ax.text(xs[i], cy0 - 12, yrs[i], fontsize=7.8, fontweight="bold" if i in (0, 5, 7) else "normal", fontfamily="DejaVu Sans Mono", color=INK, ha="center", va="top", zorder=4)

    ax.text(xs[0] + 4, mx_y(tot[0]) - 16, "1,155", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, ha="left", zorder=5)
    ax.text(xs[7] + 8, mx_y(tot[7]), "920 (−20%)", fontsize=8.3, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="center", zorder=5)
    ax.text(xs[7] + 8, mx_y(coal[7]), "664 Coal", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans Mono", color=CRIMSON, va="center", zorder=5)
    ax.text(xs[7] + 8, mx_y(nsw[7]), "524 NSW", fontsize=8.2, fontweight="bold", fontfamily="DejaVu Sans Mono", color=ORANGE, va="center", zorder=5)
    ax.text(xs[4], mx_y(nsw[4]) - 15, "508", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=ORANGE, ha="center", zorder=5)

    ax.text(lx + 18, ly + 18, "8,177 cumulative deaths (2018–25) · VIC Loy Yang −35%, Yallourn −32%.", fontsize=8.0, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Station Shifts + 2035 Closure Dividend
    rx, ry, rw, rh = 684, 72, 470, 442
    draw_panel(ax, rx, ry, rw, rh, CRIMSON, "Top Coal Stations: 2017–18 vs 2024–25", "Annual deaths/yr · Liddell closed while neighbouring Bayswater jumped")

    stns = [
        ("Eraring (NSW · ret 2027)", 143.6, "143.6/yr (1,110 8yr)", CRIMSON),
        ("Bayswater (NSW · +30%!)", 105.7, "105.7/yr (+24.2 ↑)", CRIMSON),
        ("Vales Point (NSW · 2033)", 88.8, "88.8/yr (735 8yr)", ORANGE),
        ("Mount Piper (NSW · 2040)", 81.6, "81.6/yr (606 8yr)", ORANGE),
        ("AGL Loy Yang (VIC · −35%)", 66.0, "66.0/yr (−35.9 ↓)", FOREST),
        ("Yallourn (VIC · −32%)", 31.4, "31.4/yr (−14.7 ↓)", FOREST),
        ("Liddell (Closed Apr 23)", 0.0, "0.0/yr (−51.9 avg)", FOREST),
    ]
    bx1 = rx + 188
    max_w2 = rw - 322
    for i, (nm, val, txt, col) in enumerate(stns):
        yc = ry + 354 - i * 35
        ax.text(bx1 - 10, yc, nm, fontsize=8.1, fontweight="bold" if i in (0, 1, 6) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(4, (val / 155.0) * max_w2)
        ax.add_patch(patches.Rectangle((bx1, yc - 8.5), w, 17, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx1 + w + 7, yc, txt, fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 78, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 78, facecolor=FOREST, zorder=3))
    ax.text(rx + 34, ry + 85, "2025–2035 SCHEDULED COAL CLOSURE DIVIDEND", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 64, "2,306 Lives Saved (+455/yr by 2035)", fontsize=11.6, fontweight="bold", fontfamily="DejaVu Serif", color=FOREST, va="top", zorder=3)
    ax.text(rx + 34, ry + 38, "Every 2-yr Eraring delay costs ~287 deaths (~3,300 life-years).", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-44.jpg")


def card_45_universities():
    fig, ax = make_navy_canvas(
        pill="DEPT OF EDUCATION 2025 × ACNC 2024",
        title="50.6% Overseas at Sydney, 42% Completion at UNE",
        subtitle="All 43 Australian universities (1.57M students · A$44.7B rev): Go8 takes 47.4% of revenue while 15 unis run deficits & regional dropout hits 3.9×.",
        footer_src="Sources: Dept of Education Higher Education Statistics 2025 (Tables 2.5–2.8, 15.1, 17.3) · ACNC 2024 AIS (42/43 unis)",
        url_slug="spend/#universities",
    )

    # Left panel: Highest International Student Concentration (%)
    lx, ly, lw, lh = 46, 72, 578, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Highest International Student Share (2025)", "3 universities are now >50% overseas · PG coursework is 53.2% overseas")

    rows = [
        ("Murdoch Univ. (WA)", 58.5, "58.5% (87% PG)", CRIMSON),
        ("RMIT Univ. (VIC · 80k)", 51.1, "51.1% (66% PG)", CRIMSON),
        ("Univ. of Sydney (82k)", 50.6, "50.6% (+A$545M)", CRIMSON),
        ("Victoria Univ. (38k)", 49.5, "49.5% (65% PG)", ORANGE),
        ("Monash Univ. (104k)", 49.3, "49.3% (A$17M KMP)", ORANGE),
        ("UNSW (NSW · 86k)", 47.9, "47.9% (2.6% drop)", ORANGE),
        ("Wollongong (NSW)", 47.6, "47.6% (−A$27M)", GOLD),
        ("Univ. Melbourne (75k)", 43.4, "43.4% (88% comp)", NAVY),
        ("Australia Avg (43)", 34.0, "34.0% (534k intl)", SLATE),
    ]
    bx0 = lx + 168
    max_w = lw - 284
    for i, (nm, pct, txt, col) in enumerate(rows):
        yc = ly + 358 - i * 35
        ax.text(bx0 - 10, yc, nm, fontsize=8.3, fontweight="bold" if i in (0, 2, 4, 8) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (pct / 64.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 8.2), w, 16.4, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 7, yc, txt, fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.text(lx + 18, ly + 18, "Group of Eight (8 unis) holds 41.6% of overseas students & 47.4% of revenue.", fontsize=7.9, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Two-Speed Completion vs Attrition + 15 Deficits Callout
    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Two-Speed Completion & Financial Stress", "6-year completion % (2020–25) · Go8 77.1% vs Regional RUN 49.6%")

    comps = [
        ("Univ. Melbourne (Go8)", 87.7, "87.7% · 3.4% drop", FOREST),
        ("Monash Univ. (Go8)", 82.9, "82.9% · +A$181M", FOREST),
        ("UNSW (Go8)", 82.3, "82.3% · +A$203M", FOREST),
        ("Australia Avg (6-yr)", 62.4, "62.4% · 10.7% drop", NAVY),
        ("Regional RUN Avg (7)", 49.6, "49.6% · 18.3% drop", ORANGE),
        ("Torrens (Private)", 49.4, "49.4% · 28.0% drop", CRIMSON),
        ("Univ. New England", 42.0, "42.0% · −A$41.3M", CRIMSON),
    ]
    bx1 = rx + 168
    max_w2 = rw - 300
    for i, (nm, pct, txt, col) in enumerate(comps):
        yc = ry + 354 - i * 34
        ax.text(bx1 - 10, yc, nm, fontsize=8.1, fontweight="bold" if i in (0, 3, 4, 6) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (pct / 96.0) * max_w2
        ax.add_patch(patches.Rectangle((bx1, yc - 8.2), w, 16.4, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx1 + w + 7, yc, txt, fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 92, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 92, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 99, "ACNC 2024 FINANCES & EXECUTIVE PAY (42 MATCHED)", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 78, "15 Unis in Deficit · A$255.8M KMP Pay", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 52, "UTS −A$80.8M · La Trobe −A$54.2M · CSU −A$46.2M · WSU −A$38.8M", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 34, "USyd +A$545.3M surplus = 25.7% of entire sector · A$630k/exec KMP.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-45.jpg")


def card_46_migration():
    fig, ax = make_navy_canvas(
        pill="ABS JUNE 2026 · ERP × VISAS × 340 SA3s",
        title="−109k Leaving NSW, +96k to QLD: Australia’s Reshuffle",
        subtitle="Population hit 27.99M (+1.41%): NOM fell −46.8% from peak (538k → 286k), yet inner cities churn domestic residents to outer belts.",
        footer_src="Sources: ABS ERP_COMP_Q (Jun 2026) · ABS_DEM_QIM · OMAD_VISA (2026) · RIME_ROME (340 SA3s, 2022–25)",
        url_slug="housing/#migration",
    )

    # Left panel: Annual Net Overseas Migration vs Natural Increase (FY20..FY26)
    lx, ly, lw, lh = 46, 72, 578, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Net Overseas Migration vs Natural Increase (FY20–26)", "NOM nearly halved from peak (538k → 286k) yet still drives 73.6% of growth")

    fys = [
        ("19/20", 192.7, 134.8),
        ("20/21", -85.0, 139.4),
        ("21/22", 207.9, 125.5),
        ("22/23", 538.3, 102.8),
        ("23/24", 429.2, 105.2),
        ("24/25", 301.4, 105.9),
        ("25/26", 286.4, 102.8),
    ]
    cx0, cx1 = lx + 54, lx + lw - 20
    cy0, cy1 = ly + 74, ly + lh - 72
    map_y = lambda v: cy0 + ((v + 150.0) / 740.0) * (cy1 - cy0)
    y0 = map_y(0.0)
    for tv in [-100, 0, 200, 400, 550]:
        yy = map_y(tv)
        ax.plot([cx0, cx1], [yy, yy], color=INK if tv == 0 else RULE, ls="-" if tv == 0 else ":", lw=1.2 if tv == 0 else 0.9, zorder=2)
        ax.text(cx0 - 8, yy, "0" if tv == 0 else f"{tv}k", fontsize=8.2, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)

    step = (cx1 - cx0) / len(fys)
    bw = step * 0.34
    for i, (fy, nom, nat) in enumerate(fys):
        xm = cx0 + (i + 0.5) * step
        yn = map_y(nom)
        col = SLATE if nom < 0 else (CRIMSON if nom >= 400 else NAVY)
        ax.add_patch(patches.Rectangle((xm - bw - 1, min(yn, y0)), bw, abs(yn - y0), facecolor=col, alpha=0.93, zorder=3))
        ax.text(xm - bw / 2 - 1, yn + (6 if nom >= 0 else -5), f"{nom:+.0f}k", fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, ha="center", va="bottom" if nom >= 0 else "top", zorder=4)
        ya = map_y(nat)
        ax.add_patch(patches.Rectangle((xm + 1, y0), bw, ya - y0, facecolor=FOREST, alpha=0.88, zorder=3))
        ax.text(xm, cy0 - 10, fy, fontsize=8.2, fontweight="bold" if i in (3, 6) else "normal", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)

    ax.add_patch(patches.FancyBboxPatch((lx + 68, ly + 296), 192, 52, boxstyle="round,pad=0.3,rounding_size=6", facecolor=NAVY, edgecolor="#FAF7F0", lw=1.4, zorder=6))
    ax.text(lx + 164, ly + 331, "−46.8% FROM PEAK", fontsize=10.6, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx + 164, ly + 310, "538k (FY23) → 286k (FY26)", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color="#B9C6D8", ha="center", va="center", zorder=7)
    ax.text(lx + 18, ly + 18, "Navy/Red = Net Overseas Migration · Green = Natural Increase (+103k/yr).", fontsize=7.9, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    # Right panel: Top SA3 Churn Hubs vs Outer-Fringe Domestic Booms (4-yr 2022–25)
    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "4-Yr Domestic Reshuffle Across 340 SA3s", "Outer-fringe booms (green) vs inner-city domestic exodus (red · 2022–25)")

    sa3s = [
        ("Melton – Bacchus (VIC)", 30.4, "+30.4k dom (+8k NOM)", FOREST),
        ("Blacktown – North (NSW)", 24.4, "+24.4k dom (+9k NOM)", FOREST),
        ("Bringelly – Green V. (NSW)", 22.0, "+22.0k dom (+5k NOM)", FOREST),
        ("Casey – South (VIC)", 12.8, "+12.8k dom (+13k NOM)", FOREST),
        ("Dandenong (VIC)", -15.7, "−15.7k dom (+23k NOM)", ORANGE),
        ("Brimbank (VIC)", -17.0, "−17.0k dom (+15k NOM)", CRIMSON),
        ("Parramatta (NSW)", -19.5, "−19.5k dom (+26k NOM)", CRIMSON),
        ("Sydney Inner City", -22.7, "−22.7k dom (+46k NOM)", CRIMSON),
    ]
    bx0 = rx + 234
    pos_sc = (rw - 394) / 32.0
    neg_sc = 56.0 / 24.0
    ax.plot([bx0, bx0], [ry + 124, ry + 372], color=INK, lw=1.1, zorder=3)
    for i, (nm, val, txt, col) in enumerate(sa3s):
        yc = ry + 356 - i * 31
        ax.text(rx + 168, yc, nm, fontsize=8.0, fontweight="bold" if i in (0, 7) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        if val >= 0:
            w = val * pos_sc
            ax.add_patch(patches.Rectangle((bx0, yc - 7.5), w, 15, facecolor=col, alpha=0.92, zorder=3))
            ax.text(bx0 + w + 6, yc, txt, fontsize=7.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
        else:
            w = abs(val) * neg_sc
            ax.add_patch(patches.Rectangle((bx0 - w, yc - 7.5), w, 15, facecolor=col, alpha=0.92, zorder=3))
            ax.text(bx0 + 6, yc, txt, fontsize=7.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 90, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 90, facecolor=NAVY, zorder=3))
    ax.text(rx + 34, ry + 97, "TOP INTERSTATE CORRIDORS & 2026 VISA STREAMS", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 76, "NSW→QLD +9,229 · WA #1 (+2.14%)", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color=NAVY, va="top", zorder=3)
    ax.text(rx + 34, ry + 50, "4-yr interstate: NSW −109.3k · QLD +95.6k · WA +53.0k", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 32, "Top 2026 visas: Higher Ed +84.9k · Work Hol +47.7k · NZ +36.7k.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-46.jpg")


def card_47_qld_diaries():
    fig, ax = make_navy_canvas(
        pill="QLD VS NSW DIARIES · 617 PDFs",
        title="50.7% 'Portfolio Matters' in QLD vs 16.9% in NSW",
        subtitle="617 QLD diary PDFs (16,014 ext. meetings) · 196 verified AEC donors (A$58.85M) · Integrity Min 80.1%",
        footer_src="Sources: cabinet.qld.gov.au (617 PDFs) × NSW Cabinet Office (164 PDFs) × AEC · Qwen2.5-14B",
        url_slug="spend/#qld-diaries",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "The 'Portfolio Matters' Transparency Dodge", "% of external stakeholder meetings with generic non-answer purpose")

    mins = [
        ("Tim Nicholls (Health · QLD)", 89.4, CRIMSON),
        ("Donna Kirkland (Mental H. · QLD)", 88.6, CRIMSON),
        ("David Janetzki (Treasurer · QLD)", 81.7, CRIMSON),
        ("Deb Frecklington (Integrity · QLD)", 80.1, CRIMSON),
        ("Brent Mickelberg (Transp · QLD)", 72.8, ORANGE),
        ("David Crisafulli (Premier · QLD)", 56.7, ORANGE),
        ("QLD Cabinet Avg (28 Mins)", 50.7, NAVY),
        ("NSW Cabinet Avg (22 Mins)", 16.9, FOREST),
        ("Ann Leahy (Local Gov · QLD)", 3.3, FOREST),
        ("Jarrod Bleijie (Dep Prem · QLD)", 1.3, FOREST),
    ]
    bx0, max_w = lx + 236, lw - 310
    for i, (nm, val, col) in enumerate(mins):
        yc = ly + 356 - i * 33
        bold = i in (0, 3, 6, 7, 9)
        ax.text(bx0 - 10, yc, nm, fontsize=8.1, fontweight="bold" if bold else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(4.0, (val / 100.0) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc - 8), w, 16, facecolor=col, alpha=0.92, zorder=3))
        ax.text(bx0 + w + 7, yc, f"{val:.1f}%", fontsize=8.3, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "Deputy Premier Bleijie (1.3%) & Ann Leahy (3.3%) prove real disclosure is easy.", fontsize=7.9, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "QLD LNP vs NSW Labor Sector Airtime", "Share of external Cabinet meetings (%) across identical 12 sectors")
    secs = [
        ("Local Councils", 24.1, 14.9),
        ("Ag, Water & Env", 13.0, 7.8),
        ("Gambling & Hosp", 7.6, 4.0),
        ("Property & Dev", 13.1, 10.5),
        ("Finance & Consult", 17.6, 15.9),
        ("Unions & Labour", 10.2, 12.7),
        ("Transport & Infra", 6.2, 12.4),
    ]
    sx0, smax = rx + 144, rw - 282
    for i, (nm, qv, nv) in enumerate(secs):
        yc = ry + 352 - i * 36
        ax.text(sx0 - 10, yc, nm, fontsize=8.2, fontweight="bold" if i in (0, 2, 5) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        wq = (qv / 26.0) * smax
        wn = (nv / 26.0) * smax
        ax.add_patch(patches.Rectangle((sx0, yc + 1), wq, 9.5, facecolor=NAVY, alpha=0.92, zorder=3))
        ax.add_patch(patches.Rectangle((sx0, yc - 10), wn, 8.5, facecolor=ORANGE, alpha=0.88, zorder=3))
        diff = qv - nv
        ax.text(sx0 + max(wq, wn) + 7, yc, f"{qv:.1f}% vs {nv:.1f}% ({diff:+.1f})", fontsize=7.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY if diff >= 0 else CRIMSON, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 92, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 92, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 99, "196 VERIFIED AEC POLITICAL DONORS (A$58.85M · 881 MTGS)", fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 78, "QRC 38 · Pharm Guild 19 · Sportsbet 13", fontsize=11.4, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 51, "Santos 16 (A$659k) · Senex 17 · Sportsbet met 12 ministers (A$847k)", fontsize=7.7, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 32, "Navy = QLD LNP (16,014 mtgs) · Coral = NSW Labor (6,616 mtgs).", fontsize=7.7, fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    save_card(fig, "og-dispatch-47.jpg")


def card_48_vaccines_301():
    fig, ax = make_navy_canvas(
        pill="AFRICA VACCINES · 301 PROVINCES",
        title="Next US$100M in Vaccines: +51.1% More Lives via Targeting",
        subtitle="Live DHS 2014–2025 (13.39M zero-dose/yr) · 61 provinces ≥ 10× under Clinic CCTs vs just 1 under $156 mobile",
        footer_src="Sources: DHS STATcompiler API (19 nations) × UN IGME × GiveWell vs Gavi (50k MC)",
        url_slug="impact/#vaccines-map",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, FOREST, "Clinic CCTs ($18–$39) vs Mobile Teams ($156)", "Expected return (× GiveDirectly cash; 50,000-draw MC · GiveWell bar = 10×)")

    provs = [
        ("Mongala, DRC (DTP3 5.9%)", 36.9, 11.4),
        ("Tshuapa, DRC (7.7%)", 28.6, 8.8),
        ("Kebbi, Nigeria (25.1%)", 24.9, 8.5),
        ("Sankuru, DRC (25.6%)", 24.1, 8.3),
        ("Chari-Baguirmi, Chad (5.5%)", 22.1, 6.8),
        ("Sud-Ubangi, DRC (23.6%)", 21.5, 7.3),
        ("Sokoto, Nigeria (15.7%)", 18.9, 6.1),
        ("Kaduna, Nigeria (46.7%)", 18.6, 7.4),
        ("301-Province Uniform Avg", 9.6, 3.2),
    ]
    bx0, max_w = lx + 216, lw - 310
    x10 = bx0 + (10.0 / 40.0) * max_w
    ax.plot([x10, x10], [ly + 42, ly + 368], color=NAVY, ls="--", lw=1.3, zorder=2)
    ax.text(x10 + 4, ly + 365, "10× Bar", fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="top", zorder=4)
    for i, (nm, vc, vm) in enumerate(provs):
        yc = ly + 345 - i * 35
        is_u = i == len(provs) - 1
        ax.text(bx0 - 10, yc, nm, fontsize=8.0, fontweight="bold" if (i < 3 or is_u) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        wc = (vc / 40.0) * max_w
        wm = (vm / 40.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc + 1), wc, 10, facecolor=SLATE if is_u else FOREST, alpha=0.93, zorder=3))
        ax.add_patch(patches.Rectangle((bx0, yc - 9), wm, 8, facecolor=ORANGE, alpha=0.88, zorder=3))
        ax.text(bx0 + wc + 6, yc + 5, f"{vc:.1f}×", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=SLATE if is_u else FOREST, va="center", zorder=4)
        ax.text(bx0 + wm + 5, yc - 6, f"{vm:.1f}×", fontsize=7.0, fontfamily="DejaVu Sans Mono", color=ORANGE, va="center", zorder=5, bbox=dict(facecolor="#F5F0E4", edgecolor="none", pad=0.4))
    ax.text(lx + 18, ly + 16, "Green = Clinic CCT (additionality-adjusted) · Coral = Gavi $156 mobile outreach.", fontsize=7.8, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Targeting Lift Across US$25M–$500M Budgets", "Under-5 children saved via sub-national targeting vs flat spend")
    buds = [
        ("US$50M", 10720, 6640),
        ("US$100M", 20075, 13286),
        ("US$200M", 36100, 26572),
        ("US$300M", 49500, 39858),
    ]
    cx0, cmax = rx + 88, rw - 175
    for i, (lbl, t_l, u_l) in enumerate(buds):
        yc = ry + 332 - i * 56
        ax.text(cx0 - 10, yc, lbl, fontsize=9.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=INK, ha="right", va="center", zorder=3)
        wt = (t_l / 54000.0) * cmax
        wu = (u_l / 54000.0) * cmax
        ax.add_patch(patches.Rectangle((cx0, yc + 2), wt, 13, facecolor=FOREST, alpha=0.93, zorder=3))
        ax.add_patch(patches.Rectangle((cx0, yc - 13), wu, 11, facecolor=SLATE, alpha=0.78, zorder=3))
        ax.text(cx0 + wt + 7, yc + 8, f"{t_l:,} targeted", fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=FOREST, va="center", zorder=4)
        ax.text(cx0 + wu + 7, yc - 8, f"{u_l:,} uniform", fontsize=7.6, fontfamily="DejaVu Sans Mono", color=SLATE, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 102, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 102, facecolor=FOREST, zorder=3))
    ax.text(rx + 34, ry + 109, "HEADLINE EFFICIENCY GAIN (US$100M WAVE)", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 86, "+6,789 Extra Children Saved (+51.1%)", fontsize=12.2, fontweight="bold", fontfamily="DejaVu Serif", color=FOREST, va="top", zorder=3)
    ax.text(rx + 34, ry + 58, "61 of 301 provinces clear GiveWell's 10× bar via Clinic CCTs", fontsize=7.9, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 36, "vs just 1 province (Mongala, DRC 11.4×) under $156 mobile teams.", fontsize=7.9, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-48.jpg")


def card_49_rct_audit():
    fig, ax = make_navy_canvas(
        pill="691 GLOBAL HEALTH RCTs · RoB-2",
        title="691 Full-Text RCTs Audited: A 6.3× Evidence-Rigor Gap",
        subtitle="PubMed Central XML across 8 domains: Vaccines (27.8%) & Nutrition (23.1%) vs WASH (4.4%) & Mental Health (6.2%)",
        footer_src="Sources: PubMed Central Open-Access Full-Text XML (2010–26, n=691) · Qwen2.5-7B Cochrane RoB-2 Audit",
        url_slug="impact/#rct-audit",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, FOREST, "Cochrane Low Risk-of-Bias Rate by Domain", "% of full-text clinical RCTs rated Low RoB-2 (6.3× top-to-bottom spread)")

    doms = [
        ("Vaccines & Immunisation (90)", 27.8, FOREST),
        ("Vision & Cataracts (93)", 25.8, FOREST),
        ("Nutrition & Vitamin A (91)", 23.1, FOREST),
        ("Deworming & Helminths (65)", 15.4, NAVY),
        ("Malaria ITN/SMC/Vax (83)", 7.2, ORANGE),
        ("Global Mental Health (96)", 6.2, CRIMSON),
        ("Cash Transfers & Econ (83)", 6.0, CRIMSON),
        ("Water & Sanitation WASH (90)", 4.4, CRIMSON),
    ]
    bx0, max_w = lx + 236, lw - 310
    for i, (nm, val, col) in enumerate(doms):
        yc = ly + 350 - i * 40
        bold = i in (0, 5, 7)
        ax.text(bx0 - 10, yc, nm, fontsize=8.3, fontweight="bold" if bold else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 32.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 9), w, 18, facecolor=col, alpha=0.92, zorder=3))
        ax.text(bx0 + w + 7, yc, f"{val:.1f}%", fontsize=8.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "Blinded biomedical domains clear Low RoB-2 4×–6× more often than open-label field trials.", fontsize=7.7, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, CRIMSON, "Recommended Validity Shrinkage Discount", "GiveWell-style discount (%) from RoB-2, blinding, self-report & sample N")
    shs = [
        ("Mental Health (25% self-rep)", 40.9, CRIMSON),
        ("Cash Transfers (med N=1,306)", 37.5, ORANGE),
        ("Malaria (36% pre-reg)", 36.7, ORANGE),
        ("Vision (tiny med N=111)", 36.4, ORANGE),
        ("WASH (4.4% Low RoB)", 35.8, ORANGE),
        ("Deworming (72% pre-reg)", 29.6, NAVY),
        ("Nutrition (98% objective)", 28.8, FOREST),
        ("Vaccines (med N=1,006)", 27.7, FOREST),
    ]
    sx0, smax = rx + 206, rw - 282
    for i, (nm, val, col) in enumerate(shs):
        yc = ry + 352 - i * 32
        ax.text(sx0 - 10, yc, nm, fontsize=8.0, fontweight="bold" if i in (0, 7) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 45.0) * smax
        ax.add_patch(patches.Rectangle((sx0, yc - 7.5), w, 15, facecolor=col, alpha=0.92, zorder=3))
        ax.text(sx0 + w + 6, yc, f"−{val:.1f}%", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 86, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 86, facecolor=NAVY, zorder=3))
    ax.text(rx + 34, ry + 93, "CORPUS AUDIT HIGHLIGHTS (691 VERIFIED RCTS)", fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 72, "51.2% Pre-Reg · 88.6% Objective", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color=NAVY, va="top", zorder=3)
    ax.text(rx + 34, ry + 45, "Median N = 513 · Every trial links straight to PubMed Central full text.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 27, "Mean recommended discount across all 691 trials: −34.3%.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-49.jpg")


def card_50_electorate_heat():
    fig, ax = make_navy_canvas(
        pill="150 FEDERAL SEATS · LANDSAT 8/9",
        title="Spence (95.3), Parkes (94.0), Grey (91.6): Australia's Heat Divide",
        subtitle="30m NASA Landsat 8/9 across all 150 seats × 1.42M DSS Rent Assistance · 27.2°C national heat gap",
        footer_src="Sources: NASA Landsat 8/9 (2023–26) × ABS ASGS 2021 CED × DSS Sep 2026 × ACARA",
        url_slug="environment/#electorate-heat",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Most Heat-Vulnerable Federal Electorates", "0–100 Index (40% LST + 30% low canopy + 20% Rent Assist + 10% JobSeeker)")

    seats = [
        ("Spence, SA (Labor · 19.7k RA)", 95.3, "43.8°C · 14% can", CRIMSON),
        ("Parkes, NSW (Nats · 13.3k RA)", 94.0, "46.5°C · 21% can", CRIMSON),
        ("Grey, SA (Lib · 10.0k RA)", 91.6, "49.8°C · 1.4% can", CRIMSON),
        ("Leichhardt, QLD (Labor)", 86.5, "45.5°C · 43% can", ORANGE),
        ("Watson, NSW (Labor · 14.4k RA)", 86.4, "45.0°C · 51% can", ORANGE),
        ("Blaxland, NSW (Labor · 15.2k RA)", 85.9, "44.5°C · 52% can", ORANGE),
        ("Mallee, VIC (Nats · 10.3k RA)", 85.0, "43.4°C · 8.9% can", ORANGE),
        ("Fowler, NSW (Ind · 18.6k RA)", 84.7, "44.0°C · 56% can", ORANGE),
        ("Coolest: Clark, TAS (Ind)", 12.0, "22.5°C · 72% can", FOREST),
    ]
    bx0, max_w = lx + 220, lw - 386
    for i, (nm, val, note, col) in enumerate(seats):
        yc = ly + 354 - i * 36
        bold = i in (0, 1, 2, 8)
        ax.text(bx0 - 10, yc, nm, fontsize=8.0, fontweight="bold" if bold else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 100.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 8), w, 16, facecolor=col, alpha=0.92, zorder=3))
        ax.text(bx0 + w + 6, yc, f"{val:.1f} ({note})", fontsize=7.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "Outer-metro renter belts + inland seats face 27.2°C hotter surfaces than Hobart.", fontsize=7.8, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "The Parliamentary Shade & Equity Divide", "Mean Heat-Welfare Vulnerability, Canopy & Rent Assistance by Party")
    parties = [
        ("Nationals (15)", 58.4, "60% can · 12.7k RA", CRIMSON),
        ("Labor (93)", 51.3, "62% can · 9.3k RA", ORANGE),
        ("Liberal / LNP (28)", 45.9, "70% can · 9.6k RA", NAVY),
        ("Independent (13)", 42.4, "72% can · 7.0k RA", FOREST),
        ("Greens (1 · Ryan)", 16.9, "94% can · 5.7k RA", FOREST),
    ]
    px0, pmax = rx + 148, rw - 292
    for i, (nm, val, note, col) in enumerate(parties):
        yc = ry + 340 - i * 44
        ax.text(px0 - 10, yc, nm, fontsize=8.4, fontweight="bold" if i in (0, 3) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 68.0) * pmax
        ax.add_patch(patches.Rectangle((px0, yc - 9), w, 18, facecolor=col, alpha=0.92, zorder=3))
        ax.text(px0 + w + 6, yc, f"{val:.1f} ({note})", fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 98, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 98, facecolor=NAVY, zorder=3))
    ax.text(rx + 34, ry + 106, "ALL 150 SEATS ON ONE SATELLITE YARDSTICK", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 83, "49.8°C (Grey) vs 22.5°C (Clark)", fontsize=12.2, fontweight="bold", fontfamily="DejaVu Serif", color=NAVY, va="top", zorder=3)
    ax.text(rx + 34, ry + 56, "93 metro SA2 basins + 57 regional/ACT/TAS/NT urban cores.", fontsize=7.9, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 35, "Cool roofs + urban greening deliver highest payoff in Nats & outer Labor seats.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-50.jpg")


def card_51_grants_pork():
    fig, ax = make_navy_canvas(
        pill="GRANTCONNECT × AEC 2025 (150 SEATS)",
        title="A$27.4B Without Competition: Inside Federal Grants",
        subtitle="147,750 Commonwealth grants (A$59.34B · 2025–26): Closed Non-Competitive is 2.9× Open Competitive — plus the CBD HQ myth-check.",
        footer_src="Sources: Official Commonwealth GrantConnect (8 Quarterly XLSX) · AEC 2025 Final Results",
        url_slug="spend/#grants-pork",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "How A$59.34B Was Awarded (Jan 2025 – Dec 2026)", "Closed Non-Competitive (A$24.56B) + Ad-Hoc (A$2.85B) = 46.2% of all grant dollars")

    procs = [
        ("Closed Non-Comp (19.9k)", 24.56, "A$24.56B (41.4%)", CRIMSON),
        ("Demand-Driven (109.5k)", 15.13, "A$15.13B (25.5%)", NAVY),
        ("Open Competitive (7.9k)", 8.41, "A$8.41B (14.2%)", FOREST),
        ("Targeted Comp. (5.3k)", 6.45, "A$6.45B (10.9%)", SLATE),
        ("Ad-Hoc / One-Off (1.8k)", 2.85, "A$2.85B (4.8%)", ORANGE),
        ("Open Non-Comp (3.3k)", 1.94, "A$1.94B (3.3%)", GOLD),
    ]
    bx0, max_w = lx + 186, lw - 322
    for i, (nm, val, txt, col) in enumerate(procs):
        yc = ly + 350 - i * 44
        ax.text(bx0 - 10, yc, nm, fontsize=8.3, fontweight="bold" if i in (0, 2, 4) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 26.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 9.0), w, 18, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 7, yc, txt, fontsize=8.0, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((lx + 18, ly + 16), lw - 36, 74, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((lx + 18, ly + 16), 6, 74, facecolor=CRIMSON, zorder=3))
    ax.text(lx + 34, ly + 82, "PRE-ELECTION VOLUME SURGE (Q1 2025 vs Q4 2025)", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(lx + 34, ly + 61, "35,024 Grants in Q1 2025 (3.1× Q4 2025)", fontsize=11.6, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(lx + 34, ly + 35, "Health Dept: 84.2% non-competitive (A$20.71B) vs ARC & NHMRC: 0.0%.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "The CBD HQ Myth-Check: Median vs Mean", "Local grants (≤A$50M) per seat · Solid = Median · Faded = Mean")

    groups = [
        ("Nationals (9 seats)", 86.3, 112.4, FOREST),
        ("Independents (12)", 68.5, 156.8, GOLD),
        ("Safe Seats ≥10% (65)", 67.5, 141.6, NAVY),
        ("Fairly Safe 4–10% (52)", 55.2, 98.4, SLATE),
        ("Labor (94 seats)", 51.3, 136.9, CRIMSON),
        ("Liberal / LNP (34)", 50.6, 70.1, NAVY),
        ("Marginal <4% (33)", 37.5, 129.9, ORANGE),
    ]
    px0, pmax = rx + 166, rw - 294
    for i, (nm, med, mean, col) in enumerate(groups):
        yc = ry + 354 - i * 35
        ax.text(px0 - 10, yc, nm, fontsize=8.1, fontweight="bold" if i in (0, 4, 5, 6) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        wm = (mean / 168.0) * pmax
        wd = (med / 168.0) * pmax
        ax.add_patch(patches.Rectangle((px0, yc - 8.2), wm, 16.4, facecolor=col, alpha=0.25, zorder=2))
        ax.add_patch(patches.Rectangle((px0, yc - 8.2), wd, 16.4, facecolor=col, alpha=0.93, zorder=3))
        ax.text(px0 + wm + 6, yc, f"A${med:.0f}M / {mean:.0f}M", fontsize=7.7, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 92, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 92, facecolor=NAVY, zorder=3))
    ax.text(rx + 34, ry + 99, "WHY MEANS FOOL PORK-BARREL CHARTS", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 78, "Labor Med A$51.3M ≈ Lib A$50.6M", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color=NAVY, va="top", zorder=3)
    ax.text(rx + 34, ry + 52, "Raw Labor mean (A$136.9M) is inflated by inner-CBD hospitals & NGOs.", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 34, "Compare any two seats live at publicfigures.com.au/electorates/", fontsize=7.8, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-51.jpg")


def card_52_foi_pdfs():
    fig, ax = make_navy_canvas(
        pill="FOI COMMONS · 18,077 FEDERAL PDFs",
        title="Inside 18,077 Federal FOI PDFs: Who Blacks Out the Most?",
        subtitle="Full-text & Qwen2.5-7B GPU audit of 1,720 disclosure PDFs across 29 Commonwealth agencies: 55.6% cite FOI Act 1982 exemptions.",
        footer_src="Sources: FOI Commons 18,077-PDF Disclosure Archive · Qwen2.5-7B-Instruct GPU ($0 API)",
        url_slug="foi/#foi-pdfs",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Top Commonwealth Agencies Citing Exemptions (%)", "Share of released text-rich disclosure PDFs citing ≥1 FOI Act 1982 clause")

    ags = [
        ("Industry, Science & Res.", 90.0, "90.0% (23% s47G)", CRIMSON),
        ("Director National Parks", 86.7, "86.7% (17% s47C)", CRIMSON),
        ("DCCEEW (Climate/Energy)", 85.0, "85.0% (17% s47C)", CRIMSON),
        ("ARENA (Renewables)", 83.3, "83.3% (19% heavy)", ORANGE),
        ("Agriculture & Forestry", 83.3, "83.3% (10% s47C)", ORANGE),
        ("Foreign Affairs (DFAT)", 78.3, "78.3% (35% s33)", ORANGE),
        ("Treasury", 76.7, "76.7% (20% heavy)", GOLD),
        ("ANAO (Audit Office)", 73.3, "73.3% (10% s34 Cab)", NAVY),
        ("29-Agency Average", 55.6, "55.6% (957 / 1,720)", SLATE),
    ]
    bx0, max_w = lx + 192, lw - 338
    for i, (nm, val, txt, col) in enumerate(ags):
        yc = ly + 356 - i * 36
        ax.text(bx0 - 10, yc, nm, fontsize=8.2, fontweight="bold" if i in (0, 2, 5, 8) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 95.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 8.0), w, 16, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 7, yc, txt, fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "RBA (8.3%) & NOPSEMA (3.3%) sit lowest as they publish clean tables separately.", fontsize=7.7, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Most-Cited Statutory FOI Act 1982 Clauses", "Share of 1,720 text-rich federal disclosure PDFs citing each section")

    exs = [
        ("s22 Irrelevant / Scope", 41.5, "41.5% (714 PDFs)", CRIMSON),
        ("s47F Personal Privacy", 21.5, "21.5% (369 PDFs)", ORANGE),
        ("s47E Agency Operations", 13.4, "13.4% (231 PDFs)", GOLD),
        ("s47C Deliberative Advice", 6.9, "6.9% (119 PDFs)", NAVY),
        ("s47G Business / Comm.", 5.2, "5.2% (89 PDFs)", NAVY),
        ("s33 National Security", 4.6, "4.6% (79 PDFs)", SLATE),
        ("s34 Cabinet Secrecy", 1.3, "1.3% (23 PDFs)", CRIMSON),
    ]
    px0, pmax = rx + 178, rw - 306
    for i, (nm, val, txt, col) in enumerate(exs):
        yc = ry + 354 - i * 35
        ax.text(px0 - 10, yc, nm, fontsize=8.1, fontweight="bold" if i in (0, 1, 3, 6) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(5, (val / 46.0) * pmax)
        ax.add_patch(patches.Rectangle((px0, yc - 8.2), w, 16.4, facecolor=col, alpha=0.92, zorder=3))
        ax.text(px0 + w + 6, yc, txt, fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 92, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 92, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 99, "QWEN2.5-7B OPEN-WEIGHTS GPU AUDIT ($0 API COST)", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 78, "212 Deep-Audited · 56 High-PI", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 52, "324 PDFs cite $ amounts (HELP A$54.3B, illicit tobacco A$1.91B).", fontsize=7.7, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 34, "68 PDFs name Big-4/consultants · 13.2% rated Heavy redaction.", fontsize=7.7, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-52.jpg")


def card_53_lobbyists():
    fig, ax = make_navy_canvas(
        pill="NSW + VIC REGISTERS × AEC × DIARIES",
        title="Australia’s Lobbyists & Influence Graph: 501 Firms",
        subtitle="4,666 corporate clients joined to A$52.5M in AEC donations & 1,811 Cabinet meetings — exposing 103 Triple-Crown power players.",
        footer_src="Sources: NSW Electoral Commission · Victorian Lobbyists Register · AEC 6-Yr · NSW & QLD Diaries",
        url_slug="spend/#lobbyists",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Largest Third-Party Lobbying Firms (Client Roster)", "Disclosed clients · donor client totals (6-yr AEC) · NSW+QLD Cabinet mtgs")

    firms = [
        ("Barton Deakin (NSW)", 293, "293 · A$6.0M · 170m", CRIMSON),
        ("PremierState (NSW)", 265, "265 · A$4.9M · 198m", CRIMSON),
        ("GRACosway (NSW+VIC)", 233, "233 · 81 lob · 98m", NAVY),
        ("PremierNational (NSW+VIC)", 224, "224 · A$4.1M · 174m", ORANGE),
        ("Envoy Public Affairs", 188, "188 · A$5.1M · 99m", ORANGE),
        ("Chikarovski & Assoc.", 179, "179 · 15 lob · 26m", SLATE),
        ("SEC Newgate (NSW)", 175, "175 · 56 lob · 101m", NAVY),
        ("Cornerstone Group", 138, "138 · 30 lob · 57m", SLATE),
        ("Hawker Britton Group", 114, "114 · A$1.6M · 67m", GOLD),
    ]
    bx0, max_w = lx + 198, lw - 350
    for i, (nm, val, txt, col) in enumerate(firms):
        yc = ly + 356 - i * 36
        ax.text(bx0 - 10, yc, nm, fontsize=8.1, fontweight="bold" if i < 4 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 305.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yc - 8.0), w, 16, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 7, yc, txt, fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "76 lobbying firms themselves donated A$3.88M to federal parties · 82 operate NSW+VIC.", fontsize=7.6, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Top “Triple-Crown” Clients (Cabinet Meetings)", "Simultaneously hire lobbyists + donate to AEC parties + meet Ministers")

    triples = [
        ("Santos (4 firms)", 21, "21m · A$660k AEC", CRIMSON),
        ("JBS Australia (1)", 21, "21m · A$210k AEC", CRIMSON),
        ("Airbnb (1 firm)", 17, "17m · A$60k AEC", ORANGE),
        ("Origin Energy (2)", 17, "17m · A$10k AEC", ORANGE),
        ("Sportsbet (7 firms!)", 14, "14m · A$760k AEC", CRIMSON),
        ("Macquarie Tech (1)", 14, "14m · A$320k AEC", NAVY),
        ("FCAI Auto (4 firms)", 13, "13m · A$210k AEC", NAVY),
    ]
    px0, pmax = rx + 158, rw - 294
    for i, (nm, val, txt, col) in enumerate(triples):
        yc = ry + 354 - i * 35
        ax.text(px0 - 10, yc, nm, fontsize=8.1, fontweight="bold" if i in (0, 4) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = (val / 23.0) * pmax
        ax.add_patch(patches.Rectangle((px0, yc - 8.2), w, 16.4, facecolor=col, alpha=0.92, zorder=3))
        ax.text(px0 + w + 6, yc, txt, fontsize=7.7, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 92, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 92, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 99, "HEDGING BOTH SIDES OF POLITICS", fontsize=7.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 78, "849 Clients Hire 2 to 8 Firms", fontsize=11.8, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 52, "Uber, PEXA & DXC retain 8 firms each; Sportsbet & Lime retain 7.", fontsize=7.7, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    ax.text(rx + 34, ry + 34, "Plus 114 Victorian in-house Government Affairs Directors mapped.", fontsize=7.7, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-53.jpg")


def card_54_edge_malaria():
    fig, ax = make_navy_canvas(
        pill="EDGE HEALTH AI · 1.61 MB INT8 ONNX",
        title="Offline Malaria AI for Cheap Rural Clinic Phones",
        subtitle="Standard hospital AI collapses to 51.9% on field smears — stain+phone adaptation & Split Conformal restore 97.3%–99.2% safe accuracy.",
        footer_src="Sources: NIH NLM Malaria Smears (27,558 cells · n=5,512 test) · ONNX Runtime INT8 CPU Benchmark",
        url_slug="impact/#malaria-edge",
    )

    lx, ly, lw, lh = 46, 72, 608, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Held-Out Accuracy Across 4 Clinic Environments", "Coral = Clean-Lab Baseline · Navy = 1.61 MB Adapted · Green = Conformal Auto-Read")

    doms = [
        ("Clean Lab", 97.04, 96.90, 99.22, "88.8% auto"),
        ("Stain Shift", 95.68, 96.73, 99.23, "87.6% auto"),
        ("Cheap Phone", 69.85, 93.65, 98.96, "73.0% auto"),
        ("Harsh Field", 51.89, 86.43, 97.27, "61.9% auto"),
    ]
    bx0, max_w = lx + 114, lw - 242
    for i, (nm, s, d, c, cov) in enumerate(doms):
        yb = ly + 332 - i * 82
        ax.text(bx0 - 10, yb + 12, nm, fontsize=8.8, fontweight="bold" if i >= 2 else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w1 = (s / 100.0) * max_w
        w2 = (d / 100.0) * max_w
        w3 = (c / 100.0) * max_w
        ax.add_patch(patches.Rectangle((bx0, yb + 22), w1, 14, facecolor=ORANGE, alpha=0.90, zorder=3))
        ax.text(bx0 + w1 + 6, yb + 29, f"{s:.1f}%", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans Mono", color=ORANGE, va="center", zorder=4)
        ax.add_patch(patches.Rectangle((bx0, yb + 5), w2, 14, facecolor=NAVY, alpha=0.93, zorder=3))
        ax.text(bx0 + w2 + 6, yb + 12, f"{d:.1f}% ({d-s:+.1f}pp)", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="center", zorder=4)
        ax.add_patch(patches.Rectangle((bx0, yb - 12), w3, 14, facecolor=FOREST, alpha=0.95, zorder=3))
        ax.text(bx0 + w3 + 6, yb - 5, f"{c:.1f}% ({cov})", fontsize=7.9, fontweight="bold", fontfamily="DejaVu Sans Mono", color=FOREST, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "Split Conformal defers blurry/unreadable smears to a human tech instead of guessing.", fontsize=7.8, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 674, 72, 480, 442
    draw_panel(ax, rx, ry, rw, rh, FOREST, "Real Offline Phone Hardware Specs", "Single-thread CPU benchmark · zero cloud, zero GPU, zero internet")

    specs = [
        ("OFFLINE INT8 FILE SIZE", "1.61 MB", "Fits in a single WhatsApp photo — zero data fees", FOREST),
        ("100-CELL SLIDE RUNTIME", "1.15 seconds", "87.1 cells/sec on 1 CPU thread (FP32: 0.20s)", NAVY),
        ("CHEAP ANDROID RECOVERY", "+23.80 pp", "69.85% → 93.65% raw · 98.96% conformal (73% auto)", CRIMSON),
        ("HARSH FIELD RECOVERY", "+34.54 pp", "51.89% coin-flip → 86.43% raw · 97.27% conformal", CRIMSON),
    ]
    for i, (k, v, sub, col) in enumerate(specs):
        yb = ry + 298 - i * 92
        ax.add_patch(patches.Rectangle((rx + 18, yb), rw - 36, 78, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
        ax.add_patch(patches.Rectangle((rx + 18, yb), 6, 78, facecolor=col, zorder=3))
        ax.text(rx + 34, yb + 70, k, fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
        ax.text(rx + 34, yb + 50, v, fontsize=14.0, fontweight="bold", fontfamily="DejaVu Serif", color=col, va="top", zorder=3)
        ax.text(rx + 34, yb + 22, sub, fontsize=7.7, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-54.jpg")


def card_55_follow_the_dollar():
    fig, ax = make_navy_canvas(
        pill="7 OFFICIAL REGISTERS · 4,267 CORPS",
        title="Follow the Dollar: Australia’s Corporate Power Dossier",
        subtitle="ATO FY25 tax × NGER carbon × GrantConnect grants × AusTender × AEC donors × lobbyists × Cabinet diaries — searchable on /companies/.",
        footer_src="Sources: ATO FY 2024–25 · NGER FY25 · GrantConnect 2025–26 · AusTender · AEC · NSW/VIC Lobbyists & Diaries",
        url_slug="companies/",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Zero-Tax Corporations (A$0 ATO Tax, FY 2024–25)", "1,140 companies (26.7%) · A$626.8B income · 97 emit 93.2 Mt CO₂")

    zrows = [
        ("Santos Limited (6/7 regs)", 5.12, "A$5.12B · 2.77Mt · A$18M gr · 21m", CRIMSON),
        ("EnergyAustralia (4/7)", 7.49, "A$7.49B · 17.6Mt CO₂ · 5m", CRIMSON),
        ("IAG Insurance (4/7)", 17.78, "A$17.8B · A$321k AEC · 6m", ORANGE),
        ("Mineral Resources (4/7)", 4.81, "A$4.81B · 0.71Mt · A$647k AEC", ORANGE),
        ("Transurban Holdings (4/7)", 2.86, "A$2.86B · A$258k AEC · 20m", ORANGE),
        ("Tabcorp Holdings (4/7)", 2.26, "A$2.26B · A$549k AEC · 3L · 6m", NAVY),
        ("Lion Pty Ltd (5/7)", 2.02, "A$2.02B · A$355k AEC · 3L · 5m", NAVY),
        ("Star Entertainment (5/7)", 1.38, "A$1.38B · A$192k · 5L · 8m", SLATE),
        ("Qld Alumina Ltd (Grants)", 0.93, "A$0.93B · A$103.4M Grants!", CRIMSON),
    ]
    bx0, max_w = lx + 188, lw - 356
    for i, (nm, val, txt, col) in enumerate(zrows):
        yc = ly + 356 - i * 36
        ax.text(bx0 - 10, yc, nm, fontsize=8.0, fontweight="bold" if i in (0, 1, 4, 8) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(8, (min(val, 18.0) / 18.5) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc - 8.0), w, 16, facecolor=col, alpha=0.93, zorder=3))
        ax.text(bx0 + w + 6, yc, txt, fontsize=7.3, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "Note: A$0 tax reflects losses/depreciation/PRRT; private vs GBE (NBN/ARTC) split inside.", fontsize=7.5, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Inside the 1,140 Zero-Tax Footprint (FY 2024–25)", "Exact 11-digit ABN & canonical join across all 7 official public registers")

    kpis = [
        ("ZERO-TAX TAXPAYER GRANTS & CONTRACTS", "A$5.75 Billion (26 Corps)", "A$1.04B GrantConnect + A$4.71B AusTender (Hanwha A$4.70B, QAL A$103M)", CRIMSON),
        ("ZERO-TAX CORPORATE CARBON", "93.2 Mt CO₂-e (97 Corps)", "Scope 1 emissions matched by exact ABN to NGER FY 2024–25", ORANGE),
        ("ZERO-TAX POLITICAL INFLUENCE", "103 Corps · A$8.49M AEC", "Donating to federal parties, hiring lobbyists & meeting Cabinet Ministers", NAVY),
        ("INTERACTIVE 7-REGISTER LOOKUP LIVE", "Compare Any 2 Corporations", "Search 524 most-connected companies live at publicfigures.com.au/companies/", FOREST),
    ]
    for i, (k, v, sub, col) in enumerate(kpis):
        yb = ry + 298 - i * 92
        ax.add_patch(patches.Rectangle((rx + 18, yb), rw - 36, 78, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
        ax.add_patch(patches.Rectangle((rx + 18, yb), 6, 78, facecolor=col, zorder=3))
        ax.text(rx + 34, yb + 70, k, fontsize=7.5, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
        ax.text(rx + 34, yb + 50, v, fontsize=13.2, fontweight="bold", fontfamily="DejaVu Serif", color=col, va="top", zorder=3)
        ax.text(rx + 34, yb + 22, sub, fontsize=7.4, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-55.jpg")


def card_56_senate_inquiries():
    fig, ax = make_navy_canvas(
        pill="APH PARLIAMENT · 10 INQUIRIES (GPU)",
        title="Who Shapes Australia’s Parliamentary Inquiries?",
        subtitle="191 official APH submissions audited via Qwen2.5-7B ($0 API): Industry argues anti-regulation 3.8× more & self-interest 6.9× more.",
        footer_src="Sources: Parliament of Australia (aph.gov.au · 10 Inquiries · 191 PDFs) · Qwen2.5-7B GPU · AEC",
        url_slug="spend/#inquiries",
    )

    lx, ly, lw, lh = 46, 72, 576, 442
    draw_panel(ax, lx, ly, lw, lh, CRIMSON, "Anti-Regulation & Self-Interest by Submitter Type", "Coral = Anti-Regulation % · Navy = Commercial Self-Interest %")

    types = [
        ("Peak Bodies (n=23)", 30.4, 17.4),
        ("Corporations (n=13)", 15.4, 30.8),
        ("Citizens / Farms (51)", 13.7, 5.9),
        ("Gov / Regs (n=23)", 8.7, 8.7),
        ("Academics (n=27)", 3.7, 0.0),
        ("Charities / NGOs (48)", 0.0, 0.0),
        ("Unions (n=6)", 0.0, 0.0),
    ]
    bx0, max_w = lx + 168, lw - 270
    for i, (nm, anti, si) in enumerate(types):
        yc = ly + 350 - i * 44
        ax.text(bx0 - 10, yc, nm, fontsize=8.1, fontweight="bold" if i in (0, 1, 5) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w1 = max(4, (anti / 35.0) * max_w)
        w2 = max(4, (si / 35.0) * max_w)
        ax.add_patch(patches.Rectangle((bx0, yc + 1), w1, 12, facecolor=CRIMSON if anti >= 15 else (FOREST if anti == 0 else ORANGE), alpha=0.92, zorder=3))
        ax.text(bx0 + w1 + 6, yc + 7, f"{anti:.1f}% anti-reg", fontsize=7.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=CRIMSON if anti >= 15 else FOREST, va="center", zorder=4)
        ax.add_patch(patches.Rectangle((bx0, yc - 13), w2, 12, facecolor=NAVY if si >= 10 else (FOREST if si == 0 else SLATE), alpha=0.90, zorder=3))
        ax.text(bx0 + w2 + 6, yc - 7, f"{si:.1f}% self-int", fontsize=7.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY if si >= 10 else MUTED, va="center", zorder=4)
    ax.text(lx + 18, ly + 16, "Charities (48/48) & Unions (6/6) were 100% Pro-Reform · 19 submitters are AEC donors.", fontsize=7.6, fontfamily="DejaVu Sans", color=MUTED, va="center", zorder=3)

    rx, ry, rw, rh = 644, 72, 510, 442
    draw_panel(ax, rx, ry, rw, rh, NAVY, "Industry Pushback Across 10 Inquiries", "Anti-Regulation % across official APH DocumentStore PDFs")

    inqs = [
        ("Supermarket Prices", 30.0, "30% anti · 35% Ind", CRIMSON),
        ("Regional Bank Closures", 16.7, "17% anti · 1 donor", ORANGE),
        ("Cost of Living", 15.0, "15% anti · 3 donors", ORANGE),
        ("Online Gambling", 11.8, "12% anti · 1 donor", GOLD),
        ("Middle Arm Gas Hub", 11.1, "11% anti · 4 donors", GOLD),
        ("Greenwashing", 10.0, "10% anti · 30% Ind", NAVY),
        ("Optus Outage", 5.0, "5% anti · 30% Ind", SLATE),
        ("AI / Housing / PwC", 0.0, "0% anti · 95–100% Ref", FOREST),
    ]
    px0, pmax = rx + 174, rw - 322
    for i, (nm, val, txt, col) in enumerate(inqs):
        yc = ry + 356 - i * 33
        ax.text(px0 - 10, yc, nm, fontsize=8.0, fontweight="bold" if i in (0, 7) else "normal", fontfamily="DejaVu Sans", color=INK, ha="right", va="center", zorder=3)
        w = max(5, (val / 34.0) * pmax)
        ax.add_patch(patches.Rectangle((px0, yc - 7.5), w, 15, facecolor=col, alpha=0.92, zorder=3))
        ax.text(px0 + w + 6, yc, txt, fontsize=7.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)

    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), rw - 36, 76, facecolor="#FAF7F0", edgecolor=RULE, lw=1.0, zorder=2))
    ax.add_patch(patches.Rectangle((rx + 18, ry + 16), 6, 76, facecolor=CRIMSON, zorder=3))
    ax.text(rx + 34, ry + 84, "OPEN-WEIGHTS GPU AUDIT (QWEN2.5-7B · $0 API)", fontsize=7.6, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
    ax.text(rx + 34, ry + 63, "3.8× Anti-Reg · 6.9× Self-Interest", fontsize=11.6, fontweight="bold", fontfamily="DejaVu Serif", color=CRIMSON, va="top", zorder=3)
    ax.text(rx + 34, ry + 36, "Every audited submission links directly to its official APH PDF.", fontsize=7.7, fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
    save_card(fig, "og-dispatch-56.jpg")


def generate_flagships():
    card_27_pacific()
    card_28_mysuper()
    card_29_urban_heat()
    card_30_bushfire_vs_coal()
    card_35_climate_cliff()
    card_36_nsw_panels()
    card_37_animal_welfare()
    card_38_phi()
    card_39_services_australia()
    card_40_nsw_diaries()
    card_41_aged_care()
    card_42_malaria_5km()
    card_43_childcare()
    card_44_coal_trajectory()
    card_45_universities()
    card_46_migration()
    card_47_qld_diaries()
    card_48_vaccines_301()
    card_49_rct_audit()
    card_50_electorate_heat()
    card_51_grants_pork()
    card_52_foi_pdfs()
    card_53_lobbyists()
    card_54_edge_malaria()
    card_55_follow_the_dollar()
    card_56_senate_inquiries()


if __name__ == "__main__":
    generate_flagships()
