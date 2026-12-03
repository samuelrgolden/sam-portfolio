import { useState } from "react";
import PageHead from "../components/PageHead.jsx";
import ProjectCards from "../components/ProjectCards.jsx";
import Reveal from "../components/Reveal.jsx";
import SiteGrid from "../components/SiteGrid.jsx";
import { FEATURED, PROJECTS, TYPES } from "../data/projects.js";
import { WEBSITES } from "../data/websites.js";

/* Projects: one grid of every project, each paired with its picture, and a
   row of filters above it. The featured three lead; the rest follow newest
   first. Each card's wrapper carries the project's slug as an id.

   "Websites" is a filter too: it shows the sites I've built as device tiles
   (src/data/websites.js). Under "All" they follow the project cards.
   /projects/#websites opens the page with that filter already on. */
const SITES = "Websites";
const FILTERS = ["All", ...TYPES, SITES];

const startFilter = () => (window.location.hash === "#websites" ? SITES : "All");

export default function ProjectsPage() {
  const [filter, setFilter] = useState(startFilter);
  const rest = PROJECTS.filter((p) => !p.featured).sort((a, b) => Number(b.year) - Number(a.year));
  const all = [...FEATURED, ...rest];
  const shown = filter === "All" ? all : all.filter((p) => p.type === filter);
  const count = (t) =>
    t === "All" ? all.length + WEBSITES.length : t === SITES ? WEBSITES.length : all.filter((p) => p.type === t).length;
  const showSites = filter === "All" || filter === SITES;

  return (
    <>
      <PageHead
        label="Work and research"
        title="Projects"
        intro="Data science, quant research and web design. The first three are the ones I'd show you first."
      />

      <section className="shell page-body">
        <Reveal className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button key={f} type="button" className="filter" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
              <span className="tnum">{count(f)}</span>
            </button>
          ))}
        </Reveal>

        {shown.length > 0 && <ProjectCards key={filter} projects={shown} />}
        {showSites && (
          <SiteGrid key={`sites-${filter}`} sites={WEBSITES} className={shown.length > 0 ? "after-cards" : ""} />
        )}
      </section>
    </>
  );
}
