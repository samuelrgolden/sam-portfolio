import Icon from "../components/Icons.jsx";
import PageHead from "../components/PageHead.jsx";
import Reveal from "../components/Reveal.jsx";
import { SITE } from "../data/site.js";

/* Resume: just the resume. The page shows a crisp image of the PDF (phones
   handle that far better than an embedded PDF), with the real file one click
   away. To update it: replace public/SamGolden-Resume.pdf and re-render
   public/resume/resume-1.webp (see README). */
export default function ResumePage() {
  return (
    <>
      <PageHead label={`Updated ${SITE.resumeUpdated}`} title="Resume">
        <a href={SITE.resumePdf} className="pill" download>
          <Icon name="download" />
          Download PDF
        </a>
        <a href={SITE.resumePdf} className="pill ghost" target="_blank" rel="noreferrer">
          Open in a new tab
          <Icon name="arrowUpRight" />
        </a>
      </PageHead>

      <section className="resume-wrap shell">
        <Reveal>
          <a href={SITE.resumePdf} target="_blank" rel="noreferrer" className="resume-sheet" aria-label="Open the resume PDF">
            <img src={SITE.resumeImage} alt="Sam Golden's one-page resume" width="1656" height="2342" />
          </a>
        </Reveal>
      </section>
    </>
  );
}
