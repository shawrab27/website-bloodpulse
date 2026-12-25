import { EXTERNAL_LINKS } from '../config/links.js';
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
} from '../shared/ui.js';

function renderNearYou(main) {
  main.appendChild(createBreadcrumb('Near You'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Near You',
      lead: 'Verified donors, communities, campaigns, and hospitals near you.',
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

  // Find donors
  const donorsSec = createSection(
    'Find donors',
    'Search opted-in donors by blood group, district, or campus. Phone numbers and exact locations are never public.'
  );
  donorsSec.id = 'donors';

  const searchBar = document.createElement('div');
  searchBar.className = 'bp-card';
  const searchGrid = document.createElement('div');
  searchGrid.className = 'bp-grid-2';

  const queryField = createField({
    id: 'bp-donor-query',
    label: 'Campus, district or area',
    placeholder: 'e.g. Dhaka, Rangpur, Sylhet',
  });
  const groupField = createField({
    id: 'bp-donor-group',
    label: 'Blood group',
    type: 'select',
    options: ['All blood groups', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  });
  searchGrid.append(queryField.el, groupField.el);
  searchBar.appendChild(searchGrid);

  const donorResults = document.createElement('div');
  donorResults.style.marginTop = '1rem';
  donorResults.appendChild(
    createEmptyState({
      title: 'No donors listed yet',
      body: 'Only donors who choose to appear in public search are shown here, and phone numbers are never public. Open the BloodPulse Web App to search or send a request.',
      action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
    })
  );

  donorsSec.append(searchBar, donorResults);
  main.appendChild(donorsSec);

  // Communities
  const commSec = createSection('Communities', 'National networks, local clubs, and campus blood groups.');
  commSec.id = 'communities';
  let commTab = 'national';
  const commTabs = createSegmentedTabs({
    tabs: [
      { id: 'national', label: 'National' },
      { id: 'local', label: 'Local' },
      { id: 'campus', label: 'Campus' },
    ],
    activeId: commTab,
    onChange: (id) => {
      commTab = id;
    },
  });
  commSec.append(
    commTabs,
    createEmptyState({
      title: 'No communities listed yet',
      body: 'Verified national networks, local clubs, and campus chapters will appear here soon. You can also browse them in the BloodPulse Web App.',
      action: { label: 'Open web app', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true },
    })
  );
  main.appendChild(commSec);

  // District Map & Hospitals preview cards
  const exploreSec = createSection('Explore across Bangladesh');
  const exploreGrid = document.createElement('div');
  exploreGrid.className = 'bp-grid-2';
  exploreGrid.append(
    createRichCard({
      title: 'Donors across Bangladesh',
      body: 'Select any of the 64 districts to inspect active donor counts.',
      badges: [{ text: '64 districts', variant: 'info' }],
      actions: [{ label: 'Open full map', variant: 'primary', href: './district-map.html' }],
    }),
    createRichCard({
      title: 'Hospitals & ambulance',
      body: 'Verified blood banks and emergency transport directory.',
      badges: [{ text: 'Emergency directory', variant: 'primary' }],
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

  // How BloodPulse works
  const howSec = createSection('How BloodPulse works', 'From urgent request to safe recovery.');
  howSec.id = 'how-it-works';
  const howGrid = document.createElement('div');
  howGrid.className = 'bp-grid-auto';
  howGrid.append(
    createRichCard({ title: '1. Request', body: 'Share blood group, bags needed, and hospital location inside the app.' }),
    createRichCard({ title: '2. Nearby donors notified', body: 'Eligible matched donors in your area receive an alert.' }),
    createRichCard({ title: '3. Live tracking + standby', body: 'Follow donor arrival and keep a backup donor ready.' }),
    createRichCard({ title: '4. Thank-you + 90-day reminder', body: 'Send gratitude and track the next safe donation date.' })
  );
  howSec.appendChild(howGrid);
  main.appendChild(howSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Your phone is never public',
      text: 'All donations on BloodPulse are strictly voluntary and free. No advance money. Ever.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'nearYou', render: renderNearYou });
