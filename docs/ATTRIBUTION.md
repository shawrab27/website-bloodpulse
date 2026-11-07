# Geographic Dataset Attribution & Licensing

This project utilizes open boundary datasets for the visual representation of Bangladesh and its 64 administrative districts in Scene 7 (Nationwide Blood Network).

---

## 1. National Outline Boundary (ADM0)

- **Dataset**: geoBoundaries ADM0 — Bangladesh Country Boundary (`BGD-ADM0-71232402`)
- **Data Source**: geoBoundaries (William & Mary geoLab) & Wikimedia Commons
- **Source Link**: [geoBoundaries gbOpen BGD ADM0](https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM0/)
- **Release Data**: `https://github.com/wmgeolab/geoBoundaries/raw/9469f09/releaseData/gbOpen/BGD/ADM0/geoBoundaries-BGD-ADM0.geojson`
- **License**: **CC0 1.0 Universal (CC0 1.0) Public Domain Dedication**
- **License Notice**: To the extent possible under law, the persons who associated CC0 with geoBoundaries ADM0 have dedicated all copyright and related and neighboring rights to the public domain worldwide. This work is distributed without any warranty.
- **Modifications**: Projected to SVG 1000 × 1200 coordinate space using an Equirectangular projection with standard parallel at 24.0° N. Simplified using the Douglas-Peucker algorithm ($\epsilon = 0.8\text{px}$) to optimize file size to $\le 15\text{ KB}$ while retaining all major coastal islands and accurate territorial geometry.

---

## 2. District Boundaries & Coordinates (ADM2)

- **Dataset**: geoBoundaries ADM2 — Bangladesh District Boundaries (`BGD-ADM2-16705992`, 64 Administrative Units)
- **Data Source**: Bangladesh Bureau of Statistics (BBS) & United Nations Office for the Coordination of Humanitarian Affairs Regional Office for Asia and the Pacific (OCHA ROAP) via geoBoundaries
- **Source Link**: [geoBoundaries gbOpen BGD ADM2](https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM2/)
- **Humanitarian Data Exchange (HDX)**: [HDX Administrative Boundaries of Bangladesh](https://data.humdata.org/dataset/administrative-boundaries-of-bangladesh-as-of-2015)
- **Release Data**: `https://github.com/wmgeolab/geoBoundaries/raw/9469f09/releaseData/gbOpen/BGD/ADM2/geoBoundaries-BGD-ADM2_simplified.geojson`
- **License**: **Creative Commons Attribution 3.0 Intergovernmental Organisations (CC BY 3.0 IGO)**
- **License Details**: [https://creativecommons.org/licenses/by/3.0/igo/](https://creativecommons.org/licenses/by/3.0/igo/)
- **Modifications**: Planar polygon centroids calculated from district outer boundaries and projected to normalized $[0..1]$ coordinate space relative to the $1000 \times 1200$ national map viewBox. District boundary polygons projected to identical $1000 \times 1200$ coordinate space and simplified via the Douglas-Peucker algorithm ($\epsilon = 1.6\text{px}$) into 64 distinct `<path>` elements (`src/assets/geo/districts.svg`, $\le 90\text{ KB}$ raw) for programmatic highlighting and styling from outside. District names harmonized with modern official BBS transliterations (e.g., Chattogram, Bogura, Jashore, Cumilla) and matched with verified Bengali script names (`nameBn`).
