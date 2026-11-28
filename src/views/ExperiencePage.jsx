import Icon from "../components/Icons.jsx";
import PageHead from "../components/PageHead.jsx";
import Reveal from "../components/Reveal.jsx";
import Section from "../components/Section.jsx";
import Timeline from "../components/Timeline.jsx";
import { EDUCATION, EXPERIENCE, RECOGNITION, SKILLS } from "../data/experience.js";
import { SITE } from "../data/site.js";

/* Experience: the full record with bullets, then education, recognition and
   skills. Same data file as the home page, so the two never disagree. */
export default function ExperiencePage() {
  return (
    <>
      <PageHead
        label="The record"
        title="Experience"
        intro="Work, research and teaching, newest first. The resume has the same record on one page."
      >
        <a href="/resume/" className="pill">
          View resume
          <Icon name="arrowRight" />
        </a>
        <a href={SITE.resumePdf} className="pill ghost" download>
          <Icon name="download" />
          Download PDF
        </a>
      </PageHead>

      <Section id="work" num="01" title="Work" note="Roles and research, newest first.">
        <Timeline items={EXPERIENCE} detailed />
      </Section>

      <Section id="education" num="02" title="Education">
        <Timeline items={EDUCATION} detailed />
      </Section>

      <Section id="recognition" num="03" title="Recognition">
        <Reveal className="award">
          <figure className="award-photo">
            <img src={RECOGNITION.img} alt={RECOGNITION.imgAlt} loading="lazy" />
          </figure>
          <div className="award-body">
            <p className="label">{RECOGNITION.label}</p>
            <h3 className="award-title display">{RECOGNITION.title}</h3>
            <p className="tl-org">{RECOGNITION.org}</p>
            <p className="tl-text">{RECOGNITION.text}</p>
          </div>
        </Reveal>
      </Section>

      <Section id="skills" num="04" title="Skills">
        <dl className="skills">
          {SKILLS.map((s) => (
            <Reveal key={s.group} className="skill-row">
              <dt className="label">{s.group}</dt>
              <dd>{s.items}</dd>
            </Reveal>
          ))}
        </dl>
      </Section>
    </>
  );
}
