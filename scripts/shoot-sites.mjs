#!/usr/bin/env node
/**
 * shoot-sites.mjs — screenshots every site in src/data/websites.js, desktop
 * and phone, for the device grid on the Projects page.
 *
 *   npm run shoot                          every site
 *   npm run shoot -- lily-reese ascend     just these slugs
 *
 * Every screen is captured AFTER its animations have finished, the way a
 * visitor would see it:
 *   1. load, wait for the network to go quiet and the web fonts to arrive
 *   2. scroll ONE SCREEN AT A TIME down the stretch we keep (2,700px on
 *      desktop, 2,400px on a phone). At each stop, wait for lazy images, then
 *      wait until no time-based animation is still running, then capture
 *      that screen. Looping animations (a pulsing dot) and scroll-driven ones
 *      never "finish", so they're ignored.
 *   3. stitch the screens into one tall image.
 * Capturing screen by screen (instead of one tall capture at the top) is what
 * makes scroll-reveals, pinned scrollytelling graphics and sections the
 * browser skips while off-screen all come out as a visitor sees them. Fixed
 * bars (the nav, a social rail) are hidden after the first screen so they
 * don't repeat down the image.
 *
 * Uses the installed Google Chrome (puppeteer-core downloads no browser), and
 * the portfolio skill's to_webp.py for the final WebP.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import puppeteer from "puppeteer-core";
import { WEBSITES } from "../src/data/websites.js";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TO_WEBP = join(process.env.HOME, ".claude/skills/portfolio-site/scripts/to_webp.py");
const OUT = new URL("../public/work/sites/", import.meta.url).pathname;

const DEVICES = {
  desktop: {
    viewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
    capture: 2700,
    webp: ["--width", "960", "--max-kb", "220"],
  },
  mobile: {
    viewport: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    capture: 2400,
    webp: ["--width", "420", "--max-kb", "160"],
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Stitch the screens: paste each PNG at the scroll position it was taken at.
const STITCH = `
import json, sys
from PIL import Image
spec = json.load(open(sys.argv[1]))
s = spec["scale"]
canvas = Image.new("RGB", (spec["width"] * s, spec["height"] * s), "white")
for part in spec["parts"]:
    canvas.paste(Image.open(part["png"]).convert("RGB"), (0, round(part["y"] * s)))
canvas.save(spec["out"])
`;

async function settle(page) {
  // every time-based animation that can finish, has finished (max 12s)
  await page
    .waitForFunction(
      () =>
        document.getAnimations().every((a) => {
          if (a.playState !== "running") return true;
          if (a.timeline !== document.timeline) return true; // scroll-driven
          const t = a.effect?.getComputedTiming?.();
          return !t || t.iterations === Infinity || !Number.isFinite(t.endTime);
        }),
      { timeout: 12000, polling: 200 },
    )
    .catch(() => console.log("    (an animation was still running after 12s; capturing anyway)"));
  await sleep(500);
}

// Runs in the page: what's on screen right now, as text — every visible
// heading, paragraph and picture with its position IN THE VIEWPORT (fixed
// bars left out). Two screens with the same signature look the same.
function screenSignature() {
  const inFixed = (el) => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      if (getComputedStyle(n).position === "fixed") return true;
    }
    return false;
  };
  const items = [];
  for (const el of document.querySelectorAll("h1,h2,h3,h4,p,li,figcaption,img,svg,canvas,video")) {
    const r = el.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight || r.width < 8 || r.height < 8) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || Number(cs.opacity) < 0.1 || inFixed(el)) continue;
    const what = el.tagName === "IMG" ? el.currentSrc : (el.textContent || "").trim().slice(0, 40);
    items.push(`${el.tagName}:${Math.round(r.top / 8)}:${Math.round(r.left / 8)}:${what}`);
  }
  return { y: window.scrollY, sig: items.join("|") };
}

async function shoot(browser, site, kind, tmp) {
  const d = DEVICES[kind];
  const { width, height: vh, deviceScaleFactor: scale } = d.viewport;
  const page = await browser.newPage();
  if (d.userAgent) await page.setUserAgent(d.userAgent);
  await page.setViewport(d.viewport);
  await page.goto(site.url, { waitUntil: "networkidle2", timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);

  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const parts = [];
  let kept = 0; // how much of the strip is filled
  let last = null; // the last kept screen: { y, sig }

  for (let i = 0; kept < d.capture && i < 16; i++) {
    const want = Math.min(i * vh, Math.max(0, pageHeight - vh));
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), want);
    if (i === 1) {
      // from the second screen on, fixed bars would repeat: hide them
      await page.evaluate(() => {
        for (const el of document.querySelectorAll("body *")) {
          const cs = getComputedStyle(el);
          const bar = cs.position === "sticky" && /^(HEADER|NAV)$/.test(el.tagName);
          if (cs.position === "fixed" || bar) el.style.setProperty("visibility", "hidden", "important");
        }
      });
    }
    await page.waitForNetworkIdle({ idleTime: 400, timeout: 8000 }).catch(() => {});
    await settle(page);
    const { y, sig } = await page.evaluate(screenSignature);

    // A pinned (scrollytelling) screen looks exactly like the one before it:
    // skip it and keep scrolling until something new is on screen.
    if (last && sig === last.sig) continue;
    const png = join(tmp, `${site.slug}-${kind}-${i}.png`);
    await page.screenshot({ path: png });
    // contiguous screens sit at their true offset; after a skip, butt up
    const at = last && y - last.y <= vh ? kept - vh + (y - last.y) : kept;
    parts.push({ png, y: at });
    kept = at + vh;
    last = { y, sig };
    if (y + vh >= pageHeight) break;
  }
  await page.close();

  const total = Math.min(d.capture, kept);
  const spec = join(tmp, `${site.slug}-${kind}.json`);
  const stitched = join(tmp, `${site.slug}-${kind}.png`);
  writeFileSync(spec, JSON.stringify({ width, height: total, scale, parts, out: stitched }));
  execFileSync("python3", ["-c", STITCH, spec], { stdio: "inherit" });
  execFileSync("python3", [TO_WEBP, stitched, join(OUT, `${site.slug}-${kind}.webp`), ...d.webp], {
    stdio: "inherit",
  });
}

const only = process.argv.slice(2);
const sites = only.length ? WEBSITES.filter((s) => only.includes(s.slug)) : WEBSITES;
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "shots-"));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
try {
  for (const site of sites) {
    console.log(`${site.name} (${site.url})`);
    for (const kind of Object.keys(DEVICES)) await shoot(browser, site, kind, tmp);
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
