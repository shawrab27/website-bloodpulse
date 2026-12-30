/**
 * R03 Thalassemia donor page (thalassemia.html) — exact Stitch desktop/mobile screens:
 *  - Overview (default): blush-to-rose hero with red drop on "i", 12-seat rotating circle,
 *    interactive 5-step card (Role -> Upload/Unreadable -> Check details -> Result Eligible/Not yet/Unverified -> Join),
 *    4-date timeline, and 3-column Open patient list (DEMO_MODE only).
 *  - Standalone Donor Circle (?view=circle): "Step 4 of 5" hero, 440px 8-seat circle (6 taken + 2 open),
 *    right "Circle details" card (Rafi, 9 years · Dhaka · B+), and pixel-matched popups:
 *    Taken donor popup, Empty seat popup, Join form popup, and Join success popup.
 */
import { DEMO_MODE, DEMO_THALASSEMIA_PATIENTS } from '../demo/demoData.js';
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createButton } from '../shared/Button.js';
import { openRequestPopup } from '../shared/requestPopup.js';
import { getLang, t } from '../shared/i18n.js';
import { createEmptyState } from '../shared/ui.js';

const R03_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  person: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.6" fill="currentColor" stroke="none"/></svg>',
  heartHand: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11s-3-2-3-4a1.8 1.8 0 0 1 3-1.3A1.8 1.8 0 0 1 15 7c0 2-3 4-3 4z"/><path d="M4 15l3-1h4a2 2 0 0 1 0 4H8"/><path d="M11 18l6-1.5a2 2 0 0 0 1-3.4l-2.5.8"/></svg>',
  groups: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9" r="2.4"/><path d="M15.5 14a4.2 4.2 0 0 1 5 4.2"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.5v3M16 3.5v3M3.5 9.5h17"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h4"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M12 18v-6M9.5 14.5L12 12l2.5 2.5"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><circle cx="12" cy="14" r="3.5"/></svg>',
  drop: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8C12 2.8 5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.8 12 2.8z"/></svg>',
  science: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 16h9"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5.1"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L2.8 19.5h18.4L12 3.5z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8L4.5 6v5.8c0 4.9 3.2 8.9 7.5 10.4 4.3-1.5 7.5-5.5 7.5-10.4V6L12 2.8z"/><path d="M9 12.2l2.1 2.1 4-4.2"/></svg>',
  compass: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
  help: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.5 2.5 0 0 1 5 .4c0 1.7-2.5 2-2.5 3.6"/><circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none"/></svg>',
  med: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M12 10.5v6M9 13.5h6"/></svg>',
  minus: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};

// Exact Stitch 12-seat concentric donor circle for the Overview hero
const INNER_SEATS = [
  { num: 1, x: 160, y: 80, open: false, name: 'Tariq', group: 'B+', district: 'Dhaka', nextTurn: '04 Jan 2027' },
  { num: 2, x: 240, y: 160, open: false, name: 'Nusrat', group: 'B+', district: 'Dhaka', nextTurn: '25 Jan 2027' },
  { num: 3, x: 160, y: 240, open: false, name: 'Samira', group: 'O+', district: 'Dhaka', nextTurn: '16 Feb 2027' },
  { num: 4, x: 80, y: 160, open: true, nextTurn: '02 Mar 2027' },
];
const OUTER_SEATS = [
  { num: 5, x: 160, y: 28, open: false, name: 'Fahim', group: 'B+', district: 'Narayanganj', nextTurn: '18 Mar 2027' },
  { num: 6, x: 252, y: 68, open: true, nextTurn: '08 Apr 2027' },
  { num: 7, x: 292, y: 160, open: false, name: 'Mina', group: 'B+', district: 'Dhaka', nextTurn: '29 Apr 2027' },
  { num: 8, x: 252, y: 252, open: false, name: 'Rashed', group: 'O+', district: 'Gazipur', nextTurn: '20 May 2027' },
  { num: 9, x: 160, y: 292, open: false, name: 'Farhana', group: 'B+', district: 'Dhaka', nextTurn: '10 Jun 2027' },
  { num: 10, x: 68, y: 252, open: false, name: 'Sajid', group: 'B+', district: 'Savar', nextTurn: '01 Jul 2027' },
  { num: 11, x: 28, y: 160, open: false, name: 'Tania', group: 'O+', district: 'Dhaka', nextTurn: '22 Jul 2027' },
  { num: 12, x: 68, y: 68, open: false, name: 'Karim', group: 'B+', district: 'Dhaka', nextTurn: '12 Aug 2027' },
];

// Exact Stitch 8-seat Donor Circle (?view=circle): 6 taken + 2 open
const CIRCLE_PAGE_SEATS = [
  { num: 1, x: 220, y: 88, open: false, name: 'Tariq', group: 'B+', district: 'Dhaka', nextTurn: '22 Dec 2026' },
  { num: 2, x: 352, y: 220, open: false, name: 'Nusrat', group: 'B+', district: 'Dhaka', nextTurn: '16 Jan 2027' },
  { num: 3, x: 220, y: 352, open: false, name: 'Samira', group: 'O+', district: 'Dhaka', nextTurn: '16 Feb 2027' },
  { num: 4, x: 88, y: 220, open: false, name: 'Fahim', group: 'B+', district: 'Dhaka', nextTurn: '12 Mar 2027' },
  { num: 5, x: 368, y: 72, open: true, nextTurn: '02 Mar 2027' },
  { num: 6, x: 368, y: 368, open: false, name: 'Rashed', group: 'O+', district: 'Gazipur', nextTurn: '06 Apr 2027' },
  { num: 7, x: 72, y: 368, open: false, name: 'Farhana', group: 'B+', district: 'Dhaka', nextTurn: '28 Apr 2027' },
  { num: 8, x: 72, y: 72, open: true, nextTurn: '18 May 2027' },
];

function closeActiveModal() {
  document.querySelector('.bp-r03-modal-backdrop')?.remove();
}

function createModalShell(labelId, maxWidth = '460px') {
  closeActiveModal();
  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop bp-r03-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', labelId);

  const card = document.createElement('section');
  card.className = 'bp-r03-modal-card';
  card.style.maxWidth = maxWidth;

  const onKey = (ev) => {
    if (ev.key === 'Escape') close();
  };
  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
  };
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) close();
  });
  document.addEventListener('keydown', onKey);

  backdrop.appendChild(card);
  document.body.appendChild(backdrop);
  return { backdrop, card, close };
}

function makeCloseBtn(bn, close) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'bp-r03-modal-close';
  btn.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  btn.innerHTML = R03_ICONS.close;
  btn.addEventListener('click', close);
  return btn;
}

/** Exact Stitch "Join this Donor Circle" form popup -> "You are in" success popup */
function openJoinCircleModal(seat, onJoined) {
  const bn = getLang() === 'bn';
  const { card, close } = createModalShell('bp-join-modal-title', '500px');

  const head = document.createElement('div');
  head.className = 'bp-r03-modal-head';
  const title = document.createElement('h2');
  title.id = 'bp-join-modal-title';
  title.className = 'bp-r03-modal-grad-title';
  title.textContent = bn ? 'এই ডোনার সার্কেলে যুক্ত হোন' : 'Join this Donor Circle';
  head.append(title, makeCloseBtn(bn, close));

  const form = document.createElement('form');
  form.className = 'bp-r03-modal-form';
  form.addEventListener('submit', (ev) => ev.preventDefault());

  const emailWrap = document.createElement('div');
  emailWrap.className = 'bp-flow-field';
  const emailLbl = document.createElement('label');
  emailLbl.className = 'bp-flow-label';
  emailLbl.htmlFor = 'bp-circle-email';
  emailLbl.textContent = bn ? 'ইমেইল' : 'Email';

  const emailRow = document.createElement('div');
  emailRow.className = 'bp-r03-email-row';
  const emailIn = document.createElement('input');
  emailIn.id = 'bp-circle-email';
  emailIn.type = 'email';
  emailIn.className = 'bp-flow-input';
  emailIn.value = 'nadia.rahman@example.com';

  const verifyBtn = document.createElement('button');
  verifyBtn.type = 'button';
  verifyBtn.className = 'bp-r03-verify-btn';
  verifyBtn.textContent = bn ? 'ইমেইল যাচাই' : 'Verify email';
  verifyBtn.addEventListener('click', () => {
    verifyBtn.textContent = bn ? 'যাচাইকৃত ✓' : 'Verified ✓';
    verifyBtn.classList.add('is-verified');
  });
  emailRow.append(emailIn, verifyBtn);
  emailWrap.append(emailLbl, emailRow);

  const agreeLbl = document.createElement('label');
  agreeLbl.className = 'bp-flow-check-card';
  const agreeCb = document.createElement('input');
  agreeCb.type = 'checkbox';
  agreeCb.checked = true;
  const agreeTxt = document.createElement('span');
  agreeTxt.textContent = bn
    ? 'আমি আমার পালায় রক্ত দিতে সম্মত এবং যেকোনো সময় সরে আসতে পারব'
    : 'I agree to donate on my turn and I can leave anytime';
  agreeLbl.append(agreeCb, agreeTxt);

  const submitBtn = createButton({
    label: bn ? 'সার্কেলে যুক্ত হোন' : 'Join circle',
    variant: 'primary',
    onClick: () => {
      if (!agreeCb.checked) return;
      if (typeof onJoined === 'function') onJoined(seat.num);
      close();
      openJoinSuccessModal(seat);
    },
  });
  submitBtn.classList.add('bp-r03-modal-fullbtn');
  const arr = document.createElement('span');
  arr.className = 'bp-r03-btn-arr';
  arr.innerHTML = R03_ICONS.arrowRight;
  submitBtn.appendChild(arr);

  form.append(emailWrap, agreeLbl, submitBtn);
  card.append(head, form);
  emailIn.focus();
}

/** Exact Stitch "You are in" success popup (soft blue per brand rule) */
function openJoinSuccessModal(seat) {
  const bn = getLang() === 'bn';
  const { card, close } = createModalShell('bp-join-ok-title', '460px');
  card.classList.add('is-centered');

  const iconCircle = document.createElement('span');
  iconCircle.className = 'bp-flow-success-circle';
  iconCircle.innerHTML = R03_ICONS.checkCircle;

  const title = document.createElement('h2');
  title.id = 'bp-join-ok-title';
  title.className = 'bp-r03-modal-grad-title';
  title.textContent = bn ? 'আপনি যুক্ত হয়েছেন' : 'You are in';

  const rows = document.createElement('div');
  rows.className = 'bp-r03-kv-box';
  [
    [bn ? 'আসন নম্বর' : 'Seat number', bn ? `আসন ${seat.num}` : `Seat ${seat.num}`, false],
    [bn ? 'প্রথম পালা' : 'First turn', seat.nextTurn || '02 Mar 2027', true],
  ].forEach(([k, v, isAccent]) => {
    const r = document.createElement('div');
    r.className = 'bp-r03-kv-row';
    const kl = document.createElement('span');
    kl.textContent = k;
    const vl = document.createElement('strong');
    vl.textContent = v;
    if (isAccent) vl.classList.add('is-accent');
    r.append(kl, vl);
    rows.appendChild(r);
  });

  const actions = document.createElement('div');
  actions.className = 'bp-r03-modal-stack';
  const profBtn = createButton({
    label: bn ? 'আমার প্রোফাইলে যান' : 'Go to my profile',
    variant: 'primary',
    href: ROUTES.profile,
  });
  profBtn.classList.add('bp-r03-modal-fullbtn');
  const arr = document.createElement('span');
  arr.className = 'bp-r03-btn-arr';
  arr.innerHTML = R03_ICONS.arrowRight;
  profBtn.appendChild(arr);

  const doneBtn = createButton({
    label: bn ? 'সম্পন্ন' : 'Done',
    variant: 'secondary',
    onClick: close,
  });
  doneBtn.classList.add('bp-r03-modal-fullbtn');

  actions.append(profBtn, doneBtn);
  card.append(iconCircle, title, rows, actions);
  doneBtn.focus();
}

/** Exact Stitch Taken Donor popup & Empty Seat popup */
function openSeatModal(seat, onMockJoin) {
  const bn = getLang() === 'bn';
  if (seat.open) {
    const { card, close } = createModalShell('bp-empty-seat-title', '460px');

    const head = document.createElement('div');
    head.className = 'bp-r03-modal-head';
    const left = document.createElement('div');
    left.className = 'bp-r03-modal-identity';
    const addBadge = document.createElement('span');
    addBadge.className = 'bp-r03-seat-badge is-open';
    addBadge.innerHTML = R03_ICONS.plus;
    const title = document.createElement('h2');
    title.id = 'bp-empty-seat-title';
    title.className = 'bp-r03-modal-title';
    title.textContent = bn ? `আসন ${seat.num} খালি আছে` : `Seat ${seat.num} is open`;
    left.append(addBadge, title);
    head.append(left, makeCloseBtn(bn, close));

    const body = document.createElement('p');
    body.className = 'bp-r03-modal-body';
    body.textContent = bn
      ? 'একজন রোগীকে নিরাপদ রাখতে প্রতি ২ থেকে ৫ সপ্তাহে নির্ধারিত পালায় রক্ত দিন।'
      : 'Donate on a fixed turn every 2 to 5 weeks to help keep one patient safe.';

    const row = document.createElement('div');
    row.className = 'bp-r03-kv-box';
    const r = document.createElement('div');
    r.className = 'bp-r03-kv-row';
    const kl = document.createElement('span');
    kl.textContent = bn ? 'পরবর্তী পালা' : 'Next turn';
    const vl = document.createElement('strong');
    vl.className = 'is-accent';
    vl.textContent = seat.nextTurn || '02 Mar 2027';
    r.append(kl, vl);
    row.appendChild(r);

    const actions = document.createElement('div');
    actions.className = 'bp-r03-modal-stack';
    const takeBtn = createButton({
      label: bn ? 'এই আসনটি নিন' : 'Take this seat',
      variant: 'primary',
      onClick: () => {
        close();
        openJoinCircleModal(seat, (num) => {
          if (typeof onMockJoin === 'function') onMockJoin(num, null);
        });
      },
    });
    takeBtn.classList.add('bp-r03-modal-fullbtn');
    const arr = document.createElement('span');
    arr.className = 'bp-r03-btn-arr';
    arr.innerHTML = R03_ICONS.arrowRight;
    takeBtn.appendChild(arr);

    const closeBtn = createButton({
      label: bn ? 'বন্ধ করুন' : 'Close',
      variant: 'secondary',
      onClick: close,
    });
    closeBtn.classList.add('bp-r03-modal-fullbtn');
    actions.append(takeBtn, closeBtn);
    card.append(head, body, row, actions);
    takeBtn.focus();
    return;
  }

  // Taken donor popup matching r03-donorpopup.html
  const { card, close } = createModalShell('bp-donor-popup-name', '460px');

  const head = document.createElement('div');
  head.className = 'bp-r03-modal-head';
  const left = document.createElement('div');
  left.className = 'bp-r03-modal-identity';
  const av = document.createElement('span');
  av.className = 'bp-r03-seat-badge is-taken';
  av.innerHTML = R03_ICONS.person;
  const info = document.createElement('div');
  info.className = 'bp-r03-modal-namecol';
  const nameRow = document.createElement('div');
  nameRow.className = 'bp-r03-modal-namerow';
  const name = document.createElement('h2');
  name.id = 'bp-donor-popup-name';
  name.className = 'bp-r03-modal-title';
  name.textContent = seat.name || (bn ? `সদস্য ${seat.num}` : `Member ${seat.num}`);
  const bg = document.createElement('span');
  bg.className = 'bp-r03-bg-pill';
  bg.textContent = seat.group || 'B+';
  nameRow.append(name, bg);
  const loc = document.createElement('p');
  loc.className = 'bp-r03-modal-loc';
  loc.textContent = seat.district || 'Dhaka';
  info.append(nameRow, loc);
  left.append(av, info);
  head.append(left, makeCloseBtn(bn, close));

  const kv = document.createElement('div');
  kv.className = 'bp-r03-kv-box';
  [
    [bn ? 'আসন নম্বর' : 'Seat number', bn ? `আসন ${seat.num}` : `Seat ${seat.num}`, false],
    [bn ? 'পরবর্তী পালা' : 'Next turn', seat.nextTurn || '16 Feb 2027', true],
  ].forEach(([k, v, isAccent]) => {
    const r = document.createElement('div');
    r.className = 'bp-r03-kv-row';
    const kl = document.createElement('span');
    kl.textContent = k;
    const vl = document.createElement('strong');
    vl.textContent = v;
    if (isAccent) vl.classList.add('is-accent');
    r.append(kl, vl);
    kv.appendChild(r);
  });

  const closeBtn = createButton({
    label: bn ? 'বন্ধ করুন' : 'Close',
    variant: 'primary',
    onClick: close,
  });
  closeBtn.classList.add('bp-r03-modal-fullbtn');
  card.append(head, kv, closeBtn);
  closeBtn.focus();
}

function makeDropTitle(textBefore, textAfter, bn, id) {
  const h1 = document.createElement('h1');
  h1.id = id;
  h1.className = 'bp-r03-hero__title';
  if (bn) {
    h1.textContent = `${textBefore}${textAfter}`;
    return h1;
  }
  h1.setAttribute('aria-label', `${textBefore}i${textAfter}`);
  const s1 = document.createElement('span');
  s1.className = 'bp-r03-title-seg1';
  s1.textContent = textBefore;
  const di = document.createElement('span');
  di.className = 'bp-r03-drop-i';
  di.setAttribute('aria-hidden', 'true');
  di.innerHTML = '<span class="bp-r03-drop-i__stem">i</span><svg viewBox="0 0 14 18" class="bp-r03-drop-i__drop" aria-hidden="true"><path d="M7 1 C7 1, 1.5 7.8, 1.5 11.5 C1.5 14.5, 3.9 16.8, 7 16.8 C10.1 16.8, 12.5 14.5, 12.5 11.5 C12.5 7.8, 7 1, 7 1 Z" fill="#C4001D"></path><path d="M4.2 11.6 C4.2 9.9, 5.1 8.1, 6.1 6.3" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" stroke-linecap="round"></path></svg>';
  const s2 = document.createElement('span');
  s2.className = 'bp-r03-title-seg2';
  s2.textContent = textAfter;
  h1.append(s1, di, s2);
  return h1;
}

function makeMiniStepper(activeStep, totalSteps, bn) {
  const box = document.createElement('div');
  box.className = 'bp-flow-mini-stepper';
  const row = document.createElement('div');
  row.className = 'bp-flow-mini-stepper__row';
  for (let i = 1; i <= totalSteps; i += 1) {
    if (i > 1) {
      const bar = document.createElement('span');
      bar.className = `bp-flow-mini-stepper__bar${i <= activeStep ? ' is-done' : ''}`;
      row.appendChild(bar);
    }
    const dot = document.createElement('span');
    if (i < activeStep) {
      dot.className = 'bp-flow-mini-stepper__dot is-done';
      dot.innerHTML = R03_ICONS.check;
    } else if (i === activeStep) {
      dot.className = 'bp-flow-mini-stepper__dot is-active';
      dot.textContent = String(i);
    } else {
      dot.className = 'bp-flow-mini-stepper__dot';
      dot.textContent = String(i);
    }
    row.appendChild(dot);
  }
  const cap = document.createElement('span');
  cap.className = 'bp-flow-mini-stepper__cap';
  cap.textContent = bn ? `ধাপ ${activeStep} / ${totalSteps}` : `Step ${activeStep} of ${totalSteps}`;
  box.append(row, cap);
  return box;
}

function createStitchDonorCircle() {
  const bn = getLang() === 'bn';
  const wrap = document.createElement('div');
  wrap.className = 'bp-r03-circle-wrap';
  wrap.setAttribute('aria-label', t('thalCircleAria'));

  let joinedSeat = null;
  const ringFrame = document.createElement('div');
  ringFrame.className = 'bp-r03-circle';

  function renderNodes() {
    ringFrame.innerHTML = '';
    const ringsSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ringsSvg.setAttribute('viewBox', '0 0 320 320');
    ringsSvg.setAttribute('aria-hidden', 'true');
    ringsSvg.className.baseVal = 'bp-r03-circle__rings';
    ringsSvg.innerHTML = '<circle cx="160" cy="160" r="132" fill="none" stroke="rgba(195,1,33,0.25)" stroke-width="2"></circle><circle cx="160" cy="160" r="80" fill="none" stroke="rgba(195,1,33,0.45)" stroke-width="2"></circle>';
    ringFrame.appendChild(ringsSvg);

    const centerShield = document.createElement('div');
    centerShield.className = 'bp-r03-circle__center';
    centerShield.setAttribute('aria-hidden', 'true');
    centerShield.innerHTML = '<svg viewBox="0 0 40 44" width="64" height="72" aria-hidden="true"><path d="M20 2L4 9v11c0 10.2 6.8 19.6 16 22 9.2-2.4 16-11.8 16-22V9L20 2z" fill="#C30121"></path><circle cx="20" cy="16.5" r="4" fill="#FFFFFF"></circle><path d="M12.5 29c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"></path></svg>';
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
          ? (bn ? 'আপনার আসন' : 'Your seat')
          : seat.open
            ? `${t('circleSeatOpenLabel')} ${seat.num}`
            : `${t('circleSeatTakenLabel')} ${seat.num}`);
        btn.innerHTML = seat.open && !isJoined ? R03_ICONS.plus : R03_ICONS.person;
        btn.addEventListener('click', () => openSeatModal(seat, (num) => {
          joinedSeat = num;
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
      ringFrame.classList.toggle('is-paused', !entries.some((e) => e.isIntersecting) || document.hidden);
    }, { threshold: 0.05 });
    io.observe(ringFrame);
  }
  document.addEventListener('visibilitychange', () => {
    ringFrame.classList.toggle('is-paused', document.hidden);
  });
  wrap.appendChild(ringFrame);
  return wrap;
}

/** Standalone ?view=circle screen matching r03-circle.html, r03-donorpopup.html, r03-emptyseat.html */
function renderDonorCircleView(main) {
  const bn = getLang() === 'bn';
  let joinedSeat = null;

  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r03-hero bp-r03-hero--compact';
  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r03-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backBtn = document.createElement('a');
  backBtn.className = 'bp-breadcrumb__back bp-r03-back';
  backBtn.href = './thalassemia.html';
  backBtn.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backBtn.innerHTML = R03_ICONS.back;
  const crumb = document.createElement('nav');
  crumb.className = 'bp-r03-crumb';
  crumb.setAttribute('aria-label', 'Breadcrumb');
  [
    [ROUTES.home, bn ? 'রক্ত' : 'Blood'],
    [ROUTES.beADonor, bn ? 'রক্তদাতা হোন' : 'Become a donor'],
    ['./thalassemia.html', bn ? 'থ্যালাসেমিয়া রক্তদাতা' : 'Thalassemia donor'],
  ].forEach(([href, txt]) => {
    const a = document.createElement('a');
    a.className = 'bp-breadcrumb__link';
    a.href = href;
    a.textContent = txt;
    const sep = document.createElement('span');
    sep.className = 'bp-breadcrumb__sep';
    sep.textContent = '/';
    crumb.append(a, sep);
  });
  const curr = document.createElement('span');
  curr.className = 'bp-breadcrumb__curr';
  curr.setAttribute('aria-current', 'page');
  curr.textContent = bn ? 'ডোনার সার্কেল' : 'Donor Circle';
  crumb.appendChild(curr);
  crumbRow.append(backBtn, crumb);

  const heroRow = document.createElement('div');
  heroRow.className = 'bp-flow-hero-row';
  const copy = document.createElement('div');
  copy.className = 'bp-r03-hero__copy';
  const stepTag = document.createElement('span');
  stepTag.className = 'bp-flow-step-eyebrow';
  stepTag.textContent = bn ? 'ধাপ ৪ / ৫' : 'Step 4 of 5';
  const h1 = makeDropTitle('Your Donor C', 'rcle', bn, 'r03-circle-title');
  if (bn) h1.textContent = 'আপনার ডোনার সার্কেল';
  const lead = document.createElement('p');
  lead.className = 'bp-r03-hero__lead';
  lead.textContent = bn
    ? 'রক্তদাতাদের একটি ছোট দল যারা একসাথে একজন রোগীকে সহায়তা করেন।'
    : 'A small group of donors who support one patient together.';
  copy.append(stepTag, h1, lead);
  heroRow.append(copy, makeMiniStepper(4, 5, bn));
  heroInner.append(crumbRow, heroRow);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  const stack = document.createElement('div');
  stack.className = 'bp-r03-stack';

  const card = document.createElement('section');
  card.className = 'bp-r03-card';

  const grid = document.createElement('div');
  grid.className = 'bp-flow-grid-7-5';

  // Left: 440px radial stage with 8 clickable seats
  const stagePane = document.createElement('div');
  stagePane.className = 'bp-r03-circle-stage';

  const circleBox = document.createElement('div');
  circleBox.className = 'bp-r03-big-circle';

  const filledEl = document.createElement('dd');
  filledEl.className = 'bp-r03-dl-val';

  function renderBigCircle() {
    circleBox.innerHTML = '';
    const rOuter = document.createElement('div');
    rOuter.className = 'bp-r03-big-ring is-outer';
    const rInner = document.createElement('div');
    rInner.className = 'bp-r03-big-ring is-inner';
    const center = document.createElement('div');
    center.className = 'bp-r03-big-center';
    center.innerHTML = '<svg viewBox="0 0 96 104" width="96" height="104" aria-hidden="true"><path d="M48 4L10 19V49C10 73.2 26.2 94.8 48 101C69.8 94.8 86 73.2 86 49V19L48 4Z" fill="#FFEDEB" stroke="#C30121" stroke-width="3" stroke-linejoin="round"></path></svg><span class="bp-r03-big-center__av"><svg viewBox="0 0 24 24" width="28" height="28" fill="#C30121" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0z"/></svg></span>';
    circleBox.append(rOuter, rInner, center);

    CIRCLE_PAGE_SEATS.forEach((seat) => {
      const isJoined = joinedSeat === seat.num;
      const isOpen = seat.open && !isJoined;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bp-r03-big-seat${isOpen ? ' is-open' : ''}${isJoined ? ' is-joined' : ''}`;
      btn.style.left = `${(seat.x / 440) * 100}%`;
      btn.style.top = `${(seat.y / 440) * 100}%`;
      btn.setAttribute('aria-label', isJoined
        ? (bn ? `আপনার আসন ${seat.num}` : `Your seat ${seat.num}`)
        : isOpen
          ? (bn ? `খালি আসন ${seat.num}` : `Open seat ${seat.num}`)
          : `${seat.name} — ${bn ? 'আসন' : 'Seat'} ${seat.num}`);
      btn.innerHTML = isOpen ? R03_ICONS.plus : R03_ICONS.person;
      btn.addEventListener('click', () => openSeatModal(seat, (num) => {
        joinedSeat = num;
        renderBigCircle();
      }));
      circleBox.appendChild(btn);
    });
    const filled = 6 + (joinedSeat ? 1 : 0);
    filledEl.textContent = bn ? `৮ এর মধ্যে ${filled}` : `${filled} of 8`;
  }

  renderBigCircle();

  const legend = document.createElement('div');
  legend.className = 'bp-r03-circle-legend';
  legend.innerHTML = `<span class="bp-r03-legend-item"><span class="bp-r03-leg-dot is-taken"></span><span>${bn ? 'গৃহীত আসন' : 'Taken seat'}</span></span><span class="bp-r03-legend-item"><span class="bp-r03-leg-dot is-open"></span><span>${bn ? 'খালি আসন' : 'Open seat'}</span></span>`;
  stagePane.append(circleBox, legend);

  // Right: "Circle details" card
  const aside = document.createElement('aside');
  aside.className = 'bp-flow-aside-card';

  const topGroup = document.createElement('div');
  topGroup.className = 'bp-flow-col-gap';
  const aHead = document.createElement('div');
  aHead.className = 'bp-flow-between';
  const aTitle = document.createElement('h2');
  aTitle.className = 'bp-r03-sub-title';
  aTitle.textContent = bn ? 'সার্কেলের বিবরণ' : 'Circle details';
  const samplePill = document.createElement('span');
  samplePill.className = 'bp-r03-pill-badge';
  samplePill.textContent = bn ? 'নমুনা' : 'Sample';
  aHead.append(aTitle, samplePill);

  const patBox = document.createElement('div');
  patBox.className = 'bp-r03-patient-banner';
  const patCopy = document.createElement('div');
  const patName = document.createElement('strong');
  patName.textContent = bn ? 'রাফি, ৯ বছর' : 'Rafi, 9 years';
  const patLoc = document.createElement('span');
  patLoc.textContent = bn ? 'ঢাকা' : 'Dhaka';
  patCopy.append(patName, patLoc);
  const patBg = document.createElement('span');
  patBg.className = 'bp-r03-bg-pill is-lg';
  patBg.textContent = 'B+';
  patBox.append(patCopy, patBg);

  const dl = document.createElement('dl');
  dl.className = 'bp-r03-dl';
  const row1 = document.createElement('div');
  row1.className = 'bp-r03-dl-row';
  const dt1 = document.createElement('dt');
  dt1.textContent = bn ? 'পরবর্তী রক্তদানের তারিখ' : 'Next donation date';
  const dd1 = document.createElement('dd');
  dd1.className = 'bp-r03-dl-val';
  dd1.textContent = '22 Dec 2026';
  row1.append(dt1, dd1);

  const row2 = document.createElement('div');
  row2.className = 'bp-r03-dl-row';
  const dt2 = document.createElement('dt');
  dt2.textContent = bn ? 'পূরণকৃত আসন' : 'Seats filled';
  row2.append(dt2, filledEl);

  const row3 = document.createElement('div');
  row3.className = 'bp-r03-dl-row';
  const dt3 = document.createElement('dt');
  dt3.textContent = bn ? 'সময়সূচি' : 'Schedule';
  const dd3 = document.createElement('dd');
  dd3.className = 'bp-r03-dl-val';
  dd3.textContent = bn ? 'প্রতি ২ থেকে ৫ সপ্তাহে' : 'Every 2 to 5 weeks';
  row3.append(dt3, dd3);

  dl.append(row1, row2, row3);
  topGroup.append(aHead, patBox, dl);

  const btnGroup = document.createElement('div');
  btnGroup.className = 'bp-r03-modal-stack bp-flow-divider-top';
  const takeBtn = createButton({
    label: bn ? 'একটি আসন নিন' : 'Take a seat',
    variant: 'primary',
    onClick: () => openJoinCircleModal(CIRCLE_PAGE_SEATS[4], (num) => {
      joinedSeat = num;
      renderBigCircle();
    }),
  });
  takeBtn.classList.add('bp-r03-modal-fullbtn');
  const arr = document.createElement('span');
  arr.className = 'bp-r03-btn-arr';
  arr.innerHTML = R03_ICONS.arrowRight;
  takeBtn.appendChild(arr);

  const backRes = createButton({
    label: bn ? 'ফলাফলে ফিরুন' : 'Back to result',
    variant: 'secondary',
    href: './thalassemia.html#steps-heading',
  });
  backRes.classList.add('bp-r03-modal-fullbtn');
  btnGroup.append(takeBtn, backRes);
  aside.append(topGroup, btnGroup);

  grid.append(stagePane, aside);
  card.appendChild(grid);
  stack.appendChild(card);
  main.appendChild(stack);
}

function renderThalassemia(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-thal');
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'circle') {
    renderDonorCircleView(main);
    return;
  }

  const bn = getLang() === 'bn';

  // 1) FULL-BLEED BLUSH-TO-ROSE HERO + 12-SEAT ROTATING DONOR CIRCLE
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r03-hero';
  heroBand.setAttribute('aria-labelledby', 'r03-hero-title');

  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r03-hero__inner';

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

  const heroGrid = document.createElement('div');
  heroGrid.className = 'bp-r03-hero__grid';

  const heroLeft = document.createElement('div');
  heroLeft.className = 'bp-r03-hero__copy';
  const h1 = makeDropTitle('Thalassem', 'a donor', bn, 'r03-hero-title');
  if (bn) h1.textContent = 'থ্যালাসেমিয়া রক্তদাতা';
  const lead = document.createElement('p');
  lead.className = 'bp-r03-hero__lead';
  lead.textContent = bn
    ? 'গুরুতর থ্যালাসেমিয়ায় আক্রান্ত রোগীদের আজীবন প্রতি ২ থেকে ৫ সপ্তাহে নিরাপদ রক্ত প্রয়োজন।'
    : 'People with severe thalassemia need safe blood every 2 to 5 weeks, for life.';

  const actions = document.createElement('div');
  actions.className = 'bp-r03-hero__actions';
  actions.append(
    createButton({ label: bn ? 'এখনই শুরু করুন' : 'Start now', variant: 'primary', href: '#steps-heading' }),
    createButton({ label: bn ? 'ডোনার সার্কেল দেখুন' : 'View Donor Circle', variant: 'secondary', href: './thalassemia.html?view=circle' })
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
  heroGrid.append(heroLeft, createStitchDonorCircle());
  heroInner.append(crumbRow, heroGrid);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  const contentStack = document.createElement('div');
  contentStack.className = 'bp-r03-stack';

  // 2) "YOUR STEPS" CARD (5-step Stitch flow)
  const stepsCard = document.createElement('section');
  stepsCard.className = 'bp-r03-card';
  stepsCard.setAttribute('aria-labelledby', 'steps-heading');

  const stepsTitle = document.createElement('h2');
  stepsTitle.id = 'steps-heading';
  stepsTitle.className = 'bp-r03-section-title';
  stepsTitle.textContent = bn ? 'আপনার ধাপসমূহ' : 'Your steps';

  let activeStep = 0;
  let selectedMode = 'individual';
  let uploadedName = 'blood_report.jpg';
  let hasFile = false;
  let unreadablePhoto = false;
  let zoomPct = 100;
  let resultKind = 'eligible';
  const detailsState = { group: 'B+', hb: '13.4', platelets: '245,000', date: '12 Dec 2026' };

  const stepperOl = document.createElement('ol');
  stepperOl.className = 'bp-r03-stepper';
  const stageHost = document.createElement('div');
  stageHost.className = 'bp-r03-stage';

  const STEP_LABELS = bn
    ? ['ভূমিকা বেছে নিন', 'রক্তের রিপোর্ট আপলোড', 'তথ্য যাচাই করুন', 'যোগ্যতা ফলাফল', 'ডোনার সার্কেল']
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

  function makeFootRow(backIdx, nextText, onNext, infoText = null) {
    const foot = document.createElement('div');
    foot.className = 'bp-r03-step-foot';

    const info = document.createElement('p');
    info.className = 'bp-r03-info-line';
    const ic = document.createElement('span');
    ic.className = 'bp-r03-info-icon';
    ic.innerHTML = R03_ICONS.info;
    const sp = document.createElement('span');
    sp.textContent = infoText || (bn
      ? 'শুধু সক্রিয় রক্তদাতারা সাহায্য করার প্রস্তাব দিতে পারেন।'
      : 'Only active donors can offer help. If you are not an active donor, Offer to help stays off.');
    info.append(ic, sp);

    const btns = document.createElement('div');
    btns.className = 'bp-r03-foot-btns';
    if (backIdx !== null) {
      btns.appendChild(createButton({ label: bn ? 'পেছনে' : 'Back', variant: 'secondary', onClick: () => { activeStep = backIdx; renderStep(); } }));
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

    // STEP 1: Role selector (matches R03 Overview)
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

      stageHost.append(h, roleGrid, makeFootRow(null, bn ? 'এগিয়ে যান' : 'Continue', () => {
        activeStep = 1;
        renderStep();
      }));
      return;
    }

    // STEP 2: Upload report (exact Stitch r03-upload.html 7/5 dashed dropzone + "What we check")
    if (activeStep === 1) {
      const grid = document.createElement('div');
      grid.className = 'bp-flow-grid-7-5';

      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = 'image/*,.pdf';
      fileIn.hidden = true;
      fileIn.addEventListener('change', () => {
        const f = fileIn.files && fileIn.files[0];
        if (!f) return;
        uploadedName = f.name;
        hasFile = true;
        unreadablePhoto = false;
        activeStep = 2;
        renderStep();
      });

      const dropzone = document.createElement('div');
      dropzone.className = 'bp-flow-dropzone';
      const dzIc = document.createElement('span');
      dzIc.className = 'bp-flow-dropzone__ic';
      dzIc.innerHTML = R03_ICONS.doc;
      const dzTitle = document.createElement('h3');
      dzTitle.className = 'bp-r03-sub-title';
      dzTitle.textContent = bn ? 'রিপোর্ট এখানে আনুন বা ফাইল বাছুন' : 'Drag your report here or browse files';
      const dzSub = document.createElement('p');
      dzSub.className = 'bp-flow-muted';
      dzSub.textContent = hasFile ? `✓ ${uploadedName}` : 'PDF, JPG or PNG';
      const dzBtns = document.createElement('div');
      dzBtns.className = 'bp-flow-btn-row';
      const browseBtn = createButton({ label: bn ? 'ফাইল বাছুন' : 'Browse files', variant: 'primary', onClick: () => fileIn.click() });
      browseBtn.insertAdjacentHTML('afterbegin', `<span class="bp-flow-btn-ic">${R03_ICONS.upload}</span>`);
      const photoBtn = createButton({
        label: bn ? 'অস্পষ্ট ছবির প্রিভিউ' : 'Take a photo',
        variant: 'secondary',
        onClick: () => { unreadablePhoto = true; activeStep = 2; renderStep(); },
      });
      photoBtn.insertAdjacentHTML('afterbegin', `<span class="bp-flow-btn-ic">${R03_ICONS.camera}</span>`);
      dzBtns.append(browseBtn, photoBtn);
      dropzone.append(dzIc, dzTitle, dzSub, dzBtns, fileIn);

      const aside = document.createElement('aside');
      aside.className = 'bp-flow-aside-card';
      const aTitle = document.createElement('h3');
      aTitle.className = 'bp-r03-sub-title';
      aTitle.textContent = bn ? 'আমরা যা যাচাই করি' : 'What we check';
      const list = document.createElement('ul');
      list.className = 'bp-flow-check-list';
      [
        [R03_ICONS.drop, bn ? 'রক্তের গ্রুপ' : 'Blood group'],
        [R03_ICONS.science, 'Hemoglobin (g/dL)'],
        [R03_ICONS.calendar, bn ? 'রিপোর্টের তারিখ' : 'Report date'],
      ].forEach(([ic, txt]) => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="bp-flow-circle-ic">${ic}</span>`;
        const sp = document.createElement('span');
        sp.textContent = txt;
        li.appendChild(sp);
        list.appendChild(li);
      });
      const lockLine = document.createElement('p');
      lockLine.className = 'bp-flow-lock-note';
      lockLine.innerHTML = `<span class="bp-flow-lock-ic">${R03_ICONS.lock}</span>`;
      const lt = document.createElement('span');
      lt.textContent = bn ? 'আপনার রিপোর্ট কেবল এই যাচাইয়ের জন্য ব্যবহৃত হয়' : 'Your report is used only for this check';
      lockLine.appendChild(lt);
      aside.append(aTitle, list, lockLine);

      grid.append(dropzone, aside);
      stageHost.append(grid, makeFootRow(0, bn ? 'এগিয়ে যান' : 'Continue', () => {
        hasFile = true;
        unreadablePhoto = false;
        activeStep = 2;
        renderStep();
      }));
      return;
    }

    // STEP 3: Check details OR Unreadable photo (matches r03-check.html & r03-unreadable.html)
    if (activeStep === 2) {
      const grid = document.createElement('div');
      grid.className = 'bp-flow-grid-6-6';

      // Left report preview card with zoom controls
      const previewPane = document.createElement('div');
      previewPane.className = 'bp-flow-preview-pane';
      const pHead = document.createElement('div');
      pHead.className = 'bp-flow-between';
      const fName = document.createElement('div');
      fName.className = 'bp-flow-fname';
      fName.innerHTML = `<span class="bp-flow-lock-ic">${R03_ICONS.doc}</span>`;
      const fnTxt = document.createElement('strong');
      fnTxt.textContent = uploadedName;
      fName.appendChild(fnTxt);

      const zoomBar = document.createElement('div');
      zoomBar.className = 'bp-flow-zoom';
      const zOut = document.createElement('button');
      zOut.type = 'button';
      zOut.setAttribute('aria-label', bn ? 'ছোট করুন' : 'Zoom out');
      zOut.innerHTML = R03_ICONS.minus;
      const zLbl = document.createElement('span');
      zLbl.textContent = `${zoomPct}%`;
      const zIn = document.createElement('button');
      zIn.type = 'button';
      zIn.setAttribute('aria-label', bn ? 'বড় করুন' : 'Zoom in');
      zIn.innerHTML = R03_ICONS.plus;
      zoomBar.append(zOut, zLbl, zIn);
      pHead.append(fName, zoomBar);

      const sheetWrap = document.createElement('div');
      sheetWrap.className = 'bp-flow-sheet-wrap';
      const sheet = document.createElement('div');
      sheet.className = `bp-flow-sheet${unreadablePhoto ? ' is-unreadable' : ''}`;
      sheet.style.transform = `scale(${zoomPct / 100})`;
      const sTop = document.createElement('div');
      sTop.className = 'bp-flow-sheet__head';
      const sTitle = document.createElement('strong');
      sTitle.textContent = 'Diagnostic Lab Report';
      const sDate = document.createElement('span');
      sDate.textContent = unreadablePhoto ? '12 Dec' : detailsState.date;
      sTop.append(sTitle, sDate);

      const sRows = document.createElement('div');
      sRows.className = 'bp-flow-sheet__rows';
      [
        ['Blood Group', unreadablePhoto ? '—' : `${detailsState.group} (Positive)`],
        ['Hemoglobin', unreadablePhoto ? '—' : `${detailsState.hb} g/dL`],
        ['Platelet Count', unreadablePhoto ? '—' : `${detailsState.platelets} /µL`],
      ].forEach(([k, v]) => {
        const r = document.createElement('div');
        r.className = 'bp-flow-sheet__row';
        const ks = document.createElement('span');
        ks.textContent = k;
        const vs = document.createElement('strong');
        vs.textContent = v;
        r.append(ks, vs);
        sRows.appendChild(r);
      });
      const sFoot = document.createElement('div');
      sFoot.className = 'bp-flow-sheet__foot';
      sFoot.textContent = unreadablePhoto ? (bn ? 'অস্পষ্ট স্ক্যান' : 'Unreadable scan') : (bn ? 'যাচাইকৃত ল্যাব প্রিন্টআউট' : 'Verified lab printout');
      sheet.append(sTop, sRows, sFoot);
      sheetWrap.appendChild(sheet);

      zOut.addEventListener('click', () => { zoomPct = Math.max(80, zoomPct - 10); zLbl.textContent = `${zoomPct}%`; sheet.style.transform = `scale(${zoomPct / 100})`; });
      zIn.addEventListener('click', () => { zoomPct = Math.min(130, zoomPct + 10); zLbl.textContent = `${zoomPct}%`; sheet.style.transform = `scale(${zoomPct / 100})`; });

      previewPane.append(pHead, sheetWrap);

      // Right card: either Unreadable alert OR Editable Check your details
      const rightPane = document.createElement('div');
      rightPane.className = 'bp-flow-aside-card';

      if (unreadablePhoto) {
        const errBox = document.createElement('div');
        errBox.className = 'bp-flow-unreadable-box';
        const errIc = document.createElement('span');
        errIc.className = 'bp-flow-status-icon is-danger';
        errIc.innerHTML = R03_ICONS.warn;
        const errH = document.createElement('h3');
        errH.className = 'bp-r03-sub-title';
        errH.textContent = bn ? 'আমরা এই ছবিটি পড়তে পারিনি' : 'We could not read this photo';
        const errP = document.createElement('p');
        errP.className = 'bp-flow-muted';
        errP.textContent = bn ? 'ভালো আলোতে পুরো পৃষ্ঠার স্পষ্ট ছবি তুলুন।' : 'Try a clear, well-lit photo of the full page';
        const retakeBtn = createButton({
          label: bn ? 'আবার ছবি তুলুন' : 'Retake photo',
          variant: 'primary',
          onClick: () => { unreadablePhoto = false; renderStep(); },
        });
        retakeBtn.insertAdjacentHTML('afterbegin', `<span class="bp-flow-btn-ic">${R03_ICONS.camera}</span>`);
        errBox.append(errIc, errH, errP, retakeBtn);
        rightPane.appendChild(errBox);
        grid.append(previewPane, rightPane);
        stageHost.append(grid, makeFootRow(1, bn ? 'স্পষ্ট প্রিভিউ দেখুন' : 'Use clear report', () => { unreadablePhoto = false; renderStep(); }));
        return;
      }

      const rHead = document.createElement('div');
      rHead.className = 'bp-flow-between';
      const rTitle = document.createElement('h3');
      rTitle.className = 'bp-r03-sub-title';
      rTitle.textContent = bn ? 'আপনার তথ্য যাচাই করুন' : 'Check your details';
      const sBadge = document.createElement('span');
      sBadge.className = 'bp-r03-pill-badge';
      sBadge.textContent = bn ? 'নমুনা' : 'Sample';
      rHead.append(rTitle, sBadge);

      const fields = document.createElement('div');
      fields.className = 'bp-flow-col-gap';
      [
        ['group', bn ? 'রক্তের গ্রুপ' : 'Blood group', 'thal-chk-group'],
        ['hb', 'Hemoglobin (g/dL)', 'thal-chk-hb'],
        ['date', bn ? 'রিপোর্টের তারিখ' : 'Report date', 'thal-chk-date'],
      ].forEach(([key, label, id]) => {
        const f = document.createElement('div');
        f.className = 'bp-flow-field';
        const top = document.createElement('div');
        top.className = 'bp-flow-between';
        const lbl = document.createElement('label');
        lbl.className = 'bp-flow-label';
        lbl.htmlFor = id;
        lbl.textContent = label;
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'bp-flow-edit-link';
        editBtn.textContent = bn ? 'সম্পাদনা' : 'Edit';
        const input = document.createElement('input');
        input.id = id;
        input.type = 'text';
        input.className = 'bp-flow-input';
        input.value = detailsState[key];
        editBtn.addEventListener('click', () => input.focus());
        input.addEventListener('input', () => { detailsState[key] = input.value; });
        top.append(lbl, editBtn);
        f.append(top, input);
        fields.appendChild(f);
      });

      const toggleBad = document.createElement('button');
      toggleBad.type = 'button';
      toggleBad.className = 'bp-flow-edit-link bp-flow-align-start';
      toggleBad.textContent = bn ? 'অস্পষ্ট ছবির অবস্থা দেখুন' : 'Preview unreadable photo state';
      toggleBad.addEventListener('click', () => { unreadablePhoto = true; renderStep(); });

      rightPane.append(rHead, fields, toggleBad);
      grid.append(previewPane, rightPane);
      stageHost.append(grid, makeFootRow(1, bn ? 'নিশ্চিত করে এগিয়ে যান' : 'Confirm and continue', () => {
        const hbNum = parseFloat(detailsState.hb);
        resultKind = hbNum >= 12.5 ? 'eligible' : hbNum > 0 ? 'notyet' : 'unverified';
        activeStep = 3;
        renderStep();
      }));
      return;
    }

    // STEP 4: Eligibility Results (Eligible soft-blue, Not yet crimson, Unverified amber)
    if (activeStep === 3) {
      const switcher = document.createElement('div');
      switcher.className = 'bp-flow-result-switch';
      [
        ['eligible', bn ? 'যোগ্য' : 'Eligible'],
        ['notyet', bn ? 'এখনো নয়' : 'Not yet'],
        ['unverified', bn ? 'যাচাই হয়নি' : 'Unverified'],
      ].forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r05-state-btn${resultKind === id ? ' is-active' : ''}`;
        b.textContent = lbl;
        b.addEventListener('click', () => { resultKind = id; renderStep(); });
        switcher.appendChild(b);
      });

      const grid = document.createElement('div');
      grid.className = 'bp-flow-grid-7-5';

      const left = document.createElement('div');
      left.className = 'bp-flow-col-gap';

      const pill = document.createElement('span');
      const desc = document.createElement('p');
      desc.className = 'bp-flow-lead-text';
      const valList = document.createElement('div');
      valList.className = 'bp-flow-values-list';

      const cfg = {
        eligible: {
          cls: 'is-eligible',
          ic: R03_ICONS.checkCircle,
          label: bn ? 'যোগ্য' : 'Eligible',
          text: bn ? 'আপনার রিপোর্ট আমাদের নিয়ম মেনেছে। আপনি ডোনার সার্কেলে যুক্ত হতে পারবেন।' : 'Your report meets our rules. You can join a Donor Circle.',
          rows: [
            [bn ? 'রক্তের গ্রুপ' : 'Blood group', bn ? 'রিপোর্টে নিশ্চিত' : 'Confirmed on report', detailsState.group, 'ok'],
            ['Hemoglobin', bn ? '১২.৫ g/dL বা তার বেশি' : '12.5 g/dL or higher', `${detailsState.hb} g/dL`, 'ok'],
            [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', bn ? '১৫০,০০০ /µL বা তার বেশি' : '150,000 /µL or higher', `${detailsState.platelets} /µL`, 'ok'],
            [bn ? 'রিপোর্টের তারিখ' : 'Report date', bn ? '৩০ দিনের মধ্যে' : 'Within 30 days', detailsState.date, 'ok'],
          ],
          next: [
            [R03_ICONS.groups, bn ? 'ডোনার সার্কেলে সহায়তার জন্য একজন রোগী বা পরিবার বেছে নিন।' : 'Pick a patient or family to support in a Donor Circle.'],
            [R03_ICONS.bell, bn ? 'প্রতি ২ থেকে ৫ সপ্তাহে আপনার পালা এলেই নোটিফিকেশন পাবেন।' : 'Get notified only when your turn comes every 2 to 5 weeks.'],
            [R03_ICONS.shield, bn ? 'রক্তদানের আগে চূড়ান্ত স্ক্রিনিং হাসপাতালে সম্পন্ন হবে।' : 'Final screening happens at the hospital before donation.'],
          ],
          ctaLabel: bn ? 'ডোনার সার্কেলে যুক্ত হোন' : 'Join a Donor Circle',
        },
        notyet: {
          cls: 'is-notyet',
          ic: R03_ICONS.clock,
          label: bn ? 'এখনো নয়' : 'Not yet',
          text: bn ? 'হিমোগ্লোবিন নিরাপদ রক্তদানের ন্যূনতম ১২.৫ g/dL এর নিচে। ২০ জানু ২০২৭ এর পরে পুনরায় যাচাই করুন।' : 'Hemoglobin is below our 12.5 g/dL minimum for safe donation. You can check again after: 20 Jan 2027.',
          rows: [
            [bn ? 'রক্তের গ্রুপ' : 'Blood group', bn ? 'রিপোর্টে নিশ্চিত' : 'Confirmed on report', detailsState.group, 'ok'],
            ['Hemoglobin', bn ? '১২.৫ g/dL বা তার বেশি' : '12.5 g/dL or higher', '9.2 g/dL', 'warn'],
            [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', bn ? '১৫০,০০০ /µL বা তার বেশি' : '150,000 /µL or higher', `${detailsState.platelets} /µL`, 'ok'],
            [bn ? 'রিপোর্টের তারিখ' : 'Report date', bn ? '৩০ দিনের মধ্যে' : 'Within 30 days', detailsState.date, 'ok'],
          ],
          next: [
            [R03_ICONS.calendar, bn ? '২০ জানু ২০২৭ এর পরে পুনরায় যাচাইয়ের রিমাইন্ডার রাখুন।' : 'Set a reminder to check again after 20 Jan 2027.'],
            [R03_ICONS.upload, bn ? 'নতুন রক্তের রিপোর্ট থাকলে যেকোনো সময় আপলোড করুন।' : 'If you have a newer blood report, upload it any time.'],
            [R03_ICONS.med, bn ? 'প্রথমে কম হিমোগ্লোবিনের রিপোর্ট চিকিৎসককে দেখান।' : 'Share your low hemoglobin result with a doctor first.'],
          ],
          ctaLabel: bn ? 'নতুন রিপোর্ট আপলোড করুন' : 'Upload a new report',
        },
        unverified: {
          cls: 'is-warn',
          ic: R03_ICONS.help,
          label: bn ? 'যাচাই হয়নি' : 'Unverified',
          text: bn ? 'আমরা এখনো আপনার রিপোর্ট নিশ্চিত করতে পারিনি। তবুও আপনি BloodPulse ব্যবহার চালিয়ে যেতে পারবেন।' : 'We could not confirm your report yet. You can still use the rest of BloodPulse.',
          rows: [
            [bn ? 'রক্তের গ্রুপ' : 'Blood group', bn ? 'স্পষ্ট ল্যাব প্রিন্টআউট প্রয়োজন' : 'Needs clear lab printout', detailsState.group, 'clock'],
            ['Hemoglobin', bn ? '১২.৫ g/dL বা তার বেশি' : '12.5 g/dL or higher', '—', 'warn'],
            [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', bn ? '১৫০,০০০ /µL বা তার বেশি' : '150,000 /µL or higher', '—', 'warn'],
            [bn ? 'রিপোর্টের তারিখ' : 'Report date', bn ? '৩০ দিনের মধ্যে' : 'Within 30 days', detailsState.date, 'clock'],
          ],
          next: [
            [R03_ICONS.upload, bn ? 'যাচাই করতে ল্যাব রিপোর্টের একটি স্পষ্ট ছবি আপলোড করুন।' : 'Upload a full, clear photo of your lab report to verify.'],
            [R03_ICONS.compass, bn ? 'আপনি এখনো Near You, Health ও Stories ব্রাউজ করতে পারবেন।' : 'You can still browse Near You, Health, and Stories now.'],
            [R03_ICONS.shield, bn ? 'রিপোর্ট যাচাই না হওয়া পর্যন্ত ডোনার সার্কেল সাইন-আপ লক থাকবে।' : 'Donor Circle sign-up stays locked until your report is verified.'],
          ],
          ctaLabel: bn ? 'স্পষ্ট রিপোর্ট আপলোড করুন' : 'Upload a clearer report',
        },
      }[resultKind];

      pill.className = `bp-flow-status-pill ${cfg.cls}`;
      pill.innerHTML = `<span class="bp-flow-pill-ic">${cfg.ic}</span>`;
      const pLbl = document.createElement('span');
      pLbl.textContent = cfg.label;
      pill.appendChild(pLbl);
      desc.textContent = cfg.text;

      const vH = document.createElement('h3');
      vH.className = 'bp-r03-sub-title';
      vH.textContent = bn ? 'আপনার মানসমূহ' : 'Your values';

      cfg.rows.forEach(([k, sub, val, state]) => {
        const row = document.createElement('div');
        row.className = 'bp-flow-val-row';
        const lCol = document.createElement('div');
        const kEl = document.createElement('strong');
        kEl.textContent = k;
        const sEl = document.createElement('span');
        sEl.textContent = sub;
        lCol.append(kEl, sEl);
        const rCol = document.createElement('div');
        rCol.className = 'bp-flow-val-right';
        const vEl = document.createElement('strong');
        vEl.textContent = val;
        const ic = document.createElement('span');
        ic.className = `bp-flow-val-ic is-${state}`;
        ic.innerHTML = state === 'ok' ? R03_ICONS.checkCircle : state === 'clock' ? R03_ICONS.clock : R03_ICONS.warn;
        rCol.append(vEl, ic);
        row.append(lCol, rCol);
        valList.appendChild(row);
      });

      left.append(pill, desc, vH, valList);

      if (resultKind === 'notyet') {
        const alertBar = document.createElement('div');
        alertBar.className = 'bp-flow-warn-bar';
        alertBar.innerHTML = `<span class="bp-flow-pill-ic">${R03_ICONS.warn}</span>`;
        const at = document.createElement('span');
        at.textContent = bn ? 'আপনার একটি মান নিরাপদ সীমার বাইরে। অনুগ্রহ করে দ্রুত চিকিৎসকের পরামর্শ নিন।' : 'One of your values is outside the safe range. Please see a doctor soon.';
        alertBar.appendChild(at);
        left.appendChild(alertBar);
      }

      const aside = document.createElement('aside');
      aside.className = 'bp-flow-aside-card';
      const nTop = document.createElement('div');
      nTop.className = 'bp-flow-col-gap';
      const nH = document.createElement('h3');
      nH.className = 'bp-r03-sub-title';
      nH.textContent = bn ? 'এরপর যা হবে' : 'What happens next';
      const nUl = document.createElement('ul');
      nUl.className = 'bp-flow-next-list';
      cfg.next.forEach(([ic, txt]) => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="bp-flow-next-ic">${ic}</span>`;
        const sp = document.createElement('span');
        sp.textContent = txt;
        li.appendChild(sp);
        nUl.appendChild(li);
      });
      nTop.append(nH, nUl);

      const nBtns = document.createElement('div');
      nBtns.className = 'bp-r03-modal-stack bp-flow-divider-top';
      const primary = createButton({
        label: cfg.ctaLabel,
        variant: 'primary',
        onClick: () => {
          if (resultKind === 'eligible') {
            window.location.href = './thalassemia.html?view=circle';
          } else {
            activeStep = 1;
            renderStep();
          }
        },
      });
      primary.classList.add('bp-r03-modal-fullbtn');
      const arr = document.createElement('span');
      arr.className = 'bp-r03-btn-arr';
      arr.innerHTML = R03_ICONS.arrowRight;
      primary.appendChild(arr);

      const sec = createButton({
        label: bn ? 'ওভারভিউতে ফিরুন' : 'Back to overview',
        variant: 'secondary',
        onClick: () => { activeStep = 0; renderStep(); },
      });
      sec.classList.add('bp-r03-modal-fullbtn');
      nBtns.append(primary, sec);
      aside.append(nTop, nBtns);

      grid.append(left, aside);
      const disc = document.createElement('p');
      disc.className = 'bp-r05-disclaimer';
      disc.textContent = bn ? 'আমাদের যোগ্যতার নিয়ম অনুসারে ফলাফল নির্ধারিত। এটি চিকিৎসা পরামর্শ নয়।' : 'Result decided by our eligibility rules. Not medical advice.';
      stageHost.append(switcher, grid, disc);
      return;
    }

    // STEP 5: Inline quick-launch to standalone Donor Circle + Join form popup
    const ctaBox = document.createElement('div');
    ctaBox.className = 'bp-flow-aside-card';
    const h = document.createElement('h3');
    h.className = 'bp-r03-sub-title';
    h.textContent = bn ? 'আপনার ডোনার সার্কেল প্রস্তুত' : 'Your Donor Circle is ready';
    const p = document.createElement('p');
    p.className = 'bp-flow-lead-text';
    p.textContent = bn ? '৮ আসনের ডোনার সার্কেল দেখে একটি খালি আসন বেছে নিন।' : 'Explore the 8-seat Donor Circle to view taken donors and open seats.';
    const row = document.createElement('div');
    row.className = 'bp-flow-btn-row';
    row.append(
      createButton({ label: bn ? 'ডোনার সার্কেল খুলুন' : 'Open Donor Circle', variant: 'primary', href: './thalassemia.html?view=circle' }),
      createButton({ label: bn ? 'যুক্ত হওয়ার ফর্ম খুলুন' : 'Open join form popup', variant: 'secondary', onClick: () => openJoinCircleModal(CIRCLE_PAGE_SEATS[4]) })
    );
    ctaBox.append(h, p, row);
    stageHost.append(ctaBox, makeFootRow(3, null, null));
  }

  renderStep();
  stepsCard.append(stepsTitle, stepperOl, stageHost);
  contentStack.appendChild(stepsCard);

  // 3) INTERACTIVE TIMELINE CARD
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

  // 4) OPEN PATIENT LIST (DEMO_MODE only)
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
    label: bn ? 'ডোনার সার্কেল দেখুন' : 'Open Donor Circle',
    variant: 'secondary',
    href: './thalassemia.html?view=circle',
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
      loc.innerHTML = `<span class="bp-r03-meta-ic">${R03_ICONS.pin}</span>`;
      const locTx = document.createElement('span');
      locTx.textContent = p.district;
      loc.appendChild(locTx);
      const cal = document.createElement('p');
      cal.innerHTML = `<span class="bp-r03-meta-ic">${R03_ICONS.calendar}</span>`;
      const calTx = document.createElement('span');
      calTx.textContent = `${bn ? 'পরবর্তী' : 'Next'}: ${p.next_transfusion}`;
      cal.appendChild(calTx);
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
