import Icon from "../components/Icons.jsx";
import Portrait from "../components/Portrait.jsx";
import Reveal from "../components/Reveal.jsx";
import Section from "../components/Section.jsx";
import Timeline from "../components/Timeline.jsx";
import WorkList from "../components/WorkList.jsx";
import { EARLIER, HOME_RECORD } from "../data/experience.js";
import { FEATURED } from "../data/projects.js";
import { ABOUT, NOW, SITE } from "../data/site.js";

/* Home: the opening (name, one line, small portrait, "now" strip), then
   three projects as compact rows, the main entries of the record, and a short
   About just above the contact footer. */
function Hero() {
  return (
    <section className="hero">
      <div className="shell hero-grid">
        <Reveal className="hero-copy">
          <h1 className="hero-name display">
            {SITE.first} {SITE.last}
          </h1>
          <p className="hero-title">{SITE.title}</p>
          <p className="hero-sub">{SITE.sub}</p>
          <div className="ctas">
            <a href="/projects/" className="pill">
              View projects
              <Icon name="arrowRight" />
            </a>
            <a href="/resume/" className="pill ghost">
              Resume
            </a>
          </div>
        </Reveal>

        <Reveal delay={150} className="hero-photo">
          <Portrait src={SITE.portrait} alt={SITE.portraitAlt} />
        </Reveal>
      </div>

      <Reveal delay={300} className="shell">
        <dl className="now">
          <dt className="label now-head">
            <span className="now-dot" aria-hidden="true" />
            Now
          </dt>
          {NOW.map((n) => (
            <dd key={n.label}>
              <span className="label">{n.label}</span>
              {n.text}
            </dd>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />

      <Section id="work" num="01" title="Selected work" className="tight-top" links={[{ label: "All projects", href: "/projects/" }]}>
        <WorkList projects={FEATURED} />
      </Section>

      <Section
        id="experience"
        num="02"
        title="Experience"
        links={[
          { label: "Full experience", href: "/experience/" },
          { label: "Resume", href: "/resume/" },
        ]}
      >
        <Timeline items={HOME_RECORD} />
        {EARLIER.length > 0 && (
          <Reveal as="p" className="tl-earlier">
            <span className="label">Earlier</span>
            {EARLIER.map((e) => `${e.role}, ${e.org}`).join(" · ")}
          </Reveal>
        )}
      </Section>

      <Section id="about" num="03" title="About">
        <Reveal className="about">
          <figure className="about-photo">
            <img src={ABOUT.photo} alt={ABOUT.photoAlt} loading="lazy" />
          </figure>
          <div className="about-text">
            {ABOUT.paragraphs.map((t) => (
              <p key={t.slice(0, 24)}>{t}</p>
            ))}
          </div>
        </Reveal>
      </Section>
    </>
  );
}
