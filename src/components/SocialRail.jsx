import { LIVE_SOCIALS } from "../data/site.js";
import Icon from "./Icons.jsx";

/* Pinned to the right edge, vertically centred, on every page (48rem and up).
   It sits inside the page gutter so it never covers content. On phones the
   same links live in the menu and the footer instead. */
export default function SocialRail() {
  return (
    <ul className="rail" aria-label="Social links">
      {LIVE_SOCIALS.map((s) => (
        <li key={s.label}>
          <a href={s.href} aria-label={s.label} target={s.icon === "mail" ? undefined : "_blank"} rel="noreferrer">
            <Icon name={s.icon} />
          </a>
        </li>
      ))}
    </ul>
  );
}
