---
title: The retreat of the Mer de Glace
label: Remote sensing · HC 441
intro: For an Honors College class on changing landscapes, I used 35 years of Landsat satellite images to measure how much snow and ice has disappeared from around the Mer de Glace, the biggest glacier in the French Alps. The final product is a research poster, which you can find at the bottom of this page!
tools: ArcGIS Online, Landsat 5, 7 and 8
date: Winter 2026
result: 29% less snow and ice than in 1990
pdf: /papers/mer-de-glace-poster.pdf
pdfPreview: /papers/mer-de-glace-poster.webp
pdfKind: poster
hero: /work/mer-de-glace/banner.webp
heroAlt: The Mer de Glace in winter: a snow-covered river of ice winding up a deep valley toward cloud-wrapped peaks, with gondola cabins on their cables in the foreground.
heroAspect: 2 / 1
heroCredit: Photo: Montenvers – Mer de Glace (Compagnie du Mont-Blanc)
back: /projects/ | All projects
---

## The question

The Mer de Glace, or "sea of ice" in French, is one of the world's most famous glaciers. It flows north off of Mont Blanc toward Chamonix through the stunning French Alps, but it has been thinning for decades. Glaciologists have measured this thinning for years, and between 1979–94 and 2000–08 they found that its thinning sped up sharply. Two glaciologists, [Berthier and Vincent (2012)](https://doi.org/10.3189/2012JoG11J083), traced about a third of the speed-up to more melting at the surface, mainly from a warming atmosphere, and two-thirds to less ice flowing down from higher up. In the exceptionally warm 2021/22 season, glaciers across the Mont Blanc massif thinned along their entire height, even high up where they used to hold steady ([Berthier, Vincent and Six, 2023](https://doi.org/10.1017/jog.2023.100)).

While these studies are far more advanced than my own, they each measure thinning with precise elevation surveys. I wanted to know how much of the change you can see from orbit with free satellite images, so my question was: **how much has the snow and ice around the Mer de Glace shrunk from 1990 to today?**

![Map of France, Switzerland and northern Italy with a pin on the Mont Blanc massif, on the French side of the border with Italy, between Lyon and Turin.](/work/mer-de-glace/locator.webp "The Mer de Glace sits on the French side of the Mont Blanc massif, on the border with Italy. Basemap: Esri, HERE, Garmin, FAO, NOAA, USGS.")

## How I measured it

I used images from three satellites in NASA's Landsat program (Landsat 5, 7 and 8), which see the ground in 30 m pixels: one each from 1990, 2000, 2010 and 2025, all taken between late July and late August so that seasonal snow changes as little as possible from year to year. In ArcGIS Online I combined each image's bands, scaled them to surface reflectance and clipped them to the area around the glacier.

![A false-colour satellite image of the Mont Blanc massif: forests and meadows red, snowfields white, and grey-blue glaciers winding between dark ridges. A dashed orange line outlines the Mer de Glace in the middle.](/work/mer-de-glace/outlined.webp "The Mer de Glace (outlined) in false colour, as it appeared on my poster. Plants show up red, snow white, and the glaciers grey-blue.")

To pick out snow and ice I used the Normalized Difference Snow Index (Dozier, 1989). Snow and ice reflect plenty of green light but absorb shortwave infrared, and very little else on the ground does both, so

**NDSI = (green − shortwave infrared) ÷ (green + shortwave infrared)**

comes out close to 1 for snow and ice and below 0 for rock, forest and town. I classified every pixel above 0.4 as snow or ice, counted them, and multiplied by 900 m², the patch of ground one pixel covers. That gives one area for each year.

## What I found

Click through my four maps to watch the change from one decade to the next:

<div data-widget="maps"></div>

The snow and ice area fell from **61.1 km²** in 1990 to **43.6 km²** in 2025, a drop of 29%. It wasn't a straight line: 2000 measured higher than 1990, at 75.9 km², before falling back to 63.6 km² in 2010. Most of the loss came after 2010, when almost a third of what was left disappeared. The numbers are noisy, but their direction matches the thinning measured in the studies above.

To put any two years side by side, here are the same four Landsat images again, redrawn on one shared grid with a single colour scale. Drag across it to wipe between them:

<div data-widget="slider"></div>

In 1990 the glacier's lower tongue, the stretch that runs down toward Chamonix, reads as solid ice. By 2025 most of it doesn't. The glacier is still there, but that stretch is now covered in rock and dirt that the snow index can't see through, and the snowfields above it have pulled back up the mountain.

## What it can't tell you

Satellite images and a snow index turn out to be a powerful way to track a glacier across decades from the other side of the world. But this was a first pass, and it has real limits:

- **It measures the region, not the glacier.** The counts include every patch of snow and ice in the area around the Mer de Glace, not just the glacier itself, so they show how the region's ice is changing rather than the glacier's exact extent. Snow left over from winter counts too, so a snowy year or a slightly earlier date can push a year up.
- **One day per decade.** Four images show the direction of change, not a trend you could fit a line to.
- **Area isn't volume.** The Mer de Glace has been thinning fast, and a map of where the ice is can't see how thick it is.

## What I'd do next

I wrote these up as a follow-up proposal for the class. The next version would use an image from every summer between 1990 and 2025 instead of one per decade, mask the analysis to the outline of the Mer de Glace so it measures the glacier itself, add satellite elevation data to measure thinning and the volume of ice lost, and line all of that up against local temperature and precipitation records to see how closely the retreat tracks the climate.

Thanks to Dr. Kirsten Rahilly for her help and guidance throughout this project.

## Sources

- Berthier, E., Arnaud, Y., Baratoux, D., Vincent, C., & Rémy, F. (2004). Recent rapid thinning of the "Mer de Glace" glacier derived from satellite optical images. *Geophysical Research Letters*, 31, L17401. [doi:10.1029/2004GL020706](https://doi.org/10.1029/2004GL020706)
- Berthier, E., & Vincent, C. (2012). Relative contribution of surface mass-balance and ice-flux changes to the accelerated thinning of Mer de Glace, French Alps, over 1979–2008. *Journal of Glaciology*, 58(209), 501–512. [doi:10.3189/2012JoG11J083](https://doi.org/10.3189/2012JoG11J083)
- Berthier, E., Vincent, C., & Six, D. (2023). Exceptional thinning through the entire altitudinal range of Mont-Blanc glaciers during the 2021/22 mass balance year. *Journal of Glaciology*. [doi:10.1017/jog.2023.100](https://doi.org/10.1017/jog.2023.100)
- Dozier, J. (1989). Spectral signature of alpine snow cover from the Landsat Thematic Mapper. *Remote Sensing of Environment*, 28, 9–22.
- Vincent, C., Harter, M., Gilbert, A., Berthier, E., & Six, D. (2014). Future fluctuations of Mer de Glace, French Alps, assessed using a parameterized model calibrated with past thickness changes. *Annals of Glaciology*, 55(66), 15–24.
