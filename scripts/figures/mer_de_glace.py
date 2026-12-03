"""Pictures for the Mer de Glace write-up (HC 441, Changing Landscapes).

Sam's final output for the project is the research poster, saved in the site
as public/papers/mer-de-glace-poster.pdf. Its numbers (NDSI > 0.4, pixels x
900 m2): 67,889 px = 61.10 km2 in 1990, 84,297 = 75.86 in 2000, 70,632 =
63.57 in 2010, 48,442 = 43.60 in 2025.

1. step-<year>.webp: Sam's own four ArcGIS NDSI maps from the poster, for the
   click-through viewer. Cut from the full-size exports in
   ~/Documents/Undergrad/HC 441/Pics, brought to one map scale (each layout's
   own 1:69,216 to 1:74,255), lined up by phase correlation on their edges and
   cropped to the snow-index picture they all share, so clicking from year to
   year only changes the ice. His own colours are kept. (No titles: the 2025
   one says Aug 08, but the scene ID, LC08_..._20250825, says 25 August 2025.)
2. locator.webp: his locator map, cut the same way.
3. outlined.webp: the false-colour image with the Mer de Glace outlined, cut
   out of the poster itself (the outline only exists there).
4. ndsi-<year>.webp: the compare slider's frames. NDSI is
   (green - SWIR1) / (green + SWIR1) on surface reflectance, recomputed here
   from the same Landsat Collection 2 scenes, all cut from one 12 km square on
   the shared 30 m UTM 32N grid so the years line up exactly when you drag
   between them (Sam's maps are each at a slightly different scale). One fixed
   colour scale (-1 to 1) for every year.
5. ../../papers/mer-de-glace-poster.webp: the poster's picture for phones.

The raw bands live in ~/Documents/Undergrad/HC 441 (iCloud may have evicted
them: `brctl download <file>` brings one back). Needs pdftoppm (poppler).

    python scripts/figures/mer_de_glace.py public/work/mer-de-glace
"""

import glob
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import tifffile
from matplotlib.colors import LinearSegmentedColormap
from PIL import Image
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
HC = Path.home() / "Documents/Undergrad/HC 441"
PICS = HC / "Pics"
POSTER = Path("public/papers/mer-de-glace-poster.pdf")

# ---- Sam's maps: file, the inside of its black frame (left, top, right,
# bottom), and the scale printed on it
BIG = (120, 238, 3385, 4185)  # the 3508 x 4961 exports all share one layout
MAPS = {
    1990: ("x_____xQyB4r0xlDa4HqGloCnaaOA..x_____x_ags_0a6b2ab4-1781-11f1-8601-0eaa62450909.jpg", BIG, 69_216),
    2000: ("The Mer de Glace, Chamonix France, Aug 28 2000.jpg", BIG, 71_375),
    2010: ("The Mer de Glace, Chamonix France, Jul 31 2010.jpg", (40, 78, 1082, 1338), 71_375),
    2025: ("The Mer de Glace, Aug 08, 2025.jpg", BIG, 74_255),
}
REF_YEAR = 2000  # the others are lined up to this one
STEP_PX = 1000
LOCATOR = ("x_____xlfVDae0JOp-HQ5NFayN9Lg..x_____x_ags_a443c379-1747-11f1-b023-0affcc3bf7ef.jpg",
           (152, 227, 3148, 2098))
OUTLINED_AT_200DPI = (3256, 1743, 4465, 3161)  # where the outlined image sits on the poster

# ---- the slider: year -> (folder glob, green band, SWIR1 band). Landsat 5 and 7
# call them B2/B5, Landsat 8 calls them B3/B6.
SCENES = {
    1990: ("L5_Aug081990", "B2", "B5"),  # LT05 195/028, 9 Aug 1990
    2000: ("Landsat7*", "B2", "B5"),  # LE07 195/028, 28 Aug 2000
    2010: ("Landsat5 July*", "B2", "B5"),  # LT05 195/028, 31 Jul 2010
    2025: ("Landsat8,*", "B3", "B6"),  # LC08 195/028, 25 Aug 2025
}
# The 12 km square, in UTM zone 32N metres: Chamonix on the left edge, the
# Mer de Glace's snout near the top, the Geant icefall at the bottom.
CENTRE_X, CENTRE_Y, HALF = 340_800, 5_084_800, 6_000
PIXEL = 30
OUT_PX = 1200  # 400 Landsat pixels, smoothed up 3x for sharp screens

# Close to the blue-green-yellow-orange ramp Sam used in ArcGIS: snow and ice
# (near 1) navy, bare rock, forest and town (below 0) orange. The same stops
# are the slider's legend gradient in src/pages/mer-de-glace.jsx; keep them in step.
RAMP = [
    (0.00, "#d9480f"),
    (0.35, "#f59f00"),
    (0.50, "#fcc419"),
    (0.60, "#94d82d"),
    (0.70, "#20c997"),
    (0.85, "#1c7ed6"),
    (1.00, "#0b2f6b"),
]
CMAP = LinearSegmentedColormap.from_list("ndsi", RAMP)


def save(img: Image.Image, path: Path, width: int, quality: int = 82):
    if img.width > width:
        img = img.resize((width, round(width * img.height / img.width)), Image.LANCZOS)
    img.save(path, "WEBP", quality=quality, method=6)
    print(f"  {path}  {img.width}x{img.height}")


def _ndsi_box(img: Image.Image):
    """The snow-index picture inside a map: its strongly coloured pixels."""
    hsv = np.asarray(img.convert("HSV"), dtype=float) / 255
    mask = (hsv[..., 1] > 0.45) & (hsv[..., 2] > 0.25)
    rows = np.where(mask.mean(axis=1) > 0.5)[0]
    cols = np.where(mask.mean(axis=0) > 0.5)[0]
    return cols.min(), rows.min(), cols.max() + 1, rows.max() + 1


def _edges(img: Image.Image, shrink: int) -> np.ndarray:
    g = np.asarray(img.convert("L").resize((img.width // shrink, img.height // shrink)), dtype=float)
    return np.hypot(ndimage.sobel(g, 1), ndimage.sobel(g, 0))


def sams_maps(out: Path):
    ref_w = BIG[2] - BIG[0]
    scaled = {}
    for year, (name, box, scale) in MAPS.items():
        img = Image.open(PICS / name).convert("RGB").crop(box)
        w = round(ref_w * scale / MAPS[REF_YEAR][2])  # same metres per pixel for every year
        scaled[year] = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)

    # where each map sits relative to the reference one: phase correlation on
    # edge images at a quarter size, so each offset is good to about 4 px
    shrink = 4
    h = max(i.height for i in scaled.values()) // shrink + 64
    w = max(i.width for i in scaled.values()) // shrink + 64

    def spectrum(img):
        e = _edges(img, shrink)
        padded = np.zeros((h, w))
        padded[: e.shape[0], : e.shape[1]] = e - e.mean()
        return np.fft.fft2(padded)

    ref = spectrum(scaled[REF_YEAR])
    offset, boxes = {}, {}
    for year, img in scaled.items():
        cross = ref * np.conj(spectrum(img))
        corr = np.real(np.fft.ifft2(cross / (np.abs(cross) + 1e-9)))
        dy, dx = np.unravel_index(np.argmax(corr), corr.shape)
        dy, dx = (dy - h if dy > h // 2 else dy), (dx - w if dx > w // 2 else dx)
        offset[year] = (dx * shrink, dy * shrink)
        l, t, r, b = _ndsi_box(img)
        boxes[year] = (l + dx * shrink, t + dy * shrink, r + dx * shrink, b + dy * shrink)

    # the part of the snow-index picture every map shares, less a 1% margin
    left, top = max(b[0] for b in boxes.values()), max(b[1] for b in boxes.values())
    right, bottom = min(b[2] for b in boxes.values()), min(b[3] for b in boxes.values())
    m = round(0.01 * (right - left))
    left, top, right, bottom = left + m, top + m, right - m, bottom - m
    for year, img in scaled.items():
        ox, oy = offset[year]
        print(f"  {year}: offset {ox:+d}, {oy:+d} px", end="")
        save(img.crop((left - ox, top - oy, right - ox, bottom - oy)), out / f"step-{year}.webp", STEP_PX)

    name, box = LOCATOR
    save(Image.open(PICS / name).convert("RGB").crop(box), out / "locator.webp", 1400)


def from_poster(out: Path):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["pdftoppm", "-r", "200", "-png", "-singlefile", str(POSTER), f"{tmp}/p"], check=True)
        page = Image.open(f"{tmp}/p.png").convert("RGB")
    save(page.crop(OUTLINED_AT_200DPI), out / "outlined.webp", 1200, quality=84)
    save(page, POSTER.with_suffix(".webp"), 1600, quality=80)


def read_band(folder: str, band: str):
    """A band's pixels, plus its upper-left corner in UTM metres."""
    path = glob.glob(str(HC / folder / f"*_SR_{band}.TIF"))[0]
    with tifffile.TiffFile(path) as tif:
        page = tif.pages[0]
        tie = page.tags["ModelTiepointTag"].value
        dn = page.asarray()
    return dn, tie[3], tie[4]


def ndsi(year: int) -> np.ndarray:
    folder, g_band, s_band = SCENES[year]
    green, x0, y0 = read_band(folder, g_band)
    swir, *_ = read_band(folder, s_band)
    col = round((CENTRE_X - HALF - x0) / PIXEL)
    row = round((y0 - (CENTRE_Y + HALF)) / PIXEL)
    n = 2 * HALF // PIXEL
    g = green[row : row + n, col : col + n].astype(np.float64)
    s = swir[row : row + n, col : col + n].astype(np.float64)
    fill = (g == 0) | (s == 0)
    g, s = g * 2.75e-5 - 0.2, s * 2.75e-5 - 0.2  # Collection 2 scale and offset
    with np.errstate(divide="ignore", invalid="ignore"):
        out = np.clip((g - s) / (g + s), -1, 1)
    bad = fill | ~np.isfinite(out)
    if bad.any():  # a handful of fill pixels: borrow their neighbours' values
        out[bad] = ndimage.median_filter(np.where(bad, 0, out), size=3)[bad]
    return out


def slider_frames(out: Path):
    for year in SCENES:
        nd = ndsi(year)
        big = np.clip(ndimage.zoom(nd, OUT_PX / nd.shape[0], order=3), -1, 1)
        rgb = (CMAP((big + 1) / 2)[..., :3] * 255).astype(np.uint8)
        save(Image.fromarray(rgb), out / f"ndsi-{year}.webp", OUT_PX, quality=84)


if __name__ == "__main__":
    target = Path(sys.argv[1] if len(sys.argv) > 1 else "public/work/mer-de-glace")
    target.mkdir(parents=True, exist_ok=True)
    sams_maps(target)
    from_poster(target)
    slider_frames(target)
