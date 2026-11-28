#!/usr/bin/env node
/**
 * check-responsive.mjs — enforces the non-negotiable responsive rules at the
 * source level. Zero dependencies; runs in about a second.
 *
 *   npm run check
 *
 * These rules came out of a real bug: a site built with px values and a fixed
 * root font looks correct at 1280px and strands a small layout in the middle
 * of a 2560px display. Everything scales in lockstep only if EVERY length is
 * in rem and the root font itself is fluid.
 *
 * What this catches (source level):
 *   1. px lengths >= 3px in CSS or in Tailwind arbitrary values
 *   2. a container capped in px  (max-w-[1440px])
 *   3. a missing or wrong fluid-root clamp
 *   4. --shell / --edge / --nav-h declared in px
 *
 * What it CANNOT catch — check these in a browser at 390 / 1280 / 1920 / 2560:
 *   • horizontal overflow
 *   • a .screen section whose content exceeds the viewport
 *   • type that collapses or collides at a given width
 * The script prints that checklist at the end.
 *
 * 1px and 2px are allowed: a hairline rule and a 2px underline should stay
 * crisp rather than scale into a slab.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";

const ROOT = process.cwd();
const SRC = join(ROOT, "src");
const EXTS = new Set([".jsx", ".js", ".css", ".html"]);

const problems = [];
const note = (file, line, rule, text) =>
  problems.push({ file: relative(ROOT, file), line, rule, text: text.trim().slice(0, 120) });

function walk(dir) {
  let out = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name.startsWith(".")) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out = out.concat(walk(full));
    else if (EXTS.has(extname(full))) out.push(full);
  }
  return out;
}

// A px length of 3 or more. Captures both `font-size: 14px` and `text-[14px]`.
const PX = /(?<![\w.])(\d+(?:\.\d+)?)px\b/g;
const MAXW_PX = /max-w-\[[^\]]*\d+px[^\]]*\]/;

/* Blank out comments before scanning, preserving line numbers and offsets, so
   prose that merely mentions "1536px" is not reported as a violation. This
   file talks about px constantly; without it the checker flags its own docs. */
function stripComments(src) {
  const blank = (m) => m.replace(/[^\n]/g, " ");
  return src
    .replace(/\/\*[\s\S]*?\*\//g, blank) // /* … */ and JSX {/* … */}
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + " ".repeat(m.length - p1.length)) // // … but not https://
    .replace(/<!--[\s\S]*?-->/g, blank); // HTML comments
}

/* px values that are correct and must stay px. */
function allowed(line, value) {
  // 9999px is the "fully round" / "effectively infinite" idiom
  if (value === 9999) return true;
  // IntersectionObserver rootMargin only accepts px and %, never rem
  if (/rootMargin/.test(line)) return true;
  // focus-ring offset and outline width should stay crisp, not scale
  if (/outline-offset|outline-width/.test(line)) return true;
  return false;
}

const files = [join(ROOT, "index.html"), ...walk(SRC)];

for (const file of files) {
  let raw;
  try {
    raw = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  const src = stripComments(raw);
  const rawLines = raw.split("\n");

  src.split("\n").forEach((line, i) => {
    const n = i + 1;

    // media queries legitimately use px or rem against the INITIAL font size
    if (/^\s*@media/.test(line)) return;
    // svg geometry attributes are unitless user space, not CSS lengths
    if (/\b(viewBox|strokeWidth|stroke-width)\b/.test(line)) return;

    if (MAXW_PX.test(line)) {
      note(file, n, "container capped in px — use max-w-[90rem] or var(--shell)", rawLines[i]);
    }

    for (const m of line.matchAll(PX)) {
      const value = parseFloat(m[1]);
      if (value < 3) continue; // hairlines and 2px underlines are fine
      if (allowed(line, value)) continue;
      note(file, n, `${m[0]} — convert to rem (${(value / 16).toFixed(4)}rem)`, rawLines[i]);
    }
  });
}

// ---- token-level checks in index.css ----
let css = "";
try {
  css = readFileSync(join(SRC, "index.css"), "utf8");
} catch {
  problems.push({ file: "src/index.css", line: 0, rule: "missing", text: "" });
}

if (css && !/font-size:\s*clamp\([^)]*1\.5rem\s*\)/.test(css)) {
  problems.push({
    file: "src/index.css",
    line: 0,
    rule: "no fluid root font with a 1.5rem ceiling — expected html { font-size: clamp(1rem, 0.25rem + 0.78125vw, 1.5rem) }",
    text: "",
  });
}
if (css && /--shell:\s*[\d.]+px/.test(css)) {
  problems.push({ file: "src/index.css", line: 0, rule: "--shell declared in px — use rem (90rem)", text: "" });
}

// ---- report ----
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const DIM = "\x1b[2m";
const OFF = "\x1b[0m";

if (problems.length) {
  console.error(`${RED}✗ ${problems.length} responsive-rule violation(s)${OFF}\n`);
  for (const p of problems) {
    console.error(`  ${p.file}${p.line ? `:${p.line}` : ""}`);
    console.error(`    ${p.rule}`);
    if (p.text) console.error(`    ${DIM}${p.text}${OFF}`);
  }
  console.error("");
} else {
  console.log(`${GREEN}✓ source-level responsive rules pass${OFF}\n`);
}

console.log(`${DIM}Still to verify in a browser — the script cannot see layout:${OFF}`);
console.log(`  390px   nav collapses to the hamburger, columns stack, no horizontal scroll`);
console.log(`  1280px  the reference width — every section one screen, nothing clipped`);
console.log(`  1920px  container caps, gutters still look intentional`);
console.log(`  2560px  root font at 1.5rem — the whole design scaled, not stranded small`);
console.log(`${DIM}  and at each: document.documentElement.scrollWidth === innerWidth,${OFF}`);
console.log(`${DIM}  and no .screen section with scrollHeight > offsetHeight.${OFF}\n`);

process.exit(problems.length ? 1 : 0);
