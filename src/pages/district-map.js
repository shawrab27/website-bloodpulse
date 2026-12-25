import { EXTERNAL_LINKS } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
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

const DENSITY_SWATCHES = [
  { label: '1–19', min: 1, color: 'var(--primary-container)' },
  { label: '20–34', min: 20, color: '#F59CA5' },
  { label: '35–59', min: 35, color: '#E35B6E' },
  { label: '60–119', min: 60, color: '#C30121' },
  { label: '120+', min: 120, color: '#68000C' },
];

function densityColorFor(count) {
  if (count >= 120) return '#68000C';
  if (count >= 60) return '#C30121';
  if (count >= 35) return '#E35B6E';
  if (count >= 20) return '#F59CA5';
  if (count >= 1) return 'var(--primary-container)';
  return '';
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

function renderDistrictMap(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  const hero = createPageHero({
    title: 'Donor map',
    lead: 'Explore all 64 districts of Bangladesh.',
    actions: [
      createButton({ label: 'Search in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
    ],
  });
  heroBand.append(createBreadcrumb('Donor map', { label: 'Near You', href: './near-you.html' }), hero.el);
  main.appendChild(heroBand);

  const heroLead = hero.el.querySelector('.bp-hero__lead');

  let activeDivision = 'All';
  let searchQuery = '';
  let selectedId = 'dhaka';
  let zoom = 1;
  let statsData = null;
  let hasMapCounts = false;
  const districtCounts = new Map();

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
      kpiRow.append(
        makeKpiCard(String(statsData.registeredDonors), 'Active donors'),
        makeKpiCard(`${statsData.districtsCovered} / 64`, 'Districts covered')
      );
      if (heroLead) {
        const donorWord = statsData.registeredDonors === 1 ? 'donor' : 'donors';
        const distWord = statsData.districtsCovered === 1 ? 'district' : 'districts';
        heroLead.textContent = `${statsData.registeredDonors} searchable ${donorWord} across ${statsData.districtsCovered} ${distWord}.`;
      }
    } else {
      kpiRow.style.gridTemplateColumns = 'minmax(0, 1fr)';
      kpiRow.append(makeKpiCard('64', 'Districts covered'));
      return;
    }
    kpiRow.style.gridTemplateColumns = '';
  }

  function renderSelected() {
    const d = DISTRICTS.find((item) => item.id === selectedId) || DISTRICTS[0];
    selectedBox.innerHTML = '';
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    meta.append(createBadge(`${d.division} Division`, 'info'));
    if (hasMapCounts) {
      const cnt = districtCounts.get(d.id) || 0;
      meta.append(createBadge(`${cnt} in area`, cnt > 0 ? 'primary' : 'default'));
    }

    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.style.marginTop = '0.5rem';
    h.textContent = d.nameEn;

    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = 'Open the BloodPulse Web App to search active donors in this district.';

    const actions = document.createElement('div');
    actions.className = 'bp-card__actions';
    actions.appendChild(
      createButton({ label: 'Open web app', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true })
    );
    selectedBox.append(meta, h, p, actions);
  }

  function renderList() {
    listWrap.innerHTML = '';
    const q = searchQuery.trim().toLowerCase();
    const filtered = DISTRICTS.filter((d) => {
      const divOk = activeDivision === 'All' || d.division === activeDivision;
      const qOk = !q || d.nameEn.toLowerCase().includes(q) || d.division.toLowerCase().includes(q);
      return divOk && qOk;
    });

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
      if (hasMapCounts && districtCounts.has(d.id)) {
        right.textContent = String(districtCounts.get(d.id));
      } else {
        right.textContent = d.division;
      }

      btn.append(name, right);
      btn.addEventListener('click', () => {
        selectedId = d.id;
        syncMapHighlight();
        renderSelected();
        renderList();
      });
      listWrap.appendChild(btn);
    });
  }

  // ONE unified bordered panel
  const panel = document.createElement('div');
  panel.className = 'bp-card';
  panel.style.padding = '1.5rem';

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';
  layout.style.alignItems = 'stretch';

  // Left (and first on phone): Division chips + Map filling column height + zoom bottom-right
  const leftCol = document.createElement('div');
  leftCol.style.display = 'flex';
  leftCol.style.flexDirection = 'column';
  leftCol.style.gap = '1rem';

  const divTabs = createSegmentedTabs({
    tabs: DIVISIONS.map((div) => ({ id: div, label: div })),
    activeId: activeDivision,
    onChange: (div) => {
      activeDivision = div;
      renderList();
    },
  });
  divTabs.style.marginBottom = '0';

  const mapBox = document.createElement('div');
  mapBox.className = 'bp-map-svg';
  mapBox.style.flex = '1 1 auto';

  const viewport = document.createElement('div');
  viewport.className = 'bp-map-svg__viewport';
  viewport.innerHTML = districtsSvgRaw;
  const svgEl = viewport.querySelector('svg');
  if (svgEl) {
    svgEl.setAttribute('role', 'img');
    svgEl.setAttribute('aria-label', 'Interactive map of 64 districts of Bangladesh');
  }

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
    zoom = Math.min(2.2, zoom + 0.25);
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

  mapBox.append(viewport, zoomCtrl);
  leftCol.append(divTabs, mapBox);

  function syncMapHighlight() {
    mapBox.querySelectorAll('path[id]').forEach((el) => {
      const cnt = districtCounts.get(el.id) || 0;
      const fill = hasMapCounts ? densityColorFor(cnt) : '';
      if (el.id === selectedId) {
        el.classList.add('is-selected');
        el.style.fill = '';
      } else {
        el.classList.remove('is-selected');
        el.style.fill = fill;
      }
    });
  }

  mapBox.querySelectorAll('path[id]').forEach((el) => {
    if (!el.id) return;
    el.addEventListener('click', () => {
      selectedId = el.id;
      syncMapHighlight();
      renderSelected();
      renderList();
    });
  });

  // Right: Search + Stats + Density Legend + Selected + Districts list
  const rightCol = document.createElement('div');
  rightCol.style.display = 'grid';
  rightCol.style.gap = '1rem';
  rightCol.style.alignContent = 'start';

  const searchField = createField({ id: 'bp-district-search', label: 'Find a district', placeholder: 'Type district name...' });
  searchField.input.addEventListener('input', () => {
    searchQuery = searchField.input.value;
    renderList();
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
  lSub.textContent = 'By area';
  legendHead.append(lTitle, lSub);

  const barRow = document.createElement('div');
  barRow.style.display = 'grid';
  barRow.style.gridTemplateColumns = 'repeat(5, 1fr)';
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
  fLeft.textContent = 'Fewer donors';
  const fRight = document.createElement('small');
  fRight.textContent = 'More donors';
  legendFoot.append(fLeft, fRight);
  legendCard.append(legendHead, barRow, legendFoot);

  renderKpis();
  syncMapHighlight();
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
      text: 'Areas appear shaded only when at least 3 searchable donors are active in the same region, protecting every donor’s exact location.',
    })
  );
  main.appendChild(noteSec);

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
    syncMapHighlight();
    renderSelected();
    renderList();
  }

  loadMapData();
}

bootPage({ activeTab: 'nearYou', render: renderDistrictMap });
