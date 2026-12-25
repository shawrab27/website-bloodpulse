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

// 7 regular seats + 1 "Your seat" = 8 seats total (matching "6 to 8 donors")
const CIRCLE_SEATS = [
  [160, 44],   // 0° top
  [276, 160],  // 90° right
  [242, 242],  // 135° bottom-right
  [160, 276],  // 180° bottom
  [78, 242],   // 225° bottom-left
  [44, 160],   // 270° left
  [78, 78],    // 315° top-left
];
const YOUR_SEAT = [242, 78]; // 45° top-right

function personIconSvg(x, y, fill) {
  return `
    <circle cx="${x}" cy="${y - 4}" r="3.5" fill="${fill}"/>
    <path d="M${x - 6} ${y + 7} C${x - 6} ${y + 3} ${x - 3} ${y + 1} ${x} ${y + 1} C${x + 3} ${y + 1} ${x + 6} ${y + 3} ${x + 6} ${y + 7}" fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round"/>
  `;
}

function createTwoRingCircle() {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '0.75rem';

  const seatNodes = CIRCLE_SEATS
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="19" fill="var(--surface-container)" stroke="var(--outline-variant)" stroke-width="1.5"/>${personIconSvg(x, y, 'var(--primary)')}`
    )
    .join('');

  const svgWrap = document.createElement('div');
  svgWrap.style.width = '100%';
  svgWrap.style.maxWidth = '19.5rem';
  svgWrap.innerHTML = `
    <svg viewBox="0 0 320 320" width="320" height="320" style="width:100%;height:auto;display:block;overflow:visible;" role="img" aria-label="Donor Circle diagram with 1 patient shield in the center and 8 donor seats">
      <circle cx="160" cy="160" r="116" fill="none" stroke="rgba(195, 1, 33, 0.3)" stroke-width="2" stroke-dasharray="4 4"/>
      <circle cx="160" cy="160" r="64" fill="var(--primary-container)" opacity="0.45"/>
      <path d="M160 128 L136 138 V156 C136 172 146 186 160 190 C174 186 184 172 184 156 V138 Z" fill="var(--primary)"/>
      <circle cx="160" cy="154" r="6" fill="var(--on-primary)"/>
      <path d="M148 172 C148 166 153 162 160 162 C167 162 172 166 172 172" fill="none" stroke="var(--on-primary)" stroke-width="3" stroke-linecap="round"/>
      ${seatNodes}
      <circle cx="${YOUR_SEAT[0]}" cy="${YOUR_SEAT[1]}" r="22" fill="var(--primary)" stroke="var(--surface-container)" stroke-width="2.5"/>
      ${personIconSvg(YOUR_SEAT[0], YOUR_SEAT[1], 'var(--on-primary)')}
      <rect x="218" y="34" width="76" height="22" rx="11" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="1.5"/>
      <text x="256" y="49" text-anchor="middle" font-size="11" font-weight="700" fill="var(--primary)">Your seat</text>
    </svg>
  `;

  const lbl = document.createElement('span');
  lbl.style.fontWeight = '700';
  lbl.style.color = 'var(--heading)';
  lbl.textContent = 'Donor Circle';

  wrap.append(svgWrap, lbl);
  return wrap;
}

function createOptionCard({ icon, title, desc, selected }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `bp-option-card${selected ? ' is-selected' : ''}`;
  btn.setAttribute('aria-pressed', selected ? 'true' : 'false');

  const left = document.createElement('div');
  left.style.display = 'flex';
  left.style.alignItems = 'flex-start';
  left.style.gap = '0.875rem';

  const iconBox = document.createElement('span');
  iconBox.className = 'bp-choice-row__icon';
  iconBox.innerHTML = icon;

  const textCol = document.createElement('div');
  textCol.style.display = 'grid';
  textCol.style.gap = '0.25rem';
  const h = document.createElement('span');
  h.className = 'bp-card__title';
  h.style.fontSize = '1.125rem';
  h.textContent = title;
  const p = document.createElement('span');
  p.className = 'bp-card__body';
  p.textContent = desc;
  textCol.append(h, p);

  left.append(iconBox, textCol);

  const radio = document.createElement('span');
  radio.setAttribute('aria-hidden', 'true');
  radio.style.width = '1.375rem';
  radio.style.height = '1.375rem';
  radio.style.borderRadius = '9999px';
  radio.style.border = '2px solid currentColor';
  radio.style.flexShrink = '0';
  radio.style.display = 'inline-flex';
  radio.style.alignItems = 'center';
  radio.style.justifyContent = 'center';
  radio.innerHTML = selected ? '<span style="width:0.625rem;height:0.625rem;border-radius:9999px;background:currentColor;"></span>' : '';

  btn.append(left, radio);
  return { btn, radio };
}

function renderThalassemia(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(createBreadcrumb('Thalassemia donor', { label: 'Become a donor', href: './give.html' }));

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

  // "Your steps" heading INSIDE the card
  const stepsSec = createSection('');
  stepsSec.id = 'steps';
  const stepsCard = document.createElement('div');
  stepsCard.className = 'bp-card';
  stepsCard.style.display = 'grid';
  stepsCard.style.gap = '1.25rem';

  const stepsTitle = document.createElement('h2');
  stepsTitle.className = 'bp-section__title';
  stepsTitle.textContent = 'Your steps';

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

  const optA = createOptionCard({
    icon: ICONS.heart,
    title: 'Thalassemia donor',
    desc: 'Help when you are available for single transfusion requests. Respond only when your schedule and 90-day rest window allow.',
    selected: true,
  });
  const optB = createOptionCard({
    icon: ICONS.nearYou,
    title: 'Join a Donor Circle',
    desc: '6 to 8 donors take turns for one patient. Leave anytime. Take turns safely while others rest.',
    selected: false,
  });

  function syncOptions() {
    const aSel = selectedMode === 'single';
    optA.btn.classList.toggle('is-selected', aSel);
    optA.btn.setAttribute('aria-pressed', aSel ? 'true' : 'false');
    optA.radio.innerHTML = aSel ? '<span style="width:0.625rem;height:0.625rem;border-radius:9999px;background:currentColor;"></span>' : '';

    optB.btn.classList.toggle('is-selected', !aSel);
    optB.btn.setAttribute('aria-pressed', !aSel ? 'true' : 'false');
    optB.radio.innerHTML = !aSel ? '<span style="width:0.625rem;height:0.625rem;border-radius:9999px;background:currentColor;"></span>' : '';
  }

  optA.btn.addEventListener('click', () => {
    selectedMode = 'single';
    syncOptions();
  });
  optB.btn.addEventListener('click', () => {
    selectedMode = 'circle';
    syncOptions();
  });
  optGrid.append(optA.btn, optB.btn);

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

  stepsCard.append(stepsTitle, stepStrip, subH, optGrid, footRow);
  stepsSec.appendChild(stepsCard);
  main.appendChild(stepsSec);

  // "When a patient needs blood" timeline in ONE ROW with connector line
  const timeSec = createSection('When a patient needs blood', 'Donor Circle shares these dates');
  timeSec.id = 'timeline';
  const headBadge = timeSec.querySelector('.bp-section__head');
  if (headBadge) headBadge.appendChild(createBadge('Example'));

  const timeCard = document.createElement('div');
  timeCard.className = 'bp-card';

  const timeRow = document.createElement('div');
  timeRow.style.position = 'relative';
  timeRow.style.display = 'grid';
  timeRow.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))';
  timeRow.style.gap = '0.5rem';

  const connector = document.createElement('div');
  connector.setAttribute('aria-hidden', 'true');
  connector.style.position = 'absolute';
  connector.style.left = '12.5%';
  connector.style.right = '12.5%';
  connector.style.top = '1rem';
  connector.style.height = '2px';
  connector.style.background = 'var(--outline-variant)';
  timeRow.appendChild(connector);

  [
    ['1', 'Dec 18', 'Donor 1', true],
    ['2', 'Jan 12', 'Donor 2', false],
    ['3', 'Feb 06', 'Donor 3', false],
    ['4', 'Mar 03', 'Donor 4', false],
  ].forEach(([num, date, donor, active]) => {
    const item = document.createElement('div');
    item.style.position = 'relative';
    item.style.display = 'grid';
    item.style.justifyItems = 'center';
    item.style.gap = '0.25rem';
    item.style.textAlign = 'center';

    const dot = document.createElement('span');
    dot.className = 'bp-step-pill__num';
    dot.style.width = '2rem';
    dot.style.height = '2rem';
    dot.style.background = active ? 'var(--primary)' : 'var(--surface-container)';
    dot.style.color = active ? 'var(--on-primary)' : 'var(--heading)';
    dot.style.border = active ? 'none' : '1px solid var(--outline-variant)';
    dot.textContent = num;

    const dEl = document.createElement('strong');
    dEl.style.color = 'var(--heading)';
    dEl.textContent = date;
    const pEl = document.createElement('span');
    pEl.style.color = active ? 'var(--primary-text)' : 'var(--neutral-text)';
    pEl.style.fontWeight = active ? '700' : '400';
    pEl.textContent = donor;
    item.append(dot, dEl, pEl);
    timeRow.appendChild(item);
  });
  timeCard.appendChild(timeRow);
  timeSec.appendChild(timeCard);
  main.appendChild(timeSec);

  // Open patient list (empty, no sample names)
  const listSec = createSection('Open patient list', 'Thalassemia patient circles needing donors.');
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
