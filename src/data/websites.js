/* ============================================================================
 * WEBSITES I'VE BUILT — the "Websites" filter on the Projects page (they
 * also follow the project cards under "All")
 * ----------------------------------------------------------------------------
 * One object per site. Clicking a tile opens `url` in a new tab.
 *
 *   name     shown in the caption under the devices (set in capitals)
 *   status   the word after the dot: Live, Launching soon, Mockup...
 *   url      where the tile goes, and what gets screenshotted
 *
 * The screenshots live in public/work/sites/<slug>-desktop.webp and
 * <slug>-mobile.webp. To retake them all (after each page's animations
 * have finished):   npm run shoot
 *
 * Keep the quotes and the commas. Undo fixes a blank page.
 * ========================================================================== */

export const WEBSITES = [
  { slug: "jr-drywall", name: "JR Drywall & Painting", status: "Live", url: "https://jrdrywallconstructionllc.com/" },
  // waytogopainting.com still shows the old site until the domain moves over
  { slug: "way-to-go", name: "Way To Go Painting", status: "Launching soon", url: "https://waytogo-mockup.netlify.app/" },
  { slug: "lily-reese", name: "Lily Reese", status: "Live", url: "https://lily-reese.netlify.app/" },
  { slug: "maurice-lichaa", name: "Maurice Lichaa", status: "Live", url: "https://mo-lichaa.netlify.app/" },
  { slug: "ascend", name: "Ascend Magazine", status: "Mockup", url: "https://ascend-preview-001.netlify.app/" },
  { slug: "darby-winter", name: "Darby Winter Photo", status: "Mockup", url: "https://darbywinter.netlify.app/" },
  { slug: "oregon-energy-grid", name: "Oregon Energy Grid", status: "Live", url: "https://oregonenergygrid.netlify.app/" },
].map((s) => ({
  ...s,
  domain: s.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
  desktop: `/work/sites/${s.slug}-desktop.webp`,
  mobile: `/work/sites/${s.slug}-mobile.webp`,
}));
