"""Numbers and figures for the gold-silver pairs-trading write-up (Oregon Quant Group).

Re-runs Sam's own pipeline from ~/Documents/OQG/Pairs Trading Project on its
saved price file (Data/gold_silver_prices.csv: GLD and SLV daily closes,
2006-04-28 to 2026-05-05), in the corrected convention he presented in the
Week 6 deck and used in 01_data_inspection20yrsrolling.ipynb: trade at today's
close on YESTERDAY's z-score (no look-ahead), close anything still open on the
last day. 90-day rolling z-score of GLD/SLV, enter at |z| > 2, exit at
|z| < 0.5. Sizing: $10,000 a leg on $100,000 (his 02/03 scripts; the deck's
20-year dollars used $5,000 a leg, so they are exactly half of these).

Regime gate (02_markov_switching.py): a 2-state Markov-switching model
(switching mean and variance) on the daily change in log(GLD/SLV), fitted on
the whole sample. Enter only while the filtered P(calm) >= 0.70, close early if
it falls below 0.50; like the z-score, the probability used is yesterday's.

Out-of-sample test, done properly: the notebook ran each window on the
2019-2026 slice by itself, where a 2,000-day average never has enough history
to exist, so "no trades" was guaranteed. Here the z-score always comes from
the full price history (it only looks backwards anyway); a window is chosen on
trades entered in 2006-2018 and scored on trades entered from 2019 on.

The asserts tie the re-run to numbers Sam's own runs printed.

    python scripts/figures/pairs_trading.py public/work/pairs-trading
"""

import io
import sys
import warnings
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402
from PIL import Image  # noqa: E402
from statsmodels.tsa.regime_switching.markov_regression import MarkovRegression  # noqa: E402

warnings.filterwarnings("ignore")

PRICES = Path.home() / "Documents/OQG/Pairs Trading Project/Data/gold_silver_prices.csv"
WINDOW, ENTRY, EXIT = 90, 2.0, 0.5
LEG, CAPITAL = 10_000, 100_000
P_ENTER, P_FORCE_EXIT = 0.70, 0.50
SWEEP = [90, 120, 180, 252, 365, 504, 730, 1000, 2000, 3000, 4000]
SPLIT = "2019-01-01"

# Sam's window sweep at $5,000 a leg (01_data_inspection20yrsrolling.ipynb, cell 10)
SAMS_SWEEP = {90: -2944.00, 120: -1761.11, 180: -1137.00, 252: -82.44, 365: 416.67, 504: -389.66,
              730: 1844.43, 1000: 2390.80, 2000: 2923.10, 3000: 3690.88, 4000: 3360.49}

BLUE, BLUE_2, GRAY, SHADE, RED, GREEN = "#2a78d6", "#8db8ea", "#9a9a9a", "#f08c4a", "#d9480f", "#2f9e44"
INK, INK_2, MUTED, GRID, AXIS = "#0a0a0a", "#4d4d4d", "#7a7a7a", "#ededed", "#d4d4d4"

plt.rcParams.update({
    "figure.facecolor": "white", "axes.facecolor": "white", "savefig.facecolor": "white",
    "axes.edgecolor": AXIS, "axes.linewidth": 0.8, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "axes.grid.axis": "y", "grid.color": GRID, "grid.linewidth": 0.8, "axes.axisbelow": True,
    "axes.labelcolor": INK_2, "axes.labelsize": 10, "xtick.color": MUTED, "ytick.color": MUTED,
    "xtick.labelsize": 10, "ytick.labelsize": 10, "xtick.major.size": 0, "ytick.major.size": 0,
    "xtick.major.pad": 6, "ytick.major.pad": 6, "text.color": INK, "legend.frameon": False,
    "legend.fontsize": 9.5, "font.family": "sans-serif", "font.sans-serif": ["Helvetica Neue", "Helvetica", "Arial"],
})


def load() -> pd.DataFrame:
    p = pd.read_csv(PRICES, parse_dates=["Date"], index_col="Date")
    y = np.log(p["ratio"]).diff().dropna() * 100
    res = MarkovRegression(y, k_regimes=2, trend="c", switching_variance=True).fit(disp=False)
    sigma2 = [res.params[f"sigma2[{i}]"] for i in range(2)]
    calm = int(np.argmin(sigma2))
    assert abs(min(sigma2) - 0.8089) < 1e-3 and abs(max(sigma2) - 8.2975) < 1e-3, sigma2  # markvo_switch.ipynb
    for col, probs in (("p_filter", res.filtered_marginal_probabilities), ("p_smooth", res.smoothed_marginal_probabilities)):
        p[col] = np.nan
        p.loc[y.index, col] = probs[calm].values
    p_stay = res.params["p[0->0]"] if calm == 0 else 1 - res.params["p[1->0]"]
    p_leave = 1 - res.params["p[1->0]"] if calm == 0 else res.params["p[0->0]"]
    print(f"  regimes: calm variance {min(sigma2):.4f}, dislocation {max(sigma2):.4f} ({max(sigma2) / min(sigma2):.1f}x); "
          f"calm lasts ~{1 / (1 - p_stay):.0f} days, dislocation ~{1 / (1 - p_leave):.1f}")
    return p


def backtest(p: pd.DataFrame, window=WINDOW, gate=None, start=None, end=None, leg=LEG):
    """Sam's rolling-convention engine (run_pairs_strategy), plus the regime
    gate from 02_markov_switching.py, per-leg P&L and a daily mark-to-market
    series. Signals are yesterday's; entries only between start and end; an
    open trade is closed on the last day of that range."""
    d = p.copy()
    z = (d["ratio"] - d["ratio"].rolling(window).mean()) / d["ratio"].rolling(window).std()
    d["z"] = z.shift(1)
    d["prob"] = d[gate].shift(1) if gate else 1.0
    d = d.dropna(subset=["z", "prob"])
    d = d.loc[start:end]
    if d.empty:  # the window has no history yet in this range: nothing to trade
        none = dict(trades=0, pnl=0.0, hit=float("nan"), total=0.0, yearly=0.0, sharpe=float("nan"),
                    max_dd=0.0, forced=0, worst=0.0)
        return pd.DataFrame(), pd.Series(dtype=float), none
    daily = pd.Series(0.0, index=d.index)
    trades, pos = [], 0

    def close(date, gld, slv, forced):
        sh_g, sh_s = leg / e_gld, leg / e_slv
        pnl_g, pnl_s = pos * sh_g * (gld - e_gld), -pos * sh_s * (slv - e_slv)
        trades.append(dict(entry=entry, exit=date, pos=pos, pnl=pnl_g + pnl_s, pnl_gld=pnl_g, pnl_slv=pnl_s, forced=forced))
        held = (d.index >= entry) & (d.index <= date)
        daily[held] += pos * (sh_g * d.loc[held, "GLD"].diff().fillna(0) - sh_s * d.loc[held, "SLV"].diff().fillna(0))

    for date, r in d.iterrows():
        z_, gld, slv, prob = r["z"], r["GLD"], r["SLV"], r["prob"]
        if pos == 0:
            if prob >= P_ENTER and abs(z_) > ENTRY:
                pos = 1 if z_ < -ENTRY else -1  # 1 = long GLD / short SLV
                entry, e_gld, e_slv = date, gld, slv
        else:
            forced = bool(gate) and prob < P_FORCE_EXIT
            if (pos == 1 and (z_ >= -EXIT or forced)) or (pos == -1 and (z_ <= EXIT or forced)):
                close(date, gld, slv, forced)
                pos = 0
    if pos != 0:
        close(d.index[-1], d["GLD"].iloc[-1], d["SLV"].iloc[-1], False)

    t = pd.DataFrame(trades, columns=["entry", "exit", "pos", "pnl", "pnl_gld", "pnl_slv", "forced"])
    equity = CAPITAL + daily.cumsum()
    ret = equity.pct_change().dropna()
    years = len(equity) / 252
    total = equity.iloc[-1] / CAPITAL - 1
    stats = dict(trades=len(t), pnl=t["pnl"].sum(), hit=(t["pnl"] > 0).mean() if len(t) else float("nan"),
                 total=total, yearly=(1 + total) ** (1 / years) - 1,
                 sharpe=ret.mean() / ret.std() * np.sqrt(252) if ret.std() > 0 else float("nan"),
                 max_dd=((equity - equity.cummax()) / equity.cummax()).min(),
                 forced=int(t["forced"].sum()), worst=t["pnl"].min() if len(t) else 0.0)
    return t, equity - CAPITAL, stats


def hold(p: pd.DataFrame, index):
    """50/50 GLD/SLV buy and hold over the same days."""
    px = p.loc[index]
    value = 0.5 * px["GLD"] / px["GLD"].iloc[0] + 0.5 * px["SLV"] / px["SLV"].iloc[0]
    ret = value.pct_change().dropna()
    years = len(value) / 252
    return dict(total=value.iloc[-1] - 1, yearly=value.iloc[-1] ** (1 / years) - 1,
                sharpe=ret.mean() / ret.std() * np.sqrt(252), max_dd=((value - value.cummax()) / value.cummax()).min())


def header(fig, title, sub):
    h = fig.get_figheight()
    fig.text(0.012, 1 - 0.12 / h, title, family="Georgia", fontsize=15, color=INK, ha="left", va="top")
    fig.text(0.012, 1 - 0.44 / h, sub, fontsize=10, color=MUTED, ha="left", va="top")
    fig.get_layout_engine().set(rect=(0, 0, 1, 1 - 0.8 / h))


def save(fig, path: Path):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=200)
    plt.close(fig)
    buf.seek(0)
    Image.open(buf).convert("RGB").save(path, "WEBP", lossless=True, method=6)
    print(f"  {path}")


def fig_regimes(p: pd.DataFrame, worst: pd.DataFrame, out: Path):
    fig, ax = plt.subplots(figsize=(8, 4.2), layout="constrained")
    header(fig, "The ratio wanders, and sometimes breaks loose",
           "GLD price ÷ SLV price, daily. Shaded: days the model put the odds of a dislocation above 50%")
    disloc = (1 - p["p_filter"]) > 0.5
    ax.fill_between(p.index, 0, 1, where=disloc.values, transform=ax.get_xaxis_transform(), color=SHADE,
                    alpha=0.22, linewidth=0)
    ax.plot(p.index, p["ratio"], color=INK, linewidth=0.9)
    # the three worst trades, as bars along the top (the ratio stays below 12
    # except in March 2020, when none of them was open)
    for _, t in worst.iterrows():
        ax.plot([t["entry"], t["exit"]], [13.3, 13.3], color=INK_2, linewidth=2.2, solid_capstyle="butt")
        ax.annotate(f"−{-t['pnl'] / CAPITAL:.1%}", xy=(t["entry"] + (t["exit"] - t["entry"]) / 2, 13.3), xytext=(0, 4),
                    textcoords="offset points", ha="center", va="bottom", fontsize=8.5, color=INK_2)
    ax.set_ylim(2.5, 14.5)
    ax.set_xlim(p.index[0], p.index[-1])
    save(fig, out / "fig-regimes.webp")


def fig_windows(sweep: pd.DataFrame, out: Path):
    fig, ax = plt.subplots(figsize=(8, 4.2), layout="constrained")
    header(fig, "Longer windows look better, but barely trade",
           "Total return over 20 years for each rolling-window length, with the number of trades")
    x = sweep.index.values
    y = sweep["total"].values * 100
    ax.axhline(0, color=AXIS, linewidth=1)
    ax.plot(x, y, color=AXIS, linewidth=1.2, zorder=1)
    sizes = 18 + 3.2 * sweep["trades"].values
    ax.scatter(x, y, s=sizes, c=[GREEN if v > 0 else RED for v in y], edgecolors="white", linewidths=1.2, zorder=3)
    for xi, yi, n in zip(x, y, sweep["trades"].values):
        ax.annotate(f"{n}", xy=(xi, yi), xytext=(0, 9 if yi >= 0 else -14), textcoords="offset points",
                    ha="center", fontsize=8.5, color=INK_2)
    ax.annotate("90 days: the strategy", xy=(90, y[0]), xytext=(14, -4), textcoords="offset points",
                fontsize=9, color=INK_2, va="center")
    ax.set_xscale("log")
    ax.set_xticks(x, [f"{v:,}" for v in x])
    ax.minorticks_off()
    ax.set_xlabel("rolling-window length, trading days (log scale)")
    ax.yaxis.set_major_formatter(lambda v, _: f"{v:+.0f}%" if v else "0%")
    save(fig, out / "fig-windows.webp")


def fig_pnl(curves: dict, out: Path):
    fig, ax = plt.subplots(figsize=(8, 4.2), layout="constrained")
    header(fig, "The gate halved the drawdown, but the trade still lost",
           "Cumulative return on $100,000, $10,000 a side")
    styles = {"no gate": dict(color=GRAY, linewidth=1.6),
              "gated (filtered, what a trader could know)": dict(color=BLUE, linewidth=1.8),
              "gated with hindsight (smoothed)": dict(color=BLUE_2, linewidth=1.2, linestyle=(0, (4, 2)))}
    pct = {k: v / CAPITAL * 100 for k, v in curves.items()}
    for label, series in pct.items():
        ax.plot(series.index, series.values, label=label, **styles[label])
    ax.axhline(0, color=AXIS, linewidth=1)
    ax.set_ylim(-17, 3)
    # end-of-line labels, pushed apart so no two sit closer than 1.3 points of return
    placed = []
    for value, label in sorted(((s.iloc[-1], k) for k, s in pct.items()), reverse=True):
        y = min(value, placed[-1] - 1.3) if placed else value
        placed.append(y)
        ax.annotate(f"{value:.1f}%".replace("-", "−"), xy=(pct[label].index[-1], y), xytext=(4, 0),
                    textcoords="offset points", va="center", fontsize=8.5, color=styles[label]["color"])
    ax.yaxis.set_major_formatter(lambda v, _: f"{v:.0f}%".replace("-", "−"))
    ax.set_xlim(right=ax.get_xlim()[1] + 700)
    ax.legend(loc="lower left")
    save(fig, out / "fig-pnl.webp")


def line(name, s):
    return (f"  {name:>22}: {s['trades']:>3} trades, {s['hit']:.0%} won, {s['total']:+.2%} total, {s['yearly']:+.2%}/yr, "
            f"Sharpe {s['sharpe']:.2f}, max DD {s['max_dd']:.2%}, forced exits {s['forced']}, worst {s['worst'] / CAPITAL:+.2%}")


if __name__ == "__main__":
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/work/pairs-trading")
    out.mkdir(parents=True, exist_ok=True)
    p = load()

    # --- the strategy, gated and not, and the benchmark ---
    t_base, pnl_base, s_base = backtest(p)
    t_gate, pnl_gate, s_gate = backtest(p, gate="p_filter")
    _, pnl_hind, s_hind = backtest(p, gate="p_smooth")
    assert abs(s_base["pnl"] / 2 - SAMS_SWEEP[90]) < 0.01 and s_base["trades"] == 53, s_base
    b = hold(p, pnl_base.index)
    print("20 years, April 2006 to May 2026:")
    for name, s in (("pairs trade", s_base), ("gated, filtered", s_gate), ("gated, hindsight", s_hind)):
        print(line(name, s))
    print(f"  {'50/50 buy and hold':>22}: {b['total']:+.1%} total, {b['yearly']:+.2%}/yr, Sharpe {b['sharpe']:.2f}, max DD {b['max_dd']:.1%}")

    # --- the last five years by themselves, as on the deck's "Did it work?" slide ---
    five = p.loc["2021-05-01":, ["GLD", "SLV", "ratio"]]
    _, pnl5, s5 = backtest(five)
    b5 = hold(five, pnl5.index)
    print("5 years, May 2021 to May 2026 (deck: 16 trades, 81.2% won, +2.01%, Sharpe 0.15; hold +173.66%):")
    print(line("pairs trade", s5))
    print(f"  {'50/50 buy and hold':>22}: {b5['total']:+.1%} total, Sharpe {b5['sharpe']:.2f}")

    # --- where the money went ---
    wins, losses = t_base[t_base["pnl"] > 0], t_base[t_base["pnl"] <= 0]
    print(f"  {len(wins)} wins averaging ${wins['pnl'].mean():,.0f} (silver leg ${wins['pnl_slv'].sum():,.0f}); "
          f"{len(losses)} losses averaging ${losses['pnl'].mean():,.0f} (silver leg ${losses['pnl_slv'].sum():,.0f})")
    vol = p[["GLD", "SLV"]].pct_change().std() * np.sqrt(252)
    print(f"  yearly volatility: GLD {vol['GLD']:.0%}, SLV {vol['SLV']:.0%}")
    print("  worst trades:")
    for _, t in t_base.nsmallest(3, "pnl").iterrows():
        print(f"    {t['entry'].date()} to {t['exit'].date()}  {'long gold' if t['pos'] == 1 else 'short gold'}  ${t['pnl']:,.0f}")

    # --- window sweep, and the out-of-sample test ---
    rows = {}
    for w in SWEEP:
        tw, _, sw = backtest(p, window=w)
        assert abs(sw["pnl"] / 2 - SAMS_SWEEP[w]) < 0.01, (w, sw["pnl"] / 2)
        _, _, train = backtest(p, window=w, end=pd.Timestamp(SPLIT) - pd.Timedelta(days=1))
        _, _, test = backtest(p, window=w, start=SPLIT)
        rows[w] = dict(trades=sw["trades"], total=sw["total"], train=train["total"], train_n=train["trades"],
                       test=test["total"], test_n=test["trades"])
    sweep = pd.DataFrame(rows).T
    sweep[["trades", "train_n", "test_n"]] = sweep[["trades", "train_n", "test_n"]].astype(int)
    print("  window sweep (total return; train = entries 2006-2018, test = entries 2019 on):")
    print((sweep.assign(total=sweep["total"] * 100, train=sweep["train"] * 100, test=sweep["test"] * 100)).round(2).to_string())
    best = int(sweep["train"].idxmax())
    print(f"  best window on 2006-2018: {best} days; from 2019 it made {sweep.loc[best, 'test_n']} trades, "
          f"{sweep.loc[best, 'test']:+.2%} (90 days from 2019: {sweep.loc[90, 'test']:+.2%})")

    fig_regimes(p, t_base.nsmallest(3, "pnl"), out)
    fig_windows(sweep, out)
    fig_pnl({"no gate": pnl_base, "gated (filtered, what a trader could know)": pnl_gate,
             "gated with hindsight (smoothed)": pnl_hind}, out)
