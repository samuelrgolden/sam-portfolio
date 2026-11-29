import Icon from "./Icons.jsx";
import Reveal from "./Reveal.jsx";

/* A vertical record, newest first: the start date on the left, a hairline
   with a dot per entry, and the role on the right. Highlighted entries set
   the role larger; current ones get a filled dot and the "Now" badge.
   `detailed` swaps the one-line summary for the full bullets. */
export default function Timeline({ items, detailed = false }) {
  return (
    <ol className="timeline">
      {items.map((e) => (
        <Reveal as="li" key={e.id} className={`tl-item ${e.highlight ? "big" : ""} ${e.now ? "now" : ""}`}>
          <p className="tl-date tnum">{e.start}</p>
          <div className="tl-main">
            <h3 className="tl-role display">
              {e.role}
              {e.now && <span className="badge-now">Now</span>}
            </h3>
            <p className="tl-org">
              {e.org}
              <span>
                {" "}
                · {e.range}
                {e.place ? ` · ${e.place}` : ""}
              </span>
            </p>

            {detailed && e.bullets?.length > 0 ? (
              <ul className="tl-bullets">
                {e.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : (
              e.summary && <p className="tl-text">{e.summary}</p>
            )}

            {e.link && (
              <a href={e.link.href} target="_blank" rel="noreferrer" className="arrow-link tl-link">
                {e.link.label}
                <Icon name="arrowUpRight" />
              </a>
            )}

            {e.img && (
              <figure
                className="tl-photo"
                style={{ ...(e.imgRatio && { aspectRatio: e.imgRatio }), ...(e.imgMax && { maxWidth: e.imgMax }) }}
              >
                <img src={e.img} alt={e.imgAlt ?? ""} loading="lazy" />
              </figure>
            )}
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
