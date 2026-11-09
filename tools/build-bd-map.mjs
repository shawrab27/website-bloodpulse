import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DATA_DIR = path.join(__dirname, 'data');
const ADM0_URL = 'https://github.com/wmgeolab/geoBoundaries/raw/9469f09/releaseData/gbOpen/BGD/ADM0/geoBoundaries-BGD-ADM0.geojson';
const ADM2_URL = 'https://github.com/wmgeolab/geoBoundaries/raw/9469f09/releaseData/gbOpen/BGD/ADM2/geoBoundaries-BGD-ADM2_simplified.geojson';

const ADM0_LOCAL = path.join(DATA_DIR, 'geoBoundaries-BGD-ADM0.geojson');
const ADM2_LOCAL = path.join(DATA_DIR, 'geoBoundaries-BGD-ADM2_simplified.geojson');

const SVG_OUTPUT = path.join(ROOT, 'src', 'assets', 'geo', 'bangladesh.svg');
const DISTRICTS_SVG_OUTPUT = path.join(ROOT, 'src', 'assets', 'geo', 'districts.svg');
const DISTRICTS_OUTPUT = path.join(ROOT, 'src', 'config', 'districts.js');

// Metadata mapping for all 64 districts with verified official spellings and BBS divisions
const DISTRICT_CATALOG = [
  // Barishal Division (6)
  { shapeName: 'Barguna', id: 'barguna', nameEn: 'Barguna', nameBn: 'বরগুনা', division: 'Barishal' },
  { shapeName: 'Barisal', id: 'barishal', nameEn: 'Barishal', nameBn: 'বরিশাল', division: 'Barishal' },
  { shapeName: 'Bhola', id: 'bhola', nameEn: 'Bhola', nameBn: 'ভোলা', division: 'Barishal' },
  { shapeName: 'Jhalokati', id: 'jhalokati', nameEn: 'Jhalokati', nameBn: 'ঝালকাঠি', division: 'Barishal' },
  { shapeName: 'Patuakhali', id: 'patuakhali', nameEn: 'Patuakhali', nameBn: 'পটুয়াখালী', division: 'Barishal' },
  { shapeName: 'Pirojpur', id: 'pirojpur', nameEn: 'Pirojpur', nameBn: 'পিরোজপুর', division: 'Barishal' },

  // Chattogram Division (11)
  { shapeName: 'Bandarban', id: 'bandarban', nameEn: 'Bandarban', nameBn: 'বান্দরবান', division: 'Chattogram' },
  { shapeName: 'Brahamanbaria', id: 'brahmanbaria', nameEn: 'Brahmanbaria', nameBn: 'ব্রাহ্মণবাড়িয়া', division: 'Chattogram' },
  { shapeName: 'Chandpur', id: 'chandpur', nameEn: 'Chandpur', nameBn: 'চাঁদপুর', division: 'Chattogram' },
  { shapeName: 'Chittagong', id: 'chattogram', nameEn: 'Chattogram', nameBn: 'চট্টগ্রাম', division: 'Chattogram' },
  { shapeName: 'Comilla', id: 'cumilla', nameEn: 'Cumilla', nameBn: 'কুমিল্লা', division: 'Chattogram' },
  { shapeName: "Cox's Bazar", id: 'coxs-bazar', nameEn: "Cox's Bazar", nameBn: 'কক্সবাজার', division: 'Chattogram' },
  { shapeName: 'Feni', id: 'feni', nameEn: 'Feni', nameBn: 'ফেনী', division: 'Chattogram' },
  { shapeName: 'Khagrachhari', id: 'khagrachhari', nameEn: 'Khagrachhari', nameBn: 'খাগড়াছড়ি', division: 'Chattogram' },
  { shapeName: 'Lakshmipur', id: 'lakshmipur', nameEn: 'Lakshmipur', nameBn: 'লক্ষ্মীপুর', division: 'Chattogram' },
  { shapeName: 'Noakhali', id: 'noakhali', nameEn: 'Noakhali', nameBn: 'নোয়াখালী', division: 'Chattogram' },
  { shapeName: 'Rangamati', id: 'rangamati', nameEn: 'Rangamati', nameBn: 'রাঙ্গামাটি', division: 'Chattogram' },

  // Dhaka Division (13)
  { shapeName: 'Dhaka', id: 'dhaka', nameEn: 'Dhaka', nameBn: 'ঢাকা', division: 'Dhaka' },
  { shapeName: 'Faridpur', id: 'faridpur', nameEn: 'Faridpur', nameBn: 'ফরিদপুর', division: 'Dhaka' },
  { shapeName: 'Gazipur', id: 'gazipur', nameEn: 'Gazipur', nameBn: 'গাজীপুর', division: 'Dhaka' },
  { shapeName: 'Gopalganj', id: 'gopalganj', nameEn: 'Gopalganj', nameBn: 'গোপালগঞ্জ', division: 'Dhaka' },
  { shapeName: 'Kishoreganj', id: 'kishoreganj', nameEn: 'Kishoreganj', nameBn: 'কিশোরগঞ্জ', division: 'Dhaka' },
  { shapeName: 'Madaripur', id: 'madaripur', nameEn: 'Madaripur', nameBn: 'মাদারীপুর', division: 'Dhaka' },
  { shapeName: 'Manikganj', id: 'manikganj', nameEn: 'Manikganj', nameBn: 'মানিকগঞ্জ', division: 'Dhaka' },
  { shapeName: 'Munshiganj', id: 'munshiganj', nameEn: 'Munshiganj', nameBn: 'মুন্সীগঞ্জ', division: 'Dhaka' },
  { shapeName: 'Narayanganj', id: 'narayanganj', nameEn: 'Narayanganj', nameBn: 'নারায়ণগঞ্জ', division: 'Dhaka' },
  { shapeName: 'Narsingdi', id: 'narsingdi', nameEn: 'Narsingdi', nameBn: 'নরসিংদী', division: 'Dhaka' },
  { shapeName: 'Rajbari', id: 'rajbari', nameEn: 'Rajbari', nameBn: 'রাজবাড়ী', division: 'Dhaka' },
  { shapeName: 'Shariatpur', id: 'shariatpur', nameEn: 'Shariatpur', nameBn: 'শরীয়তপুর', division: 'Dhaka' },
  { shapeName: 'Tangail', id: 'tangail', nameEn: 'Tangail', nameBn: 'টাঙ্গাইল', division: 'Dhaka' },

  // Khulna Division (10)
  { shapeName: 'Bagerhat', id: 'bagerhat', nameEn: 'Bagerhat', nameBn: 'বাগেরহাট', division: 'Khulna' },
  { shapeName: 'Chuadanga', id: 'chuadanga', nameEn: 'Chuadanga', nameBn: 'চুয়াডাঙ্গা', division: 'Khulna' },
  { shapeName: 'Jessore', id: 'jashore', nameEn: 'Jashore', nameBn: 'যশোর', division: 'Khulna' },
  { shapeName: 'Jhenaidah', id: 'jhenaidah', nameEn: 'Jhenaidah', nameBn: 'ঝিনাইদহ', division: 'Khulna' },
  { shapeName: 'Khulna', id: 'khulna', nameEn: 'Khulna', nameBn: 'খুলনা', division: 'Khulna' },
  { shapeName: 'Kushtia', id: 'kushtia', nameEn: 'Kushtia', nameBn: 'কুষ্টিয়া', division: 'Khulna' },
  { shapeName: 'Magura', id: 'magura', nameEn: 'Magura', nameBn: 'মাগুরা', division: 'Khulna' },
  { shapeName: 'Meherpur', id: 'meherpur', nameEn: 'Meherpur', nameBn: 'মেহেরপুর', division: 'Khulna' },
  { shapeName: 'Narail', id: 'narail', nameEn: 'Narail', nameBn: 'নড়াইল', division: 'Khulna' },
  { shapeName: 'Satkhira', id: 'satkhira', nameEn: 'Satkhira', nameBn: 'সাতক্ষীরা', division: 'Khulna' },

  // Mymensingh Division (4)
  { shapeName: 'Jamalpur', id: 'jamalpur', nameEn: 'Jamalpur', nameBn: 'জামালপুর', division: 'Mymensingh' },
  { shapeName: 'Mymensingh', id: 'mymensingh', nameEn: 'Mymensingh', nameBn: 'ময়মনসিংহ', division: 'Mymensingh' },
  { shapeName: 'Netrakona', id: 'netrokona', nameEn: 'Netrokona', nameBn: 'নেত্রকোণা', division: 'Mymensingh' },
  { shapeName: 'Sherpur', id: 'sherpur', nameEn: 'Sherpur', nameBn: 'শেরপুর', division: 'Mymensingh' },

  // Rajshahi Division (8)
  { shapeName: 'Bogra', id: 'bogura', nameEn: 'Bogura', nameBn: 'বগুড়া', division: 'Rajshahi' },
  { shapeName: 'Joypurhat', id: 'joypurhat', nameEn: 'Joypurhat', nameBn: 'জয়পুরহাট', division: 'Rajshahi' },
  { shapeName: 'Naogaon', id: 'naogaon', nameEn: 'Naogaon', nameBn: 'নওগাঁ', division: 'Rajshahi' },
  { shapeName: 'Natore', id: 'natore', nameEn: 'Natore', nameBn: 'নাটোর', division: 'Rajshahi' },
  { shapeName: 'Nawabganj', id: 'chapainawabganj', nameEn: 'Chapainawabganj', nameBn: 'চাঁপাইনবাবগঞ্জ', division: 'Rajshahi' },
  { shapeName: 'Pabna', id: 'pabna', nameEn: 'Pabna', nameBn: 'পাবনা', division: 'Rajshahi' },
  { shapeName: 'Rajshahi', id: 'rajshahi', nameEn: 'Rajshahi', nameBn: 'রাজশাহী', division: 'Rajshahi' },
  { shapeName: 'Sirajganj', id: 'sirajganj', nameEn: 'Sirajganj', nameBn: 'সিরাজগঞ্জ', division: 'Rajshahi' },

  // Rangpur Division (8)
  { shapeName: 'Dinajpur', id: 'dinajpur', nameEn: 'Dinajpur', nameBn: 'দিনাজপুর', division: 'Rangpur' },
  { shapeName: 'Gaibandha', id: 'gaibandha', nameEn: 'Gaibandha', nameBn: 'গাইবান্ধা', division: 'Rangpur' },
  { shapeName: 'Kurigram', id: 'kurigram', nameEn: 'Kurigram', nameBn: 'কুড়িগ্রাম', division: 'Rangpur' },
  { shapeName: 'Lalmonirhat', id: 'lalmonirhat', nameEn: 'Lalmonirhat', nameBn: 'লালমনিরহাট', division: 'Rangpur' },
  { shapeName: 'Nilphamari', id: 'nilphamari', nameEn: 'Nilphamari', nameBn: 'নীলফামারী', division: 'Rangpur' },
  { shapeName: 'Panchagarh', id: 'panchagarh', nameEn: 'Panchagarh', nameBn: 'পঞ্চগড়', division: 'Rangpur' },
  { shapeName: 'Rangpur', id: 'rangpur', nameEn: 'Rangpur', nameBn: 'রংপুর', division: 'Rangpur' },
  { shapeName: 'Thakurgaon', id: 'thakurgaon', nameEn: 'Thakurgaon', nameBn: 'ঠাকুরগাঁও', division: 'Rangpur' },

  // Sylhet Division (4)
  { shapeName: 'Habiganj', id: 'habiganj', nameEn: 'Habiganj', nameBn: 'হবিগঞ্জ', division: 'Sylhet' },
  { shapeName: 'Maulvibazar', id: 'moulvibazar', nameEn: 'Moulvibazar', nameBn: 'মৌলভীবাজার', division: 'Sylhet' },
  { shapeName: 'Sunamganj', id: 'sunamganj', nameEn: 'Sunamganj', nameBn: 'সুনামগঞ্জ', division: 'Sylhet' },
  { shapeName: 'Sylhet', id: 'sylhet', nameEn: 'Sylhet', nameBn: 'সিলেট', division: 'Sylhet' }
];

async function fetchOrRead(filePath, url) {
  if (fs.existsSync(filePath)) {
    console.log(`Reading cached: ${filePath}`);
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  console.log(`Downloading: ${url}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const text = await res.text();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, text, 'utf8');
  return JSON.parse(text);
}

// Planar polygon centroid
function computeRingCentroid(ring) {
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
  if (Math.abs(area) < 1e-9) return ring[0];
  return [cx / (6 * area), cy / (6 * area)];
}

// Douglas-Peucker line simplification
function sqDistToSegment(p, p1, p2) {
  let x = p1[0], y = p1[1], dx = p2[0] - x, dy = p2[1] - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) { x = p2[0]; y = p2[1]; }
    else if (t > 0) { x += dx * t; y += dy * t; }
  }
  dx = p[0] - x; dy = p[1] - y;
  return dx * dx + dy * dy;
}

function simplifyDouglasPeucker(points, sqTolerance) {
  if (points.length <= 2) return points;
  let maxSqDist = 0, index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const sqD = sqDistToSegment(points[i], points[0], points[points.length - 1]);
    if (sqD > maxSqDist) {
      maxSqDist = sqD;
      index = i;
    }
  }
  if (maxSqDist > sqTolerance) {
    const left = simplifyDouglasPeucker(points.slice(0, index + 1), sqTolerance);
    const right = simplifyDouglasPeucker(points.slice(index), sqTolerance);
    return left.slice(0, -1).concat(right);
  }
  return [points[0], points[points.length - 1]];
}

// Point-in-polygon ray casting
export function isPointInPolygon(point, ring) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

async function build() {
  console.log('=== Building Bangladesh Map Assets ===');
  const adm0 = await fetchOrRead(ADM0_LOCAL, ADM0_URL);
  const adm2 = await fetchOrRead(ADM2_LOCAL, ADM2_URL);

  // 1. Determine bounding box from ADM0
  let minLon = Infinity, maxLon = -Infinity, minLat = Infinity, maxLat = -Infinity;
  function updateBBox(coords) {
    if (typeof coords[0] === 'number') {
      const [lon, lat] = coords;
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    } else {
      coords.forEach(updateBBox);
    }
  }
  updateBBox(adm0.features[0].geometry.coordinates);
  console.log(`Geographic BBox: Lon [${minLon.toFixed(5)}, ${maxLon.toFixed(5)}], Lat [${minLat.toFixed(5)}, ${maxLat.toFixed(5)}]`);

  // 2. Projection: Equirectangular with standard parallel phi0 = 24.0 deg
  const phi0 = 24.0 * Math.PI / 180;
  const cosPhi0 = Math.cos(phi0);
  const VIEWBOX_W = 1000;
  const VIEWBOX_H = 1200;
  const PADDING = 45; // balanced margins in viewBox

  const targetW = VIEWBOX_W - 2 * PADDING;
  const targetH = VIEWBOX_H - 2 * PADDING;

  const projXSpan = (maxLon - minLon) * cosPhi0;
  const projYSpan = (maxLat - minLat);

  const scale = Math.min(targetW / projXSpan, targetH / projYSpan);
  const renderedW = projXSpan * scale;
  const renderedH = projYSpan * scale;

  const offX = (VIEWBOX_W - renderedW) / 2;
  const offY = (VIEWBOX_H - renderedH) / 2;

  function projectLonLat([lon, lat]) {
    const px = offX + (lon - minLon) * cosPhi0 * scale;
    const py = offY + (maxLat - lat) * scale; // invert latitude for SVG top-down Y
    return [px, py];
  }

  // 3. Process and simplify ADM0 outline polygons
  // Tolerance in SVG pixels (viewBox space): 0.8 px gives crisp curves, preserves islands, and weighs ~6.5 KB
  const SIMPLIFY_TOLERANCE_PX = 0.8;
  const sqTol = SIMPLIFY_TOLERANCE_PX * SIMPLIFY_TOLERANCE_PX;

  let pathData = '';
  const projectedRings = [];

  const rawPolygons = adm0.features[0].geometry.type === 'MultiPolygon'
    ? adm0.features[0].geometry.coordinates
    : [adm0.features[0].geometry.coordinates];

  let totalRings = 0;
  let keptRings = 0;

  for (const poly of rawPolygons) {
    const outerRing = poly[0];
    totalRings++;
    const projected = outerRing.map(projectLonLat);
    const simplified = simplifyDouglasPeucker(projected, sqTol);
    if (simplified.length < 3) continue;

    projectedRings.push(simplified);
    keptRings++;

    // Format SVG sub-path: M x y L x y ... Z
    const ringCmd = simplified.map((p, idx) => {
      const x = p[0].toFixed(1);
      const y = p[1].toFixed(1);
      return idx === 0 ? `M${x} ${y}` : `L${x} ${y}`;
    }).join(' ') + ' Z';

    pathData += (pathData ? ' ' : '') + ringCmd;
  }

  const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX_W} ${VIEWBOX_H}">\n  <path d="${pathData}" fill="currentColor" />\n</svg>\n`;
  const svgBytes = Buffer.byteLength(svgContent, 'utf8');

  console.log(`Generated SVG: ${keptRings}/${totalRings} rings, size = ${(svgBytes / 1024).toFixed(2)} KB (${svgBytes} bytes)`);
  if (svgBytes > 15 * 1024) {
    throw new Error(`SVG size ${svgBytes} bytes exceeds 15 KB limit!`);
  }

  fs.mkdirSync(path.dirname(SVG_OUTPUT), { recursive: true });
  fs.writeFileSync(SVG_OUTPUT, svgContent, 'utf8');
  console.log(`Wrote SVG to: ${path.relative(ROOT, SVG_OUTPUT)}`);

  // 4. District Coordinates & Config
  const shapeMap = new Map();
  for (const feat of adm2.features) {
    shapeMap.set(feat.properties.shapeName, feat);
  }

  const districts = [];
  let dhakaId = null;

  for (const item of DISTRICT_CATALOG) {
    const feat = shapeMap.get(item.shapeName);
    if (!feat) {
      throw new Error(`District shapeName '${item.shapeName}' not found in ADM2 dataset!`);
    }

    // Determine representative centroid of primary polygon
    let mainRing = null;
    let maxArea = -1;
    const geom = feat.geometry;
    if (geom.type === 'Polygon') {
      mainRing = geom.coordinates[0];
    } else if (geom.type === 'MultiPolygon') {
      for (const p of geom.coordinates) {
        if (p[0].length > maxArea) {
          maxArea = p[0].length;
          mainRing = p[0];
        }
      }
    }

    const [lon, lat] = computeRingCentroid(mainRing);
    const [px, py] = projectLonLat([lon, lat]);

    // Normalized to 0..1 inside the 1000 x 1200 viewBox
    const normX = Number((px / VIEWBOX_W).toFixed(4));
    const normY = Number((py / VIEWBOX_H).toFixed(4));

    // Verify point lies inside the simplified outline
    let insideCountry = false;
    for (const ring of projectedRings) {
      if (isPointInPolygon([px, py], ring)) {
        insideCountry = true;
        break;
      }
    }

    if (!insideCountry) {
      console.warn(`WARNING: District ${item.id} (${normX}, ${normY}) projected to (${px.toFixed(1)}, ${py.toFixed(1)}) fell outside outline rings!`);
    }

    if (item.id === 'dhaka') {
      dhakaId = item.id;
    }

    districts.push({
      id: item.id,
      nameEn: item.nameEn,
      nameBn: item.nameBn,
      division: item.division,
      x: normX,
      y: normY,
      lat: Number(lat.toFixed(4)),
      lon: Number(lon.toFixed(4))
    });
  }

  districts.sort((a, b) => a.id.localeCompare(b.id));

  // Build division lookup lists
  const divisions = {
    Barishal: [],
    Chattogram: [],
    Dhaka: [],
    Khulna: [],
    Mymensingh: [],
    Rajshahi: [],
    Rangpur: [],
    Sylhet: []
  };
  for (const d of districts) {
    divisions[d.division].push(d.id);
  }
  for (const div of Object.keys(divisions)) {
    divisions[div].sort();
  }

  const jsContent = `/**
 * Bangladesh 64 Districts Configuration.
 * Coordinates (x, y) normalized [0..1] inside the 1000 x 1200 SVG viewBox.
 * Latitude and Longitude (lat, lon) in decimal degrees (WGS84).
 * Source: geoBoundaries ADM2 (CC BY 3.0 IGO BBS / OCHA ROAP).
 */

export const DHAKA_ID = '${dhakaId}';

export const DISTRICTS = ${JSON.stringify(districts, null, 2)};

const DISTRICT_MAP = new Map(DISTRICTS.map(d => [d.id, d]));

/**
 * Calculates the great-circle Haversine distance in kilometers between two district centroids.
 * @param {string} idA - District ID of first district.
 * @param {string} idB - District ID of second district.
 * @returns {number} Distance in kilometers rounded to 1 decimal place.
 */
export function distanceKm(idA, idB) {
  const dA = DISTRICT_MAP.get(idA);
  const dB = DISTRICT_MAP.get(idB);
  if (!dA || !dB) {
    throw new Error(\`Invalid district id: \${!dA ? idA : idB}\`);
  }
  if (idA === idB) return 0.0;
  const R = 6371; // Earth's mean radius in km
  const toRad = deg => (deg * Math.PI) / 180;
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

  fs.mkdirSync(path.dirname(DISTRICTS_OUTPUT), { recursive: true });
  fs.writeFileSync(DISTRICTS_OUTPUT, jsContent, 'utf8');
  console.log(`Wrote districts config (${districts.length} districts) to: ${path.relative(ROOT, DISTRICTS_OUTPUT)}`);

  // 5. Generate Simplified District Boundary Paths SVG
  // Tolerance in SVG pixels (viewBox space): 1.6 px produces ~85.8 KB raw (< 90 KB budget)
  // Zero bbox clipping, clean visual fidelity when styled individually from outside.
  const SIMPLIFY_TOLERANCE_DISTRICTS_PX = 1.6;
  const sqTolDistricts = SIMPLIFY_TOLERANCE_DISTRICTS_PX * SIMPLIFY_TOLERANCE_DISTRICTS_PX;

  const districtSvgPaths = [];
  for (const d of districts) {
    const item = DISTRICT_CATALOG.find(c => c.id === d.id);
    const feat = shapeMap.get(item.shapeName);
    const geom = feat.geometry;
    const rawPolys = geom.type === 'MultiPolygon' ? geom.coordinates : [geom.coordinates];
    let pathD = '';

    for (const poly of rawPolys) {
      for (const ring of poly) {
        const projected = ring.map(projectLonLat);
        const simplified = simplifyDouglasPeucker(projected, sqTolDistricts);
        if (simplified.length < 3) continue;

        const ringCmd = simplified.map((p, idx) => {
          const x = p[0].toFixed(1);
          const y = p[1].toFixed(1);
          return idx === 0 ? `M${x} ${y}` : `L${x} ${y}`;
        }).join(' ') + ' Z';

        pathD += (pathD ? ' ' : '') + ringCmd;
      }
    }

    districtSvgPaths.push(`  <path id="${d.id}" d="${pathD}" fill="currentColor" />`);
  }

  const districtsSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX_W} ${VIEWBOX_H}">\n${districtSvgPaths.join('\n')}\n</svg>\n`;
  const districtsSvgBytes = Buffer.byteLength(districtsSvgContent, 'utf8');

  console.log(`Generated Districts SVG: 64 paths, size = ${(districtsSvgBytes / 1024).toFixed(2)} KB (${districtsSvgBytes} bytes) [tolerance = ${SIMPLIFY_TOLERANCE_DISTRICTS_PX}px]`);
  if (districtsSvgBytes > 90 * 1024) {
    throw new Error(`Districts SVG size ${districtsSvgBytes} bytes exceeds 90 KB limit!`);
  }

  fs.mkdirSync(path.dirname(DISTRICTS_SVG_OUTPUT), { recursive: true });
  fs.writeFileSync(DISTRICTS_SVG_OUTPUT, districtsSvgContent, 'utf8');
  console.log(`Wrote districts SVG to: ${path.relative(ROOT, DISTRICTS_SVG_OUTPUT)}`);
  console.log('Build complete successfully.');
}

build().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});
