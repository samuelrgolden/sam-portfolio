import { useEffect, useRef, useState } from "react";

/* A before/after slider: two pictures of the same place stacked in one frame,
   with a handle you drag to wipe from one to the other. Pick which two
   pictures with the buttons underneath.

   - Mouse: click or drag anywhere on the picture.
   - Phone: drag sideways (an up-and-down swipe still scrolls the page).
   - Keyboard: Tab to the slider, then the arrow keys (Home / End jump).
   - The first time it scrolls into view, the handle sways once to show it
     moves (not with reduced motion, and not once someone has touched it).

   Everything it shows comes in as props, so the words live with the page that
   uses it (see src/pages/mer-de-glace.jsx):
     frames   [{ key, label, src, alt }]   in order; `key` is the button text
     start    [leftKey, rightKey]
     marks    [{ text, x, y }]  labels on the picture, x and y in % from the
              top-left; the text starts at that point, so an arrow in the text
              can point back at the thing
     scale    { label, width }  a scale bar; width in % of the picture
     legend   { low, high, gradient }  a colour key under the picture
     caption  the figure caption (numbered automatically in an article) */

const clamp = (n) => Math.min(100, Math.max(0, n));

function Picker({ label, frames, value, other, onChange }) {
  return (
    <div className="compare-pick" role="group" aria-label={`${label} picture`}>
      <span className="compare-pick-label">{label}</span>
      {frames.map((f) => (
        <button
          key={f.key}
          type="button"
          className="filter"
          aria-pressed={f.key === value}
          disabled={f.key === other}
          onClick={() => onChange(f.key)}
        >
          {f.key}
        </button>
      ))}
    </div>
  );
}

export default function CompareSlider({ frames, start, marks = [], scale, legend, caption }) {
  const [leftKey, setLeftKey] = useState(start?.[0] ?? frames[0].key);
  const [rightKey, setRightKey] = useState(start?.[1] ?? frames[frames.length - 1].key);
  const [pos, setPos] = useState(50);
  const frameRef = useRef(null);
  const drag = useRef(null); // the pointer currently dragging, if any
  const touched = useRef(false); // someone has moved it: no more sway

  const left = frames.find((f) => f.key === leftKey);
  const right = frames.find((f) => f.key === rightKey);

  const moveTo = (clientX) => {
    const r = frameRef.current.getBoundingClientRect();
    setPos(clamp(((clientX - r.left) / r.width) * 100));
  };

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    touched.current = true;
    drag.current = e.pointerId;
    frameRef.current.setPointerCapture?.(e.pointerId);
    // a mouse click jumps straight there; a finger waits until it moves
    // sideways, so a tap on the way to scrolling doesn't yank the handle
    if (e.pointerType === "mouse") moveTo(e.clientX);
  };
  const onPointerMove = (e) => {
    if (drag.current === e.pointerId) moveTo(e.clientX);
  };
  const endDrag = (e) => {
    if (drag.current === e.pointerId) drag.current = null;
  };

  // When the slider first comes into view: fetch the pictures not on show yet,
  // so switching years is instant, and sway the handle once.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const sway = () => {
      const t0 = performance.now();
      const dur = 1700;
      const step = (now) => {
        if (touched.current) return;
        const t = Math.min(1, (now - t0) / dur);
        // out to 64%, back past the middle to 38%, home to 50%
        setPos(50 + 14 * Math.sin(t * Math.PI * 2) * (1 - t) ** 1.5);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        frames.forEach((f) => {
          new Image().src = f.src;
        });
        if (!still && !touched.current) sway();
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [frames]);

  return (
    <figure className="compare">
      <div
        ref={frameRef}
        className="compare-frame"
        style={{ "--pos": `${pos}%` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <img className="compare-img" src={right.src} alt={right.alt} draggable="false" decoding="async" />
        <img className="compare-img is-left" src={left.src} alt={left.alt} draggable="false" decoding="async" />

        {marks.map((m) => (
          <span key={m.text} className="compare-mark" style={{ left: `${m.x}%`, top: `${m.y}%` }}>
            {m.text}
          </span>
        ))}

        {/* each year's tag fades once the handle has slid over it */}
        <span className={`compare-tag is-left${pos < 22 ? " is-gone" : ""}`}>{left.label}</span>
        <span className={`compare-tag is-right${pos > 78 ? " is-gone" : ""}`}>{right.label}</span>

        {scale && (
          <span className="compare-scale" style={{ "--bar": `${scale.width}%` }}>
            <i aria-hidden="true" />
            {scale.label}
          </span>
        )}

        <input
          className="compare-range"
          type="range"
          min="0"
          max="100"
          step="1"
          value={Math.round(pos)}
          aria-label={`Compare ${left.key} (left) with ${right.key} (right)`}
          aria-valuetext={`${Math.round(pos)}% ${left.key}, ${100 - Math.round(pos)}% ${right.key}`}
          onChange={(e) => {
            touched.current = true;
            setPos(Number(e.target.value));
          }}
        />
        <span className="compare-handle" aria-hidden="true">
          <span className="compare-knob">
            <svg viewBox="0 0 24 24">
              <path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </span>
      </div>

      <div className="compare-controls">
        <Picker label="Left" frames={frames} value={leftKey} other={rightKey} onChange={setLeftKey} />
        <Picker label="Right" frames={frames} value={rightKey} other={leftKey} onChange={setRightKey} />
      </div>

      {legend && (
        <div className="compare-legend">
          <span>{legend.low}</span>
          <i aria-hidden="true" style={{ background: legend.gradient }} />
          <span>{legend.high}</span>
        </div>
      )}

      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
