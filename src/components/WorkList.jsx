import Reveal from "./Reveal.jsx";

/* Selected work on the home page, modelled on gianguidi.github.io's project
   block: a small 1200:630 picture on the left, then a short label, the title,
   one line about it, and either the site it links to or its headline result.
   A row with a link is clickable anywhere. */
const isExternal = (href) => /^https?:/.test(href);
const domain = (href) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function WorkList({ projects }) {
  return (
    <ul className="work-list">
      {projects.map((p, i) => {
        const link = p.links?.[0];
        const ext = link && isExternal(link.href) ? { target: "_blank", rel: "noreferrer" } : {};
        return (
          <Reveal as="li" key={p.slug} delay={i * 70} className={`work-row ${link ? "has-link" : ""}`}>
            <div className="work-thumb">
              <img src={p.img} alt={p.imgAlt ?? ""} loading="lazy" />
            </div>
            <div className="work-body">
              <p className="work-kicker">
                {p.context} · {p.year}
              </p>
              <h3 className="work-title display">
                {link ? (
                  <a href={link.href} {...ext}>
                    {p.title}
                  </a>
                ) : (
                  p.title
                )}
              </h3>
              <p className="work-text">{p.summary}</p>
              {link ? (
                <p className="work-go" aria-hidden="true">
                  {ext.target ? domain(link.href) : link.label}{" "}
                  <span className={ext.target ? "" : "right"}>{ext.target ? "↗" : "→"}</span>
                </p>
              ) : (
                p.result && <p className="work-go">{p.result}</p>
              )}
            </div>
          </Reveal>
        );
      })}
    </ul>
  );
}
