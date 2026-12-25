import { EXTERNAL_LINKS } from '../config/links.js';
import { DISTRICTS, MAP_ATTRIBUTION } from '../config/districts.js';
import districtsSvgRaw from '../assets/geo/districts.svg?raw';
import { getPublicStats, getGuestDonorMap } from '../shared/api.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createCallout,
  createSegmentedTabs,
  createField,
  createLoadingState,
  createErrorState,
} from '../shared/ui.js';

const DIVISIONS = ['All', 'Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];
const SVG_NS = 'http://www.w3.org/2000/svg';
const TOTAL_SUB_AREAS = DISTRICTS.reduce((sum, d) => sum + (Number(d.upazilaCount) || 0), 0);

const DENSITY_COLORS = [
  'var(--primary-container)',
  '#F59CA5',
  '#E35B6E',
  '#C30121',
  '#68000C',
];

const DISTRICT_BY_ID = new Map(DISTRICTS.map((d) => [d.id, d]));

function areaUnitWord(district, count) {
  if (district && district.hasCityCorp) {
    return count === 1 ? 'area' : 'areas';
  }
  return count === 1 ? 'upazila' : 'upazilas';
}

function areaBreakdownText(district) {
  const total = Number(district.upazilaCount) || 0;
  if (!district.hasCityCorp) {
    return `${total} ${total === 1 ? 'upazila' : 'upazilas'} in ${district.nameEn}.`;
  }
  const up = Number(district.upazilaOnlyCount) || 0;
  const cc = Number(district.cityCorpCount) || 0;
  const upWord = up === 1 ? 'upazila' : 'upazilas';
  const ccWord = cc === 1 ? 'city corporation' : 'city corporations';
  return `${total} areas in ${district.nameEn} (${up} ${upWord}, ${cc} ${ccWord}).`;
}

function computeDensityScale(districtCounts) {
  const vals = [...districtCounts.values()].filter((v) => v > 0);
  if (vals.length === 0) return null;
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  if (maxVal === minVal) {
    return {
      minVal,
      maxVal,
      thresholds: [minVal],
      labels: [`${minVal}`],
    };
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
    if (uniqueStops.length === 0 || s > uniqueStops[uniqueStops.length - 1]) {
      uniqueStops.push(s);
    }
  }
  const labels = uniqueStops.map((start, idx) => {
    const next = uniqueStops[idx + 1];
    if (next === undefined) return `${start}+`;
    const end = next - 1;
    return start === end ? `${start}` : `${start}–${end}`;
  });
  return { minVal, maxVal, thresholds: uniqueStops, labels };
}

function densityColorFor(count, scale) {
  if (!scale || count <= 0) return 'var(--map-no-data)';
  let idx = 0;
  for (let i = 0; i < scale.thresholds.length; i++) {
    if (count >= scale.thresholds[i]) idx = i;
  }
  return DENSITY_COLORS[Math.min(idx, DENSITY_COLORS.length - 1)];
}

function nearestDistrictId(lat, lon) {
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

function safeDistrictIdFromUrl() {
  try {
    const param = new URLSearchParams(window.location.search).get('district') || '';
    const cleaned = param.trim().toLowerCase();
    return DISTRICT_BY_ID.has(cleaned) ? cleaned : '';
  } catch {
    return '';
  }
}

function appendWrappedSvgLabel(lbl, name, x, y, fontSize) {
  const words = name.split(/\s+/);
  // Keep short names single-line; wrap long names (e.g. "Dhaka North City Corporation") across 2 centered lines
  if (name.length <= 18 || words.length < 3) {
    lbl.textContent = name;
    return;
  }
  const mid = Math.ceil(words.length / 2);
  const lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  const lineHeight = Math.round(fontSize * 1.15);
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, idx) => {
    const tspan = createSvgEl('tspan', {
      x,
      y: startY + idx * lineHeight,
    });
    tspan.textContent = line;
    lbl.appendChild(tspan);
  });
}

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function renderDistrictMap(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  const hero = createPageHero({
    title: 'Donor map',
    lead: `Explore all ${DISTRICTS.length} districts and ${TOTAL_SUB_AREAS} local areas of Bangladesh.`,
    actions: [
      createButton({ label: 'Search in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
    ],
  });
  heroBand.append(createBreadcrumb('Donor map', { label: 'Near You', href: './near-you.html' }), hero.el);
  main.appendChild(heroBand);

  const heroLead = hero.el.querySelector('.bp-hero__lead');

  const initialUrlDistrict = safeDistrictIdFromUrl();
  let activeDivision = 'All';
  let searchQuery = '';
  // No district selected on first load unless specified by ?district=
  let selectedId = initialUrlDistrict || '';
  let viewMode = initialUrlDistrict ? 'district' : 'national';
  let activeDistrictGeo = null;
  let selectedAreaPcode = '';
  let zoom = 1;
  let statsData = null;
  let hasMapCounts = false;
  let densityScale = null;
  let loadSeq = 0;

  const districtCounts = new Map();
  const geoCache = new Map();

  const statusSlot = document.createElement('div');
  statusSlot.style.marginBottom = '1rem';

  const listWrap = document.createElement('div');
  listWrap.style.display = 'grid';
  listWrap.style.gap = '0.5rem';
  listWrap.style.maxHeight = '16rem';
  listWrap.style.overflowY = 'auto';

  const selectedBox = document.createElement('div');
  selectedBox.className = 'bp-card';

  const kpiRow = document.createElement('div');
  kpiRow.className = 'bp-grid-2';

  const legendBarRow = document.createElement('div');
  const legendFoot = document.createElement('div');
  legendFoot.style.display = 'flex';
  legendFoot.style.justifyContent = 'space-between';
  legendFoot.style.gap = '0.5rem';
  legendFoot.style.flexWrap = 'wrap';
  legendFoot.style.marginTop = '0.375rem';

  const mapReadout = document.createElement('p');
  mapReadout.className = 'bp-map-readout';
  mapReadout.setAttribute('aria-live', 'polite');

  function makeKpiCard(valueText, labelText) {
    const c = document.createElement('div');
    c.className = 'bp-card';
    const h = document.createElement('h2');
    h.className = 'bp-card__title';
    h.textContent = valueText;
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = labelText;
    c.append(h, p);
    return c;
  }

  function renderKpis() {
    kpiRow.innerHTML = '';
    if (statsData) {
      kpiRow.style.gridTemplateColumns = '';
      kpiRow.append(
        makeKpiCard(String(statsData.registeredDonors), 'Registered donors'),
        makeKpiCard(`${statsData.districtsCovered} / ${DISTRICTS.length}`, 'Districts covered')
      );
      if (heroLead) {
        const donorWord = statsData.registeredDonors === 1 ? 'donor' : 'donors';
        const distWord = statsData.districtsCovered === 1 ? 'district' : 'districts';
        heroLead.textContent = `${statsData.registeredDonors} registered ${donorWord} across ${statsData.districtsCovered} ${distWord}.`;
      }
    } else {
      kpiRow.style.gridTemplateColumns = 'minmax(0, 1fr)';
      kpiRow.append(makeKpiCard(String(DISTRICTS.length), 'Districts mapped'));
    }
  }

  function renderLegend() {
    legendBarRow.innerHTML = '';
    legendFoot.innerHTML = '';

    const swatches = [{ label: 'No data', color: 'var(--map-no-data)' }];
    if (hasMapCounts && densityScale) {
      densityScale.labels.forEach((lbl, idx) => {
        swatches.push({
          label: lbl,
          color: DENSITY_COLORS[Math.min(idx, DENSITY_COLORS.length - 1)],
        });
      });
    } else {
      DENSITY_COLORS.forEach((color, idx) => {
        swatches.push({
          label: idx === 0 ? 'Fewer' : idx === DENSITY_COLORS.length - 1 ? 'More' : '',
          color,
        });
      });
    }

    legendBarRow.style.display = 'grid';
    legendBarRow.style.gridTemplateColumns = `repeat(${swatches.length}, minmax(0, 1fr))`;
    legendBarRow.style.gap = '0.25rem';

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
      legendBarRow.appendChild(cell);
    });

    const fLeft = document.createElement('small');
    fLeft.textContent = 'Small donor counts are hidden for privacy.';
    const fRight = document.createElement('small');
    fRight.textContent = hasMapCounts ? 'Higher shade = more donors' : 'Grey = no public data';
    legendFoot.append(fLeft, fRight);
  }

  function countLabelFor(id) {
    const cnt = districtCounts.get(id) || 0;
    if (hasMapCounts && cnt > 0) return { text: `${cnt} in area`, variant: 'primary' };
    return { text: 'No public data', variant: 'muted' };
  }

  function updateReadout() {
    if (viewMode === 'district' && activeDistrictGeo) {
      const activeArea = activeDistrictGeo.upazilas.find((u) => u.pcode === selectedAreaPcode);
      if (activeArea) {
        mapReadout.textContent = `${activeArea.nameEn} (${activeArea.areaSqkm} km²)`;
      } else {
        const unit = areaUnitWord(activeDistrictGeo, 1);
        mapReadout.textContent = `Tap an ${unit} on the map or below to see its name.`;
      }
      return;
    }
    if (selectedId && DISTRICT_BY_ID.has(selectedId)) {
      mapReadout.textContent = `Selected: ${DISTRICT_BY_ID.get(selectedId).nameEn}`;
      return;
    }
    mapReadout.textContent = 'Tap a district to view its local areas.';
  }

  function renderSelected() {
    selectedBox.innerHTML = '';

    if (!selectedId || !DISTRICT_BY_ID.has(selectedId)) {
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.textContent = 'Select a district';

      const p = document.createElement('p');
      p.className = 'bp-card__body';
      p.textContent = 'Tap any district on the map or choose one from the list to view its boundaries and local areas.';

      const actions = document.createElement('div');
      actions.className = 'bp-card__actions';
      actions.appendChild(
        createButton({ label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true })
      );
      selectedBox.append(h, p, actions);
      updateReadout();
      return;
    }

    const d = DISTRICT_BY_ID.get(selectedId);
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    meta.append(createBadge(`${d.division} Division`, 'primary'));
    const cntBadge = countLabelFor(d.id);
    meta.append(createBadge(cntBadge.text, cntBadge.variant));

    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.style.marginTop = '0.5rem';
    h.textContent = d.nameEn;

    const p = document.createElement('p');
    p.className = 'bp-card__body';
    if (viewMode === 'district' && activeDistrictGeo && activeDistrictGeo.id === d.id) {
      const activeArea = activeDistrictGeo.upazilas.find((u) => u.pcode === selectedAreaPcode);
      if (activeArea) {
        p.textContent = `${activeArea.nameEn} (${activeArea.areaSqkm} km²) · ${areaBreakdownText(d)}`;
      } else {
        const unit = areaUnitWord(d, 1);
        p.textContent = `${areaBreakdownText(d)} Select an ${unit} on the map or below.`;
      }
    } else {
      p.textContent = `${areaBreakdownText(d)} Select this district to view its boundaries and names.`;
    }

    selectedBox.append(meta, h, p);

    if (viewMode === 'district' && activeDistrictGeo && activeDistrictGeo.id === d.id) {
      const chips = document.createElement('div');
      chips.className = 'bp-upazila-chips';
      activeDistrictGeo.upazilas.forEach((u) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `bp-upazila-chip${u.pcode === selectedAreaPcode ? ' is-active' : ''}`;
        chip.textContent = u.nameEn;
        chip.addEventListener('click', () => {
          selectedAreaPcode = u.pcode;
          syncAreaHighlight();
          renderSelected();
        });
        chips.appendChild(chip);
      });
      selectedBox.appendChild(chips);
    }

    const actions = document.createElement('div');
    actions.className = 'bp-card__actions';
    if (viewMode === 'national') {
      const unitPlural = areaUnitWord(d, d.upazilaCount);
      actions.appendChild(
        createButton({
          label: `View ${d.nameEn} ${unitPlural}`,
          variant: 'secondary',
          onClick: () => openDistrictDrilldown(d.id),
        })
      );
    } else {
      actions.appendChild(
        createButton({
          label: 'All 64 districts',
          variant: 'secondary',
          onClick: showNationalMap,
        })
      );
    }
    actions.appendChild(
      createButton({ label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true })
    );
    selectedBox.appendChild(actions);
    updateReadout();
  }

  function filteredDistricts() {
    const q = searchQuery.trim().toLowerCase();
    return DISTRICTS.filter((d) => {
      const divOk = activeDivision === 'All' || d.division === activeDivision;
      const qOk = !q || d.nameEn.toLowerCase().includes(q) || d.division.toLowerCase().includes(q);
      return divOk && qOk;
    });
  }

  function renderList() {
    listWrap.innerHTML = '';
    const filtered = filteredDistricts();

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'bp-card__body';
      empty.textContent = 'No matching district found.';
      listWrap.appendChild(empty);
      return;
    }

    filtered.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bp-seg-tab${selectedId && d.id === selectedId ? ' is-active' : ''}`;
      btn.style.justifyContent = 'space-between';
      btn.style.width = '100%';
      btn.style.borderRadius = 'var(--radius-md)';

      const name = document.createElement('span');
      name.textContent = d.nameEn;
      const right = document.createElement('small');
      const cnt = districtCounts.get(d.id) || 0;
      right.textContent = hasMapCounts && cnt > 0 ? String(cnt) : 'No public data';

      btn.append(name, right);
      btn.addEventListener('click', () => {
        openDistrictDrilldown(d.id);
      });
      listWrap.appendChild(btn);
    });
  }

  // Unified bordered panel
  const panel = document.createElement('div');
  panel.className = 'bp-card';
  panel.style.padding = '1.5rem';

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';
  layout.style.alignItems = 'stretch';

  const leftCol = document.createElement('div');
  leftCol.style.display = 'flex';
  leftCol.style.flexDirection = 'column';
  leftCol.style.gap = '1rem';

  const divTabs = createSegmentedTabs({
    tabs: DIVISIONS.map((div) => ({ id: div, label: div })),
    activeId: activeDivision,
    onChange: (div) => {
      activeDivision = div;
      syncNationalHighlight();
      renderList();
    },
  });
  divTabs.style.marginBottom = '0';

  const mapBox = document.createElement('div');
  mapBox.className = 'bp-map-svg';
  mapBox.style.flex = '1 1 auto';

  // Dedicated header bar ABOVE map canvas (never overlaps the SVG)
  const mapHead = document.createElement('div');
  mapHead.className = 'bp-map-head';
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'bp-map-back';
  backBtn.textContent = '← All 64 districts';
  backBtn.hidden = true;
  backBtn.addEventListener('click', showNationalMap);
  const modeBadge = createBadge(`${DISTRICTS.length} districts`, 'default');
  mapHead.append(backBtn, modeBadge);

  // Unobstructed SVG canvas
  const mapCanvas = document.createElement('div');
  mapCanvas.className = 'bp-map-canvas';

  const viewport = document.createElement('div');
  viewport.className = 'bp-map-svg__viewport';

  const nationalWrap = document.createElement('div');
  nationalWrap.style.width = '100%';
  nationalWrap.style.height = '100%';
  nationalWrap.style.display = 'flex';
  nationalWrap.style.alignItems = 'center';
  nationalWrap.style.justifyContent = 'center';
  nationalWrap.innerHTML = districtsSvgRaw;
  const nationalSvg = nationalWrap.querySelector('svg');
  if (nationalSvg) {
    nationalSvg.setAttribute('role', 'img');
    nationalSvg.setAttribute('aria-label', 'Interactive map of 64 districts of Bangladesh');
    nationalSvg.querySelectorAll('path[id]').forEach((el) => {
      const info = DISTRICT_BY_ID.get(el.id);
      if (info) {
        const t = createSvgEl('title');
        t.textContent = info.nameEn;
        el.appendChild(t);
      }
      el.addEventListener('click', () => {
        if (el.id) openDistrictDrilldown(el.id);
      });
    });
  }

  const drillWrap = document.createElement('div');
  drillWrap.style.width = '100%';
  drillWrap.style.height = '100%';
  drillWrap.style.display = 'none';
  drillWrap.style.alignItems = 'center';
  drillWrap.style.justifyContent = 'center';

  viewport.append(nationalWrap, drillWrap);

  const mapOverlay = document.createElement('div');
  mapOverlay.className = 'bp-map-status';
  mapOverlay.hidden = true;

  mapCanvas.append(viewport, mapOverlay);

  // Dedicated footer bar BELOW map canvas (Zoom/Reset never cover any part of the map)
  function applyZoom() {
    viewport.style.width = `${Math.round(zoom * 100)}%`;
    viewport.style.height = zoom > 1 ? `${Math.round(zoom * 100)}%` : '100%';
    mapBox.classList.toggle('is-zoomed', zoom >= 1.5);
  }

  const mapFoot = document.createElement('div');
  mapFoot.className = 'bp-map-foot';

  const zoomCtrl = document.createElement('div');
  zoomCtrl.className = 'bp-map-zoom';
  const zoomIn = document.createElement('button');
  zoomIn.type = 'button';
  zoomIn.setAttribute('aria-label', 'Zoom in');
  zoomIn.textContent = '+';
  zoomIn.addEventListener('click', () => {
    zoom = Math.min(2.5, Number((zoom + 0.5).toFixed(1)));
    applyZoom();
  });
  const zoomOut = document.createElement('button');
  zoomOut.type = 'button';
  zoomOut.setAttribute('aria-label', 'Zoom out');
  zoomOut.textContent = '−';
  zoomOut.addEventListener('click', () => {
    zoom = Math.max(1, Number((zoom - 0.5).toFixed(1)));
    applyZoom();
  });
  const zoomReset = document.createElement('button');
  zoomReset.type = 'button';
  zoomReset.textContent = 'Reset';
  zoomReset.addEventListener('click', () => {
    zoom = 1;
    applyZoom();
    mapCanvas.scrollTo(0, 0);
  });
  zoomCtrl.append(zoomIn, zoomOut, zoomReset);

  mapFoot.append(mapReadout, zoomCtrl);
  mapBox.append(mapHead, mapCanvas, mapFoot);

  const attr = document.createElement('p');
  attr.className = 'bp-map-attr';
  attr.append('Map data: ');
  const srcLink = document.createElement('a');
  srcLink.href = MAP_ATTRIBUTION.url;
  srcLink.target = '_blank';
  srcLink.rel = 'noopener noreferrer';
  srcLink.textContent = MAP_ATTRIBUTION.source;
  attr.append(srcLink, ' · License: ');
  const licLink = document.createElement('a');
  licLink.href = MAP_ATTRIBUTION.licenseUrl;
  licLink.target = '_blank';
  licLink.rel = 'noopener noreferrer';
  licLink.textContent = MAP_ATTRIBUTION.license;
  attr.append(licLink, ` (updated ${MAP_ATTRIBUTION.updated}).`);

  leftCol.append(divTabs, mapBox, attr);

  function syncNationalHighlight() {
    if (!nationalSvg) return;
    let selectedEl = null;
    nationalSvg.querySelectorAll('path[id]').forEach((el) => {
      const info = DISTRICT_BY_ID.get(el.id);
      const cnt = districtCounts.get(el.id) || 0;
      const inDivision = activeDivision === 'All' || (info && info.division === activeDivision);
      el.classList.toggle('is-dimmed', !inDivision);
      // Fill ALWAYS reflects donor data (never selection)
      el.style.fill = hasMapCounts && cnt > 0 ? densityColorFor(cnt, densityScale) : '';
      if (selectedId && el.id === selectedId) {
        el.classList.add('is-selected');
        selectedEl = el;
      } else {
        el.classList.remove('is-selected');
      }
    });
    // Lift selected path so its outline is never clipped behind neighbors
    if (selectedEl && selectedEl.parentNode) {
      selectedEl.parentNode.appendChild(selectedEl);
    }
  }

  function syncAreaHighlight() {
    let selectedEl = null;
    drillWrap.querySelectorAll('path.bp-upazila-path').forEach((el) => {
      const isSel = Boolean(selectedAreaPcode) && el.dataset.pcode === selectedAreaPcode;
      el.classList.toggle('is-selected', isSel);
      if (isSel) selectedEl = el;
    });
    if (selectedEl && selectedEl.parentNode) {
      selectedEl.parentNode.appendChild(selectedEl);
    }
  }

  function renderDistrictSvg(geo) {
    drillWrap.innerHTML = '';
    const [vx, vy, vw, vh] = geo.viewBox;
    const areaWord = areaUnitWord(geo, 2);
    const svg = createSvgEl('svg', {
      viewBox: `${vx} ${vy} ${vw} ${vh}`,
      role: 'img',
      'aria-label': `Map of ${geo.nameEn} ${areaWord}`,
    });

    const areaGroup = createSvgEl('g');
    const labelGroup = createSvgEl('g');

    const baseFontSize = Math.max(12, Math.min(20, Math.round(Math.min(vw, vh) / (geo.upazilas.length > 10 ? 32 : 24))));

    geo.upazilas.forEach((u) => {
      const p = createSvgEl('path', {
        class: `bp-upazila-path${u.pcode === selectedAreaPcode ? ' is-selected' : ''}`,
        d: u.d,
        'data-pcode': u.pcode,
        tabindex: '0',
        role: 'button',
        'aria-label': u.nameEn,
      });
      const title = createSvgEl('title');
      title.textContent = u.nameEn;
      p.appendChild(title);
      p.addEventListener('click', () => {
        selectedAreaPcode = u.pcode;
        syncAreaHighlight();
        renderSelected();
      });
      p.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectedAreaPcode = u.pcode;
          syncAreaHighlight();
          renderSelected();
        }
      });
      areaGroup.appendChild(p);

      const lbl = createSvgEl('text', {
        class: 'bp-upazila-label',
        x: u.labelX,
        y: u.labelY,
        'font-size': baseFontSize,
      });
      appendWrappedSvgLabel(lbl, u.nameEn, u.labelX, u.labelY, baseFontSize);
      labelGroup.appendChild(lbl);
    });

    const outline = createSvgEl('path', {
      class: 'bp-district-outline',
      d: geo.districtOutline,
    });

    svg.append(areaGroup, outline, labelGroup);
    drillWrap.appendChild(svg);
  }

  function showNationalMap() {
    loadSeq++;
    viewMode = 'national';
    selectedAreaPcode = '';
    zoom = 1;
    applyZoom();
    mapCanvas.scrollTo(0, 0);
    mapOverlay.hidden = true;
    backBtn.hidden = true;
    modeBadge.textContent = `${DISTRICTS.length} districts`;
    nationalWrap.style.display = 'flex';
    drillWrap.style.display = 'none';
    syncNationalHighlight();
    renderSelected();
    renderList();
  }

  async function fetchDistrictGeo(id) {
    if (geoCache.has(id)) return geoCache.get(id);
    const res = await fetch(`./geo/districts/${encodeURIComponent(id)}.json`, {
      credentials: 'omit',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || !Array.isArray(data.upazilas) || !Array.isArray(data.viewBox)) {
      throw new Error('Invalid district boundary data');
    }
    geoCache.set(id, data);
    return data;
  }

  async function openDistrictDrilldown(id) {
    if (!DISTRICT_BY_ID.has(id)) return;
    selectedId = id;
    selectedAreaPcode = '';
    viewMode = 'district';
    zoom = 1;
    applyZoom();
    mapCanvas.scrollTo(0, 0);

    const info = DISTRICT_BY_ID.get(id);
    const unitPlural = areaUnitWord(info, info.upazilaCount);
    backBtn.hidden = false;
    modeBadge.textContent = `${info.nameEn} · ${info.upazilaCount} ${unitPlural}`;
    nationalWrap.style.display = 'none';
    drillWrap.style.display = 'flex';
    mapOverlay.hidden = false;
    mapOverlay.textContent = `Loading ${info.nameEn} ${unitPlural}…`;
    syncNationalHighlight();
    renderSelected();
    renderList();

    const seq = ++loadSeq;
    try {
      const geo = await fetchDistrictGeo(id);
      if (seq !== loadSeq) return;
      activeDistrictGeo = geo;
      mapOverlay.hidden = true;
      renderDistrictSvg(geo);
      renderSelected();
    } catch {
      if (seq !== loadSeq) return;
      mapOverlay.hidden = false;
      mapOverlay.textContent = `Could not load boundaries for ${info.nameEn}. Please try again.`;
    }
  }

  // Right column
  const rightCol = document.createElement('div');
  rightCol.style.display = 'grid';
  rightCol.style.gap = '1rem';
  rightCol.style.alignContent = 'start';

  const searchField = createField({
    id: 'bp-district-search',
    label: 'Find a district',
    placeholder: 'Type district name (e.g. Dhaka, Lakshmipur)...',
  });
  searchField.input.addEventListener('input', () => {
    searchQuery = searchField.input.value;
    renderList();
  });
  searchField.input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      const matches = filteredDistricts();
      if (matches.length >= 1) {
        ev.preventDefault();
        openDistrictDrilldown(matches[0].id);
      }
    }
  });

  const legendCard = document.createElement('div');
  legendCard.className = 'bp-card';
  const legendHead = document.createElement('div');
  legendHead.style.display = 'flex';
  legendHead.style.justifyContent = 'space-between';
  legendHead.style.alignItems = 'center';
  legendHead.style.marginBottom = '0.5rem';
  const lTitle = document.createElement('strong');
  lTitle.textContent = 'Donor density';
  const lSub = document.createElement('small');
  lSub.textContent = 'Public areas only';
  legendHead.append(lTitle, lSub);
  legendCard.append(legendHead, legendBarRow, legendFoot);

  renderKpis();
  renderLegend();
  syncNationalHighlight();
  renderSelected();
  renderList();

  rightCol.append(searchField.el, kpiRow, legendCard, selectedBox, listWrap);
  layout.append(leftCol, rightCol);
  panel.appendChild(layout);
  main.append(statusSlot, panel);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Privacy-first map',
      text: 'Areas with few donors appear grey with "No public data" to protect every donor’s privacy and exact location.',
    })
  );
  main.appendChild(noteSec);

  if (initialUrlDistrict) {
    openDistrictDrilldown(initialUrlDistrict);
  }

  async function loadMapData() {
    statusSlot.innerHTML = '';
    statusSlot.appendChild(createLoadingState('Loading donor map counts… This may take a moment if the service is waking up.'));

    const [statsRes, mapRes] = await Promise.all([getPublicStats(), getGuestDonorMap()]);
    statusSlot.innerHTML = '';

    if (!statsRes.ok && !mapRes.ok) {
      statusSlot.appendChild(
        createErrorState({
          title: 'Could not load donor totals',
          body: 'The service may be waking up or unreachable. Please try again in a moment.',
          onRetry: loadMapData,
        })
      );
      return;
    }

    if (statsRes.ok) {
      statsData = statsRes.data;
    }

    districtCounts.clear();
    if (mapRes.ok && mapRes.data.cells.length > 0) {
      for (const cell of mapRes.data.cells) {
        const id = nearestDistrictId(cell.latitude, cell.longitude);
        if (id) districtCounts.set(id, (districtCounts.get(id) || 0) + cell.count);
      }
      densityScale = computeDensityScale(districtCounts);
      hasMapCounts = Boolean(densityScale);
    } else {
      hasMapCounts = false;
      densityScale = null;
    }

    renderKpis();
    renderLegend();
    syncNationalHighlight();
    renderSelected();
    renderList();
  }

  loadMapData();
}

bootPage({ activeTab: 'nearYou', render: renderDistrictMap });
