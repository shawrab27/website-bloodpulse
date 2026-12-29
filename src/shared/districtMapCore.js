/**
 * Shared Bangladesh 64-district map utilities and lightweight inline renderer.
 * Reused by district-map.js and lazy-loaded inside near-you.js so map code and
 * SVG geometry live in a single place and stay out of Near You's initial bundle.
 */
import { DISTRICTS } from '../config/districts.js';
import districtsSvgRaw from '../assets/geo/districts.svg?raw';
import { getPublicStats, getGuestDonorMap } from './api.js';
import { createButton } from './Button.js';
import { getLang, t } from './i18n.js';
import { getTheme, onThemeChange } from './theme.js';
import { createBadge } from './ui.js';

export const SVG_NS = 'http://www.w3.org/2000/svg';

export const DENSITY_COLORS = [
  'var(--map-density-1)',
  'var(--map-density-2)',
  'var(--map-density-3)',
  'var(--map-density-4)',
  'var(--map-density-5)',
];

export function regDonorLabel(count) {
  return count === 1 ? t('dmRegDonorSing') : t('dmRegDonors');
}

export function districtsCountText(num, lang) {
  const sep = lang === 'bn' ? '' : ' ';
  return `${num}${sep}${t('dmDistrictsSuffix')}`;
}

export const DISTRICT_BY_ID = new Map(DISTRICTS.map((d) => [d.id, d]));

export function distName(d, lang) {
  return lang === 'bn' && d.nameBn ? d.nameBn : d.nameEn;
}

export function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

export function computeDensityScale(districtCounts) {
  const vals = [...districtCounts.values()].filter((v) => v > 0);
  if (vals.length === 0) return null;
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  if (maxVal === minVal) {
    return { minVal, maxVal, thresholds: [minVal], labels: [`${minVal}`] };
  }
  const span = maxVal - minVal;
  const step = span / 5;
  const stops = [
    minVal,
    Math.ceil(minVal + step),
    Math.ceil(minVal + step * 2),
    Math.ceil(minVal + step * 3),
    Math.ceil(minVal + step * 4),
  ];
  const uniqueStops = [];
  for (const s of stops) {
    if (uniqueStops.length === 0 || s > uniqueStops[uniqueStops.length - 1]) uniqueStops.push(s);
  }
  const labels = uniqueStops.map((start, idx) => {
    const next = uniqueStops[idx + 1];
    if (next === undefined) return `${start}+`;
    const end = next - 1;
    return start === end ? `${start}` : `${start}–${end}`;
  });
  return { minVal, maxVal, thresholds: uniqueStops, labels };
}

export function densityColorFor(count, scale) {
  if (!scale || count <= 0) return 'var(--map-no-data)';
  let idx = 0;
  for (let i = 0; i < scale.thresholds.length; i++) {
    if (count >= scale.thresholds[i]) idx = i;
  }
  return DENSITY_COLORS[Math.min(idx, DENSITY_COLORS.length - 1)];
}

export function nearestDistrictId(lat, lon) {
  let bestId = '';
  let bestDist = Infinity;
  for (const d of DISTRICTS) {
    if (!Number.isFinite(d.lat) || !Number.isFinite(d.lon)) continue;
    const dLat = d.lat - lat;
    const dLon = d.lon - lon;
    const dist = dLat * dLat + dLon * dLon;
    if (dist < bestDist) {
      bestDist = dist;
      bestId = d.id;
    }
  }
  return bestId;
}

export function mountNationalMapSvg(host, { lang = 'en', onSelect = null } = {}) {
  host.innerHTML = districtsSvgRaw;
  const svg = host.querySelector('svg');
  if (!svg) return null;
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', t('dmSvgAria'));
  svg.querySelectorAll('path[id]').forEach((el) => {
    const info = DISTRICT_BY_ID.get(el.id);
    if (info) {
      const titleEl = createSvgEl('title');
      titleEl.textContent = distName(info, lang);
      el.appendChild(titleEl);
    }
    if (onSelect) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      if (info) el.setAttribute('aria-label', distName(info, lang));
      el.addEventListener('click', () => {
        if (el.id) onSelect(el.id);
      });
      el.addEventListener('keydown', (ev) => {
        if ((ev.key === 'Enter' || ev.key === ' ') && el.id) {
          ev.preventDefault();
          onSelect(el.id);
        }
      });
    }
  });
  return svg;
}

export function applyNationalMapState(svg, { districtCounts, hasMapCounts, densityScale, activeDivision = 'All', selectedId = '' }) {
  if (!svg) return;
  let selectedEl = null;
  svg.querySelectorAll('path[id]').forEach((el) => {
    const info = DISTRICT_BY_ID.get(el.id);
    const cnt = districtCounts.get(el.id) || 0;
    const inDivision = activeDivision === 'All' || (info && info.division === activeDivision);
    el.classList.toggle('is-dimmed', !inDivision);
    el.style.fill = hasMapCounts && cnt > 0 ? densityColorFor(cnt, densityScale) : '';
    if (selectedId && el.id === selectedId) {
      el.classList.add('is-selected');
      selectedEl = el;
    } else {
      el.classList.remove('is-selected');
    }
  });
  if (selectedEl && selectedEl.parentNode) selectedEl.parentNode.appendChild(selectedEl);
}

export function renderInlineLegend(barRow, footRow, { hasMapCounts, densityScale }) {
  barRow.innerHTML = '';
  footRow.innerHTML = '';

  const swatches = [{ label: t('dmNoData'), color: 'var(--map-no-data)' }];
  if (hasMapCounts && densityScale) {
    densityScale.labels.forEach((lbl, idx) => {
      swatches.push({ label: lbl, color: DENSITY_COLORS[Math.min(idx, DENSITY_COLORS.length - 1)] });
    });
  } else {
    DENSITY_COLORS.forEach((color, idx) => {
      swatches.push({
        label: idx === 0 ? t('dmFewer') : idx === DENSITY_COLORS.length - 1 ? t('dmMore') : '',
        color,
      });
    });
  }

  barRow.style.gridTemplateColumns = `minmax(2.75rem, 1.3fr) repeat(${swatches.length - 1}, minmax(0, 1fr))`;

  swatches.forEach((sw) => {
    const cell = document.createElement('div');
    cell.style.display = 'grid';
    cell.style.gap = '0.25rem';
    const bar = document.createElement('span');
    bar.style.height = '0.5rem';
    bar.style.borderRadius = '9999px';
    bar.style.background = sw.color;
    bar.style.border = '1px solid var(--outline-variant)';
    const lbl = document.createElement('small');
    lbl.textContent = sw.label;
    cell.append(bar, lbl);
    barRow.appendChild(cell);
  });

  const fLeft = document.createElement('small');
  fLeft.textContent = t('dmSmallHidden');
  const fRight = document.createElement('small');
  const shadeKey = getTheme() === 'dark' ? 'dmBrighterShade' : 'dmHigherShade';
  fRight.textContent = hasMapCounts ? t(shadeKey) : t('dmGreyNote');
  footRow.append(fLeft, fRight);
}

export async function loadMapSummaryData() {
  const [statsRes, mapRes] = await Promise.all([getPublicStats(), getGuestDonorMap()]);
  const districtCounts = new Map();
  let densityScale = null;
  let hasMapCounts = false;

  if (mapRes.ok && mapRes.data.cells.length > 0) {
    for (const cell of mapRes.data.cells) {
      const id = nearestDistrictId(cell.latitude, cell.longitude);
      if (id) districtCounts.set(id, (districtCounts.get(id) || 0) + cell.count);
    }
    densityScale = computeDensityScale(districtCounts);
    hasMapCounts = Boolean(densityScale);
  }

  return {
    ok: statsRes.ok || mapRes.ok,
    statsData: statsRes.ok ? statsRes.data : null,
    districtCounts,
    densityScale,
    hasMapCounts,
  };
}

/**
 * Mounts a compact, privacy-safe inline 64-district preview map (used on Near You).
 * Uses the exact same public API data and grey "No public data" rule as district-map.js.
 */
export async function mountInlineDistrictMap(container) {
  const lang = getLang();
  let selectedId = '';
  let statsData = null;
  let districtCounts = new Map();
  let densityScale = null;
  let hasMapCounts = false;

  container.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'bp-card bp-map-inline';

  const mapBox = document.createElement('div');
  mapBox.className = 'bp-map-inline__canvas';
  const svg = mountNationalMapSvg(mapBox, {
    lang,
    onSelect: (id) => {
      selectedId = id;
      sync();
    },
  });

  const infoCol = document.createElement('div');
  infoCol.className = 'bp-map-inline__info';

  const metaRow = document.createElement('div');
  metaRow.className = 'bp-card__meta';

  const titleEl = document.createElement('h3');
  titleEl.className = 'bp-card__title';

  const bodyEl = document.createElement('p');
  bodyEl.className = 'bp-card__body';

  const legendBar = document.createElement('div');
  legendBar.className = 'bp-legend-grid';
  const legendFoot = document.createElement('div');
  legendFoot.className = 'bp-map-inline__legend-foot';

  const actions = document.createElement('div');
  actions.className = 'bp-card__actions';

  function sync() {
    applyNationalMapState(svg, { districtCounts, hasMapCounts, densityScale, selectedId });
    renderInlineLegend(legendBar, legendFoot, { hasMapCounts, densityScale });

    metaRow.innerHTML = '';
    actions.innerHTML = '';

    const selected = selectedId ? DISTRICT_BY_ID.get(selectedId) : null;
    if (selected) {
      const cnt = districtCounts.get(selected.id) || 0;
      titleEl.textContent = distName(selected, lang);
      metaRow.appendChild(
        createBadge(
          hasMapCounts && cnt > 0 ? `${cnt} ${t('dmInArea')}` : t('dmNoPublicData'),
          hasMapCounts && cnt > 0 ? 'primary' : 'muted'
        )
      );
      bodyEl.textContent = t('nyMapInlineHint');
      bodyEl.hidden = false;
      actions.appendChild(
        createButton({
          label: t('nyOpenMapBtn'),
          variant: 'primary',
          href: `./district-map.html?district=${encodeURIComponent(selected.id)}`,
        })
      );
    } else {
      titleEl.textContent = statsData
        ? districtsCountText(`${statsData.districtsCovered} / ${DISTRICTS.length}`, lang)
        : districtsCountText(DISTRICTS.length, lang);
      metaRow.appendChild(
        createBadge(
          statsData ? `${statsData.registeredDonors} ${regDonorLabel(statsData.registeredDonors)}` : t('dmNoPublicData'),
          statsData ? 'primary' : 'muted'
        )
      );
      bodyEl.textContent = '';
      bodyEl.hidden = true;
      actions.appendChild(
        createButton({
          label: t('nyOpenMapBtn'),
          variant: 'primary',
          href: './district-map.html',
        })
      );
    }
  }

  infoCol.append(metaRow, titleEl, bodyEl, legendBar, legendFoot, actions);
  card.append(mapBox, infoCol);
  container.appendChild(card);

  sync();
  const stopTheme = onThemeChange(() => {
    if (!container.isConnected) {
      stopTheme();
      return;
    }
    sync();
  });

  const summary = await loadMapSummaryData();
  if (!container.isConnected) return;
  if (summary.ok) {
    statsData = summary.statsData;
    districtCounts = summary.districtCounts;
    densityScale = summary.densityScale;
    hasMapCounts = summary.hasMapCounts;
    sync();
  }
}
