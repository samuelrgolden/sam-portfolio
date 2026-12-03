"""Demand-curve figure for the "darker skies" write-up (ECON 434 survey).

The numbers are the survey's own tallies and the base logit fit, copied from
~/Documents/Undergrad/ECON 434/cv_analysis.ipynb (cross-tab and model cells):
yes votes per randomised bid, alpha = 1.1510, beta = -0.0409, so the
50%-yes price (mean WTP) is -alpha / beta = $28.13 a month.

    python scripts/figures/light_pollution.py public/work/light-pollution
"""

import io
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

BLUE, GRAY = "#2a78d6", "#9a9a9a"
INK, INK_2, MUTED, GRID, AXIS = "#0a0a0a", "#4d4d4d", "#7a7a7a", "#ededed", "#d4d4d4"

BIDS = [2, 5, 10, 20, 40]
YES = [7, 5, 3, 1, 3]
N = [8, 7, 5, 4, 6]
ALPHA, BETA = 1.1510, -0.0409
WTP = -ALPHA / BETA

plt.rcParams.update({
    "figure.facecolor": "white", "axes.facecolor": "white", "savefig.facecolor": "white",
    "axes.edgecolor": AXIS, "axes.linewidth": 0.8, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "axes.grid.axis": "y", "grid.color": GRID, "grid.linewidth": 0.8, "axes.axisbelow": True,
    "axes.labelcolor": INK_2, "axes.labelsize": 10, "xtick.color": MUTED, "ytick.color": MUTED,
    "xtick.labelsize": 10, "ytick.labelsize": 10, "xtick.major.size": 0, "ytick.major.size": 0,
    "xtick.major.pad": 6, "ytick.major.pad": 6, "text.color": INK, "legend.frameon": False,
    "legend.fontsize": 10, "font.family": "sans-serif", "font.sans-serif": ["Helvetica Neue", "Helvetica", "Arial"],
})


def main(out: Path):
    out.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(8, 4.2), layout="constrained")
    h = fig.get_figheight()
    fig.text(0.012, 1 - 0.12 / h, "Fewer yes votes as the price goes up", family="Georgia", fontsize=15,
             color=INK, ha="left", va="top")
    fig.text(0.012, 1 - 0.44 / h, "Share voting yes at each monthly surcharge (30 respondents), with the logit fit",
             fontsize=10, color=MUTED, ha="left", va="top")
    fig.get_layout_engine().set(rect=(0, 0, 1, 1 - 0.8 / h))

    x = np.linspace(0, 45, 300)
    ax.plot(x, 100 / (1 + np.exp(-(ALPHA + BETA * x))), color=BLUE, linewidth=1.8, label="logit fit")
    share = [100 * y / n for y, n in zip(YES, N)]
    ax.plot(BIDS, share, "o", color=GRAY, markersize=7, markeredgecolor="white", markeredgewidth=1.5,
            label="survey answers", zorder=4)
    for b, s, y, n in zip(BIDS, share, YES, N):
        ax.annotate(f"{y} of {n}", xy=(b, s), xytext=(0, 9), textcoords="offset points", ha="center",
                    fontsize=9.5, color=INK_2)

    ax.axhline(50, color=GRAY, linewidth=1, linestyle=(0, (4, 3)), zorder=1)
    ax.plot([WTP, WTP], [0, 50], color=BLUE, linewidth=1, linestyle=(0, (2, 2)))
    ax.annotate(f"half say yes at ${WTP:.2f}", xy=(WTP, 50), xytext=(8, -16), textcoords="offset points",
                fontsize=9.5, color=INK_2)

    ax.set_xlim(0, 45)
    ax.set_xticks(BIDS, [f"${b}" for b in BIDS])
    ax.set_xlabel("monthly surcharge on the EWEB bill, for 5 years")
    ax.set_ylim(0, 105)
    ax.yaxis.set_major_formatter(lambda v, _: f"{v:.0f}%")
    ax.set_yticks([0, 25, 50, 75, 100])
    ax.legend(loc="upper right")

    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=200)
    plt.close(fig)
    buf.seek(0)
    Image.open(buf).convert("RGB").save(out / "fig-demand.webp", "WEBP", lossless=True, method=6)
    print(f"  {out / 'fig-demand.webp'}")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
