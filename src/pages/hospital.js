import { EXTERNAL_LINKS } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { getHospitals } from '../shared/api.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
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

function renderHospital(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb('Hospital & ambulance', { label: 'Near You', href: './near-you.html' }),
    createPageHero({
      title: 'Hospital & ambulance',
      lead: 'Hospitals, blood banks, and emergency ambulances across Bangladesh.',
    }).el
  );
  main.appendChild(heroBand);

  let mode = 'hospitals';
  let subFilter = 'All';
  let hasAnyData = false;

  const filterCard = document.createElement('div');
  filterCard.className = 'bp-card';
  filterCard.hidden = true;

  const searchGrid = document.createElement('div');
  searchGrid.className = 'bp-grid-2';

  const queryField = createField({ id: 'bp-hosp-query', label: 'Search name or area', placeholder: 'e.g. Dhanmondi, Mirpur' });
  const distField = createField({
    id: 'bp-hosp-dist',
    label: 'District',
    type: 'select',
    options: ['All districts', ...DISTRICTS.map((d) => d.nameEn)],
  });
  searchGrid.append(queryField.el, distField.el);

  const searchActions = document.createElement('div');
  searchActions.className = 'bp-hero__actions';
  searchActions.style.marginTop = '1rem';
  searchActions.style.marginBottom = '0';
  searchActions.appendChild(createButton({ label: 'Search directory', variant: 'primary', onClick: renderResults }));

  filterCard.append(searchGrid, searchActions);
  main.appendChild(filterCard);

  const modeSec = createSection('Directory');
  const modeTabs = createSegmentedTabs({
    tabs: [
      { id: 'hospitals', label: 'Hospitals & Blood Banks' },
      { id: 'ambulance', label: 'Ambulance' },
    ],
    activeId: mode,
    onChange: (id) => {
      mode = id;
      subFilter = 'All';
      renderResults();
    },
  });
  modeTabs.hidden = true;

  const subWrap = document.createElement('div');
  subWrap.hidden = true;
  const resultsWrap = document.createElement('div');
  modeSec.append(modeTabs, subWrap, resultsWrap);
  main.appendChild(modeSec);

  const noteSec = createSection('');
  noteSec.hidden = true;
  noteSec.appendChild(
    createCallout({
      title: 'Safety reminder',
      text: 'Always confirm availability by phone, and never send advance money.',
    })
  );
  main.appendChild(noteSec);

  function setControlsVisible(visible) {
    filterCard.hidden = !visible;
    modeTabs.hidden = !visible;
    subWrap.hidden = !visible;
    noteSec.hidden = !visible;
  }

  async function renderResults() {
    subWrap.innerHTML = '';
    resultsWrap.innerHTML = '';

    if (mode === 'ambulance' && hasAnyData) {
      setControlsVisible(true);
      subWrap.appendChild(
        createSegmentedTabs({
          tabs: ['All', 'ICU', 'AC', 'Non-AC', 'Freezer', '24/7'].map((s) => ({ id: s, label: s })),
          activeId: subFilter,
          onChange: (s) => {
            subFilter = s;
            renderResults();
          },
        })
      );
      resultsWrap.appendChild(
        createEmptyState({
          title: 'No ambulance listings yet',
          body: 'Always confirm availability by phone, and never send advance money.',
          action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    resultsWrap.appendChild(createLoadingState('Loading hospitals & blood banks… This may take a moment if the service is waking up.'));

    const res = await getHospitals({
      q: queryField.input.value,
      district: distField.input.value,
    });

    resultsWrap.innerHTML = '';
    if (!res.ok) {
      setControlsVisible(false);
      resultsWrap.appendChild(
        createErrorState({
          title: 'Could not load hospitals',
          body: 'Please check your connection and try again.',
          onRetry: renderResults,
        })
      );
      return;
    }

    const hasActiveFilter = Boolean(queryField.input.value.trim()) || distField.input.value !== 'All districts';

    if (res.data.length === 0 && !hasActiveFilter) {
      hasAnyData = false;
      setControlsVisible(false);
      // State "directory is being added" only ONCE on the page
      resultsWrap.appendChild(
        createEmptyState({
          title: 'Hospital & ambulance directory is being added',
          body: 'Always confirm availability by phone, and never send advance money.',
          action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    hasAnyData = true;
    setControlsVisible(true);

    if (res.data.length === 0) {
      resultsWrap.appendChild(
        createEmptyState({
          title: 'No matching hospitals found',
          body: 'Try another search term or district, or open the BloodPulse Web App.',
          action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    const availableSubs = ['All'];
    if (res.data.some((h) => h.isVerified)) availableSubs.push('Verified');
    if (res.data.some((h) => h.isReferralCenter)) availableSubs.push('Referral center');
    if (!availableSubs.includes(subFilter)) subFilter = 'All';

    if (availableSubs.length > 1) {
      subWrap.appendChild(
        createSegmentedTabs({
          tabs: availableSubs.map((s) => ({ id: s, label: s })),
          activeId: subFilter,
          onChange: (s) => {
            subFilter = s;
            renderResults();
          },
        })
      );
    }

    const filtered = res.data.filter((h) => {
      if (subFilter === 'Verified') return h.isVerified;
      if (subFilter === 'Referral center') return h.isReferralCenter;
      return true;
    });

    if (filtered.length === 0) {
      resultsWrap.appendChild(
        createEmptyState({
          title: 'No matching hospitals found',
          body: 'Try another filter or search term.',
          action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    filtered.forEach((h) => {
      const badges = [];
      if (h.isVerified) badges.push({ text: 'Verified', variant: 'info' });
      if (h.isReferralCenter) badges.push({ text: 'Referral center', variant: 'primary' });
      const locParts = [h.address, h.upazila, h.district].filter(Boolean);
      grid.appendChild(
        createRichCard({
          title: h.name,
          body: locParts.join(' · ') || 'Location details pending',
          badges,
        })
      );
    });
    resultsWrap.appendChild(grid);
  }

  distField.input.addEventListener('change', renderResults);
  renderResults();
}

bootPage({ activeTab: 'nearYou', render: renderHospital });
