import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SVG_PATH = path.join(ROOT, 'src', 'assets', 'geo', 'bangladesh.svg');
const DISTRICTS_SVG_PATH = path.join(ROOT, 'src', 'assets', 'geo', 'districts.svg');
const DISTRICTS_PATH = path.join(ROOT, 'src', 'config', 'districts.js');

const EXPECTED_DIVISIONS = [
  'Barishal',
  'Chattogram',
  'Dhaka',
  'Khulna',
  'Mymensingh',
  'Rajshahi',
  'Rangpur',
  'Sylhet'
];

// Ray-casting point-in-polygon algorithm
function isPointInRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

// Parse SVG path rings (M x y L x y ... Z)
function parseSvgPathRings(svgContent) {
  const dMatch = svgContent.match(/d="([^"]+)"/);
  if (!dMatch) throw new Error('Could not find d attribute in SVG');
  const d = dMatch[1];

  const subpaths = d.split(/(?=M)/);
  const rings = [];

  for (const sp of subpaths) {
    const trimmed = sp.trim();
    if (!trimmed) continue;
    const tokens = trimmed.replace(/[MLZ]/g, ' $& ').trim().split(/\s+/);
    const ring = [];
    let i = 0;
    while (i < tokens.length) {
      const cmd = tokens[i];
      if (cmd === 'M' || cmd === 'L') {
        const x = parseFloat(tokens[i + 1]);
        const y = parseFloat(tokens[i + 2]);
        ring.push([x, y]);
        i += 3;
      } else if (cmd === 'Z') {
        i += 1;
      } else {
        i++;
      }
    }
    if (ring.length >= 3) {
      rings.push(ring);
    }
  }
  return rings;
}

async function verify() {
  console.log('=============================================');
  console.log('   Bangladesh Map Verification Test Suite    ');
  console.log('=============================================');

  // 1. Verify SVG file
  assert(fs.existsSync(SVG_PATH), `Missing SVG file: ${SVG_PATH}`);
  const svgStat = fs.statSync(SVG_PATH);
  const svgContent = fs.readFileSync(SVG_PATH, 'utf8');

  console.log(`[PASS] SVG exists (${(svgStat.size / 1024).toFixed(2)} KB, ${svgStat.size} bytes)`);
  assert(svgStat.size <= 15 * 1024, `SVG size (${svgStat.size} B) exceeds 15 KB limit!`);
  console.log(`[PASS] SVG size <= 15 KB`);

  assert(svgContent.includes('viewBox="0 0 1000 1200"'), 'SVG missing viewBox="0 0 1000 1200"');
  console.log(`[PASS] SVG viewBox is "0 0 1000 1200"`);

  assert(svgContent.includes('fill="currentColor"'), 'SVG missing fill="currentColor"');
  console.log(`[PASS] SVG fill is "currentColor"`);

  const rings = parseSvgPathRings(svgContent);
  console.log(`[PASS] Parsed ${rings.length} polygon outline rings from SVG path`);
  assert(rings.length > 0, 'No valid polygon rings parsed from SVG');

  // 2. Verify Districts SVG file (Item 1)
  assert(fs.existsSync(DISTRICTS_SVG_PATH), `Missing districts SVG file: ${DISTRICTS_SVG_PATH}`);
  const districtsSvgStat = fs.statSync(DISTRICTS_SVG_PATH);
  const districtsSvgContent = fs.readFileSync(DISTRICTS_SVG_PATH, 'utf8');

  console.log(`[PASS] Districts SVG exists (${(districtsSvgStat.size / 1024).toFixed(2)} KB, ${districtsSvgStat.size} bytes)`);
  assert(districtsSvgStat.size <= 90 * 1024, `Districts SVG size (${districtsSvgStat.size} B) exceeds 90 KB budget!`);
  console.log(`[PASS] Districts SVG size <= 90 KB raw budget`);

  assert(districtsSvgContent.includes('viewBox="0 0 1000 1200"'), 'Districts SVG missing viewBox="0 0 1000 1200"');
  console.log(`[PASS] Districts SVG viewBox is "0 0 1000 1200"`);

  assert(!districtsSvgContent.includes('stroke='), 'Districts SVG must have no stroke attributes');
  console.log(`[PASS] Districts SVG contains no stroke attributes`);

  // Parse district paths and their bounding boxes
  const pathRegex = /<path\s+id="([^"]+)"\s+d="([^"]+)"\s+fill="currentColor"\s*\/>/g;
  let pathMatch;
  const districtPathsMap = new Map();

  while ((pathMatch = pathRegex.exec(districtsSvgContent)) !== null) {
    const pId = pathMatch[1];
    const pD = pathMatch[2];
    
    // Extract vertices
    const tokens = pD.replace(/[MLZ]/g, ' $& ').trim().split(/\s+/);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    let i = 0;
    while (i < tokens.length) {
      const cmd = tokens[i];
      if (cmd === 'M' || cmd === 'L') {
        const x = parseFloat(tokens[i + 1]);
        const y = parseFloat(tokens[i + 2]);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        i += 3;
      } else {
        i++;
      }
    }

    districtPathsMap.set(pId, {
      id: pId,
      bbox: { minX, maxX, minY, maxY }
    });
  }

  assert.strictEqual(districtPathsMap.size, 64, `Expected exactly 64 <path> elements in districts SVG, got ${districtPathsMap.size}`);
  console.log(`[PASS] Districts SVG contains exactly 64 <path> elements`);

  // 3. Load Districts Module (Item 2)
  assert(fs.existsSync(DISTRICTS_PATH), `Missing districts module: ${DISTRICTS_PATH}`);
  const districtsModule = await import(`file://${DISTRICTS_PATH}`);

  const { DISTRICTS, DHAKA_ID, DIVISIONS, distanceKm } = districtsModule;

  assert(Array.isArray(DISTRICTS), 'DISTRICTS must be an array');
  assert.strictEqual(DISTRICTS.length, 64, `Expected exactly 64 districts, received ${DISTRICTS.length}`);
  console.log(`[PASS] Exactly 64 districts present in DISTRICTS`);

  assert.strictEqual(DHAKA_ID, 'dhaka', `Expected DHAKA_ID to be 'dhaka', got '${DHAKA_ID}'`);
  console.log(`[PASS] DHAKA_ID export is '${DHAKA_ID}'`);

  // 4. Verify Unique IDs, Lat/Lon Bounds, and Path BBoxes (Item 3)
  const idSet = new Set();
  const divisionCounts = {};
  for (const div of EXPECTED_DIVISIONS) {
    divisionCounts[div] = 0;
  }

  const failures = [];
  const bboxFailures = [];

  for (const d of DISTRICTS) {
    // Unique ID check
    assert(d.id && typeof d.id === 'string', `Invalid id: ${d.id}`);
    assert(!idSet.has(d.id), `Duplicate district id found: ${d.id}`);
    idSet.add(d.id);

    // Matching path in districts SVG
    assert(districtPathsMap.has(d.id), `Districts SVG missing <path id="${d.id}">`);

    // English Name check
    assert(d.nameEn && typeof d.nameEn === 'string', `Missing nameEn for ${d.id}`);

    // Division check
    assert(EXPECTED_DIVISIONS.includes(d.division), `Unexpected division '${d.division}' for ${d.id}`);
    divisionCounts[d.division] = (divisionCounts[d.division] || 0) + 1;

    // Coordinate range check
    assert(typeof d.x === 'number' && d.x >= 0 && d.x <= 1, `Invalid x coordinate for ${d.id}: ${d.x}`);
    assert(typeof d.y === 'number' && d.y >= 0 && d.y <= 1, `Invalid y coordinate for ${d.id}: ${d.y}`);

    // Lat / Lon check (Bangladesh bounding box: Lat ~20.5..26.7, Lon ~88.0..92.7)
    assert(typeof d.lat === 'number', `Missing or invalid lat for ${d.id}`);
    assert(typeof d.lon === 'number', `Missing or invalid lon for ${d.id}`);
    assert(d.lat >= 20.5 && d.lat <= 26.7, `Latitude ${d.lat} for ${d.id} is outside Bangladesh bounds [20.5, 26.7]`);
    assert(d.lon >= 88.0 && d.lon <= 92.7, `Longitude ${d.lon} for ${d.id} is outside Bangladesh bounds [88.0, 92.7]`);

    // Path bbox contains (x, y)
    const svgX = d.x * 1000;
    const svgY = d.y * 1200;
    const pathInfo = districtPathsMap.get(d.id);
    const { minX, maxX, minY, maxY } = pathInfo.bbox;
    // Tolerance of 0.5px for floating point rounding
    const insideBBox = svgX >= minX - 0.5 && svgX <= maxX + 0.5 && svgY >= minY - 0.5 && svgY <= maxY + 0.5;
    if (!insideBBox) {
      bboxFailures.push({ id: d.id, svgX, svgY, bbox: pathInfo.bbox });
    }

    // Point in polygon check (denormalized into SVG viewBox 1000 x 1200)
    let insideOutline = false;
    for (const ring of rings) {
      if (isPointInRing([svgX, svgY], ring)) {
        insideOutline = true;
        break;
      }
    }

    if (!insideOutline) {
      failures.push({ id: d.id, name: d.nameEn, x: d.x, y: d.y, svgX, svgY });
    }
  }

  assert.strictEqual(idSet.size, 64, 'Districts do not contain 64 unique IDs');
  console.log(`[PASS] All 64 district IDs are unique and mapped to district paths`);

  // Path BBox contains (x, y) assertion
  if (bboxFailures.length > 0) {
    console.error(`[FAIL] ${bboxFailures.length} districts failed path bbox check:`, bboxFailures);
    assert.strictEqual(bboxFailures.length, 0, `${bboxFailures.length} districts fell outside their path bbox`);
  }
  console.log(`[PASS] All 64 district path bounding boxes strictly contain their (x, y) coordinate`);

  // Lat / Lon bounds pass
  console.log(`[PASS] All 64 district centroids have decimal lat/lon within Bangladesh bounds`);

  // 5. Verify DIVISIONS export (sum of lists is 64)
  assert(DIVISIONS && typeof DIVISIONS === 'object', 'Missing DIVISIONS export');
  const divisionKeys = Object.keys(DIVISIONS).sort();
  assert.deepStrictEqual(divisionKeys, [...EXPECTED_DIVISIONS].sort(), 'DIVISIONS keys do not match expected divisions');
  
  let totalDivisionDistricts = 0;
  const divisionIdSet = new Set();

  for (const [divName, list] of Object.entries(DIVISIONS)) {
    assert(Array.isArray(list), `Division ${divName} must be an array of district IDs`);
    assert(list.length > 0, `Division ${divName} cannot be empty`);
    totalDivisionDistricts += list.length;
    for (const did of list) {
      assert(idSet.has(did), `Unknown district ID '${did}' in division '${divName}'`);
      assert(!divisionIdSet.has(did), `Duplicate district ID '${did}' in division lists`);
      divisionIdSet.add(did);
      // Verify district object agrees on division
      const dObj = DISTRICTS.find(d => d.id === did);
      assert.strictEqual(dObj.division, divName, `District '${did}' division mismatch: ${dObj.division} vs ${divName}`);
    }
  }

  assert.strictEqual(totalDivisionDistricts, 64, `Expected sum of division lists to be 64, got ${totalDivisionDistricts}`);
  assert.strictEqual(divisionIdSet.size, 64, `Expected 64 unique district IDs across divisions, got ${divisionIdSet.size}`);
  console.log(`[PASS] Sum of DIVISIONS lists is exactly 64 with 0 duplicates:`);
  for (const [div, list] of Object.entries(DIVISIONS)) {
    console.log(`       - ${div.padEnd(12)}: ${list.length} districts`);
  }

  // 6. Verify distanceKm function export and calculate Chattogram <-> Dhaka
  assert(typeof distanceKm === 'function', 'Missing distanceKm function export');
  assert.strictEqual(distanceKm('dhaka', 'dhaka'), 0, 'distanceKm from district to itself must be 0');

  const distCtgDhaka = distanceKm('chattogram', 'dhaka');
  const distDhakaCtg = distanceKm('dhaka', 'chattogram');
  assert.strictEqual(distCtgDhaka, distDhakaCtg, 'distanceKm must be symmetric');
  assert(distCtgDhaka > 200 && distCtgDhaka < 250, `Expected distance between Chattogram and Dhaka to be ~223 km, got ${distCtgDhaka}`);

  console.log(`[PASS] distanceKm function is symmetric and accurate`);
  console.log(`-------------------------------------------------------------`);
  console.log(`[APPROXIMATE] Haversine distance (Chattogram <-> Dhaka): ${distCtgDhaka} km`);
  console.log(`-------------------------------------------------------------`);

  // 7. Point in outline polygon assertions
  if (failures.length > 0) {
    console.error(`[FAIL] ${failures.length} districts fell outside the SVG outline polygon:`, failures);
    assert.strictEqual(failures.length, 0, `${failures.length} districts failed point-in-polygon`);
  }
  console.log(`[PASS] 64/64 districts lie strictly inside the SVG outline polygon`);

  console.log('=============================================');
  console.log('   ALL VERIFICATION ASSERTIONS PASSED!       ');
  console.log('=============================================');
}

verify().catch(err => {
  console.error('\nVerification FAILED:', err);
  process.exit(1);
});
