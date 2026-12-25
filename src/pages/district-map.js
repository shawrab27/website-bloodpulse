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

const DENSITY_SWATCHES = [
  { label: 'No data', min: 0, color: 'var(--map-no-data)' },
  { label: '1–19', min: 1, color: 'var(--primary-container)' },
  { label: '20–34', min: 20, color: '#F59CA5' },
  { label: '35–59', min: 35, color: '#E35B6E' },
  { label: '60–119', min: 60, color: '#C30121' },
  { label: '120+', min: 120, color: '#68000C' },
];

const DISTRICT_BY_ID = new Map(DISTRICTS.map((d) => [d.id, d]));

function densityColorFor(count) {
  if (count >= 120) return '#68000C';
  if (count >= 60) return '#C30121';
  if (count >= 35) return '#E35B6E';
  if (count >= 20) return '#F59CA5';
  if (count >= 1) return 'var(--primary-container)';
  return 'var(--map-no-data)';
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
    lead: 'Explore all 64 districts and 507 upazilas of Bangladesh.',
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
  let selectedId = initialUrlDistrict || 'dhaka';
  let viewMode = initialUrlDistrict ? 'district' : 'national'; // 'national' | 'district'
  let activeDistrictGeo = null;
  let selectedUpazilaPcode = '';
  let zoom = 1;
  let statsData = null;
  let hasMapCounts = false;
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
        makeKpiCard(`${statsData.districtsCovered} / 64`, 'Districts covered')
      );
      if (heroLead) {
        const donorWord = statsData.registeredDonors === 1 ? 'donor' : 'donors';
        const distWord = statsData.districtsCovered === 1 ? 'district' : 'districts';
        heroLead.textContent = `${statsData.registeredDonors} registered ${donorWord} across ${statsData.districtsCovered} ${distWord}.`;
      }
    } else {
      kpiRow.style.gridTemplateColumns = 'minmax(0, 1fr)';
      kpiRow.append(makeKpiCard('64', 'Districts mapped'));
    }
  }

  function countLabelFor(id) {
    const cnt = districtCounts.get(id) || 0;
    if (hasMapCounts && cnt > 0) return { text: `${cnt} in area`, variant: 'primary' };
    return { text: 'No public data', variant: 'muted' };
  }

  function renderSelected() {
    const d = DISTRICT_BY_ID.get(selectedId) || DISTRICTS[0];
    selectedBox.innerHTML = '';

    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    // Theme colors for Division chip (no off-theme blue)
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
      const upCount = activeDistrictGeo.upazilas.length;
      const activeUp = activeDistrictGeo.upazilas.find((u) => u.pcode === selectedUpazilaPcode);
      if (activeUp) {
        p.textContent = `${activeUp.nameEn} (${activeUp.areaSqkm} km²) · ${upCount} upazilas in ${d.nameEn}.`;
      } else {
        p.textContent = `${upCount} upazilas mapped from official BBS boundaries. Select an upazila on the map or below.`;
      }
    } else {
      p.textContent = `${d.upazilaCount} upazilas in ${d.nameEn}. Click a district to view its upazila boundaries and names.`;
    }

    selectedBox.append(meta, h, p);

    if (viewMode === 'district' && activeDistrictGeo && activeDistrictGeo.id === d.id) {
      const chips = document.createElement('div');
      chips.className = 'bp-upazila-chips';
      activeDistrictGeo.upazilas.forEach((u) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `bp-upazila-chip${u.pcode === selectedUpazilaPcode ? ' is-active' : ''}`;
        chip.textContent = u.nameEn;
        chip.addEventListener('click', () => {
          selectedUpazilaPcode = u.pcode;
          syncUpazilaHighlight();
          renderSelected();
        });
        chips.appendChild(chip);
      });
      selectedBox.appendChild(chips);
    }

    const actions = document.createElement('div');
    actions.className = 'bp-card__actions';
    if (viewMode === 'national') {
      actions.appendChild(
        createButton({
          label: `View ${d.nameEn} upazilas`,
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
      btn.className = `bp-seg-tab${d.id === selectedId ? ' is-active' : ''}`;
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

  const toolbar = document.createElement('div');
  toolbar.className = 'bp-map-toolbar';
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'bp-map-back';
  backBtn.textContent = '← All 64 districts';
  backBtn.hidden = true;
  backBtn.addEventListener('click', showNationalMap);
  const modeBadge = createBadge('64 districts', 'default');
  toolbar.append(backBtn, modeBadge);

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

  function applyZoom() {
    viewport.style.transform = `scale(${zoom.toFixed(2)})`;
  }

  const zoomCtrl = document.createElement('div');
  zoomCtrl.className = 'bp-map-zoom';
  const zoomIn = document.createElement('button');
  zoomIn.type = 'button';
  zoomIn.setAttribute('aria-label', 'Zoom in');
  zoomIn.textContent = '+';
  zoomIn.addEventListener('click', () => {
    zoom = Math.min(2.6, zoom + 0.25);
    applyZoom();
  });
  const zoomOut = document.createElement('button');
  zoomOut.type = 'button';
  zoomOut.setAttribute('aria-label', 'Zoom out');
  zoomOut.textContent = '−';
  zoomOut.addEventListener('click', () => {
    zoom = Math.max(1, zoom - 0.25);
    applyZoom();
  });
  const zoomReset = document.createElement('button');
  zoomReset.type = 'button';
  zoomReset.textContent = 'Reset';
  zoomReset.addEventListener('click', () => {
    zoom = 1;
    applyZoom();
  });
  zoomCtrl.append(zoomIn, zoomOut, zoomReset);

  mapBox.append(toolbar, viewport, mapOverlay, zoomCtrl);

  const attr = document.createElement('p');
  attr.className = 'bp-map-attr';
  attr.append('Map boundaries: ');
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
    nationalSvg.querySelectorAll('path[id]').forEach((el) => {
      const info = DISTRICT_BY_ID.get(el.id);
      const cnt = districtCounts.get(el.id) || 0;
      const inDivision = activeDivision === 'All' || (info && info.division === activeDivision);
      el.classList.toggle('is-dimmed', !inDivision);
      if (el.id === selectedId) {
        el.classList.add('is-selected');
        el.style.fill = '';
      } else {
        el.classList.remove('is-selected');
        el.style.fill = hasMapCounts && cnt > 0 ? densityColorFor(cnt) : '';
      }
    });
  }

  function syncUpazilaHighlight() {
    drillWrap.querySelectorAll('path.bp-upazila-path').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.pcode === selectedUpazilaPcode);
    });
  }

  function renderDistrictSvg(geo) {
    drillWrap.innerHTML = '';
    const [vx, vy, vw, vh] = geo.viewBox;
    const svg = createSvgEl('svg', {
      viewBox: `${vx} ${vy} ${vw} ${vh}`,
      role: 'img',
      'aria-label': `Upazila map of ${geo.nameEn} district`,
    });

    const upazilaGroup = createSvgEl('g');
    const labelGroup = createSvgEl('g');

    // Scale label font cleanly for narrow/wide districts
    const baseFontSize = Math.max(11, Math.min(18, Math.round(Math.min(vw, vh) / (geo.upazilas.length > 10 ? 34 : 26))));

    geo.upazilas.forEach((u) => {
      const p = createSvgEl('path', {
        class: `bp-upazila-path${u.pcode === selectedUpazilaPcode ? ' is-selected' : ''}`,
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
        selectedUpazilaPcode = u.pcode;
        syncUpazilaHighlight();
        renderSelected();
      });
      p.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectedUpazilaPcode = u.pcode;
          syncUpazilaHighlight();
          renderSelected();
        }
      });
      upazilaGroup.appendChild(p);

      const lbl = createSvgEl('text', {
        class: 'bp-upazila-label',
        x: u.labelX,
        y: u.labelY,
        'font-size': baseFontSize,
      });
      lbl.textContent = u.nameEn;
      labelGroup.appendChild(lbl);
    });

    const outline = createSvgEl('path', {
      class: 'bp-district-outline',
      d: geo.districtOutline,
    });

    svg.append(upazilaGroup, outline, labelGroup);
    drillWrap.appendChild(svg);
  }

  function showNationalMap() {
    loadSeq++;
    viewMode = 'national';
    selectedUpazilaPcode = '';
    zoom = 1;
    applyZoom();
    mapOverlay.hidden = true;
    backBtn.hidden = true;
    mapBox.classList.remove('is-drill');
    modeBadge.textContent = '64 districts';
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
      throw new Error('Invalid district boundary payload');
    }
    geoCache.set(id, data);
    return data;
  }

  async function openDistrictDrilldown(id) {
    if (!DISTRICT_BY_ID.has(id)) return;
    selectedId = id;
    selectedUpazilaPcode = '';
    viewMode = 'district';
    zoom = 1;
    applyZoom();

    const info = DISTRICT_BY_ID.get(id);
    backBtn.hidden = false;
    mapBox.classList.add('is-drill');
    modeBadge.textContent = `${info.nameEn} · ${info.upazilaCount} upazilas`;
    nationalWrap.style.display = 'none';
    drillWrap.style.display = 'flex';
    mapOverlay.hidden = false;
    mapOverlay.textContent = `Loading ${info.nameEn} upazila boundaries…`;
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
    placeholder: 'Type district name (e.g. Lakshmipur, Nilphamari)...',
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

  const barRow = document.createElement('div');
  barRow.style.display = 'grid';
  barRow.style.gridTemplateColumns = 'repeat(6, 1fr)';
  barRow.style.gap = '0.25rem';
  DENSITY_SWATCHES.forEach((sw) => {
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

  const legendFoot = document.createElement('div');
  legendFoot.style.display = 'flex';
  legendFoot.style.justifyContent = 'space-between';
  legendFoot.style.marginTop = '0.375rem';
  const fLeft = document.createElement('small');
  fLeft.textContent = 'Grey = no public data';
  const fRight = document.createElement('small');
  fRight.textContent = 'More donors';
  legendFoot.append(fLeft, fRight);
  legendCard.append(legendHead, barRow, legendFoot);

  renderKpis();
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
      text: 'Districts without public donor counts appear grey with "No public data" because the API hides small counts to protect every donor’s exact location.',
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
      hasMapCounts = true;
      for (const cell of mapRes.data.cells) {
        const id = nearestDistrictId(cell.latitude, cell.longitude);
        if (id) districtCounts.set(id, (districtCounts.get(id) || 0) + cell.count);
      }
    } else {
      hasMapCounts = false;
    }

    renderKpis();
    syncNationalHighlight();
    renderSelected();
    renderList();
  }

  loadMapData();
}

bootPage({ activeTab: 'nearYou', render: renderDistrictMap });
