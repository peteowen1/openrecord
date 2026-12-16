"""Generate crisp 1200x675 (16:9) OpenGraph / Twitter editorial social preview cards
for Public Figures' homepage, desks, and flagship Dispatches into src/assets/og/.

Uses the exact Public Figures archival broadsheet palette (cream paper, navy double
rules, Golden Wattle lollipop emblem, serif headlines, 3 KPI stat boxes, and clean
source footer) and exports lightweight high-quality JPEGs (~60-110 KB each).
"""

from __future__ import annotations

import math
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.offsetbox import AnnotationBbox, OffsetImage
from PIL import Image, ImageDraw

# Disable matplotlib $...$ math parsing so A$ / US$ render cleanly
plt.rcParams["text.parse_math"] = False

OUT_DIR = Path(__file__).resolve().parent.parent / "src" / "assets" / "og"
OUT_DIR.mkdir(parents=True, exist_ok=True)
BRAND_ICON = Path(__file__).resolve().parent.parent / "src" / "assets" / "brand" / "icon-light-192.png"


def _load_circular_icon(pad_ratio: float = 0.22):
    """Load the Golden Wattle emblem with generous inner padding so the circular mask
    NEVER clips the L-shaped chart axes or outer blooms."""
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


_CIRC_ICON = _load_circular_icon()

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

DOMAIN = "publicfigures.com.au"


def make_canvas(kicker: str, kicker_col: str, title_lines: list[str], subtitle: str, footer_src: str, url_slug: str):
    fig = plt.figure(figsize=(12, 6.75), dpi=100, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 1200)
    ax.set_ylim(0, 675)
    ax.axis("off")

    # Top broadsheet double rule
    ax.add_patch(patches.Rectangle((0, 667), 1200, 8, facecolor=NAVY, edgecolor="none"))
    ax.add_patch(patches.Rectangle((0, 661), 1200, 2, facecolor=NAVY, edgecolor="none"))

    # Masthead & Golden Wattle emblem (exact data coordinates, zero cropping)
    word_x = 52
    if _CIRC_ICON is not None:
        ax.imshow(_CIRC_ICON, extent=[52, 96, 604, 648], zorder=4)
        ax.add_patch(patches.Circle((74, 626), 22.0, facecolor="none", edgecolor=RULE, lw=1.1, zorder=5))
        word_x = 108
    ax.text(word_x, 626, "Public Figures.", fontsize=21.5, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="center")
    ax.text(word_x + 286, 625, "THE NUMBERS BEHIND AUSTRALIAN PUBLIC LIFE", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="center")
    ax.text(1148, 626, kicker.upper(), fontsize=9.2, fontweight="bold", fontfamily="DejaVu Sans", color=kicker_col, va="center", ha="right")
    ax.plot([52, 1148], [596, 596], color=RULE, lw=1.2)

    # Headline
    y = 556
    for ln in title_lines:
        ax.text(52, y, ln, fontsize=27, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top")
        y -= 40
    ax.text(52, y - 6, subtitle, fontsize=12.5, fontfamily="DejaVu Sans", color=MUTED, va="top")

    # Footer bar
    ax.plot([52, 1148], [56, 56], color=RULE, lw=1.2)
    ax.text(52, 29, footer_src, fontsize=9.2, fontfamily="DejaVu Sans", color=MUTED, va="center")
    url_txt = f"{DOMAIN}/{url_slug}".rstrip("/") if url_slug else DOMAIN
    ax.text(1148, 29, url_txt, fontsize=10.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="center", ha="right")
    return fig, ax


def draw_stat_box(ax, x, y, w, h, label, value, sub, val_col=INK):
    ax.add_patch(patches.Rectangle((x, y), w, h, facecolor=PANEL, edgecolor=RULE, lw=1.1))
    ax.add_patch(patches.Rectangle((x, y + h - 5), w, 5, facecolor=val_col, edgecolor="none"))
    ax.text(x + 18, y + h - 18, label.upper(), fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans", color=MUTED, va="top")
    ax.text(x + 18, y + h - 46, value, fontsize=24, fontweight="bold", fontfamily="DejaVu Serif", color=val_col, va="top")
    ax.text(x + 18, y + 16, sub, fontsize=9.4, fontfamily="DejaVu Sans", color=MUTED, va="bottom")


def save_jpg(fig, filename: str, dpi: int = 100):
    out = OUT_DIR / filename
    fig.savefig(out, dpi=dpi, format="jpeg", pil_kwargs={"quality": 90, "optimize": True})
    plt.close(fig)


def make_desk_card(
    filename: str,
    kicker: str,
    kicker_col: str,
    title_lines: list[str],
    subtitle: str,
    stats: list[tuple[str, str, str, str]],
    footer_src: str,
    url_slug: str,
    highlight_strip: str,
):
    fig, ax = make_canvas(kicker, kicker_col, title_lines, subtitle, footer_src, url_slug)

    # 3 equal-width editorial stat ledger cards
    card_w = 348
    gap = 26
    x0 = 52
    y0 = 178
    h = 164
    for i, (lbl, val, sub, col) in enumerate(stats):
        draw_stat_box(ax, x0 + i * (card_w + gap), y0, card_w, h, lbl, val, sub, col)

    # Bottom insight callout strip
    ax.add_patch(patches.Rectangle((52, 82), 1096, 72, facecolor="#F6F2E8", edgecolor=RULE, lw=1.1))
    ax.add_patch(patches.Rectangle((52, 82), 6, 72, facecolor=kicker_col, edgecolor="none"))
    ax.text(76, 118, highlight_strip, fontsize=11.4, fontfamily="DejaVu Sans", color=INK, va="center")

    save_jpg(fig, filename)


def make_dispatch_26_card():
    """High-contrast, chart-driven social & OG card for Dispatch 26 (A$4.84B Home Battery Boom)."""
    fig = plt.figure(figsize=(12, 6.75), dpi=125, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=BG)
    ax.set_xlim(0, 1200)
    ax.set_ylim(0, 675)
    ax.axis("off")

    # Rich deep-navy masthead banner (pops on both light & dark X feeds)
    ax.add_patch(patches.Rectangle((0, 606), 1200, 69, facecolor=NAVY, edgecolor="none", zorder=1))
    ax.add_patch(patches.Rectangle((0, 602), 1200, 4, facecolor="#D49B2A", edgecolor="none", zorder=2))

    word_x = 46
    if _CIRC_ICON is not None:
        # Exact data-coordinate placement: 46x46 circle centered vertically at y=640.5 inside y=606..675
        ax.imshow(_CIRC_ICON, extent=[46, 92, 617.5, 663.5], zorder=4)
        ax.add_patch(patches.Circle((69, 640.5), 23.0, facecolor="none", edgecolor="#D49B2A", lw=1.4, zorder=5))
        word_x = 106
    ax.text(word_x, 640.5, "Public Figures.", fontsize=20.5, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", va="center", zorder=4)
    ax.text(word_x + 258, 639.5, "AUSTRALIAN PUBLIC DATA", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans", color="#B9C6D8", va="center", zorder=4)

    # Right header pill
    ax.add_patch(patches.FancyBboxPatch((878, 625), 274, 31, boxstyle="round,pad=0.2,rounding_size=4", facecolor="#1F3E6B", edgecolor="#D49B2A", lw=1.0, zorder=3))
    ax.text(1015, 640.5, "CER OCT 2026  ×  ABS SEIFA", fontsize=8.8, fontweight="bold", fontfamily="DejaVu Sans", color="#F5D37D", va="center", ha="center", zorder=4)

    # Headline block
    ax.text(46, 586, "Who Captured Australia’s A$4.84B Home Battery Boom?", fontsize=24.5, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top")
    ax.text(46, 545, "582,649 subsidised batteries (16.24 GWh · avg A$8,314) across 2,121 postcodes in 16 months · roof ownership splits rebates 3.53×.", fontsize=10.9, fontfamily="DejaVu Sans", color=MUTED, va="top")

    # --- LEFT PANEL: 10-Decile Staircase Chart (x=46..690, y=72..514) ---
    lx0, ly0, lw, lh = 46, 72, 644, 442
    ax.add_patch(patches.Rectangle((lx0, ly0), lw, lh, facecolor="#F5F0E4", edgecolor=RULE, lw=1.2, zorder=1))
    ax.add_patch(patches.Rectangle((lx0, ly0 + lh - 4), lw, 4, facecolor=CRIMSON, edgecolor="none", zorder=2))
    ax.text(lx0 + 18, ly0 + lh - 18, "FEDERAL BATTERY SUBSIDY PER RESIDENT", fontsize=11.2, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top", zorder=3)
    ax.text(lx0 + 18, ly0 + lh - 39, "By ABS Economic Resources Decile (D1 = highest renters → D10 = detached homeowners)", fontsize=8.7, fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)

    decs = [
        ("D1", 97, "#64748B"), ("D2", 132, "#64748B"),
        ("D3", 150, "#2A7B5F"), ("D4", 164, "#2A7B5F"),
        ("D5", 177, "#236B52"), ("D6", 188, "#1F6B4E"),
        ("D7", 205, "#1A5C44"), ("D8", 220, "#17503C"),
        ("D9", 238, "#C85A32"), ("D10", 343, CRIMSON),
    ]
    cx0, cx1 = lx0 + 54, lx0 + lw - 22
    cy0, cy1 = ly0 + 56, ly0 + lh - 72
    max_v = 385.0

    # Gridlines strictly behind bars & badge
    for tick in [0, 100, 200, 300]:
        yy = cy0 + (tick / max_v) * (cy1 - cy0)
        ax.plot([cx0, cx1], [yy, yy], color=RULE, ls=":" if tick > 0 else "-", lw=1.0, zorder=2)
        ax.text(cx0 - 8, yy, f"${tick}", fontsize=8.5, fontfamily="DejaVu Sans Mono", color=MUTED, ha="right", va="center", zorder=3)

    step = (cx1 - cx0) / len(decs)
    bw = step * 0.68
    bar_tops = []
    for i, (lbl, val, col) in enumerate(decs):
        bx = cx0 + i * step + (step - bw) / 2
        bh = (val / max_v) * (cy1 - cy0)
        ax.add_patch(patches.Rectangle((bx, cy0), bw, bh, facecolor=col, edgecolor="none", alpha=0.95, zorder=3))
        if i == 9:
            ax.add_patch(patches.Rectangle((bx, cy0), bw, bh, facecolor="none", edgecolor="#5E160E", lw=1.4, zorder=4))
        ax.text(bx + bw / 2, cy0 + bh + 7, f"${val}", fontsize=9.2 if i in (0, 8, 9) else 8.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col if i in (0, 8, 9) else INK, ha="center", va="bottom", zorder=4)
        ax.text(bx + bw / 2, cy0 - 10, lbl, fontsize=8.8, fontweight="bold" if i in (0, 9) else "normal", fontfamily="DejaVu Sans", color=INK, ha="center", va="top", zorder=4)
        bar_tops.append((bx + bw / 2, cy0 + bh))

    # Dramatic curved callout arrow from D1 -> D10 + badge (strictly on top)
    x_d1, y_d1 = bar_tops[0]
    x_d10, y_d10 = bar_tops[9]
    ax.annotate(
        "",
        xy=(x_d10 - 18, y_d10 - 10),
        xytext=(x_d1 + 6, y_d1 + 36),
        arrowprops=dict(arrowstyle="-|>,head_width=0.42,head_length=0.65", color=CRIMSON, lw=2.3, connectionstyle="arc3,rad=-0.24"),
        zorder=5,
    )
    ax.add_patch(patches.FancyBboxPatch((lx0 + 132, ly0 + 278), 216, 54, boxstyle="round,pad=0.3,rounding_size=6", facecolor=CRIMSON, edgecolor="#FAF7F0", lw=1.6, zorder=6))
    ax.text(lx0 + 240, ly0 + 313, "3.53× HIGHER", fontsize=13.6, fontweight="bold", fontfamily="DejaVu Serif", color="#FAF7F0", ha="center", va="center", zorder=7)
    ax.text(lx0 + 240, ly0 + 291, "D10 A$343 vs D1 A$97/res", fontsize=8.4, fontweight="bold", fontfamily="DejaVu Sans", color="#F8D7D3", ha="center", va="center", zorder=7)

    # Bottom tenure axis guide with generous middle whitespace
    ax.text(cx0, ly0 + 16, "← Renters / Flats (D1–2: 11.4% of $)", fontsize=8.3, fontfamily="DejaVu Sans", color="#526073", va="center", zorder=4)
    ax.text(cx1, ly0 + 16, "Detached Homeowners (D9–10: 29.3% of $) →", fontsize=8.3, fontweight="bold", fontfamily="DejaVu Sans", color=CRIMSON, ha="right", va="center", zorder=4)

    # --- RIGHT PANEL: Top 6 Postcodes Leaderboard (x=710..1154, y=72..514) ---
    rx0, ry0, rw, rh = 710, 72, 444, 442
    ax.add_patch(patches.Rectangle((rx0, ry0), rw, rh, facecolor="#F5F0E4", edgecolor=RULE, lw=1.2, zorder=1))
    ax.add_patch(patches.Rectangle((rx0, ry0 + rh - 4), rw, 4, facecolor=NAVY, edgecolor="none", zorder=2))
    ax.text(rx0 + 18, ry0 + rh - 18, "TOP 6 POSTCODES BY TOTAL SUBSIDY", fontsize=11.0, fontweight="bold", fontfamily="DejaVu Serif", color=INK, va="top", zorder=3)
    ax.text(rx0 + 18, ry0 + rh - 39, "Validated CER battery STCs (Jul 2025 – Oct 2026)", fontsize=8.7, fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)

    top6 = [
        ("2765", "Riverstone / Marsden Pk (NSW)", 51.94, "4,691 batts · A$1,139/res · D10", CRIMSON),
        ("3029", "Tarneit / Hoppers Cr (VIC)", 45.92, "4,391 batts · A$354/res · D7", FOREST),
        ("2155", "Kellyville / Rouse Hill (NSW)", 44.95, "3,996 batts · A$594/res · D10", CRIMSON),
        ("3030", "Werribee / Point Cook (VIC)", 33.43, "3,306 batts · A$280/res · D7", FOREST),
        ("2153", "Baulkham Hills (NSW)", 27.96, "2,544 batts · A$446/res · D10", CRIMSON),
        ("3064", "Craigieburn / Mickleham (VIC)", 27.85, "2,760 batts · A$243/res · D7", FOREST),
    ]
    bar_left = rx0 + 18
    bar_max_w = rw - 118
    y_cursor = ry0 + rh - 76
    for pc, name, mil, sub, col in top6:
        ax.text(bar_left, y_cursor, f"{pc}", fontsize=9.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="top", zorder=3)
        ax.text(bar_left + 44, y_cursor, name, fontsize=9.5, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="top", zorder=3)
        bw_p = (mil / 55.0) * bar_max_w
        ax.add_patch(patches.Rectangle((bar_left, y_cursor - 27), bw_p, 13, facecolor=col, edgecolor="none", alpha=0.94, zorder=3))
        ax.text(bar_left + bw_p + 8, y_cursor - 20.5, f"A${mil:.1f}M", fontsize=9.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=col, va="center", zorder=4)
        ax.text(bar_left, y_cursor - 32, sub, fontsize=7.9, fontfamily="DejaVu Sans", color=MUTED, va="top", zorder=3)
        y_cursor -= 57

    # Crisp color-matched bottom right legend
    ax.add_patch(patches.Rectangle((rx0 + 18, ry0 + 12), 10, 10, facecolor=CRIMSON, edgecolor="none", zorder=3))
    ax.text(rx0 + 33, ry0 + 17, "IER D10 detached suburbs", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)
    ax.add_patch(patches.Rectangle((rx0 + 216, ry0 + 12), 10, 10, facecolor=FOREST, edgecolor="none", zorder=3))
    ax.text(rx0 + 231, ry0 + 17, "Outer-ring growth belts", fontsize=8.1, fontweight="bold", fontfamily="DejaVu Sans", color=INK, va="center", zorder=3)

    # Footer bar
    ax.plot([46, 1154], [52, 52], color=RULE, lw=1.1)
    ax.text(46, 27, "Sources: Clean Energy Regulator (Oct 2026, A$38/STC) · ABS SEIFA 2021 (IER) · ATO FY24", fontsize=8.8, fontfamily="DejaVu Sans", color=MUTED, va="center")
    ax.text(1154, 27, f"{DOMAIN}/cost/#solar", fontsize=10.4, fontweight="bold", fontfamily="DejaVu Sans Mono", color=NAVY, va="center", ha="right")

    save_jpg(fig, "og-dispatch-26.jpg", dpi=125)


def generate_all():
    # 1. Homepage
    make_desk_card(
        filename="og-home.jpg",
        kicker="Independent Public-Data Almanac",
        kicker_col=NAVY,
        title_lines=[
            "Australian Public Data, Cross-Linked",
            "and Measured in Human Wellbeing.",
        ],
        subtitle="31 automated government registers, 38 original investigations, and 519 local council scorecards.",
        stats=[
            ("Live Government Feeds", "31 Registers", "FOI, Hospitals, PHI, Housing, ATO, NGER", NAVY),
            ("Original Investigations", "38 Dispatches", "Charts, satellite maps & source links", FOREST),
            ("Local Well-Being Atlas", "519 Councils", "12 official datasets per Australian LGA", CRIMSON),
        ],
        footer_src="Primary sources: ABS · AIHW · ATO · CER · BITRE · DFAT · ACNC · OAIC · NDIA · DSS",
        url_slug="",
        highlight_strip="Ad-free, open-source Australian public records — measuring public policy & philanthropy in healthy life-years (QLARs).",
    )

    # 2. Impact Ledger & Personal Tax Calculator
    make_desk_card(
        filename="og-impact.jpg",
        kicker="Desk 07 · QLAR Impact Ledger & Tax Calculator",
        kicker_col=FOREST,
        title_lines=[
            "Where Your ATO Tax Goes — and How",
            "Australia Stacks Up Across 29 Countries.",
        ],
        subtitle="Rank 43 global & Australian causes by QLAR, audit DFAT's A$5.03B aid budget, and test your FY25–26 Stage 3 tax.",
        stats=[
            ("ATO Tax → DFAT Health", "A$9.21 / yr", "On A$100k income (0.04% of federal spend)", CRIMSON),
            ("Global vs AU Margin", "~400× Gap", "~A$135/QLAR (AMF) vs ~A$55,000 AU health", FOREST),
            ("Global Benchmarks", "29 Nations", "AU 83.9y life exp · 0.18% GNI aid (10th/11)", NAVY),
        ],
        footer_src="Sources: WHO · GBD · OECD DAC (2025) · DFAT IATI · ACNC 2024 · ATO FY25–26 Stage 3",
        url_slug="impact/#my-impact",
        highlight_strip="Interactive FY25–26 calculator: enter your income & giving to see your Stage 3 tax breakdown, DGR refund, and QLAR multiplier.",
    )

    # 3. My Local Record
    make_desk_card(
        filename="og-local.jpg",
        kicker="Interactive Map · 519 Australian Councils",
        kicker_col=NAVY,
        title_lines=[
            "My Local Record: Every Australian Council",
            "Across 11 Official Government Registers.",
        ],
        subtitle="Look up any LGA or compare two councils side-by-side on hospitals, GP bulk billing, NDIS, rent stress, safety & roads.",
        stats=[
            ("Councils Mapped", "519 LGAs", "Interactive 7-layer Leaflet well-being map", NAVY),
            ("Linked Datasets", "11 Registers", "SEIFA, AIHW, NDIA, DSS, BITRE, BOCSAR, NPI", FOREST),
            ("Side-by-Side Compare", "Any 2 LGAs", "Shareable deep links for every local council", ORANGE),
        ],
        footer_src="Sources: ABS SEIFA · AIHW MyHospitals & GP Bulk Billing · NDIA · DSS · BITRE · BOCSAR · CSA · NPI",
        url_slug="local/",
        highlight_strip="Search your council to see nearest ED wait times, bulk-billing trends, road trauma, schools near polluters & peer comparisons.",
    )

    # 4. Environment & Carbon
    make_desk_card(
        filename="og-environment.jpg",
        kicker="Desk 06 · Pollution Mortality & NGER × ATO Tax",
        kicker_col=CRIMSON,
        title_lines=[
            "Australia’s Industrial Air-Pollution Toll",
            "& 398 Big-Corporate Carbon Emitters.",
        ],
        subtitle="Interactive suburb-level mortality map (2,414 SA2s) paired with an exact ABN join of NGER 2024–25 emissions to ATO tax.",
        stats=[
            ("Industrial Air Deaths", "~920 / yr", "72% driven by 23 coal stations + Mount Isa", CRIMSON),
            ("A$0-Tax Carbon Share", "93.3 Mt (41%)", "99 exact-ABN firms emit 41% of matched CO₂", ORANGE),
            ("Global Carbon Parity", "1.05B People", "398 AU firms = 1.05B low-income citizens’ CO₂", NAVY),
        ],
        footer_src="Sources: DCCEEW NPI 2024–25 · CER NGER 2024–25 · ATO Entity Tax 2024–25 · ABS 2024 ERP",
        url_slug="environment/",
        highlight_strip="Pan and zoom down to suburb level to inspect primary pollution sources, hospital proximity, and coal closure dividends.",
    )

    # 5. Cross-Dataset Investigations
    make_desk_card(
        filename="og-crosslinks.jpg",
        kicker="Desk 08 · Cross-Dataset Investigations",
        kicker_col=CRIMSON,
        title_lines=[
            "Joining Official Registers Nobody Links:",
            "Housing, Hospitals, Roads, Safety & Schools.",
        ],
        subtitle="Six live Australian cross-joins exposing hidden infrastructure mismatches, regional trauma divides & school pollution exposure.",
        stats=[
            ("Road Trauma (Oct 26)", "1,306 / yr", "52,874 YLL/yr · 454 lives savable (Sweden)", CRIMSON),
            ("Family Violence (Jun 26)", "198 LGAs", "NSW ρ=+0.78 JobSeeker · VIC ρ=−0.81 SEIFA", ORANGE),
            ("Hospitals Near Polluters", "68 Hospitals", "Within 15 km of a Top-300 NPI emitter", NAVY),
        ],
        footer_src="Sources: BITRE (Dec 2026) · NSW BOCSAR · VIC CSA · AIHW · NSW OnlineDA · ACARA · NPI",
        url_slug="crosslinks/",
        highlight_strip="Cross-linking independent public agencies reveals systemic gaps invisible inside any single government portal.",
    )

    # 6. Hospitals
    make_desk_card(
        filename="og-health.jpg",
        kicker="Desk 04 · Australian Public Hospitals",
        kicker_col=NAVY,
        title_lines=[
            "Australian Public Hospital Wait Finder:",
            "351 Hospitals & 18 Official AIHW Metrics.",
        ],
        subtitle="Compare emergency 4-hour throughput, admitted bed-block, 90th-percentile waits, and elective surgery queues nationwide.",
        stats=[
            ("Public Hospitals", "351 Tracked", "18 live AIHW MyHospitals performance metrics", NAVY),
            ("Admitted Bed-Block", "Westmead 17%", "Lowest major metro ED ≤4h at 31–32%", CRIMSON),
            ("Surgery Wait Explorer", "1,650 Rows", "Filter by procedure, urgency & >365d wait %", FOREST),
        ],
        footer_src="Source: AIHW MyHospitals Public API (Emergency Department & Elective Surgery Waiting Times)",
        url_slug="health/",
        highlight_strip="Switch between Emergency, Bed-Block, Elective Surgery & Volume views or click any hospital for its full 18-metric scorecard.",
    )

    # 7. Housing
    make_desk_card(
        filename="og-housing.jpg",
        kicker="Desk 02 · Housing Supply & Council Backlogs",
        kicker_col=GOLD,
        title_lines=[
            "Australia’s 1.2M Housing Accord Tracker",
            "& Live NSW Council DA Backlogs.",
        ],
        subtitle="Official ABS monthly dwelling approvals paired with 128 NSW council turnaround speeds, signed rents & bond disputes.",
        stats=[
            ("National Accord Pace", "86.8% Target", "208,395 rolling-12m approvals vs 240k/yr", GOLD),
            ("Council Turnaround", "128 Councils", "Live NSW OnlineDA determination & queues", NAVY),
            ("Rent & Bond Disputes", "NSW & VIC", "Postcode rent surge & tribunal bond claims", CRIMSON),
        ],
        footer_src="Sources: ABS Building Approvals (BA_GCCSA) · NSW OnlineDA · NSW Fair Trading · Homes Victoria",
        url_slug="housing/",
        highlight_strip="See exactly which high-growth councils are approving homes fastest — and where thousands of dwellings sit stuck in queues.",
    )

    # 8. Spending
    make_desk_card(
        filename="og-spend.jpg",
        kicker="Desk 03 · Commonwealth Spending & Integrity",
        kicker_col=CRIMSON,
        title_lines=[
            "Follow the Public Money: AusTender Blowouts,",
            "ATO Corporate Tax & MP Expenses.",
        ],
        subtitle="Cross-linking federal contract cost variations against AEC political donor receipts, ATO tax transparency & IPEA filings.",
        stats=[
            ("Contract Overruns", "A$5.97B+", "Tracked AusTender multi-amendment blowouts", CRIMSON),
            ("Corporate Tax Ledger", "ATO 2024–25", "Search revenue, taxable income & tax payable", NAVY),
            ("MP Travel & Office", "IPEA FY26", "Quarterly federal parliamentarian spending", FOREST),
        ],
        footer_src="Sources: AusTender OCDS · AEC Transparency Register · ATO Corporate Tax · IPEA",
        url_slug="spend/",
        highlight_strip="Every federal contract variation, donor link, corporate tax return, and MP expense — searchable in one ad-free register.",
    )

    # 9. Cost of Living
    make_desk_card(
        filename="og-cost.jpg",
        kicker="Desk 05 · Cost of Living, Banking & Welfare",
        kicker_col=ORANGE,
        title_lines=[
            "Australia’s Loyalty Taxes & Household Squeeze:",
            "Mortgages, Power Bills, PBS & Welfare.",
        ],
        subtitle="Ad-free Consumer Data Right (CDR) banking & energy standing-offer gaps paired with DSS Rent Assistance & JobSeeker.",
        stats=[
            ("CDR Banking & Energy", "Live Feeds", "Zero-commission mortgage & standing-offer gaps", NAVY),
            ("DSS Welfare Stress", "Sep 2026", "Rent Assistance, JobSeeker & DSP by LGA", ORANGE),
            ("PBS & Fuel Benchmarks", "Live Data", "Prescription costs & WA FuelWatch spreads", FOREST),
        ],
        footer_src="Sources: ACCC Consumer Data Right · AEMO · DSS Payment Demographics · PBS · WA FuelWatch",
        url_slug="cost/",
        highlight_strip="Independent, zero-affiliate public benchmarks showing how much loyalty taxes cost Australian households each year.",
    )

    # 10. FOI
    make_desk_card(
        filename="og-foi.jpg",
        kicker="Desk 01 · Commonwealth FOI & Audit Archive",
        kicker_col=NAVY,
        title_lines=[
            "5,140 Verified Australian FOI Tables,",
            "43 Years of Secrecy & ANAO Audits.",
        ],
        subtitle="Statistical spreadsheets buried inside agency disclosure-log PDFs — extracted, arithmetic-checked & paired with OAIC returns.",
        stats=[
            ("Verified FOI Tables", "5,140", "221,314 checked facts across 40 agencies", NAVY),
            ("Public-Interest Refusal", "42.3%", "2025–26 Q1–Q3 refusal rate (up from 37.3%)", CRIMSON),
            ("Annual Admin Cost", "A$98.0M", "A$2,255 average cost per FOI request", GOLD),
        ],
        footer_src="Sources: OAIC Annual & Quarterly FOI Returns · 40 Agency Disclosure Logs · ANAO Audits",
        url_slug="foi/",
        highlight_strip="Searchable CSVs extracted from government FOI PDFs alongside agency-by-agency refusal rates and late-decision trends.",
    )

    # 11. Dispatches Index
    make_desk_card(
        filename="og-dispatches.jpg",
        kicker="25 Original Data Investigations",
        kicker_col=NAVY,
        title_lines=[
            "Public Figures Dispatches: Deep-Dive",
            "Australian & Global Data Journalism.",
        ],
        subtitle="Every investigation pairs interactive charts & maps with reproducible primary government datasets and honest caveats.",
        stats=[
            ("Published Essays", "25 Dispatches", "Hospitals, Carbon, Roads, Aid, Housing & Tax", NAVY),
            ("Interactive Visuals", "Maps & SVGs", "Zoomable Leaflet maps + live calculators", FOREST),
            ("Honest Caveats", "100% Open", "Exact formulas, limitations & source links", ORANGE),
        ],
        footer_src="Sources: Public Figures Archive — ABS · AIHW · ATO · CER · BITRE · DFAT · ACNC · WHO · World Bank",
        url_slug="dispatches/",
        highlight_strip="From A$0-tax carbon giants and 1,306 road deaths to Australia's global aid rank — data built for real public impact.",
    )

    # 12. Dispatch 26 — CER Solar & A$4.84B Home Battery Boom (Custom High-Contrast Chart Card)
    make_dispatch_26_card()

    # 13. Dispatch 27 — Australia × 13 Pacific Neighbours
    make_desk_card(
        filename="og-dispatch-27.jpg",
        kicker="Dispatch 27 · Australia × 13 Pacific Neighbours",
        kicker_col=FOREST,
        title_lines=[
            "28.8× Their Carbon, 3.5% Basic Health:",
            "Australia’s Pacific Climate & Aid Ledger.",
        ],
        subtitle="DFAT FY25 IATI XML × Global Carbon Project × 422 South Pacific cyclone passes (2004–2026).",
        stats=[
            ("Regional CO₂ Asymmetry", "28.8× More", "AU 371.4 Mt vs 12.9 Mt (AGL alone = 2.36×)", CRIMSON),
            ("DFAT Pacific Aid Mix", "3.5% Health", "A$55.8M basic health vs 21.8% governance", ORANGE),
            ("Cyclone Trigger Fix", "50% → 33%", "WorldPop 1km + IMERG cuts missed disasters", FOREST),
        ],
        footer_src="Sources: DFAT IATI FY25 · Global Carbon Project · UN/WHO · Public Figures / impactverse M4",
        url_slug="impact/#pacific",
        highlight_strip="Inspect all 13 Pacific nations & our Day-1 satellite cyclone trigger that closes the 73% outer-island blindspot.",
    )

    # 14. Dispatch 28 — APRA August 2026 MySuper Fee & Performance Trap
    make_desk_card(
        filename="og-dispatch-28.jpg",
        kicker="Dispatch 28 · APRA August 2026 MySuper Audit",
        kicker_col=NAVY,
        title_lines=[
            "A$1.33 Trillion in Default Super:",
            "80% of MySuper Funds Trail a Simple Index.",
        ],
        subtitle="All 50 MySuper funds (15.89M accounts · A$11.16B/yr fees) audited from APRA's August 2026 performance release.",
        stats=[
            ("Trail Simple Index", "37 of 46", "80.4% trailed APRA's passive benchmark (10y)", CRIMSON),
            ("Negative APRA Margin", "3.53M Accts", "A$250.3B in 15 funds (1 statutory Fail: BUSSQ)", ORANGE),
            ("Fee Spread (A$50k)", "2.67× Gap", "Vanguard A$245/yr vs Hostplus A$655/yr", NAVY),
        ],
        footer_src="Source: APRA Comprehensive Product Performance Package (CPPP) — MySuper (as at 30 June 2026)",
        url_slug="cost/#super",
        highlight_strip="Compare all 50 default super funds live on 10-year net returns, APRA Performance Test margins, fees & 30-year compounding.",
    )

    # Dispatches 29-34 (Wave 6 & 7 Satellite + Local LLM GPU Audits)
    make_desk_card(
        filename="og-dispatch-29.jpg",
        kicker="Dispatch 29 · Satellite Thermal Audit",
        kicker_col=CRIMSON,
        title_lines=["+3.3°C Hotter, 26pp Less Shade:", "Australia’s Urban Heat Divide From Space"],
        subtitle="50 NASA Landsat 8/9 summer scenes × 1,128 ABS suburbs (16.34M Australians) × AIHW Hospital EDs",
        stats=[
            ("SEIFA D1 vs D10 Heat Gap", "+3.3°C", "D1 41.9°C vs D10 38.7°C (coastal-ctrl)", CRIMSON),
            ("Tree Canopy Divide", "−26.4 pp", "52.6% canopy in D1 vs 79.0% in D10", ORANGE),
            ("Double-Jeopardy Suburbs", "134 SA2s", "2.17M ppl: hot + D1–4 + ED ≤4h ≤55%", NAVY),
        ],
        footer_src="Sources: NASA Landsat 8/9 30m Thermal · ABS SEIFA 2021 · AIHW MyHospitals · GPU Spatial ConvNet (R²=0.782)",
        url_slug="environment/#heat",
        highlight_strip="Search all 1,128 suburbs live across Sydney, Melbourne, Brisbane, Adelaide & Perth with +15pp tree-cooling counterfactuals.",
    )

    make_desk_card(
        filename="og-dispatch-30.jpg",
        kicker="Dispatch 30 · 11-Year NASA MODIS Audit",
        kicker_col=CRIMSON,
        title_lines=["Bushfire Smoke vs Industrial Coal:", "Chronic Pollution Kills 11.8× More Australians"],
        subtitle="1,216 NASA MODIS burned-area scenes (2015–2025) + GPU smoke-plume transport vs NPI coal & smelters",
        stats=[
            ("Industrial Coal / Smelters", "920 / yr", "Steady EVERY year (19× normal fire yr)", CRIMSON),
            ("Bushfire Smoke (11-Yr Avg)", "78 / yr", "49/yr normal yr · 417 Black Summer", ORANGE),
            ("WUI Insurance Cliff", "2.62M ppl", "298 high-risk suburbs (44% SEIFA D1–3)", NAVY),
        ],
        footer_src="Sources: NASA MODIS MCD64A1 (2015–2025) · Borchers Arriagada (MJA 2020) · DCCEEW NPI 2024/25",
        url_slug="environment/#bushfire",
        highlight_strip="Inspect Top 50 WUI insurance-cliff suburbs, Top 50 smoke-mortality SA2s & state-by-state industrial vs bushfire toll.",
    )

    make_desk_card(
        filename="og-dispatch-31.jpg",
        kicker="Dispatch 31 · Satellite Methane Audit",
        kicker_col=FOREST,
        title_lines=["58 Super-Emitters From Space:", "36.9 Mt CO₂e/yr of Australian CH₄ (GWP20)"],
        subtitle="4,798 Carbon Mapper pure CH₄ plumes (295 Australia) · Methane leak repair vs home battery rebates",
        stats=[
            ("Australia 58 CH₄ Clusters", "36.9 Mt/yr", "GWP20 (12.76 Mt GWP100 · 75% coal)", CRIMSON),
            ("Top Single AU Plume", "11,336 kg/h", "Hunter Valley · Appin 979 kt/yr #1", ORANGE),
            ("QLARs/$1k vs Batteries", "11.5×–29×", "O&G 1.17 · Coal 0.46 vs Batteries 0.04", FOREST),
        ],
        footer_src="Sources: Carbon Mapper Open Data Portal (2026) · IEA Global Methane Tracker 2024 · Bressler 2021",
        url_slug="environment/#methane",
        highlight_strip="Explore all 58 Australian & Top 50 Global satellite methane super-emitter clusters + GiveWell QLAR/$1,000 benchmarks.",
    )

    make_desk_card(
        filename="og-dispatch-32.jpg",
        kicker="Dispatch 32 · Satellite Housing Audit",
        kicker_col=ORANGE,
        title_lines=["Ghost Housing Approvals From Space:", "Auditing 25,901 Approved NSW Dwellings"],
        subtitle="Matched April 2021 vs April 2026 10m Sentinel-2 Siamese DINOv2-Base across 327 ≥10-dwelling DAs",
        stats=[
            ("Approved Dwellings", "25,901", "327 sites (A$3.77B) · 137 controls", NAVY),
            ("Confirmed Active (>P95)", "14.9%", "3,847 dw (51.8% for 2023 cohort)", FOREST),
            ("No Macro-Change (≤P80)", "68.3%", "17,700 dw upper bound (incl. infill)", CRIMSON),
        ],
        footer_src="Sources: NSW OnlineDA Historical API (2021–2023) · ESA Sentinel-2 L2A 10m · Siamese DINOv2-Base",
        url_slug="housing/#ghost",
        highlight_strip="Compare NSW council completion signals live (Blacktown, Sydney, Wollongong, Parramatta) with 10m infill caveats.",
    )

    make_desk_card(
        filename="og-dispatch-33.jpg",
        kicker="Dispatch 33 · Parliament & Donors Audit",
        kicker_col=NAVY,
        title_lines=["33% Partisan Sparring, 0.4% Foreign Aid:", "Auditing 11,048 Federal Hansard Speeches"],
        subtitle="GPU embeddings on 3,838 Question Time speeches + local Qwen2.5-7B stance audit × 15,554 AEC receipts",
        stats=[
            ("Partisan / Procedural QT", "33.1%", "1,270 speeches (82× Foreign Aid!)", CRIMSON),
            ("Neglected High-QLAR QT", "0.4%–0.9%", "0.4% Aid · 0.6% Gambling · 0.9% Roads", ORANGE),
            ("Fossil Fuel Pro-Industry", "26.7%", "Highest advocacy · lowest harm (16.7%)", NAVY),
        ],
        footer_src="Sources: Federal Hansard XML (Jun–Nov 2026, 227 MPs) · AEC Transparency Register · Local Qwen2.5-7B ($0 API)",
        url_slug="spend/#hansard",
        highlight_strip="Explore 2026 Question Time airtime, AEC donor sectors (with explicit union vs corporate split) & LLM-audited speeches.",
    )

    make_desk_card(
        filename="og-dispatch-34.jpg",
        kicker="Dispatch 34 · Open-Weights AI Audit",
        kicker_col=NAVY,
        title_lines=["0 Out of 50 Clean ANAO Passes:", "Federal Audits, 12,320 FOIs & US$1.66B Aid"],
        subtitle="Local Qwen2.5-14B-Instruct ($0 API cost, 100% valid JSON) across ANAO, FOI logs & 230 GiveWell grants",
        stats=[
            ("Clean 'Effective' ANAO", "0 / 50", "32 Partly · 17 Largely · 1 Ineffective", CRIMSON),
            ("Governance Failure Mode", "54% (27/50)", "151 formal ANAO recs across 50 reports", ORANGE),
            ("GiveWell Weak Evidence", "57.8%", "133/230 grants flag uncertain effect", NAVY),
        ],
        footer_src="Sources: Live anao.gov.au (50 audits) · Federal FOI Logs (12,320) · GiveWell (230 grants, US$1.66B)",
        url_slug="spend/#anao-foi",
        highlight_strip="Search all 50 ANAO performance audits (direct anao.gov.au links), 12,320 FOI semantic themes & GiveWell risk breakdown.",
    )

    make_desk_card(
        filename="og-dispatch-35.jpg",
        kicker="Dispatch 35 · Combined Climate Atlas",
        kicker_col=CRIMSON,
        title_lines=["3.48 Million Australians in the", "Climate Uninsurability Cliff"],
        subtitle="37-yr JRC satellite floodplains × 11-yr MODIS bushfire WUI × 30m Landsat heat across 2,349 ABS suburbs",
        stats=[
            ("Combined Climate Cliff", "3.48M ppl", "255 suburbs (Flood + Fire + Heat ≥45)", CRIMSON),
            ("SEIFA Decile 1 Score", "31.7 vs 22.0", "+44% higher combined hazard than D10", ORANGE),
            ("High-Flood Suburbs", "1.22M ppl", "Bimodal: coastal D8–10 + river D1–3", NAVY),
        ],
        footer_src="Sources: JRC Global Surface Water (1984–2020) · NASA MODIS · Landsat 8/9 · ABS SEIFA 2021",
        url_slug="environment/#flood",
        highlight_strip="Search Top 60 Floodplain & Combined Climate Cliff suburbs live alongside SEIFA Decile 1–10 hazard breakdowns.",
    )

    make_desk_card(
        filename="og-dispatch-36.jpg",
        kicker="Dispatch 36 · NSW Planning Panels & LEC Appeals",
        kicker_col=ORANGE,
        title_lines=["5.3× Panel Refusal Gap &", "88.2% Court Overturn Rate in NSW"],
        subtitle="2,577 NSW Planning Panel matters (2019–26) · 544 pre-vote PDFs ($0.37) · 220 LEC Class 1 appeals",
        stats=[
            ("Regional Panel Spread", "5.3× Gap", "Hunter/CC 18.4% vs Western 3.5%", CRIMSON),
            ("Pre-Vote PDF Refusal AUC", "0.817 OOS", "Up from 0.626 tabular (18 rubrics)", FOREST),
            ("LEC Developer Win Rate", "88.2%", "194/220 wins (72.7% via s34 consent)", NAVY),
        ],
        footer_src="Sources: NSW Planning Portal (2,577 matters) · NSW Caselaw LEC Class 1 (220) · Gemini Decision-2",
        url_slug="housing/#panels",
        highlight_strip="Search 44 live pending NSW panel projects with pre-vote refusal risk, 9 regional panels & Top 15 LEC councils.",
    )

    # 14-17. Convert our 4 verified flagship share cards into lightweight OG JPEGs with live domain
    import generate_share_cards as gsc
    old_out = gsc.OUT_DIR
    gsc.OUT_DIR = OUT_DIR

    # Monkey-patch footer domain inside generate_share_cards cleanly via wrapper
    orig_make = gsc.make_canvas

    def patched_canvas(kicker, kicker_col, title_lines, subtitle, footer_src, url_slug):
        fig, ax = orig_make(kicker, kicker_col, title_lines, subtitle, footer_src, url_slug)
        # Replace publicfigures.com.au/... text object with live publicfigures.com.au/...
        for txt in ax.texts:
            if txt.get_text().startswith("publicfigures.com.au/"):
                txt.set_text(txt.get_text().replace("publicfigures.com.au/", f"{DOMAIN}/"))
        return fig, ax

    gsc.make_canvas = patched_canvas
    gsc.card_22_global_perspective()
    gsc.card_23_road_trauma()
    gsc.card_24_corporate_carbon_tax()
    gsc.card_25_dogood_playbook()
    gsc.OUT_DIR = old_out

    # Convert the 4 generated PNGs in src/assets/og/ to compact JPEGs & remove PNG duplicates
    from PIL import Image
    renames = {
        "share-card-22-global-perspective.png": "og-dispatch-22.jpg",
        "share-card-23-road-trauma.png": "og-dispatch-23.jpg",
        "share-card-24-corporate-carbon-tax.png": "og-dispatch-24.jpg",
        "share-card-25-dogood-playbook.png": "og-dispatch-25.jpg",
    }
    for src_name, dst_name in renames.items():
        p_in = OUT_DIR / src_name
        p_out = OUT_DIR / dst_name
        if p_in.exists():
            with Image.open(p_in) as im:
                im.convert("RGB").save(p_out, format="JPEG", quality=88, optimize=True)
            p_in.unlink()

    # Generate all 8 custom chart-driven flagship cards (Dispatches 27, 28, 29, 30, 35, 36, 37, 38)
    import generate_flagship_cards as gfc
    gfc.generate_flagships()

    for p in sorted(OUT_DIR.glob("*.jpg")):
        print(f"OK {p.name:24s} {p.stat().st_size:>8,d} B")


if __name__ == "__main__":
    generate_all()
