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

### Added (Task C.2 - Deploy & Release Pack)
- **`deploy/nginx/bloodpulse.conf`**:
  - Isolated Nginx server configuration engineered for shared VPS coexistence with Porjotok+.
  - HTTP to HTTPS redirection (Port 80 to Port 443) with dedicated ACME webroot challenge support.
  - Implements immutable 1-year caching for content-hashed Vite assets (`/assets/*`), `no-cache` for `index.html`, and 7-day caching for metadata.
  - Hardened security headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Content-Security-Policy-Report-Only` (pre-configured for self-hosted scripts, styles, SVGs, and system fonts).
  - Explicitly restricts HTTP verbs to `GET` and `HEAD`, denies access to hidden dotfiles and `.map` source maps.
- **`deploy/server/deploy.sh` & `deploy/server/rollback.sh`**:
  - Automated bash deployment and rollback utilities (`set -euo pipefail`).
  - Strict SHA-256 integrity verification of release archives prior to extraction.
  - Atomic directory switching via `current` symlink.
  - Automated Nginx syntax testing (`nginx -t`) and service reloading.
  - Post-deployment HTTP health check confirming HTTP 200 and page title marker ("BloodPulse").
  - Automated trap rollback upon any deployment failure.
  - Release retention pruning keeping the 5 most recent versions.
- **`tools/deploy/pack-release.mjs`**:
  - Cross-platform release packager with automated quality gate.
  - Verifies presence of `check:release` script in `package.json` (with loud warning if missing).
  - Deep-scans `dist/` for forbidden artifacts (`stitch-ref`, `placeholder/`, `Sarah Jenkins`, `Tanvir`, `Rahman Kabir`, `tools/data`, `.map` files, `.env` files).
  - Computes per-file SHA-256 hashes and emits `dist-manifest.json`.
  - Produces timestamped release archive `release-<timestamp>.tar.gz` and companion `.sha256` checksum file using system tar.
  - Implements optional `--skip-release-check` flag with loud warning.
- **`docs/deploy.md`**:
  - Comprehensive operations runbook covering prerequisites, DNS configuration, Certbot TLS automation, UFW firewall configuration, first deploy, routine updates, rollback procedures, pre-launch checklist, and architectural questions for the Tech Lead.
- **`public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest`**:
  - Production SEO and web application metadata using approved project copy and `__DOMAIN__` placeholders.
- **`docs/seo-head-snippet.html`**:
  - Turnkey `<head>` snippet for the Tech Lead containing Open Graph, Twitter card, canonical URL, and theme-color meta tags.

### Added (Task C.3 - District Boundary Paths & Geodesic Distances)
- **`src/assets/geo/districts.svg`**:
  - 64 discrete `<path>` elements mapped to each district's unique ID (`id = DISTRICTS id`).
  - Strict SVG coordinate space matching `viewBox="0 0 1000 1200"`.
  - Native `fill="currentColor"` with zero inline stroke attributes, allowing external programmatic styling.
  - Derived from cached geoBoundaries ADM2 dataset and simplified using Douglas-Peucker algorithm ($\epsilon = 1.6\text{px}$).
  - Raw file size: **85.81 KB** (87,867 bytes, well under the 90 KB budget).
- **`src/config/districts.js`**:
  - Added decimal degree coordinates (`lat`, `lon`) for all 64 districts derived from polygon centroids.
  - Exported `distanceKm(idA, idB)` computing great-circle Haversine distances in kilometers rounded to 1 decimal place.
  - Exported `DIVISIONS = { divisionName: [districtIds] }` grouping all 64 districts under their 8 respective divisions.
  - Maintained all existing exports (`DISTRICTS`, `DHAKA_ID`) and field structures.
- **`tools/build-bd-map.mjs`**:
  - Extended to generate both `bangladesh.svg` and `districts.svg` alongside the extended `districts.js` configuration.
- **`tools/verify-bd-map.mjs`**:
  - Extended verification suite: asserts 64 `<path>` elements, size $\le 90\text{ KB}$, no stroke attributes, each path's bounding box strictly contains the district's $(x, y)$ coordinate, lat/lon within Bangladesh boundaries, sum of division lists is 64, and prints approximate Haversine distance between Chattogram and Dhaka (~223.2 km).
- **`map-preview.html`**:
  - Updated preview harness displaying country with no stroke, Chattogram district highlighted with a 2px red stroke and light fill (`#FFE0E3`), and a dashed red geodesic line between Dhaka and Chattogram with a distance badge (`223.2 km`).
- **`docs/qa/track-c/map-preview.webp`**:
  - High-resolution, lightweight WebP visual QA screenshot (35.13 KB).
- **`docs/ATTRIBUTION.md`**:
  - Documented derivation and simplification tolerance ($\epsilon = 1.6\text{px}$) of district boundary paths.
