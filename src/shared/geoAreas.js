const cache = new Map();

/**
 * Lazy-load official HDX COD-AB local areas (upazilas/city corporations) for one district.
 * Only fetches same-origin static files under ./geo/districts/<id>.json.
 */
export async function loadDistrictAreas(districtId) {
  const id = String(districtId || '').trim().toLowerCase();
  if (!id) return [];
  if (cache.has(id)) return cache.get(id);

  try {
    const res = await fetch(`./geo/districts/${encodeURIComponent(id)}.json`, {
      credentials: 'omit',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data?.upazilas)
      ? data.upazilas.map((u) => ({
          pcode: String(u?.pcode || ''),
          nameEn: String(u?.nameEn || ''),
          nameBn: String(u?.nameBn || ''),
        })).filter((u) => u.nameEn)
      : [];
    cache.set(id, list);
    return list;
  } catch {
    return [];
  }
}
