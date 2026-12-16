"""Generate upgraded 1500x500 X/Twitter profile banner for @publicfiguresau matching the
deep-navy + gold broadsheet aesthetic of Public Figures, with an explicit bottom-left
avatar safe zone (x=0..440, y=220..500) so X's circular avatar never clips text.
"""

from __future__ import annotations

from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from PIL import Image, ImageDraw

plt.rcParams["text.parse_math"] = False

OUT_PATH = Path(r"C:\dev\vault\brand-kits\publicfigures-x-banner-1500x500.png")
HOME_ART = Path(r"C:\dev\publicfigures\src\assets\home-cover-banner.jpg")
BRAND_ICON = Path(r"C:\dev\publicfigures\src\assets\brand\icon-light-192.png")

NAVY = "#132A4A"
NAVY_DEEP = "#0D1F38"
GOLD = "#D49B2A"
CREAM = "#FAF7F0"
SLATE_LIGHT = "#B9C6D8"


def build_banner():
    fig = plt.figure(figsize=(15.0, 5.0), dpi=100, facecolor=NAVY)
    ax = fig.add_axes([0, 0, 1, 1], facecolor=NAVY)
    ax.set_xlim(0, 1500)
    ax.set_ylim(0, 500)
    ax.axis("off")

    # Background horizontal gradient navy -> deep navy on right
    grad = np.linspace(0, 1, 300).reshape(1, -1)
    c1 = np.array([19, 42, 74]) / 255.0
    c2 = np.array([11, 27, 50]) / 255.0
    rgb = c1 * (1 - grad[..., None]) + c2 * grad[..., None]
    ax.imshow(rgb, extent=[0, 1500, 0, 500], aspect="auto", zorder=0)

    # Subtle faded archival woodcut art blended gently on the right half
    if HOME_ART.exists():
        art = Image.open(HOME_ART).convert("RGB").resize((860, 500), Image.Resampling.LANCZOS)
        arr = np.asarray(art, dtype=np.float32) / 255.0
        # Fade horizontally from 0.0 on left to 0.16 on right so text stays 100% crisp
        alpha = np.linspace(0.0, 0.18, 860).reshape(1, -1)
        rgba = np.dstack([arr, np.broadcast_to(alpha, (500, 860))])
        ax.imshow(rgba, extent=[640, 1500, 0, 500], aspect="auto", zorder=1)

    # Top and bottom crisp broadsheet gold + navy double rules
    ax.add_patch(patches.Rectangle((0, 490), 1500, 10, facecolor=GOLD, edgecolor="none", zorder=5))
    ax.add_patch(patches.Rectangle((0, 483), 1500, 2.5, facecolor=GOLD, alpha=0.55, edgecolor="none", zorder=5))
    ax.add_patch(patches.Rectangle((0, 0), 1500, 7, facecolor=GOLD, edgecolor="none", zorder=5))

    # Subtle vertical editorial divider well clear of X's bottom-left avatar zone (x=0..430)
    ax.plot([435, 435], [90, 410], color=GOLD, alpha=0.35, lw=1.4, zorder=3)

    # Subtle mini Golden Wattle lollipop motif in top-left (above X avatar zone y=290..440)
    # Keep bottom-left x=0..420, y=0..270 completely empty for X's circular profile avatar!
    if BRAND_ICON.exists():
        size = 192
        im = Image.open(BRAND_ICON).convert("RGBA")
        inner = int(round(size * 0.58))
        im_s = im.resize((inner, inner), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (size, size), (247, 244, 236, 255))
        off = (size - inner) // 2
        canvas.paste(im_s, (off, off), im_s)
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).ellipse((2, 2, size - 3, size - 3), fill=255)
        canvas.putalpha(mask)
        # Put a tasteful subtle seal on the far right (x=1270..1410, y=180..320) instead of left avatar zone
        ax.imshow(canvas, extent=[1265, 1415, 175, 325], zorder=4)
        ax.add_patch(patches.Circle((1340, 250), 77.0, facecolor="none", edgecolor=GOLD, lw=2.2, zorder=5))

    # Main broadsheet masthead typography strictly in the X safe zone (x=475..1220, y=110..395)
    t_word = ax.text(475, 355, "Public Figures", fontsize=56, fontweight="bold", fontfamily="DejaVu Serif", color=CREAM, va="center", zorder=4)
    fig.canvas.draw()
    bb = t_word.get_window_extent(renderer=fig.canvas.get_renderer()).transformed(ax.transData.inverted())
    ax.text(bb.x1 + 2, 355, ".", fontsize=58, fontweight="bold", fontfamily="DejaVu Serif", color=GOLD, va="center", zorder=4)

    ax.text(477, 276, "The numbers behind Australian public life.", fontsize=21, fontfamily="DejaVu Sans", color=SLATE_LIGHT, va="center", zorder=4)

    ax.plot([475, 1210], [230, 230], color=GOLD, alpha=0.5, lw=1.3, zorder=3)

    # 3 crisp metric pills
    pills = [
        ("31 LIVE REGISTERS", 475, 224),
        ("38 INVESTIGATIONS", 715, 230),
        ("519 COUNCILS", 961, 185),
    ]
    for txt, px, pw in pills:
        ax.add_patch(patches.FancyBboxPatch((px, 162), pw, 42, boxstyle="round,pad=0.2,rounding_size=5", facecolor="#1B3963", edgecolor=GOLD, lw=1.1, zorder=3))
        ax.text(px + pw / 2, 183, txt, fontsize=11.5, fontweight="bold", fontfamily="DejaVu Sans", color="#F5D37D", ha="center", va="center", zorder=4)

    ax.text(477, 114, "publicfigures.com.au   ·   Ad-free   ·   Open source   ·   Primary government data", fontsize=13.5, fontweight="bold", fontfamily="DejaVu Sans Mono", color=CREAM, va="center", zorder=4)

    fig.savefig(OUT_PATH, dpi=100, format="png")
    plt.close(fig)
    print(f"OK {OUT_PATH} ({OUT_PATH.stat().st_size:,d} B)")


if __name__ == "__main__":
    build_banner()
