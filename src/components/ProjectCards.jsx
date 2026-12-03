import Icon from "./Icons.jsx";
import Reveal from "./Reveal.jsx";

/* One even grid of project cards, three across on wide screens. Every card
   has the same frame: a picture (charts contained, photos cropped to fill),
   or, when a project has no picture, its headline number set large.

   A card with a link is clickable anywhere; one without is plain. */
const isExternal = (href) => /^https?:/.test(href);

function Media({ p }) {
  if (p.img) {
    return (
      <div className={`card-media ${p.fit === "contain" ? "contain" : ""}`}>
        <img src={p.img} alt={p.imgAlt ?? ""} loading="lazy" />
      </div>
    );
  }
  return (
    <div className="card-media">
      <div className="card-stat">
        <strong>{p.stat ?? p.year}</strong>
        {p.statLabel && <span>{p.statLabel}</span>}
      </div>
    </div>
  );
}

/* The arrow rides on the title's last word, so a long title can wrap but the
   arrow never ends up alone on a line of its own. */
function TitleWithArrow({ title, icon }) {
  const words = title.split(" ");
  const last = words.pop();
  return (
    <>
      {words.length > 0 && `${words.join(" ")} `}
      <span className="title-end">
        {last}
        <Icon name={icon} />
      </span>
    </>
  );
}

export function Card({ p }) {
  const link = p.links?.[0];
  const ext = link && isExternal(link.href) ? { target: "_blank", rel: "noreferrer" } : {};
  return (
    <article className="card">
      <Media p={p} />
      <div className="card-body">
        <p className="label">
          {p.context} · {p.year}
          {p.status && <span className="badge-line">{p.status}</span>}
        </p>
        <h3 className="card-title display">
          {link ? (
            <a href={link.href} {...ext} aria-label={`${p.title}: ${link.label}`}>
              <TitleWithArrow title={p.title} icon={ext.target ? "arrowUpRight" : "arrowRight"} />
            </a>
          ) : (
            p.title
          )}
        </h3>
        <p className="card-text">{p.summary}</p>
        {p.result && <p className="card-result">{p.result}</p>}
      </div>
    </article>
  );
}

export default function ProjectCards({ projects }) {
  return (
    <div className="work-grid">
      {projects.map((p, i) => (
        <Reveal key={p.slug} id={p.slug} delay={(i % 3) * 80}>
          <Card p={p} />
        </Reveal>
      ))}
    </div>
  );
}
