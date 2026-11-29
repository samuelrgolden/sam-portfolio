/* ============================================================================
 * EXPERIENCE AND EDUCATION
 * ----------------------------------------------------------------------------
 * Newest first. The home page shows every entry from BOTH lists that has
 * `highlight: true`, sorted by `date`, then puts the other jobs on one
 * "Earlier" line. The Experience page shows everything, with the bullets.
 *
 *   date      "YYYY-MM", only used for sorting
 *   start     the short date in the left column ("Sep 2026")
 *   range     the full span shown under the role
 *   now       true = filled dot and the black "Now" badge
 *   summary   the one line shown on the home page
 *   img       an optional photo under the entry
 *   imgRatio  that photo's own shape ("1149 / 926"), so it isn't cropped.
 *             Leave it out to crop to 3:2.
 *   imgMax    optional narrower width for a tall photo ("18rem")
 *
 * Keep the quotes and the commas. Undo fixes a blank page.
 * ========================================================================== */

export const EXPERIENCE = [
  {
    id: "gta",
    date: "2026-09",
    start: "Sep 2026",
    range: "Sep 2026 – Present",
    now: true,
    highlight: true,
    role: "Graduate Teaching Assistant, Data Science",
    org: "University of Oregon",
    place: "Eugene, OR",
    summary: "Teaching two 30-person lab sections of DSCI 311: Python, SQL and pandas.",
    bullets: [
      "Teaching two 30-person lab sections for DSCI 311, covering advanced data science, Python, SQL and pandas.",
      "Supporting students through office hours, grading and written feedback.",
    ],
  },
  {
    id: "web-design",
    date: "2026-08",
    start: "Aug 2026",
    range: "Aug 2026 – Present",
    now: true,
    highlight: true,
    role: "Founder & Web Designer",
    org: "Willamette Web Design",
    place: "Eugene, OR",
    summary: "10 client websites built and closed since August, including a two-site contract with local contractors.",
    bullets: [
      "Founded a web design business serving individuals and small businesses in the Willamette Valley.",
      "Built and closed 10 client websites since launch in August, including a two-site contract with local contractors.",
    ],
    link: { label: "Most recent work", href: "https://jrdrywallconstructionllc.com/" },
  },
  {
    id: "oqg",
    date: "2026-04",
    start: "Apr 2026",
    range: "Apr 2026 – Present",
    now: true,
    highlight: true,
    role: "Quantitative Analyst",
    org: "Oregon Quant Group",
    place: "Eugene, OR",
    summary: "A 20-year regime-gated pairs-trading backtest, and now research on how drought moves corn futures.",
    bullets: [
      "Built a regime-gated pairs-trading backtest over 20 years of GLD/SLV data, with a Markov-switching gate on filtered, non-look-ahead probabilities.",
      "Wrote validation scripts reconciling PnL across every strategy variant.",
      "Fall 2026: researching how growing-season drought moves corn yields and futures prices.",
    ],
  },
  {
    id: "handshake",
    date: "2026-01",
    start: "Jan 2026",
    range: "Jan 2026 – Aug 2026",
    role: "AI Quality & Model Evaluation Specialist",
    org: "Handshake AI",
    place: "Remote",
    bullets: ["Evaluated LLM outputs for accuracy, tone and safety against structured rubrics to improve prompt and response quality."],
  },
  {
    id: "ra",
    date: "2023-09",
    start: "Sep 2023",
    range: "Sep 2023 – Sep 2025",
    role: "Resident Assistant",
    org: "University of Oregon Housing",
    place: "Eugene, OR",
    bullets: [
      "Led residence-hall programming, emergency response and administration for two years; trained in first aid and mental-health first response.",
    ],
  },
  {
    id: "stern-grove",
    date: "2022-06",
    start: "Jun 2022",
    range: "Jun 2022 – Aug 2025",
    role: "Event Production Perimeter Staff Leader",
    org: "Stern Grove Festival",
    place: "San Francisco, CA",
    bullets: ["Led and delegated perimeter-operations staff at large public concerts for four summers."],
  },
];

export const EDUCATION = [
  {
    id: "ms",
    date: "2026-09",
    start: "Sep 2026",
    range: "Sep 2026 – Jun 2027 (expected)",
    now: true,
    highlight: true,
    role: "MS Data Science",
    org: "University of Oregon",
    place: "Eugene, OR",
    summary: "A one-year master's with a graduate teaching appointment.",
    bullets: ["A one-year master's with a graduate teaching appointment."],
    img: "/photos/ms-data-science.webp",
    imgAlt: "Sam Golden standing beside the Data Science @ UO wall at the University of Oregon",
    imgRatio: "1149 / 926",
  },
  {
    id: "bs",
    date: "2026-06",
    start: "Jun 2026",
    range: "2022 – Jun 2026",
    highlight: true,
    role: "BS Data Science, Economics concentration",
    org: "Clark Honors College, University of Oregon",
    place: "Eugene, OR",
    summary: "Honors thesis on climate and Oregon's power grid, published in UO Scholars' Bank. Three Minute Thesis finalist.",
    bullets: [
      "GPA 3.5. Honors thesis: Climate and the Oregon Energy Grid, defended May 2026 and published in UO Scholars' Bank.",
      "Three Minute Thesis finalist, presenting to 250+ faculty, students and alumni.",
    ],
    img: "/photos/bs-portrait.webp",
    imgAlt: "Sam Golden smiling in his green University of Oregon graduation gown and gold honors stole",
    imgRatio: "4 / 5",
    imgMax: "18rem",
  },
];

/* Home page order: both lists together, newest first. Ties keep the order
   they are listed in, so the teaching job sits just ahead of the MS. */
export const HOME_RECORD = [...EXPERIENCE, ...EDUCATION]
  .filter((e) => e.highlight)
  .sort((a, b) => b.date.localeCompare(a.date));

export const EARLIER = EXPERIENCE.filter((e) => !e.highlight);

export const RECOGNITION = {
  label: "Recognition · April 2026",
  title: "Finalist, Three Minute Thesis",
  org: "Clark Honors College, University of Oregon",
  text: "One of eleven finalists from more than 200 eligible honors theses, and the only data science thesis in the competition. I presented the thesis in three minutes and one slide to a room of 250+ people.",
  img: "/photos/3mt-room.webp",
  imgAlt: "Sam Golden giving his thesis talk in a University of Oregon lecture hall, the Climate and the Oregon Energy Grid slide on screen",
};

export const SKILLS = [
  { group: "Languages", items: "Python, R, SQL, HTML/CSS" },
  {
    group: "ML and statistics",
    items:
      "scikit-learn, XGBoost, PyTorch, statsmodels, brms/Stan · regression, classification, calibration, Bayesian multilevel models, multiple testing (FDR), econometrics (IV, DiD, Monte Carlo), A/B testing and power analysis",
  },
  { group: "Data and visualization", items: "pandas, NumPy, Plotly/Dash, matplotlib, seaborn, Tableau, ArcGIS" },
  { group: "Tools", items: "Git/GitHub, Hugging Face Spaces, Jupyter, Qualtrics, Netlify" },
];
