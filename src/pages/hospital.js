import { EXTERNAL_LINKS } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { getHospitals } from '../shared/api.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import { createOfflineNotice } from '../shared/offlineNotice.js';
import { loadDistrictAreas } from '../shared/geoAreas.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createEmptyState,
  createCallout,
  createSegmentedTabs,
  createField,
  createLoadingState,
  createErrorState,
} from '../shared/ui.js';

const DISTRICT_BY_EN = new Map(DISTRICTS.map((d) => [d.nameEn, d]));
const AMB_TYPES = ['All', 'ICU', 'AC', 'Non-AC', 'Freezer', '24/7'];

function distLabel(d, lang) {
  return lang === 'bn' && d.nameBn ? d.nameBn : d.nameEn;
}

function fillSelect(selectEl, items, currentValue = '') {
  selectEl.innerHTML = '';
  items.forEach(({ value, label }) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    selectEl.appendChild(opt);
  });
  if (items.some((i) => i.value === currentValue)) selectEl.value = currentValue;
}

function normalizeType(typeVal) {
  const s = String(typeVal || '').trim().toLowerCase();
  if (s === 'government' || s === 'public' || s === 'govt') return 'government';
  if (s === 'private') return 'private';
  if (s === 'blood_bank' || s === 'blood bank' || s === 'bloodbank') return 'blood_bank';
  return '';
}

function typeLabel(key) {
  if (key === 'government') return t('hospTypeGov');
  if (key === 'private') return t('hospTypePriv');
  if (key === 'blood_bank') return t('hospTypeBank');
  if (key === 'verified') return t('hospTypeVer');
  if (key === 'referral') return t('hospTypeRef');
  return t('hospTypeAll');
}

function renderHospital(main) {
  const lang = getLang();

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('hospTitle'), { label: t('nyTitle'), href: './near-you.html' }),
    createPageHero({
      title: t('hospTitle'),
      lead: t('hospLead'),
    }).el
  );
  main.appendChild(heroBand);

  main.appendChild(createOfflineNotice());

  let mode = 'hospitals';
  let subFilter = 'All';
  let ambFilter = 'All';
  let hasAnyData = false;
  let allRecords = [];

  const filterCard = document.createElement('div');
  filterCard.className = 'bp-card';
  filterCard.hidden = true;

  const searchGrid = document.createElement('div');
  searchGrid.className = 'bp-grid-3';

  const queryField = createField({
    id: 'bp-hosp-query',
    label: t('hospQueryLabel'),
    placeholder: t('hospQueryPh'),
  });

  const distField = createField({ id: 'bp-hosp-dist', label: t('nyDistLabel'), type: 'select' });
  fillSelect(distField.input, [
    { value: 'All districts', label: t('nyAllDists') },
    ...DISTRICTS.map((d) => ({ value: d.nameEn, label: distLabel(d, lang) })),
  ], 'All districts');

  const upzField = createField({ id: 'bp-hosp-upazila', label: t('nyUpzLabel'), type: 'select' });
  fillSelect(upzField.input, [{ value: 'All areas', label: t('nyAllUpz') }], 'All areas');
  upzField.input.disabled = true;

  searchGrid.append(queryField.el, distField.el, upzField.el);

  const searchActions = document.createElement('div');
  searchActions.className = 'bp-hero__actions';
  searchActions.style.marginTop = '1rem';
  searchActions.style.marginBottom = '0';
  searchActions.appendChild(createButton({ label: t('hospSearchBtn'), variant: 'primary', onClick: fetchAndRender }));

  filterCard.append(searchGrid, searchActions);
  main.appendChild(filterCard);

  const modeSec = createSection(t('hospDirHead'));
  const modeTabsHost = document.createElement('div');
  modeTabsHost.hidden = true;

  const subWrap = document.createElement('div');
  subWrap.hidden = true;
  const resultsWrap = document.createElement('div');
  modeSec.append(modeTabsHost, subWrap, resultsWrap);
  main.appendChild(modeSec);

  const noteSec = createSection('');
  noteSec.hidden = true;
  noteSec.appendChild(createCallout({ title: t('hospSafetyTitle'), text: t('hospSafetyBody') }));
  main.appendChild(noteSec);

  function setControlsVisible(visible) {
    filterCard.hidden = !visible;
    modeTabsHost.hidden = !visible;
    subWrap.hidden = !visible;
    noteSec.hidden = !visible;
  }

  function renderModeTabs() {
    modeTabsHost.innerHTML = '';
    const ambRecords = allRecords.filter((h) => h.category === 'ambulance');
    const tabs = [{ id: 'hospitals', label: t('hospTabHosp') }];
    if (ambRecords.length > 0) tabs.push({ id: 'ambulance', label: t('hospTabAmb') });
    if (tabs.length < 2) {
      mode = 'hospitals';
      return;
    }
    modeTabsHost.appendChild(
      createSegmentedTabs({
        tabs,
        activeId: mode,
        onChange: (id) => {
          mode = id;
          subFilter = 'All';
          ambFilter = 'All';
          renderList();
        },
      })
    );
  }

  function renderRecordCard(h) {
    const card = document.createElement('article');
    card.className = 'bp-card bp-card--stack';

    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    const normT = normalizeType(h.type);
    if (normT) meta.appendChild(createBadge(typeLabel(normT), normT === 'blood_bank' ? 'primary' : 'default'));
    if (h.isVerified) meta.appendChild(createBadge(typeLabel('verified'), 'info'));
    if (h.isReferralCenter) meta.appendChild(createBadge(typeLabel('referral'), 'primary'));
    if (h.ambulanceTypes && h.ambulanceTypes.length > 0) {
      h.ambulanceTypes.forEach((at) => meta.appendChild(createBadge(at, 'default')));
    }
    if (meta.childElementCount > 0) card.appendChild(meta);

    const title = document.createElement('h3');
    title.className = 'bp-card__title';
    title.textContent = lang === 'bn' && h.nameBn ? h.nameBn : h.name;
    card.appendChild(title);

    const dObj = DISTRICT_BY_EN.get(h.district);
    const dStr = dObj ? distLabel(dObj, lang) : h.district;
    const locParts = [h.address, h.upazila, dStr].filter(Boolean);
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = locParts.join(' · ') || t('hospLocPending');
    card.appendChild(p);

    if (h.lastChecked) {
      const checked = document.createElement('small');
      checked.style.color = 'var(--neutral-text)';
      checked.textContent = `${t('hospLastChecked')} ${h.lastChecked}`;
      card.appendChild(checked);
    }

    // Call button rendered ONLY when API provides an institutional phone number
    if (h.phone) {
      const actions = document.createElement('div');
      actions.className = 'bp-hosp-card-actions';
      const callBtn = document.createElement('a');
      callBtn.className = 'bp-btn bp-btn--primary';
      callBtn.href = `tel:${h.phone.replace(/\s+/g, '')}`;
      callBtn.textContent = `${t('hospCall')} ${h.phone}`;
      actions.appendChild(callBtn);
      card.appendChild(actions);
    }

    return card;
  }

  function renderList() {
    subWrap.innerHTML = '';
    resultsWrap.innerHTML = '';
    renderModeTabs();

    if (mode === 'ambulance') {
      const ambRows = allRecords.filter((h) => h.category === 'ambulance');
      const availAmbTypes = ['All', ...AMB_TYPES.slice(1).filter((tp) => ambRows.some((r) => (r.ambulanceTypes || []).includes(tp)))];
      if (availAmbTypes.length > 1) {
        subWrap.appendChild(
          createSegmentedTabs({
            tabs: availAmbTypes.map((s) => ({ id: s, label: s === 'All' ? t('hospTypeAll') : s })),
            activeId: ambFilter,
            onChange: (s) => {
              ambFilter = s;
              renderList();
            },
          })
        );
      }
      const filteredAmb = ambFilter === 'All'
        ? ambRows
        : ambRows.filter((r) => (r.ambulanceTypes || []).includes(ambFilter));
      if (filteredAmb.length === 0) {
        resultsWrap.appendChild(createEmptyState({ title: t('hospNoAmbTitle'), body: t('hospSafetyBody') }));
        return;
      }
      const grid = document.createElement('div');
      grid.className = 'bp-grid-2';
      filteredAmb.forEach((h) => grid.appendChild(renderRecordCard(h)));
      resultsWrap.appendChild(grid);
      return;
    }

    const hospRows = allRecords.filter((h) => h.category !== 'ambulance');
    const availableSubs = ['All'];
    if (hospRows.some((h) => normalizeType(h.type) === 'government')) availableSubs.push('government');
    if (hospRows.some((h) => normalizeType(h.type) === 'private')) availableSubs.push('private');
    if (hospRows.some((h) => normalizeType(h.type) === 'blood_bank')) availableSubs.push('blood_bank');
    if (hospRows.some((h) => h.isVerified)) availableSubs.push('verified');
    if (hospRows.some((h) => h.isReferralCenter)) availableSubs.push('referral');
    if (!availableSubs.includes(subFilter)) subFilter = 'All';

    if (availableSubs.length > 1) {
      subWrap.appendChild(
        createSegmentedTabs({
          tabs: availableSubs.map((s) => ({ id: s, label: typeLabel(s) })),
          activeId: subFilter,
          onChange: (s) => {
            subFilter = s;
            renderList();
          },
        })
      );
    }

    const filtered = hospRows.filter((h) => {
      if (subFilter === 'government' || subFilter === 'private' || subFilter === 'blood_bank') {
        return normalizeType(h.type) === subFilter;
      }
      if (subFilter === 'verified') return h.isVerified;
      if (subFilter === 'referral') return h.isReferralCenter;
      return true;
    });

    if (filtered.length === 0) {
      resultsWrap.appendChild(
        createEmptyState({
          title: t('hospNoMatchTitle'),
          body: t('hospNoMatchBody'),
          action: { label: t('commonOpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    filtered.forEach((h) => grid.appendChild(renderRecordCard(h)));
    resultsWrap.appendChild(grid);
  }

  async function refreshUpazilas() {
    const val = distField.input.value;
    fillSelect(upzField.input, [{ value: 'All areas', label: t('nyAllUpz') }], 'All areas');
    if (val === 'All districts') {
      upzField.input.disabled = true;
      return;
    }
    const dObj = DISTRICT_BY_EN.get(val);
    if (!dObj) {
      upzField.input.disabled = true;
      return;
    }
    const areas = await loadDistrictAreas(dObj.id);
    fillSelect(upzField.input, [
      { value: 'All areas', label: t('nyAllUpz') },
      ...areas.map((u) => ({ value: u.nameEn, label: lang === 'bn' && u.nameBn ? u.nameBn : u.nameEn })),
    ], 'All areas');
    upzField.input.disabled = areas.length === 0;
  }

  async function fetchAndRender() {
    subWrap.innerHTML = '';
    resultsWrap.innerHTML = '';
    resultsWrap.appendChild(createLoadingState(t('hospLoading')));

    const res = await getHospitals({
      q: queryField.input.value,
      district: distField.input.value,
      upazila: upzField.input.value,
    });

    resultsWrap.innerHTML = '';
    if (!res.ok) {
      setControlsVisible(false);
      resultsWrap.appendChild(
        createErrorState({
          title: t('hospErrTitle'),
          body: t('hospErrBody'),
          onRetry: fetchAndRender,
        })
      );
      return;
    }

    const hasActiveFilter =
      Boolean(queryField.input.value.trim()) ||
      distField.input.value !== 'All districts' ||
      upzField.input.value !== 'All areas';

    allRecords = res.data;

    if (allRecords.length === 0 && !hasActiveFilter) {
      hasAnyData = false;
      setControlsVisible(false);
      resultsWrap.appendChild(
        createEmptyState({
          title: t('hospEmptyDirTitle'),
          body: t('hospEmptyDirBody'),
          action: { label: t('commonOpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    hasAnyData = true;
    setControlsVisible(true);
    renderList();
  }

  distField.input.addEventListener('change', async () => {
    await refreshUpazilas();
    fetchAndRender();
  });
  upzField.input.addEventListener('change', fetchAndRender);

  fetchAndRender();
}

bootPage({ activeTab: 'nearYou', render: renderHospital });
