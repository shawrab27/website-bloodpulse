import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createRichCard,
  createCallout,
  createSegmentedTabs,
  createStepStrip,
} from '../shared/ui.js';

function createListCard(title, items, badge) {
  const card = document.createElement('article');
  card.className = 'bp-card bp-card--stack';

  if (badge) {
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    meta.appendChild(createBadge(badge.text, badge.variant));
    card.appendChild(meta);
  }

  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.textContent = title;

  const ul = document.createElement('ul');
  ul.className = 'bp-list';
  items.forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    ul.appendChild(li);
  });

  card.append(h, ul);
  return card;
}

function renderDengue(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(createBreadcrumb('Dengue donor', { label: 'Become a donor', href: './give.html' }));
  const heroSplit = document.createElement('div');
  heroSplit.className = 'bp-hero-split';

  const heroLeft = document.createElement('div');
  const hero = createPageHero({
    title: 'Dengue donor',
    lead: 'Voluntary platelet support during dengue. Needed when a doctor says so. Red blood cells return to you.',
    actions: [
      createButton({ label: 'Start now', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      createButton({ label: 'How it works', variant: 'secondary', href: '#steps' }),
    ],
  });

  const facts = document.createElement('div');
  facts.className = 'bp-pill-row';
  facts.append(createBadge('Platelets only', 'primary'));
  heroLeft.append(hero.el, facts);

  const heroRight = createListCard(
    'Single-donor apheresis',
    ['60–90 min apheresis', '48 hours recovery', '14 days wait between platelet donations', 'Red blood cells return to you'],
    { text: 'Platelet facts', variant: 'info' }
  );

  heroSplit.append(heroLeft, heroRight);
  heroBand.appendChild(heroSplit);
  main.appendChild(heroBand);

  // Steps & choice
  const stepsSec = createSection('Your steps', '5 steps completed in the BloodPulse Web App or Mobile App.');
  stepsSec.id = 'steps';

  const stepStrip = createStepStrip([
    { label: 'Verify your email', locked: false },
    { label: 'Upload blood report with platelet count', locked: true },
    { label: 'Check details', locked: true },
    { label: 'Last donation date', locked: true },
    { label: 'Give consent', locked: true },
  ]);

  let choice = 'platelet';
  const choiceBox = document.createElement('div');
  choiceBox.className = 'bp-card';

  function renderChoice() {
    choiceBox.innerHTML = '';
    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.textContent = choice === 'platelet' ? 'Dengue platelet donor' : 'Become an active donor';
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent =
      choice === 'platelet'
        ? 'Only platelets are collected via apheresis. Red blood cells return to you. Platelets recover in 48 hours.'
        : 'Only active donors can join. Complete your donor profile first. Final decision is made by hospital screening.';
    choiceBox.append(h, p);
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'platelet', label: 'Dengue platelet donor' },
      { id: 'active', label: 'Become an active donor' },
    ],
    activeId: choice,
    onChange: (id) => {
      choice = id;
      renderChoice();
    },
  });
  renderChoice();

  const stepSteps = createRichCard({
    title: '5-step platelet eligibility flow',
    body: '1. Verify account · 2. Upload blood report with platelet count · 3. Check details · 4. Last donation date · 5. Give consent.',
    badges: [{ text: '14 days between platelet donations', variant: 'info' }],
    actions: [{ label: 'Continue in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }],
  });
  stepSteps.style.marginTop = '1rem';

  stepsSec.append(stepStrip, tabs, choiceBox, stepSteps);
  main.appendChild(stepsSec);

  // Who can give platelets
  const whoSec = createSection('Who can give platelets');
  const whoGrid = document.createElement('div');
  whoGrid.className = 'bp-grid-2';
  whoGrid.append(
    createListCard(
      'Who can give',
      [
        'Active donors with about 3 past donations',
        'Verified blood report with platelet count',
        'At least 14 days since your last platelet donation',
        'Cleared by hospital screening before collection',
      ],
      { text: 'Eligible', variant: 'info' }
    ),
    createListCard(
      'Who cannot give yet',
      [
        'Not yet an active donor on BloodPulse',
        'Donated platelets within the last 14 days',
        'Missing or unreadable platelet count report',
        'Not cleared by hospital screening',
      ],
      { text: 'Wait / Not eligible', variant: 'primary' }
    )
  );
  whoSec.appendChild(whoGrid);
  main.appendChild(whoSec);

  // When patients need platelets
  const processSec = createSection('When patients need platelets', 'How single-donor apheresis works.');
  const processGrid = document.createElement('div');
  processGrid.className = 'bp-grid-auto';
  processGrid.append(
    createRichCard({ title: '1. Check report', body: 'Check platelet count in your latest blood report.' }),
    createRichCard({ title: '2. Visit center', body: 'Visit a verified apheresis center near you.' }),
    createRichCard({ title: '3. 60–90 minutes', body: 'Complete single-donor apheresis donation.' }),
    createRichCard({ title: '4. 48 hours', body: 'Rest, drink fluids, and recover within 48 hours.' })
  );
  processSec.appendChild(processGrid);
  main.appendChild(processSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Medical guidance',
      text: 'Health info is guidance only. Final decision is made by hospital screening.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderDengue });
