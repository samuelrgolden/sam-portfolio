import { useEffect, useState } from "react";
import { LIVE_SOCIALS, SITE } from "../data/site.js";
import Icon from "./Icons.jsx";
import Reveal from "./Reveal.jsx";

/* The simple contact block at the foot of every page: a label, the email set
   large (with a copy button), the social links, then © / local time / top. */
function useClock() {
  const fmt = () =>
    new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: SITE.timeZone }).toLowerCase();
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 20000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function Footer() {
  const time = useClock();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  return (
    <footer id="contact" className="footer">
      <div className="shell">
        <Reveal>
          <p className="num">{SITE.footerLabel}</p>
        </Reveal>
        <Reveal delay={80}>
          <a href={`mailto:${SITE.email}`} className="footer-email display">
            {SITE.email}
          </a>
        </Reveal>

        <Reveal delay={160} className="footer-row">
          <p className="footer-line">{SITE.footerLine}</p>
          <div className="footer-actions">
            <button type="button" className="pill ghost sm" onClick={copy} aria-live="polite">
              <Icon name={copied ? "check" : "copy"} />
              {copied ? "Copied" : "Copy email"}
            </button>
            <a href={SITE.resumePdf} className="pill ghost sm" download>
              <Icon name="download" />
              Resume PDF
            </a>
          </div>
        </Reveal>

        <Reveal delay={220}>
          <ul className="footer-socials">
            {LIVE_SOCIALS.filter((s) => s.icon !== "mail").map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="arrow-link">
                  {s.label}
                  <Icon name="arrowUpRight" />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <div className="legal">
          <span>
            © {new Date().getFullYear()} {SITE.first} {SITE.last}
          </span>
          <span className="tnum">
            {SITE.place} · {SITE.coords} · {time}
          </span>
          <a
            href="#top"
            className="arrow-link"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Back to top
            <Icon name="arrowUp" />
          </a>
        </div>
      </div>
    </footer>
  );
}
