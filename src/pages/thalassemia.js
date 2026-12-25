import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createEmptyState,
  createCallout,
  createStepStrip,
} from '../shared/ui.js';

function createTwoRingCircle() {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '0.75rem';

  const svgWrap = document.createElement('div');
  svgWrap.style.width = '100%';
  svgWrap.style.maxWidth = '19rem';
  svgWrap.innerHTML = `
    <svg viewBox="0 0 320 320" width="320" height="320" style="width:100%;height:auto;display:block;overflow:visible;" role="img" aria-label="Two-ring Donor Circle diagram with 1 patient shield in the center and 12 donor seats around">
      <circle cx="160" cy="160" r="132" fill="none" stroke="var(--outline-variant)" stroke-width="2"/>
      <circle cx="160" cy="160" r="80" fill="none" stroke="var(--primary-container)" stroke-width="2"/>
      <path d="M160 128 L136 138 V156 C136 172 146 186 160 190 C174 186 184 172 184 156 V138 Z" fill="var(--primary)"/>
      <circle cx="160" cy="154" r="6" fill="var(--on-primary)"/>
      <path d="M148 172 C148 166 153 162 160 162 C167 162 172 166 172 172" fill="none" stroke="var(--on-primary)" stroke-width="3" stroke-linecap="round"/>

      <g fill="var(--surface-container)" stroke="var(--outline-variant)" stroke-width="1.5">
        <circle cx="160" cy="80" r="18"/><circle cx="240" cy="160" r="18"/>
        <circle cx="160" cy="240" r="18"/><circle cx="80" cy="160" r="18"/>
        <circle cx="160" cy="28" r="18"/><circle cx="292" cy="160" r="18"/>
        <circle cx="252" cy="252" r="18"/><circle cx="160" cy="292" r="18"/>
        <circle cx="68" cy="252" r="18"/><circle cx="28" cy="160" r="18"/>
        <circle cx="68" cy="68" r="18"/>
      </g>
      <circle cx="252" cy="68" r="22" fill="var(--primary)" stroke="var(--surface-container)" stroke-width="2.5"/>
      <rect x="242" y="28" width="70" height="22" rx="11" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="1.5"/>
      <text x="277" y="43" text-anchor="middle" font-size="11" font-weight="700" fill="var(--primary)">Your seat</text>
    </svg>
  `;

  const lbl = document.createElement('span');
  lbl.style.fontWeight = '700';
  lbl.style.color = 'var(--heading)';
  lbl.textContent = 'Donor Circle';

  wrap.append(svgWrap, lbl);
  return wrap;
}

function renderThalassemia(main) {
  main.appendChild(createBreadcrumb('Thalassemia donor', { label: 'Become a donor', href: './give.html' }));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  const heroSplit = document.createElement('div');
  heroSplit.className = 'bp-hero-split';

  const heroLeft = document.createElement('div');
  const hero = createPageHero({
    title: 'Thalassemia donor',
    lead: 'People with severe thalassemia need safe blood every 2 to 5 weeks, for life.',
    actions: [
      createButton({ label: 'Start now', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      createButton({ label: 'How it works', variant: 'secondary', href: '#timeline' }),
    ],
  });

  const pills = document.createElement('div');
  pills.className = 'bp-pill-row';
  pills.append(
    createBadge('Every 2 to 5 weeks'),
    createBadge('6 to 8 donors per patient'),
    createBadge('Leave anytime')
  );
  heroLeft.append(hero.el, pills);
  heroSplit.append(heroLeft, createTwoRingCircle());
  heroBand.appendChild(heroSplit);
  main.appendChild(heroBand);

  // Your steps card with locked steps + 2 selectable option cards
  const stepsSec = createSection('Your steps');
  stepsSec.id = 'steps';
  const stepsCard = document.createElement('div');
  stepsCard.className = 'bp-card';
  stepsCard.style.display = 'grid';
  stepsCard.style.gap = '1.25rem';

  const stepStrip = createStepStrip(
    [
      { label: 'Verify your email', locked: false },
      { label: 'Upload your latest blood report', locked: true },
      { label: 'Confirm your donor details', locked: true },
      { label: 'Add your last donation date', locked: true },
      { label: 'Give voluntary donor consent', locked: true },
    ],
    0
  );

  const subH = document.createElement('h3');
  subH.className = 'bp-card__title';
  subH.textContent = 'Choose how you help';

  let selectedMode = 'single';
  const optGrid = document.createElement('div');
  optGrid.className = 'bp-grid-2';

  const optA = document.createElement('button');
  optA.type = 'button';
  optA.className = 'bp-option-card is-selected';
  optA.innerHTML = `
    <span class="bp-card__title">Thalassemia donor</span>
    <span class="bp-card__body">Help when you are available for single transfusion requests. Respond only when your schedule and 90-day rest window allow.</span>
  `;

  const optB = document.createElement('button');
  optB.type = 'button';
  optB.className = 'bp-option-card';
  optB.innerHTML = `
    <span class="bp-card__title">Join a Donor Circle</span>
    <span class="bp-card__body">6 to 8 donors take turns for one patient. Leave anytime. Take turns safely while others rest.</span>
  `;

  function syncOptions() {
    optA.classList.toggle('is-selected', selectedMode === 'single');
    optB.classList.toggle('is-selected', selectedMode === 'circle');
  }
  optA.addEventListener('click', () => {
    selectedMode = 'single';
    syncOptions();
  });
  optB.addEventListener('click', () => {
    selectedMode = 'circle';
    syncOptions();
  });
  optGrid.append(optA, optB);

  const footRow = document.createElement('div');
  footRow.style.display = 'flex';
  footRow.style.flexWrap = 'wrap';
  footRow.style.justifyContent = 'space-between';
  footRow.style.alignItems = 'center';
  footRow.style.gap = '1rem';

  const footNote = document.createElement('span');
  footNote.style.display = 'inline-flex';
  footNote.style.alignItems = 'center';
  footNote.style.gap = '0.5rem';
  footNote.style.color = 'var(--neutral-text)';
  footNote.style.fontSize = '0.9375rem';
  footNote.innerHTML = `<span style="width:1rem;height:1rem;flex-shrink:0">${ICONS.info}</span><span>Only active donors can offer help. If you are not an active donor, Offer to help stays off.</span>`;

  const contBtn = createButton({
    label: 'Continue →',
    variant: 'primary',
    href: EXTERNAL_LINKS.webApp,
    external: true,
  });
  footRow.append(footNote, contBtn);

  stepsCard.append(stepStrip, subH, optGrid, footRow);
  stepsSec.appendChild(stepsCard);
  main.appendChild(stepsSec);

  // "When a patient needs blood" timeline labelled Example
  const timeSec = createSection('When a patient needs blood', 'Donor Circle shares these dates');
  timeSec.id = 'timeline';
  const headBadge = timeSec.querySelector('.bp-section__head');
  if (headBadge) headBadge.appendChild(createBadge('Example'));

  const timeCard = document.createElement('div');
  timeCard.className = 'bp-card';
  const timeGrid = document.createElement('div');
  timeGrid.className = 'bp-grid-auto';

  [
    ['1', 'Dec 18', 'Donor 1', true],
    ['2', 'Jan 12', 'Donor 2', false],
    ['3', 'Feb 06', 'Donor 3', false],
    ['4', 'Mar 03', 'Donor 4', false],
  ].forEach(([num, date, donor, active]) => {
    const item = document.createElement('div');
    item.style.display = 'grid';
    item.style.justifyItems = 'center';
    item.style.gap = '0.25rem';
    item.style.textAlign = 'center';

    const dot = document.createElement('span');
    dot.className = 'bp-step-pill__num';
    dot.style.width = '2rem';
    dot.style.height = '2rem';
    dot.style.background = active ? 'var(--primary)' : 'var(--outline-variant)';
    dot.style.color = active ? 'var(--on-primary)' : 'var(--heading)';
    dot.textContent = num;

    const dEl = document.createElement('strong');
    dEl.style.color = 'var(--heading)';
    dEl.textContent = date;
    const pEl = document.createElement('span');
    pEl.style.color = active ? 'var(--primary-text)' : 'var(--neutral-text)';
    pEl.style.fontWeight = active ? '700' : '400';
    pEl.textContent = donor;
    item.append(dot, dEl, pEl);
    timeGrid.appendChild(item);
  });
  timeCard.appendChild(timeGrid);
  timeSec.appendChild(timeCard);
  main.appendChild(timeSec);

  // Open patient list (empty, no sample names, plain language)
  const listSec = createSection('Open patient list', 'Live thalassemia patient circles needing donors.');
  listSec.appendChild(
    createEmptyState({
      title: 'No open patient circles right now',
      body: 'Open the BloodPulse Web App to view and join active thalassemia support circles when available.',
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
