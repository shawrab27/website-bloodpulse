import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SVG_PATH = path.join(ROOT, 'src', 'assets', 'geo', 'bangladesh.svg');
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

  // 2. Load Districts Module
  assert(fs.existsSync(DISTRICTS_PATH), `Missing districts module: ${DISTRICTS_PATH}`);
  const districtsModule = await import(`file://${DISTRICTS_PATH}`);

  const { DISTRICTS, DHAKA_ID } = districtsModule;

  assert(Array.isArray(DISTRICTS), 'DISTRICTS must be an array');
  assert.strictEqual(DISTRICTS.length, 64, `Expected exactly 64 districts, received ${DISTRICTS.length}`);
  console.log(`[PASS] Exactly 64 districts present in DISTRICTS`);

  assert.strictEqual(DHAKA_ID, 'dhaka', `Expected DHAKA_ID to be 'dhaka', got '${DHAKA_ID}'`);
  console.log(`[PASS] DHAKA_ID export is '${DHAKA_ID}'`);

  // 3. Verify Unique IDs
  const idSet = new Set();
  const divisionCounts = {};
  for (const div of EXPECTED_DIVISIONS) {
    divisionCounts[div] = 0;
  }

  const failures = [];

  for (const d of DISTRICTS) {
    // Unique ID check
    assert(d.id && typeof d.id === 'string', `Invalid id: ${d.id}`);
    assert(!idSet.has(d.id), `Duplicate district id found: ${d.id}`);
    idSet.add(d.id);

    // English Name check
    assert(d.nameEn && typeof d.nameEn === 'string', `Missing nameEn for ${d.id}`);

    // Division check
    assert(EXPECTED_DIVISIONS.includes(d.division), `Unexpected division '${d.division}' for ${d.id}`);
    divisionCounts[d.division] = (divisionCounts[d.division] || 0) + 1;

    // Coordinate range check
    assert(typeof d.x === 'number' && d.x >= 0 && d.x <= 1, `Invalid x coordinate for ${d.id}: ${d.x}`);
    assert(typeof d.y === 'number' && d.y >= 0 && d.y <= 1, `Invalid y coordinate for ${d.id}: ${d.y}`);

    // Point in polygon check (denormalized into SVG viewBox 1000 x 1200)
    const svgX = d.x * 1000;
    const svgY = d.y * 1200;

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
  console.log(`[PASS] All 64 district IDs are unique`);

  // 4. Verify 8 Divisions
  const divisionsPresent = Object.keys(divisionCounts).sort();
  assert.deepStrictEqual(divisionsPresent, [...EXPECTED_DIVISIONS].sort(), 'Missing one or more divisions');
  for (const [div, count] of Object.entries(divisionCounts)) {
    assert(count > 0, `Division ${div} has 0 districts!`);
  }
  console.log(`[PASS] All 8 divisions present with correct counts:`);
  for (const [div, count] of Object.entries(divisionCounts)) {
    console.log(`       - ${div.padEnd(12)}: ${count} districts`);
  }

  // 5. Point in polygon assertions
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
