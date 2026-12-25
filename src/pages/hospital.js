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
      lead: 'Find verified hospitals, blood banks, and emergency ambulances.',
    }).el
  );
  main.appendChild(heroBand);

  let mode = 'hospitals';
  let subFilter = 'All';

  const filterCard = document.createElement('div');
  filterCard.className = 'bp-card';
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

  const subWrap = document.createElement('div');
  const resultsWrap = document.createElement('div');

  async function renderResults() {
    subWrap.innerHTML = '';
    resultsWrap.innerHTML = '';

    const subOptions =
      mode === 'hospitals'
        ? ['All', 'Verified', 'Referral center']
        : ['All', 'ICU', 'AC', 'Non-AC', 'Freezer', '24/7'];

    if (!subOptions.includes(subFilter)) subFilter = 'All';

    subWrap.appendChild(
      createSegmentedTabs({
        tabs: subOptions.map((s) => ({ id: s, label: s })),
        activeId: subFilter,
        onChange: (s) => {
          subFilter = s;
          renderResults();
        },
      })
    );

    if (mode === 'ambulance') {
      resultsWrap.appendChild(
        createEmptyState({
          title: 'No ambulance listings yet',
          body: 'Verified ambulance listings will appear here soon. Availability is always confirmed by phone.',
          action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    resultsWrap.appendChild(createLoadingState('Loading verified hospitals… This may take a moment if the service is waking up.'));

    const res = await getHospitals({
      q: queryField.input.value,
      district: distField.input.value,
    });

    resultsWrap.innerHTML = '';
    if (!res.ok) {
      resultsWrap.appendChild(
        createErrorState({
          title: 'Could not load hospitals',
          body: 'Please check your connection and try again.',
          onRetry: renderResults,
        })
      );
      return;
    }

    const filtered = res.data.filter((h) => {
      if (subFilter === 'Verified') return h.isVerified;
      if (subFilter === 'Referral center') return h.isReferralCenter;
      return true;
    });

    if (filtered.length === 0) {
      resultsWrap.appendChild(
        createEmptyState({
          title: 'No hospitals found',
          body: 'No verified hospitals or blood banks match your current search yet. Open the BloodPulse Web App to check nearby resources.',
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
  modeSec.append(modeTabs, subWrap, resultsWrap);
  main.appendChild(modeSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Verified listings only',
      text: 'Listings are checked by BloodPulse. No advance money. Ever.',
    })
  );
  main.appendChild(noteSec);

  renderResults();
}

bootPage({ activeTab: 'nearYou', render: renderHospital });
