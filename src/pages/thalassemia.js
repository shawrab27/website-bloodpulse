import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createRichCard,
  createEmptyState,
  createCallout,
  createSegmentedTabs,
  createStepStrip,
} from '../shared/ui.js';

function createCircleDiagram() {
  const wrap = document.createElement('div');
  wrap.className = 'bp-card';

  const title = document.createElement('h3');
  title.className = 'bp-card__title';
  title.textContent = 'Donor Circle model (6–8 donors)';

  const svgWrap = document.createElement('div');
  svgWrap.style.maxWidth = '20rem';
  svgWrap.style.margin = '1rem auto';
  svgWrap.innerHTML = `
    <svg viewBox="0 0 240 240" width="240" height="240" style="width:100%;height:auto;display:block;" role="img" aria-label="Donor Circle diagram with 1 patient in the center and 8 donor seats around">
      <circle cx="120" cy="120" r="84" fill="none" stroke="var(--outline-variant)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <circle cx="120" cy="120" r="30" fill="var(--primary-container)" stroke="var(--primary)" stroke-width="2"/>
      <text x="120" y="124" text-anchor="middle" font-size="12" font-weight="700" fill="var(--on-primary-container)">Patient</text>
      <circle cx="120" cy="36" r="14" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="2"/>
      <circle cx="179" cy="61" r="14" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="2"/>
      <circle cx="204" cy="120" r="14" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="2"/>
      <circle cx="179" cy="179" r="14" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="2"/>
      <circle cx="120" cy="204" r="14" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="2"/>
      <circle cx="61" cy="179" r="14" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="2"/>
      <circle cx="36" cy="120" r="14" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <circle cx="61" cy="61" r="14" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5" stroke-dasharray="3 3"/>
    </svg>
  `;

  const legend = document.createElement('p');
  legend.className = 'bp-card__body';
  legend.textContent = 'Solid ring: taken seat · Dashed ring: open seat · Donors rotate safely respecting the 90-day rest window.';

  wrap.append(title, svgWrap, legend);
  return wrap;
}

function renderThalassemia(main) {
  main.appendChild(createBreadcrumb('Thalassemia donor', { label: 'Become a donor', href: './give.html' }));

  const heroSplit = document.createElement('div');
  heroSplit.className = 'bp-hero-split';

  const heroLeft = document.createElement('div');
  const hero = createPageHero({
    title: 'Thalassemia donor',
    lead: 'People with severe thalassemia need safe blood every 2 to 5 weeks, for life.',
    actions: [
      createButton({ label: 'Start in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      createButton({ label: 'How it works', variant: 'secondary', href: '#steps' }),
    ],
  });

  const pills = document.createElement('div');
  pills.className = 'bp-card__meta';
  pills.append(
    createBadge('Every 2 to 5 weeks', 'primary'),
    createBadge('6 to 8 donors per patient', 'info'),
    createBadge('Leave anytime')
  );
  heroLeft.append(hero.el, pills);
  heroSplit.append(heroLeft, createCircleDiagram());
  main.appendChild(heroSplit);

  // Choose how you help
  const stepsSec = createSection('Your steps', 'Choose how you want to support thalassemia patients.');
  stepsSec.id = 'steps';

  const stepStrip = createStepStrip([
    'Verify account',
    'Upload blood report',
    'Confirm donor details',
    'Last donation date',
    'Voluntary consent',
  ]);

  let mode = 'single';
  const modeCard = document.createElement('div');
  modeCard.className = 'bp-card';

  function renderMode() {
    modeCard.innerHTML = '';
    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.textContent = mode === 'single' ? 'Thalassemia donor (single transfusion)' : 'Join a Donor Circle';
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent =
      mode === 'single'
        ? 'Help when you are available for single transfusion requests. Respond only when your schedule and 90-day rest window allow.'
        : '6 to 8 donors take turns for one patient. Take turns safely while others rest, and leave anytime.';
    modeCard.append(h, p);
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'single', label: 'Thalassemia donor' },
      { id: 'circle', label: 'Join a Donor Circle' },
    ],
    activeId: mode,
    onChange: (id) => {
      mode = id;
      renderMode();
    },
  });
  renderMode();

  const stepsCard = createRichCard({
    title: 'Complete in the BloodPulse Web App',
    body: 'Only active donors aged 18–65 with a 90-day rest window can offer help. Respond only when your schedule allows.',
    badges: [{ text: '90-day rest rule', variant: 'info' }],
    actions: [
      { label: 'Continue in web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
    ],
  });
  stepsCard.style.marginTop = '1rem';

  stepsSec.append(stepStrip, tabs, modeCard, stepsCard);
  main.appendChild(stepsSec);

  // Open patient list (API missing -> clean empty state)
  const listSec = createSection('Open patient list', 'Live thalassemia patient circles needing donors.');
  listSec.appendChild(
    createEmptyState({
      title: 'No open patient circles loaded',
      body: 'Live thalassemia patient circles require the public Django API endpoint. Open the BloodPulse Web App to view and join active circles.',
      action: { label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
    })
  );
  main.appendChild(listSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Eligibility & privacy',
      text: 'Only active donors aged 18–65 with a 90-day rest window can offer help. Your phone number is never public.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderThalassemia });
