import { Marked } from "marked";

/* Project write-ups are plain markdown files in src/content/projects/.

   The top of each file is a short header between two --- lines, one
   `key: value` per line (title, label, intro, hero, heroAlt, tools, date,
   result, back; optional heroAspect like `2 / 1` for a taller banner than
   the usual 21 / 9, heroCredit for a photo that isn't Sam's, and pdf,
   pdfPreview, pdfPages, pdfKind for a paper or poster under the article).
   Everything under it is ordinary markdown, plus:

   - A picture on a line of its own becomes a numbered figure. Its "title"
     is the caption:   ![what the chart shows](/work/x.webp "The caption.")
   - Raw HTML passes straight through (the buttons rows use it).
   - Links to other sites open in a new tab.
   - {{10^63}} writes the number out in full: 1,000,000,... with every zero.
     It can break onto a new line after any comma, and screen readers hear
     "10 to the power of 63" instead of sixty-three zeros. */

const escapeAttr = (s = "") =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const writeOut = (source) =>
  source.replace(/\{\{10\^(\d+)\}\}/g, (_, n) => {
    const digits = (10n ** BigInt(n)).toLocaleString("en-US").replace(/,/g, ",<wbr>");
    return `<span class="big-num"><span aria-hidden="true">${digits}</span><span class="sr-only">10 to the power of ${n}</span></span>`;
  });

const inline = new Marked({ gfm: true });

const md = new Marked({
  gfm: true,
  renderer: {
    paragraph({ tokens }) {
      const parts = tokens.filter((t) => !(t.type === "text" && !t.text.trim()));
      if (parts.length === 1 && parts[0].type === "image") {
        const { href, title, text } = parts[0];
        const caption = title ? `<figcaption>${inline.parseInline(title)}</figcaption>` : "";
        return `<figure><img src="${escapeAttr(href)}" alt="${escapeAttr(text)}" loading="lazy" decoding="async" />${caption}</figure>\n`;
      }
      return `<p>${this.parser.parseInline(tokens)}</p>\n`;
    },
    link({ href, title, tokens }) {
      const external = /^https?:/.test(href) ? ' target="_blank" rel="noreferrer"' : "";
      const t = title ? ` title="${escapeAttr(title)}"` : "";
      return `<a href="${escapeAttr(href)}"${t}${external}>${this.parser.parseInline(tokens)}</a>`;
    },
  },
});

function parseHeader(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { meta: {}, body: source };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: source.slice(match[0].length) };
}

// Roughly how long the article takes to read: words at 230 a minute, plus
// about 12 seconds per figure. Pictures, HTML tags and link addresses don't count.
function readingMinutes(body) {
  const text = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{\{[^}]*\}\}/g, " ");
  const words = text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
  const figures = (body.match(/^!\[/gm) ?? []).length;
  return Math.max(1, Math.round(words / 230 + figures * 0.2));
}

// Markdown treats everything up to the next blank line after an HTML block as
// more HTML, so a paragraph typed straight under a </div> would show its **
// and [links] raw. Put the blank line back.
const separateHtmlBlocks = (body) => body.replace(/^(\s*<\/div>)[ \t]*\r?\n(?=[ \t]*\S)/gm, "$1\n\n");

export function parseArticle(source) {
  const { meta, body: raw } = parseHeader(source);
  const body = separateHtmlBlocks(raw);
  const html = md
    .parse(writeOut(body))
    // an <a id="..."></a> line just above a heading becomes that heading's id,
    // so it doesn't leave an empty paragraph (and its margin) behind
    .replace(/<p><a id="([^"]+)"><\/a><\/p>\s*<h([2-4])>/g, '<h$2 id="$1">')
    // wide tables scroll sideways on a phone instead of pushing the page out
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, "</table></div>");
  const [backHref, backLabel] = (meta.back ?? "").split("|").map((s) => s.trim());
  return {
    meta,
    html,
    minutes: readingMinutes(body),
    back: backHref ? { href: backHref, label: backLabel || "Back" } : null,
  };
}
