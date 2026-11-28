import Icon from "./Icons.jsx";
import Reveal from "./Reveal.jsx";

/* A section: a header row (number and title on the left, links on the
   right), then the content at full width underneath. */
export default function Section({ id, num, title, note, links = [], className = "", children }) {
  return (
    <section id={id} className={`section ${className}`}>
      <div className="shell">
        <Reveal className="section-head">
          <div>
            {num && <p className="num">{num}</p>}
            <h2 className="section-title display">{title}</h2>
            {note && <p className="section-note">{note}</p>}
          </div>
          {links.length > 0 && (
            <div className="section-links">
              {links.map((l) => (
                <a key={l.href} href={l.href} className="arrow-link right">
                  {l.label}
                  <Icon name="arrowRight" />
                </a>
              ))}
            </div>
          )}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
