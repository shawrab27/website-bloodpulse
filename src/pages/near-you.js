import { EXTERNAL_LINKS } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { searchPublicDonors, getNationalCommunities, getLocalClubs } from '../shared/api.js';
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

function renderNearYou(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb('Near You'),
    createPageHero({
      title: 'Near You',
      lead: 'Find donors, communities, campaigns, and hospitals near you.',
      actions: [
        createButton({ label: 'Request in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
        createButton({ label: 'Be a donor', variant: 'secondary', href: './give.html' }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  // Quick section jumps
  const jumpNav = document.createElement('div');
  jumpNav.className = 'bp-seg-tabs';
  [
    { label: 'Donors', href: '#donors' },
    { label: 'Communities', href: '#communities' },
    { label: 'District map', href: './district-map.html' },
    { label: 'Campaigns', href: '#campaigns' },
    { label: 'Hospitals', href: './hospital.html' },
    { label: 'How it works', href: '#how-it-works' },
  ].forEach((item) => {
    const a = document.createElement('a');
    a.className = 'bp-seg-tab';
    a.style.textDecoration = 'none';
    a.href = item.href;
    a.textContent = item.label;
    jumpNav.appendChild(a);
  });
  main.appendChild(jumpNav);

  // Find donors (strict privacy: blood group + district ONLY)
  const donorsSec = createSection(
    'Find donors',
    'Filter public donor listings by blood group and district. Phone numbers and exact locations are never public.'
  );
  donorsSec.id = 'donors';

  const searchBar = document.createElement('div');
  searchBar.className = 'bp-card';
  const searchGrid = document.createElement('div');
  searchGrid.className = 'bp-grid-2';

  const distField = createField({
    id: 'bp-donor-district',
    label: 'District',
    type: 'select',
    options: ['All districts', ...DISTRICTS.map((d) => d.nameEn)],
  });
  const groupField = createField({
    id: 'bp-donor-group',
    label: 'Blood group',
    type: 'select',
    options: ['All blood groups', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  });
  searchGrid.append(groupField.el, distField.el);

  const searchActionRow = document.createElement('div');
  searchActionRow.className = 'bp-hero__actions';
  searchActionRow.style.marginTop = '1rem';
  searchActionRow.style.marginBottom = '0';

  const searchBtn = createButton({ label: 'Search donors', variant: 'primary', onClick: loadDonors });
  searchActionRow.appendChild(searchBtn);
  searchBar.append(searchGrid, searchActionRow);

  const donorResults = document.createElement('div');
  donorResults.style.marginTop = '1rem';

  async function loadDonors() {
    donorResults.innerHTML = '';
    donorResults.appendChild(createLoadingState('Searching available donors… This may take a moment if the service is waking up.'));

    const res = await searchPublicDonors({
      bloodGroup: groupField.input.value,
      district: distField.input.value,
      limit: 20,
    });

    donorResults.innerHTML = '';
    if (!res.ok) {
      donorResults.appendChild(
        createErrorState({
          title: 'Could not load donors',
          body: 'Please check your connection and try again.',
          onRetry: loadDonors,
        })
      );
      return;
    }

    if (res.data.results.length === 0) {
      donorResults.appendChild(
        createEmptyState({
          title: 'No matching donors right now',
          body: 'Try selecting All districts or All blood groups, or open the BloodPulse Web App to post a request.',
          action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    const summary = document.createElement('p');
    summary.className = 'bp-section__sub';
    summary.style.marginBottom = '0.75rem';
    const word = res.data.total === 1 ? 'donor' : 'donors';
    summary.textContent = `Showing ${res.data.results.length} of ${res.data.total} available ${word}`;
    donorResults.appendChild(summary);

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    res.data.results.forEach((d) => {
      const badges = [];
      if (d.bloodGroup) badges.push({ text: d.bloodGroup, variant: 'primary' });
      if (d.badge) badges.push({ text: d.badge, variant: 'info' });
      grid.appendChild(
        createRichCard({
          title: d.name,
          body: d.district || 'District not shared',
          badges,
          actions: [{ label: 'Request in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }],
        })
      );
    });
    donorResults.appendChild(grid);
  }

  groupField.input.addEventListener('change', loadDonors);
  distField.input.addEventListener('change', loadDonors);

  donorsSec.append(searchBar, donorResults);
  main.appendChild(donorsSec);

  // Communities
  const commSec = createSection('Communities', 'National networks, local clubs, and campus blood groups.');
  commSec.id = 'communities';
  const commResults = document.createElement('div');
  let commTab = 'national';

  async function loadCommunities() {
    commResults.innerHTML = '';
    if (commTab === 'campus') {
      commResults.appendChild(
        createEmptyState({
          title: 'No campus chapters listed yet',
          body: 'Campus blood groups will appear here as they are added.',
          action: { label: 'Open web app', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    commResults.appendChild(createLoadingState('Loading communities…'));
    const res = commTab === 'national' ? await getNationalCommunities() : await getLocalClubs();
    commResults.innerHTML = '';

    if (!res.ok) {
      commResults.appendChild(
        createErrorState({
          title: 'Could not load communities',
          body: 'Please try again in a moment.',
          onRetry: loadCommunities,
        })
      );
      return;
    }

    if (res.data.length === 0) {
      commResults.appendChild(
        createEmptyState({
          title: commTab === 'national' ? 'No national networks listed yet' : 'No local clubs listed yet',
          body: 'Communities will appear here as they are added. You can also check inside the BloodPulse Web App.',
          action: { label: 'Open web app', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true },
        })
      );
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    res.data.forEach((c) => {
      const badges = [];
      if (c.acronym) badges.push({ text: c.acronym });
      if (c.district) badges.push({ text: c.district });
      const desc =
        c.description ||
        (c.establishedYear ? `Established ${c.establishedYear}` : 'Voluntary blood community');
      grid.appendChild(createRichCard({ title: c.name, body: desc, badges }));
    });
    commResults.appendChild(grid);
  }

  const commTabs = createSegmentedTabs({
    tabs: [
      { id: 'national', label: 'National' },
      { id: 'local', label: 'Local' },
      { id: 'campus', label: 'Campus' },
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
  const exploreSec = createSection('Explore across Bangladesh');
  const exploreGrid = document.createElement('div');
  exploreGrid.className = 'bp-grid-2';
  exploreGrid.append(
    createRichCard({
      title: 'Donors across Bangladesh',
      body: 'Select any of the 64 districts to inspect local area boundaries and public donor data.',
      badges: [{ text: '64 districts', variant: 'default' }],
      actions: [{ label: 'Open full map', variant: 'primary', href: './district-map.html' }],
    }),
    createRichCard({
      title: 'Hospitals & ambulance',
      body: 'Hospitals, blood banks, and emergency transport directory (being added).',
      badges: [{ text: 'Directory in progress', variant: 'default' }],
      actions: [{ label: 'View hospitals', variant: 'secondary', href: './hospital.html' }],
    })
  );
  exploreSec.appendChild(exploreGrid);
  main.appendChild(exploreSec);

  // Campaigns
  const campSec = createSection('Campaigns', 'Upcoming blood donation drives near you.');
  campSec.id = 'campaigns';
  campSec.appendChild(
    createEmptyState({
      title: 'No upcoming campaigns right now',
      body: 'Upcoming blood donation drives near you will appear here soon.',
    })
  );
  main.appendChild(campSec);

  // How BloodPulse works (3 numbered steps)
  const howSec = createSection('How BloodPulse works', 'From urgent request to safe recovery.');
  howSec.id = 'how-it-works';
  const howGrid = document.createElement('div');
  howGrid.className = 'bp-grid-3';
  howGrid.append(
    createRichCard({ title: '1. Request', body: 'Share blood group, bags needed, and hospital location inside the app.' }),
    createRichCard({ title: '2. Nearby donors notified', body: 'Eligible matched donors in your area receive an alert.' }),
    createRichCard({ title: '3. Thank-you + 90-day reminder', body: 'Send gratitude and track the next safe donation date.' })
  );
  howSec.appendChild(howGrid);
  main.appendChild(howSec);

  // Separate feature card: Live tracking + standby
  const trackingSec = createSection('');
  trackingSec.appendChild(
    createRichCard({
      title: 'Live tracking + standby',
      body: 'Follow donor arrival and keep a backup donor ready.',
      actions: [{ label: 'Open in app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }],
    })
  );
  main.appendChild(trackingSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Your phone is never public',
      text: 'All donations on BloodPulse are strictly voluntary and free. No advance money. Ever.',
    })
  );
  main.appendChild(noteSec);

  loadDonors();
  loadCommunities();
}

bootPage({ activeTab: 'nearYou', render: renderNearYou });
