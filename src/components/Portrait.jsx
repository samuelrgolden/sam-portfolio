/* The round headshot with a hairline ring. A faint copy of the ring slowly
   swells and fades on a loop (CSS only, off with reduced motion). It does not
   react to the cursor. */
export default function Portrait({ src, alt }) {
  return (
    <div className="portrait-wrap">
      <span className="portrait-ring" aria-hidden="true" />
      <div className="portrait">
        <img src={src} alt={alt} fetchPriority="high" />
      </div>
    </div>
  );
}
