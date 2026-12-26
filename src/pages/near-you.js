import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { searchPublicDonors, getNationalCommunities, getLocalClubs } from '../shared/api.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import { divisionLabel } from '../shared/i18nStep3.js';
import { openRequestPopup } from '../shared/requestPopup.js';
import { createOfflineNotice } from '../shared/offlineNotice.js';
import { fuzzyMatchDistricts } from '../shared/fuzzyMatch.js';
import { loadDistrictAreas } from '../shared/geoAreas.js';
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

  const heroReqBtn = createButton({ label: t('nyReqBtn'), variant: 'primary' });
  heroReqBtn.addEventListener('click', () => openRequestPopup(heroReqBtn));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('nyTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('nyTitle'),
      lead: t('nyLead'),
      actions: [
        heroReqBtn,
        createButton({ label: t('nyBeDonor'), variant: 'secondary', href: './give.html' }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  main.appendChild(createOfflineNotice());

  // Quick section jumps
  const jumpNav = document.createElement('div');
  jumpNav.className = 'bp-seg-tabs';
  [
    { label: t('nyJumpDonors'), href: '#donors' },
    { label: t('nyJumpComm'), href: '#communities' },
    { label: t('nyJumpMap'), href: './district-map.html' },
    { label: t('nyJumpCamp'), href: '#campaigns' },
    { label: t('nyJumpHosp'), href: './hospital.html' },
    { label: t('nyJumpHow'), href: '#how-it-works' },
  ].forEach((item) => {
    const a = document.createElement('a');
    a.className = 'bp-seg-tab';
    a.style.textDecoration = 'none';
    a.href = item.href;
    a.textContent = item.label;
    jumpNav.appendChild(a);
  });
  main.appendChild(jumpNav);

  // Find donors (typo-tolerant district search + blood group + district select)
  const donorsSec = createSection(t('nyDonorsTitle'), t('nyDonorsSub'));
  donorsSec.id = 'donors';

  const searchBar = document.createElement('div');
  searchBar.className = 'bp-card';

  const fuzzyField = createField({
    id: 'bp-donor-fuzzy',
    label: t('nySearchAreaLabel'),
    placeholder: t('nySearchAreaPh'),
  });
  const fuzzyHint = document.createElement('p');
  fuzzyHint.className = 'bp-fuzzy-hint';
  fuzzyHint.hidden = true;
  fuzzyHint.setAttribute('aria-live', 'polite');

  const searchGrid = document.createElement('div');
  searchGrid.className = 'bp-grid-2';
  searchGrid.style.marginTop = '0.75rem';

  const distField = createField({ id: 'bp-donor-district', label: t('nyDistLabel'), type: 'select' });
  fillSelect(distField.input, [
    { value: 'All districts', label: t('nyAllDists') },
    ...DISTRICTS.map((d) => ({ value: d.nameEn, label: distLabel(d, lang) })),
  ], 'All districts');

  const groupField = createField({ id: 'bp-donor-group', label: t('nyGroupLabel'), type: 'select' });
  fillSelect(groupField.input, [
    { value: 'All blood groups', label: t('nyAllGroups') },
    ...['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => ({ value: g, label: g })),
  ], 'All blood groups');

  searchGrid.append(groupField.el, distField.el);

  const searchActionRow = document.createElement('div');
  searchActionRow.className = 'bp-hero__actions';
  searchActionRow.style.marginTop = '1rem';
  searchActionRow.style.marginBottom = '0';
  searchActionRow.appendChild(createButton({ label: t('nySearchBtn'), variant: 'primary', onClick: loadDonors }));

  searchBar.append(fuzzyField.el, fuzzyHint, searchGrid, searchActionRow);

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
    if (ev.key === 'Enter') {
      ev.preventDefault();
      loadDonors();
    }
  });

  const donorResults = document.createElement('div');
  donorResults.style.marginTop = '1rem';

  async function loadDonors() {
    donorResults.innerHTML = '';
    donorResults.appendChild(createLoadingState(t('nySearching')));

    const res = await searchPublicDonors({
      bloodGroup: groupField.input.value,
      district: distField.input.value,
      limit: 20,
    });

    donorResults.innerHTML = '';
    if (!res.ok) {
      donorResults.appendChild(
        createErrorState({
          title: t('nyErrTitle'),
          body: t('nyErrBody'),
          onRetry: loadDonors,
        })
      );
      return;
    }

    if (res.data.results.length === 0) {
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
    const word = res.data.total === 1 ? t('nyDonorSing') : t('nyDonorPl');
    summary.textContent = `${t('nyShowing')} ${res.data.results.length} ${t('nyOf')} ${res.data.total} ${t('nyAvailable')} ${word}`;
    donorResults.appendChild(summary);

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    res.data.results.forEach((d) => {
      const badges = [];
      if (d.bloodGroup) badges.push({ text: d.bloodGroup, variant: 'primary' });
      if (d.badge) badges.push({ text: d.badge, variant: 'info' });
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
  main.appendChild(donorsSec);

  // Communities (National / Local / Campus)
  const commSec = createSection(t('nyCommTitle'), t('nyCommSub'));
  commSec.id = 'communities';
  const commResults = document.createElement('div');
  let commTab = 'national';
  let localDiv = 'All';
  let localDist = 'All districts';
  let localUpz = 'All areas';
  let cachedLocalClubs = [];

  async function renderLocalTab(pickerHost, listHost) {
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
    upzF.input.disabled = localDist === 'All districts';

    if (localDist !== 'All districts') {
      const dObj = DISTRICT_BY_EN.get(localDist);
      if (dObj) {
        loadDistrictAreas(dObj.id).then((areas) => {
          fillSelect(upzF.input, [
            { value: 'All areas', label: t('nyAllUpz') },
            ...areas.map((u) => ({ value: u.nameEn, label: lang === 'bn' && u.nameBn ? u.nameBn : u.nameEn })),
          ], localUpz);
          upzF.input.disabled = areas.length === 0;
        });
      }
    }

    divF.input.addEventListener('change', () => {
      localDiv = divF.input.value;
      localDist = 'All districts';
      localUpz = 'All areas';
      renderLocalTab(pickerHost, listHost);
    });
    distF.input.addEventListener('change', () => {
      localDist = distF.input.value;
      localUpz = 'All areas';
      renderLocalTab(pickerHost, listHost);
    });
    upzF.input.addEventListener('change', () => {
      localUpz = upzF.input.value;
      renderLocalClubList(listHost);
    });

    grid.append(divF.el, distF.el, upzF.el);
    const note = document.createElement('p');
    note.className = 'bp-card__body';
    note.style.margin = '0.75rem 0 0';
    note.textContent = t('nyLocalPickerNote');

    const ctaRow = document.createElement('div');
    ctaRow.className = 'bp-bottom-cta';
    ctaRow.style.marginTop = '0.75rem';
    ctaRow.append(
      createButton({ label: t('nyBecomeLocalBtn'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      createButton({ label: t('nyRegisterClubBtn'), variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true })
    );

    card.append(grid, note, ctaRow);
    pickerHost.appendChild(card);
    renderLocalClubList(listHost);
  }

  function renderLocalClubList(listHost) {
    listHost.innerHTML = '';
    const filtered = cachedLocalClubs.filter((c) => {
      if (localDist !== 'All districts' && c.district && c.district.toLowerCase() !== localDist.toLowerCase()) return false;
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
      if (c.district) badges.push({ text: c.district });
      const desc = c.description || (c.establishedYear ? `${t('nyEstLabel')} ${c.establishedYear}` : t('nyVolComm'));
      grid.appendChild(createRichCard({ title: c.name, body: desc, badges }));
    });
    listHost.appendChild(grid);
  }

  let commReqId = 0;

  async function loadCommunities() {
    const reqId = ++commReqId;
    commResults.innerHTML = '';
    if (commTab === 'campus') {
      commResults.appendChild(
        createEmptyState({
          title: t('nyEmptyCampusTitle'),
          body: t('nyEmptyCampusBody'),
          action: { label: t('commonOpenWebApp'), variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    commResults.appendChild(createLoadingState(t('nyLoadingComm')));
    const res = commTab === 'national' ? await getNationalCommunities() : await getLocalClubs();
    if (reqId !== commReqId) return;
    commResults.innerHTML = '';

    if (!res.ok) {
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
      cachedLocalClubs = res.data;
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
  main.appendChild(commSec);

  // District Map & Hospitals preview cards
  const exploreSec = createSection(t('nyExploreHead'));
  const exploreGrid = document.createElement('div');
  exploreGrid.className = 'bp-grid-2';
  exploreGrid.append(
    createRichCard({
      title: t('nyMapCardTitle'),
      body: t('nyMapCardBody'),
      badges: [{ text: t('nyMapBadge'), variant: 'default' }],
      actions: [{ label: t('nyOpenMapBtn'), variant: 'primary', href: './district-map.html' }],
    }),
    createRichCard({
      title: t('nyHospCardTitle'),
      body: t('nyHospCardBody'),
      badges: [{ text: t('nyHospBadge'), variant: 'default' }],
      actions: [{ label: t('nyViewHospBtn'), variant: 'secondary', href: './hospital.html' }],
    })
  );
  exploreSec.appendChild(exploreGrid);
  main.appendChild(exploreSec);

  // Campaigns
  const campSec = createSection(t('nyCampTitle'), t('nyCampSub'));
  campSec.id = 'campaigns';
  campSec.appendChild(
    createEmptyState({
      title: t('nyCampEmptyTitle'),
      body: t('nyCampEmptyBody'),
    })
  );
  main.appendChild(campSec);

  // How BloodPulse works (3 numbered steps)
  const howSec = createSection(t('nyHowTitle'), t('nyHowSub'));
  howSec.id = 'how-it-works';
  const howGrid = document.createElement('div');
  howGrid.className = 'bp-grid-3';
  howGrid.append(
    createRichCard({ title: t('nyHow1Title'), body: t('nyHow1Body') }),
    createRichCard({ title: t('nyHow2Title'), body: t('nyHow2Body') }),
    createRichCard({ title: t('nyHow3Title'), body: t('nyHow3Body') })
  );
  howSec.appendChild(howGrid);
  main.appendChild(howSec);

  // Separate feature card: Live tracking + standby
  const trackingSec = createSection('');
  trackingSec.appendChild(
    createRichCard({
      title: t('nyTrackTitle'),
      body: t('nyTrackBody'),
      actions: [{ label: t('nyTrackBtn'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }],
    })
  );
  main.appendChild(trackingSec);

  // Bottom action row: Be a donor / Open web app / Get the app
  const bottomSec = createSection(t('nyBottomHead'));
  const bottomRow = document.createElement('div');
  bottomRow.className = 'bp-bottom-cta';
  bottomRow.append(
    createButton({ label: t('nyBeDonor'), variant: 'primary', href: './give.html' }),
    createButton({ label: t('commonOpenWebApp'), variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true }),
    createButton({
      label: t(EXTERNAL_LINKS.playStoreLive ? 'commonGetApp' : 'getAppSoon'),
      variant: 'secondary',
      href: EXTERNAL_LINKS.playStoreLive ? EXTERNAL_LINKS.playStore : null,
      external: EXTERNAL_LINKS.playStoreLive,
      disabled: !EXTERNAL_LINKS.playStoreLive,
    })
  );
  bottomSec.appendChild(bottomRow);
  main.appendChild(bottomSec);

  const noteSec = createSection('');
  noteSec.appendChild(createCallout({ title: t('nySafeTitle'), text: t('nySafeBody') }));
  main.appendChild(noteSec);

  loadDonors();
  loadCommunities();
}

bootPage({ activeTab: 'nearYou', render: renderNearYou });
