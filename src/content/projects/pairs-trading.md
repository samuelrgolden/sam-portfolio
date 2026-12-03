---
title: Does the gold–silver pairs trade still work?
label: Oregon Quant Group · My first quant project
intro: This was my introduction to quantitative finance. For the Oregon Quant Group's new-member project, I tested a classic pairs trade, betting that gold and silver prices drift back together, on 20 years of daily data. I stress-tested it, added a regime filter of my own, and concluded that it doesn't hold up. This is how I got there.
tools: Python (pandas, statsmodels, yfinance)
date: Spring 2026
result: Rejected: −5.9% over 20 years, against +486% for holding both
pdf: /papers/pairs-trading-deck.pdf
pdfPreview: /papers/pairs-trading-deck.webp
pdfPages: 7
pdfKind: slides
hero: /work/pairs-trading/banner.webp
heroAlt: Gold and silver bars stacked in front of a trading chart of red and green candles, with a red arrow pointing down.
back: /projects/ | All projects
---

## Summary

**Hypothesis.** The ratio of the gold price to the silver price keeps returning to its recent average, so betting on that return should pay.

**Result.** It doesn't. Over 20 years the strategy lost 5.9%, while simply holding half gold and half silver gained 486%. A regime filter cut its worst drawdown from 14.3% to 8.4%, but it didn't make the strategy profitable.

**Why.** Many small wins and a few large losses, nearly all of it from silver, which swings almost twice as much as gold and runs hard when it moves.

## The hypothesis

I joined the Oregon Quant Group in spring 2026 with a data science background but no experience in quantitative finance. Every new member starts with the same kind of project: pick an asset class, read the core papers, build a strategy, test it properly, then write it up and present it. I picked commodities, where the club's project is called "The Elastic Band": a pairs trade on gold and silver.

The idea is simple. Gold and silver are both precious metals with a lot of overlapping demand, so they tend to move together, and the ratio of their prices wanders but has historically drifted back toward its average. That makes them the textbook example of a pairs trade, one of the oldest relative-value strategies: when two related assets drift unusually far apart, bet that they'll come back together ([Gatev, Goetzmann and Rouwenhorst, 2006](https://academic.oup.com/rfs/article-abstract/19/3/797/1646694)). The statistical reason to expect it is cointegration ([Engle and Granger, 1987](https://www.jstor.org/stable/1913236)): two prices that each wander on their own can still share a long-run relationship.

The club's brief set the core rules, and I ran them on GLD (gold) and SLV (silver), the two largest ETFs, using daily closing prices. The brief worked with five years of data; I extended it to twenty, from April 2006 to May 2026.

- Each day, measure how far the GLD/SLV ratio sits from its 90-day average, in standard deviations (its z-score).
- Beyond ±2, buy the cheap metal and short the expensive one, $10,000 on each side of a $100,000 account.
- Close both legs once the z-score is back within ±0.5.
- Act on the next day's close, never the close that produced the signal.

## Results

So, did it work? No. Here's the full 20 years against a buy-and-hold benchmark:

| | Pairs trade | With regime filter | Hold 50/50 |
|---|---|---|---|
| Total return | −5.9% | −6.2% | +486% |
| Per year | −0.3% | −0.3% | +9.4% |
| Sharpe ratio | −0.11 | −0.32 | 0.51 |
| Worst drawdown | −14.3% | −8.4% | −58.1% |
| Trades | 53 | 65 | – |
| Trades that made money | 66% | 54% | – |

A two-in-three hit rate still lost money because the wins were small and the losses were large: winning trades averaged $337 and losing ones $982. The worst trade, a bet from September 2010 that gold would catch up with silver, lost 6% of the account over eight months as silver kept running toward its 2011 peak.

The last five years on their own, the window the brief started with, looked better at first: 16 trades, 81% of them winners, and a 2.0% gain. Over the same five years, holding both metals gained 172%.

## Where the losses came from

Losing money was one thing. I wanted to know why. Splitting every trade into its two legs showed that silver did nearly all of the work: across the 35 winning trades the silver side made $17,527, and across the 18 losers it lost $18,379. Silver is almost twice as volatile as gold (33% a year against 18%), so equal dollars on each side wasn't a balanced pair. It was mostly a bet on silver, and the big losses came when silver trended instead of snapping back: the 2008 crash, the 2010–11 run-up and the silver squeeze of late 2025.

## Is it just the settings?

The obvious next question was whether I'd just picked a bad window. Could a different setting make it work? Maybe. (Not really.) The brief fixed the window at 90 days, so I swept it from 90 days to 4,000. Longer windows look better over the full 20 years, but they trade far less, because they only fire on extreme moves.

![Chart of 20-year total return against rolling-window length on a log scale. The 90-day window loses 5.9% over 53 trades; returns rise with the window, to plus 7.4% at 3,000 days with only 3 trades and plus 6.7% at 4,000 days with 2.](/work/pairs-trading/fig-windows.webp "Each dot is one window length. The number above it is how many trades it made in 20 years; red lost money, green made it.")

Choosing the best window after seeing all 20 years is hindsight, so I tested it out of sample. Using only trades entered from 2006 to 2018, the best window was 2,000 days. That choice rested on a single trade. From 2019 on, the same window made three trades and gained 3.2%, while holding both metals gained 299%. Four trades in 20 years can't separate skill from luck, so a longer window isn't a fix.

## Adding a regime filter

This part wasn't in the assignment. The club's brief makes a point that I wanted to test directly: the mean these pairs return to "drifts and occasionally breaks," and telling a temporary dislocation from a real change "is the whole game." My worst losses were exactly that, stretches where the ratio stopped snapping back and ran away instead. So I tried to build something that could tell the difference.

I fitted a two-state Markov-switching model to the daily change in the ratio (in logs). It found a calm regime and a "dislocation" regime whose daily moves have about ten times the variance. Calm spells last about 38 trading days on average, and dislocations about six and a half.

![Line chart of the GLD to SLV price ratio from 2006 to 2026, moving between about 3 and 12.5, with orange shading over short bursts of dislocation, heaviest in late 2008, through 2011, in mid-2020 and from late 2025 into 2026. Bars along the top mark the three worst trades: about minus 2.8% in late 2008, minus 6.0% from September 2010 to May 2011, and minus 2.9% from November 2025 to February 2026.](/work/pairs-trading/fig-regimes.webp "The GLD/SLV price ratio. Orange marks days the model put the odds of a dislocation above 50%; the bars along the top are the strategy's three worst trades.")

The filter only opens a trade when the model is at least 70% sure the pair is calm, and closes an open trade early if that drops below 50%. The model gives two kinds of probability. Smoothed probabilities are worked out from all 20 years, including what happened next, so trading on them would be cheating. Filtered probabilities only use prices up to that day, which is what a trader could actually have known. The filter runs on the filtered ones, a day late like everything else, and the smoothed ones serve as a hindsight check.

![Line chart of cumulative return from 2006 to 2026. Without the filter the strategy drops in 2008, falls to about minus 13.5% in spring 2011, plunges again in early 2026 and ends at minus 5.9%. With the filter it stays shallower but ends at minus 6.2%. With hindsight it ends at minus 5.0%.](/work/pairs-trading/fig-pnl.webp "Cumulative return with and without the filter. The filtered version made more, shorter trades; the filter closed 39 of its 65 early.")

The filter did what a risk control should. It nearly halved the worst drawdown, from 14.3% to 8.4%, and shrank the worst single trade from 6.0% of the account to 2.5%. But it didn't add return: the strategy still lost 6.2%, and its Sharpe ratio fell. Even with hindsight it lost 5.0%. The filter cut the risk, but there was no edge underneath it to protect.

## How I kept the test honest

Coming in new to quant, the biggest thing I learned wasn't about gold or silver. It was how easy it is to fool yourself with a backtest. My notes from the start of the project put it this way: if the backtest produces extreme returns, "that is a red flag, not a celebration." These are the checks that kept me honest:

- **No look-ahead in the trades.** My first version traded on the same close that produced the signal, which quietly uses a price you couldn't have acted on. Every number here acts a day later.
- **No look-ahead in the filter**, at least in the probabilities: it trades on filtered probabilities, not smoothed ones.
- **A real benchmark.** A strategy is judged against holding the same assets, not against zero.
- **An out-of-sample check** on the one parameter I tuned.
- **Attribution.** I split the profit and loss by leg to find out why the strategy failed, not just whether it did.
- **Reconciliation.** Two versions of my results disagreed (a $7,000 loss against a $3,000 one), so I wrote a script that rebuilds every number from scratch. The gap was position size and trade timing, not a bug.

The deck I presented to the club is at the bottom of this page. It came before the regime filter, and its 20-year dollar figures use $5,000 a side, half the position size used here.

## Limits and next steps

If I picked this back up today, this is where I'd start. The result fits the literature: [Do and Faff (2010)](https://www.tandfonline.com/doi/abs/10.2469/faj.v66.n4.1) found that simple pairs trading has become steadily less profitable. But the backtest still flatters the strategy in a few ways I'd fix before trusting any version of it:

- **No costs.** There are no trading fees, bid-ask spreads or fees for borrowing the short leg, all of which would make the results worse.
- **The filter's model was fitted on all 20 years**, so even its filtered probabilities know something about the future. Refitting it as it goes would make the test fully out of sample.
- **Equal dollars per leg.** Sizing the legs by volatility, or by an estimated hedge ratio, would make it a genuine pair instead of a silver bet.
- **No formal test of the relationship.** An Engle–Granger cointegration test would show whether gold and silver are still tied together at all, before any trading rule gets built on top.

As a first quant project, a strategy that didn't work turned out to be a better teacher than one that did.

## Reading

The four papers on the club's reading list for this project:

- Gatev, E., Goetzmann, W. N., & Rouwenhorst, K. G. (2006). Pairs trading: Performance of a relative-value arbitrage rule. *Review of Financial Studies*, 19(3), 797–827.
- Engle, R. F., & Granger, C. W. J. (1987). Co-integration and error correction: Representation, estimation, and testing. *Econometrica*, 55(2), 251–276.
- Do, B., & Faff, R. (2010). Does simple pairs trading still work? *Financial Analysts Journal*, 66(4), 83–95.
- Vidyamurthy, G. (2004). *Pairs Trading: Quantitative Methods and Analysis*. Wiley.
