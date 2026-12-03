import Reveal from "./Reveal.jsx";

/* Websites I've built: each one a browser window with a phone tucked over its
   lower-left corner, and a small mono caption ("JR DRYWALL & PAINTING · LIVE").
   The format comes from the Willamette Web Design studio site's device frames.

   Each screenshot is a tall capture of the page. The frame shows the top, and
   hovering a tile slowly glides both screenshots down the page, so a visitor
   sees the whole site before they click. Clicking opens the live site in a
   new tab. Shown on the Projects page under the "Websites" filter (and after
   the project cards under "All"). The list lives in src/data/websites.js. */

function Browser({ src, domain, alt }) {
  return (
    <div className="browser">
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="browser-url">{domain}</span>
      </div>
      <div className="browser-screen">
        <img className="shot" src={src} alt={alt} loading="lazy" decoding="async" draggable="false" />
      </div>
    </div>
  );
}

function Phone({ src, alt }) {
  return (
    <div className="phone">
      <div className="phone-screen">
        <img className="shot" src={src} alt={alt} loading="lazy" decoding="async" draggable="false" />
      </div>
    </div>
  );
}

export default function SiteGrid({ sites, className = "" }) {
  return (
    <ul className={`site-grid ${className}`}>
      {sites.map((s, i) => (
        <Reveal as="li" key={s.slug} delay={(i % 2) * 90}>
          <a
            className="site-tile"
            href={s.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`${s.name}, ${s.status.toLowerCase()} (opens in a new tab)`}
          >
            <div className="devices">
              <div className="devices-browser">
                <Browser src={s.desktop} domain={s.domain} alt={`The ${s.name} website on a laptop`} />
              </div>
              <div className="devices-phone">
                <Phone src={s.mobile} alt={`The ${s.name} website on a phone`} />
              </div>
            </div>
            <p className="site-cap">
              {s.name} <span aria-hidden="true">·</span> {s.status}
            </p>
          </a>
        </Reveal>
      ))}
    </ul>
  );
}
