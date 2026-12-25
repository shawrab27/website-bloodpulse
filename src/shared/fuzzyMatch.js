/**
 * Lightweight client-side typo-tolerant matcher for districts and local areas.
 * Handles case, punctuation, substring, and small typos (Levenshtein distance <= 2).
 */
const SPELLING_ALIASES = {
  chittagong: 'chattogram',
  chitagong: 'chattogram',
  ctg: 'chattogram',
  barisal: 'barishal',
  comilla: 'cumilla',
  jessore: 'jashore',
  bogra: 'bogura',
  laxmipur: 'lakshmipur',
  laksmipur: 'lakshmipur',
  laxmi: 'lakshmipur',
  bbaria: 'brahmanbaria',
  bramanbaria: 'brahmanbaria',
  mymensing: 'mymensingh',
  narayangonj: 'narayanganj',
  munshigonj: 'munshiganj',
  sirajgonj: 'sirajganj',
  chapainawabganj: 'chapai nawabganj',
  coxsbazar: 'coxs bazar',
};

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/['’`.]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const prev = new Array(n + 1);
  const curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

export function fuzzyMatchDistricts(query, districts) {
  const raw = normalize(query);
  if (!raw) return [];
  const compact = raw.replace(/\s+/g, '');
  const q = SPELLING_ALIASES[raw] || SPELLING_ALIASES[compact] || raw;
  const maxDist = q.length <= 4 ? 1 : 2;
  const scored = [];

  for (const d of districts) {
    const en = normalize(d.nameEn);
    const bn = normalize(d.nameBn);
    const div = normalize(d.division);

    let score = 999;
    if (en === q || bn === q) score = 0;
    else if (en.startsWith(q) || bn.startsWith(q)) score = 1;
    else if (en.includes(q) || bn.includes(q) || div.includes(q)) score = 2;
    else {
      const distEn = editDistance(q, en);
      const distPrefix = editDistance(q, en.slice(0, q.length));
      const best = Math.min(distEn, distPrefix);
      if (best <= maxDist) score = 3 + best;
    }

    if (score < 999) scored.push({ district: d, score });
  }

  scored.sort((a, b) => a.score - b.score || a.district.nameEn.localeCompare(b.district.nameEn));
  return scored.map((s) => s.district);
}
