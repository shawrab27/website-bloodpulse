import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const HDX_DIR = path.join(__dirname, 'data', 'hdx');
const ADM0_PATH = path.join(HDX_DIR, 'bgd_admin0.geojson');
const ADM2_PATH = path.join(HDX_DIR, 'bgd_admin2.geojson');
const ADM3_PATH = path.join(HDX_DIR, 'bgd_admin3.geojson');

const SVG_OUTPUT = path.join(ROOT, 'src', 'assets', 'geo', 'bangladesh.svg');
const DISTRICTS_SVG_OUTPUT = path.join(ROOT, 'src', 'assets', 'geo', 'districts.svg');
const DISTRICTS_CONFIG_OUTPUT = path.join(ROOT, 'src', 'config', 'districts.js');
const LAZY_DISTRICTS_DIR = path.join(ROOT, 'public', 'geo', 'districts');

const SOURCE_LABEL = 'HDX COD-AB Bangladesh (Bangladesh Bureau of Statistics / OCHA)';
const SOURCE_LICENSE = 'CC BY 3.0 IGO';
const SOURCE_URL = 'https://data.humdata.org/dataset/cod-ab-bgd';

// Official current English spellings + Bangla names keyed by HDX adm2_pcode
const DISTRICT_META = {
  'BGD.001.001': { id: 'barguna', nameEn: 'Barguna', nameBn: 'বরগুনা' },
  'BGD.001.002': { id: 'barishal', nameEn: 'Barishal', nameBn: 'বরিশাল' },
  'BGD.001.003': { id: 'bhola', nameEn: 'Bhola', nameBn: 'ভোলা' },
  'BGD.001.004': { id: 'jhalokati', nameEn: 'Jhalokati', nameBn: 'ঝালকাঠি' },
  'BGD.001.005': { id: 'patuakhali', nameEn: 'Patuakhali', nameBn: 'পটুয়াখালী' },
  'BGD.001.006': { id: 'pirojpur', nameEn: 'Pirojpur', nameBn: 'পিরোজপুর' },

  'BGD.002.001': { id: 'bandarban', nameEn: 'Bandarban', nameBn: 'বান্দরবান' },
  'BGD.002.002': { id: 'brahmanbaria', nameEn: 'Brahmanbaria', nameBn: 'ব্রাহ্মণবাড়িয়া' },
  'BGD.002.003': { id: 'chandpur', nameEn: 'Chandpur', nameBn: 'চাঁদপুর' },
  'BGD.002.004': { id: 'chattogram', nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম' },
  'BGD.002.005': { id: 'cumilla', nameEn: 'Cumilla', nameBn: 'কুমিল্লা' },
  'BGD.002.006': { id: 'coxs-bazar', nameEn: "Cox's Bazar", nameBn: 'কক্সবাজার' },
  'BGD.002.007': { id: 'feni', nameEn: 'Feni', nameBn: 'ফেনী' },
  'BGD.002.008': { id: 'khagrachhari', nameEn: 'Khagrachhari', nameBn: 'খাগড়াছড়ি' },
  'BGD.002.009': { id: 'lakshmipur', nameEn: 'Lakshmipur', nameBn: 'লক্ষ্মীপুর' },
  'BGD.002.010': { id: 'noakhali', nameEn: 'Noakhali', nameBn: 'নোয়াখালী' },
  'BGD.002.011': { id: 'rangamati', nameEn: 'Rangamati', nameBn: 'রাঙ্গামাটি' },

  'BGD.003.001': { id: 'dhaka', nameEn: 'Dhaka', nameBn: 'ঢাকা' },
  'BGD.003.002': { id: 'faridpur', nameEn: 'Faridpur', nameBn: 'ফরিদপুর' },
  'BGD.003.003': { id: 'gazipur', nameEn: 'Gazipur', nameBn: 'গাজীপুর' },
  'BGD.003.004': { id: 'gopalganj', nameEn: 'Gopalganj', nameBn: 'গোপালগঞ্জ' },
  'BGD.003.005': { id: 'kishoreganj', nameEn: 'Kishoreganj', nameBn: 'কিশোরগঞ্জ' },
  'BGD.003.006': { id: 'madaripur', nameEn: 'Madaripur', nameBn: 'মাদারীপুর' },
  'BGD.003.007': { id: 'manikganj', nameEn: 'Manikganj', nameBn: 'মানিকগঞ্জ' },
  'BGD.003.008': { id: 'munshiganj', nameEn: 'Munshiganj', nameBn: 'মুন্সীগঞ্জ' },
  'BGD.003.009': { id: 'narayanganj', nameEn: 'Narayanganj', nameBn: 'নারায়ণগঞ্জ' },
  'BGD.003.010': { id: 'narsingdi', nameEn: 'Narsingdi', nameBn: 'নরসিংদী' },
  'BGD.003.011': { id: 'rajbari', nameEn: 'Rajbari', nameBn: 'রাজবাড়ী' },
  'BGD.003.012': { id: 'shariatpur', nameEn: 'Shariatpur', nameBn: 'শরীয়তপুর' },
  'BGD.003.013': { id: 'tangail', nameEn: 'Tangail', nameBn: 'টাঙ্গাইল' },

  'BGD.004.001': { id: 'bagerhat', nameEn: 'Bagerhat', nameBn: 'বাগেরহাট' },
  'BGD.004.002': { id: 'chuadanga', nameEn: 'Chuadanga', nameBn: 'চুয়াডাঙ্গা' },
  'BGD.004.003': { id: 'jashore', nameEn: 'Jashore', nameBn: 'যশোর' },
  'BGD.004.004': { id: 'jhenaidah', nameEn: 'Jhenaidah', nameBn: 'ঝিনাইদহ' },
  'BGD.004.005': { id: 'khulna', nameEn: 'Khulna', nameBn: 'খুলনা' },
  'BGD.004.006': { id: 'kushtia', nameEn: 'Kushtia', nameBn: 'কুষ্টিয়া' },
  'BGD.004.007': { id: 'magura', nameEn: 'Magura', nameBn: 'মাগুরা' },
  'BGD.004.008': { id: 'meherpur', nameEn: 'Meherpur', nameBn: 'মেহেরপুর' },
  'BGD.004.009': { id: 'narail', nameEn: 'Narail', nameBn: 'নড়াইল' },
  'BGD.004.010': { id: 'satkhira', nameEn: 'Satkhira', nameBn: 'সাতক্ষীরা' },

  'BGD.005.001': { id: 'jamalpur', nameEn: 'Jamalpur', nameBn: 'জামালপুর' },
  'BGD.005.002': { id: 'mymensingh', nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ' },
  'BGD.005.003': { id: 'netrokona', nameEn: 'Netrokona', nameBn: 'নেত্রকোণা' },
  'BGD.005.004': { id: 'sherpur', nameEn: 'Sherpur', nameBn: 'শেরপুর' },

  'BGD.006.001': { id: 'bogura', nameEn: 'Bogura', nameBn: 'বগুড়া' },
  'BGD.006.002': { id: 'joypurhat', nameEn: 'Joypurhat', nameBn: 'জয়পুরহাট' },
  'BGD.006.003': { id: 'naogaon', nameEn: 'Naogaon', nameBn: 'নওগাঁ' },
  'BGD.006.004': { id: 'natore', nameEn: 'Natore', nameBn: 'নাটোর' },
  'BGD.006.005': { id: 'chapainawabganj', nameEn: 'Chapainawabganj', nameBn: 'চাঁপাইনবাবগঞ্জ' },
  'BGD.006.006': { id: 'pabna', nameEn: 'Pabna', nameBn: 'পাবনা' },
  'BGD.006.007': { id: 'rajshahi', nameEn: 'Rajshahi', nameBn: 'রাজশাহী' },
  'BGD.006.008': { id: 'sirajganj', nameEn: 'Sirajganj', nameBn: 'সিরাজগঞ্জ' },

  'BGD.007.001': { id: 'dinajpur', nameEn: 'Dinajpur', nameBn: 'দিনাজপুর' },
  'BGD.007.002': { id: 'gaibandha', nameEn: 'Gaibandha', nameBn: 'গাইবান্ধা' },
  'BGD.007.003': { id: 'kurigram', nameEn: 'Kurigram', nameBn: 'কুড়িগ্রাম' },
  'BGD.007.004': { id: 'lalmonirhat', nameEn: 'Lalmonirhat', nameBn: 'লালমনিরহাট' },
  'BGD.007.005': { id: 'nilphamari', nameEn: 'Nilphamari', nameBn: 'নীলফামারী' },
  'BGD.007.006': { id: 'panchagarh', nameEn: 'Panchagarh', nameBn: 'পঞ্চগড়' },
  'BGD.007.007': { id: 'rangpur', nameEn: 'Rangpur', nameBn: 'রংপুর' },
  'BGD.007.008': { id: 'thakurgaon', nameEn: 'Thakurgaon', nameBn: 'ঠাকুরগাঁও' },

  'BGD.008.001': { id: 'habiganj', nameEn: 'Habiganj', nameBn: 'হবিগঞ্জ' },
  'BGD.008.002': { id: 'moulvibazar', nameEn: 'Moulvibazar', nameBn: 'মৌলভীবাজার' },
  'BGD.008.003': { id: 'sunamganj', nameEn: 'Sunamganj', nameBn: 'সুনামগঞ্জ' },
  'BGD.008.004': { id: 'sylhet', nameEn: 'Sylhet', nameBn: 'সিলেট' },
};

function readGeoJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing HDX COD-AB GeoJSON: ${filePath}. Download bgd_admin_boundaries.geojson.zip from ${SOURCE_URL} and extract into tools/data/hdx/.`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function getPolygons(geom) {
  return geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates];
}

function computeBBox(features) {
  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
  for (const feat of features) {
    for (const poly of getPolygons(feat.geometry)) {
      for (const ring of poly) {
        for (const [lon, lat] of ring) {
          if (lon < minLon) minLon = lon;
          if (lon > maxLon) maxLon = lon;
          if (lat < minLat) minLat = lat;
          if (lat > maxLat) maxLat = lat;
        }
      }
    }
  }
  return { minLon, maxLon, minLat, maxLat };
}

function makeProjector(bbox, width, height, padding) {
  const meanLat = ((bbox.minLat + bbox.maxLat) * 0.5) * (Math.PI / 180);
  const cosPhi = Math.cos(meanLat);
  const spanX = (bbox.maxLon - bbox.minLon) * cosPhi;
  const spanY = bbox.maxLat - bbox.minLat;
  const targetW = width - 2 * padding;
  const targetH = height - 2 * padding;
  const scale = Math.min(targetW / spanX, targetH / spanY);
  const renderedW = spanX * scale;
  const renderedH = spanY * scale;
  const offX = (width - renderedW) / 2;
  const offY = (height - renderedH) / 2;
  return ([lon, lat]) => [
    offX + (lon - bbox.minLon) * cosPhi * scale,
    offY + (bbox.maxLat - lat) * scale,
  ];
}

function ringSignedArea(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return area * 0.5;
}

function ringCentroid(ring) {
  let area = 0, cx = 0, cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[j];
    const [x1, y1] = ring[i];
    const f = x0 * y1 - x1 * y0;
    area += f;
    cx += (x0 + x1) * f;
    cy += (y0 + y1) * f;
  }
  area *= 0.5;
  if (Math.abs(area) < 1e-12) return ring[0];
  return [cx / (6 * area), cy / (6 * area)];
}

function pointInRing(pt, ring) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function sqDistToSegment(p, a, b) {
  let x = a[0], y = a[1];
  let dx = b[0] - x, dy = b[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) { x = b[0]; y = b[1]; }
    else if (t > 0) { x += dx * t; y += dy * t; }
  }
  dx = p[0] - x; dy = p[1] - y;
  return dx * dx + dy * dy;
}

function distToRingBoundary(pt, ring) {
  let minSq = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const d = sqDistToSegment(pt, ring[j], ring[i]);
    if (d < minSq) minSq = d;
  }
  return Math.sqrt(minSq);
}

// Fast reliable interior label point (centroid if comfortably inside, else grid-sampled pole)
function findInteriorPoint(polyRings) {
  const outer = polyRings[0];
  const holes = polyRings.slice(1);
  const insidePoly = (pt) => {
    if (!pointInRing(pt, outer)) return false;
    for (const h of holes) {
      if (pointInRing(pt, h)) return false;
    }
    return true;
  };
  const clearance = (pt) => {
    let minD = distToRingBoundary(pt, outer);
    for (const h of holes) {
      const d = distToRingBoundary(pt, h);
      if (d < minD) minD = d;
    }
    return minD;
  };

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of outer) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  let best = ringCentroid(outer);
  let bestScore = insidePoly(best) ? clearance(best) : -1;

  // Coarse grid search + local refinement to find safest visual center for label text
  const steps = 16;
  const dx = (maxX - minX) / steps;
  const dy = (maxY - minY) / steps;
  if (dx > 0 && dy > 0) {
    for (let ix = 1; ix < steps; ix++) {
      for (let iy = 1; iy < steps; iy++) {
        const pt = [minX + ix * dx, minY + iy * dy];
        if (!insidePoly(pt)) continue;
        const sc = clearance(pt);
        if (sc > bestScore) {
          bestScore = sc;
          best = pt;
        }
      }
    }
    // One refinement pass around best
    const rdx = dx / 3;
    const rdy = dy / 3;
    const [bx, by] = best;
    for (let ox = -2; ox <= 2; ox++) {
      for (let oy = -2; oy <= 2; oy++) {
        const pt = [bx + ox * rdx, by + oy * rdy];
        if (!insidePoly(pt)) continue;
        const sc = clearance(pt);
        if (sc > bestScore) {
          bestScore = sc;
          best = pt;
        }
      }
    }
  }
  return best;
}

// Iterative Douglas-Peucker so deep arcs never blow the call stack
function simplifyOpenDP(pts, sqTol) {
  const n = pts.length;
  if (n <= 2) return pts;
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  while (stack.length > 0) {
    const [s, e] = stack.pop();
    if (e - s <= 1) continue;
    let maxSq = -1;
    let idx = -1;
    for (let i = s + 1; i < e; i++) {
      const sq = sqDistToSegment(pts[i], pts[s], pts[e]);
      if (sq > maxSq) {
        maxSq = sq;
        idx = i;
      }
    }
    if (maxSq > sqTol && idx !== -1) {
      keep[idx] = 1;
      stack.push([s, idx], [idx, e]);
    }
  }
  const out = [];
  for (let i = 0; i < n; i++) {
    if (keep[i]) out.push(pts[i]);
  }
  return out;
}

// Ensure a closed ring keeps at least 3 distinct points after simplification
function simplifyClosedRing(pts, sqTol) {
  if (pts.length <= 4) return pts;
  let maxDistSq = -1;
  let farIdx = 1;
  for (let i = 1; i < pts.length - 1; i++) {
    const dx = pts[i][0] - pts[0][0];
    const dy = pts[i][1] - pts[0][1];
    const dSq = dx * dx + dy * dy;
    if (dSq > maxDistSq) {
      maxDistSq = dSq;
      farIdx = i;
    }
  }
  const left = simplifyOpenDP(pts.slice(0, farIdx + 1), sqTol);
  const right = simplifyOpenDP(pts.slice(farIdx), sqTol);
  return left.slice(0, -1).concat(right);
}

/**
 * Topology-preserving arc simplifier.
 * Extracts shared vertex chains between neighboring polygons, simplifies every
 * undirected arc EXACTLY ONCE, and rebuilds each polygon from those shared arcs
 * so adjacent districts/upazilas never crack, gap, or overlap.
 */
function simplifyTopology(features, project, tolerancePx, { quantScale = 1e6, minIslandPx2 = 1.0 } = {}) {
  const sqTol = tolerancePx * tolerancePx;
  const keyOf = (lon, lat) => `${Math.round(lon * quantScale)},${Math.round(lat * quantScale)}`;

  // 1. Clean consecutive duplicate vertices and store projected coords by key
  const coordMap = new Map();
  const featureRings = []; // per feature: array of polygons -> array of rings of vertex keys

  for (const feat of features) {
    const polysOut = [];
    for (const poly of getPolygons(feat.geometry)) {
      const ringsOut = [];
      for (let rIdx = 0; rIdx < poly.length; rIdx++) {
        const raw = poly[rIdx];
        const keys = [];
        for (const [lon, lat] of raw) {
          const k = keyOf(lon, lat);
          if (!coordMap.has(k)) {
            coordMap.set(k, project([lon, lat]));
          }
          if (keys.length === 0 || keys[keys.length - 1] !== k) {
            keys.push(k);
          }
        }
        if (keys.length >= 2 && keys[0] === keys[keys.length - 1]) {
          keys.pop(); // work with open ring cycle of unique consecutive vertices
        }
        if (keys.length < 3) continue;
        // Skip microscopic slivers/islands (except keep outer ring if it's the only one)
        const projPts = keys.map((k) => coordMap.get(k));
        const area = Math.abs(ringSignedArea(projPts));
        if (rIdx > 0 && area < minIslandPx2) continue;
        if (rIdx === 0 && area < minIslandPx2 && poly.length === 1 && polysOut.length > 0) continue;
        ringsOut.push(keys);
      }
      if (ringsOut.length > 0) {
        polysOut.push(ringsOut);
      }
    }
    featureRings.push(polysOut);
  }

  // 2. Detect topological junctions: vertices with != 2 unique neighbors
  const adj = new Map();
  const addAdj = (a, b) => {
    let s = adj.get(a);
    if (!s) { s = new Set(); adj.set(a, s); }
    s.add(b);
  };

  for (const polys of featureRings) {
    for (const rings of polys) {
      for (const ring of rings) {
        const n = ring.length;
        for (let i = 0; i < n; i++) {
          const a = ring[i];
          const b = ring[(i + 1) % n];
          addAdj(a, b);
          addAdj(b, a);
        }
      }
    }
  }

  const isNode = new Set();
  for (const [k, neighbors] of adj.entries()) {
    if (neighbors.size !== 2) {
      isNode.add(k);
    }
  }

  // 3. Split each ring into arcs between nodes; simplify each canonical undirected arc ONCE
  const simplifiedArcCache = new Map();
  let totalUniqueArcs = 0;
  let sharedArcCount = 0;
  const arcUseCount = new Map();

  function getArcPoints(keys, isClosedLoop) {
    // Canonical direction for undirected arc matching
    const fwd = keys.join(';');
    const revKeys = [...keys].reverse();
    const rev = revKeys.join(';');
    let canonicalKey;
    let reversed;
    if (isClosedLoop) {
      // Closed ring without junction nodes: anchor at already-canonical start key, pick min orientation
      if (fwd <= rev) {
        canonicalKey = `C:${fwd}`;
        reversed = false;
      } else {
        canonicalKey = `C:${rev}`;
        reversed = true;
      }
    } else if (fwd <= rev) {
      canonicalKey = fwd;
      reversed = false;
    } else {
      canonicalKey = rev;
      reversed = true;
    }

    arcUseCount.set(canonicalKey, (arcUseCount.get(canonicalKey) || 0) + 1);
    let cached = simplifiedArcCache.get(canonicalKey);
    if (!cached) {
      totalUniqueArcs++;
      const useKeys = reversed ? revKeys : keys;
      const pts = useKeys.map((k) => coordMap.get(k));
      if (isClosedLoop) {
        cached = simplifyClosedRing([...pts, pts[0]], sqTol).slice(0, -1);
      } else {
        cached = simplifyOpenDP(pts, sqTol);
      }
      simplifiedArcCache.set(canonicalKey, cached);
    } else if (arcUseCount.get(canonicalKey) === 2) {
      sharedArcCount++;
    }

    return reversed ? [...cached].reverse() : cached;
  }

  // 4. Reconstruct simplified projected polygons per feature
  const outputFeatures = featureRings.map((polys) => {
    const outPolys = [];
    for (const rings of polys) {
      const outRings = [];
      for (const ring of rings) {
        const nodeIndices = [];
        for (let i = 0; i < ring.length; i++) {
          if (isNode.has(ring[i])) nodeIndices.push(i);
        }

        let simplifiedRing = [];
        if (nodeIndices.length === 0) {
          // Pure closed loop (island or 2-polygon donut): pick lexicographically smallest vertex as canonical start
          let minIdx = 0;
          for (let i = 1; i < ring.length; i++) {
            if (ring[i] < ring[minIdx]) minIdx = i;
          }
          const rotated = ring.slice(minIdx).concat(ring.slice(0, minIdx));
          // Orient deterministically before caching (so opposite winding matches!)
          const rev = [rotated[0], ...rotated.slice(1).reverse()];
          const fwdStr = rotated.join(';');
          const revStr = rev.join(';');
          const useReversed = revStr < fwdStr;
          const pts = getArcPoints(useReversed ? rev : rotated, true);
          simplifiedRing = useReversed ? [...pts].reverse() : pts;
        } else {
          for (let ni = 0; ni < nodeIndices.length; ni++) {
            const start = nodeIndices[ni];
            const end = nodeIndices[(ni + 1) % nodeIndices.length];
            const arcKeys = [];
            let idx = start;
            while (true) {
              arcKeys.push(ring[idx]);
              if (idx === end && arcKeys.length > 1) break;
              idx = (idx + 1) % ring.length;
              if (idx === start && nodeIndices.length === 1) {
                arcKeys.push(ring[start]);
                break;
              }
            }
            const arcPts = getArcPoints(arcKeys, false);
            if (ni === 0) {
              simplifiedRing.push(...arcPts);
            } else {
              simplifiedRing.push(...arcPts.slice(1));
            }
          }
          // Remove closing duplicate if present
          if (
            simplifiedRing.length >= 2 &&
            simplifiedRing[0][0] === simplifiedRing[simplifiedRing.length - 1][0] &&
            simplifiedRing[0][1] === simplifiedRing[simplifiedRing.length - 1][1]
          ) {
            simplifiedRing.pop();
          }
        }

        if (simplifiedRing.length >= 3) {
          outRings.push(simplifiedRing);
        }
      }
      if (outRings.length > 0) {
        outPolys.push(outRings);
      }
    }
    return outPolys;
  });

  return { outputFeatures, stats: { totalUniqueArcs, sharedArcCount } };
}

function ringsToSvgPath(polys, decimals = 1) {
  const fmt = (n) => Number(n.toFixed(decimals)).toString();
  const parts = [];
  for (const rings of polys) {
    for (const ring of rings) {
      if (ring.length < 3) continue;
      let seg = '';
      for (let i = 0; i < ring.length; i++) {
        seg += i === 0 ? `M${fmt(ring[i][0])} ${fmt(ring[i][1])}` : `L${fmt(ring[i][0])} ${fmt(ring[i][1])}`;
      }
      parts.push(`${seg}Z`);
    }
  }
  return parts.join('');
}

function largestPolygonOf(polys) {
  let best = polys[0];
  let bestArea = -1;
  for (const rings of polys) {
    const a = Math.abs(ringSignedArea(rings[0]));
    if (a > bestArea) {
      bestArea = a;
      best = rings;
    }
  }
  return best;
}

function build() {
  console.log('=== Building HDX COD-AB Bangladesh Map Assets ===');
  const adm0 = readGeoJson(ADM0_PATH);
  const adm2 = readGeoJson(ADM2_PATH);
  const adm3 = readGeoJson(ADM3_PATH);

  const updatedDate = adm2.features[0]?.properties?.updated || 'unknown';
  console.log(`Loaded HDX COD-AB (updated ${updatedDate}): ADM0=${adm0.features.length}, ADM2=${adm2.features.length}, ADM3=${adm3.features.length}`);

  // 1. National projection (1000 x 1200 viewBox)
  const NAT_W = 1000;
  const NAT_H = 1200;
  const NAT_PAD = 40;
  const natBBox = computeBBox(adm0.features);
  const natProject = makeProjector(natBBox, NAT_W, NAT_H, NAT_PAD);
  console.log(`National BBox: lon [${natBBox.minLon.toFixed(5)}, ${natBBox.maxLon.toFixed(5)}], lat [${natBBox.minLat.toFixed(5)}, ${natBBox.maxLat.toFixed(5)}]`);

  // 2. ADM0 outline SVG
  const adm0Simp = simplifyTopology(adm0.features, natProject, 1.0, { minIslandPx2: 1.5 });
  const adm0Path = ringsToSvgPath(adm0Simp.outputFeatures[0], 1);
  const adm0Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${NAT_W} ${NAT_H}">\n  <path d="${adm0Path}" fill="currentColor" />\n</svg>\n`;
  fs.mkdirSync(path.dirname(SVG_OUTPUT), { recursive: true });
  fs.writeFileSync(SVG_OUTPUT, adm0Svg, 'utf8');
  console.log(`Wrote ${path.relative(ROOT, SVG_OUTPUT)}: ${(Buffer.byteLength(adm0Svg) / 1024).toFixed(2)} KB`);

  // 3. ADM2 64-district SVG with TOPOLOGY-PRESERVING shared-arc simplification
  const adm2Sorted = [...adm2.features].sort((a, b) => {
    const ma = DISTRICT_META[a.properties.adm2_pcode];
    const mb = DISTRICT_META[b.properties.adm2_pcode];
    if (!ma) throw new Error(`Unknown adm2_pcode: ${a.properties.adm2_pcode}`);
    if (!mb) throw new Error(`Unknown adm2_pcode: ${b.properties.adm2_pcode}`);
    return ma.id.localeCompare(mb.id);
  });

  if (adm2Sorted.length !== 64) {
    throw new Error(`Expected 64 districts in ADM2, got ${adm2Sorted.length}`);
  }

  const adm2Simp = simplifyTopology(adm2Sorted, natProject, 1.6, { minIslandPx2: 1.2 });
  console.log(`ADM2 topology: ${adm2Simp.stats.totalUniqueArcs} unique arcs, ${adm2Simp.stats.sharedArcCount} shared arcs preserved`);

  // Group ADM3 features by adm2_pcode
  const upazilasByDistrict = new Map();
  let unassignedUpazilas = 0;
  for (const feat of adm3.features) {
    const dPcode = feat.properties.adm2_pcode;
    if (!dPcode || !DISTRICT_META[dPcode]) {
      unassignedUpazilas++;
      console.error(`UNASSIGNED ADM3 feature: ${feat.properties.adm3_pcode} (${feat.properties.adm3_name}) -> adm2_pcode=${dPcode}`);
      continue;
    }
    let arr = upazilasByDistrict.get(dPcode);
    if (!arr) { arr = []; upazilasByDistrict.set(dPcode, arr); }
    arr.push(feat);
  }
  if (unassignedUpazilas > 0) {
    throw new Error(`Found ${unassignedUpazilas} unassigned ADM3 upazilas!`);
  }

  const districtPaths = [];
  const districtsConfig = [];
  const divisions = {
    Barishal: [],
    Chattogram: [],
    Dhaka: [],
    Khulna: [],
    Mymensingh: [],
    Rajshahi: [],
    Rangpur: [],
    Sylhet: [],
  };

  fs.mkdirSync(LAZY_DISTRICTS_DIR, { recursive: true });
  let totalLazyBytes = 0;
  let minLazyBytes = Infinity;
  let maxLazyBytes = 0;

  for (let i = 0; i < adm2Sorted.length; i++) {
    const feat = adm2Sorted[i];
    const pcode = feat.properties.adm2_pcode;
    const division = feat.properties.adm1_name;
    const meta = DISTRICT_META[pcode];
    const polys = adm2Simp.outputFeatures[i];
    if (!polys || polys.length === 0) {
      throw new Error(`District ${meta.id} simplified to empty geometry!`);
    }

    const dPath = ringsToSvgPath(polys, 1);
    districtPaths.push(`  <path id="${meta.id}" data-name="${meta.nameEn}" data-division="${division}" data-pcode="${pcode}" d="${dPath}" fill="currentColor" />`);

    // Centroid from original raw largest outer ring (in WGS84 lon/lat)
    let rawLargest = null;
    let rawMaxArea = -1;
    for (const poly of getPolygons(feat.geometry)) {
      const a = Math.abs(ringSignedArea(poly[0]));
      if (a > rawMaxArea) {
        rawMaxArea = a;
        rawLargest = poly[0];
      }
    }
    const [lon, lat] = ringCentroid(rawLargest);
    const [px, py] = natProject([lon, lat]);

    // Build per-district lazy-loaded upazila JSON
    const distUpazilas = (upazilasByDistrict.get(pcode) || []).sort((a, b) =>
      String(a.properties.adm3_name).localeCompare(String(b.properties.adm3_name))
    );
    if (distUpazilas.length === 0) {
      throw new Error(`District ${meta.id} (${pcode}) has 0 upazilas!`);
    }

    const dBBox = computeBBox([feat, ...distUpazilas]);
    const meanLat = ((dBBox.minLat + dBBox.maxLat) * 0.5) * (Math.PI / 180);
    const aspect = ((dBBox.maxLon - dBBox.minLon) * Math.cos(meanLat)) / Math.max(1e-6, dBBox.maxLat - dBBox.minLat);
    const LOCAL_MAX = 720;
    const LOCAL_PAD = 36;
    let vw = LOCAL_MAX;
    let vh = LOCAL_MAX;
    if (aspect >= 1) {
      vh = Math.max(320, Math.round(LOCAL_MAX / aspect));
    } else {
      vw = Math.max(320, Math.round(LOCAL_MAX * aspect));
    }
    const localProject = makeProjector(dBBox, vw, vh, LOCAL_PAD);

    // Simplify upazilas inside this district with shared-arc topology preservation
    const upSimp = simplifyTopology(distUpazilas, localProject, 1.0, { minIslandPx2: 0.8 });
    const distOutlineSimp = simplifyTopology([feat], localProject, 1.0, { minIslandPx2: 0.8 });
    const distOutlinePath = ringsToSvgPath(distOutlineSimp.outputFeatures[0], 1);

    const upazilaEntries = [];
    for (let u = 0; u < distUpazilas.length; u++) {
      const uf = distUpazilas[u];
      const uPolys = upSimp.outputFeatures[u];
      if (!uPolys || uPolys.length === 0) {
        throw new Error(`Upazila ${uf.properties.adm3_name} (${uf.properties.adm3_pcode}) in ${meta.id} simplified to empty geometry!`);
      }
      const mainPoly = largestPolygonOf(uPolys);
      const [lx, ly] = findInteriorPoint(mainPoly);
      upazilaEntries.push({
        pcode: uf.properties.adm3_pcode,
        nameEn: uf.properties.adm3_name,
        areaSqkm: Number((uf.properties.area_sqkm || 0).toFixed(1)),
        d: ringsToSvgPath(uPolys, 1),
        labelX: Number(lx.toFixed(1)),
        labelY: Number(ly.toFixed(1)),
      });
    }

    const cityCorpCount = upazilaEntries.filter((u) => /city corporation/i.test(u.nameEn)).length;
    const upazilaOnlyCount = upazilaEntries.length - cityCorpCount;
    const hasCityCorp = cityCorpCount > 0;

    const districtPayload = {
      id: meta.id,
      nameEn: meta.nameEn,
      nameBn: meta.nameBn,
      division,
      pcode,
      areaSqkm: Number((feat.properties.area_sqkm || 0).toFixed(1)),
      upazilaCount: upazilaEntries.length,
      upazilaOnlyCount,
      cityCorpCount,
      hasCityCorp,
      source: SOURCE_LABEL,
      license: SOURCE_LICENSE,
      sourceUrl: SOURCE_URL,
      updated: updatedDate,
      viewBox: [0, 0, vw, vh],
      districtOutline: distOutlinePath,
      upazilas: upazilaEntries,
    };

    const jsonStr = JSON.stringify(districtPayload);
    const outJsonPath = path.join(LAZY_DISTRICTS_DIR, `${meta.id}.json`);
    fs.writeFileSync(outJsonPath, jsonStr, 'utf8');
    const bytes = Buffer.byteLength(jsonStr, 'utf8');
    totalLazyBytes += bytes;
    if (bytes < minLazyBytes) minLazyBytes = bytes;
    if (bytes > maxLazyBytes) maxLazyBytes = bytes;

    districtsConfig.push({
      id: meta.id,
      pcode,
      nameEn: meta.nameEn,
      nameBn: meta.nameBn,
      division,
      upazilaCount: upazilaEntries.length,
      upazilaOnlyCount,
      cityCorpCount,
      hasCityCorp,
      areaSqkm: Number((feat.properties.area_sqkm || 0).toFixed(1)),
      x: Number((px / NAT_W).toFixed(4)),
      y: Number((py / NAT_H).toFixed(4)),
      lat: Number(lat.toFixed(4)),
      lon: Number(lon.toFixed(4)),
    });
    divisions[division].push(meta.id);
  }

  const districtsSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${NAT_W} ${NAT_H}">\n${districtPaths.join('\n')}\n</svg>\n`;
  fs.writeFileSync(DISTRICTS_SVG_OUTPUT, districtsSvg, 'utf8');
  console.log(`Wrote ${path.relative(ROOT, DISTRICTS_SVG_OUTPUT)}: ${(Buffer.byteLength(districtsSvg) / 1024).toFixed(2)} KB (64 topology-preserved district paths)`);

  for (const div of Object.keys(divisions)) {
    divisions[div].sort();
  }

  const jsContent = `/**
 * Bangladesh 64 Districts Configuration.
 * Source: ${SOURCE_LABEL}
 * License: ${SOURCE_LICENSE} (${SOURCE_URL})
 * Updated: ${updatedDate}
 * Coordinates (x, y) normalized [0..1] inside the ${NAT_W} x ${NAT_H} SVG viewBox.
 * Latitude and Longitude (lat, lon) in decimal degrees (WGS84).
 */

export const MAP_ATTRIBUTION = {
  source: '${SOURCE_LABEL}',
  license: '${SOURCE_LICENSE}',
  url: '${SOURCE_URL}',
  licenseUrl: 'https://creativecommons.org/licenses/by/3.0/igo/',
  updated: '${updatedDate}',
};

export const DHAKA_ID = 'dhaka';

export const DISTRICTS = ${JSON.stringify(districtsConfig, null, 2)};

const DISTRICT_MAP = new Map(DISTRICTS.map((d) => [d.id, d]));

export function distanceKm(idA, idB) {
  const dA = DISTRICT_MAP.get(idA);
  const dB = DISTRICT_MAP.get(idB);
  if (!dA || !dB) {
    throw new Error(\`Invalid district id: \${!dA ? idA : idB}\`);
  }
  if (idA === idB) return 0.0;
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(dB.lat - dA.lat);
  const dLon = toRad(dB.lon - dA.lon);
  const lat1 = toRad(dA.lat);
  const lat2 = toRad(dB.lat);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

export const DIVISIONS = ${JSON.stringify(divisions, null, 2)};
`;
  fs.writeFileSync(DISTRICTS_CONFIG_OUTPUT, jsContent, 'utf8');
  console.log(`Wrote ${path.relative(ROOT, DISTRICTS_CONFIG_OUTPUT)} (${districtsConfig.length} districts)`);
  console.log(
    `Wrote 64 lazy district JSON files to ${path.relative(ROOT, LAZY_DISTRICTS_DIR)}: total ${(totalLazyBytes / 1024).toFixed(1)} KB, min ${(minLazyBytes / 1024).toFixed(1)} KB, avg ${(totalLazyBytes / 64 / 1024).toFixed(1)} KB, max ${(maxLazyBytes / 1024).toFixed(1)} KB`
  );
  console.log('Build complete.');
}

build();
