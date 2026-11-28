import Reveal from "./Reveal.jsx";

/* The opening of every inner page: a small label, the title set huge on the
   left, and a short intro plus any buttons on the right. */
export default function PageHead({ label, title, intro, children }) {
  return (
    <header className="page-head shell">
      <Reveal className="page-head-title">
        {label && <p className="num">{label}</p>}
        <h1 className="page-title display">{title}</h1>
      </Reveal>
      <Reveal delay={120} className="page-head-aside">
        {intro && <p className="page-intro">{intro}</p>}
        {children && <div className="ctas">{children}</div>}
      </Reveal>
    </header>
  );
}
