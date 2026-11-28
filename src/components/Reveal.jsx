import { useEffect, useRef } from "react";

/**
 * Scroll-reveal wrapper. Renders with the `reveal` class and adds `in` when
 * the element enters the viewport — or is already above it, so instant jumps
 * like anchor deep-links never leave blank gaps.
 *
 * The subtlest bug on these sites: an element starts at opacity 0 and fades
 * in on scroll, but a deep-link lands PAST it while it is still hidden. Hence
 * three layers: IntersectionObserver with a huge top rootMargin (anything
 * already scrolled past counts as intersecting), a passive scroll/resize
 * check for environments that throttle observer callbacks, and — in
 * index.css — a `.js-reveal` gate so nothing is hidden at all without JS.
 *
 * Prefer this component over a page-level observer that queries the DOM once:
 * a single snapshot never sees elements added later by a filter or a state
 * change, so those silently never animate.
 *
 * Stagger a group by passing increasing `delay` values (0, 60, 120…), or
 * compute one: delay={(i % 3) * 70}.
 */
export default function Reveal({ as: Tag = "div", className = "", delay = 0, children, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    let io;
    const cleanup = () => {
      io?.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
    const show = () => {
      el.classList.add("in");
      cleanup();
    };
    function check() {
      // Some embedded webviews report innerHeight 0 — fall back sensibly.
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      if (el.getBoundingClientRect().top < vh * 0.92) show();
    }

    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => entries.forEach((entry) => entry.isIntersecting && show()),
        { threshold: 0.12, rootMargin: "9999px 0px -8% 0px" }
      );
      io.observe(el);
    }
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    check();

    return cleanup;
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
