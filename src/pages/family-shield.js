/**
 * R07 Family shield (family-shield.html) — exact 6-step Stitch desktop/mobile flow:
 *  - ?step=1 Overview / Intro (hero with red drop on "i", live phone lock mockup, 3 step cards)
 *  - ?step=2 Family details   (3-col: Steps sidebar | You + Family (<=4) + Call-first (<=2) | Live phone)
 *  - ?step=3 Lock screen      (3-col: Steps | Wallpaper Download 1080x1920, photo, Light/Dark, position, QR, medical info | Live phone)
 *  - ?step=4 Wallet card      (3-col: Steps | Front & Back card, Download 1020x640 PNG, Print | 85.6x54mm scale preview)
 *  - ?step=5 Phone setup      (3-col: Steps | iPhone & Android guides + "I tested it" check | Emergency view mockup)
 *  - ?step=6 Finish           (3-col: Steps | Soft-blue "You're protected", summary, Tell family, Edit | Ready to use preview)
 * Works 100% offline. Saved only on the user's device. No user text ever enters innerHTML.
 */
import { DEMO_MODE } from '../demo/demoData.js';
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { getLang } from '../shared/i18n.js';
import {
  triggerCanvasDownload,
  fitCanvasText,
  wrapCanvasText,
  drawRoundedRect,
} from '../shared/downloadCanvas.js';

const STORAGE_KEY = 'bp_family_shield_v2';
const GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const ICONS = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5.1"/></svg>',
  groupAdd: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19a6.5 6.5 0 0 1 13 0"/><path d="M19 8v6M16 11h6"/></svg>',
  shield: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8L4.5 6v5.8c0 4.9 3.2 8.9 7.5 10.4 4.3-1.5 7.5-5.5 7.5-10.4V6L12 2.8z"/><path d="M9 12.2l2.1 2.1 4-4.2"/></svg>',
  phoneSetup: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18.5h4"/><path d="M9.5 10l1.8 1.8 3.5-3.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  call: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M6.6 10.8a15.3 15.3 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02L6.6 10.8z"/></svg>',
  download: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 19h16"/></svg>',
  print: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  med: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M12 10.5v6M9 13.5h6"/></svg>',
  qr: '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" fill="currentColor"><rect x="4" y="4" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="9" y="9" width="4" height="4"/><rect x="30" y="4" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="35" y="9" width="4" height="4"/><rect x="4" y="30" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="9" y="35" width="4" height="4"/><rect x="24" y="24" width="5" height="5"/><rect x="31" y="24" width="5" height="5"/><rect x="39" y="24" width="5" height="5"/><rect x="24" y="32" width="5" height="5"/><rect x="32" y="39" width="5" height="5"/><rect x="39" y="33" width="5" height="11"/></svg>',
};

function defaultState() {
  if (DEMO_MODE) {
    return {
      name: 'Tasnim Rahman',
      bloodGroup: 'O+',
      family: [
        { name: 'Amma', rel: 'Mother', group: 'O+' },
        { name: 'Abba', rel: 'Father', group: 'A+' },
        { name: 'Rafi', rel: 'Brother', group: 'B+' },
      ],
      c1Name: 'Amma', c1Rel: 'Mother', c1Phone: '01712-458901',
      c2Name: 'Abba', c2Rel: 'Father', c2Phone: '01819-332104',
      photoUrl: '',
      wallTheme: 'dark',
      cardPos: 64,
      showQr: true,
      showMed: true,
      medNote: 'No allergies listed',
      tested: false,
      savedWallpaper: false,
      savedCard: false,
    };
  }
  return {
    name: '',
    bloodGroup: 'O+',
    family: [{ name: '', rel: 'Mother', group: 'O+' }],
    c1Name: '', c1Rel: 'Mother', c1Phone: '',
    c2Name: '', c2Rel: 'Father', c2Phone: '',
    photoUrl: '',
    wallTheme: 'dark',
    cardPos: 64,
    showQr: true,
    showMed: false,
    medNote: '',
    tested: false,
    savedWallpaper: false,
    savedCard: false,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...defaultState(), ...parsed, photoUrl: '' };
    }
  } catch { /* ignore storage errors */ }
  return defaultState();
}

function saveState(state) {
  try {
    const copy = { ...state, photoUrl: '' }; // keep localStorage compact
    localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
  } catch { /* ignore quota errors */ }
}

function makeDropTitle(bn, plainTitle, pre, post, id) {
  const h1 = document.createElement('h1');
  h1.id = id;
  h1.className = 'bp-r07-hero__title';
  if (bn || !pre) {
    h1.textContent = plainTitle;
    return h1;
  }
  h1.setAttribute('aria-label', `${pre}i${post}`);
  const s1 = document.createElement('span');
  s1.className = 'bp-r03-title-seg1';
  s1.textContent = pre;
  const di = document.createElement('span');
  di.className = 'bp-r03-drop-i';
  di.innerHTML = '<span class="bp-r03-drop-i__stem">i</span><svg viewBox="0 0 14 18" class="bp-r03-drop-i__drop" aria-hidden="true"><path d="M7 1 C7 1, 1.5 7.8, 1.5 11.5 C1.5 14.5, 3.9 16.8, 7 16.8 C10.1 16.8, 12.5 14.5, 12.5 11.5 C12.5 7.8, 7 1, 7 1 Z" fill="#C4001D"></path><path d="M4.2 11.6 C4.2 9.9, 5.1 8.1, 6.1 6.3" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" stroke-linecap="round"></path></svg>';
  const s2 = document.createElement('span');
  s2.className = 'bp-r03-title-seg2';
  s2.textContent = post;
  h1.append(s1, di, s2);
  return h1;
}

function buildPhoneMockup(state, bn, compact = false) {
  const frame = document.createElement('div');
  frame.className = `bp-r07-phone${compact ? ' is-compact' : ''}`;

  const screen = document.createElement('div');
  screen.className = `bp-r07-phone__screen is-${state.wallTheme}`;
  if (state.photoUrl) {
    screen.style.backgroundImage = `linear-gradient(180deg, rgba(20,11,13,0.48), rgba(20,11,13,0.72)), url(${state.photoUrl})`;
    screen.style.backgroundSize = 'cover';
    screen.style.backgroundPosition = 'center';
  }

  const clock = document.createElement('div');
  clock.className = 'bp-r07-phone__clock';
  const notch = document.createElement('span');
  notch.className = 'bp-r07-phone__notch';
  const dt = document.createElement('span');
  dt.className = 'bp-r07-phone__date';
  dt.textContent = bn ? 'সোম, ১৪ ডিসে' : 'Monday, 14 Dec';
  const tm = document.createElement('span');
  tm.className = 'bp-r07-phone__time';
  tm.textContent = '9:41';
  clock.append(notch, dt, tm);

  const strip = document.createElement('div');
  strip.className = 'bp-r07-phone__card';
  if (!compact) {
    strip.style.marginBottom = `${Math.max(0, Math.min(72, Math.round(state.cardPos * 0.45)))}px`;
  }

  const sTop = document.createElement('div');
  sTop.className = 'bp-r07-phone__card-top';
  const copy = document.createElement('div');
  const lbl = document.createElement('span');
  lbl.className = 'bp-r07-phone__em-lbl';
  lbl.textContent = bn ? 'জরুরি অবস্থায় কল করুন' : 'In emergency call';
  const nm = document.createElement('strong');
  nm.className = 'bp-r07-phone__name';
  nm.textContent = state.name || (bn ? 'আপনার নাম' : 'Your name');
  copy.append(lbl, nm);

  const bg = document.createElement('span');
  bg.className = 'bp-r07-phone__bg';
  bg.textContent = state.bloodGroup;
  sTop.append(copy, bg);

  const contacts = document.createElement('div');
  contacts.className = 'bp-r07-phone__contacts';
  const c1 = document.createElement('span');
  c1.textContent = state.c1Phone ? `${state.c1Name || state.c1Rel} · ${state.c1Phone}` : (bn ? '১ম জরুরি নম্বর' : 'Contact 1');
  contacts.appendChild(c1);
  if (!compact && (state.c2Phone || state.c2Name)) {
    const c2 = document.createElement('span');
    c2.textContent = state.c2Phone ? `${state.c2Name || state.c2Rel} · ${state.c2Phone}` : '';
    if (c2.textContent) contacts.appendChild(c2);
  }
  strip.append(sTop, contacts);

  const activeFam = state.family.filter((m) => m.name.trim());
  if (!compact && activeFam.length > 0) {
    const famLine = document.createElement('p');
    famLine.className = 'bp-r07-phone__meta';
    famLine.textContent = `${bn ? 'পরিবার' : 'Family'}: ${activeFam.map((m) => `${m.name} ${m.group}`).join(' · ')}`;
    strip.appendChild(famLine);
  }
  if (!compact && state.showMed && state.medNote.trim()) {
    const medLine = document.createElement('p');
    medLine.className = 'bp-r07-phone__meta';
    medLine.textContent = `${bn ? 'চিকিৎসা তথ্য' : 'Medical'}: ${state.medNote}`;
    strip.appendChild(medLine);
  }
  if (!compact && state.showQr) {
    const qrRow = document.createElement('div');
    qrRow.className = 'bp-r07-phone__qr';
    qrRow.innerHTML = ICONS.qr;
    const qrTx = document.createElement('span');
    qrTx.textContent = bn ? 'জরুরি তথ্যের জন্য স্ক্যান করুন' : 'Scan for emergency details';
    qrRow.appendChild(qrTx);
    strip.appendChild(qrRow);
  }

  screen.append(clock, strip);
  frame.appendChild(screen);
  return frame;
}

function renderFamilyShield(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-r07');

  const bn = getLang() === 'bn';
  const fontFamily = bn ? '"Anek Bangla", sans-serif' : '"Anek Latin", "Inter", sans-serif';
  const params = new URLSearchParams(window.location.search);
  const rawStep = parseInt(params.get('step') || '1', 10);
  let step = Number.isFinite(rawStep) && rawStep >= 1 && rawStep <= 6 ? rawStep : 1;

  const state = loadState();

  const STEP_NAMES = bn
    ? ['পরিচিতি', 'পরিবারের তথ্য', 'লক স্ক্রিন', 'ওয়ালেট কার্ড', 'ফোন সেটআপ ও টেস্ট', 'সম্পন্ন']
    : ['Overview', 'Family details', 'Lock screen', 'Wallet card', 'Phone setup & test', 'Finish'];

  function goStep(next) {
    step = next;
    saveState(state);
    const url = new URL(window.location.href);
    url.searchParams.set('step', String(next));
    window.history.replaceState({}, '', url);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function downloadWallpaper() {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (state.wallTheme === 'light') {
      grad.addColorStop(0, '#FFF5F5');
      grad.addColorStop(1, '#F8D6DA');
    } else {
      grad.addColorStop(0, '#140B0D');
      grad.addColorStop(0.55, '#2A0D14');
      grad.addColorStop(1, '#140B0D');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const cx = 72;
    const cw = W - 144;
    const activeFam = state.family.filter((m) => m.name.trim());
    const ch = 640 + (activeFam.length > 0 ? 80 : 0) + (state.showMed && state.medNote.trim() ? 64 : 0);
    const cy = Math.max(680, H - ch - 120 - state.cardPos * 2);

    drawRoundedRect(ctx, cx, cy, cw, ch, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#C30121';
    ctx.stroke();

    ctx.fillStyle = '#C30121';
    ctx.font = `800 32px ${fontFamily}`;
    ctx.fillText('BloodPulse · Family shield', cx + 48, cy + 84);

    ctx.fillStyle = '#1F1A1A';
    ctx.font = `800 52px ${fontFamily}`;
    const lines = wrapCanvasText(ctx, state.name || 'Family member', cw - 280, 2);
    lines.forEach((ln, i) => ctx.fillText(ln, cx + 48, cy + 168 + i * 54));

    drawRoundedRect(ctx, cx + cw - 208, cy + 114, 160, 88, 44);
    ctx.fillStyle = '#C30121';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 46px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.bloodGroup, cx + cw - 128, cy + 159);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#66081F';
    ctx.font = `700 30px ${fontFamily}`;
    ctx.fillText(`Call first · ${state.c1Name || state.c1Rel}`, cx + 48, cy + 286);
    ctx.fillStyle = '#1F1A1A';
    ctx.font = `800 48px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, state.c1Phone || '—', cw - 96), cx + 48, cy + 346);

    ctx.fillStyle = '#66081F';
    ctx.font = `700 30px ${fontFamily}`;
    ctx.fillText(`Call second · ${state.c2Name || state.c2Rel}`, cx + 48, cy + 440);
    ctx.fillStyle = '#1F1A1A';
    ctx.font = `800 48px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, state.c2Phone || '—', cw - 96), cx + 48, cy + 500);

    let yOff = cy + 586;
    if (activeFam.length > 0) {
      ctx.fillStyle = '#514345';
      ctx.font = `600 28px ${fontFamily}`;
      ctx.fillText(fitCanvasText(ctx, `Family: ${activeFam.map((m) => `${m.name} ${m.group}`).join(' · ')}`, cw - 96), cx + 48, yOff);
      yOff += 64;
    }
    if (state.showMed && state.medNote.trim()) {
      ctx.fillStyle = '#514345';
      ctx.font = `600 26px ${fontFamily}`;
      ctx.fillText(fitCanvasText(ctx, `Medical: ${state.medNote}`, cw - 96), cx + 48, yOff);
    }

    await triggerCanvasDownload(canvas, 'bloodpulse-family-shield-wallpaper-1080x1920.png');
    state.savedWallpaper = true;
    saveState(state);
  }

  async function downloadWalletCard() {
    const canvas = document.createElement('canvas');
    canvas.width = 1020;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFF8F7';
    ctx.fillRect(0, 0, 1020, 640);
    ctx.strokeStyle = '#C30121';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 984, 604);

    ctx.fillStyle = '#66081F';
    ctx.font = `800 32px ${fontFamily}`;
    ctx.fillText('BloodPulse · Family shield', 56, 94);

    ctx.fillStyle = '#1F1A1A';
    ctx.font = `800 50px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, state.name || 'Your name', 700), 56, 194);

    drawRoundedRect(ctx, 810, 140, 152, 86, 43);
    ctx.fillStyle = '#C30121';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 46px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.bloodGroup, 886, 184);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#1F1A1A';
    ctx.font = `700 32px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, `Call first (${state.c1Rel}): ${state.c1Name} · ${state.c1Phone}`, 908), 56, 314);
    ctx.fillText(fitCanvasText(ctx, `Call second (${state.c2Rel}): ${state.c2Name} · ${state.c2Phone}`, 908), 56, 386);

    const activeFam = state.family.filter((m) => m.name.trim());
    if (activeFam.length > 0) {
      ctx.fillStyle = '#66081F';
      ctx.font = `700 26px ${fontFamily}`;
      ctx.fillText(fitCanvasText(ctx, `Family: ${activeFam.map((m) => `${m.name} (${m.group})`).join(' · ')}`, 908), 56, 474);
    }
    ctx.fillStyle = '#514345';
    ctx.font = `600 24px ${fontFamily}`;
    ctx.fillText('Keep this card in your wallet beside your NID.', 56, 560);

    await triggerCanvasDownload(canvas, 'bloodpulse-family-shield-wallet-card.png');
    state.savedCard = true;
    saveState(state);
  }

  function makeStepSidebar() {
    const aside = document.createElement('aside');
    aside.className = 'bp-r07-steps-aside';
    const top = document.createElement('div');
    top.className = 'bp-r07-steps-top';
    const h = document.createElement('h2');
    h.className = 'bp-r07-side-title';
    h.textContent = bn ? 'ধাপসমূহ' : 'Steps';
    const sub = document.createElement('span');
    sub.className = 'bp-r07-side-sub';
    sub.textContent = bn ? `ধাপ ${step} / ৬` : `Step ${step} of 6`;
    top.append(h, sub);

    const ol = document.createElement('ol');
    ol.className = 'bp-r07-step-list';
    STEP_NAMES.forEach((lbl, idx) => {
      const sNum = idx + 1;
      const done = sNum < step || step === 6;
      const active = sNum === step && step !== 6;
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bp-r07-step-btn${active ? ' is-active' : ''}${done ? ' is-done' : ''}`;
      const badge = document.createElement('span');
      badge.className = 'bp-r07-step-num';
      if (done) badge.innerHTML = ICONS.check;
      else badge.textContent = String(sNum);
      const tx = document.createElement('span');
      tx.textContent = lbl;
      btn.append(badge, tx);
      btn.addEventListener('click', () => goStep(sNum));
      li.appendChild(btn);
      ol.appendChild(li);
    });

    const note = document.createElement('p');
    note.className = 'bp-r07-offline-note';
    note.textContent = bn
      ? 'অফলাইনে কাজ করে। তথ্য কেবল আপনার ডিভাইসে থাকে।'
      : 'Works offline. Saved only on your device.';

    aside.append(top, ol, note);
    return aside;
  }

  function makeHero(titleEl, subtitle) {
    const hero = document.createElement('section');
    hero.className = 'bp-r07-hero bp-r07-hero--compact';
    const inner = document.createElement('div');
    inner.className = 'bp-r03-hero__inner';

    const crumbRow = document.createElement('div');
    crumbRow.className = 'bp-r03-crumb-row';
    const back = document.createElement('a');
    back.className = 'bp-breadcrumb__back bp-r03-back';
    back.href = step === 1 ? ROUTES.home : './family-shield.html?step=1';
    back.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
    back.innerHTML = ICONS.back;
    if (step > 1) {
      back.addEventListener('click', (ev) => { ev.preventDefault(); goStep(step - 1); });
    }
    const nav = document.createElement('nav');
    nav.className = 'bp-r03-crumb';
    nav.setAttribute('aria-label', 'Breadcrumb');
    const a1 = document.createElement('a');
    a1.className = 'bp-breadcrumb__link';
    a1.href = ROUTES.home;
    a1.textContent = bn ? 'রক্ত' : 'Blood';
    const sep1 = document.createElement('span');
    sep1.className = 'bp-breadcrumb__sep';
    sep1.textContent = '/';
    nav.append(a1, sep1);
    if (step > 1) {
      const a2 = document.createElement('a');
      a2.className = 'bp-breadcrumb__link';
      a2.href = './family-shield.html?step=1';
      a2.textContent = bn ? 'ফ্যামিলি শিল্ড' : 'Family shield';
      a2.addEventListener('click', (ev) => { ev.preventDefault(); goStep(1); });
      const sep2 = document.createElement('span');
      sep2.className = 'bp-breadcrumb__sep';
      sep2.textContent = '/';
      const curr = document.createElement('span');
      curr.className = 'bp-breadcrumb__curr';
      curr.setAttribute('aria-current', 'page');
      curr.textContent = STEP_NAMES[step - 1];
      nav.append(a2, sep2, curr);
    } else {
      const curr = document.createElement('span');
      curr.className = 'bp-breadcrumb__curr';
      curr.setAttribute('aria-current', 'page');
      curr.textContent = bn ? 'ফ্যামিলি শিল্ড' : 'Family shield';
      nav.appendChild(curr);
    }
    crumbRow.append(back, nav);

    const copy = document.createElement('div');
    copy.className = 'bp-r07-hero__copy';
    copy.appendChild(titleEl);
    if (subtitle) {
      const p = document.createElement('p');
      p.className = 'bp-r03-hero__lead';
      p.textContent = subtitle;
      copy.appendChild(p);
    }
    inner.append(crumbRow, copy);
    hero.appendChild(inner);
    return hero;
  }

  function makeNavFoot(prevStep, nextLabel, onNext) {
    const row = document.createElement('div');
    row.className = 'bp-r07-card-foot';
    const bBtn = document.createElement('button');
    bBtn.type = 'button';
    bBtn.className = 'bp-r06-foot-btn is-secondary bp-r07-nav-btn';
    bBtn.textContent = bn ? 'পেছনে' : 'Back';
    bBtn.addEventListener('click', () => goStep(prevStep));
    const nBtn = document.createElement('button');
    nBtn.type = 'button';
    nBtn.className = 'bp-r06-foot-btn is-primary bp-r07-nav-btn';
    const sp = document.createElement('span');
    sp.textContent = nextLabel;
    nBtn.append(sp);
    nBtn.insertAdjacentHTML('beforeend', ICONS.arrowRight);
    nBtn.addEventListener('click', onNext);
    row.append(bBtn, nBtn);
    return row;
  }

  function render() {
    main.innerHTML = '';

    // ===== STEP 1: INTRO / OVERVIEW (r07-intro.html) =====
    if (step === 1) {
      const hero = document.createElement('section');
      hero.className = 'bp-r07-hero';
      const inner = document.createElement('div');
      inner.className = 'bp-r03-hero__inner';

      const crumbRow = document.createElement('div');
      crumbRow.className = 'bp-r03-crumb-row';
      const back = document.createElement('a');
      back.className = 'bp-breadcrumb__back bp-r03-back';
      back.href = ROUTES.home;
      back.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
      back.innerHTML = ICONS.back;
      const nav = document.createElement('nav');
      nav.className = 'bp-r03-crumb';
      nav.setAttribute('aria-label', 'Breadcrumb');
      const a1 = document.createElement('a');
      a1.className = 'bp-breadcrumb__link';
      a1.href = ROUTES.home;
      a1.textContent = bn ? 'রক্ত' : 'Blood';
      const sep = document.createElement('span');
      sep.className = 'bp-breadcrumb__sep';
      sep.textContent = '/';
      const curr = document.createElement('span');
      curr.className = 'bp-breadcrumb__curr';
      curr.setAttribute('aria-current', 'page');
      curr.textContent = bn ? 'ফ্যামিলি শিল্ড' : 'Family shield';
      nav.append(a1, sep, curr);
      crumbRow.append(back, nav);

      const split = document.createElement('div');
      split.className = 'bp-r07-intro-grid';

      const left = document.createElement('div');
      left.className = 'bp-r07-intro-copy';
      const h1 = makeDropTitle(bn, 'ফ্যামিলি শিল্ড', 'Fam', 'ly shield', 'r07-title');
      const p1 = document.createElement('p');
      p1.className = 'bp-r07-intro-lead';
      p1.textContent = bn
        ? 'কোনো জরুরি পরিস্থিতিতে আপনার পরিবারের নম্বর লক স্ক্রিনে থাকবে।'
        : "If something happens, your family's number is on your lock screen.";
      const p2 = document.createElement('p');
      p2.className = 'bp-r03-hero__lead';
      p2.textContent = bn
        ? 'ফোন আনলক না করেই যে কেউ আপনার রক্তের গ্রুপ ও জরুরি নম্বর দেখতে পারবেন।'
        : 'Anyone who finds you can see your blood group and who to call, without unlocking your phone.';

      const ctaRow = document.createElement('div');
      ctaRow.className = 'bp-r07-intro-cta';
      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'bp-r06-foot-btn is-primary bp-r07-start-btn';
      const stTxt = document.createElement('span');
      stTxt.textContent = bn ? 'শুরু করুন' : 'Start';
      startBtn.append(stTxt);
      startBtn.insertAdjacentHTML('beforeend', ICONS.arrowRight);
      startBtn.addEventListener('click', () => goStep(2));
      const priv = document.createElement('p');
      priv.className = 'bp-r07-offline-inline';
      priv.textContent = bn
        ? 'অফলাইনে কাজ করে। তথ্য কেবল আপনার ডিভাইসে থাকে।'
        : 'Works offline. Your data stays on your device.';
      ctaRow.append(startBtn, priv);
      left.append(h1, p1, p2, ctaRow);

      const phoneCol = document.createElement('div');
      phoneCol.className = 'bp-r07-intro-phone';
      phoneCol.appendChild(buildPhoneMockup(state, bn, true));

      split.append(left, phoneCol);
      inner.append(crumbRow, split);
      hero.appendChild(inner);
      main.appendChild(hero);

      // 3 equal-height overview cards
      const cardsWrap = document.createElement('div');
      cardsWrap.className = 'bp-r07-wrap';
      const grid3 = document.createElement('section');
      grid3.className = 'bp-r07-three-grid';
      [
        [ICONS.groupAdd, bn ? 'ধাপ ১' : 'Step 1', bn ? 'পরিবার ও রক্তের গ্রুপ যোগ করুন' : 'Add family and blood groups', bn ? 'সর্বোচ্চ ৪ জন পরিবারের সদস্য এবং ২টি জরুরি যোগাযোগ নম্বর সংরক্ষণ করুন।' : 'Save up to 4 family members and 2 call-first emergency contacts.', 2],
        [ICONS.shield, bn ? 'ধাপ ২' : 'Step 2', bn ? 'লক স্ক্রিন ও ওয়ালেট কার্ড নিন' : 'Get your lock screen and wallet card', bn ? 'পরিষ্কার জরুরি স্ট্রিপ ওয়ালপেপার ও প্রিন্টযোগ্য ওয়ালেট কার্ড তৈরি করুন।' : 'Create a clear emergency strip wallpaper and printable wallet card.', 3],
        [ICONS.phoneSetup, bn ? 'ধাপ ৩' : 'Step 3', bn ? 'ফোনে সেট করুন (২ মিনিট)' : 'Set it on your phone (2 minutes)', bn ? 'দ্রুত iPhone বা Android ধাপ অনুসরণ করে লক স্ক্রিনে যাচাই করুন।' : 'Follow quick iPhone or Android steps and test it from your lock screen.', 5],
      ].forEach(([ic, tag, title, desc, targetStep]) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'bp-r07-intro-card';
        const icBox = document.createElement('span');
        icBox.className = 'bp-r07-intro-card__ic';
        icBox.innerHTML = ic;
        const tTag = document.createElement('span');
        tTag.className = 'bp-r07-intro-card__tag';
        tTag.textContent = tag;
        const h = document.createElement('h2');
        h.textContent = title;
        const p = document.createElement('p');
        p.textContent = desc;
        card.append(icBox, tTag, h, p);
        card.addEventListener('click', () => goStep(targetStep));
        grid3.appendChild(card);
      });
      cardsWrap.appendChild(grid3);
      main.appendChild(cardsWrap);
      return;
    }

    // ===== STEPS 2-6 SHARE THE 3-COLUMN STITCH WORKSPACE =====
    const titles = {
      2: [bn ? 'পরিবারের তথ্য' : 'Family details', bn ? 'আপনার রক্তের গ্রুপ, পরিবারের সদস্য ও জরুরি যোগাযোগ নম্বর যোগ করুন।' : 'Add your blood group, family members, and call-first contacts.'],
      3: [bn ? 'লক স্ক্রিন' : 'Lock screen', bn ? 'জরুরি স্ট্রিপ ওয়ালপেপার তৈরি করে ডাউনলোড করুন।' : 'Customize and download your lock screen emergency wallpaper.'],
      4: [bn ? 'ওয়ালেট কার্ড' : 'Wallet card', bn ? 'মানিব্যাগে রাখার জন্য সামনে ও পেছনের কার্ড ডাউনলোড বা প্রিন্ট করুন।' : 'Download or print your compact wallet card beside your NID.'],
      5: [bn ? 'ফোন সেটআপ ও টেস্ট' : 'Phone setup and lock test', bn ? 'iPhone বা Android এ ২ মিনিটে মেডিকেল আইডি সেট করে যাচাই করুন।' : 'Set Medical ID in 2 minutes and verify it from your lock screen.'],
      6: [bn ? 'আপনি সুরক্ষিত' : "You're protected", bn ? 'আপনার জরুরি রক্তের গ্রুপ ও যোগাযোগ নম্বর প্রস্তুত।' : 'Your emergency blood group and contacts are ready.'],
    };
    const [hTitle, hSub] = titles[step];
    main.appendChild(makeHero(makeDropTitle(bn, hTitle, '', '', 'r07-step-title'), hSub));

    const wrap = document.createElement('div');
    wrap.className = 'bp-r07-wrap';
    const grid = document.createElement('div');
    grid.className = 'bp-r07-workspace';

    const center = document.createElement('section');
    center.className = 'bp-r07-main-card';

    const rightPane = document.createElement('aside');
    rightPane.className = 'bp-r07-preview-aside';

    function refreshRightPhone() {
      if (step === 2 || step === 3) {
        rightPane.innerHTML = '';
        const rh = document.createElement('h2');
        rh.className = 'bp-r07-side-title';
        rh.textContent = step === 2 ? (bn ? 'লাইভ প্রিভিউ' : 'Live preview') : (bn ? 'লক স্ক্রিন' : 'Lock screen');
        const cap = document.createElement('p');
        cap.className = 'bp-r07-side-cap';
        cap.textContent = step === 2
          ? (bn ? 'আপনি লিখলে সাথে সাথে আপডেট হয়।' : 'Updates as you enter your family details.')
          : (bn ? 'লক থাকলেও জরুরি স্ট্রিপ দৃশ্যমান থাকে।' : 'Emergency strip stays visible when locked.');
        rightPane.append(rh, buildPhoneMockup(state, bn, false), cap);
      }
    }

    // ---- STEP 2: FAMILY DETAILS ----
    if (step === 2) {
      const s1 = document.createElement('div');
      s1.className = 'bp-r07-block';
      const h1 = document.createElement('h2');
      h1.className = 'bp-r07-block-title';
      h1.textContent = bn ? '১. আপনি' : '1. You';

      const nameLbl = document.createElement('label');
      nameLbl.className = 'bp-flow-field';
      const nSp = document.createElement('span');
      nSp.className = 'bp-flow-label';
      nSp.textContent = bn ? 'আপনার পূর্ণ নাম' : 'Your full name';
      const nIn = document.createElement('input');
      nIn.type = 'text';
      nIn.className = 'bp-flow-input';
      nIn.placeholder = bn ? 'আপনার নাম লিখুন' : 'Enter your full name';
      nIn.value = state.name;
      nIn.addEventListener('input', () => { state.name = nIn.value; saveState(state); refreshRightPhone(); });
      nameLbl.append(nSp, nIn);

      const bgLbl = document.createElement('span');
      bgLbl.className = 'bp-flow-label';
      bgLbl.textContent = bn ? 'রক্তের গ্রুপ' : 'Blood group';
      const bgRow = document.createElement('div');
      bgRow.className = 'bp-r07-bg-row';
      const bgBtns = GROUPS.map((g) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r07-bg-chip${state.bloodGroup === g ? ' is-active' : ''}`;
        b.textContent = g;
        b.addEventListener('click', () => {
          state.bloodGroup = g;
          saveState(state);
          bgBtns.forEach((x, i) => x.classList.toggle('is-active', GROUPS[i] === g));
          refreshRightPhone();
        });
        bgRow.appendChild(b);
        return b;
      });
      s1.append(h1, nameLbl, bgLbl, bgRow);

      // 2. Family (Up to 4)
      const s2 = document.createElement('div');
      s2.className = 'bp-r07-block';
      const s2Head = document.createElement('div');
      s2Head.className = 'bp-flow-between';
      const h2 = document.createElement('h2');
      h2.className = 'bp-r07-block-title';
      h2.textContent = bn ? '২. পরিবার' : '2. Family';
      const maxBadge = document.createElement('span');
      maxBadge.className = 'bp-r03-pill-badge';
      maxBadge.textContent = bn ? 'সর্বোচ্চ ৪' : 'Up to 4';
      s2Head.append(h2, maxBadge);

      const famList = document.createElement('div');
      famList.className = 'bp-r07-fam-list';
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'bp-r06-add-text-btn';
      addBtn.addEventListener('click', () => {
        if (state.family.length >= 4) return;
        state.family.push({ name: '', rel: bn ? 'সদস্য' : 'Member', group: 'O+' });
        saveState(state);
        renderFamRows();
        refreshRightPhone();
      });

      function renderFamRows() {
        famList.innerHTML = '';
        state.family.forEach((m, idx) => {
          const row = document.createElement('div');
          row.className = 'bp-r07-fam-row';
          const av = document.createElement('span');
          av.className = 'bp-r07-fam-av';
          av.textContent = (m.name || m.rel || 'F').slice(0, 1).toUpperCase();
          const nF = document.createElement('input');
          nF.type = 'text';
          nF.className = 'bp-r07-mini-in';
          nF.placeholder = bn ? 'নাম' : 'Name';
          nF.value = m.name;
          nF.addEventListener('input', () => {
            m.name = nF.value;
            av.textContent = (m.name || m.rel || 'F').slice(0, 1).toUpperCase();
            saveState(state);
            refreshRightPhone();
          });
          const rF = document.createElement('input');
          rF.type = 'text';
          rF.className = 'bp-r07-mini-in';
          rF.placeholder = bn ? 'সম্পর্ক' : 'Relation';
          rF.value = m.rel;
          rF.addEventListener('input', () => { m.rel = rF.value; saveState(state); });
          const gSel = document.createElement('select');
          gSel.className = 'bp-r07-mini-sel';
          GROUPS.forEach((g) => {
            const o = document.createElement('option');
            o.value = g; o.textContent = g; o.selected = g === m.group;
            gSel.appendChild(o);
          });
          gSel.addEventListener('change', () => { m.group = gSel.value; saveState(state); refreshRightPhone(); });
          const rm = document.createElement('button');
          rm.type = 'button';
          rm.className = 'bp-r07-rm-btn';
          rm.setAttribute('aria-label', bn ? 'সরান' : 'Remove');
          rm.innerHTML = ICONS.close;
          rm.addEventListener('click', () => {
            state.family.splice(idx, 1);
            saveState(state);
            renderFamRows();
            refreshRightPhone();
          });
          row.append(av, nF, rF, gSel, rm);
          famList.appendChild(row);
        });
        addBtn.disabled = state.family.length >= 4;
        addBtn.innerHTML = ICONS.plus;
        const tSp = document.createElement('span');
        tSp.textContent = bn ? `পরিবারের সদস্য যোগ (${state.family.length}/৪)` : `Add family member (${state.family.length} of 4)`;
        addBtn.appendChild(tSp);
      }
      renderFamRows();
      s2.append(s2Head, famList, addBtn);

      // 3. Call-first contacts (Max 2)
      const s3 = document.createElement('div');
      s3.className = 'bp-r07-block';
      const s3Head = document.createElement('div');
      s3Head.className = 'bp-flow-between';
      const h3 = document.createElement('h2');
      h3.className = 'bp-r07-block-title';
      h3.textContent = bn ? '৩. প্রথম যোগাযোগ নম্বর' : '3. Call-first contacts';
      const max2 = document.createElement('span');
      max2.className = 'bp-r03-pill-badge';
      max2.textContent = bn ? 'সর্বোচ্চ ২' : 'Max 2';
      s3Head.append(h3, max2);

      const mkContactRow = (num, nameKey, phoneKey) => {
        const row = document.createElement('div');
        row.className = 'bp-r07-contact-row';
        const idxEl = document.createElement('span');
        idxEl.className = 'bp-r07-contact-idx';
        idxEl.textContent = `${num}.`;
        const nI = document.createElement('input');
        nI.type = 'text'; nI.className = 'bp-r07-mini-in';
        nI.placeholder = num === 1 ? (bn ? 'আম্মা / সম্পর্ক' : 'Name / relation') : (bn ? 'আব্বা / সম্পর্ক' : 'Name / relation');
        nI.value = state[nameKey];
        nI.addEventListener('input', () => { state[nameKey] = nI.value; saveState(state); refreshRightPhone(); });
        const pI = document.createElement('input');
        pI.type = 'tel'; pI.className = 'bp-r07-mini-in';
        pI.placeholder = '01XXXXXXXXX';
        pI.value = state[phoneKey];
        pI.addEventListener('input', () => { state[phoneKey] = pI.value; saveState(state); refreshRightPhone(); });
        const cIc = document.createElement('span');
        cIc.className = 'bp-r07-call-ic';
        cIc.innerHTML = ICONS.call;
        row.append(idxEl, nI, pI, cIc);
        return row;
      };
      s3.append(s3Head, mkContactRow(1, 'c1Name', 'c1Phone'), mkContactRow(2, 'c2Name', 'c2Phone'));

      center.append(s1, s2, s3, makeNavFoot(1, bn ? 'পরবর্তী: লক স্ক্রিন' : 'Next: Lock screen', () => goStep(3)));
      refreshRightPhone();
    }

    // ---- STEP 3: LOCK SCREEN ----
    else if (step === 3) {
      const head = document.createElement('div');
      head.className = 'bp-flow-between';
      const h = document.createElement('h2');
      h.className = 'bp-r07-block-title';
      h.textContent = bn ? 'ওয়ালপেপার ও স্ট্রিপ' : 'Wallpaper & strip';
      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'bp-r06-foot-btn is-primary bp-r07-sm-btn';
      dlBtn.innerHTML = ICONS.download;
      const dlSp = document.createElement('span');
      dlSp.textContent = bn ? 'ডাউনলোড' : 'Download';
      dlBtn.appendChild(dlSp);
      dlBtn.addEventListener('click', downloadWallpaper);
      head.append(h, dlBtn);

      // Family photo upload
      const photoRow = document.createElement('div');
      photoRow.className = 'bp-r07-setting-row';
      const phLbl = document.createElement('strong');
      phLbl.textContent = bn ? 'পরিবারের ছবি' : 'Family photo';
      const phBtn = document.createElement('label');
      phBtn.className = 'bp-r07-outline-pill';
      phBtn.textContent = bn ? 'ছবি বাছুন' : 'Choose photo';
      const fIn = document.createElement('input');
      fIn.type = 'file'; fIn.accept = 'image/*'; fIn.hidden = true;
      fIn.addEventListener('change', () => {
        const f = fIn.files?.[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { state.photoUrl = String(r.result || ''); refreshRightPhone(); };
        r.readAsDataURL(f);
      });
      phBtn.appendChild(fIn);
      photoRow.append(phLbl, phBtn);

      // Light / Dark theme toggle
      const themeRow = document.createElement('div');
      themeRow.className = 'bp-r07-setting-row';
      const tLbl = document.createElement('strong');
      tLbl.textContent = bn ? 'ওয়ালপেপার থিম' : 'Wallpaper theme';
      const seg = document.createElement('div');
      seg.className = 'bp-r06-seg bp-r07-seg-inline';
      [['light', bn ? 'লাইট' : 'Light'], ['dark', bn ? 'ডার্ক' : 'Dark']].forEach(([val, txt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r06-seg-btn${state.wallTheme === val ? ' is-active' : ''}`;
        b.textContent = txt;
        b.addEventListener('click', () => {
          state.wallTheme = val;
          saveState(state);
          seg.querySelectorAll('button').forEach((el, i) => el.classList.toggle('is-active', (i === 0 ? 'light' : 'dark') === val));
          refreshRightPhone();
        });
        seg.appendChild(b);
      });
      themeRow.append(tLbl, seg);

      // Card position slider
      const posRow = document.createElement('div');
      posRow.className = 'bp-r07-block';
      const pTop = document.createElement('div');
      pTop.className = 'bp-flow-between';
      const pLbl = document.createElement('strong');
      pLbl.textContent = bn ? 'কার্ডের অবস্থান' : 'Card position';
      const pVal = document.createElement('span');
      pVal.className = 'bp-r07-pos-val';
      pVal.textContent = `${state.cardPos}px`;
      pTop.append(pLbl, pVal);
      const slider = document.createElement('input');
      slider.type = 'range'; slider.min = '0'; slider.max = '160'; slider.value = String(state.cardPos);
      slider.className = 'bp-r07-slider';
      slider.addEventListener('input', () => {
        state.cardPos = Number(slider.value);
        pVal.textContent = `${state.cardPos}px`;
        saveState(state);
        refreshRightPhone();
      });
      posRow.append(pTop, slider);

      // Optional info toggles (Show QR, Show medical info)
      const optH = document.createElement('h3');
      optH.className = 'bp-r07-sub-h';
      optH.textContent = bn ? 'ঐচ্ছিক তথ্য' : 'Optional info';

      const mkSwitch = (key, title, desc, onToggle) => {
        const lbl = document.createElement('label');
        lbl.className = 'bp-flow-check-card bp-r07-switch-card';
        const copy = document.createElement('div');
        copy.className = 'bp-r07-switch-copy';
        const st = document.createElement('strong');
        st.textContent = title;
        const sm = document.createElement('span');
        sm.textContent = desc;
        copy.append(st, sm);
        const cb = document.createElement('input');
        cb.type = 'checkbox'; cb.checked = Boolean(state[key]);
        cb.addEventListener('change', () => {
          state[key] = cb.checked;
          saveState(state);
          if (onToggle) onToggle();
          refreshRightPhone();
        });
        lbl.append(copy, cb);
        return lbl;
      };

      const medWrap = document.createElement('div');
      medWrap.hidden = !state.showMed;
      const medIn = document.createElement('input');
      medIn.type = 'text'; medIn.className = 'bp-flow-input';
      medIn.placeholder = bn ? 'অ্যালার্জি বা জরুরি চিকিৎসা তথ্য' : 'Allergies or medical conditions';
      medIn.value = state.medNote;
      medIn.addEventListener('input', () => { state.medNote = medIn.value; saveState(state); refreshRightPhone(); });
      medWrap.appendChild(medIn);

      center.append(
        head,
        photoRow,
        themeRow,
        posRow,
        optH,
        mkSwitch('showQr', bn ? 'QR কোড দেখান' : 'Show QR', bn ? 'উদ্ধারকর্মীরা আপনার জরুরি তথ্যের জন্য কোড স্ক্যান করতে পারবেন।' : 'Let responders scan a code for your emergency details.'),
        mkSwitch('showMed', bn ? 'চিকিৎসা তথ্য দেখান' : 'Show medical info', bn ? 'লক স্ক্রিনে অ্যালার্জি বা শারীরিক অবস্থা যুক্ত করুন।' : 'Include allergies or conditions on your lock screen.', () => {
          medWrap.hidden = !state.showMed;
        }),
        medWrap,
        makeNavFoot(2, bn ? 'পরবর্তী: ওয়ালেট কার্ড' : 'Next: Wallet card', () => goStep(4))
      );
      refreshRightPhone();
    }

    // ---- STEP 4: WALLET CARD ----
    else if (step === 4) {
      const head = document.createElement('div');
      head.className = 'bp-flow-between';
      const h = document.createElement('h2');
      h.className = 'bp-r07-block-title';
      h.textContent = bn ? 'সামনে ও পেছনে' : 'Front & back';
      const btns = document.createElement('div');
      btns.className = 'bp-r07-btn-pair';
      const dlCard = document.createElement('button');
      dlCard.type = 'button';
      dlCard.className = 'bp-r06-foot-btn is-primary bp-r07-sm-btn';
      dlCard.innerHTML = ICONS.download;
      const dlSp = document.createElement('span');
      dlSp.textContent = bn ? 'কার্ড ডাউনলোড' : 'Download card';
      dlCard.appendChild(dlSp);
      dlCard.addEventListener('click', downloadWalletCard);
      const prBtn = document.createElement('button');
      prBtn.type = 'button';
      prBtn.className = 'bp-r06-foot-btn is-secondary bp-r07-sm-btn';
      prBtn.innerHTML = ICONS.print;
      const prSp = document.createElement('span');
      prSp.textContent = bn ? 'প্রিন্ট' : 'Print';
      prBtn.appendChild(prSp);
      prBtn.addEventListener('click', () => window.print());
      btns.append(dlCard, prBtn);
      head.append(h, btns);

      const front = document.createElement('div');
      front.className = 'bp-r07-wallet-card is-front';
      const fTop = document.createElement('div');
      fTop.className = 'bp-flow-between';
      const fb = document.createElement('strong');
      fb.className = 'bp-r07-wallet-brand';
      fb.textContent = 'BloodPulse · Family shield';
      const fTag = document.createElement('span');
      fTag.className = 'bp-r03-pill-badge';
      fTag.textContent = bn ? 'সামনে' : 'Front';
      fTop.append(fb, fTag);

      const fMid = document.createElement('div');
      fMid.className = 'bp-flow-between';
      const fNameWrap = document.createElement('div');
      const fCallLbl = document.createElement('span');
      fCallLbl.className = 'bp-r07-wallet-lbl';
      fCallLbl.textContent = bn ? 'জরুরি অবস্থায় কল করুন' : 'In emergency call';
      const fName = document.createElement('strong');
      fName.className = 'bp-r07-wallet-name';
      fName.textContent = state.name || (bn ? 'আপনার নাম' : 'Your name');
      fNameWrap.append(fCallLbl, fName);
      const fBg = document.createElement('span');
      fBg.className = 'bp-r07-wallet-bg';
      fBg.textContent = state.bloodGroup;
      fMid.append(fNameWrap, fBg);

      const fContacts = document.createElement('div');
      fContacts.className = 'bp-r07-wallet-contacts';
      [
        [bn ? `প্রথমে কল · ${state.c1Rel}` : `Call first · ${state.c1Rel}`, `${state.c1Name || '—'} · ${state.c1Phone || '—'}`],
        [bn ? `দ্বিতীয় কল · ${state.c2Rel}` : `Call second · ${state.c2Rel}`, `${state.c2Name || '—'} · ${state.c2Phone || '—'}`],
      ].forEach(([k, v]) => {
        const cell = document.createElement('div');
        const kl = document.createElement('span');
        kl.textContent = k;
        const vl = document.createElement('strong');
        vl.textContent = v;
        cell.append(kl, vl);
        fContacts.appendChild(cell);
      });
      front.append(fTop, fMid, fContacts);

      const back = document.createElement('div');
      back.className = 'bp-r07-wallet-card is-back';
      const bTop = document.createElement('div');
      bTop.className = 'bp-flow-between';
      const bh = document.createElement('strong');
      bh.className = 'bp-r07-wallet-brand';
      bh.textContent = bn ? 'পরিবারের রক্তের গ্রুপ' : 'Family blood groups';
      const bTag = document.createElement('span');
      bTag.className = 'bp-r03-pill-badge';
      bTag.textContent = bn ? 'পেছনে · অফলাইন' : 'Back · Offline';
      bTop.append(bh, bTag);

      const famChips = document.createElement('div');
      famChips.className = 'bp-r07-fam-chips';
      const activeFam = state.family.filter((m) => m.name.trim());
      if (activeFam.length === 0) {
        const em = document.createElement('span');
        em.className = 'bp-r07-side-cap';
        em.textContent = bn ? 'ধাপ ২-এ পরিবারের সদস্য যোগ করুন।' : 'Add family members in Step 2.';
        famChips.appendChild(em);
      } else {
        activeFam.forEach((m) => {
          const chip = document.createElement('span');
          chip.className = 'bp-r07-fam-chip';
          chip.textContent = `${m.name} ${m.group}`;
          famChips.appendChild(chip);
        });
      }
      const bNote = document.createElement('p');
      bNote.className = 'bp-r07-wallet-foot';
      bNote.textContent = bn ? 'এই কার্ডটি আপনার NID কার্ডের পাশে মানিব্যাগে রাখুন।' : 'Keep this card in your wallet beside your NID.';
      back.append(bTop, famChips, bNote);

      center.append(head, front, back, makeNavFoot(3, bn ? 'পরবর্তী: ফোন সেটআপ' : 'Next: Phone setup', () => goStep(5)));

      // Right pane: Actual card size proportion
      const rh = document.createElement('h2');
      rh.className = 'bp-r07-side-title';
      rh.textContent = bn ? 'কার্ডের মাপ' : 'Card size';
      const szNote = document.createElement('p');
      szNote.className = 'bp-r07-side-cap';
      szNote.textContent = 'Front (85.6 × 54 mm)';
      const miniF = document.createElement('div');
      miniF.className = 'bp-r07-mini-wallet is-front';
      miniF.textContent = `${state.name || 'Your name'} · ${state.bloodGroup}`;
      const miniB = document.createElement('div');
      miniB.className = 'bp-r07-mini-wallet is-back';
      miniB.textContent = activeFam.length ? activeFam.map((m) => `${m.name} ${m.group}`).join(' · ') : 'Keep beside your NID.';
      const cap = document.createElement('p');
      cap.className = 'bp-r07-side-cap';
      cap.textContent = bn ? 'আসল মানিব্যাগের কার্ডের অনুপাত।' : 'Actual wallet card proportion.';
      rightPane.append(rh, szNote, miniF, miniB, cap);
    }

    // ---- STEP 5: PHONE SETUP & LOCK TEST ----
    else if (step === 5) {
      const h = document.createElement('h2');
      h.className = 'bp-r07-block-title';
      h.textContent = bn ? 'ফোন সেটআপ' : 'Phone setup';

      const osGrid = document.createElement('div');
      osGrid.className = 'bp-r07-two-col';
      [
        ['iPhone', bn
          ? ['Health অ্যাপ খুলুন', 'আপনার প্রোফাইল ছবিতে ট্যাপ করুন', 'Medical ID → Edit চাপুন', 'রক্তের গ্রুপ ও ২টি নম্বর যোগ করুন', '"Show When Locked" চালু করুন']
          : ['Open the Health app', 'Tap your profile picture', 'Tap Medical ID then Edit', 'Add blood group and 2 contacts', 'Turn on "Show When Locked"']],
        ['Android', bn
          ? ['ফোনের Settings খুলুন', 'Safety & emergency-এ ট্যাপ করুন', 'রক্তের গ্রুপ ও ২টি নম্বর যোগ করুন', '"Show on lock screen" চালু করুন']
          : ['Open Settings on your phone', 'Tap Safety & emergency', 'Add blood group and 2 contacts', 'Turn on "Show on lock screen"']],
      ].forEach(([osName, steps]) => {
        const box = document.createElement('div');
        box.className = 'bp-r07-os-card';
        const oh = document.createElement('h3');
        oh.textContent = osName;
        const ol = document.createElement('ol');
        steps.forEach((s) => {
          const li = document.createElement('li');
          li.textContent = s;
          ol.appendChild(li);
        });
        box.append(oh, ol);
        osGrid.appendChild(box);
      });

      const testCard = document.createElement('div');
      testCard.className = 'bp-r07-test-box';
      const tTop = document.createElement('div');
      tTop.className = 'bp-flow-between';
      const th = document.createElement('h3');
      th.className = 'bp-r07-sub-h';
      th.textContent = bn ? 'পরীক্ষা করুন' : 'Test it';
      const testBtn = document.createElement('button');
      testBtn.type = 'button';
      testBtn.className = `bp-r07-test-pill${state.tested ? ' is-tested' : ''}`;
      testBtn.innerHTML = ICONS.checkCircle;
      const tSp = document.createElement('span');
      tSp.textContent = state.tested ? (bn ? 'আমি পরীক্ষা করেছি ✓' : 'I tested it ✓') : (bn ? 'পরীক্ষিত হিসেবে চিহ্নিত' : 'I tested it');
      testBtn.appendChild(tSp);
      testBtn.addEventListener('click', () => {
        state.tested = !state.tested;
        saveState(state);
        testBtn.classList.toggle('is-tested', state.tested);
        tSp.textContent = state.tested ? (bn ? 'আমি পরীক্ষা করেছি ✓' : 'I tested it ✓') : (bn ? 'পরীক্ষিত হিসেবে চিহ্নিত' : 'I tested it');
      });
      tTop.append(th, testBtn);
      const ul = document.createElement('ul');
      ul.className = 'bp-r07-check-ul';
      (bn
        ? ['ফোন লক করে Emergency ট্যাপ করুন', 'রক্তের গ্রুপ ও ২টি নম্বর দেখা যাচ্ছে কিনা নিশ্চিত করুন', 'ওয়ালেট কার্ডটি আপনার মানিব্যাগে রাখুন']
        : ['Lock your phone and tap Emergency', 'Check blood group and 2 numbers appear', 'Put your wallet card inside your wallet']
      ).forEach((tx) => {
        const li = document.createElement('li');
        li.textContent = tx;
        ul.appendChild(li);
      });
      testCard.append(tTop, ul);

      center.append(h, osGrid, testCard, makeNavFoot(4, bn ? 'সম্পন্ন' : 'Done', () => goStep(6)));

      // Right pane: Emergency View mockup
      const rh = document.createElement('h2');
      rh.className = 'bp-r07-side-title';
      rh.textContent = bn ? 'জরুরি ভিউ' : 'Emergency view';
      const emCard = document.createElement('div');
      emCard.className = 'bp-r07-em-mock';
      const emHead = document.createElement('div');
      emHead.className = 'bp-r07-em-mock__head';
      emHead.innerHTML = ICONS.med;
      const emT = document.createElement('strong');
      emT.textContent = bn ? 'মেডিকেল আইডি · লকড' : 'Medical ID · Locked';
      emHead.appendChild(emT);
      const emRows = document.createElement('div');
      emRows.className = 'bp-r07-em-mock__body';
      const nmR = document.createElement('div');
      nmR.className = 'bp-flow-between';
      const nmS = document.createElement('strong');
      nmS.textContent = state.name || 'Your name';
      const bgS = document.createElement('span');
      bgS.className = 'bp-r07-phone__bg';
      bgS.textContent = state.bloodGroup;
      nmR.append(nmS, bgS);
      const c1P = document.createElement('p');
      c1P.textContent = `${state.c1Name || state.c1Rel}: ${state.c1Phone || '—'}`;
      const c2P = document.createElement('p');
      c2P.textContent = `${state.c2Name || state.c2Rel}: ${state.c2Phone || '—'}`;
      const tip = document.createElement('div');
      tip.className = 'bp-r07-em-tip';
      tip.innerHTML = ICONS.call;
      const tipT = document.createElement('span');
      tipT.textContent = bn ? 'আনলক ছাড়াই কল করতে ট্যাপ করুন' : 'Tap to call without unlocking';
      tip.appendChild(tipT);
      emRows.append(nmR, c1P, c2P, tip);
      emCard.append(emHead, emRows);
      const cap = document.createElement('p');
      cap.className = 'bp-r07-side-cap';
      cap.textContent = bn ? 'লক স্ক্রিন থেকে যে কেউ এটি দেখতে পান কিনা যাচাই করুন।' : 'Check that anyone can see this from the lock screen.';
      rightPane.append(rh, emCard, cap);
    }

    // ---- STEP 6: FINISH (soft blue per locked brand rule!) ----
    else {
      const okWrap = document.createElement('div');
      okWrap.className = 'bp-r07-finish-head';
      const okCircle = document.createElement('span');
      okCircle.className = 'bp-flow-success-circle';
      okCircle.innerHTML = ICONS.checkCircle;
      const h = document.createElement('h2');
      h.className = 'bp-r07-finish-title';
      h.textContent = bn ? 'আপনি সুরক্ষিত' : "You're protected";
      const sub = document.createElement('p');
      sub.className = 'bp-r07-side-cap';
      sub.textContent = bn ? 'আপনার জরুরি রক্তের গ্রুপ ও যোগাযোগ নম্বর প্রস্তুত।' : 'Your emergency blood group and contacts are ready.';
      okWrap.append(okCircle, h, sub);

      const sumTable = document.createElement('div');
      sumTable.className = 'bp-flow-summary-table';
      const contactList = [state.c1Name || state.c1Rel, state.c2Name || state.c2Rel].filter(Boolean).join(', ');
      [
        [bn ? 'রক্তের গ্রুপ' : 'Blood group', state.bloodGroup],
        [bn ? 'জরুরি যোগাযোগ' : 'Call-first contacts', bn ? `২টি নম্বর (${contactList || '—'})` : `2 contacts (${contactList || '—'})`],
        [bn ? 'সংরক্ষিত ফাইল' : 'Saved files', bn ? 'ওয়ালপেপার ও ওয়ালেট কার্ড প্রস্তুত' : 'Wallpaper and card ready'],
      ].forEach(([k, v]) => {
        const r = document.createElement('div');
        r.className = 'bp-flow-summary-row';
        const ks = document.createElement('span'); ks.textContent = k;
        const vs = document.createElement('strong'); vs.textContent = v;
        r.append(ks, vs);
        sumTable.appendChild(r);
      });

      const utilRow = document.createElement('div');
      utilRow.className = 'bp-r07-btn-pair';
      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'bp-r06-foot-btn is-secondary bp-r07-sm-btn';
      shareBtn.innerHTML = ICONS.share;
      const shSp = document.createElement('span');
      shSp.textContent = bn ? 'পরিবারকে জানান' : 'Tell your family';
      shareBtn.appendChild(shSp);
      shareBtn.addEventListener('click', async () => {
        const txt = `BloodPulse Family shield: ${state.name || 'I'} set up emergency blood info (${state.bloodGroup}) and lock screen contacts.`;
        if (navigator.share) {
          try { await navigator.share({ title: 'Family shield', text: txt }); return; } catch { /* ignore */ }
        }
        await navigator.clipboard?.writeText(txt).catch(() => {});
        shSp.textContent = bn ? 'কপি হয়েছে ✓' : 'Copied ✓';
      });
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'bp-r06-foot-btn is-secondary bp-r07-sm-btn';
      editBtn.innerHTML = ICONS.edit;
      const edSp = document.createElement('span');
      edSp.textContent = bn ? 'তথ্য সম্পাদনা' : 'Edit details';
      editBtn.appendChild(edSp);
      editBtn.addEventListener('click', () => goStep(2));
      utilRow.append(shareBtn, editBtn);

      center.append(
        okWrap,
        sumTable,
        utilRow,
        makeNavFoot(5, bn ? 'ওয়েব অ্যাপ খুলুন' : 'Continue in the app', () => window.open(EXTERNAL_LINKS.webApp, '_blank', 'noopener,noreferrer'))
      );

      const rh = document.createElement('h2');
      rh.className = 'bp-r07-side-title';
      rh.textContent = bn ? 'ব্যবহারের জন্য প্রস্তুত' : 'Ready to use';
      const miniW = document.createElement('div');
      miniW.className = 'bp-r07-mini-wallet is-front';
      miniW.textContent = `${state.name || 'Your name'} · ${state.bloodGroup}`;
      const cap = document.createElement('p');
      cap.className = 'bp-r07-side-cap';
      cap.textContent = bn ? 'ওয়ালপেপার ও ওয়ালেট কার্ড আপনার ডিভাইসে সংরক্ষিত হয়।' : 'Wallpaper and wallet card are saved on your device.';
      rightPane.append(rh, buildPhoneMockup(state, bn, true), miniW, cap);
    }

    grid.append(makeStepSidebar(), center, rightPane);
    wrap.appendChild(grid);
    main.appendChild(wrap);
  }

  render();
}

bootPage({ activeTab: 'blood', render: renderFamilyShield });
