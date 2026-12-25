/**
 * Shared anonymous read-only client for BloodPulse public data.
 * Base URL comes from VITE_API_BASE_URL (empty locally so Vite dev proxy handles /api).
 * Strict field allowlists prevent any phone, email, or personal data from reaching UI code.
 */

const RAW_BASE = (import.meta.env?.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = 45000;

const BLOCKED_QUERY_KEYS = new Set(['name', 'phone', 'phone_number', 'mobile', 'username', 'email', 'q', 'search']);

function safeStr(val, fallback = '') {
  return typeof val === 'string' ? val.trim() : fallback;
}

function safeNum(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

function buildUrl(path, params = {}) {
  if (typeof path !== 'string' || !path.startsWith('/api/')) {
    throw new Error('Only /api/ paths are allowed.');
  }
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || String(v).trim() === '') return;
    search.set(k, String(v).trim());
  });
  const qs = search.toString();
  return `${RAW_BASE}${path}${qs ? `?${qs}` : ''}`;
}

async function apiGet(path, params = {}, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const url = buildUrl(path, params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      signal: controller.signal,
    });
    if (!res.ok) {
      return { ok: false, kind: 'http', status: res.status };
    }
    const data = await res.json();
    return { ok: true, data };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return { ok: false, kind: 'timeout', status: 0 };
    }
    return { ok: false, kind: 'network', status: 0 };
  } finally {
    clearTimeout(timer);
  }
}

export async function getPublicStats() {
  const res = await apiGet('/api/public/stats/');
  if (!res.ok) return res;
  return {
    ok: true,
    data: {
      registeredDonors: safeNum(res.data?.registered_donors),
      districtsCovered: safeNum(res.data?.districts_covered),
    },
  };
}

export async function getGuestDonorMap() {
  const res = await apiGet('/api/donors/guest-map/');
  if (!res.ok) return res;
  const cells = Array.isArray(res.data?.cells)
    ? res.data.cells
        .map((c) => ({
          geohash: safeStr(c?.geohash),
          count: safeNum(c?.count),
          latitude: Number(c?.latitude),
          longitude: Number(c?.longitude),
        }))
        .filter((c) => c.geohash && c.count > 0 && Number.isFinite(c.latitude) && Number.isFinite(c.longitude))
    : [];
  return {
    ok: true,
    data: {
      totalDonors: safeNum(res.data?.total_donors),
      cells,
    },
  };
}

export async function searchPublicDonors({ bloodGroup = '', district = '', division = '', limit = 20 } = {}) {
  const params = {
    limit: Math.min(50, Math.max(1, Number(limit) || 20)),
  };
  if (bloodGroup && bloodGroup !== 'All blood groups' && bloodGroup !== 'Any') {
    params.blood_group = bloodGroup;
  }
  if (district && district !== 'All districts' && district !== 'Any') {
    params.district = district;
  }
  if (division && division !== 'All' && division !== 'Any') {
    params.division = division;
  }
  // Defense-in-depth: never send blocked personal search keys
  Object.keys(params).forEach((k) => {
    if (BLOCKED_QUERY_KEYS.has(k)) delete params[k];
  });

  const res = await apiGet('/api/donors/search/', params);
  if (!res.ok) return res;
  const rows = unwrapList(res.data).map((d) => ({
    name: safeStr(d?.name, 'Donor'),
    bloodGroup: safeStr(d?.blood_group),
    district: safeStr(d?.district),
    badge: safeStr(d?.badge),
  }));
  return {
    ok: true,
    data: {
      total: safeNum(res.data?.total ?? res.data?.count, rows.length),
      results: rows,
    },
  };
}

export async function getNationalCommunities() {
  const res = await apiGet('/api/national-communities/');
  if (!res.ok) return res;
  const items = unwrapList(res.data).map((c) => ({
    name: safeStr(c?.name, 'Community'),
    acronym: safeStr(c?.acronym),
    description: safeStr(c?.description),
    isVerified: Boolean(c?.verified_by_admin || c?.is_verified),
  }));
  return { ok: true, data: items };
}

export async function getLocalClubs() {
  const res = await apiGet('/api/local-clubs/');
  if (!res.ok) return res;
  const items = unwrapList(res.data).map((c) => ({
    name: safeStr(c?.name, 'Local club'),
    district: safeStr(c?.district_name || c?.district),
    description: safeStr(c?.description),
    establishedYear: c?.established_year ? String(c.established_year) : '',
    totalDonors: safeNum(c?.total_donors),
    isVerified: Boolean(c?.is_verified),
  }));
  return { ok: true, data: items };
}

function safePhone(val) {
  if (typeof val !== 'string') return '';
  const cleaned = val.trim().replace(/[^\d+\-() ]/g, '');
  return /\d{3,}/.test(cleaned) ? cleaned : '';
}

export async function getHospitals({ q = '', district = '', upazila = '' } = {}) {
  const params = {};
  if (q && q.trim()) params.q = q.trim();
  if (district && district !== 'All districts') params.district = district;
  if (upazila && upazila !== 'All areas') params.upazila = upazila;

  const res = await apiGet('/api/hospitals/directory/', params);
  if (!res.ok) return res;
  // Institutional records only (hospital / blood bank / ambulance). Donor phones remain strictly stripped.
  const items = unwrapList(res.data).map((h) => ({
    name: safeStr(h?.name_en || h?.name, 'Hospital'),
    nameBn: safeStr(h?.name_bn),
    category: safeStr(h?.category || (h?.is_ambulance ? 'ambulance' : 'hospital')).toLowerCase(),
    type: safeStr(h?.facility_type || h?.type),
    district: safeStr(h?.district),
    division: safeStr(h?.division),
    upazila: safeStr(h?.upazila),
    address: safeStr(h?.address),
    phone: safePhone(h?.phone || h?.hotline || h?.contact_phone),
    lastChecked: safeStr(h?.last_checked || h?.last_verified_at || h?.updated_at),
    ambulanceTypes: Array.isArray(h?.ambulance_types) ? h.ambulance_types.map((x) => safeStr(x)).filter(Boolean) : [],
    isVerified: Boolean(h?.is_verified),
    isReferralCenter: Boolean(h?.is_referral_center),
  }));
  return { ok: true, data: items };
}
