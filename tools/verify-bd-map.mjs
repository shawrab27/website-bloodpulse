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
const LAZY_DIR = path.join(ROOT, 'public', 'geo', 'districts');
const RAW_ADM3_PATH = path.join(__dirname, 'data', 'hdx', 'bgd_admin3.geojson');

const EXPECTED_DIVISIONS = [
  'Barishal',
  'Chattogram',
  'Dhaka',
  'Khulna',
  'Mymensingh',
  'Rajshahi',
  'Rangpur',
  'Sylhet',
];

const REQUIRED_SPELLINGS = ['Chattogram', 'Barishal', 'Cumilla', 'Jashore', 'Bogura'];
const FORBIDDEN_OLD_SPELLINGS = ['Chittagong', 'Barisal', 'Comilla', 'Jessore', 'Bogra'];

function parseSvgRings(d) {
  const rings = [];
  const subpaths = d.split(/(?=M)/);
  for (const sp of subpaths) {
    const trimmed = sp.trim();
    if (!trimmed) continue;
    const tokens = trimmed.replace(/[MLZ]/g, ' $& ').trim().split(/\s+/);
    const ring = [];
    for (let i = 0; i < tokens.length; ) {
      const cmd = tokens[i];
      if (cmd === 'M' || cmd === 'L') {
        ring.push([parseFloat(tokens[i + 1]), parseFloat(tokens[i + 2])]);
        i += 3;
      } else {
        i += 1;
      }
    }
    if (ring.length >= 3) rings.push(ring);
  }
  return rings;
}

function pointInRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPathEvenOdd(pt, rings) {
  // Even-odd rule matches SVG fill-rule="evenodd" for outer rings + holes
  let count = 0;
  for (const r of rings) {
    if (pointInRing(pt, r)) count++;
  }
  return count % 2 === 1;
}

async function verify() {
  console.log('====================================================');
  console.log('  HDX COD-AB Bangladesh Map Verification Suite');
  console.log('====================================================');

  // 1. National outline SVG
  assert(fs.existsSync(SVG_PATH), `Missing ${SVG_PATH}`);
  const natSvg = fs.readFileSync(SVG_PATH, 'utf8');
  assert(natSvg.includes('viewBox="0 0 1000 1200"'), 'bangladesh.svg wrong viewBox');
  const natD = natSvg.match(/d="([^"]+)"/)?.[1];
  assert(natD, 'bangladesh.svg missing path d');
  const natRings = parseSvgRings(natD);
  console.log(`[PASS] bangladesh.svg: ${(fs.statSync(SVG_PATH).size / 1024).toFixed(2)} KB, ${natRings.length} rings`);

  // 2. Districts SVG
  assert(fs.existsSync(DISTRICTS_SVG_PATH), `Missing ${DISTRICTS_SVG_PATH}`);
  const distSvg = fs.readFileSync(DISTRICTS_SVG_PATH, 'utf8');
  assert(distSvg.includes('viewBox="0 0 1000 1200"'), 'districts.svg wrong viewBox');
  assert(!distSvg.includes('stroke='), 'districts.svg should not hardcode stroke attributes');
  const pathRegex = /<path\s+id="([^"]+)"[^>]*\sd="([^"]+)"/g;
  const svgPaths = new Map();
  let m;
  while ((m = pathRegex.exec(distSvg)) !== null) {
    svgPaths.set(m[1], m[2]);
  }
  assert.strictEqual(svgPaths.size, 64, `Expected 64 district paths, got ${svgPaths.size}`);
  console.log(`[PASS] districts.svg: ${(fs.statSync(DISTRICTS_SVG_PATH).size / 1024).toFixed(2)} KB, exactly 64 <path> elements`);

  // Verify shared border topology inside districts.svg (adjacent districts share identical rounded vertices/edges)
  const edgeCounts = new Map();
  for (const dStr of svgPaths.values()) {
    const rings = parseSvgRings(dStr);
    for (const r of rings) {
      for (let i = 0; i < r.length; i++) {
        const a = `${r[i][0]},${r[i][1]}`;
        const b = `${r[(i + 1) % r.length][0]},${r[(i + 1) % r.length][1]}`;
        if (a === b) continue;
        const k = a < b ? `${a}|${b}` : `${b}|${a}`;
        edgeCounts.set(k, (edgeCounts.get(k) || 0) + 1);
      }
    }
  }
  let sharedEdges = 0;
  for (const c of edgeCounts.values()) if (c >= 2) sharedEdges++;
  assert(sharedEdges > 500, `Expected >500 shared border edges in simplified districts.svg, got ${sharedEdges}`);
  console.log(`[PASS] Shared-border topology preserved in districts.svg: ${sharedEdges}/${edgeCounts.size} shared edges`);

  // 3. districts.js module + spellings
  const { DISTRICTS, DIVISIONS, DHAKA_ID, MAP_ATTRIBUTION, distanceKm } = await import(`file://${DISTRICTS_PATH}`);
  assert.strictEqual(DISTRICTS.length, 64, `Expected 64 districts in districts.js, got ${DISTRICTS.length}`);
  assert.strictEqual(DHAKA_ID, 'dhaka', 'DHAKA_ID must be dhaka');
  assert(MAP_ATTRIBUTION && MAP_ATTRIBUTION.license && MAP_ATTRIBUTION.source, 'Missing MAP_ATTRIBUTION');

  const names = DISTRICTS.map((d) => d.nameEn);
  for (const req of REQUIRED_SPELLINGS) {
    assert(names.includes(req), `Missing required current spelling: ${req}`);
  }
  for (const old of FORBIDDEN_OLD_SPELLINGS) {
    assert(!names.includes(old), `Found forbidden outdated spelling: ${old}`);
  }
  console.log(`[PASS] Current BBS spellings verified: ${REQUIRED_SPELLINGS.join(', ')}`);

  const idSet = new Set();
  const pcodeToId = new Map();
  let sumUpazilasInConfig = 0;
  for (const d of DISTRICTS) {
    assert(!idSet.has(d.id), `Duplicate district id: ${d.id}`);
    idSet.add(d.id);
    pcodeToId.set(d.pcode, d.id);
    assert(svgPaths.has(d.id), `Missing SVG path for ${d.id}`);
    assert(EXPECTED_DIVISIONS.includes(d.division), `Invalid division ${d.division}`);
    assert(d.lat >= 20.5 && d.lat <= 26.7, `Lat out of bounds for ${d.id}: ${d.lat}`);
    assert(d.lon >= 88.0 && d.lon <= 92.7, `Lon out of bounds for ${d.id}: ${d.lon}`);
    assert(Number.isInteger(d.upazilaCount) && d.upazilaCount > 0, `Invalid upazilaCount for ${d.id}`);
    sumUpazilasInConfig += d.upazilaCount;
  }

  let divTotal = 0;
  for (const [div, list] of Object.entries(DIVISIONS)) {
    divTotal += list.length;
    console.log(`       - ${div.padEnd(11)}: ${String(list.length).padStart(2)} districts`);
  }
  assert.strictEqual(divTotal, 64, `DIVISIONS sum mismatch: ${divTotal}`);
  assert(distanceKm('chattogram', 'dhaka') > 200 && distanceKm('chattogram', 'dhaka') < 250, 'distanceKm sanity failed');

  // 4. Verify all 64 lazy-loaded district JSON files + upazila assignment + label-in-polygon
  assert(fs.existsSync(LAZY_DIR), `Missing lazy districts dir: ${LAZY_DIR}`);
  const jsonFiles = fs.readdirSync(LAZY_DIR).filter((f) => f.endsWith('.json')).sort();
  assert.strictEqual(jsonFiles.length, 64, `Expected 64 lazy district JSON files, got ${jsonFiles.length}`);

  const seenUpazilaPcodes = new Set();
  const upazilaOwner = new Map();
  let totalUpazilas = 0;
  let totalBytes = 0;
  let minBytes = Infinity;
  let maxBytes = 0;
  let labelsOutside = 0;
  const gaps = [];

  for (const d of DISTRICTS) {
    const fp = path.join(LAZY_DIR, `${d.id}.json`);
    assert(fs.existsSync(fp), `Missing lazy JSON for ${d.id}`);
    const stat = fs.statSync(fp);
    totalBytes += stat.size;
    if (stat.size < minBytes) minBytes = stat.size;
    if (stat.size > maxBytes) maxBytes = stat.size;

    const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    assert.strictEqual(data.id, d.id);
    assert.strictEqual(data.nameEn, d.nameEn);
    assert.strictEqual(data.pcode, d.pcode);
    assert(Array.isArray(data.upazilas) && data.upazilas.length > 0, `${d.id} has no upazilas`);
    assert.strictEqual(data.upazilas.length, d.upazilaCount, `${d.id} upazilaCount mismatch`);
    const actualCC = data.upazilas.filter((u) => /city corporation/i.test(u.nameEn)).length;
    assert.strictEqual(d.cityCorpCount, actualCC, `${d.id} cityCorpCount mismatch`);
    assert.strictEqual(d.upazilaOnlyCount + d.cityCorpCount, d.upazilaCount, `${d.id} area sum mismatch`);
    assert.strictEqual(d.hasCityCorp, actualCC > 0, `${d.id} hasCityCorp mismatch`);

    const localEdgeCounts = new Map();
    for (const u of data.upazilas) {
      assert(u.pcode && u.nameEn && u.d, `Incomplete upazila in ${d.id}`);
      assert(!seenUpazilaPcodes.has(u.pcode), `Duplicate upazila pcode: ${u.pcode}`);
      seenUpazilaPcodes.add(u.pcode);
      upazilaOwner.set(u.pcode, d.pcode);
      totalUpazilas++;

      const rings = parseSvgRings(u.d);
      assert(rings.length > 0, `Empty SVG rings for ${u.nameEn} (${u.pcode})`);
      if (!pointInPathEvenOdd([u.labelX, u.labelY], rings)) {
        labelsOutside++;
        gaps.push(`Label outside polygon: ${d.nameEn} > ${u.nameEn} (${u.pcode})`);
      }
      for (const r of rings) {
        for (let i = 0; i < r.length; i++) {
          const a = `${r[i][0]},${r[i][1]}`;
          const b = `${r[(i + 1) % r.length][0]},${r[(i + 1) % r.length][1]}`;
          if (a === b) continue;
          const k = a < b ? `${a}|${b}` : `${b}|${a}`;
          localEdgeCounts.set(k, (localEdgeCounts.get(k) || 0) + 1);
        }
      }
    }

    if (data.upazilas.length > 1) {
      let localShared = 0;
      for (const c of localEdgeCounts.values()) if (c >= 2) localShared++;
      if (localShared === 0) {
        gaps.push(`No shared internal upazila edges in ${d.nameEn} (${d.id})`);
      }
    }
  }

  assert.strictEqual(totalUpazilas, sumUpazilasInConfig, 'Config vs JSON upazila count mismatch');
  console.log(`[PASS] 64/64 lazy district JSONs valid: ${totalUpazilas} upazilas assigned, 0 duplicates`);
  console.log(
    `       JSON sizes: total ${(totalBytes / 1024).toFixed(1)} KB, min ${(minBytes / 1024).toFixed(1)} KB, avg ${(totalBytes / 64 / 1024).toFixed(1)} KB, max ${(maxBytes / 1024).toFixed(1)} KB`
  );
  console.log(`[INFO] Upazila labels outside own polygon: ${labelsOutside}`);

  // 5. Cross-check against raw HDX ADM3 source file if present
  if (fs.existsSync(RAW_ADM3_PATH)) {
    const rawAdm3 = JSON.parse(fs.readFileSync(RAW_ADM3_PATH, 'utf8'));
    let missingFromJson = 0;
    let wrongParent = 0;
    for (const f of rawAdm3.features) {
      const up = f.properties.adm3_pcode;
      const parent = f.properties.adm2_pcode;
      if (!upazilaOwner.has(up)) {
        missingFromJson++;
        gaps.push(`Missing ADM3 feature in JSONs: ${f.properties.adm3_name} (${up})`);
      } else if (upazilaOwner.get(up) !== parent) {
        wrongParent++;
        gaps.push(`Wrong parent for ${f.properties.adm3_name} (${up}): expected ${parent}, got ${upazilaOwner.get(up)}`);
      }
    }
    assert.strictEqual(missingFromJson, 0, `${missingFromJson} raw ADM3 upazilas missing from lazy JSONs`);
    assert.strictEqual(wrongParent, 0, `${wrongParent} ADM3 upazilas assigned to wrong district`);
    console.log(`[PASS] Cross-check vs raw HDX ADM3: ${rawAdm3.features.length}/${rawAdm3.features.length} upazilas matched, 0 missing, 0 wrong district`);
  } else {
    console.log('[INFO] Raw HDX ADM3 file not present locally; skipped raw source cross-check');
  }

  // Spot check Lakshmipur & Nilphamari
  for (const id of ['lakshmipur', 'nilphamari']) {
    const data = JSON.parse(fs.readFileSync(path.join(LAZY_DIR, `${id}.json`), 'utf8'));
    console.log(`[INFO] ${data.nameEn}: ${data.upazilas.length} upazilas -> ${data.upazilas.map((u) => u.nameEn).join(', ')}`);
  }

  if (gaps.length > 0) {
    console.warn(`[WARN] ${gaps.length} gap(s) reported:`);
    gaps.forEach((g) => console.warn(`  - ${g}`));
  } else {
    console.log('[PASS] 0 gaps detected.');
  }

  console.log('====================================================');
  console.log('  ALL MAP VERIFICATION CHECKS PASSED');
  console.log('====================================================');
}

verify().catch((err) => {
  console.error('\nVerification FAILED:', err);
  process.exit(1);
});
