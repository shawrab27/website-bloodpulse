/**
 * R03 Thalassemia donor page (thalassemia.html) — exact Stitch desktop/mobile layout:
 * Full-bleed blush-to-rose hero with red drop on the "i" of "Thalassemia donor",
 * 12-seat rotating concentric Donor Circle (4 inner + 8 outer, red patient shield center),
 * 5-step horizontal "Your steps" flow card with 2 large role cards,
 * interactive 4-date timeline, and 3-column Open patient list (DEMO_MODE only).
 */
import { DEMO_MODE, DEMO_THALASSEMIA_PATIENTS } from '../demo/demoData.js';
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createButton } from '../shared/Button.js';
import { openRequestPopup } from '../shared/requestPopup.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createEmptyState,
  createCallout,
  createField,
  createSegmentedTabs,
} from '../shared/ui.js';

const R03_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  person: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.6" fill="currentColor" stroke="none"/></svg>',
  heartHand: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11s-3-2-3-4a1.8 1.8 0 0 1 3-1.3A1.8 1.8 0 0 1 15 7c0 2-3 4-3 4z"/><path d="M4 15l3-1h4a2 2 0 0 1 0 4H8"/><path d="M11 18l6-1.5a2 2 0 0 0 1-3.4l-2.5.8"/></svg>',
  groups: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9" r="2.4"/><path d="M15.5 14a4.2 4.2 0 0 1 5 4.2"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 9.5h17"/></svg>',
};

// Exact Stitch 12-seat concentric donor circle (4 inner r=80, 8 outer r=132)
const INNER_SEATS = [
  { num: 1, x: 160, y: 80, open: false },
  { num: 2, x: 240, y: 160, open: false },
  { num: 3, x: 160, y: 240, open: false },
  { num: 4, x: 80, y: 160, open: true },
];
const OUTER_SEATS = [
  { num: 5, x: 160, y: 28, open: false },
  { num: 6, x: 252, y: 68, open: true },
  { num: 7, x: 292, y: 160, open: false },
  { num: 8, x: 252, y: 252, open: false },
  { num: 9, x: 160, y: 292, open: false },
  { num: 10, x: 68, y: 252, open: false },
  { num: 11, x: 28, y: 160, open: false },
  { num: 12, x: 68, y: 68, open: false },
];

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
    ? (bn ? 'সার্কেলে যুক্ত হওয়ার ধাপসমূহ' : 'Join this open circle spot')
    : (bn ? `সার্কেল সদস্য #${seat.num}` : `Donor Circle member #${seat.num}`);

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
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
      : 'This is an illustrative donor circle (not seat booking). Steps to join a patient’s care circle:';

    const list = document.createElement('ol');
    list.className = 'bp-list';
    [
      bn ? 'রোগীর রক্তের গ্রুপ ও জেলা মিলিয়ে দেখুন।' : 'Match the patient’s blood group and district.',
      bn ? 'আপনার ৯০ দিনের বিরতি ও সুস্থতা নিশ্চিত করুন।' : 'Confirm your 90-day rest window and health readiness.',
      bn ? 'ঐচ্ছিকভাবে ছবি যোগ করে সার্কেলে আপনার অবস্থান প্রিভিউ করুন।' : 'Optionally add a photo to preview your spot in the circle.',
    ].forEach((s) => {
      const li = document.createElement('li');
      li.textContent = s;
      list.appendChild(li);
    });

    const fileIn = document.createElement('input');
    fileIn.type = 'file';
    fileIn.accept = 'image/*';
    fileIn.hidden = true;
    const status = document.createElement('span');
    status.className = 'bp-field-status';
    fileIn.addEventListener('change', () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      uploadedPhotoUrl = URL.createObjectURL(f);
      status.textContent = `✓ ${f.name}`;
      status.classList.add('is-ok');
    });
    body.append(
      intro,
      list,
      createButton({ label: bn ? 'আপনার ছবি বেছে নিন' : 'Choose your photo', variant: 'secondary', onClick: () => fileIn.click() }),
      fileIn,
      status
    );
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
  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
  };
  const onKey = (ev) => {
    if (ev.key === 'Escape') close();
  };
  if (seat.open && typeof onMockJoin === 'function') {
    actions.appendChild(
      createButton({
        label: bn ? 'সার্কেলে প্রিভিউ যুক্ত হোন' : 'Preview join circle',
        variant: 'primary',
        onClick: () => {
          onMockJoin(seat.num, uploadedPhotoUrl);
          close();
        },
      })
    );
  }
  actions.appendChild(createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: seat.open ? 'secondary' : 'primary', onClick: close }));
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) close(); });
  document.addEventListener('keydown', onKey);
  dialog.append(head, body, actions);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  closeX.focus();
}

function createStitchDonorCircle() {
  const bn = getLang() === 'bn';
  const wrap = document.createElement('div');
  wrap.className = 'bp-r03-circle-wrap';
  wrap.setAttribute('aria-label', t('thalCircleAria'));

  let joinedSeat = null;
  let joinedPhoto = null;

  const ringFrame = document.createElement('div');
  ringFrame.className = 'bp-r03-circle';

  function renderNodes() {
    ringFrame.innerHTML = '';

    const ringsSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ringsSvg.setAttribute('viewBox', '0 0 320 320');
    ringsSvg.setAttribute('aria-hidden', 'true');
    ringsSvg.className.baseVal = 'bp-r03-circle__rings';
    ringsSvg.innerHTML = `
      <circle cx="160" cy="160" r="132" fill="none" stroke="rgba(195, 1, 33, 0.25)" stroke-width="2"></circle>
      <circle cx="160" cy="160" r="80" fill="none" stroke="rgba(195, 1, 33, 0.45)" stroke-width="2"></circle>
    `;
    ringFrame.appendChild(ringsSvg);

    const centerShield = document.createElement('div');
    centerShield.className = 'bp-r03-circle__center';
    centerShield.setAttribute('aria-hidden', 'true');
    centerShield.innerHTML = `
      <svg viewBox="0 0 40 44" width="64" height="72" aria-hidden="true">
        <path d="M20 2L4 9v11c0 10.2 6.8 19.6 16 22 9.2-2.4 16-11.8 16-22V9L20 2z" fill="#C30121"></path>
        <circle cx="20" cy="16.5" r="4" fill="#FFFFFF"></circle>
        <path d="M12.5 29c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"></path>
      </svg>
    `;
    ringFrame.appendChild(centerShield);

    const buildRing = (seats, ringClass, counterClass) => {
      const g = document.createElement('div');
      g.className = `bp-r03-orbit ${ringClass}`;
      seats.forEach((seat) => {
        const isJoined = joinedSeat === seat.num;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `bp-r03-node ${counterClass}${isJoined ? ' is-joined' : seat.open ? ' is-open' : ''}`;
        btn.style.left = `${(seat.x / 320) * 100}%`;
        btn.style.top = `${(seat.y / 320) * 100}%`;
        btn.setAttribute('aria-label', isJoined
          ? (bn ? 'আপনার সার্কেল অবস্থান' : 'Your circle spot')
          : seat.open
            ? `${t('circleSeatOpenLabel')} ${seat.num}`
            : `${t('circleSeatTakenLabel')} ${seat.num}`);

        if (isJoined && joinedPhoto) {
          const img = document.createElement('img');
          img.src = joinedPhoto;
          img.alt = '';
          img.className = 'bp-r03-node__photo';
          btn.appendChild(img);
        } else {
          btn.innerHTML = R03_ICONS.person;
        }
        btn.addEventListener('click', () => openSeatModal(seat, (num, photoUrl) => {
          joinedSeat = num;
          joinedPhoto = photoUrl;
          renderNodes();
        }));
        g.appendChild(btn);
      });
      return g;
    };

    ringFrame.append(
      buildRing(INNER_SEATS, 'bp-r03-orbit--inner', 'bp-r03-counter--ccw'),
      buildRing(OUTER_SEATS, 'bp-r03-orbit--outer', 'bp-r03-counter--cw')
    );
  }

  renderNodes();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      ringFrame.classList.toggle('is-paused', !visible || document.hidden);
    }, { threshold: 0.05 });
    io.observe(ringFrame);
  }
  document.addEventListener('visibilitychange', () => {
    ringFrame.classList.toggle('is-paused', document.hidden);
  });

  wrap.appendChild(ringFrame);
  return wrap;
}

function makeDropTitle(bn) {
  const h1 = document.createElement('h1');
  h1.id = 'r03-hero-title';
  h1.className = 'bp-r03-hero__title';
  h1.setAttribute('aria-label', bn ? 'থ্যালাসেমিয়া রক্তদাতা' : 'Thalassemia donor');
  if (bn) {
    h1.textContent = 'থ্যালাসেমিয়া রক্তদাতা';
    return h1;
  }
  // Exact Stitch signature red blood drop sitting atop the "i" in "Thalassemia donor"
  h1.innerHTML = `
    <span class="bp-r03-title-seg1">Thalassem</span><span class="bp-r03-drop-i" aria-hidden="true"><span class="bp-r03-drop-i__stem">i</span><svg viewBox="0 0 14 18" class="bp-r03-drop-i__drop" aria-hidden="true"><path d="M7 1 C7 1, 1.5 7.8, 1.5 11.5 C1.5 14.5, 3.9 16.8, 7 16.8 C10.1 16.8, 12.5 14.5, 12.5 11.5 C12.5 7.8, 7 1, 7 1 Z" fill="#C4001D"></path><path d="M4.2 11.6 C4.2 9.9, 5.1 8.1, 6.1 6.3" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" stroke-linecap="round"></path></svg></span><span class="bp-r03-title-seg2">a donor</span>
  `;
  return h1;
}

function renderThalassemia(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-thal');
  const bn = getLang() === 'bn';

  // 1) FULL-BLEED BLUSH-TO-ROSE HERO + 12-SEAT ROTATING DONOR CIRCLE
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r03-hero';
  heroBand.setAttribute('aria-labelledby', 'r03-hero-title');

  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r03-hero__inner';

  // Breadcrumb row inside hero tint
  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backBtn = document.createElement('a');
  backBtn.className = 'bp-breadcrumb__back bp-r03-back';
  backBtn.href = ROUTES.home;
  backBtn.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backBtn.innerHTML = R03_ICONS.back;

  const crumb = document.createElement('nav');
  crumb.className = 'bp-r03-crumb';
  crumb.setAttribute('aria-label', 'Breadcrumb');
  const cBlood = document.createElement('a');
  cBlood.className = 'bp-breadcrumb__link';
  cBlood.href = ROUTES.home;
  cBlood.textContent = bn ? 'রক্ত' : 'Blood';
  const s1 = document.createElement('span');
  s1.className = 'bp-breadcrumb__sep';
  s1.textContent = '/';
  const cGive = document.createElement('a');
  cGive.className = 'bp-breadcrumb__link';
  cGive.href = ROUTES.beADonor;
  cGive.textContent = bn ? 'রক্তদাতা হোন' : 'Become a donor';
  const s2 = document.createElement('span');
  s2.className = 'bp-breadcrumb__sep';
  s2.textContent = '/';
  const cCurr = document.createElement('span');
  cCurr.className = 'bp-breadcrumb__curr';
  cCurr.setAttribute('aria-current', 'page');
  cCurr.textContent = bn ? 'থ্যালাসেমিয়া রক্তদাতা' : 'Thalassemia donor';
  crumb.append(cBlood, s1, cGive, s2, cCurr);
  crumbRow.append(backBtn, crumb);

  // Split 6/6 hero grid
  const heroGrid = document.createElement('div');
  heroGrid.className = 'bp-r03-hero__grid';

  const heroLeft = document.createElement('div');
  heroLeft.className = 'bp-r03-hero__copy';
  const h1 = makeDropTitle(bn);
  const lead = document.createElement('p');
  lead.className = 'bp-r03-hero__lead';
  lead.textContent = bn
    ? 'গুরুতর থ্যালাসেমিয়ায় আক্রান্ত রোগীদের আজীবন প্রতি ২ থেকে ৫ সপ্তাহে নিরাপদ রক্ত প্রয়োজন।'
    : 'People with severe thalassemia need safe blood every 2 to 5 weeks, for life.';

  const actions = document.createElement('div');
  actions.className = 'bp-r03-hero__actions';
  actions.append(
    createButton({ label: bn ? 'এখনই শুরু করুন' : 'Start now', variant: 'primary', href: '#steps-heading' }),
    createButton({ label: bn ? 'কিভাবে কাজ করে' : 'How it works', variant: 'secondary', href: '#timeline-heading' })
  );

  const chipRow = document.createElement('div');
  chipRow.className = 'bp-r03-chips';
  [
    bn ? 'প্রতি ২ থেকে ৫ সপ্তাহে' : 'Every 2 to 5 weeks',
    bn ? 'একজন রোগীর জন্য ৬–৮ জন রক্তদাতা' : '6 to 8 donors per patient',
    bn ? 'যেকোনো সময় সরে আসতে পারবেন' : 'Leave anytime',
  ].forEach((txt) => {
    const c = document.createElement('span');
    c.className = 'bp-r03-chip';
    c.textContent = txt;
    chipRow.appendChild(c);
  });

  heroLeft.append(h1, lead, actions, chipRow);
  const circleWidget = createStitchDonorCircle();
  heroGrid.append(heroLeft, circleWidget);

  heroInner.append(crumbRow, heroGrid);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  // Main stacked content wrapper (64px gap matching Stitch)
  const contentStack = document.createElement('div');
  contentStack.className = 'bp-r03-stack';

  // 2) "YOUR STEPS" CARD (5-step pill strip + 2 large role cards + info line & Continue ->)
  const stepsCard = document.createElement('section');
  stepsCard.className = 'bp-r03-card';
  stepsCard.setAttribute('aria-labelledby', 'steps-heading');

  const stepsTitle = document.createElement('h2');
  stepsTitle.id = 'steps-heading';
  stepsTitle.className = 'bp-r03-section-title';
  stepsTitle.textContent = bn ? 'আপনার ধাপসমূহ' : 'Your steps';

  let activeStep = 0;
  let selectedMode = 'individual';
  let uploadedName = '';
  let unreadablePhoto = false;
  let resultKind = 'eligible';
  let joinSuccess = false;
  const detailsState = { group: 'B+', hb: '13.2', ferritin: '45', date: '2026-12-20' };

  const stepperOl = document.createElement('ol');
  stepperOl.className = 'bp-r03-stepper';
  const stageHost = document.createElement('div');
  stageHost.className = 'bp-r03-stage';

  const STEP_LABELS = bn
    ? ['ইমেইল যাচাই করুন', 'সর্বশেষ রক্তের রিপোর্ট আপলোড', 'আপনার তথ্য নিশ্চিত করুন', 'সর্বশেষ রক্তদানের তারিখ', 'স্বেচ্ছায় রক্তদানের সম্মতি']
    : ['Verify your email', 'Upload your latest blood report', 'Confirm your donor details', 'Add your last donation date', 'Give voluntary donor consent'];

  function renderStepper() {
    stepperOl.innerHTML = '';
    STEP_LABELS.forEach((lbl, idx) => {
      const li = document.createElement('li');
      const isActive = idx === activeStep;
      const isDone = idx < activeStep;
      const isLocked = idx > activeStep;
      li.className = `bp-r03-step-pill${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}${isLocked ? ' is-locked' : ''}`;
      if (isLocked) li.setAttribute('aria-disabled', 'true');

      const left = document.createElement('span');
      left.className = 'bp-r03-step-pill__left';
      const num = document.createElement('span');
      num.className = 'bp-r03-step-pill__num';
      num.textContent = isDone ? '✓' : String(idx + 1);
      const tx = document.createElement('span');
      tx.className = 'bp-r03-step-pill__lbl';
      tx.textContent = lbl;
      left.append(num, tx);
      li.appendChild(left);

      if (isLocked) {
        const lockEl = document.createElement('span');
        lockEl.className = 'bp-r03-step-pill__lock';
        lockEl.innerHTML = R03_ICONS.lock;
        li.appendChild(lockEl);
      } else {
        li.style.cursor = 'pointer';
        li.addEventListener('click', () => { activeStep = idx; renderStep(); });
      }
      stepperOl.appendChild(li);
    });
  }

  function makeFootRow(backIdx, nextText, onNext) {
    const foot = document.createElement('div');
    foot.className = 'bp-r03-step-foot';

    const info = document.createElement('p');
    info.className = 'bp-r03-info-line';
    info.innerHTML = `<span class="bp-r03-info-icon">${R03_ICONS.info}</span><span>${
      bn
        ? 'শুধু সক্রিয় রক্তদাতারা সাহায্য করার প্রস্তাব দিতে পারেন।'
        : 'Only active donors can offer help. If you are not an active donor, Offer to help stays off.'
    }</span>`;

    const btns = document.createElement('div');
    btns.className = 'bp-r03-foot-btns';
    if (backIdx !== null) {
      btns.appendChild(createButton({ label: bn ? '← পেছনে' : '← Back', variant: 'secondary', onClick: () => { activeStep = backIdx; renderStep(); } }));
    }
    if (nextText) {
      const nextBtn = createButton({ label: nextText, variant: 'primary', onClick: onNext });
      const arr = document.createElement('span');
      arr.className = 'bp-r03-btn-arr';
      arr.innerHTML = R03_ICONS.arrowRight;
      nextBtn.appendChild(arr);
      btns.appendChild(nextBtn);
    }
    foot.append(info, btns);
    return foot;
  }

  function buildRoleCard({ value, icon, titleText, line1, line2, selected }) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bp-r03-role-card${selected ? ' is-selected' : ''}`;
    btn.setAttribute('aria-pressed', String(selected));
    btn.dataset.roleValue = value;

    const left = document.createElement('span');
    left.className = 'bp-r03-role-card__left';
    const ic = document.createElement('span');
    ic.className = 'bp-r03-role-card__icon';
    ic.innerHTML = icon;
    const copy = document.createElement('span');
    copy.className = 'bp-r03-role-card__copy';
    const h = document.createElement('span');
    h.className = 'bp-r03-role-card__title';
    h.textContent = titleText;
    const l1 = document.createElement('span');
    l1.className = 'bp-r03-role-card__l1';
    l1.textContent = line1;
    const l2 = document.createElement('span');
    l2.className = 'bp-r03-role-card__l2';
    l2.textContent = line2;
    copy.append(h, l1, l2);
    left.append(ic, copy);

    const ring = document.createElement('span');
    ring.className = 'bp-r03-role-card__radio';
    ring.setAttribute('aria-hidden', 'true');
    if (selected) {
      const dot = document.createElement('span');
      dot.className = 'bp-r03-role-card__dot';
      ring.appendChild(dot);
    }
    btn.append(left, ring);
    return btn;
  }

  function renderStep() {
    renderStepper();
    stageHost.innerHTML = '';

    if (activeStep === 0) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'আপনি কীভাবে সাহায্য করবেন তা বেছে নিন' : 'Choose how you help';

      const roleGrid = document.createElement('div');
      roleGrid.className = 'bp-r03-role-grid';
      roleGrid.setAttribute('role', 'radiogroup');

      const cA = buildRoleCard({
        value: 'individual',
        icon: R03_ICONS.heartHand,
        titleText: bn ? 'থ্যালাসেমিয়া রক্তদাতা' : 'Thalassemia donor',
        line1: bn ? 'একক রক্ত সঞ্চালনের অনুরোধে সময়মতো সাহায্য করুন।' : 'Help when you are available for single transfusion requests.',
        line2: bn ? 'আপনার সময় ও ৯০ দিনের বিরতি অনুযায়ী সাড়া দিন।' : 'Respond only when your schedule and 90-day rest window allow.',
        selected: selectedMode === 'individual',
      });
      const cB = buildRoleCard({
        value: 'circle',
        icon: R03_ICONS.groups,
        titleText: bn ? 'ডোনার সার্কেলে যুক্ত হোন' : 'Join a Donor Circle',
        line1: bn ? 'একজন রোগীর জন্য ৬–৮ জন রক্তদাতা পালা করে রক্ত দেন।' : '6 to 8 donors take turns for one patient. Leave anytime.',
        line2: bn ? 'অন্যরা বিশ্রামে থাকলে নিরাপদে পালা নিন।' : 'Take turns safely while others rest.',
        selected: selectedMode === 'circle',
      });
      cA.addEventListener('click', () => { selectedMode = 'individual'; renderStep(); });
      cB.addEventListener('click', () => { selectedMode = 'circle'; renderStep(); });
      roleGrid.append(cA, cB);

      stageHost.append(h, roleGrid, makeFootRow(null, bn ? 'এগিয়ে যান' : 'Continue', () => { activeStep = 1; renderStep(); }));
      return;
    }

    if (activeStep === 1) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'রিপোর্ট আপলোড করুন (ছবি / PDF)' : 'Upload your latest blood report (Image / PDF)';
      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = 'image/*,.pdf';
      fileIn.hidden = true;
      const status = document.createElement('p');
      status.className = 'bp-card__body';
      status.textContent = uploadedName ? `✓ ${uploadedName}` : (bn ? 'কোনো ফাইল ডিভাইসের বাইরে পাঠানো হয় না (প্রিভিউ ফ্লো)।' : 'Files stay on your device during this UI preview.');
      fileIn.addEventListener('change', () => {
        const f = fileIn.files && fileIn.files[0];
        if (!f) return;
        uploadedName = f.name;
        unreadablePhoto = false;
        renderStep();
      });
      const btns = document.createElement('div');
      btns.className = 'bp-photo-picker-row';
      btns.append(
        createButton({ label: bn ? 'ফাইল বেছে নিন' : 'Choose report file', variant: 'primary', onClick: () => fileIn.click() }),
        createButton({ label: bn ? 'অস্পষ্ট ছবির অবস্থা দেখুন' : 'Preview unreadable photo', variant: 'secondary', onClick: () => { unreadablePhoto = true; renderStep(); } })
      );
      stageHost.append(h, btns, fileIn, status);
      if (unreadablePhoto) {
        stageHost.appendChild(createCallout({
          variant: 'warn',
          title: bn ? 'ছবিটি স্পষ্ট নয়' : 'Photo is unreadable',
          text: bn ? 'ভালো আলোতে রিপোর্টের চার কোণা সহ আবার স্পষ্ট ছবি তুলুন।' : 'Please retake a clear, well-lit photo showing all four corners and printed numbers.',
        }));
      }
      stageHost.appendChild(makeFootRow(0, bn ? 'তথ্য যাচাই করুন' : 'Check details', () => { activeStep = 2; renderStep(); }));
      return;
    }

    if (activeStep === 2) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'রিপোর্টের তথ্য নিশ্চিত করুন' : 'Confirm your donor details';
      const grid = document.createElement('div');
      grid.className = 'bp-r02-grid-2';
      const gF = createField({ id: 'thal-chk-group', label: bn ? 'রক্তের গ্রুপ' : 'Blood group', type: 'select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => ({ value: g, label: g })), value: detailsState.group });
      const hbF = createField({ id: 'thal-chk-hb', label: 'Hemoglobin (g/dL)', value: detailsState.hb });
      const ferF = createField({ id: 'thal-chk-fer', label: 'Ferritin (ng/mL)', value: detailsState.ferritin });
      const dF = createField({ id: 'thal-chk-date', label: bn ? 'রিপোর্টের তারিখ' : 'Report date', type: 'date', value: detailsState.date });
      gF.input.addEventListener('change', () => { detailsState.group = gF.input.value; });
      hbF.input.addEventListener('input', () => { detailsState.hb = hbF.input.value; });
      ferF.input.addEventListener('input', () => { detailsState.ferritin = ferF.input.value; });
      dF.input.addEventListener('change', () => { detailsState.date = dF.input.value; });
      grid.append(gF.el, hbF.el, ferF.el, dF.el);
      stageHost.append(h, grid, makeFootRow(1, bn ? 'ফলাফল দেখুন' : 'View result', () => {
        const hbNum = Number(detailsState.hb);
        resultKind = hbNum >= 12.5 ? 'eligible' : hbNum > 0 ? 'notyet' : 'unverified';
        activeStep = 3;
        renderStep();
      }));
      return;
    }

    if (activeStep === 3) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'যোগ্যতা যাচাইয়ের ফলাফল' : 'Screening result';
      const tabs = createSegmentedTabs({
        tabs: [
          { id: 'eligible', label: bn ? 'যোগ্য' : 'Eligible' },
          { id: 'notyet', label: bn ? 'এখনো নয়' : 'Not yet' },
          { id: 'unverified', label: bn ? 'যাচাই হয়নি' : 'Unverified' },
        ],
        activeId: resultKind,
        onChange: (id) => { resultKind = id; renderStep(); },
      });
      const copyMap = {
        eligible: { title: bn ? 'প্রাথমিকভাবে যোগ্য' : 'Result: Eligible (preview)', text: bn ? `Hb ${detailsState.hb} g/dL · চূড়ান্ত সিদ্ধান্ত হাসপাতালে ডাক্তারের স্ক্রিনিংয়ে হবে।` : `Hb ${detailsState.hb} g/dL meets baseline guidance. Final approval is always done by hospital screening.`, variant: 'info' },
        notyet: { title: bn ? 'এখনো উপযুক্ত নয়' : 'Result: Not yet', text: bn ? 'হিমোগ্লোবিন বা বিশ্রামের সময় পূরণ হয়নি। বিশ্রামের পর পুনরায় যাচাই করুন।' : 'Baseline hemoglobin or recovery rest is not met yet. Rest, hydrate, and recheck with your doctor.', variant: 'warn' },
        unverified: { title: bn ? 'তথ্য যাচাই প্রয়োজন' : 'Result: Unverified', text: bn ? 'পরিষ্কার রিপোর্ট বা হাসপাতালের পরীক্ষার মাধ্যমে তথ্য নিশ্চিত করুন।' : 'Report details could not be confirmed automatically. Please verify directly with the hospital lab.', variant: 'warn' },
      };
      const cur = copyMap[resultKind];
      stageHost.append(h, tabs, createCallout({ title: cur.title, text: cur.text, variant: cur.variant }));
      stageHost.appendChild(makeFootRow(2, bn ? 'যুক্ত হওয়ার ফর্ম' : 'Join form', () => { activeStep = 4; joinSuccess = false; renderStep(); }));
      return;
    }

    if (joinSuccess) {
      stageHost.append(
        createCallout({
          title: bn ? 'সার্কেলে যুক্ত হওয়ার আবেদন সফল (নমুনা)' : 'Joined care circle (preview success)',
          text: bn ? 'আপনার তথ্য ডেমো প্রিভিউতে সংরক্ষিত হয়েছে। লাইভ সমন্বয় BloodPulse অ্যাপে পাবেন।' : 'Your care circle preview is ready. Live patient coordination and reminders happen inside the BloodPulse App.',
        }),
        makeFootRow(0, bn ? 'শুরুতে ফিরুন' : 'Start over', () => { activeStep = 0; joinSuccess = false; renderStep(); })
      );
      return;
    }
    const h = document.createElement('h3');
    h.className = 'bp-r03-sub-title';
    h.textContent = bn ? 'স্বেচ্ছায় রক্তদানের সম্মতি ও যুক্ত হওয়ার ফর্ম' : 'Give voluntary donor consent';
    const grid = document.createElement('div');
    grid.className = 'bp-r02-grid-2';
    const jName = createField({ id: 'thal-join-name', label: bn ? 'আপনার নাম' : 'Full name', placeholder: bn ? 'আপনার নাম' : 'Your name' });
    const jDist = createField({ id: 'thal-join-dist', label: bn ? 'জেলা' : 'District', placeholder: 'Dhaka' });
    grid.append(jName.el, jDist.el);
    stageHost.append(h, grid, makeFootRow(3, bn ? 'নিশ্চিত করুন' : 'Confirm & finish', () => { joinSuccess = true; renderStep(); }));
  }

  renderStep();
  stepsCard.append(stepsTitle, stepperOl, stageHost);
  contentStack.appendChild(stepsCard);

  // 3) INTERACTIVE TIMELINE CARD ("When a patient needs blood")
  const timeCard = document.createElement('section');
  timeCard.className = 'bp-r03-card';
  timeCard.setAttribute('aria-labelledby', 'timeline-heading');

  const timeHead = document.createElement('div');
  timeHead.className = 'bp-r03-time-head';
  const thLeft = document.createElement('div');
  const thTitle = document.createElement('h2');
  thTitle.id = 'timeline-heading';
  thTitle.className = 'bp-r03-section-title';
  thTitle.textContent = bn ? 'রোগীর কখন রক্ত প্রয়োজন' : 'When a patient needs blood';
  const thSub = document.createElement('p');
  thSub.className = 'bp-r03-section-sub';
  thSub.textContent = bn ? 'ডোনার সার্কেল এই তারিখগুলো ভাগ করে নেয়' : 'Donor Circle shares these dates';
  thLeft.append(thTitle, thSub);
  const exBadge = document.createElement('span');
  exBadge.className = 'bp-r03-pill-badge';
  exBadge.textContent = bn ? 'উদাহরণ' : 'Example';
  timeHead.append(thLeft, exBadge);

  const timeTrack = document.createElement('div');
  timeTrack.className = 'bp-r03-timeline';
  const line = document.createElement('div');
  line.className = 'bp-r03-timeline__line';
  line.setAttribute('aria-hidden', 'true');
  timeTrack.appendChild(line);

  const timeGrid = document.createElement('div');
  timeGrid.className = 'bp-r03-timeline__grid';
  const DATES = [
    ['1', bn ? '১৮ ডিসে' : 'Dec 18', bn ? 'রক্তদাতা ১' : 'Donor 1'],
    ['2', bn ? '১২ জানু' : 'Jan 12', bn ? 'রক্তদাতা ২' : 'Donor 2'],
    ['3', bn ? '০৬ ফেব্রু' : 'Feb 06', bn ? 'রক্তদাতা ৩' : 'Donor 3'],
    ['4', bn ? '০৩ মার্চ' : 'Mar 03', bn ? 'রক্তদাতা ৪' : 'Donor 4'],
  ];
  let activeDateIdx = 0;
  const dateBtns = DATES.map(([num, date, donor], idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bp-r03-time-btn${idx === 0 ? ' is-active' : ''}`;
    btn.setAttribute('aria-pressed', String(idx === 0));
    const dot = document.createElement('span');
    dot.className = 'bp-r03-time-btn__dot';
    dot.textContent = num;
    const dEl = document.createElement('span');
    dEl.className = 'bp-r03-time-btn__date';
    dEl.textContent = date;
    const pEl = document.createElement('span');
    pEl.className = 'bp-r03-time-btn__donor';
    pEl.textContent = donor;
    btn.append(dot, dEl, pEl);
    btn.addEventListener('click', () => {
      activeDateIdx = idx;
      dateBtns.forEach((b, bi) => {
        b.classList.toggle('is-active', bi === activeDateIdx);
        b.setAttribute('aria-pressed', String(bi === activeDateIdx));
      });
    });
    timeGrid.appendChild(btn);
    return btn;
  });
  timeTrack.appendChild(timeGrid);
  timeCard.append(timeHead, timeTrack);
  contentStack.appendChild(timeCard);

  // 4) OPEN PATIENT LIST (3-column Stitch grid in DEMO_MODE; clean empty state in production)
  const listSec = document.createElement('section');
  listSec.className = 'bp-r03-list-sec';
  listSec.id = 'patients-list';
  listSec.setAttribute('aria-labelledby', 'patients-heading');

  const listHead = document.createElement('div');
  listHead.className = 'bp-r03-list-head';
  const lhLeft = document.createElement('div');
  lhLeft.className = 'bp-r03-list-head__left';
  const lTitle = document.createElement('h2');
  lTitle.id = 'patients-heading';
  lTitle.className = 'bp-r03-section-title';
  lTitle.textContent = bn ? 'রোগীদের তালিকা' : 'Open patient list';
  lhLeft.appendChild(lTitle);
  if (DEMO_MODE) {
    const sampleBadge = document.createElement('span');
    sampleBadge.className = 'bp-r03-pill-badge';
    sampleBadge.textContent = bn ? 'নমুনা' : 'Sample';
    lhLeft.appendChild(sampleBadge);
  }
  const openBtn = createButton({
    label: bn ? 'রোগীদের তালিকা দেখুন' : 'Open patient list',
    variant: 'secondary',
    onClick: () => openRequestPopup(openBtn),
  });
  openBtn.classList.add('bp-r03-outline-btn');
  const openArr = document.createElement('span');
  openArr.className = 'bp-r03-btn-arr';
  openArr.innerHTML = R03_ICONS.arrowRight;
  openBtn.appendChild(openArr);
  listHead.append(lhLeft, openBtn);
  listSec.appendChild(listHead);

  if (DEMO_MODE) {
    const pGrid = document.createElement('div');
    pGrid.className = 'bp-r03-patient-grid';
    DEMO_THALASSEMIA_PATIENTS.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'bp-r03-patient-card';

      const top = document.createElement('div');
      top.className = 'bp-r03-patient-card__top';
      const name = document.createElement('h3');
      name.className = 'bp-r03-patient-card__name';
      name.textContent = p.nickname;
      const bg = document.createElement('span');
      bg.className = 'bp-r03-bg-pill';
      bg.textContent = p.blood_group;
      top.append(name, bg);

      const meta = document.createElement('div');
      meta.className = 'bp-r03-patient-card__meta';
      const loc = document.createElement('p');
      loc.innerHTML = `<span class="bp-r03-meta-ic">${R03_ICONS.pin}</span><span>${p.district}</span>`;
      const cal = document.createElement('p');
      cal.innerHTML = `<span class="bp-r03-meta-ic">${R03_ICONS.calendar}</span><span>${bn ? 'পরবর্তী' : 'Next'}: ${p.next_transfusion}</span>`;
      meta.append(loc, cal);

      const contactBtn = document.createElement('button');
      contactBtn.type = 'button';
      contactBtn.className = 'bp-r03-contact-link';
      contactBtn.textContent = bn ? 'প্ল্যাটফর্মের মাধ্যমে যোগাযোগ করুন' : 'Contact through the platform';
      contactBtn.addEventListener('click', () => openRequestPopup(contactBtn));

      card.append(top, meta, contactBtn);
      pGrid.appendChild(card);
    });
    listSec.appendChild(pGrid);
  } else {
    listSec.appendChild(createEmptyState({ title: t('thalEmptyTitle'), body: t('thalEmptyBody') }));
  }

  contentStack.appendChild(listSec);
  main.appendChild(contentStack);
}

bootPage({ activeTab: 'blood', render: renderThalassemia });
