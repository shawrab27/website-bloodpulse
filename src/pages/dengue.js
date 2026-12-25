import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createCallout,
  createStepStrip,
} from '../shared/ui.js';

function createPlateletArt() {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '0.5rem';

  const svgBox = document.createElement('div');
  svgBox.style.width = '100%';
  svgBox.style.maxWidth = '15.5rem';
  svgBox.innerHTML = `
    <svg viewBox="0 0 240 240" width="240" height="240" style="width:100%;height:auto;display:block;overflow:visible;" role="img" aria-label="Golden platelet droplet illustration showing apheresis orbit">
      <defs>
        <linearGradient id="bp-platelet-grad" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#F7C948"/>
          <stop offset="55%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#D97706"/>
        </linearGradient>
      </defs>
      <circle cx="120" cy="120" r="92" fill="none" stroke="var(--outline-variant)" stroke-width="1.5" stroke-dasharray="5 5"/>
      <circle cx="120" cy="120" r="68" fill="var(--primary-container)" opacity="0.45"/>
      <path d="M120 42 C120 42 74 102 74 138 C74 166 94.6 186 120 186 C145.4 186 166 166 166 138 C166 102 120 42 120 42 Z" fill="url(#bp-platelet-grad)"/>
      <path d="M98 134 C96 150 104 162 114 168" fill="none" stroke="#FFF8E1" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
      <circle cx="188" cy="120" r="6" fill="#F59E0B"/>
      <circle cx="54" cy="148" r="4.5" fill="#D97706" opacity="0.7"/>
      <circle cx="164" cy="56" r="4" fill="#F7C948"/>
      <path d="M40 62 C52 54 66 54 78 60" fill="none" stroke="var(--outline)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <g transform="translate(30,54)" fill="none" stroke="var(--neutral-text)" stroke-width="1.6" stroke-linecap="round">
        <line x1="0" y1="6" x2="12" y2="10"/>
        <ellipse cx="4" cy="3" rx="5" ry="2.5" transform="rotate(-25 4 3)"/>
        <ellipse cx="10" cy="3" rx="5" ry="2.5" transform="rotate(20 10 3)"/>
        <line x1="12" y1="10" x2="16" y2="14"/>
      </g>
    </svg>
  `;

  const cap = document.createElement('span');
  cap.style.fontSize = '0.9375rem';
  cap.style.fontWeight = '600';
  cap.style.color = 'var(--heading)';
  cap.textContent = 'Red blood cells return to you';

  wrap.append(svgBox, cap);
  return wrap;
}

function createOptionCard({ icon, title, desc, sub, selected }) {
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
  const s = document.createElement('span');
  s.className = 'bp-card__body';
  s.style.fontSize = '0.875rem';
  s.textContent = sub;
  textCol.append(h, p, s);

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
  radio.innerHTML = selected
    ? '<span style="width:0.625rem;height:0.625rem;border-radius:9999px;background:currentColor;"></span>'
    : '';

  btn.append(left, radio);
  return { btn, radio };
}

function createCheckCard({ title, badge, items, isReject = false }) {
  const card = document.createElement('article');
  card.className = 'bp-card bp-card--stack';

  const meta = document.createElement('div');
  meta.className = 'bp-card__meta';
  meta.appendChild(createBadge(badge.text, badge.variant));
  card.appendChild(meta);

  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.textContent = title;

  const ul = document.createElement('ul');
  ul.className = 'bp-check-list';
  items.forEach((text) => {
    const li = document.createElement('li');
    const ic = document.createElement('span');
    ic.className = 'bp-check-list__icon';
    ic.innerHTML = isReject ? '×' : ICONS.check;
    if (isReject) {
      ic.style.fontWeight = '800';
      ic.style.fontSize = '1.125rem';
      ic.style.lineHeight = '1';
      ic.style.textAlign = 'center';
    }
    const span = document.createElement('span');
    span.textContent = text;
    li.append(ic, span);
    ul.appendChild(li);
  });

  card.append(h, ul);
  return card;
}

function renderDengue(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(createBreadcrumb('Dengue donor', { label: 'Become a donor', href: './give.html' }));

  const heroGrid = document.createElement('div');
  heroGrid.className = 'bp-grid-3';
  heroGrid.style.alignItems = 'center';

  const heroLeft = document.createElement('div');
  const hero = createPageHero({
    title: 'Dengue donor',
    lead: 'Voluntary platelet support during dengue. Needed when a doctor says so.',
    actions: [
      createButton({ label: 'Start now', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      createButton({ label: 'How it works', variant: 'secondary', href: '#steps' }),
    ],
  });
  const tagRow = document.createElement('div');
  tagRow.className = 'bp-pill-row';
  tagRow.append(
    createBadge('Platelets only', 'primary'),
    createBadge('Age 18–65', 'default')
  );
  heroLeft.append(hero.el, tagRow);

  const factsCol = document.createElement('div');
  factsCol.className = 'bp-dengue-facts';
  [
    { icon: ICONS.clock, text: '60–90 min apheresis' },
    { icon: ICONS.heart, text: '48 hours recovery' },
    { icon: ICONS.blood, text: '14 days wait between platelet donations' },
  ].forEach((f) => {
    const pill = document.createElement('div');
    pill.className = 'bp-fact-pill';
    const ic = document.createElement('span');
    ic.className = 'bp-fact-pill__icon';
    ic.innerHTML = f.icon;
    const tx = document.createElement('span');
    tx.textContent = f.text;
    pill.append(ic, tx);
    factsCol.appendChild(pill);
  });

  heroGrid.append(heroLeft, createPlateletArt(), factsCol);
  heroBand.appendChild(heroGrid);
  main.appendChild(heroBand);

  // "Your steps" card (single step strip + radio option cards + Continue — no duplicate 5-step list)
  const stepsSec = createSection('');
  stepsSec.id = 'steps';
  const stepsCard = document.createElement('div');
  stepsCard.className = 'bp-card';
  stepsCard.style.display = 'grid';
  stepsCard.style.gap = '1.25rem';

  const stepsTitle = document.createElement('h2');
  stepsTitle.className = 'bp-section__title';
  stepsTitle.textContent = 'Your steps';

  const stepStrip = createStepStrip([
    { label: 'Verify email', locked: false },
    { label: 'Upload blood report with platelet count', locked: true },
    { label: 'Check details', locked: true },
    { label: 'Last donation date', locked: true },
    { label: 'Give consent', locked: true },
  ]);

  const subH = document.createElement('h3');
  subH.className = 'bp-card__title';
  subH.textContent = 'Choose how you help';

  let selectedMode = 'platelet';
  const optGrid = document.createElement('div');
  optGrid.className = 'bp-grid-2';

  const optA = createOptionCard({
    icon: ICONS.blood,
    title: 'Dengue platelet donor',
    desc: 'Only platelets are collected via apheresis. Red blood cells return to you.',
    sub: 'Needed when a doctor says so. Platelets recover in 48 hours.',
    selected: true,
  });
  const optB = createOptionCard({
    icon: ICONS.heart,
    title: 'Become an active donor',
    desc: 'Only active donors aged 18–65 can join. Complete your donor profile first.',
    sub: 'Final decision is made by hospital screening.',
    selected: false,
  });

  function syncOptions() {
    const aSel = selectedMode === 'platelet';
    optA.btn.classList.toggle('is-selected', aSel);
    optA.btn.setAttribute('aria-pressed', aSel ? 'true' : 'false');
    optA.radio.innerHTML = aSel ? '<span style="width:0.625rem;height:0.625rem;border-radius:9999px;background:currentColor;"></span>' : '';

    optB.btn.classList.toggle('is-selected', !aSel);
    optB.btn.setAttribute('aria-pressed', !aSel ? 'true' : 'false');
    optB.radio.innerHTML = !aSel ? '<span style="width:0.625rem;height:0.625rem;border-radius:9999px;background:currentColor;"></span>' : '';
  }

  optA.btn.addEventListener('click', () => {
    selectedMode = 'platelet';
    syncOptions();
  });
  optB.btn.addEventListener('click', () => {
    selectedMode = 'active';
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
  footNote.innerHTML = `<span style="width:1rem;height:1rem;flex-shrink:0">${ICONS.info}</span><span>About 3 past donations are needed. Wait 14 days between platelet donations (90 days applies to whole blood).</span>`;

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

  // Who can give platelets
  const whoSec = createSection('Who can give platelets');
  const whoGrid = document.createElement('div');
  whoGrid.className = 'bp-grid-2';
  whoGrid.append(
    createCheckCard({
      title: 'Who can give',
      badge: { text: 'Eligible', variant: 'info' },
      items: [
        'Aged 18–65 with about 3 past donations',
        'Blood report with platelet count',
        'At least 14 days since your last platelet donation',
        'Cleared by hospital screening before collection',
      ],
    }),
    createCheckCard({
      title: 'Who cannot give yet',
      badge: { text: 'Wait / Not eligible', variant: 'primary' },
      isReject: true,
      items: [
        'Outside age 18–65 or not yet an active donor',
        'Donated platelets within the last 14 days',
        'Missing or unreadable platelet count report',
        'Not cleared by hospital screening',
      ],
    })
  );
  whoSec.appendChild(whoGrid);
  main.appendChild(whoSec);

  // When patients need platelets (4-step horizontal timeline)
  const processSec = createSection('When patients need platelets', 'How single-donor apheresis works.');
  const processCard = document.createElement('div');
  processCard.className = 'bp-card';

  const row = document.createElement('div');
  row.className = 'bp-grid-auto';
  [
    ['1', 'Check report', 'Check platelet count in your latest blood report.', true],
    ['2', 'Visit center', 'Visit an apheresis center near you.', false],
    ['3', '60–90 minutes', 'Complete single-donor apheresis donation.', false],
    ['4', '48 hours', 'Rest, drink fluids, and recover within 48 hours.', false],
  ].forEach(([num, heading, desc, active]) => {
    const item = document.createElement('div');
    item.style.display = 'grid';
    item.style.gap = '0.375rem';
    item.style.justifyItems = 'start';

    const dot = document.createElement('span');
    dot.className = 'bp-step-pill__num';
    dot.style.width = '2rem';
    dot.style.height = '2rem';
    dot.style.background = active ? 'var(--primary)' : 'var(--surface-container-low)';
    dot.style.color = active ? 'var(--on-primary)' : 'var(--heading)';
    dot.style.border = active ? 'none' : '1px solid var(--outline-variant)';
    dot.textContent = num;

    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.style.margin = '0';
    h.style.fontSize = '1.0625rem';
    h.textContent = heading;

    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.style.margin = '0';
    p.textContent = desc;

    item.append(dot, h, p);
    row.appendChild(item);
  });
  processCard.appendChild(row);
  processSec.appendChild(processCard);
  main.appendChild(processSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Medical guidance',
      text: 'The 90-day rest rule applies to whole blood donations. Health info is guidance only — final decision is made by hospital screening.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderDengue });
