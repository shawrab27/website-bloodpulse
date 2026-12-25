# Geographic Dataset Attribution & Licensing

This project uses open official administrative boundary datasets for Bangladesh (country outline, 64 districts, and 507 upazilas / city corporations).

---

## Primary Dataset: HDX COD-AB Bangladesh (BBS)

- **Dataset**: Bangladesh — Subnational Administrative Boundaries (`cod-ab-bgd`)
- **Administrative Levels Used**:
  - **ADM0**: Country outline (Bangladesh) -> `src/assets/geo/bangladesh.svg`
  - **ADM2**: 64 Districts (Zilas) -> `src/assets/geo/districts.svg` and `src/config/districts.js`
  - **ADM3**: 507 Upazilas / City Corporations -> lazy-loaded per district from `public/geo/districts/<district-id>.json`
- **Data Source**: Bangladesh Bureau of Statistics (BBS), published via UN OCHA / Humanitarian Data Exchange (HDX)
- **Source Link**: [HDX COD-AB Bangladesh](https://data.humdata.org/dataset/cod-ab-bgd)
- **Dataset Updated**: `2026-12-18`
- **License**: **Creative Commons Attribution 3.0 Intergovernmental Organisations (CC BY 3.0 IGO)**
- **License Details**: [https://creativecommons.org/licenses/by/3.0/igo/](https://creativecommons.org/licenses/by/3.0/igo/)
- **Modifications**:
  - Projected to aspect-preserving Equirectangular SVG viewBoxes (`1000 × 1200` national, per-district padded local viewBoxes up to `720px`).
  - Simplified with **topology-preserving shared-arc Douglas-Peucker simplification** (`tools/build-bd-map.mjs`): every shared border arc between neighboring districts or upazilas is simplified exactly once and reused by both sides, preventing gaps, cracks, or overlaps.
  - Interior label points (`labelX`, `labelY`) computed inside each upazila polygon and verified by `tools/verify-bd-map.mjs`.
  - Official current English spellings preserved (`Chattogram`, `Barishal`, `Cumilla`, `Jashore`, `Bogura`).
  - Raw downloaded GeoJSON archives live locally under `tools/data/hdx/` (gitignored).

---

## Verification

Run `node tools/verify-bd-map.mjs` to confirm:
- 64 / 64 districts present in `districts.svg`, `districts.js`, and `public/geo/districts/*.json`
- Shared-border edge integrity preserved after simplification
- 507 / 507 ADM3 upazilas assigned to the exact matching district with 0 duplicates and 0 unassigned units
- Every upazila label point lies inside its own polygon
- Current BBS spellings present and legacy spellings absent
