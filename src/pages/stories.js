import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createEmptyState,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

function renderStories(main) {
  main.appendChild(createBreadcrumb('Stories'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Stories',
      lead: 'Real donors share what giving blood felt like, and families say thank you.',
      actions: [
        createButton({ label: 'Share your story in app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  // Real counts (0 until API connected)
  const kpiGrid = document.createElement('div');
  kpiGrid.className = 'bp-grid-3';
  [
    ['0', 'Stories shared'],
    ['0', 'Thank-you notes'],
    ['0', 'Districts'],
  ].forEach(([val, lbl]) => {
    const c = document.createElement('div');
    c.className = 'bp-card';
    c.innerHTML = `<h2 class="bp-card__title">${val}</h2><p class="bp-card__body">${lbl}</p>`;
    kpiGrid.appendChild(c);
  });
  main.appendChild(kpiGrid);

  // Search & Filter
  const filterSec = createSection('Browse stories');
  const searchField = createField({ id: 'bp-stories-search', label: 'Search stories or districts', placeholder: 'e.g. Dhaka, Thalassemia' });
  let activeFilter = 'all';
  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'all', label: 'All' },
      { id: 'donor', label: 'Donor stories' },
      { id: 'thanks', label: 'Thank-yous' },
      { id: 'articles', label: 'Articles' },
    ],
    activeId: activeFilter,
    onChange: (id) => {
      activeFilter = id;
    },
  });
  filterSec.append(searchField.el, tabs);
  main.appendChild(filterSec);

  // Collections
  const colSec = createSection('Collections', '4 folders');
  const colGrid = document.createElement('div');
  colGrid.className = 'bp-grid-auto';
  colGrid.append(
    createRichCard({ title: 'First-time donors', body: '0 stories loaded', badges: [{ text: 'Starter', variant: 'info' }] }),
    createRichCard({ title: 'Thalassemia families', body: '0 stories loaded', badges: [{ text: 'Care', variant: 'primary' }] }),
    createRichCard({ title: 'Dengue recoveries', body: '0 stories loaded', badges: [{ text: 'Platelets', variant: 'primary' }] }),
    createRichCard({ title: 'Campus drives', body: '0 stories loaded', badges: [{ text: 'Youth' }] })
  );
  colSec.appendChild(colGrid);
  main.appendChild(colSec);

  // Latest stories & Thank-you wall (API missing -> clean empty state)
  const latestSec = createSection('Latest stories & thank-you wall');
  latestSec.appendChild(
    createEmptyState({
      title: 'No verified stories yet',
      body: 'Published donor stories and family thank-you notes will appear here soon. You can write a story inside the BloodPulse Web App.',
      action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
    })
  );
  main.appendChild(latestSec);

  // How stories are verified
  const verSec = createSection('How stories are verified');
  const verGrid = document.createElement('div');
  verGrid.className = 'bp-grid-3';
  verGrid.append(
    createRichCard({ title: '1. Written in the app', body: 'Donors and families submit stories from their verified account.' }),
    createRichCard({ title: '2. Reviewed by BloodPulse', body: 'Moderated to protect privacy and remove phone numbers or personal details.' }),
    createRichCard({ title: '3. Published with a Verified tick', body: 'Only real, reviewed stories appear on the public wall.' })
  );
  verSec.appendChild(verGrid);
  main.appendChild(verSec);
}

bootPage({ activeTab: 'stories', render: renderStories });
