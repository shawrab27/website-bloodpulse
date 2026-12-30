import { ROUTES } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { DEMO_MODE, DEMO_DONORS, DEMO_CAMPAIGNS, DEMO_CLUBS } from '../demo/demoData.js';
import { searchPublicDonors, getNationalCommunities, getLocalClubs } from '../shared/api.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import { divisionLabel, donorBadgeLabel } from '../shared/i18nStep3.js';
import { openRequestPopup } from '../shared/requestPopup.js';
import { createOfflineNotice } from '../shared/offlineNotice.js';
import { fuzzyMatchDistricts } from '../shared/fuzzyMatch.js';
import { loadDistrictAreas } from '../shared/geoAreas.js';
import { renderNearYouSubView } from './nearYouViews.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createEmptyState,
  createCallout,
  createSegmentedTabs,
  createField,
  createLoadingState,
  createErrorState,
} from '../shared/ui.js';

const DIVISIONS = ['All', 'Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];
const DISTRICT_BY_EN = new Map(DISTRICTS.map((d) => [d.nameEn, d]));
const DISTRICT_BY_EN_LOWER = new Map(DISTRICTS.map((d) => [d.nameEn.toLowerCase(), d]));
const DISTRICT_BY_ID = new Map(DISTRICTS.map((d) => [d.id, d]));

function initialDistrictFromUrl() {
  try {
    const raw = (new URLSearchParams(window.location.search).get('district') || '').trim().toLowerCase();
    if (!raw) return 'All districts';
    const byId = DISTRICT_BY_ID.get(raw);
    if (byId) return byId.nameEn;
    const byName = DISTRICTS.find((d) => d.nameEn.toLowerCase() === raw);
    return byName ? byName.nameEn : 'All districts';
  } catch {
    return 'All districts';
  }
}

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
  if (items.some((i) => i.value === currentValue)) {
    selectEl.value = currentValue;
  }
}

function renderNearYou(main) {
  const lang = getLang();
  const bn = lang === 'bn';
  const view = new URLSearchParams(window.location.search).get('view') || '';
  if (['search', 'results', 'campus', 'clubs', 'club-detail', 'local', 'local-donors'].includes(view)) {
    renderNearYouSubView(main, view, lang);
    return;
  }
  document.body.classList.add('bp-page-r11');

  const heroReqBtn = createButton({ label: t('nyReqBtn'), variant: 'primary' });
  heroReqBtn.addEventListener('click', () => openRequestPopup(heroReqBtn));

  // Full-bleed R11 Stitch hero behind transparent TopBar
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r11-hero';
  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r11-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backLink = document.createElement('a');
  backLink.className = 'bp-breadcrumb__back bp-r03-back';
  backLink.href = ROUTES.home;
  backLink.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backLink.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
  const crumbNav = document.createElement('nav');
  crumbNav.className = 'bp-r03-crumb';
  crumbNav.setAttribute('aria-label', 'Breadcrumb');
  const cHome = document.createElement('a');
  cHome.className = 'bp-breadcrumb__link';
  cHome.href = ROUTES.home;
  cHome.textContent = bn ? 'রক্ত' : 'Blood';
  const cSep = document.createElement('span');
  cSep.className = 'bp-breadcrumb__sep';
  cSep.textContent = '/';
  const cCurr = document.createElement('span');
  cCurr.className = 'bp-breadcrumb__curr';
  cCurr.setAttribute('aria-current', 'page');
  cCurr.textContent = t('nyTitle');
  crumbNav.append(cHome, cSep, cCurr);
  crumbRow.append(backLink, crumbNav);

  const heroRow = document.createElement('div');
  heroRow.className = 'bp-r11-hero__row';
  const heroCopy = document.createElement('div');
  heroCopy.className = 'bp-r11-hero__copy';
  const h1 = document.createElement('h1');
  h1.className = 'bp-r11-hero__title';
  h1.textContent = t('nyTitle');
  const lead = document.createElement('p');
  lead.className = 'bp-r11-hero__lead';
  lead.textContent = t('nyLead');
  heroCopy.append(h1, lead);

  const heroActions = document.createElement('div');
  heroActions.className = 'bp-r11-hero__actions';
  heroActions.append(
    heroReqBtn,
    createButton({ label: t('nyBeDonor'), variant: 'secondary', href: './give.html' })
  );
  heroRow.append(heroCopy, heroActions);

  // Quick section jump chip bar (inside hero band for cohesive Stitch R11 flow)
  const jumpNav = document.createElement('nav');
  jumpNav.className = 'bp-r11-jumps';
  jumpNav.setAttribute('aria-label', bn ? 'বিভাগসমূহ' : 'Page sections');
  [
    { label: t('nyJumpDonors'), href: '#donors' },
    { label: t('nyJumpComm'), href: '#communities' },
    { label: t('nyJumpMap'), href: '#district-map' },
    { label: t('nyJumpCamp'), href: '#campaigns' },
    { label: t('nyJumpHosp'), href: './hospital.html' },
    { label: t('nyJumpHow'), href: '#how-it-works' },
  ].forEach((item) => {
    const a = document.createElement('a');
    a.className = 'bp-r11-jump-chip';
    a.href = item.href;
    a.textContent = item.label;
    jumpNav.appendChild(a);
  });

  heroInner.append(crumbRow, heroRow, jumpNav);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'bp-r11-body';
  bodyWrap.appendChild(createOfflineNotice());
  main.appendChild(bodyWrap);

  // Find donors (typo-tolerant district search + blood group + district select)
  const donorsSec = createSection(t('nyDonorsTitle'), t('nyDonorsSub'));
  donorsSec.id = 'donors';
  const donorsHead = donorsSec.querySelector('.bp-section__head');
  if (donorsHead) {
    const seeAll = document.createElement('a');
    seeAll.className = 'bp-map-inline-link';
    seeAll.href = './near-you.html?view=search';
    seeAll.textContent = bn ? 'সব দেখুন →' : 'See all →';
    donorsHead.appendChild(seeAll);
  }

  const searchBar = document.createElement('div');
  searchBar.className = 'bp-card';

  // C2: Reserved-space search button that expands into the full search bar; Esc/close collapses
  const searchSlot = document.createElement('div');
  searchSlot.className = 'bp-ny-search-slot';
  const searchToggle = document.createElement('button');
  searchToggle.type = 'button';
  searchToggle.className = 'bp-ny-search-trigger';
  searchToggle.setAttribute('aria-expanded', 'false');
  searchToggle.setAttribute('aria-label', t('nySearchAreaLabel'));
  searchToggle.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>';
  searchSlot.appendChild(searchToggle);

  const expandedBox = document.createElement('div');
  expandedBox.className = 'bp-ny-search-expanded';
  expandedBox.hidden = true;

  const fuzzyField = createField({
    id: 'bp-donor-fuzzy',
    label: t('nySearchAreaLabel'),
    placeholder: t('nySearchAreaPh'),
  });
  const searchClose = document.createElement('button');
  searchClose.type = 'button';
  searchClose.className = 'bp-ny-search-close';
  searchClose.setAttribute('aria-label', 'Close search');
  searchClose.textContent = '×';
  const expandedRow = document.createElement('div');
  expandedRow.className = 'bp-ny-search-expanded__row';
  expandedRow.append(fuzzyField.el, searchClose);

  const fuzzyHint = document.createElement('p');
  fuzzyHint.className = 'bp-fuzzy-hint';
  fuzzyHint.hidden = true;
  fuzzyHint.setAttribute('aria-live', 'polite');
  expandedBox.append(expandedRow, fuzzyHint);

  function setSearchOpen(open) {
    expandedBox.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    searchToggle.classList.toggle('is-open', open);
    if (open) fuzzyField.input.focus();
  }
  searchToggle.addEventListener('click', () => setSearchOpen(expandedBox.hidden));
  searchClose.addEventListener('click', () => setSearchOpen(false));

  const distField = createField({ id: 'bp-donor-district', label: t('nyDistLabel'), type: 'select' });
  fillSelect(distField.input, [
    { value: 'All districts', label: t('nyAllDists') },
    ...DISTRICTS.map((d) => ({ value: d.nameEn, label: distLabel(d, lang) })),
  ], initialDistrictFromUrl());

  const groupField = createField({ id: 'bp-donor-group', label: t('nyGroupLabel'), type: 'select' });
  fillSelect(groupField.input, [
    { value: 'All blood groups', label: t('nyAllGroups') },
    ...['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => ({ value: g, label: g })),
  ], 'All blood groups');

  const searchSubmitBtn = createButton({ label: t('nySearchBtn'), variant: 'primary', onClick: loadDonors });

  // C3: Desktop search button + filters on one line
  const filterRow = document.createElement('div');
  filterRow.className = 'bp-ny-filters-row';
  filterRow.append(searchSlot, groupField.el, distField.el, searchSubmitBtn);

  searchBar.append(filterRow, expandedBox);

  fuzzyField.input.addEventListener('input', () => {
    const q = fuzzyField.input.value.trim();
    if (!q) {
      fuzzyHint.hidden = true;
      distField.input.value = 'All districts';
      return;
    }
    const matches = fuzzyMatchDistricts(q, DISTRICTS);
    if (matches.length > 0) {
      const top = matches[0];
      fuzzyHint.hidden = false;
      fuzzyHint.textContent = `${t('nyDidYouMean')} ${distLabel(top, lang)}`;
      distField.input.value = top.nameEn;
    } else {
      fuzzyHint.hidden = false;
      fuzzyHint.textContent = t('nyNoAreaFound');
      distField.input.value = 'All districts';
    }
  });
  fuzzyField.input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      setSearchOpen(false);
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      loadDonors();
    }
  });

  const donorResults = document.createElement('div');
  donorResults.style.marginTop = '1rem';

  let donorReqId = 0;

  async function loadDonors() {
    const reqId = ++donorReqId;
    donorResults.innerHTML = '';
    donorResults.appendChild(createLoadingState(t('nySearching')));

    const res = await searchPublicDonors({
      bloodGroup: groupField.input.value,
      district: distField.input.value,
      limit: 20,
    });
    if (reqId !== donorReqId) return;

    donorResults.innerHTML = '';
    if (!res.ok && !DEMO_MODE) {
      donorResults.appendChild(
        createErrorState({
          title: t('nyErrTitle'),
          body: t('nyErrBody'),
          onRetry: loadDonors,
        })
      );
      return;
    }

    let list = res.ok ? res.data.results : [];
    let total = res.ok ? res.data.total : 0;
    if (DEMO_MODE) {
      const bg = groupField.input.value;
      const dist = distField.input.value;
      const demoFiltered = DEMO_DONORS.filter((d) => {
        const bgOk = !bg || bg === 'All blood groups' || d.blood_group === bg;
        const dOk = !dist || dist === 'All districts' || d.district === dist;
        return bgOk && dOk;
      }).map((d) => ({ id: d.id, name: d.name, bloodGroup: d.blood_group, district: d.district, badge: d.badge }));
      const seen = new Set(list.map((x) => `${String(x.name || '').trim().toLowerCase()}|${x.bloodGroup || ''}|${String(x.district || '').trim().toLowerCase()}`));
      demoFiltered.forEach((d) => {
        const key = `${String(d.name || '').trim().toLowerCase()}|${d.bloodGroup || ''}|${String(d.district || '').trim().toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push(d);
        }
      });
      total = Math.max(total, list.length);
    }

    if (list.length === 0) {
      const emptyBox = createEmptyState({
        title: t('nyEmptyDonorsTitle'),
        body: t('nyEmptyDonorsBody'),
      });
      const reqBtn = createButton({ label: t('nyReqBtn'), variant: 'primary' });
      reqBtn.addEventListener('click', () => openRequestPopup(reqBtn));
      emptyBox.appendChild(reqBtn);
      donorResults.appendChild(emptyBox);
      return;
    }

    const summary = document.createElement('p');
    summary.className = 'bp-section__sub';
    summary.style.marginBottom = '0.75rem';
    const word = total === 1 ? t('nyDonorSing') : t('nyDonorPl');
    summary.textContent = `${t('nyShowing')} ${list.length} ${t('nyOf')} ${total} ${t('nyAvailable')} ${word}`;
    donorResults.appendChild(summary);

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    list.forEach((d) => {
      const badges = [];
      if (d.bloodGroup) badges.push({ text: d.bloodGroup, variant: 'primary' });
      const translatedBadge = donorBadgeLabel(d.badge, lang);
      if (translatedBadge) badges.push({ text: translatedBadge, variant: 'info' });
      const dObj = DISTRICT_BY_EN.get(d.district);
      const dText = dObj ? distLabel(dObj, lang) : (d.district || t('nyDistNotShared'));
      const reqBtn = createButton({ label: t('nyReqBtn'), variant: 'primary' });
      reqBtn.addEventListener('click', () => openRequestPopup(reqBtn));
      const card = createRichCard({ title: d.name, body: dText, badges });
      card.appendChild(reqBtn);
      grid.appendChild(card);
    });
    donorResults.appendChild(grid);
  }

  groupField.input.addEventListener('change', loadDonors);
  distField.input.addEventListener('change', loadDonors);

  donorsSec.append(searchBar, donorResults);
  bodyWrap.appendChild(donorsSec);

  // Communities (National / Local / Campus)
  const commSec = createSection(t('nyCommTitle'), t('nyCommSub'));
  commSec.id = 'communities';
  const commHead = commSec.querySelector('.bp-section__head');
  if (commHead) {
    const seeAll = document.createElement('a');
    seeAll.className = 'bp-map-inline-link';
    seeAll.href = './near-you.html?view=clubs';
    seeAll.textContent = bn ? 'সব দেখুন →' : 'See all →';
    commHead.appendChild(seeAll);
  }
  const commResults = document.createElement('div');
  let commTab = 'national';
  let localDiv = 'All';
  let localDist = 'All districts';
  let cachedLocalClubs = [];

  function renderLocalTab(pickerHost, listHost) {
    pickerHost.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'bp-card';
    card.style.marginBottom = '1rem';

    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';

    const divF = createField({ id: 'bp-local-div', label: t('nyDivLabel'), type: 'select' });
    fillSelect(divF.input, DIVISIONS.map((d) => ({ value: d, label: divisionLabel(d, lang) })), localDiv);

    const filteredDists = DISTRICTS.filter((d) => localDiv === 'All' || d.division === localDiv);
    if (!filteredDists.some((d) => d.nameEn === localDist)) localDist = 'All districts';
    const distF = createField({ id: 'bp-local-dist', label: t('nyDistLabel'), type: 'select' });
    fillSelect(distF.input, [
      { value: 'All districts', label: t('nyAllDists') },
      ...filteredDists.map((d) => ({ value: d.nameEn, label: distLabel(d, lang) })),
    ], localDist);

    const upzF = createField({ id: 'bp-local-upz', label: t('nyUpzLabel'), type: 'select' });
    fillSelect(upzF.input, [{ value: 'All areas', label: t('nyAllUpz') }], 'All areas');
    upzF.input.disabled = false;

    if (localDist !== 'All districts') {
      const dObj = DISTRICT_BY_EN.get(localDist);
      if (dObj) {
        loadDistrictAreas(dObj.id).then((areas) => {
          if (!upzF.input.isConnected) return;
          fillSelect(upzF.input, [
            { value: 'All areas', label: t('nyAllUpz') },
            ...areas.map((u) => ({ value: u.nameEn, label: lang === 'bn' && u.nameBn ? u.nameBn : u.nameEn })),
          ], 'All areas');
        });
      }
    }

    divF.input.addEventListener('change', () => {
      localDiv = divF.input.value;
      localDist = 'All districts';
      renderLocalTab(pickerHost, listHost);
    });
    distF.input.addEventListener('change', () => {
      localDist = distF.input.value;
      renderLocalTab(pickerHost, listHost);
    });

    grid.append(divF.el, distF.el, upzF.el);
    const note = document.createElement('p');
    note.className = 'bp-card__body';
    note.style.margin = '0.75rem 0 0';
    note.textContent = t('nyLocalPickerNote');

    const localDistrictObj = localDist !== 'All districts' ? DISTRICT_BY_EN.get(localDist) : null;
    const becomeHref = localDistrictObj
      ? `./give.html?district=${encodeURIComponent(localDistrictObj.id)}`
      : './give.html';
    const ctaRow = document.createElement('div');
    ctaRow.className = 'bp-bottom-cta';
    ctaRow.style.marginTop = '0.75rem';
    ctaRow.append(
      createButton({ label: t('nyBecomeLocalBtn'), variant: 'primary', href: becomeHref }),
      createButton({
        label: t('nyRegisterClubBtn'),
        variant: 'secondary',
        onClick: () => {
          const existing = document.querySelector('.bp-modal-backdrop');
          if (existing) existing.remove();
          const bn = lang === 'bn';
          const backdrop = document.createElement('div');
          backdrop.className = 'bp-modal-backdrop';
          const dialog = document.createElement('div');
          dialog.className = 'bp-modal';
          dialog.setAttribute('role', 'dialog');
          dialog.setAttribute('aria-modal', 'true');
          const head = document.createElement('div');
          head.className = 'bp-modal__head';
          const h = document.createElement('h3');
          h.className = 'bp-card__title';
          h.style.margin = '0';
          h.textContent = bn ? 'আপনার ক্লাব নিবন্ধন করুন' : 'Register your club';
          const closeX = document.createElement('button');
          closeX.type = 'button';
          closeX.className = 'bp-modal__close';
          closeX.setAttribute('aria-label', 'Close');
          closeX.textContent = '×';
          head.append(h, closeX);
          const body = document.createElement('div');
          body.className = 'bp-modal__body';
          const clubName = createField({ id: 'bp-club-reg-name', label: bn ? 'ক্লাবের নাম' : 'Club name', placeholder: bn ? 'যেমন: ঢাকা ব্লাড সার্কেল' : 'e.g. Dhaka Blood Circle' });
          const clubDist = createField({ id: 'bp-club-reg-dist', label: bn ? 'জেলা' : 'District', placeholder: 'Dhaka' });
          const statusMsg = document.createElement('p');
          statusMsg.className = 'bp-card__body';
          statusMsg.style.margin = '0';
          body.append(clubName.el, clubDist.el, statusMsg);
          const actions = document.createElement('div');
          actions.className = 'bp-modal__actions';
          const close = () => backdrop.remove();
          closeX.addEventListener('click', close);
          backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
          actions.append(
            createButton({
              label: bn ? 'আবেদন পাঠান' : 'Submit preview',
              variant: 'primary',
              onClick: () => {
                if (!clubName.input.value.trim()) {
                  statusMsg.textContent = bn ? 'ক্লাবের নাম লিখুন।' : 'Please enter your club name.';
                  return;
                }
                statusMsg.style.color = 'var(--bp-soft-blue, #6FA8FF)';
                statusMsg.textContent = bn
                  ? '✓ ক্লাব নিবন্ধন প্রিভিউ গৃহীত হয়েছে। চূড়ান্ত যাচাই BloodPulse ওয়েব অ্যাপে হবে।'
                  : '✓ Club preview saved. Final verification takes place inside the BloodPulse Web App.';
              },
            }),
            createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'secondary', onClick: close })
          );
          dialog.append(head, body, actions);
          backdrop.appendChild(dialog);
          document.body.appendChild(backdrop);
          clubName.input.focus();
        },
      })
    );

    card.append(grid, note, ctaRow);
    pickerHost.appendChild(card);
    renderLocalClubList(listHost);
  }

  function renderLocalClubList(listHost) {
    listHost.innerHTML = '';
    const filtered = cachedLocalClubs.filter((c) => {
      const distKey = String(c.district || '').trim().toLowerCase();
      if (localDiv !== 'All') {
        const dInfo = DISTRICT_BY_EN_LOWER.get(distKey);
        if (!dInfo || dInfo.division !== localDiv) return false;
      }
      if (localDist !== 'All districts') {
        if (!distKey || distKey !== localDist.toLowerCase()) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      listHost.appendChild(
        createEmptyState({
          title: t('nyEmptyLocalTitle'),
          body: t('nyEmptyLocalBody'),
        })
      );
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    filtered.forEach((c) => {
      const badges = [];
      if (c.district) {
        const dInfo = DISTRICT_BY_EN_LOWER.get(String(c.district).trim().toLowerCase());
        badges.push({ text: dInfo ? distLabel(dInfo, lang) : c.district });
      }
      const desc = c.description || (c.establishedYear ? `${t('nyEstLabel')} ${c.establishedYear}` : t('nyVolComm'));
      grid.appendChild(createRichCard({
        title: c.name,
        body: desc,
        badges,
        actions: [{
          label: lang === 'bn' ? 'বিস্তারিত দেখুন' : 'Club details',
          variant: 'secondary',
          onClick: () => {
            const existing = document.querySelector('.bp-modal-backdrop');
            if (existing) existing.remove();
            const backdrop = document.createElement('div');
            backdrop.className = 'bp-modal-backdrop';
            const dialog = document.createElement('div');
            dialog.className = 'bp-modal';
            dialog.setAttribute('role', 'dialog');
            dialog.setAttribute('aria-modal', 'true');
            const head = document.createElement('div');
            head.className = 'bp-modal__head';
            const h = document.createElement('h3');
            h.className = 'bp-card__title';
            h.style.margin = '0';
            h.textContent = c.name;
            const closeX = document.createElement('button');
            closeX.type = 'button';
            closeX.className = 'bp-modal__close';
            closeX.setAttribute('aria-label', 'Close');
            closeX.textContent = '×';
            head.append(h, closeX);
            const body = document.createElement('div');
            body.className = 'bp-modal__body';
            const p = document.createElement('p');
            p.className = 'bp-card__body';
            p.textContent = `${desc}${c.members_count ? ` · ${c.members_count} members` : ''}`;
            const safeNote = document.createElement('p');
            safeNote.className = 'bp-card__body';
            safeNote.style.margin = '0';
            safeNote.textContent = lang === 'bn' ? 'স্বেচ্ছায় ও বিনামূল্যে রক্তদান।' : 'Voluntary and free blood donation community.';
            body.append(p, safeNote);
            const actions = document.createElement('div');
            actions.className = 'bp-modal__actions';
            const close = () => backdrop.remove();
            closeX.addEventListener('click', close);
            backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
            actions.append(createButton({ label: lang === 'bn' ? 'বন্ধ করুন' : 'Close', variant: 'primary', onClick: close }));
            dialog.append(head, body, actions);
            backdrop.appendChild(dialog);
            document.body.appendChild(backdrop);
            closeX.focus();
          },
        }],
      }));
    });
    listHost.appendChild(grid);
  }

  let commReqId = 0;

  async function loadCommunities() {
    const reqId = ++commReqId;
    commResults.innerHTML = '';
    if (commTab === 'campus') {
      const bn = lang === 'bn';
      let campusLevel = 'university';
      const campusCard = document.createElement('div');
      campusCard.className = 'bp-card';
      campusCard.style.display = 'grid';
      campusCard.style.gap = '0.875rem';
      const cSearch = createField({
        id: 'bp-campus-search',
        label: bn ? 'ক্যাম্পাস খুঁজুন' : 'Search campus',
        placeholder: bn ? 'বিশ্ববিদ্যালয়, কলেজ বা স্কুলের নাম লিখুন' : 'Search university, college, or school name',
      });
      const cList = document.createElement('div');
      cList.className = 'bp-grid-2';
      const sampleCampuses = [
        { level: 'university', name: 'Dhaka University (Sample)', district: 'Dhaka' },
        { level: 'university', name: 'BUET Blood Circle (Sample)', district: 'Dhaka' },
        { level: 'college', name: 'Notre Dame College (Sample)', district: 'Dhaka' },
        { level: 'college', name: 'Chattogram College (Sample)', district: 'Chattogram' },
        { level: 'school', name: 'Sylhet Govt Pilot High School (Sample)', district: 'Sylhet' },
      ];
      function renderCampusList() {
        cList.innerHTML = '';
        const q = cSearch.input.value.trim().toLowerCase();
        const items = (DEMO_MODE ? sampleCampuses : []).filter((it) => it.level === campusLevel && (!q || it.name.toLowerCase().includes(q) || it.district.toLowerCase().includes(q)));
        if (items.length === 0) {
          cList.appendChild(createEmptyState({ title: t('nyEmptyCampusTitle'), body: t('nyEmptyCampusBody') }));
          return;
        }
        items.forEach((it) => {
          cList.appendChild(createRichCard({
            title: it.name,
            body: it.district,
            badges: [{ text: bn ? 'নমুনা' : 'Sample', variant: 'info' }, { text: it.level, variant: 'primary' }],
          }));
        });
      }
      const cTabs = createSegmentedTabs({
        tabs: [
          { id: 'university', label: bn ? 'বিশ্ববিদ্যালয়' : 'University' },
          { id: 'college', label: bn ? 'কলেজ' : 'College' },
          { id: 'school', label: bn ? 'স্কুল' : 'School' },
        ],
        activeId: campusLevel,
        onChange: (id) => { campusLevel = id; renderCampusList(); },
      });
      const openRow = document.createElement('div');
      openRow.className = 'bp-st-cats';
      [
        ['school', bn ? 'পূর্ণ স্কুল পেজ →' : 'Open School page →'],
        ['college', bn ? 'পূর্ণ কলেজ পেজ →' : 'Open College page →'],
        ['university', bn ? 'পূর্ণ বিশ্ববিদ্যালয় পেজ →' : 'Open University page →'],
      ].forEach(([lvl, txt]) => {
        const a = document.createElement('a');
        a.className = 'bp-r11-jump-chip';
        a.href = `./near-you.html?view=campus&level=${lvl}`;
        a.textContent = txt;
        openRow.appendChild(a);
      });
      cSearch.input.addEventListener('input', renderCampusList);
      campusCard.append(cTabs, cSearch.el, cList, openRow);
      commResults.appendChild(campusCard);
      renderCampusList();
      return;
    }

    commResults.appendChild(createLoadingState(t('nyLoadingComm')));
    const res = commTab === 'national' ? await getNationalCommunities() : await getLocalClubs();
    if (reqId !== commReqId) return;
    commResults.innerHTML = '';

    if (!res.ok && !DEMO_MODE) {
      commResults.appendChild(
        createErrorState({
          title: t('nyErrCommTitle'),
          body: t('nyErrCommBody'),
          onRetry: loadCommunities,
        })
      );
      return;
    }

    if (commTab === 'local') {
      cachedLocalClubs = (res.ok && res.data.length > 0) ? res.data : (DEMO_MODE ? DEMO_CLUBS : []);
      const pickerHost = document.createElement('div');
      const listHost = document.createElement('div');
      commResults.append(pickerHost, listHost);
      renderLocalTab(pickerHost, listHost);
      return;
    }

    // National tab: clear headings for Organizations & Medical Partners (no duplicate empty box)
    const orgWrap = document.createElement('div');
    orgWrap.className = 'bp-grid-2';

    const orgCard = document.createElement('article');
    orgCard.className = 'bp-card bp-card--stack';
    const orgH = document.createElement('h3');
    orgH.className = 'bp-card__title';
    orgH.textContent = t('nyOrgHead');
    orgCard.appendChild(orgH);
    if (res.data.length === 0) {
      const p = document.createElement('p');
      p.className = 'bp-card__body';
      p.textContent = t('nyNoOrgs');
      orgCard.appendChild(p);
    } else {
      res.data.forEach((c) => {
        const badges = c.acronym ? [{ text: c.acronym }] : [];
        orgCard.appendChild(createRichCard({ title: c.name, body: c.description || t('nyVolComm'), badges }));
      });
    }

    const medCard = createRichCard({
      title: t('nyMedHead'),
      body: t('nyNoMed'),
    });

    orgWrap.append(orgCard, medCard);
    commResults.appendChild(orgWrap);
  }

  const commTabs = createSegmentedTabs({
    tabs: [
      { id: 'national', label: t('nyTabNational') },
      { id: 'local', label: t('nyTabLocal') },
      { id: 'campus', label: t('nyTabCampus') },
    ],
    activeId: commTab,
    onChange: (id) => {
      commTab = id;
      loadCommunities();
    },
  });
  commSec.append(commTabs, commResults);
  bodyWrap.appendChild(commSec);

  // Inline lazy-loaded 64-district map (reuses shared map core)
  const mapSec = createSection(t('nyMapCardTitle'), t('nyMapCardBody'));
  mapSec.id = 'district-map';
  const mapHead = mapSec.querySelector('.bp-section__head');
  if (mapHead) {
    const mapHeadLink = document.createElement('a');
    mapHeadLink.className = 'bp-map-inline-link';
    mapHeadLink.href = './district-map.html';
    mapHeadLink.textContent = `${t('nyOpenMapBtn')} →`;
    mapHead.appendChild(mapHeadLink);
  }
  const mapMount = document.createElement('div');
  mapMount.appendChild(createLoadingState(t('nyMapInlineLoading')));
  mapSec.appendChild(mapMount);
  bodyWrap.appendChild(mapSec);

  let inlineMapStarted = false;
  function startInlineMap() {
    if (inlineMapStarted) return;
    inlineMapStarted = true;
    import('../shared/districtMapCore.js')
      .then((mod) => mod.mountInlineDistrictMap(mapMount))
      .catch(() => {
        mapMount.innerHTML = '';
        mapMount.appendChild(
          createEmptyState({
            title: t('nyMapCardTitle'),
            body: t('nyMapInlineErr'),
            action: { label: t('nyOpenMapBtn'), variant: 'primary', href: './district-map.html' },
          })
        );
      });
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          startInlineMap();
        }
      },
      { rootMargin: '250px 0px' }
    );
    observer.observe(mapMount);
  } else {
    startInlineMap();
  }

  // Campaigns (matches section chip order: above Hospitals & ambulance)
  const campSec = createSection(t('nyCampTitle'), t('nyCampSub'));
  campSec.id = 'campaigns';
  if (DEMO_MODE) {
    const campGrid = document.createElement('div');
    campGrid.className = 'bp-grid-2';
    DEMO_CAMPAIGNS.forEach((c) => {
      campGrid.appendChild(
        createRichCard({
          title: c.title,
          body: `${c.venue} · ${c.date}`,
          badges: [
            { text: lang === 'bn' ? 'নমুনা' : 'Sample', variant: 'info' },
            { text: c.district, variant: 'primary' },
          ],
          actions: [{
            label: t('nyCampJoinSoon'),
            variant: 'secondary',
            onClick: () => {
              const existing = document.querySelector('.bp-modal-backdrop');
              if (existing) existing.remove();
              const bn = lang === 'bn';
              const backdrop = document.createElement('div');
              backdrop.className = 'bp-modal-backdrop';
              const dialog = document.createElement('div');
              dialog.className = 'bp-modal';
              dialog.setAttribute('role', 'dialog');
              dialog.setAttribute('aria-modal', 'true');
              const head = document.createElement('div');
              head.className = 'bp-modal__head';
              const h = document.createElement('h3');
              h.className = 'bp-card__title';
              h.style.margin = '0';
              h.textContent = c.title;
              const closeX = document.createElement('button');
              closeX.type = 'button';
              closeX.className = 'bp-modal__close';
              closeX.setAttribute('aria-label', 'Close');
              closeX.textContent = '×';
              head.append(h, closeX);
              const body = document.createElement('div');
              body.className = 'bp-modal__body';
              const p = document.createElement('p');
              p.className = 'bp-card__body';
              p.textContent = `${c.venue} · ${c.date} (${c.district}). ${bn ? 'স্বেচ্ছায় ও বিনামূল্যে রক্তদান।' : 'Voluntary and free blood donation.'}`;
              body.appendChild(p);
              const actions = document.createElement('div');
              actions.className = 'bp-modal__actions';
              const close = () => backdrop.remove();
              closeX.addEventListener('click', close);
              backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
              actions.append(
                createButton({ label: bn ? 'ওয়েব অ্যাপে যোগ দিন' : 'Open Web App', variant: 'primary', href: 'https://bloodpulse-283dc.web.app/', external: true }),
                createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'secondary', onClick: close })
              );
              dialog.append(head, body, actions);
              backdrop.appendChild(dialog);
              document.body.appendChild(backdrop);
              closeX.focus();
            },
          }],
        })
      );
    });
    campSec.appendChild(campGrid);
  } else {
    campSec.appendChild(
      createEmptyState({
        title: t('nyCampEmptyTitle'),
        body: t('nyCampEmptyBody'),
      })
    );
  }
  bodyWrap.appendChild(campSec);

  // Hospitals & ambulance split preview card (matches Stitch R11)
  const exploreSec = createSection(t('nyExploreHead'));
  const hospSplit = document.createElement('div');
  hospSplit.className = 'bp-r11-hosp-banner';
  const hospCopy = document.createElement('div');
  hospCopy.className = 'bp-r11-hosp-banner__copy';
  const hospBadge = document.createElement('span');
  hospBadge.className = 'bp-r11-pill';
  hospBadge.textContent = t('nyHospBadge');
  const hospTitle = document.createElement('h3');
  hospTitle.className = 'bp-r11-hosp-banner__title';
  hospTitle.textContent = t('nyHospCardTitle');
  const hospDesc = document.createElement('p');
  hospDesc.className = 'bp-r11-hosp-banner__body';
  hospDesc.textContent = t('nyHospCardBody');
  hospCopy.append(hospBadge, hospTitle, hospDesc);

  const hospBtns = document.createElement('div');
  hospBtns.className = 'bp-r11-hosp-banner__actions';
  hospBtns.append(
    createButton({
      label: bn ? 'হাসপাতাল ও ব্লাড ব্যাংক' : 'Hospitals & blood banks',
      variant: 'primary',
      href: './hospital.html?tab=hospitals',
    }),
    createButton({
      label: bn ? 'অ্যাম্বুলেন্স' : 'Ambulance',
      variant: 'secondary',
      href: './hospital.html?tab=ambulance',
    })
  );
  hospSplit.append(hospCopy, hospBtns);
  exploreSec.appendChild(hospSplit);
  bodyWrap.appendChild(exploreSec);

  // How BloodPulse works (4 numbered steps)
  const howSec = createSection(t('nyHowTitle'), t('nyHowSub'));
  howSec.id = 'how-it-works';
  const howGrid = document.createElement('div');
  howGrid.className = 'bp-grid-4 bp-r11-how-grid';
  [
    ['01', t('nyHow1Title'), t('nyHow1Body')],
    ['02', t('nyHow2Title'), t('nyHow2Body')],
    ['03', t('nyHow3Title'), t('nyHow3Body')],
    ['04', t('nyHow4Title'), t('nyHow4Body')],
  ].forEach(([num, title, body]) => {
    const stepCard = document.createElement('article');
    stepCard.className = 'bp-r11-step-card';
    const badge = document.createElement('span');
    badge.className = 'bp-r11-step-num';
    badge.textContent = num;
    const h = document.createElement('h3');
    h.className = 'bp-r11-step-title';
    h.textContent = title;
    const p = document.createElement('p');
    p.className = 'bp-r11-step-body';
    p.textContent = body;
    stepCard.append(badge, h, p);
    howGrid.appendChild(stepCard);
  });
  howSec.appendChild(howGrid);
  bodyWrap.appendChild(howSec);

  // Bottom action row: keep only Be a donor (no web/app buttons outside Request, Be a donor, Footer)
  const bottomSec = createSection(t('nyBottomHead'));
  const bottomRow = document.createElement('div');
  bottomRow.className = 'bp-bottom-cta';
  bottomRow.append(createButton({ label: t('nyBeDonor'), variant: 'primary', href: './give.html' }));
  bottomSec.appendChild(bottomRow);
  bodyWrap.appendChild(bottomSec);

  const noteSec = createSection('');
  noteSec.appendChild(createCallout({ title: t('nySafeTitle'), text: t('nySafeBody') }));
  bodyWrap.appendChild(noteSec);

  loadDonors();
  loadCommunities();
}

bootPage({ activeTab: 'nearYou', render: renderNearYou });
