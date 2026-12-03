import { mount } from "../boot.jsx";
import CompareSlider from "../components/CompareSlider.jsx";
import MapStepper from "../components/MapStepper.jsx";
import source from "../content/projects/mer-de-glace.md?raw";
import { parseArticle } from "../lib/article.js";
import ArticlePage from "../views/ArticlePage.jsx";

/* The two live figures in the write-up. Each sits wherever the .md file has
   <div data-widget="maps"></div> or <div data-widget="slider"></div>.
   The pictures are made by scripts/figures/mer_de_glace.py.
   Keep the quotes and the commas. */

// My four maps from the poster, one at a time: click Next (or a year) to step through
const MAPS = {
  ratio: "1000 / 1071",
  items: [
    { year: "1990", value: "61.1 km²", label: "Landsat 5 · 9 Aug 1990", note: "67,889 pixels classified as snow or ice", src: "/work/mer-de-glace/step-1990.webp", alt: "My NDSI map of the Mer de Glace area on 9 August 1990, with the glacier's tongue and the snowfields around it in blue and green" },
    { year: "2000", value: "75.9 km²", label: "Landsat 7 · 28 Aug 2000", note: "84,297 pixels classified as snow or ice", src: "/work/mer-de-glace/step-2000.webp", alt: "My NDSI map of the Mer de Glace area on 28 August 2000, with wide blue snowfields" },
    { year: "2010", value: "63.6 km²", label: "Landsat 5 · 31 Jul 2010", note: "70,632 pixels classified as snow or ice", src: "/work/mer-de-glace/step-2010.webp", alt: "My NDSI map of the Mer de Glace area on 31 July 2010" },
    { year: "2025", value: "43.6 km²", label: "Landsat 8 · 25 Aug 2025", note: "48,442 pixels classified as snow or ice", src: "/work/mer-de-glace/step-2025.webp", alt: "My NDSI map of the Mer de Glace area on 25 August 2025, with far less blue on the lower glacier and the slopes around it" },
  ],
  caption:
    "My four snow-index maps from ArcGIS Online, brought to one scale and lined up so that only the ice changes as you click through. Blue is snow and ice, orange is everything else; each map keeps its own colour stretch from ArcGIS. Each area is the number of pixels above 0.4 times 900 m².",
};

// The drag-to-compare picture
const SLIDER = {
  frames: [
    { key: "1990", label: "9 Aug 1990", src: "/work/mer-de-glace/ndsi-1990.webp", alt: "Snow-index image of the Mer de Glace area on 9 August 1990: the glacier's tongue and the snowfields above it read deep blue" },
    { key: "2000", label: "28 Aug 2000", src: "/work/mer-de-glace/ndsi-2000.webp", alt: "Snow-index image of the Mer de Glace area on 28 August 2000" },
    { key: "2010", label: "31 Jul 2010", src: "/work/mer-de-glace/ndsi-2010.webp", alt: "Snow-index image of the Mer de Glace area on 31 July 2010" },
    { key: "2025", label: "25 Aug 2025", src: "/work/mer-de-glace/ndsi-2025.webp", alt: "Snow-index image of the Mer de Glace area on 25 August 2025: the lower glacier tongue no longer reads blue and the snowfields have shrunk back" },
  ],
  start: ["1990", "2025"],
  marks: [
    { text: "← Mer de Glace", x: 43, y: 29 },
    { text: "← Chamonix", x: 1.5, y: 23.5 },
  ],
  scale: { label: "2 km", width: (2 / 12) * 100 }, // the picture is 12 km across
  legend: {
    low: "−1 · rock, forest, town",
    high: "snow and ice · 1",
    // the same colours as RAMP in scripts/figures/mer_de_glace.py
    gradient:
      "linear-gradient(to right, #d9480f 0%, #f59f00 35%, #fcc419 50%, #94d82d 60%, #20c997 70%, #1c7ed6 85%, #0b2f6b 100%)",
  },
  caption:
    "Drag across the picture, or pick two years underneath. Each is the snow index for one summer Landsat image, redrawn from the same scenes on one shared 30 m grid, so the years line up exactly.",
};

const WIDGETS = {
  maps: <MapStepper {...MAPS} />,
  slider: <CompareSlider {...SLIDER} />,
};

const article = parseArticle(source);
mount("projects", () => <ArticlePage article={article} widgets={WIDGETS} />);
