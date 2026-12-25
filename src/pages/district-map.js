import { EXTERNAL_LINKS } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import districtsSvgRaw from '../assets/geo/districts.svg?raw';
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
} from '../shared/ui.js';

const DIVISIONS = ['All', 'Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];

function renderDistrictMap(main) {
  main.appendChild(createBreadcrumb('Donor map', { label: 'Near You', href: './near-you.html' }));

  const hero = createPageHero({
    title: 'Donor map',
    lead: '0 active donors across 64 districts. Live counts update from real records when the public API is connected.',
    actions: [
      createButton({ label: 'Search in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
    ],
  });
  main.appendChild(hero.el);

  let activeDivision = 'All';
  let searchQuery = '';
  let selectedId = 'dhaka';

  const listWrap = document.createElement('div');
  listWrap.style.display = 'grid';
  listWrap.style.gap = '0.5rem';
  listWrap.style.maxHeight = '22rem';
  listWrap.style.overflowY = 'auto';

  const selectedBox = document.createElement('div');
  selectedBox.className = 'bp-card';

  function renderSelected() {
    const d = DISTRICTS.find((item) => item.id === selectedId) || DISTRICTS[0];
    selectedBox.innerHTML = '';
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    meta.append(createBadge(`${d.division} Division`, 'info'), createBadge('0 active donors'));

    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.style.marginTop = '0.5rem';
    h.textContent = d.nameEn;

    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = 'No public donors loaded yet for this district. Open the BloodPulse Web App to search opted-in donors.';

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
      name.textContent = `${d.nameEn} (${d.division})`;
      const count = document.createElement('span');
      count.textContent = '0';

      btn.append(name, count);
      btn.addEventListener('click', () => {
        selectedId = d.id;
        syncMapHighlight();
        renderSelected();
        renderList();
      });
      listWrap.appendChild(btn);
    });
  }

  const divTabs = createSegmentedTabs({
    tabs: DIVISIONS.map((div) => ({ id: div, label: div })),
    activeId: activeDivision,
    onChange: (div) => {
      activeDivision = div;
      renderList();
    },
  });
  main.appendChild(divTabs);

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';

  // Left: Map card (inlined SVG with interactive district selection)
  const mapCard = document.createElement('div');
  mapCard.className = 'bp-card bp-map-svg';
  mapCard.innerHTML = districtsSvgRaw;
  const svgEl = mapCard.querySelector('svg');
  if (svgEl) {
    svgEl.setAttribute('role', 'img');
    svgEl.setAttribute('aria-label', 'Interactive map of 64 districts of Bangladesh');
  }

  function syncMapHighlight() {
    mapCard.querySelectorAll('path[id]').forEach((el) => {
      const id = el.id;
      el.classList.toggle('is-selected', id === selectedId);
    });
  }

  mapCard.querySelectorAll('path[id]').forEach((el) => {
    const id = el.id;
    if (!id) return;
    el.addEventListener('click', () => {
      selectedId = id;
      syncMapHighlight();
      renderSelected();
      renderList();
    });
  });

  // Right: Search + KPIs + District list
  const sideCol = document.createElement('div');
  sideCol.style.display = 'grid';
  sideCol.style.gap = '1rem';
  sideCol.style.alignContent = 'start';

  const searchField = createField({ id: 'bp-district-search', label: 'Find a district', placeholder: 'Type district name...' });
  searchField.input.addEventListener('input', () => {
    searchQuery = searchField.input.value;
    renderList();
  });

  const kpiRow = document.createElement('div');
  kpiRow.className = 'bp-grid-2';
  const kpi1 = document.createElement('div');
  kpi1.className = 'bp-card';
  kpi1.innerHTML = '<h2 class="bp-card__title">0</h2><p class="bp-card__body">Active donors</p>';
  const kpi2 = document.createElement('div');
  kpi2.className = 'bp-card';
  kpi2.innerHTML = '<h2 class="bp-card__title">64</h2><p class="bp-card__body">Districts covered</p>';
  kpiRow.append(kpi1, kpi2);

  syncMapHighlight();
  renderSelected();
  renderList();

  sideCol.append(searchField.el, kpiRow, selectedBox, listWrap);
  layout.append(mapCard, sideCol);
  main.appendChild(layout);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Real records only',
      text: 'District donor counts are computed from real opted-in donor records (0 until connected to the public Django API).',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'nearYou', render: renderDistrictMap });
