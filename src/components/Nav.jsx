import { useCallback, useEffect, useRef, useState } from "react";
import { LIVE_SOCIALS, MENU, SITE } from "../data/site.js";
import Icon from "./Icons.jsx";

/* ----------------------------------------------------------------------------
 * TOP BAR + FULL-SCREEN MENU (the Darby pattern)
 *   left    round menu button → a black menu that grows out of it as a circle
 *   centre  the name. On the home page it fades in once the hero has scrolled
 *           away (the hero already shows it huge); elsewhere it is always on.
 *   right   "Get in touch" pill → the footer on whatever page you are on
 * `current` is the `page` key from MENU; it lights the matching menu link.
 * -------------------------------------------------------------------------- */
export default function Nav({ current = "home" }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const firstLink = useRef(null);
  const button = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  // lock the page, make it inert behind the menu, and handle Escape
  useEffect(() => {
    const content = document.getElementById("content");
    document.body.classList.toggle("is-locked", open);
    content?.toggleAttribute("inert", open);
    if (!open) return undefined;
    const t = setTimeout(() => firstLink.current?.focus({ preventScroll: true }), 350);
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // white bar behind the nav once the page has scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > (current === "home" ? window.innerHeight * 0.6 : 24));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current]);

  // a link to a section of the page we're already on: close, then scroll
  const onLink = (e, href) => {
    const [path, hash] = href.split("#");
    const samePage = !path || path === window.location.pathname;
    if (!samePage) return;
    e.preventDefault();
    setOpen(false);
    setTimeout(() => {
      const target = hash ? document.getElementById(hash) : null;
      if (target) target.scrollIntoView({ behavior: "smooth" });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    }, 60);
  };

  const showName = current !== "home" || scrolled;

  return (
    <>
      <header className={`nav ${scrolled && !open ? "scrolled" : ""}`}>
        <button
          ref={button}
          type="button"
          className="menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <i />
          <i />
        </button>

        <a href="/" className={`wordmark ${showName ? "show" : ""}`} onClick={(e) => onLink(e, "/")}>
          {SITE.first} {SITE.last}
        </a>

        <a href="#contact" className="pill nav-cta" onClick={(e) => onLink(e, "#contact")}>
          Get in touch
        </a>
      </header>

      <div id="site-menu" className={`menu ${open ? "open" : ""}`} aria-hidden={!open}>
        <nav className="menu-inner shell" aria-label="Site">
          <ul className="menu-links">
            {MENU.map((m, i) => (
              <li key={m.href}>
                <a
                  ref={i === 0 ? firstLink : undefined}
                  href={m.href}
                  className="menu-link display"
                  aria-current={m.page === current ? "page" : undefined}
                  style={{ "--i": i }}
                  tabIndex={open ? 0 : -1}
                  onClick={(e) => onLink(e, m.href)}
                >
                  <span>{m.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <ul className="menu-sub">
            {LIVE_SOCIALS.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  className="arrow-link"
                  target={s.icon === "mail" ? undefined : "_blank"}
                  rel="noreferrer"
                  tabIndex={open ? 0 : -1}
                  onClick={close}
                >
                  {s.icon === "mail" ? SITE.email : s.label}
                  <Icon name="arrowUpRight" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
