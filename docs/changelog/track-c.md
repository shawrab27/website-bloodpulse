# Track C Changelog — Bangladesh Map Assets

## [Unreleased] - 2026-11-06

### Added
- **`src/assets/geo/bangladesh.svg`**:
  - Single-path SVG map outline (`<path d="..." fill="currentColor" />`).
  - Fixed viewBox `0 0 1000 1200`.
  - Optimized file size: **10.74 KB** (10,996 bytes, well below the 15 KB budget).
  - Preserves mainland boundaries and 15 coastal islands (including Bhola, Hatiya, Sandwip, Kutubdia, Maheshkhali, St. Martin's) across 16 sub-path rings.
- **`src/config/districts.js`**:
  - Exported `DISTRICTS` array containing exactly 64 district definitions (`id`, `nameEn`, `nameBn`, `division`, `x`, `y`).
  - Coordinates `(x, y)` normalized to $[0..1]$ range inside the $1000 \times 1200$ SVG viewBox.
  - Exported `DHAKA_ID = 'dhaka'`.
  - 100% verified English and Bengali spellings matched against Bangladesh Bureau of Statistics (BBS) and Bangladesh National Portal standards.
  - Fully mapped to all 8 administrative divisions (Barishal, Chattogram, Dhaka, Khulna, Mymensingh, Rajshahi, Rangpur, Sylhet).
- **`tools/build-bd-map.mjs`**:
  - Standalone reproducible projection and geometry simplification builder.
  - Equirectangular projection ($\phi_0 = 24.0^\circ\text{ N}$) centered and scaled to $1000 \times 1200$.
  - Douglas-Peucker line simplification with $\epsilon = 0.8\text{px}$ in viewBox space.
  - Automatically fetches and caches source datasets locally in `tools/data/`.
- **`tools/verify-bd-map.mjs`**:
  - Automated CI verification suite.
  - Asserts 64 unique district IDs.
  - Asserts all 8 divisions present with correct district counts.
  - Asserts `DHAKA_ID` export.
  - Performs ray-casting point-in-polygon verification confirming all 64 $(x, y)$ coordinates lie inside the SVG outline polygon.
  - Asserts SVG size budget $\le 15\text{ KB}$, `viewBox="0 0 1000 1200"`, and `fill="currentColor"`.
- **`map-preview.html`**:
  - Interactive test harness rendering the vector outline, all 64 district nodes, and highlighted rings/labels for the 8 division capitals.
  - Styled to match the BloodPulse design palette (`#FFF8F7`, `#C30121`, `#4A1A22`, `#E29B9F`).
- **`docs/ATTRIBUTION.md`**:
  - Formal attribution and licensing documentation for geoBoundaries ADM0 (CC0 1.0) and BBS/OCHA ROAP ADM2 (CC BY 3.0 IGO).
- **`docs/qa/track-c/map-preview.png`**:
  - Visual QA screenshot of the rendered preview harness.
