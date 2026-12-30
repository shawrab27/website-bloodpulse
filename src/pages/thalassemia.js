import { DEMO_MODE, DEMO_THALASSEMIA_PATIENTS } from '../demo/demoData.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createEmptyState,
  createRichCard,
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

function openSeatModal(seat, onMockJoin) {
  const existing = document.querySelector('.bp-modal-backdrop');
  if (existing) existing.remove();
  const bn = getLang() === 'bn';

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
    ? (bn ? 'কিভাবে সার্কেলে যুক্ত হবেন' : 'How to join a care circle')
    : `${t('circlePopupTakenTitle')} (#${seat.num})`;

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', t('circleCloseBtn'));
  closeX.textContent = '×';
  head.append(title, closeX);

  const body = document.createElement('div');
  body.className = 'bp-modal__body';

  let uploadedPhotoUrl = null;

  if (seat.open) {
    const intro = document.createElement('p');
    intro.className = 'bp-card__body';
    intro.textContent = bn
      ? 'এটি একটি ডেমো চিত্র (সিট বুকিং নয়)। রক্তদাতা হিসেবে সার্কেলে যুক্ত হওয়ার ধাপসমূহ:'
      : 'This is a demo picture (not seat booking). Step-by-step guide to join a patient care circle:';

    const stepsList = document.createElement('ol');
    stepsList.className = 'bp-list';
    [
      bn ? 'রোগীর রক্তের গ্রুপ ও জেলা যাচাই করুন।' : 'Match the patient’s blood group and district.',
      bn ? 'আপনার ৯০ দিনের বিরতি ও সুস্থতা নিশ্চিত করুন।' : 'Confirm your 90-day donation interval and readiness.',
      bn ? 'প্রোফাইল ছবি যোগ করে ডেমো সার্কেলে আপনার অবস্থান দেখুন।' : 'Add your photo to preview your spot in the circle.',
    ].forEach((stepTxt) => {
      const li = document.createElement('li');
      li.textContent = stepTxt;
      stepsList.appendChild(li);
    });

    const photoInput = document.createElement('input');
    photoInput.type = 'file';
    photoInput.accept = 'image/*';
    photoInput.hidden = true;
    const photoStatus = document.createElement('span');
    photoStatus.className = 'bp-field-status';
    photoInput.addEventListener('change', () => {
      const f = photoInput.files && photoInput.files[0];
      if (!f) return;
      uploadedPhotoUrl = URL.createObjectURL(f);
      photoStatus.textContent = `✓ ${f.name}`;
      photoStatus.classList.add('is-ok');
    });
    const pickBtn = createButton({
      label: bn ? 'আপনার ছবি বেছে নিন' : 'Choose your photo',
      variant: 'secondary',
      onClick: () => photoInput.click(),
    });
    body.append(intro, stepsList, pickBtn, photoInput, photoStatus);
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

  if (seat.open && typeof onMockJoin === 'function') {
    actions.appendChild(
      createButton({
        label: bn ? 'ডেমো সার্কেলে যুক্ত হোন' : 'Preview join circle',
        variant: 'primary',
        onClick: () => {
          onMockJoin(seat.num, uploadedPhotoUrl);
          close();
        },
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
  const bn = getLang() === 'bn';
  const wrap = document.createElement('div');
  wrap.className = 'bp-thal-circle-wrap';
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '0.75rem';

  let joinedSeat = null;
  let joinedPhoto = null;

  const svgWrap = document.createElement('div');
  svgWrap.style.width = '100%';
  svgWrap.style.maxWidth = '20rem';

  const lbl = document.createElement('span');
  lbl.style.fontWeight = '700';
  lbl.style.color = 'var(--heading)';

  function renderCircleSvg() {
    const innerSeats = CIRCLE_SEATS.filter((s) => s.ring === 'inner');
    const outerSeats = CIRCLE_SEATS.filter((s) => s.ring === 'outer');

    const seatMarkup = (s, counterClass) => {
      const isJoined = joinedSeat === s.num;
      const label = isJoined
        ? (bn ? 'আপনার সার্কেল অবস্থান' : 'Your circle spot')
        : s.open
          ? `${t('circleSeatOpenLabel')} ${s.num}`
          : `${t('circleSeatTakenLabel')} ${s.num} (${t('commonExample')})`;
      let inner = '';
      if (isJoined && joinedPhoto) {
        inner = `<defs><clipPath id="bp-seat-clip-${s.num}"><circle cx="${s.x}" cy="${s.y}" r="16"/></clipPath></defs><circle cx="${s.x}" cy="${s.y}" r="18" fill="var(--primary)" stroke="var(--primary)" stroke-width="2"/><image href="${joinedPhoto}" x="${s.x - 16}" y="${s.y - 16}" width="32" height="32" preserveAspectRatio="xMidYMid slice" clip-path="url(#bp-seat-clip-${s.num})"/>`;
      } else if (isJoined) {
        inner = `<circle cx="${s.x}" cy="${s.y}" r="18" fill="var(--primary)" stroke="var(--primary)" stroke-width="2"/>${personIconSvg(s.x, s.y, 'var(--on-primary)')}`;
      } else if (s.open) {
        inner = `<circle cx="${s.x}" cy="${s.y}" r="18" fill="var(--surface-container)" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="4 3"/>${plusIconSvg(s.x, s.y, 'var(--primary)')}`;
      } else {
        inner = `<circle cx="${s.x}" cy="${s.y}" r="18" fill="var(--surface-container)" stroke="var(--outline-variant)" stroke-width="1.5"/>${personIconSvg(s.x, s.y, 'var(--primary)')}`;
      }
      return `<g class="bp-seat-btn ${counterClass}" style="transform-origin:${s.x}px ${s.y}px" data-seat-num="${s.num}" role="button" tabindex="0" aria-label="${label}">${inner}</g>`;
    };

    svgWrap.innerHTML = `
      <svg viewBox="0 0 320 320" width="320" height="320" style="width:100%;height:auto;display:block;overflow:visible;" role="img" aria-label="${t('thalCircleAria')}">
        <circle cx="160" cy="160" r="122" fill="none" stroke="rgba(195, 1, 33, 0.34)" stroke-width="2" stroke-dasharray="5 5"/>
        <circle cx="160" cy="160" r="70" fill="none" stroke="rgba(195, 1, 33, 0.55)" stroke-width="2"/>
        <circle cx="160" cy="160" r="44" fill="var(--primary-container)" opacity="0.55"/>
        <path d="M160 128 L136 138 V156 C136 172 146 186 160 190 C174 186 184 172 184 156 V138 Z" fill="var(--primary)"/>
        <circle cx="160" cy="154" r="6" fill="var(--on-primary)"/>
        <path d="M148 172 C148 166 153 162 160 162 C167 162 172 166 172 172" fill="none" stroke="var(--on-primary)" stroke-width="3" stroke-linecap="round"/>
        <g class="bp-orbit-ring bp-orbit-ring--inner">${innerSeats.map((s) => seatMarkup(s, 'bp-counter-ccw')).join('')}</g>
        <g class="bp-orbit-ring bp-orbit-ring--outer">${outerSeats.map((s) => seatMarkup(s, 'bp-counter-cw')).join('')}</g>
      </svg>
    `;

    lbl.textContent = joinedSeat
      ? (bn ? 'আপনার ডেমো সার্কেল (যুক্ত হয়েছেন)' : 'Your care circle (demo joined)')
      : t('thalCircleLabel');

    CIRCLE_SEATS.forEach((seat) => {
      const g = svgWrap.querySelector(`[data-seat-num="${seat.num}"]`);
      if (!g) return;
      const openHandler = () =>
        openSeatModal(seat, (num, photoUrl) => {
          joinedSeat = num;
          joinedPhoto = photoUrl;
          renderCircleSvg();
        });
      g.addEventListener('click', openHandler);
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          openHandler();
        }
      });
    });
  }

  renderCircleSvg();

  // Pause continuous orbit when off-screen or tab hidden
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      svgWrap.classList.toggle('is-paused', !visible || document.hidden);
    }, { threshold: 0.05 });
    io.observe(svgWrap);
  }
  document.addEventListener('visibilitychange', () => {
    svgWrap.classList.toggle('is-paused', document.hidden);
  });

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
      createButton({ label: getLang() === 'bn' ? 'সার্কেলে যুক্ত হোন' : 'Join a circle', variant: 'primary', href: '#thal-circle' }),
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
  const circleWidget = createTwoRingCircle();
  circleWidget.id = 'thal-circle';
  heroSplit.append(heroLeft, circleWidget);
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
    label: getLang() === 'bn' ? 'এগিয়ে যান' : 'Continue',
    variant: 'primary',
    onClick: () => {
      const openSeat = CIRCLE_SEATS.find((s) => s.open) || CIRCLE_SEATS[0];
      openSeatModal(openSeat, () => {
        const el = document.getElementById('thal-circle');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    },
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
  if (DEMO_MODE) {
    const bn = getLang() === 'bn';
    const pGrid = document.createElement('div');
    pGrid.className = 'bp-grid-2';
    DEMO_THALASSEMIA_PATIENTS.forEach((p) => {
      pGrid.appendChild(
        createRichCard({
          title: p.nickname,
          body: `${p.district} · ${bn ? 'পরবর্তী ট্রান্সফিউশন' : 'Next transfusion'}: ${p.next_transfusion}`,
          badges: [
            { text: p.blood_group, variant: 'primary' },
            { text: bn ? 'নমুনা' : 'Sample', variant: 'info' },
          ],
        })
      );
    });
    listSec.appendChild(pGrid);
  } else {
    listSec.appendChild(
      createEmptyState({
        title: t('thalEmptyTitle'),
        body: t('thalEmptyBody'),
      })
    );
  }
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
