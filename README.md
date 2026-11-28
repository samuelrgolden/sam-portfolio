# Sam Golden — professional site (v2)

A simple, white, multi-page site: Home, Projects, Experience and Resume.
Georgia for headlines, Inter for text, black and white throughout, so the
photos and project figures carry the colour. Photography is no longer part of
this site; it will get its own.

Borrowed from the Darby Winter build: the round menu button and the black
full-screen menu that grows out of it, the black pills, the social rail pinned
to the right edge, and the plain contact footer.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173 (or the next free port)
npm run build    # production build to dist/
npm run check    # responsive rules: no px lengths, fluid root, rem container
```

## Where the words live

Every piece of text is in `src/data/`. Edit between the quotes, keep the
quotes and the comma after each item. If a save blanks the page, one of those
got deleted; undo fixes it.

| What | File |
| --- | --- |
| Name, opening line, email, footer line, menu links, social links | `src/data/site.js` |
| The "Now" strip on the home page | `NOW` in `src/data/site.js` |
| Every project (and which three are featured) | `src/data/projects.js` |
| Jobs, education, the 3MT card, skills | `src/data/experience.js` |

- **Feature a different project:** give it `featured: 1`, `2` or `3` and
  remove that number from the old one. Featured projects need an `img`.
- **Add Instagram:** paste the URL into the empty `href` for Instagram in
  `SOCIALS`. Links with an empty href are hidden everywhere.
- **Home page experience** shows only entries with `highlight: true`; the rest
  go on the "Earlier" line.

## Pages

One HTML file per page, no router (`vite.config.js` lists them):

```
index.html              → src/pages/home.jsx        → src/views/Home.jsx
projects/index.html     → src/pages/projects.jsx    → src/views/ProjectsPage.jsx
experience/index.html   → src/pages/experience.jsx  → src/views/ExperiencePage.jsx
resume/index.html       → src/pages/resume.jsx      → src/views/ResumePage.jsx
```

## Updating the resume

1. Replace `public/SamGolden-Resume.pdf`.
2. Re-render the page image:
   `pdftoppm -r 200 -png public/SamGolden-Resume.pdf /tmp/page`, then convert
   `/tmp/page-1.png` to `public/resume/resume-1.webp` (about 1650 px wide).
3. Change `resumeUpdated` in `src/data/site.js`.

## Images

All self-hosted WebP in `public/`. Originals of the portraits live in
`~/Documents/Personal/Headshots/`. The round portrait is a square crop of
`DSC05017.jpg`; the 3MT photo is `IMG_7263.jpg`.

## Deploy

Netlify builds `main` with `npm run build` and publishes `dist`
(`netlify.toml`). v2 was built on the `v2` branch; merge it into `main` and
push to go live.

The v1 site (with the photography gallery and the Sanity CMS experiment) is in
git history, and its last uncommitted changes are in `git stash list`.

Note: this repo sits in iCloud-synced `~/Documents` on a nearly full disk, so
iCloud may offload files. If `git` or `vite build` hangs, run
`brctl download .` first.
