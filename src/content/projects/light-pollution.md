---
title: What would Eugene pay for darker skies?
label: Contingent valuation · ECON 434
intro: For my environmental economics class, I designed and ran my own survey to put a price on something that doesn't have one: a dark night sky over Eugene.
tools: Qualtrics, Python (pandas, statsmodels)
date: May 2026
result: About $27 a month per household
pdf: /papers/light-pollution-eugene.pdf
pdfPreview: /papers/light-pollution-eugene-p1.webp
pdfPages: 11
hero: /work/light-pollution/banner.webp
heroAlt: A single old-fashioned streetlamp glowing orange in blue night fog, with the dark shapes of fir trees beside it.
back: /projects/ | All projects
---

## The question

Light pollution washes out the stars, confuses wildlife and wastes electricity, but there's no market where you can buy a darker sky, so there's no price to weigh against the cost of fixing it. Contingent valuation gets around that by asking people directly.

I built a survey in Qualtrics around a realistic policy: retrofit every city-owned streetlight in Eugene with "dark sky compliant" fixtures over five years, paid for with a monthly surcharge on EWEB bills. Each person was shown one randomly chosen price ($2, $5, $10, $20 or $40 a month) and voted yes or no. Anyone who voted no was asked why, so I could tell people who didn't value the program apart from people protesting the idea itself.

## What I found

Thirty people gave usable answers. As the price went up, fewer people voted yes, and a logit model puts the point where half of them would say yes at **$28.13 a month**. Adding how much people care about seeing stars, and their income, gives almost the same answer: **$26.63**.

![Chart of the share of people voting yes at each monthly price: 7 of 8 at $2, 5 of 7 at $5, 3 of 5 at $10, 1 of 4 at $20 and 3 of 6 at $40, with a logit curve falling from about 76% at $0 to about 33% at $45 and crossing 50% at $28.13.](/work/light-pollution/fig-demand.webp "Fewer people said yes as the surcharge went up. The fitted curve crosses 50% at $28.13 a month. The bump at $40 is likely noise, since only six people saw that price.")

The biggest driver by far was how much someone already valued the night sky. Holding income at the sample average, the model puts the willingness to pay of someone who rated seeing stars as extremely important near $73 a month, while someone who rated it not important at all wouldn't pay anything.

The sample was small and mostly college students, so these numbers are a starting point rather than a policy estimate. The full paper below walks through the survey design, the models and the limitations, and includes the survey itself.
