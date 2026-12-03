import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "../components/Icons.jsx";
import Reveal from "../components/Reveal.jsx";

/* A project write-up. One centred column, and everything in it is the same
   width: the label, title and intro, a row of quick facts, a short banner
   photo, then the article. The words all live in the markdown file; see
   src/lib/article.js. */
const FACTS = [
  ["tools", "Built with"],
  ["date", "When"],
  ["result", "Result"],
];

/* A paper, poster or slide deck under the write-up. Computers get the PDF
   embedded (scrollable, zoomable); phones, where embedded PDFs scroll badly,
   get its first page as a picture and a button that opens the whole thing.
   Turned on by `pdf:` in the header, plus optional `pdfPreview:` (that
   picture), `pdfPages:` and `pdfKind:` (paper, poster or slides). */
const PDF_KINDS = {
  paper: { name: "paper", unit: "pages", note: (n) => (n ? `${n}-page paper` : null) },
  poster: { name: "poster", unit: null, note: () => "Research poster" },
  slides: { name: "presentation", unit: "slides", note: (n) => (n ? `${n}-slide deck` : "Slide deck") },
};

function Paper({ src, preview, pages, title, kind }) {
  const { name, unit } = PDF_KINDS[kind];
  return (
    <section className="paper" id={name} aria-label={`The ${name}`}>
      <div className="paper-head">
        <p className="num">
          The {name}
          {pages && unit ? ` · ${pages} ${unit}` : ""}
        </p>
        <div className="ctas">
          <a className="pill sm" href={src} download>
            Download PDF
          </a>
          <a className="pill sm ghost" href={src} target="_blank" rel="noreferrer">
            Open in a new tab
          </a>
        </div>
      </div>
      <iframe className="paper-frame" src={`${src}#view=FitH`} title={`${title} (PDF)`} loading="lazy" />
      {preview && (
        <a className="paper-preview" href={src} target="_blank" rel="noreferrer">
          <img src={preview} alt={`The ${name}: ${title}`} loading="lazy" />
          <span className="pill sm">Open the {name}</span>
        </a>
      )}
    </section>
  );
}

/* `widgets` puts live components in the middle of the markdown: a line
   <div data-widget="slider"></div> in the .md file (with a blank line above
   and below) is filled with widgets.slider from the page's .jsx file. */
export default function ArticlePage({ article, widgets }) {
  const { meta, html, back, minutes } = article;
  const facts = FACTS.filter(([key]) => meta[key]);
  const kind = PDF_KINDS[meta.pdfKind] ? meta.pdfKind : "paper";
  const pdfNote = meta.pdf ? PDF_KINDS[kind].note(meta.pdfPages) : null;
  const kicker = [meta.label, `${minutes} min read`, pdfNote].filter(Boolean).join(" · ");

  // The same object every render: React 19 rewrites innerHTML whenever this
  // object changes, which would swap out the <div data-widget> spots under
  // the widgets already put into them (they'd vanish from the page).
  const inner = useMemo(() => ({ __html: html }), [html]);
  const proseRef = useRef(null);
  const [slots, setSlots] = useState(widgets ? null : []);
  useLayoutEffect(() => {
    if (widgets) setSlots([...proseRef.current.querySelectorAll("[data-widget]")]);
  }, [html, widgets]);

  // The article renders after the browser has already tried to jump to a
  // #hash, so jump again once it (and anything filled in above it) exists.
  const ready = slots !== null;
  useEffect(() => {
    if (!ready || !window.location.hash) return;
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    target?.scrollIntoView();
  }, [ready]);

  return (
    <article className="shell article">
      <header className="article-head">
        <Reveal>
          <p className="num">{kicker}</p>
          <h1 className="article-title display">{meta.title}</h1>
          {meta.intro && <p className="article-intro">{meta.intro}</p>}
        </Reveal>

        {facts.length > 0 && (
          <Reveal as="dl" delay={80} className="article-facts">
            {facts.map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{meta[key]}</dd>
              </div>
            ))}
          </Reveal>
        )}
      </header>

      {meta.hero && (
        <Reveal as="figure" delay={140} className="article-hero-wrap">
          <div className="article-hero" style={meta.heroAspect ? { aspectRatio: meta.heroAspect } : undefined}>
            <img src={meta.hero} alt={meta.heroAlt ?? ""} />
          </div>
          {meta.heroCredit && <figcaption className="article-credit">{meta.heroCredit}</figcaption>}
        </Reveal>
      )}

      <div ref={proseRef} className="prose" dangerouslySetInnerHTML={inner} />
      {slots?.map((el, i) => {
        const widget = widgets?.[el.dataset.widget];
        return widget ? createPortal(widget, el, `${el.dataset.widget}-${i}`) : null;
      })}

      {meta.pdf && (
        <Paper src={meta.pdf} preview={meta.pdfPreview} pages={meta.pdfPages} title={meta.title} kind={kind} />
      )}

      {back && (
        <p className="article-back">
          <a className="arrow-link back" href={back.href}>
            <Icon name="arrowRight" />
            {back.label}
          </a>
        </p>
      )}
    </article>
  );
}
