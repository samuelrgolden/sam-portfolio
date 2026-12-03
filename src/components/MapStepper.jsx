import { useState } from "react";
import Icon from "./Icons.jsx";
import Reveal from "./Reveal.jsx";

/* One picture at a time, stepped through in order: a timeline of years along
   the top (the line fills in as you go, like the poster's), the picture
   underneath, and a "Next" button. Click a year to jump straight to it, or
   click the picture itself to step on. After the last year the button goes
   back to the first. The pictures sit stacked and crossfade, so every year is
   already loaded and switching is instant.

   Props (the words live in the page's .jsx file, src/pages/mer-de-glace.jsx):
     items    [{ year, value, label, note, src, alt }]
              value: the headline number under the year on the timeline
              label: the small tag on the picture
              note:  the line beside the button
     ratio    the pictures' shape, e.g. "1000 / 1071"
     caption  the figure caption (numbered automatically in an article) */
export default function MapStepper({ items, ratio, caption }) {
  const [at, setAt] = useState(0);
  const last = at === items.length - 1;
  const next = () => setAt(last ? 0 : at + 1);
  const current = items[at];

  return (
    <Reveal as="figure" className="stepper">
      <div
        className="st-track"
        role="group"
        aria-label="Pick a year"
        style={{ "--n": items.length, "--p": items.length > 1 ? at / (items.length - 1) : 0 }}
      >
        {items.map((item, i) => (
          <button
            key={item.year}
            type="button"
            className="st-stop"
            aria-pressed={i === at}
            data-past={i < at ? "" : undefined}
            onClick={() => setAt(i)}
          >
            <span className="st-year">{item.year}</span>
            <span className="st-value">{item.value}</span>
          </button>
        ))}
      </div>

      <div className="st-frame" style={{ aspectRatio: ratio }} onClick={next}>
        {items.map((item, i) => (
          <img
            key={item.year}
            className={i === at ? "is-on" : undefined}
            src={item.src}
            alt={i === at ? item.alt : ""}
            aria-hidden={i === at ? undefined : true}
            draggable="false"
            decoding="async"
          />
        ))}
        <span className="compare-tag is-left">{current.label}</span>
      </div>

      <div className="st-foot">
        <p className="st-note" aria-live="polite">
          {current.note}
        </p>
        <button type="button" className={`pill sm st-next${last ? " is-back" : ""}`} onClick={next}>
          {last ? `Back to ${items[0].year}` : `Next: ${items[at + 1].year}`}
          <Icon name="arrowRight" />
        </button>
      </div>

      {caption && <figcaption>{caption}</figcaption>}
    </Reveal>
  );
}
