import { useState } from "react";
import PageHead from "../components/PageHead.jsx";
import ProjectCards from "../components/ProjectCards.jsx";
import Reveal from "../components/Reveal.jsx";
import { FEATURED, PROJECTS, TYPES } from "../data/projects.js";

/* Projects: one grid of every project, each paired with its picture, and a
   row of filters above it. The featured three lead; the rest follow newest
   first. Each card's wrapper carries the project's slug as an id. */
const FILTERS = ["All", ...TYPES];

export default function ProjectsPage() {
  const [filter, setFilter] = useState("All");
  const rest = PROJECTS.filter((p) => !p.featured).sort((a, b) => Number(b.year) - Number(a.year));
  const all = [...FEATURED, ...rest];
  const shown = filter === "All" ? all : all.filter((p) => p.type === filter);
  const count = (t) => (t === "All" ? all.length : all.filter((p) => p.type === t).length);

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

        <ProjectCards key={filter} projects={shown} />
      </section>
    </>
  );
}
