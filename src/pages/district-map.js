import { DISTRICTS, MAP_ATTRIBUTION } from '../config/districts.js';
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
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import { onThemeChange } from '../shared/theme.js';
import { divisionLabel } from '../shared/i18nStep3.js';
import { createOfflineNotice } from '../shared/offlineNotice.js';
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
const TOTAL_SUB_AREAS = DISTRICTS.reduce((sum, d) => sum + (Number(d.upazilaCount) || 0), 0);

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
    return `${total} ${unit} — ${name}.`;
  }
  const up = Number(district.upazilaOnlyCount) || 0;
  const cc = Number(district.cityCorpCount) || 0;
  const upWord = up === 1 ? t('dmUpzSing') : t('dmUpzPl');
  const ccWord = cc === 1 ? t('dmCcSing') : t('dmCcPl');
  const areaWord = total === 1 ? t('dmAreaSing') : t('dmAreaPl');
  return `${total} ${areaWord} — ${name} (${up} ${upWord}, ${cc} ${ccWord}).`;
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

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  const hero = createPageHero({
    title: t('dmTitle'),
    lead: t('dmLeadDefault'),
  });
  heroBand.append(createBreadcrumb(t('dmTitle'), { label: t('nyTitle'), href: './near-you.html' }), hero.el);
  main.appendChild(heroBand);

  main.appendChild(createOfflineNotice());

  const heroLead = hero.el.querySelector('.bp-hero__lead');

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
  legendBarRow.className = 'bp-legend-grid';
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
        makeKpiCard(String(statsData.registeredDonors), regDonorLabel(statsData.registeredDonors)),
        makeKpiCard(`${statsData.districtsCovered} / ${DISTRICTS.length}`, t('dmDistCovered'))
      );
      if (heroLead) {
        if (lang === 'bn') {
          heroLead.textContent = `${statsData.districtsCovered}টি জেলায় ${statsData.registeredDonors} জন নিবন্ধিত রক্তদাতা।`;
        } else {
          const donorWord = statsData.registeredDonors === 1 ? 'donor' : 'donors';
          const distWord = statsData.districtsCovered === 1 ? 'district' : 'districts';
          heroLead.textContent = `${statsData.registeredDonors} registered ${donorWord} across ${statsData.districtsCovered} ${distWord}.`;
        }
      }
    } else {
      kpiRow.style.gridTemplateColumns = 'minmax(0, 1fr)';
      kpiRow.appendChild(makeKpiCard(String(DISTRICTS.length), t('dmDistrictsMapped')));
    }
  }

  function renderLegend() {
    renderInlineLegend(legendBarRow, legendFoot, { hasMapCounts, densityScale });
  }
  const stopLegendTheme = onThemeChange(() => {
    if (!legendBarRow.isConnected) {
      stopLegendTheme();
      return;
    }
    renderLegend();
  });

  function countLabelFor(id) {
    const cnt = districtCounts.get(id) || 0;
    if (hasMapCounts && cnt > 0) return { text: `${cnt} ${t('dmInArea')}`, variant: 'primary' };
    return { text: t('dmNoPublicData'), variant: 'muted' };
  }

  function updateReadout() {
    if (viewMode === 'district' && activeDistrictGeo) {
      const activeArea = activeDistrictGeo.upazilas.find((u) => u.pcode === selectedAreaPcode);
      if (activeArea) {
        const aName = lang === 'bn' && activeArea.nameBn ? activeArea.nameBn : activeArea.nameEn;
        mapReadout.textContent = `${aName} (${activeArea.areaSqkm} km²)`;
      } else {
        mapReadout.textContent = t('dmTapAreaReadout');
      }
      return;
    }
    if (selectedId && DISTRICT_BY_ID.has(selectedId)) {
      mapReadout.textContent = `${t('dmSelectedReadout')} ${distName(DISTRICT_BY_ID.get(selectedId), lang)}`;
      return;
    }
    mapReadout.textContent = t('dmTapDistReadout');
  }

  function renderSelected() {
    selectedBox.innerHTML = '';

    if (!selectedId || !DISTRICT_BY_ID.has(selectedId)) {
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.textContent = t('dmSelectDistTitle');

      const p = document.createElement('p');
      p.className = 'bp-card__body';
      p.textContent = t('dmSelectDistBody');

      selectedBox.append(h, p);
      updateReadout();
      return;
    }

    const d = DISTRICT_BY_ID.get(selectedId);
    const dLabel = distName(d, lang);
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    meta.append(createBadge(`${divisionLabel(d.division, lang)} ${t('dmDivisionSuffix')}`, 'primary'));
    const cntBadge = countLabelFor(d.id);
    meta.appendChild(createBadge(cntBadge.text, cntBadge.variant));

    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.style.marginTop = '0.5rem';
    h.textContent = dLabel;

    const p = document.createElement('p');
    p.className = 'bp-card__body';
    if (viewMode === 'district' && activeDistrictGeo && activeDistrictGeo.id === d.id) {
      const activeArea = activeDistrictGeo.upazilas.find((u) => u.pcode === selectedAreaPcode);
      if (activeArea) {
        const aName = lang === 'bn' && activeArea.nameBn ? activeArea.nameBn : activeArea.nameEn;
        p.textContent = `${aName} (${activeArea.areaSqkm} km²) · ${areaBreakdownText(d, lang)}`;
      } else {
        p.textContent = `${areaBreakdownText(d, lang)} ${t('dmTapAreaReadout')}`;
      }
    } else {
      p.textContent = `${areaBreakdownText(d, lang)} ${t('dmPickDistHint')}`;
    }

    selectedBox.append(meta, h, p);

    if (viewMode === 'district' && activeDistrictGeo && activeDistrictGeo.id === d.id) {
      const chips = document.createElement('div');
      chips.className = 'bp-upazila-chips';
      activeDistrictGeo.upazilas.forEach((u) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `bp-upazila-chip${u.pcode === selectedAreaPcode ? ' is-active' : ''}`;
        chip.textContent = lang === 'bn' && u.nameBn ? u.nameBn : u.nameEn;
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
          label: `${t('dmViewPrefix')} ${dLabel} ${unitPlural}`,
          variant: 'secondary',
          onClick: () => openDistrictDrilldown(d.id),
        })
      );
    } else {
      actions.appendChild(
        createButton({
          label: t('dmAll64'),
          variant: 'secondary',
          onClick: showNationalMap,
        })
      );
    }
    actions.append(
      createButton({
        label: `${t('dmBecomeIn')} ${dLabel}`,
        variant: 'primary',
        href: `./give.html?district=${encodeURIComponent(d.id)}`,
      }),
      createButton({
        label: `${t('dmFindDonorsHere')} →`,
        variant: 'secondary',
        href: `./near-you.html?district=${encodeURIComponent(d.id)}#donors`,
      })
    );
    selectedBox.appendChild(actions);
    updateReadout();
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

  const mobileSelectField = createField({
    id: 'bp-district-mobile-select',
    label: t('dmMobileSelectLabel'),
    type: 'select',
  });
  mobileSelectField.el.classList.add('bp-map-mobile-select');

  function syncMobileSelect() {
    mobileSelectField.input.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = t('dmMobileSelectPlaceholder');
    mobileSelectField.input.appendChild(ph);
    DISTRICTS.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = distName(d, lang);
      mobileSelectField.input.appendChild(opt);
    });
    mobileSelectField.input.value = selectedId || '';
  }
  mobileSelectField.input.addEventListener('change', () => {
    const next = mobileSelectField.input.value;
    if (next) openDistrictDrilldown(next);
    else showNationalMap();
  });

  function renderList() {
    listWrap.innerHTML = '';
    const filtered = filteredDistricts();

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'bp-card__body';
      empty.textContent = t('dmNoMatchDist');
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
      name.textContent = distName(d, lang);
      const right = document.createElement('small');
      const cnt = districtCounts.get(d.id) || 0;
      right.textContent = hasMapCounts && cnt > 0 ? String(cnt) : t('dmNoPublicData');

      btn.append(name, right);
      btn.addEventListener('click', () => openDistrictDrilldown(d.id));
      listWrap.appendChild(btn);
    });
  }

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
    tabs: DIVISIONS.map((div) => ({ id: div, label: divisionLabel(div, lang) })),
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

  const mapHead = document.createElement('div');
  mapHead.className = 'bp-map-head';
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'bp-map-back';
  backBtn.textContent = `← ${t('dmAll64')}`;
  backBtn.hidden = true;
  backBtn.addEventListener('click', showNationalMap);
  const modeBadge = createBadge(districtsCountText(DISTRICTS.length, lang), 'default');
  mapHead.append(backBtn, modeBadge);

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
  const nationalSvg = mountNationalMapSvg(nationalWrap, {
    lang,
    onSelect: (id) => openDistrictDrilldown(id),
  });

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
  zoomIn.setAttribute('aria-label', t('dmZoomIn'));
  zoomIn.textContent = '+';
  zoomIn.addEventListener('click', () => {
    zoom = Math.min(2.5, Number((zoom + 0.5).toFixed(1)));
    applyZoom();
  });
  const zoomOut = document.createElement('button');
  zoomOut.type = 'button';
  zoomOut.setAttribute('aria-label', t('dmZoomOut'));
  zoomOut.textContent = '−';
  zoomOut.addEventListener('click', () => {
    zoom = Math.max(1, Number((zoom - 0.5).toFixed(1)));
    applyZoom();
  });
  const zoomReset = document.createElement('button');
  zoomReset.type = 'button';
  zoomReset.textContent = t('dmZoomReset');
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

  leftCol.append(divTabs, mobileSelectField.el, mapBox, attr);
  if (lang === 'bn') {
    const bnNote = document.createElement('p');
    bnNote.className = 'bp-map-attr';
    bnNote.textContent = t('dmAreaNameMissingNote');
    leftCol.appendChild(bnNote);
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
      const uName = lang === 'bn' && u.nameBn ? u.nameBn : u.nameEn;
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
      appendWrappedSvgLabel(lbl, uName, u.labelX, u.labelY, baseFontSize);
      labelGroup.appendChild(lbl);
    });

    const outline = createSvgEl('path', { class: 'bp-district-outline', d: geo.districtOutline });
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
    modeBadge.textContent = districtsCountText(DISTRICTS.length, lang);
    nationalWrap.style.display = 'flex';
    drillWrap.style.display = 'none';
    mobileSelectField.input.value = selectedId || '';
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
    modeBadge.textContent = `${distName(info, lang)} · ${info.upazilaCount} ${unitPlural}`;
    mobileSelectField.input.value = id;
    nationalWrap.style.display = 'none';
    drillWrap.style.display = 'flex';
    mapOverlay.hidden = false;
    mapOverlay.textContent = t('dmLoadingAreas');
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
      mapOverlay.textContent = t('dmErrAreas');
    }
  }

  const rightCol = document.createElement('div');
  rightCol.style.display = 'grid';
  rightCol.style.gap = '1rem';
  rightCol.style.alignContent = 'start';

  const searchField = createField({
    id: 'bp-district-search',
    label: t('dmFindDistLabel'),
    placeholder: t('dmFindDistPh'),
  });
  searchField.el.classList.add('bp-map-desktop-search');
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
  lTitle.textContent = t('dmDensityTitle');
  const lSub = document.createElement('small');
  lSub.textContent = t('dmDensitySub');
  legendHead.append(lTitle, lSub);
  legendCard.append(legendHead, legendBarRow, legendFoot);

  syncMobileSelect();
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
  noteSec.appendChild(createCallout({ title: t('dmPrivTitle'), text: t('dmPrivBody') }));
  main.appendChild(noteSec);

  if (initialUrlDistrict) openDistrictDrilldown(initialUrlDistrict);

  async function loadMapData() {
    statusSlot.innerHTML = '';
    statusSlot.appendChild(createLoadingState(t('dmLoadingMap')));

    const summary = await loadMapSummaryData();
    statusSlot.innerHTML = '';

    if (!summary.ok) {
      statusSlot.appendChild(
        createErrorState({
          title: t('dmErrMapTitle'),
          body: t('dmErrMapBody'),
          onRetry: loadMapData,
        })
      );
      return;
    }

    statsData = summary.statsData;
    districtCounts.clear();
    summary.districtCounts.forEach((v, k) => districtCounts.set(k, v));
    densityScale = summary.densityScale;
    hasMapCounts = summary.hasMapCounts;

    renderKpis();
    renderLegend();
    syncNationalHighlight();
    renderSelected();
    renderList();
  }

  loadMapData();
}

bootPage({ activeTab: 'nearYou', render: renderDistrictMap });
