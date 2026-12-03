import { useEffect } from "react";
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

export default function ArticlePage({ article }) {
  const { meta, html, back, minutes } = article;
  const facts = FACTS.filter(([key]) => meta[key]);
  const kicker = [meta.label, `${minutes} min read`].filter(Boolean).join(" · ");

  // The article renders after the browser has already tried to jump to a
  // #hash, so jump again once it exists.
  useEffect(() => {
    if (!window.location.hash) return;
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    target?.scrollIntoView();
  }, []);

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
        <Reveal delay={140} className="article-hero">
          <img src={meta.hero} alt={meta.heroAlt ?? ""} />
        </Reveal>
      )}

      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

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
