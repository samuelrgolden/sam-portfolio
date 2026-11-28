/* ============================================================================
 * SITE-WIDE WORDS AND LINKS
 * ----------------------------------------------------------------------------
 * Edit the text between the quotes. Keep the quotes, and keep the comma after
 * each line. If the page goes blank after a save, one of those got deleted;
 * undo fixes it.
 * ========================================================================== */

export const SITE = {
  first: "Sam",
  last: "Golden",
  email: "samuelrgolden@gmail.com",

  // the home page opening, gianguidi-style: name, a short title under it,
  // then the one line and the buttons
  title: "Master's Student, UO",
  sub: "I'm a one-year Data Science Master's student at the University of Oregon, and I teach and work professionally in Data Science.",
  portrait: "/photos/portrait.webp",
  portraitAlt: "Sam Golden smiling outside a brick building at the University of Oregon",

  // the footer on every page
  footerLabel: "Get in touch",
  footerLine: "For roles, research or a website, write to me.",
  place: "Eugene, OR",
  coords: "44.05°N",
  timeZone: "America/Los_Angeles",

  // the resume page
  resumePdf: "/SamGolden-Resume.pdf",
  resumeImage: "/resume/resume-1.webp",
  resumeUpdated: "November 2026",
};

/* The three lines along the bottom of the home page's first screen. */
export const NOW = [
  { label: "Professionally", text: "Teaching labs, data scientist for Lane County" },
  { label: "Research", text: "Quantitative analyst, Oregon Quant Group" },
  { label: "Building", text: "Websites, Willamette Web Design" },
];

/* The big links in the full-screen menu. `page` marks which one is lit. */
export const MENU = [
  { label: "Home", href: "/", page: "home" },
  { label: "Projects", href: "/projects/", page: "projects" },
  { label: "Experience", href: "/experience/", page: "experience" },
  { label: "Resume", href: "/resume/", page: "resume" },
  { label: "About", href: "/#about", page: "about" },
  { label: "Contact", href: "#contact", page: "contact" },
];

/* The About section at the bottom of the home page, just above contact. */
export const ABOUT = {
  photo: "/photos/about.webp",
  photoAlt: "Sam Golden in graduation stole, sitting on a bench in front of a brick hall at the University of Oregon",
  paragraphs: [
    "Hi, I'm Sam Golden — a data scientist at the University of Oregon, where I'm finishing a one-year Master's in Data Science and teaching as a graduate employee, after earning my BS in Data Science with an economics concentration through the Clark Honors College.",
    "From quantitative analysis to energy forecasting and contingent valuation research, I've built projects across disciplines. My strengths are in Machine Learning, Data Analysis & Visualization, Website Development, and Storytelling. My goal as a data scientist is not only to deepen our understanding of the world, but to transform complex data into clear, compelling stories that inform decisions and drive meaningful change.",
  ],
};

/* Social links: the rail on the right, the menu, and the footer.
   A link with an empty href is hidden everywhere until you fill it in. */
export const SOCIALS = [
  { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/sgolden6/" },
  { label: "Instagram", icon: "instagram", href: "" },
  { label: "GitHub", icon: "github", href: "https://github.com/samuelrgolden" },
  { label: "Email", icon: "mail", href: "mailto:samuelrgolden@gmail.com" },
];

export const LIVE_SOCIALS = SOCIALS.filter((s) => s.href);
