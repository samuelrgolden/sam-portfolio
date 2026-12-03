/* ============================================================================
 * PROJECTS
 * ----------------------------------------------------------------------------
 * One object per project. The home page shows the ones with `featured`
 * (in that order); the Projects page shows all of them, newest first.
 *
 *   type       which filter it sits under on the Projects page
 *   summary    one or two short sentences
 *   result     the one line a skimming reader should see (optional)
 *   img        the card's picture. fit "contain" for charts (never cropped),
 *              "cover" for photos and screenshots.
 *   stat       no picture? this number is set large in the frame instead,
 *              with statLabel under it
 *   links      the first link makes the whole card clickable
 *
 * Keep the quotes and the commas. Undo fixes a blank page.
 * ========================================================================== */

export const TYPES = ["Data science", "Quant", "Coursework"]; // websites have their own section below the grid

export const PROJECTS = [
  {
    slug: "oregon-energy",
    featured: 1,
    title: "Projecting Oregon's energy future",
    year: "2026",
    type: "Data science",
    context: "Honors thesis",
    summary: "A climate-driven model of electricity demand and CO₂ on Oregon's PacifiCorp West grid through 2100, built on a hybrid OLS + XGBoost design.",
    result: "Demand test R² of 0.84",
    img: "/work/thesis-title.webp",
    imgAlt: "Thesis title slide, Projecting Oregon's Energy Future, over the Mount Hood river valley with transmission lines",
    fit: "cover",
    links: [{ label: "Visit the site", href: "https://oregonenergygrid.netlify.app" }],
  },
  {
    slug: "bridger",
    featured: 2,
    title: "The coal plant that changed ledgers",
    year: "2026",
    type: "Data science",
    context: "Investigation",
    summary: "The 2022 coal exit in my thesis data was a bookkeeping move: the Jim Bridger plant shifted to PacifiCorp East's books six weeks after Oregon set its HB 2021 baseline.",
    result: "My own analysis of EIA-930 data",
    img: "/work/bridger.webp",
    imgAlt: "Chart of coal generation reported by PacifiCorp East and West: West drops to zero on July 6, 2022 as East steps up the same week",
    fit: "contain",
    links: [],
  },
  {
    slug: "cambio",
    featured: 3,
    title: "Solving Cambio",
    year: "2026",
    type: "Data science",
    context: "Reinforcement learning",
    summary: "A game engine, Gymnasium environment and MaskablePPO agent for a hidden-information card game, trained for 20M steps.",
    result: "Wins 58% ± 1% against a rule-based bot",
    img: "/work/cambio-cards.webp",
    imgAlt: "Playing cards scattered face up on a table, with the ace of spades in focus",
    links: [{ label: "Read the write-up", href: "/projects/cambio/" }],
  },
  {
    slug: "corn-futures",
    title: "Drought and corn futures",
    year: "2026",
    type: "Quant",
    context: "Oregon Quant Group",
    status: "In progress",
    summary: "How growing-season drought moves corn yields and futures prices, and how much is priced in before USDA data confirms it.",
    img: "/work/corn-drought.webp",
    imgAlt: "Weekly share of the contiguous U.S. in drought, 2000 to 2025",
    fit: "contain",
    links: [],
  },
  {
    slug: "pairs-trading",
    title: "Does the gold–silver pairs trade still work?",
    year: "2026",
    type: "Quant",
    context: "Oregon Quant Group · First quant project",
    summary: "My introduction to quant: a 20-year test of a classic GLD/SLV pairs trade, a Markov-switching regime filter of my own, and the robustness checks that showed it doesn't hold up.",
    result: "Rejected: −5.9% against +486% for holding both",
    img: "/work/pairs-trading-cover.webp",
    imgAlt: "Gold and silver bars in front of a falling trading chart",
    fit: "cover",
    links: [{ label: "Read the write-up", href: "/projects/pairs-trading/" }],
  },
  {
    slug: "youth-smoking",
    title: "Youth smoking trends",
    year: "2026",
    type: "Coursework",
    context: "Bayesian modelling · DSCI 632",
    summary: "A Bayesian multilevel model (brms/Stan) of CDC youth tobacco survey responses across 45 states, 1999–2017.",
    result: "An 8.8% yearly decline in smoking odds",
    stat: "1.19M",
    statLabel: "survey responses across 45 states",
    links: [],
  },
  {
    slug: "nih-funding",
    title: "NIH funding disparities",
    year: "2026",
    type: "Coursework",
    context: "Data preservation · DSCI 410",
    summary: "NIH funding-rate data rebuilt after the reports were removed from federal websites, documenting the gap between Black and white applicants.",
    result: "A 7.7-point gap in FY2023",
    img: "/work/nih.webp",
    imgAlt: "Newsprint-styled chart of NIH grant funding rates by race",
    fit: "contain",
    links: [],
  },
  {
    slug: "expected-goals",
    title: "Expected-goals soccer model",
    year: "2026",
    type: "Coursework",
    context: "Machine learning · DSCI 372",
    summary: "A random-forest shot model judged on calibration, corrected to the real 11.3% goal rate and validated at game and season level.",
    result: "Calibration error under 0.06",
    img: "/work/xg.webp",
    imgAlt: "Calibration reliability diagram comparing four classifiers",
    fit: "contain",
    links: [],
  },
  {
    slug: "light-pollution",
    title: "What would Eugene pay for darker skies?",
    year: "2026",
    type: "Coursework",
    context: "Contingent valuation · ECON 434",
    summary: "A willingness-to-pay survey on light pollution that I designed and fielded in Qualtrics, analysed with a logit model.",
    img: "/work/light-pollution-cover.webp",
    imgAlt: "A streetlamp glowing orange in blue night fog beside dark fir trees",
    fit: "cover",
    links: [{ label: "Read the write-up and paper", href: "/projects/light-pollution/" }],
  },
  {
    slug: "ml-from-scratch",
    title: "Machine learning from scratch",
    year: "2026",
    type: "Coursework",
    context: "DSCI 372",
    summary: "Logistic regression written from scratch in NumPy, and a PyTorch CNN trained on Fashion-MNIST.",
    result: "About 91% test accuracy",
    img: "/work/cnn-accuracy.webp",
    imgAlt: "Training, validation and test accuracy of the CNN over 15 epochs",
    fit: "contain",
    links: [],
  },
  {
    slug: "mer-de-glace",
    title: "The retreat of the Mer de Glace",
    year: "2025",
    type: "Coursework",
    context: "Remote sensing · HC 441",
    summary: "Landsat NDSI snow-index imaging of the Mer de Glace glacier from 1990 to 2025, measuring its ice loss.",
    img: "/work/mer-de-glace-cover.webp",
    imgAlt: "The Mer de Glace in winter, a snow-covered river of ice winding up a valley toward Mont Blanc's peaks, with gondola cabins in the foreground",
    fit: "cover",
    links: [{ label: "Read the write-up", href: "/projects/mer-de-glace/" }],
  },
];

export const FEATURED = PROJECTS.filter((p) => p.featured).sort((a, b) => a.featured - b.featured);
