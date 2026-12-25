import { EXTERNAL_LINKS } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import {
  createBreadcrumb,
  createSection,
  createEmptyState,
  createCallout,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

function renderHospital(main) {
  main.appendChild(createBreadcrumb('Hospital & ambulance', { label: 'Near You', href: './near-you.html' }));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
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
  filterCard.appendChild(searchGrid);
  main.appendChild(filterCard);

  const subWrap = document.createElement('div');
  const resultsWrap = document.createElement('div');

  function renderResults() {
    subWrap.innerHTML = '';
    resultsWrap.innerHTML = '';

    const subOptions =
      mode === 'hospitals'
        ? ['All', 'Government', 'Private', 'Blood Bank']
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

    resultsWrap.appendChild(
      createEmptyState({
        title: mode === 'hospitals' ? 'No hospitals or blood banks listed yet' : 'No ambulance listings yet',
        body:
          mode === 'hospitals'
            ? 'Verified hospital and blood bank listings will appear here soon. Open the BloodPulse Web App to check nearby resources.'
            : 'Verified ambulance listings will appear here soon. Availability is always confirmed by phone.',
        action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
      })
    );
  }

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
  renderResults();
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
}

bootPage({ activeTab: 'nearYou', render: renderHospital });
