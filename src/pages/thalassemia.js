import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createEmptyState,
  createCallout,
  createStepStrip,
} from '../shared/ui.js';

// 2 clearly separate concentric orbit rings, 4 seats each (6 example taken + 2 open "+")
// Inner ring r=70 (cardinal angles), outer ring r=122 (diagonal angles) -> zero overlap even at 360px
const CIRCLE_SEATS = [
  { num: 1, ring: 'inner', x: 160, y: 90, open: false },
  { num: 2, ring: 'inner', x: 230, y: 160, open: false },
  { num: 3, ring: 'inner', x: 160, y: 230, open: false },
  { num: 4, ring: 'inner', x: 90, y: 160, open: true },
  { num: 5, ring: 'outer', x: 246, y: 74, open: true },
  { num: 6, ring: 'outer', x: 246, y: 246, open: false },
  { num: 7, ring: 'outer', x: 74, y: 246, open: false },
  { num: 8, ring: 'outer', x: 74, y: 74, open: false },
];

function personIconSvg(x, y, fill) {
  return `
    <circle cx="${x}" cy="${y - 4}" r="3.5" fill="${fill}"/>
    <path d="M${x - 6} ${y + 7} C${x - 6} ${y + 3} ${x - 3} ${y + 1} ${x} ${y + 1} C${x + 3} ${y + 1} ${x + 6} ${y + 3} ${x + 6} ${y + 7}" fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round"/>
  `;
}

function plusIconSvg(x, y, stroke) {
  return `
    <line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 6}" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
    <line x1="${x - 6}" y1="${y}" x2="${x + 6}" y2="${y}" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
  `;
}

function openSeatModal(seat) {
  const existing = document.querySelector('.bp-modal-backdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop';

  const dialog = document.createElement('div');
  dialog.className = 'bp-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'bp-seat-modal-title');

  const head = document.createElement('div');
  head.className = 'bp-modal__head';
  const title = document.createElement('h3');
  title.id = 'bp-seat-modal-title';
  title.className = 'bp-card__title';
  title.style.margin = '0';
  title.textContent = seat.open
    ? `${t('circlePopupOpenTitle')} (#${seat.num})`
    : `${t('circlePopupTakenTitle')} (#${seat.num})`;

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', t('circleCloseBtn'));
  closeX.textContent = '×';
  head.append(title, closeX);

  const body = document.createElement('div');
  body.className = 'bp-modal__body';

  if (seat.open) {
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = t('circlePopupOpenBody');
    body.appendChild(p);
  } else {
    const rows = document.createElement('div');
    rows.className = 'bp-modal__rows';
    [
      [t('circlePopupSeatNum'), `#${seat.num}`],
      [t('circlePopupStatus'), t('circlePopupTakenStatus')],
    ].forEach(([k, v]) => {
      const r = document.createElement('div');
      r.className = 'bp-modal__row';
      const kl = document.createElement('span');
      kl.textContent = k;
      const vl = document.createElement('strong');
      vl.textContent = v;
      r.append(kl, vl);
      rows.appendChild(r);
    });
    const note = document.createElement('p');
    note.className = 'bp-card__body';
    note.style.margin = '0';
    note.textContent = t('circlePopupNote');
    body.append(rows, note);
  }

  const actions = document.createElement('div');
  actions.className = 'bp-modal__actions';

  function close() {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
  }
  function onKey(ev) {
    if (ev.key === 'Escape') close();
  }

  if (seat.open) {
    actions.appendChild(
      createButton({
        label: t('circlePopupTakeBtn'),
        variant: 'primary',
        href: EXTERNAL_LINKS.webApp,
        external: true,
      })
    );
  }
  const closeBtn = createButton({
    label: t('circleCloseBtn'),
    variant: seat.open ? 'secondary' : 'primary',
    onClick: close,
  });
  actions.appendChild(closeBtn);

  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) close();
  });
  document.addEventListener('keydown', onKey);

  dialog.append(head, body, actions);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  closeX.focus();
}

function createTwoRingCircle() {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '0.75rem';

  const seatNodes = CIRCLE_SEATS.map((s) => {
    const label = s.open
      ? `${t('circleSeatOpenLabel')} ${s.num}`
      : `${t('circleSeatTakenLabel')} ${s.num} (${t('commonExample')})`;
    const circleMarkup = s.open
      ? `<circle cx="${s.x}" cy="${s.y}" r="18" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3"/>${plusIconSvg(s.x, s.y, 'var(--primary)')}`
      : `<circle cx="${s.x}" cy="${s.y}" r="18" fill="var(--surface-container)" stroke="var(--outline-variant)" stroke-width="1.5"/>${personIconSvg(s.x, s.y, 'var(--primary)')}`;
    return `<g class="bp-seat-btn" data-seat-num="${s.num}" role="button" tabindex="0" aria-label="${label}">${circleMarkup}</g>`;
  }).join('');

  const svgWrap = document.createElement('div');
  svgWrap.style.width = '100%';
  svgWrap.style.maxWidth = '20rem';
  svgWrap.innerHTML = `
    <svg viewBox="0 0 320 320" width="320" height="320" style="width:100%;height:auto;display:block;overflow:visible;" role="img" aria-label="${t('thalCircleAria')}">
      <circle cx="160" cy="160" r="122" fill="none" stroke="rgba(195, 1, 33, 0.34)" stroke-width="2" stroke-dasharray="5 5"/>
      <circle cx="160" cy="160" r="70" fill="none" stroke="rgba(195, 1, 33, 0.55)" stroke-width="2"/>
      <circle cx="160" cy="160" r="44" fill="var(--primary-container)" opacity="0.55"/>
      <path d="M160 128 L136 138 V156 C136 172 146 186 160 190 C174 186 184 172 184 156 V138 Z" fill="var(--primary)"/>
      <circle cx="160" cy="154" r="6" fill="var(--on-primary)"/>
      <path d="M148 172 C148 166 153 162 160 162 C167 162 172 166 172 172" fill="none" stroke="var(--on-primary)" stroke-width="3" stroke-linecap="round"/>
      ${seatNodes}
    </svg>
  `;

  CIRCLE_SEATS.forEach((seat) => {
    const g = svgWrap.querySelector(`[data-seat-num="${seat.num}"]`);
    if (!g) return;
    g.addEventListener('click', () => openSeatModal(seat));
    g.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openSeatModal(seat);
      }
    });
  });

  const lbl = document.createElement('span');
  lbl.style.fontWeight = '700';
  lbl.style.color = 'var(--heading)';
  lbl.textContent = t('thalCircleLabel');

  const legend = document.createElement('div');
  legend.className = 'bp-circle-legend';
  const takenDot = document.createElement('span');
  takenDot.textContent = `● ${t('circleLegendTaken')}`;
  const openDot = document.createElement('span');
  openDot.textContent = `○ ${t('circleLegendOpen')}`;
  legend.append(takenDot, openDot);

  const hint = document.createElement('span');
  hint.style.fontSize = '0.8125rem';
  hint.style.color = 'var(--neutral-text)';
  hint.style.textAlign = 'center';
  hint.style.maxWidth = '18rem';
  hint.textContent = t('circleHint');

  wrap.append(svgWrap, lbl, legend, hint);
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
  heroBand.appendChild(createBreadcrumb(t('thalTitle'), { label: t('giveTitle'), href: './give.html' }));

  const heroSplit = document.createElement('div');
  heroSplit.className = 'bp-hero-split';

  const heroLeft = document.createElement('div');
  const hero = createPageHero({
    title: t('thalTitle'),
    lead: t('thalLead'),
    actions: [
      createButton({ label: t('commonStartNow'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      createButton({ label: t('commonHowItWorks'), variant: 'secondary', href: '#timeline' }),
    ],
  });

  const pills = document.createElement('div');
  pills.className = 'bp-pill-row';
  pills.append(
    createBadge(t('thalPill1')),
    createBadge(t('thalPill2')),
    createBadge(t('thalPill3'))
  );
  heroLeft.append(hero.el, pills);
  heroSplit.append(heroLeft, createTwoRingCircle());
  heroBand.appendChild(heroSplit);
  main.appendChild(heroBand);

  const stepsSec = createSection('');
  stepsSec.id = 'steps';
  const stepsCard = document.createElement('div');
  stepsCard.className = 'bp-card';
  stepsCard.style.display = 'grid';
  stepsCard.style.gap = '1.25rem';

  const stepsTitle = document.createElement('h2');
  stepsTitle.className = 'bp-section__title';
  stepsTitle.textContent = t('thalYourSteps');

  const stepStrip = createStepStrip(
    [
      { label: t('thalS1'), locked: false },
      { label: t('thalS2'), locked: true },
      { label: t('thalS3'), locked: true },
      { label: t('thalS4'), locked: true },
      { label: t('thalS5'), locked: true },
    ],
    0
  );

  const subH = document.createElement('h3');
  subH.className = 'bp-card__title';
  subH.textContent = t('thalChooseHead');

  let selectedMode = 'single';
  const optGrid = document.createElement('div');
  optGrid.className = 'bp-grid-2';

  const optA = createOptionCard({
    icon: ICONS.heart,
    title: t('thalOptATitle'),
    desc: t('thalOptADesc'),
    selected: true,
  });
  const optB = createOptionCard({
    icon: ICONS.nearYou,
    title: t('thalOptBTitle'),
    desc: t('thalOptBDesc'),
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
  const noteIc = document.createElement('span');
  noteIc.style.width = '1rem';
  noteIc.style.height = '1rem';
  noteIc.style.flexShrink = '0';
  noteIc.innerHTML = ICONS.info;
  const noteTx = document.createElement('span');
  noteTx.textContent = t('thalFootNote');
  footNote.append(noteIc, noteTx);

  const contBtn = createButton({
    label: t('commonContinue'),
    variant: 'primary',
    href: EXTERNAL_LINKS.webApp,
    external: true,
  });
  footRow.append(footNote, contBtn);

  stepsCard.append(stepsTitle, stepStrip, subH, optGrid, footRow);
  stepsSec.appendChild(stepsCard);
  main.appendChild(stepsSec);

  const timeSec = createSection(t('thalTimeHead'), t('thalTimeSub'));
  timeSec.id = 'timeline';
  const headBadge = timeSec.querySelector('.bp-section__head');
  if (headBadge) headBadge.appendChild(createBadge(t('commonExample')));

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
    ['1', t('thalT1Date'), t('thalT1Donor'), true],
    ['2', t('thalT2Date'), t('thalT2Donor'), false],
    ['3', t('thalT3Date'), t('thalT3Donor'), false],
    ['4', t('thalT4Date'), t('thalT4Donor'), false],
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

  const listSec = createSection(t('thalListHead'), t('thalListSub'));
  listSec.appendChild(
    createEmptyState({
      title: t('thalEmptyTitle'),
      body: t('thalEmptyBody'),
      action: { label: t('commonOpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
    })
  );
  main.appendChild(listSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: t('thalCalloutTitle'),
      text: t('thalCalloutText'),
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderThalassemia });
