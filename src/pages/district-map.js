/**
 * R09 District map (district-map.html) — exact Stitch desktop/mobile layout:
 *  - Overview (`district-map.html`): 64-district real SVG map + KPI tiles + density legend + district list
 *  - Selected (`?district=rangpur`): District detail card, upazila drilldown, Become a donor + Find donors here
 *  - Empty (`?district=bandarban` when 0 public donors): "No one here yet. Be the first one." card
 * Uses ONLY real public data from loadMapSummaryData() and real geo JSON boundaries.
 * Never touches src/assets/geo/*.svg and never puts user/API text into innerHTML.
 */
import { DISTRICTS, MAP_ATTRIBUTION } from '../config/districts.js';
import { ROUTES } from '../config/links.js';
import {
  DISTRICT_BY_ID,
  distName,
  districtsCountText,
  regDonorLabel,
  createSvgEl,
  mountNationalMapSvg,
  applyNationalMapState,
  renderInlineLegend,
  loadMapSummaryData,
} from '../shared/districtMapCore.js';
import { bootPage } from '../shared/pageBoot.js';
import { getLang, t } from '../shared/i18n.js';
import { onThemeChange } from '../shared/theme.js';
import { divisionLabel } from '../shared/i18nStep3.js';
import { createOfflineNotice } from '../shared/offlineNotice.js';

const DIVISIONS = ['All', 'Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];

const ICONS = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  heartHand: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-4.3-6.5-9.5A3.8 3.8 0 0 1 12 8.7a3.8 3.8 0 0 1 6.5 2.8C18.5 16.7 12 21 12 21z"/></svg>',
};

function areaUnitWord(district, count) {
  if (district && district.hasCityCorp) {
    return count === 1 ? t('dmAreaSing') : t('dmAreaPl');
  }
  return count === 1 ? t('dmUpzSing') : t('dmUpzPl');
}

function areaBreakdownText(district, lang) {
  const total = Number(district.upazilaCount) || 0;
  const name = distName(district, lang);
  if (!district.hasCityCorp) {
    const unit = total === 1 ? t('dmUpzSing') : t('dmUpzPl');
    return `${total} ${unit} — ${name}`;
  }
  const up = Number(district.upazilaOnlyCount) || 0;
  const cc = Number(district.cityCorpCount) || 0;
  const upWord = up === 1 ? t('dmUpzSing') : t('dmUpzPl');
  const ccWord = cc === 1 ? t('dmCcSing') : t('dmCcPl');
  const areaWord = total === 1 ? t('dmAreaSing') : t('dmAreaPl');
  return `${total} ${areaWord} — ${name} (${up} ${upWord}, ${cc} ${ccWord})`;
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
  if (name.length <= 18 || words.length < 3) {
    lbl.textContent = name;
    return;
  }
  const mid = Math.ceil(words.length / 2);
  const lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  const lineHeight = Math.round(fontSize * 1.15);
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, idx) => {
    const tspan = createSvgEl('tspan', { x, y: startY + idx * lineHeight });
    tspan.textContent = line;
    lbl.appendChild(tspan);
  });
}

function renderDistrictMap(main) {
  const lang = getLang();
  const bn = lang === 'bn';
  document.body.classList.add('bp-page-r09');

  const initialUrlDistrict = safeDistrictIdFromUrl();
  let activeDivision = 'All';
  let searchQuery = '';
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

  function syncUrl() {
    const url = new URL(window.location.href);
    if (selectedId) url.searchParams.set('district', selectedId);
    else url.searchParams.delete('district');
    window.history.replaceState({}, '', url);
  }

  // ===== HERO =====
  const hero = document.createElement('section');
  hero.className = 'bp-r09-hero';
  hero.setAttribute('aria-labelledby', 'r09-hero-title');

  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r09-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backLink = document.createElement('a');
  backLink.className = 'bp-breadcrumb__back bp-r03-back';
  backLink.href = ROUTES.home;
  backLink.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backLink.innerHTML = ICONS.back;

  const nav = document.createElement('nav');
  nav.className = 'bp-r03-crumb';
  nav.setAttribute('aria-label', 'Breadcrumb');
  const a1 = document.createElement('a');
  a1.className = 'bp-breadcrumb__link';
  a1.href = ROUTES.home;
  a1.textContent = bn ? 'রক্ত' : 'Blood';
  const sep = document.createElement('span');
  sep.className = 'bp-breadcrumb__sep';
  sep.textContent = '/';
  const curr = document.createElement('span');
  curr.className = 'bp-breadcrumb__curr';
  curr.setAttribute('aria-current', 'page');
  curr.textContent = bn ? 'ডোনার ম্যাপ' : 'Donor map';
  nav.append(a1, sep, curr);
  crumbRow.append(backLink, nav);

  const heroCopy = document.createElement('div');
  heroCopy.className = 'bp-r09-hero__copy';
  const h1 = document.createElement('h1');
  h1.id = 'r09-hero-title';
  h1.className = 'bp-r09-hero__title';
  h1.textContent = bn ? 'ডোনার ম্যাপ' : 'Donor map';
  const heroLead = document.createElement('p');
  heroLead.className = 'bp-r09-hero__lead';
  heroLead.textContent = t('dmLeadDefault');
  heroCopy.append(h1, heroLead);
  heroInner.append(crumbRow, heroCopy);
  hero.appendChild(heroInner);
  main.appendChild(hero);

  // ===== MAIN WORKSPACE =====
  const wrap = document.createElement('div');
  wrap.className = 'bp-r09-wrap';
  wrap.appendChild(createOfflineNotice());

  const statusSlot = document.createElement('div');
  statusSlot.className = 'bp-r09-status';
  wrap.appendChild(statusSlot);

  const workspace = document.createElement('div');
  workspace.className = 'bp-r09-workspace';

  // LEFT COLUMN: MAP STAGE
  const mapStage = document.createElement('div');
  mapStage.className = 'bp-r09-map-stage';

  const divRow = document.createElement('div');
  divRow.className = 'bp-r09-div-row';
  divRow.setAttribute('role', 'tablist');
  divRow.setAttribute('aria-label', bn ? 'বিভাগ অনুযায়ী ফিল্টার' : 'Filter by division');

  function renderDivisionTabs() {
    divRow.innerHTML = '';
    DIVISIONS.forEach((div) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isAct = activeDivision === div;
      btn.className = `bp-r09-div-chip${isAct ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isAct));
      btn.textContent = divisionLabel(div, lang);
      btn.addEventListener('click', () => {
        activeDivision = div;
        renderDivisionTabs();
        syncNationalHighlight();
        renderAsideBody();
      });
      divRow.appendChild(btn);
    });
  }

  // Mobile select dropdown
  const mobileSelect = document.createElement('select');
  mobileSelect.className = 'bp-r09-mobile-select';
  mobileSelect.setAttribute('aria-label', t('dmMobileSelectLabel'));
  function syncMobileSelect() {
    mobileSelect.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = t('dmMobileSelectPlaceholder');
    mobileSelect.appendChild(ph);
    DISTRICTS.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = distName(d, lang);
      mobileSelect.appendChild(opt);
    });
    mobileSelect.value = selectedId || '';
  }
  mobileSelect.addEventListener('change', () => {
    const next = mobileSelect.value;
    if (next) openDistrictDrilldown(next);
    else showNationalMap();
  });

  // Top-left floating back badge when drilled down
  const mapTopBar = document.createElement('div');
  mapTopBar.className = 'bp-r09-map-topbar';
  const backAllBtn = document.createElement('button');
  backAllBtn.type = 'button';
  backAllBtn.className = 'bp-r09-back-all';
  backAllBtn.innerHTML = ICONS.back;
  const baTxt = document.createElement('span');
  baTxt.textContent = t('dmAll64');
  backAllBtn.appendChild(baTxt);
  backAllBtn.hidden = true;
  backAllBtn.addEventListener('click', showNationalMap);
  const modePill = document.createElement('span');
  modePill.className = 'bp-r09-mode-pill';
  modePill.textContent = districtsCountText(DISTRICTS.length, lang);
  mapTopBar.append(backAllBtn, modePill);

  // Canvas & viewports
  const mapCanvas = document.createElement('div');
  mapCanvas.className = 'bp-r09-map-canvas';
  const viewport = document.createElement('div');
  viewport.className = 'bp-r09-viewport';

  const nationalWrap = document.createElement('div');
  nationalWrap.className = 'bp-r09-svg-host';
  const nationalSvg = mountNationalMapSvg(nationalWrap, {
    lang,
    onSelect: (id) => openDistrictDrilldown(id),
  });

  const drillWrap = document.createElement('div');
  drillWrap.className = 'bp-r09-svg-host';
  drillWrap.style.display = 'none';

  viewport.append(nationalWrap, drillWrap);
  const mapOverlay = document.createElement('div');
  mapOverlay.className = 'bp-r09-map-overlay';
  mapOverlay.hidden = true;
  mapCanvas.append(viewport, mapOverlay);

  // Floating vertical zoom controls (Stitch bottom-right)
  const zoomCtrl = document.createElement('div');
  zoomCtrl.className = 'bp-r09-zoom';
  const zIn = document.createElement('button');
  zIn.type = 'button';
  zIn.className = 'bp-r09-zoom__btn';
  zIn.setAttribute('aria-label', t('dmZoomIn'));
  zIn.innerHTML = ICONS.plus;
  zIn.addEventListener('click', () => {
    zoom = Math.min(2.5, Number((zoom + 0.5).toFixed(1)));
    applyZoom();
  });
  const zOut = document.createElement('button');
  zOut.type = 'button';
  zOut.className = 'bp-r09-zoom__btn';
  zOut.setAttribute('aria-label', t('dmZoomOut'));
  zOut.innerHTML = ICONS.minus;
  zOut.addEventListener('click', () => {
    zoom = Math.max(1, Number((zoom - 0.5).toFixed(1)));
    applyZoom();
  });
  const zReset = document.createElement('button');
  zReset.type = 'button';
  zReset.className = 'bp-r09-zoom__reset';
  zReset.textContent = t('dmZoomReset');
  zReset.addEventListener('click', () => {
    zoom = 1;
    applyZoom();
    mapCanvas.scrollTo(0, 0);
  });
  zoomCtrl.append(zIn, zOut, zReset);

  const readout = document.createElement('p');
  readout.className = 'bp-r09-readout';
  readout.setAttribute('aria-live', 'polite');

  mapStage.append(divRow, mobileSelect, mapTopBar, mapCanvas, zoomCtrl, readout);

  // RIGHT COLUMN: ASIDE
  const aside = document.createElement('aside');
  aside.className = 'bp-r09-aside';

  const searchWrap = document.createElement('div');
  searchWrap.className = 'bp-r09-search-wrap';
  const sIc = document.createElement('span');
  sIc.className = 'bp-r09-search-wrap__ic';
  sIc.innerHTML = ICONS.search;
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.id = 'bp-r09-district-search';
  searchInput.className = 'bp-r09-search-input';
  searchInput.placeholder = bn ? 'জেলা খুঁজুন' : 'Find a district';
  searchInput.setAttribute('aria-label', searchInput.placeholder);
  searchInput.autocomplete = 'off';
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value;
    if (selectedId && searchQuery.trim()) {
      renderDistrictListOnly();
    } else {
      renderAsideBody();
    }
  });
  searchInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      const matches = filteredDistricts();
      if (matches.length >= 1) {
        ev.preventDefault();
        openDistrictDrilldown(matches[0].id);
      }
    } else if (ev.key === 'Escape') {
      searchQuery = '';
      searchInput.value = '';
      if (selectedId) showNationalMap();
      else renderAsideBody();
    }
  });
  searchWrap.append(sIc, searchInput);

  const asideBody = document.createElement('div');
  asideBody.className = 'bp-r09-aside__body';
  aside.append(searchWrap, asideBody);

  workspace.append(mapStage, aside);
  wrap.appendChild(workspace);

  // Attribution & privacy footer line
  const footNote = document.createElement('div');
  footNote.className = 'bp-r09-attr-row';
  const attr = document.createElement('p');
  attr.className = 'bp-map-attr';
  attr.append(`${t('dmMapData')} `);
  const srcLink = document.createElement('a');
  srcLink.href = MAP_ATTRIBUTION.url;
  srcLink.target = '_blank';
  srcLink.rel = 'noopener noreferrer';
  srcLink.textContent = MAP_ATTRIBUTION.source;
  attr.append(srcLink, ` · ${t('dmLicense')} `);
  const licLink = document.createElement('a');
  licLink.href = MAP_ATTRIBUTION.licenseUrl;
  licLink.target = '_blank';
  licLink.rel = 'noopener noreferrer';
  licLink.textContent = MAP_ATTRIBUTION.license;
  attr.append(licLink, ` (${t('dmUpdated')} ${MAP_ATTRIBUTION.updated}).`);
  const priv = document.createElement('p');
  priv.className = 'bp-map-attr';
  priv.textContent = t('dmPrivBody');
  footNote.append(attr, priv);
  wrap.appendChild(footNote);
  main.appendChild(wrap);

  // Shared legend bars updated on theme change
  const legendBarRow = document.createElement('div');
  legendBarRow.className = 'bp-legend-grid';
  const legendFoot = document.createElement('div');
  legendFoot.className = 'bp-r09-legend-foot';

  function renderLegend() {
    renderInlineLegend(legendBarRow, legendFoot, { hasMapCounts, densityScale });
  }
  const stopTheme = onThemeChange(() => {
    if (!aside.isConnected) {
      stopTheme();
      return;
    }
    renderLegend();
  });

  function updateHeroLead() {
    if (statsData) {
      if (bn) {
        heroLead.textContent = `${statsData.districtsCovered}টি জেলায় ${statsData.registeredDonors} জন নিবন্ধিত রক্তদাতা`;
      } else {
        const dWord = statsData.registeredDonors === 1 ? 'donor' : 'donors';
        const cWord = statsData.districtsCovered === 1 ? 'district' : 'districts';
        heroLead.textContent = `${statsData.registeredDonors} active ${dWord} across ${statsData.districtsCovered} ${cWord}`;
      }
    } else {
      heroLead.textContent = t('dmLeadDefault');
    }
  }

  function applyZoom() {
    viewport.style.width = `${Math.round(zoom * 100)}%`;
    viewport.style.height = zoom > 1 ? `${Math.round(zoom * 100)}%` : '100%';
    mapStage.classList.toggle('is-zoomed', zoom >= 1.5);
  }

  function filteredDistricts() {
    const q = searchQuery.trim().toLowerCase();
    return DISTRICTS.filter((d) => {
      const divOk = activeDivision === 'All' || d.division === activeDivision;
      const qOk =
        !q ||
        d.nameEn.toLowerCase().includes(q) ||
        (d.nameBn && d.nameBn.toLowerCase().includes(q)) ||
        d.division.toLowerCase().includes(q);
      return divOk && qOk;
    });
  }

  function syncNationalHighlight() {
    applyNationalMapState(nationalSvg, { districtCounts, hasMapCounts, densityScale, activeDivision, selectedId });
  }

  function syncAreaHighlight() {
    let selectedEl = null;
    drillWrap.querySelectorAll('path.bp-upazila-path').forEach((el) => {
      const isSel = Boolean(selectedAreaPcode) && el.dataset.pcode === selectedAreaPcode;
      el.classList.toggle('is-selected', isSel);
      if (isSel) selectedEl = el;
    });
    if (selectedEl && selectedEl.parentNode) selectedEl.parentNode.appendChild(selectedEl);
  }

  function updateReadout() {
    if (viewMode === 'district' && activeDistrictGeo) {
      const activeArea = activeDistrictGeo.upazilas.find((u) => u.pcode === selectedAreaPcode);
      if (activeArea) {
        const aName = bn && activeArea.nameBn ? activeArea.nameBn : activeArea.nameEn;
        readout.textContent = `${aName} (${activeArea.areaSqkm} km²)`;
      } else {
        readout.textContent = t('dmTapAreaReadout');
      }
      return;
    }
    if (selectedId && DISTRICT_BY_ID.has(selectedId)) {
      readout.textContent = `${t('dmSelectedReadout')} ${distName(DISTRICT_BY_ID.get(selectedId), lang)}`;
      return;
    }
    readout.textContent = t('dmTapDistReadout');
  }

  function makeLegendCard(compact = false) {
    const card = document.createElement('div');
    card.className = `bp-r09-legend-card${compact ? ' is-compact' : ''}`;
    if (!compact) {
      const lh = document.createElement('div');
      lh.className = 'bp-r09-legend-head';
      const lt = document.createElement('h2');
      lt.className = 'bp-r09-sec-title';
      lt.textContent = t('dmDensityTitle');
      const ls = document.createElement('span');
      ls.className = 'bp-r09-muted';
      ls.textContent = t('dmDensitySub');
      lh.append(lt, ls);
      card.appendChild(lh);
    }
    renderLegend();
    card.append(legendBarRow, legendFoot);
    return card;
  }

  function buildDistrictRow(d) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `bp-r09-dist-row${selectedId === d.id ? ' is-active' : ''}`;
    const left = document.createElement('div');
    left.className = 'bp-r09-dist-row__left';
    const nm = document.createElement('p');
    nm.className = 'bp-r09-dist-row__name';
    nm.textContent = distName(d, lang);
    const dv = document.createElement('p');
    dv.className = 'bp-r09-dist-row__div';
    dv.textContent = `${divisionLabel(d.division, lang)} ${t('dmDivisionSuffix')}`;
    left.append(nm, dv);

    const cnt = districtCounts.get(d.id) || 0;
    const right = document.createElement('span');
    right.className = `bp-r09-dist-row__cnt${hasMapCounts && cnt > 0 ? ' has-data' : ''}`;
    right.textContent = hasMapCounts && cnt > 0 ? String(cnt) : (bn ? 'তথ্য নেই' : 'No data');
    row.append(left, right);
    row.addEventListener('click', () => openDistrictDrilldown(d.id));
    return row;
  }

  let listContainer = null;

  function renderDistrictListOnly() {
    if (!listContainer) {
      renderAsideBody();
      return;
    }
    listContainer.innerHTML = '';
    const rows = filteredDistricts();
    if (rows.length === 0) {
      const p = document.createElement('p');
      p.className = 'bp-r09-muted';
      p.textContent = t('dmNoMatchDist');
      listContainer.appendChild(p);
      return;
    }
    rows.forEach((d) => listContainer.appendChild(buildDistrictRow(d)));
  }

  function renderAsideBody() {
    asideBody.innerHTML = '';
    listContainer = null;

    // ===== SELECTED / EMPTY DISTRICT VIEW (R09 Rangpur / Bandarban) =====
    if (selectedId && DISTRICT_BY_ID.has(selectedId)) {
      const d = DISTRICT_BY_ID.get(selectedId);
      const dLabel = distName(d, lang);
      const cnt = districtCounts.get(d.id) || 0;
      const isEmpty = !hasMapCounts || cnt === 0;

      const card = document.createElement('section');
      card.className = 'bp-r09-selected-card';
      card.setAttribute('aria-label', `${dLabel} donor details`);

      const head = document.createElement('div');
      head.className = 'bp-r09-selected-head';
      const headCopy = document.createElement('div');
      const titleRow = document.createElement('div');
      titleRow.className = 'bp-r09-selected-title-row';
      const h2 = document.createElement('h2');
      h2.className = 'bp-r09-sec-title';
      h2.textContent = dLabel;
      const divTag = document.createElement('span');
      divTag.className = `bp-r09-div-pill${isEmpty ? ' is-neutral' : ''}`;
      divTag.textContent = `${divisionLabel(d.division, lang)} ${t('dmDivisionSuffix')}`;
      titleRow.append(h2, divTag);

      const bigCount = document.createElement('p');
      bigCount.className = `bp-r09-selected-count${isEmpty ? ' is-zero' : ''}`;
      const numSpan = document.createElement('span');
      numSpan.className = 'bp-r09-selected-count__num';
      numSpan.textContent = hasMapCounts ? String(cnt) : '0';
      const unitSpan = document.createElement('span');
      unitSpan.className = 'bp-r09-selected-count__lbl';
      unitSpan.textContent = hasMapCounts
        ? (bn ? 'জন সক্রিয় রক্তদাতা' : (cnt === 1 ? 'active donor' : 'active donors'))
        : (bn ? 'পাবলিক তথ্য এখনো নেই' : 'public count pending');
      bigCount.append(numSpan, unitSpan);

      const encour = document.createElement('p');
      encour.className = 'bp-r09-muted';
      encour.textContent = bn
        ? `প্রতিটি নতুন রক্তদাতা ${dLabel} জেলাকে আরেকটু গাঢ় করে তুলবে।`
        : `Every new donor makes ${dLabel} a little darker.`;

      headCopy.append(titleRow, bigCount, encour);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'bp-r09-close-btn';
      closeBtn.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close district details');
      closeBtn.innerHTML = ICONS.close;
      closeBtn.addEventListener('click', showNationalMap);
      head.append(headCopy, closeBtn);
      card.appendChild(head);

      // Empty state box when zero public donors
      if (isEmpty) {
        const emptyBox = document.createElement('div');
        emptyBox.className = 'bp-r09-empty-box';
        const eIc = document.createElement('div');
        eIc.className = 'bp-r09-empty-box__ic';
        eIc.innerHTML = ICONS.heartHand;
        const eTxt = document.createElement('p');
        eTxt.className = 'bp-r09-empty-box__txt';
        eTxt.textContent = hasMapCounts
          ? (bn ? 'এখানে এখনো কেউ নেই। আপনিই প্রথম হোন।' : 'No one here yet. Be the first one.')
          : (bn ? 'এলাকাটির বিস্তারিত দেখুন অথবা প্রথম রক্তদাতা হোন।' : 'Explore this district or be the first donor here.');
        emptyBox.append(eIc, eTxt);
        card.appendChild(emptyBox);
      }

      // Upazila breakdown & interactive chips (when drilled down)
      const areaMeta = document.createElement('p');
      areaMeta.className = 'bp-r09-area-meta';
      if (viewMode === 'district' && activeDistrictGeo && activeDistrictGeo.id === d.id) {
        const activeArea = activeDistrictGeo.upazilas.find((u) => u.pcode === selectedAreaPcode);
        if (activeArea) {
          const aName = bn && activeArea.nameBn ? activeArea.nameBn : activeArea.nameEn;
          areaMeta.textContent = `${aName} (${activeArea.areaSqkm} km²) · ${areaBreakdownText(d, lang)}`;
        } else {
          areaMeta.textContent = `${areaBreakdownText(d, lang)} · ${t('dmTapAreaReadout')}`;
        }
      } else {
        areaMeta.textContent = areaBreakdownText(d, lang);
      }
      card.appendChild(areaMeta);

      if (viewMode === 'district' && activeDistrictGeo && activeDistrictGeo.id === d.id) {
        const chips = document.createElement('div');
        chips.className = 'bp-r09-upz-chips';
        activeDistrictGeo.upazilas.forEach((u) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `bp-r09-upz-chip${u.pcode === selectedAreaPcode ? ' is-active' : ''}`;
          chip.textContent = bn && u.nameBn ? u.nameBn : u.nameEn;
          chip.addEventListener('click', () => {
            selectedAreaPcode = u.pcode;
            syncAreaHighlight();
            renderAsideBody();
          });
          chips.appendChild(chip);
        });
        card.appendChild(chips);
      }

      // Actions
      const actions = document.createElement('div');
      actions.className = 'bp-r09-selected-actions';
      const become = document.createElement('a');
      become.className = 'bp-r09-btn is-primary';
      become.href = `./give.html?district=${encodeURIComponent(d.id)}`;
      become.textContent = `${t('dmBecomeIn')} ${dLabel}`;
      actions.appendChild(become);

      if (!isEmpty) {
        const find = document.createElement('a');
        find.className = 'bp-r09-btn is-secondary';
        find.href = `./near-you.html?district=${encodeURIComponent(d.id)}#donors`;
        const ft = document.createElement('span');
        ft.textContent = t('dmFindDonorsHere');
        find.appendChild(ft);
        find.insertAdjacentHTML('beforeend', ICONS.arrowRight);
        actions.appendChild(find);
      } else {
        const findSec = document.createElement('a');
        findSec.className = 'bp-r09-btn is-secondary';
        findSec.href = `./near-you.html?district=${encodeURIComponent(d.id)}#donors`;
        findSec.textContent = t('dmFindDonorsHere');
        actions.appendChild(findSec);
      }
      card.appendChild(actions);

      asideBody.append(card, makeLegendCard(true));
      updateReadout();
      return;
    }

    // ===== OVERVIEW SIDEBAR (R09 Overview) =====
    const kpis = document.createElement('div');
    kpis.className = 'bp-r09-kpis';
    if (statsData) {
      kpis.append(
        makeKpi(String(statsData.registeredDonors), regDonorLabel(statsData.registeredDonors), true),
        makeKpi(`${statsData.districtsCovered}`, t('dmDistCovered'), false)
      );
    } else {
      kpis.classList.add('is-single');
      kpis.append(makeKpi(String(DISTRICTS.length), t('dmDistrictsMapped'), true));
    }

    const listSec = document.createElement('div');
    listSec.className = 'bp-r09-list-sec';
    const lh = document.createElement('div');
    lh.className = 'bp-r09-list-head';
    const lTitle = document.createElement('h2');
    lTitle.className = 'bp-r09-sec-title';
    lTitle.textContent = bn ? 'জেলাসমূহ' : 'Districts';
    const lHint = document.createElement('span');
    lHint.className = 'bp-r09-muted';
    lHint.textContent = bn ? 'ক্লিক করে দেখুন' : 'Click to inspect';
    lh.append(lTitle, lHint);

    listContainer = document.createElement('div');
    listContainer.className = 'bp-r09-dist-list';
    listSec.append(lh, listContainer);
    renderDistrictListOnly();

    asideBody.append(kpis, makeLegendCard(false), listSec);
    updateReadout();
  }

  function makeKpi(num, label, accent) {
    const box = document.createElement('div');
    box.className = 'bp-r09-kpi';
    const n = document.createElement('p');
    n.className = `bp-r09-kpi__num${accent ? ' is-accent' : ''}`;
    n.textContent = num;
    const l = document.createElement('p');
    l.className = 'bp-r09-kpi__lbl';
    l.textContent = label;
    box.append(n, l);
    return box;
  }

  function renderDistrictSvg(geo) {
    drillWrap.innerHTML = '';
    const [vx, vy, vw, vh] = geo.viewBox;
    const svg = createSvgEl('svg', {
      viewBox: `${vx} ${vy} ${vw} ${vh}`,
      role: 'img',
      'aria-label': `${distName(geo, lang)}`,
    });

    const areaGroup = createSvgEl('g');
    const labelGroup = createSvgEl('g');
    const baseFontSize = Math.max(12, Math.min(20, Math.round(Math.min(vw, vh) / (geo.upazilas.length > 10 ? 32 : 24))));

    geo.upazilas.forEach((u) => {
      const uName = bn && u.nameBn ? u.nameBn : u.nameEn;
      const p = createSvgEl('path', {
        class: `bp-upazila-path${u.pcode === selectedAreaPcode ? ' is-selected' : ''}`,
        d: u.d,
        'data-pcode': u.pcode,
        tabindex: '0',
        role: 'button',
        'aria-label': uName,
      });
      const title = createSvgEl('title');
      title.textContent = uName;
      p.appendChild(title);
      p.addEventListener('click', () => {
        selectedAreaPcode = u.pcode;
        syncAreaHighlight();
        renderAsideBody();
      });
      p.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectedAreaPcode = u.pcode;
          syncAreaHighlight();
          renderAsideBody();
        }
      });
      areaGroup.appendChild(p);

      const lbl = createSvgEl('text', {
        class: 'bp-upazila-label',
        x: u.labelX,
        y: u.labelY,
        'font-size': baseFontSize,
      });
      appendWrappedSvgLabel(lbl, uName, u.labelX, u.labelY, baseFontSize);
      labelGroup.appendChild(lbl);
    });

    const outline = createSvgEl('path', { class: 'bp-district-outline', d: geo.districtOutline });
    svg.append(areaGroup, outline, labelGroup);
    drillWrap.appendChild(svg);
  }

  function showNationalMap() {
    loadSeq++;
    selectedId = '';
    selectedAreaPcode = '';
    viewMode = 'national';
    activeDistrictGeo = null;
    searchQuery = '';
    searchInput.value = '';
    zoom = 1;
    applyZoom();
    mapCanvas.scrollTo(0, 0);
    mapOverlay.hidden = true;
    backAllBtn.hidden = true;
    modePill.textContent = districtsCountText(DISTRICTS.length, lang);
    nationalWrap.style.display = 'flex';
    drillWrap.style.display = 'none';
    mobileSelect.value = '';
    syncUrl();
    syncNationalHighlight();
    renderAsideBody();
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
    searchInput.value = distName(info, lang);
    const unitPlural = areaUnitWord(info, info.upazilaCount);
    backAllBtn.hidden = false;
    modePill.textContent = `${distName(info, lang)} · ${info.upazilaCount} ${unitPlural}`;
    mobileSelect.value = id;
    nationalWrap.style.display = 'none';
    drillWrap.style.display = 'flex';
    mapOverlay.hidden = false;
    mapOverlay.textContent = t('dmLoadingAreas');
    syncUrl();
    syncNationalHighlight();
    renderAsideBody();

    const seq = ++loadSeq;
    try {
      const geo = await fetchDistrictGeo(id);
      if (seq !== loadSeq) return;
      activeDistrictGeo = geo;
      mapOverlay.hidden = true;
      renderDistrictSvg(geo);
      renderAsideBody();
    } catch {
      if (seq !== loadSeq) return;
      mapOverlay.hidden = false;
      mapOverlay.textContent = t('dmErrAreas');
    }
  }

  async function loadMapData() {
    statusSlot.textContent = '';
    const loading = document.createElement('p');
    loading.className = 'bp-r09-muted';
    loading.textContent = t('dmLoadingMap');
    statusSlot.appendChild(loading);

    const summary = await loadMapSummaryData();
    statusSlot.innerHTML = '';

    if (!summary.ok) {
      const errBar = document.createElement('div');
      errBar.className = 'bp-r09-err-bar';
      const msg = document.createElement('span');
      msg.textContent = t('dmErrMapBody');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'bp-r09-div-chip is-active';
      retry.textContent = bn ? 'আবার চেষ্টা করুন' : 'Retry';
      retry.addEventListener('click', loadMapData);
      errBar.append(msg, retry);
      statusSlot.appendChild(errBar);
      return;
    }

    statsData = summary.statsData;
    districtCounts.clear();
    summary.districtCounts.forEach((v, k) => districtCounts.set(k, v));
    densityScale = summary.densityScale;
    hasMapCounts = summary.hasMapCounts;

    updateHeroLead();
    syncNationalHighlight();
    renderAsideBody();
  }

  renderDivisionTabs();
  syncMobileSelect();
  syncNationalHighlight();
  renderAsideBody();
  if (initialUrlDistrict) openDistrictDrilldown(initialUrlDistrict);
  loadMapData();
}

bootPage({ activeTab: 'nearYou', render: renderDistrictMap });
