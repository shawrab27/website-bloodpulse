/**
 * R14 My Profile (profile.html) — all 5 Stitch desktop/mobile screens:
 *  - ?view=signed-out  (default) Get your Donor Card + Sign in options + Sample card
 *  - ?view=signed-in   3D-flippable Donor Card, Units/Rank/XP, 90-day SVG ring + .ics, 4/6 badges, Timeline, Family shield
 *  - ?view=incomplete  30% progress banner, locked card & badges, interactive completion form
 *  - ?view=share-kit   3-col Share Kit (Card PNG, "I am a donor" Frame PNG, Locked certificate)
 *  - ?view=verified    Public QR Donor Verification record (soft-blue Verified, phones hidden)
 * Demo profile data is strictly behind DEMO_MODE. No user text ever enters innerHTML.
 */
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { DEMO_MODE, DEMO_PROFILE_DATA } from '../demo/demoData.js';
import { bootPage } from '../shared/pageBoot.js';
import { openSignInModal } from '../shared/accountModal.js';
import { getLang, toggleLang } from '../shared/i18n.js';
import { getTextSize, setTextSize, getTheme, toggleTheme } from '../shared/theme.js';
import { triggerCanvasDownload, drawRoundedRect } from '../shared/downloadCanvas.js';

const ICONS = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  qr: '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" fill="currentColor"><rect x="4" y="4" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="9" y="9" width="4" height="4"/><rect x="30" y="4" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="35" y="9" width="4" height="4"/><rect x="4" y="30" width="14" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="9" y="35" width="4" height="4"/><rect x="24" y="24" width="5" height="5"/><rect x="32" y="24" width="5" height="5"/><rect x="24" y="32" width="5" height="5"/><rect x="32" y="34" width="11" height="10"/></svg>',
  cal: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  award: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M8.5 13L7 21l5-3 5 3-1.5-8"/></svg>',
  drop: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.8C12 2.8 5.5 10.6 5.5 15a6.5 6.5 0 0 0 13 0C18.5 10.6 12 2.8 12 2.8z"/></svg>',
  verified: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M12 2l2.4 2.1 3.1-.3 1.1 2.9 2.7 1.5-.8 3 .8 3-2.7 1.5-1.1 2.9-3.1-.3L12 22l-2.4-2.1-3.1.3-1.1-2.9-2.7-1.5.8-3-.8-3 2.7-1.5 1.1-2.9 3.1.3L12 2zm-1.1 13.4l5.2-5.2-1.4-1.4-3.8 3.8-1.9-1.9-1.4 1.4 3.3 3.3z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  flip: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg>',
  download: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 19h16"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  shield: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.1-7 9.8C8 19.1 5 15.5 5 11V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
};

function makeDropTitle(bn, plain, pre, mid, post) {
  const h1 = document.createElement('h1');
  h1.className = 'bp-r14-hero__title';
  if (bn || !pre) {
    h1.textContent = plain;
    return h1;
  }
  h1.setAttribute('aria-label', `${pre}${mid}i${post}`);
  const s1 = document.createElement('span');
  s1.className = 'bp-r03-title-seg1';
  s1.textContent = `${pre}${mid}`;
  const di = document.createElement('span');
  di.className = 'bp-r03-drop-i';
  di.innerHTML =
    '<span class="bp-r03-drop-i__stem">i</span><svg viewBox="0 0 14 18" class="bp-r03-drop-i__drop" aria-hidden="true"><path d="M7 1 C7 1, 1.5 7.8, 1.5 11.5 C1.5 14.5, 3.9 16.8, 7 16.8 C10.1 16.8, 12.5 14.5, 12.5 11.5 C12.5 7.8, 7 1, 7 1 Z" fill="#C4001D"></path><path d="M4.2 11.6 C4.2 9.9, 5.1 8.1, 6.1 6.3" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" stroke-linecap="round"></path></svg>';
  const s2 = document.createElement('span');
  s2.className = 'bp-r03-title-seg2';
  s2.textContent = post;
  h1.append(s1, di, s2);
  return h1;
}

function downloadIcsReminder(name, dateStr) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BloodPulse//Donor Reminder//EN',
    'BEGIN:VEVENT',
    `SUMMARY:Next safe blood donation — ${name}`,
    'DTSTART;VALUE=DATE:20270118',
    'DTEND;VALUE=DATE:20270119',
    `DESCRIPTION:90-day recovery complete (${dateStr}). Donate voluntarily and safely.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bloodpulse-next-donation.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

async function downloadCardPng(profile, frameMode = false) {
  const W = frameMode ? 1080 : 1020;
  const H = frameMode ? 1080 : 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#4A0B15');
  grad.addColorStop(1, '#9E011C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (frameMode) {
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2 - 40, 270, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px "Anek Latin", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('I AM A DONOR', W / 2, H - 150);
    ctx.font = '700 36px "Anek Latin", sans-serif';
    ctx.fillText(`${profile.name} · ${profile.blood}`, W / 2, H - 90);
  } else {
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 36);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 30px "Anek Latin", sans-serif';
    ctx.fillText('BloodPulse · Donor Card (Sample)', 90, 120);
    ctx.font = '800 62px "Anek Latin", sans-serif';
    ctx.fillText(profile.name, 90, 260);
    ctx.font = '600 32px "Anek Latin", sans-serif';
    ctx.fillStyle = '#FFD6DA';
    ctx.fillText(`${profile.location} · ${profile.idCode}`, 90, 320);
    ctx.fillText(`${profile.tier}`, 90, 520);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 108px "Anek Latin", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(profile.blood, W - 90, 290);
  }

  await triggerCanvasDownload(canvas, frameMode ? 'bloodpulse-i-am-a-donor.png' : 'bloodpulse-donor-card.png');
}

function renderProfile(main) {
  const bn = getLang() === 'bn';
  document.body.classList.add('bp-page-r14');

  const params = new URLSearchParams(window.location.search);
  const allowedViews = ['signed-out', 'signed-in', 'incomplete', 'share-kit', 'verified'];
  let view = allowedViews.includes(params.get('view') || '') ? params.get('view') : 'signed-out';
  if (!DEMO_MODE && view !== 'signed-out' && view !== 'verified') view = 'signed-out';

  let cardFlipped = false;
  let profile = DEMO_PROFILE_DATA
    ? { ...DEMO_PROFILE_DATA }
    : {
        name: 'Your name',
        blood: 'O+',
        location: 'District · Voluntary Donor',
        idCode: 'BP-SAMPLE',
        tier: 'Sample Donor',
        lastVerified: '—',
        units: 0,
        rank: '—',
        xp: '0',
        daysElapsed: 0,
        daysTotal: 90,
        nextEligible: '—',
        badges: [],
        timeline: [],
      };

  function go(next) {
    view = next;
    cardFlipped = false;
    const url = new URL(window.location.href);
    if (next === 'signed-out') url.search = '';
    else url.searchParams.set('view', next);
    window.history.replaceState({}, '', url);
    paint();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function buildDevSwitcher() {
    if (!DEMO_MODE) return null;
    const bar = document.createElement('div');
    bar.className = 'bp-pr-switcher';
    const lbl = document.createElement('span');
    lbl.className = 'bp-pr-switcher__lbl';
    lbl.textContent = bn ? 'ডেমো প্রিভিউ:' : 'Preview state:';
    bar.appendChild(lbl);
    [
      ['signed-out', bn ? 'সাইন আউট' : 'Signed out'],
      ['signed-in', bn ? 'সাইন ইন' : 'Signed in'],
      ['incomplete', bn ? 'অসম্পূর্ণ (৩০%)' : 'Incomplete'],
      ['share-kit', bn ? 'শেয়ার কিট' : 'Share kit'],
      ['verified', bn ? 'যাচাই কার্ড' : 'Verified QR'],
    ].forEach(([id, txt]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bp-r11-jump-chip${view === id ? ' is-active-red' : ''}`;
      b.textContent = txt;
      b.addEventListener('click', () => go(id));
      bar.appendChild(b);
    });
    return bar;
  }

  function makeHero({ plain, pre, mid, post, lead, crumb, action }) {
    const hero = document.createElement('section');
    hero.className = 'bp-r14-hero';
    const inner = document.createElement('div');
    inner.className = 'bp-r14-hero__inner';

    const crumbRow = document.createElement('div');
    crumbRow.className = 'bp-r03-crumb-row';
    const back = document.createElement('a');
    back.className = 'bp-breadcrumb__back bp-r03-back';
    back.href = view === 'signed-out' ? ROUTES.home : './profile.html';
    back.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
    back.innerHTML = ICONS.back;
    if (view !== 'signed-out') {
      back.addEventListener('click', (e) => {
        e.preventDefault();
        go('signed-out');
      });
    }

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
    curr.textContent = crumb;
    nav.append(a1, sep, curr);
    crumbRow.append(back, nav);

    const row = document.createElement('div');
    row.className = 'bp-r11-hero__row';
    const copy = document.createElement('div');
    copy.className = 'bp-r14-hero__copy';
    const h1 = makeDropTitle(bn, plain, pre, mid, post);
    const p = document.createElement('p');
    p.className = 'bp-r14-hero__lead';
    p.textContent = lead;
    copy.append(h1, p);
    row.appendChild(copy);
    if (action) row.appendChild(action);

    inner.append(crumbRow, row);
    const sw = buildDevSwitcher();
    if (sw) inner.appendChild(sw);
    hero.appendChild(inner);
    return hero;
  }

  function buildSettingsSection() {
    const extraGrid = document.createElement('div');
    extraGrid.className = 'bp-pr-grid-2';

    const shareCard = document.createElement('article');
    shareCard.className = 'bp-pr-card';
    const sh = document.createElement('h2');
    sh.className = 'bp-pr-sec-title';
    sh.textContent = bn ? 'শেয়ার কিট' : 'Share Kit';
    const sp = document.createElement('p');
    sp.className = 'bp-pr-muted';
    sp.textContent = bn
      ? 'বন্ধু ও পরিবারের সাথে BloodPulse শেয়ার করে স্বেচ্ছা রক্তদানে উৎসাহিত করুন।'
      : 'Share BloodPulse with friends and family to grow voluntary blood donation.';
    const copyStatus = document.createElement('span');
    copyStatus.className = 'bp-pr-copy-ok';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'bp-st-btn is-secondary';
    copyBtn.textContent = bn ? 'শেয়ার লিংক কপি করুন' : 'Copy share message';
    copyBtn.addEventListener('click', () => {
      const msg = bn
        ? 'আজ আপনার দান, আজ ওদের প্রাণ। BloodPulse-এ যুক্ত হোন: https://bloodpulse-283dc.web.app/'
        : 'You give today, They live today. Join BloodPulse: https://bloodpulse-283dc.web.app/';
      navigator.clipboard?.writeText(msg).catch(() => {});
      copyStatus.textContent = bn ? '✓ কপি হয়েছে!' : '✓ Copied to clipboard!';
    });
    shareCard.append(sh, sp, copyBtn, copyStatus);

    const setCard = document.createElement('article');
    setCard.id = 'settings';
    setCard.className = 'bp-pr-card';
    const setH = document.createElement('h2');
    setH.className = 'bp-pr-sec-title';
    setH.textContent = bn ? 'সেটিংস ও টেক্সট সাইজ' : 'Settings & Text Size';
    const sizeLbl = document.createElement('label');
    sizeLbl.htmlFor = 'bp-settings-ts';
    sizeLbl.className = 'bp-pr-strong';
    const curSize = getTextSize();
    sizeLbl.textContent = `${bn ? 'টেক্সট সাইজ' : 'Text size'}: ${curSize}%`;
    const range = document.createElement('input');
    range.id = 'bp-settings-ts';
    range.type = 'range';
    range.min = '90';
    range.max = '130';
    range.step = '5';
    range.value = String(curSize);
    range.className = 'bp-pr-range';
    range.addEventListener('input', () => {
      const next = setTextSize(range.value);
      sizeLbl.textContent = `${bn ? 'টেক্সট সাইজ' : 'Text size'}: ${next}%`;
    });
    const tRow = document.createElement('div');
    tRow.className = 'bp-pr-row-wrap';
    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'bp-st-btn is-secondary';
    themeBtn.textContent = getTheme() === 'dark' ? (bn ? 'লাইট থিম' : 'Switch to Light') : (bn ? 'ডার্ক থিম' : 'Switch to Dark');
    themeBtn.addEventListener('click', () => {
      const next = toggleTheme();
      themeBtn.textContent = next === 'dark' ? (bn ? 'লাইট থিম' : 'Switch to Light') : (bn ? 'ডার্ক থিম' : 'Switch to Dark');
    });
    const langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.className = 'bp-st-btn is-secondary';
    langBtn.textContent = bn ? 'English-এ পরিবর্তন' : 'Switch to বাংলা';
    langBtn.addEventListener('click', () => toggleLang());
    tRow.append(themeBtn, langBtn);
    setCard.append(setH, sizeLbl, range, tRow);

    extraGrid.append(shareCard, setCard);
    return extraGrid;
  }

  function paint() {
    main.innerHTML = '';

    // ===== VIEW: VERIFIED DONOR (PUBLIC QR RECORD) =====
    if (view === 'verified') {
      main.appendChild(
        makeHero({
          plain: bn ? 'ডোনার যাচাইকরণ' : 'Donor Verification',
          pre: '',
          mid: '',
          post: '',
          lead: bn
            ? 'BloodPulse QR থেকে পাবলিক রেকর্ড · ফোন নম্বর সর্বদা গোপন থাকে।'
            : 'Public record from BloodPulse QR · Phone numbers are kept private.',
          crumb: bn ? 'যাচাইকরণ' : 'Verify donor',
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r14-body';
      const card = document.createElement('section');
      card.className = 'bp-pr-verify-card';

      const pill = document.createElement('span');
      pill.className = 'bp-pr-soft-pill';
      pill.innerHTML = ICONS.verified;
      const pt = document.createElement('span');
      pt.textContent = bn ? 'যাচাইকৃত রক্তদাতা (নমুনা)' : 'Verified donor (Sample)';
      pill.appendChild(pt);

      const h2 = document.createElement('h2');
      h2.className = 'bp-pr-verify-name';
      h2.textContent = profile.name;
      const loc = document.createElement('p');
      loc.className = 'bp-pr-muted';
      loc.textContent = profile.location;

      const rows = document.createElement('div');
      rows.className = 'bp-r08-info-rows';
      [
        [bn ? 'রক্তের গ্রুপ' : 'Blood group', profile.blood],
        [bn ? 'স্তর' : 'Tier', profile.tier],
        [bn ? 'সর্বশেষ যাচাই' : 'Last verified', profile.lastVerified],
      ].forEach(([k, v]) => {
        const r = document.createElement('div');
        r.className = 'bp-r08-info-row';
        const ks = document.createElement('span');
        ks.className = 'bp-r08-info-row__k';
        ks.textContent = k;
        const vs = document.createElement('span');
        vs.className = 'bp-r08-info-row__v';
        vs.textContent = v;
        r.append(ks, vs);
        rows.appendChild(r);
      });

      const appBtn = document.createElement('a');
      appBtn.className = 'bp-st-btn is-primary is-lg';
      appBtn.href = EXTERNAL_LINKS.webApp;
      appBtn.target = '_blank';
      appBtn.rel = 'noopener noreferrer';
      appBtn.textContent = bn ? 'অ্যাপে চালিয়ে যান' : 'Continue in the app';

      const lockNote = document.createElement('p');
      lockNote.className = 'bp-pr-lock-note';
      lockNote.innerHTML = ICONS.lock;
      const lt = document.createElement('span');
      lt.textContent = bn ? 'BloodPulse যাচাইকৃত · ফোন নম্বর কখনোই দেখানো হয় না' : 'Verified by BloodPulse · Phone numbers are never shown publicly';
      lockNote.appendChild(lt);

      card.append(pill, h2, loc, rows, appBtn, lockNote);
      wrap.appendChild(card);
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: SHARE KIT =====
    if (view === 'share-kit') {
      main.appendChild(
        makeHero({
          plain: bn ? 'শেয়ার কিট' : 'Share Kit',
          pre: '',
          mid: '',
          post: '',
          lead: bn
            ? 'আপনার ডোনার কার্ড, "I am a donor" ফটো ফ্রেম বা সার্টিফিকেট শেয়ার করুন।'
            : 'Share your donor card, "I am a donor" photo frame, or confirmed donation certificate.',
          crumb: bn ? 'শেয়ার কিট' : 'Share Kit',
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r14-body';
      const grid3 = document.createElement('div');
      grid3.className = 'bp-st-grid-3';

      // Card 1: Card image
      const c1 = document.createElement('article');
      c1.className = 'bp-pr-card';
      const h1 = document.createElement('h2');
      h1.className = 'bp-pr-sec-title';
      h1.textContent = bn ? 'কার্ড ইমেজ' : 'Card image';
      const prev1 = document.createElement('div');
      prev1.className = 'bp-pr-mini-card';
      const p1t = document.createElement('strong');
      p1t.textContent = `${profile.name} · ${profile.blood}`;
      const p1s = document.createElement('small');
      p1s.textContent = `${profile.tier} · ${profile.location}`;
      const qrBox = document.createElement('div');
      qrBox.className = 'bp-pr-mini-qr';
      qrBox.innerHTML = ICONS.qr;
      prev1.append(p1t, p1s, qrBox);
      const dl1 = document.createElement('button');
      dl1.type = 'button';
      dl1.className = 'bp-st-btn is-primary';
      dl1.innerHTML = ICONS.download;
      const d1t = document.createElement('span');
      d1t.textContent = bn ? 'ডাউনলোড PNG' : 'Download PNG';
      dl1.appendChild(d1t);
      dl1.addEventListener('click', () => downloadCardPng(profile, false));
      c1.append(h1, prev1, dl1);

      // Card 2: "I am a donor" frame
      const c2 = document.createElement('article');
      c2.className = 'bp-pr-card';
      const h2 = document.createElement('h2');
      h2.className = 'bp-pr-sec-title';
      h2.textContent = bn ? '"আমি একজন রক্তদাতা" ফ্রেম' : '"I am a donor" frame';
      const prev2 = document.createElement('div');
      prev2.className = 'bp-pr-frame-box';
      const ring = document.createElement('div');
      ring.className = 'bp-pr-frame-ring';
      ring.textContent = profile.blood;
      const fCap = document.createElement('strong');
      fCap.textContent = bn ? 'আমি একজন রক্তদাতা' : 'I am a donor';
      prev2.append(ring, fCap);
      const dl2 = document.createElement('button');
      dl2.type = 'button';
      dl2.className = 'bp-st-btn is-primary';
      dl2.innerHTML = ICONS.download;
      const d2t = document.createElement('span');
      d2t.textContent = bn ? 'ফ্রেম ডাউনলোড' : 'Download frame';
      dl2.appendChild(d2t);
      dl2.addEventListener('click', () => downloadCardPng(profile, true));
      c2.append(h2, prev2, dl2);

      // Card 3: Locked certificate
      const c3 = document.createElement('article');
      c3.className = 'bp-pr-card';
      const h3 = document.createElement('h2');
      h3.className = 'bp-pr-sec-title';
      h3.textContent = bn ? 'সার্টিফিকেট' : 'Certificate';
      const lockBox = document.createElement('div');
      lockBox.className = 'bp-pr-locked-box';
      lockBox.innerHTML = ICONS.lock;
      const lt1 = document.createElement('strong');
      lt1.textContent = bn ? 'সার্টিফিকেট লক করা আছে' : 'Certificate locked';
      const lt2 = document.createElement('p');
      lt2.className = 'bp-pr-muted';
      lt2.textContent = bn
        ? 'শুধুমাত্র নিশ্চিত রক্তদানের জন্য সার্টিফিকেট দেওয়া হয়।'
        : 'Certificates are only issued for confirmed hospital donations.';
      lockBox.append(lt1, lt2);
      const chkBtn = document.createElement('a');
      chkBtn.className = 'bp-st-btn is-secondary';
      chkBtn.href = EXTERNAL_LINKS.webApp;
      chkBtn.target = '_blank';
      chkBtn.rel = 'noopener noreferrer';
      chkBtn.textContent = bn ? 'অ্যাপে যাচাই করুন' : 'Check confirmation in app';
      c3.append(h3, lockBox, chkBtn);

      grid3.append(c1, c2, c3);
      wrap.appendChild(grid3);
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: INCOMPLETE (30%) =====
    if (view === 'incomplete') {
      main.appendChild(
        makeHero({
          plain: bn ? 'আমার প্রোফাইল' : 'My Profile',
          pre: 'My ',
          mid: 'Prof',
          post: 'le',
          lead: bn
            ? 'আপনার ডোনার কার্ড আনলক করতে তথ্যগুলো সম্পূর্ণ করুন।'
            : `Verify your donor details to unlock your ${profile.blood} Donor Card.`,
          crumb: bn ? 'আমার প্রোফাইল' : 'My Profile',
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r14-body';

      const banner = document.createElement('div');
      banner.className = 'bp-pr-progress-banner';
      const pbCopy = document.createElement('div');
      const pbH = document.createElement('strong');
      pbH.textContent = bn ? 'প্রোফাইল সম্পূর্ণ করুন (৩০%)' : 'Complete your profile (30%)';
      const pbP = document.createElement('p');
      pbP.className = 'bp-pr-muted';
      pbP.textContent = bn
        ? 'আপনার রক্তের গ্রুপ ও অবস্থান যাচাই করে QR ডোনার কার্ড আনলক করুন।'
        : `Verify your blood group (${profile.blood}) and location (${profile.location}) to unlock your card.`;
      const bar = document.createElement('div');
      bar.className = 'bp-pr-progress-track';
      const fill = document.createElement('div');
      fill.className = 'bp-pr-progress-fill';
      fill.style.width = '30%';
      bar.appendChild(fill);
      pbCopy.append(pbH, pbP, bar);
      banner.appendChild(pbCopy);
      wrap.appendChild(banner);

      const grid2 = document.createElement('div');
      grid2.className = 'bp-pr-grid-2';

      const lockedCard = document.createElement('article');
      lockedCard.className = 'bp-pr-card';
      const lockBox = document.createElement('div');
      lockBox.className = 'bp-pr-locked-box';
      lockBox.innerHTML = ICONS.lock;
      const lt = document.createElement('strong');
      lt.textContent = bn ? 'ডোনার কার্ড লক করা আছে' : 'Donor Card Locked';
      const lp = document.createElement('p');
      lp.className = 'bp-pr-muted';
      lp.textContent = bn ? 'QR ডোনার কার্ড আনলক করতে পাশের ফর্মটি পূরণ করুন।' : 'Complete your profile to unlock your QR donor card.';
      lockBox.append(lt, lp);
      const stats = document.createElement('div');
      stats.className = 'bp-pr-stats-3';
      [['0', 'Units given'], ['—', 'Global rank'], ['120', 'XP']].forEach(([n, l]) => {
        const s = document.createElement('div');
        s.className = 'bp-pr-stat';
        const ns = document.createElement('strong');
        ns.textContent = n;
        const ls = document.createElement('span');
        ls.textContent = l;
        s.append(ns, ls);
        stats.appendChild(s);
      });
      lockedCard.append(lockBox, stats);

      const form = document.createElement('form');
      form.className = 'bp-pr-card';
      const fh = document.createElement('h2');
      fh.className = 'bp-pr-sec-title';
      fh.textContent = bn ? 'ডোনার প্রোফাইল সম্পূর্ণ করুন' : 'Complete your donor profile';
      const nameIn = document.createElement('input');
      nameIn.className = 'bp-st-input';
      nameIn.placeholder = bn ? 'পূর্ণ নাম' : 'Full name';
      nameIn.value = profile.name;
      const locIn = document.createElement('input');
      locIn.className = 'bp-st-input';
      locIn.placeholder = bn ? 'জেলা / শহর' : 'District / Zila';
      locIn.value = profile.location;
      const saveBtn = document.createElement('button');
      saveBtn.type = 'submit';
      saveBtn.className = 'bp-st-btn is-primary is-lg';
      saveBtn.textContent = bn ? 'সংরক্ষণ করে কার্ড আনলক করুন' : 'Save & unlock card';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        profile.name = nameIn.value.trim() || profile.name;
        profile.location = locIn.value.trim() || profile.location;
        go('signed-in');
      });
      form.append(fh, nameIn, locIn, saveBtn);
      grid2.append(lockedCard, form);
      wrap.appendChild(grid2);
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: SIGNED IN (FULL DASHBOARD + 3D FLIP CARD + 90-DAY RING) =====
    if (view === 'signed-in') {
      const editBtn = document.createElement('a');
      editBtn.className = 'bp-st-btn is-secondary';
      editBtn.href = EXTERNAL_LINKS.webApp;
      editBtn.target = '_blank';
      editBtn.rel = 'noopener noreferrer';
      editBtn.textContent = bn ? 'ওয়েব অ্যাপে এডিট করুন' : 'Edit in the web app';

      main.appendChild(
        makeHero({
          plain: bn ? 'আমার প্রোফাইল' : 'My Profile',
          pre: 'My ',
          mid: 'Prof',
          post: 'le',
          lead: `${profile.name} · ${profile.blood} · ${profile.location} · ${bn ? 'যাচাইকৃত স্বেচ্ছা রক্তদাতা (নমুনা)' : 'Sample voluntary donor dashboard'}`,
          crumb: bn ? 'আমার প্রোফাইল' : 'My Profile',
          action: editBtn,
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r14-body';

      // Top 2-col: 3D flippable card + 90-day SVG ring
      const dashTop = document.createElement('div');
      dashTop.className = 'bp-pr-grid-2';

      // Flippable card
      const cardCol = document.createElement('div');
      cardCol.className = 'bp-pr-card-col';
      const flipWrap = document.createElement('div');
      flipWrap.className = `bp-pr-flip${cardFlipped ? ' is-flipped' : ''}`;
      flipWrap.tabIndex = 0;
      flipWrap.setAttribute('role', 'button');
      flipWrap.setAttribute('aria-label', bn ? 'ডোনার কার্ড ঘোরান' : 'Flip Donor Card');

      const front = document.createElement('div');
      front.className = 'bp-pr-donor-card is-front';
      const fTop = document.createElement('div');
      fTop.className = 'bp-pr-dc-top';
      const tier = document.createElement('span');
      tier.className = 'bp-pr-dc-badge';
      tier.textContent = profile.tier;
      const ver = document.createElement('span');
      ver.className = 'bp-pr-dc-ver';
      ver.innerHTML = ICONS.verified;
      const vt = document.createElement('span');
      vt.textContent = bn ? 'নমুনা যাচাইকৃত' : 'Sample';
      ver.appendChild(vt);
      fTop.append(tier, ver);

      const fMid = document.createElement('div');
      fMid.className = 'bp-pr-dc-mid';
      const nmCol = document.createElement('div');
      const dcName = document.createElement('strong');
      dcName.className = 'bp-pr-dc-name';
      dcName.textContent = profile.name;
      const dcLoc = document.createElement('span');
      dcLoc.className = 'bp-pr-dc-sub';
      dcLoc.textContent = `${profile.location} · ID: ${profile.idCode}`;
      nmCol.append(dcName, dcLoc);
      const bgBig = document.createElement('span');
      bgBig.className = 'bp-pr-dc-blood';
      bgBig.textContent = profile.blood;
      fMid.append(nmCol, bgBig);

      const fFoot = document.createElement('div');
      fFoot.className = 'bp-pr-dc-foot';
      fFoot.innerHTML = ICONS.flip;
      const ft = document.createElement('span');
      ft.textContent = bn ? 'উল্টাতে ক্লিক করুন' : 'Click to flip';
      fFoot.appendChild(ft);
      front.append(fTop, fMid, fFoot);

      const back = document.createElement('div');
      back.className = 'bp-pr-donor-card is-back';
      const bkT = document.createElement('strong');
      bkT.className = 'bp-pr-dc-name';
      bkT.textContent = bn ? 'যাচাইকৃত ডোনার রেকর্ড' : 'Verified Donor Record';
      const bkP = document.createElement('p');
      bkP.className = 'bp-pr-dc-sub';
      bkP.textContent = `${profile.name} (${profile.idCode}) · ${profile.location} · ${profile.blood} · ${bn ? 'সর্বশেষ যাচাই:' : 'Last verified:'} ${profile.lastVerified}`;
      const bkFoot = document.createElement('div');
      bkFoot.className = 'bp-pr-dc-foot';
      bkFoot.innerHTML = ICONS.qr;
      const bkt = document.createElement('span');
      bkt.textContent = bn ? 'পাবলিক QR যাচাই (ফোন গোপন)' : 'Public QR verify (phone hidden)';
      bkFoot.appendChild(bkt);
      back.append(bkT, bkP, bkFoot);

      flipWrap.append(front, back);
      const toggleFlip = () => {
        cardFlipped = !cardFlipped;
        flipWrap.classList.toggle('is-flipped', cardFlipped);
      };
      flipWrap.addEventListener('click', toggleFlip);
      flipWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip();
        }
      });

      const statsRow = document.createElement('div');
      statsRow.className = 'bp-pr-stats-3';
      [
        [String(profile.units), bn ? 'ইউনিট দান' : 'Units given'],
        [profile.rank, bn ? 'র‍্যাংক' : 'Global rank'],
        [profile.xp, 'XP'],
      ].forEach(([n, l]) => {
        const s = document.createElement('div');
        s.className = 'bp-pr-stat';
        const ns = document.createElement('strong');
        ns.textContent = n;
        const ls = document.createElement('span');
        ls.textContent = l;
        s.append(ns, ls);
        statsRow.appendChild(s);
      });

      const cardActs = document.createElement('div');
      cardActs.className = 'bp-pr-row-wrap';
      const shBtn = document.createElement('button');
      shBtn.type = 'button';
      shBtn.className = 'bp-st-btn is-primary';
      shBtn.innerHTML = ICONS.share;
      const sht = document.createElement('span');
      sht.textContent = bn ? 'কার্ড শেয়ার' : 'Share card';
      shBtn.appendChild(sht);
      shBtn.addEventListener('click', () => go('share-kit'));
      const pvBtn = document.createElement('button');
      pvBtn.type = 'button';
      pvBtn.className = 'bp-st-btn is-secondary';
      pvBtn.textContent = bn ? 'পাবলিক যাচাই' : 'Public verify';
      pvBtn.addEventListener('click', () => go('verified'));
      cardActs.append(shBtn, pvBtn);

      cardCol.append(flipWrap, statsRow, cardActs);

      // Right col: 90-day SVG ring
      const ringCard = document.createElement('article');
      ringCard.className = 'bp-pr-card bp-pr-ring-card';
      const rh = document.createElement('h2');
      rh.className = 'bp-pr-sec-title';
      rh.textContent = bn ? '৯০ দিনের কাউন্টডাউন' : '90-day countdown';
      const pct = Math.min(1, profile.daysElapsed / profile.daysTotal);
      const R = 52;
      const C = 2 * Math.PI * R;
      const ringWrap = document.createElement('div');
      ringWrap.className = 'bp-pr-ring-wrap';
      ringWrap.innerHTML = `<svg viewBox="0 0 132 132" width="132" height="132" aria-hidden="true"><circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--outline-variant)" stroke-width="10"/><circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--primary)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct)).toFixed(1)}" transform="rotate(-90 66 66)"/></svg>`;
      const ringCenter = document.createElement('div');
      ringCenter.className = 'bp-pr-ring-center';
      const rcNum = document.createElement('strong');
      rcNum.textContent = `${profile.daysElapsed}/${profile.daysTotal}`;
      const rcLbl = document.createElement('small');
      rcLbl.textContent = bn ? 'দিন' : 'days';
      ringCenter.append(rcNum, rcLbl);
      ringWrap.appendChild(ringCenter);

      const nextTxt = document.createElement('p');
      nextTxt.className = 'bp-pr-strong';
      nextTxt.textContent = bn
        ? `পরবর্তী নিরাপদ রক্তদান: ${profile.nextEligible}`
        : `Next eligible in ${profile.daysTotal - profile.daysElapsed} days · ${profile.nextEligible}`;

      const calBtn = document.createElement('button');
      calBtn.type = 'button';
      calBtn.className = 'bp-st-btn is-secondary';
      calBtn.innerHTML = ICONS.cal;
      const cbt = document.createElement('span');
      cbt.textContent = bn ? 'ক্যালেন্ডারে যোগ করুন' : 'Add to calendar';
      calBtn.appendChild(cbt);
      calBtn.addEventListener('click', () => downloadIcsReminder(profile.name, profile.nextEligible));

      ringCard.append(rh, ringWrap, nextTxt, calBtn);
      dashTop.append(cardCol, ringCard);
      wrap.appendChild(dashTop);

      // Badges (4/6)
      const badgeSec = document.createElement('article');
      badgeSec.className = 'bp-pr-card';
      const bh = document.createElement('h2');
      bh.className = 'bp-pr-sec-title';
      bh.textContent = bn ? 'স্তর ও ব্যাজ (৪ / ৬ অর্জিত)' : 'Tier & Badges (4 / 6 earned)';
      const bGrid = document.createElement('div');
      bGrid.className = 'bp-pr-badges';
      profile.badges.forEach((b) => {
        const pill = document.createElement('div');
        pill.className = `bp-pr-badge${b.earned ? ' is-earned' : ''}`;
        pill.innerHTML = b.earned ? (b.icon === 'bolt' ? ICONS.bolt : b.icon === 'drop' ? ICONS.drop : ICONS.award) : ICONS.lock;
        const bt = document.createElement('span');
        bt.textContent = b.name;
        pill.appendChild(bt);
        bGrid.appendChild(pill);
      });
      badgeSec.append(bh, bGrid);
      wrap.appendChild(badgeSec);

      // Timeline + Family shield card
      const bottomGrid = document.createElement('div');
      bottomGrid.className = 'bp-pr-grid-2';
      const tlCard = document.createElement('article');
      tlCard.className = 'bp-pr-card';
      const tlh = document.createElement('h2');
      tlh.className = 'bp-pr-sec-title';
      tlh.textContent = bn ? 'রক্তদানের ইতিহাস' : 'Donation Timeline';
      const tlList = document.createElement('div');
      tlList.className = 'bp-pr-timeline';
      profile.timeline.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'bp-pr-tl-row';
        const dot = document.createElement('span');
        dot.className = 'bp-pr-tl-dot';
        dot.innerHTML = ICONS.drop;
        const copy = document.createElement('div');
        const t = document.createElement('strong');
        t.textContent = item.hospital;
        const d = document.createElement('span');
        d.className = 'bp-pr-muted';
        d.textContent = `${item.date} · ${item.detail}`;
        copy.append(t, d);
        row.append(dot, copy);
        tlList.appendChild(row);
      });
      const storyLink = document.createElement('a');
      storyLink.className = 'bp-st-btn is-secondary';
      storyLink.href = './stories.html?view=share';
      storyLink.textContent = bn ? 'আপনার গল্প শেয়ার করুন' : 'Share your story';
      tlCard.append(tlh, tlList, storyLink);

      const fsCard = document.createElement('article');
      fsCard.className = 'bp-pr-card';
      const fsh = document.createElement('div');
      fsh.className = 'bp-pr-fs-head';
      const fsIc = document.createElement('span');
      fsIc.className = 'bp-r11-step-num';
      fsIc.innerHTML = ICONS.shield;
      const fst = document.createElement('h2');
      fst.className = 'bp-pr-sec-title';
      fst.textContent = bn ? 'ফ্যামিলি শিল্ড' : 'Family shield';
      fsh.append(fsIc, fst);
      const fsp = document.createElement('p');
      fsp.className = 'bp-pr-muted';
      fsp.textContent = bn
        ? 'আপনার পরিবারের জন্য জরুরি রক্তের গ্রুপ লক স্ক্রিন ও ওয়ালেট কার্ড।'
        : 'Emergency blood group lock screen and wallet card for your family.';
      const fsPill = document.createElement('span');
      fsPill.className = 'bp-pr-soft-pill';
      fsPill.textContent = bn ? 'প্রস্তুত · অফলাইনে কাজ করে' : 'Ready · Works offline';
      const fsLink = document.createElement('a');
      fsLink.className = 'bp-st-btn is-primary';
      fsLink.href = './family-shield.html';
      fsLink.textContent = bn ? 'ফ্যামিলি শিল্ড খুলুন' : 'Open Family shield';
      fsCard.append(fsh, fsp, fsPill, fsLink);

      bottomGrid.append(tlCard, fsCard);
      wrap.append(bottomGrid, buildSettingsSection());
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: SIGNED OUT (DEFAULT — R14 My Profile Signed Out) =====
    main.appendChild(
      makeHero({
        plain: bn ? 'আমার প্রোফাইল' : 'My Profile',
        pre: 'My ',
        mid: 'Prof',
        post: 'le',
        lead: bn
          ? 'আপনার ডিজিটাল ডোনার কার্ড, ৯০ দিনের রক্তদান কাউন্টডাউন ও শেয়ার কিট।'
          : 'Your digital Donor Card, 90-day donation countdown, and verified donor record.',
        crumb: bn ? 'আমার প্রোফাইল' : 'My Profile',
      })
    );

    const wrap = document.createElement('div');
    wrap.className = 'bp-r14-body';

    const grid = document.createElement('div');
    grid.className = 'bp-pr-grid-2';

    const left = document.createElement('article');
    left.className = 'bp-pr-card';
    const lh = document.createElement('h2');
    lh.className = 'bp-pr-sec-title';
    lh.textContent = bn ? 'আপনার ডোনার কার্ড পান' : 'Get your Donor Card';
    const lp = document.createElement('p');
    lp.className = 'bp-pr-muted';
    lp.textContent = bn
      ? 'নিরাপদ ও দ্রুত রক্তদানের জন্য আপনার ডিজিটাল আইডি।'
      : 'Your digital ID for safer, faster blood donation.';

    const feats = document.createElement('div');
    feats.className = 'bp-pr-feats';
    [
      [ICONS.qr, bn ? 'QR ডোনার আইডি' : 'Verified QR donor ID', bn ? 'ফোন নম্বর ছাড়াই রক্তের গ্রুপ দেখান।' : 'Show your blood group without sharing your phone number.'],
      [ICONS.cal, bn ? '৯০ দিনের কাউন্টডাউন' : '90-day donation countdown', bn ? 'পরবর্তী নিরাপদ রক্তদানের তারিখ জানুন।' : 'Know your next eligible date and add calendar reminders.'],
      [ICONS.award, bn ? 'শেয়ার কিট ও সার্টিফিকেট' : 'Share kit & certificates', bn ? 'ডোনার ব্যাজ ও ফটো ফ্রেম আনলক করুন।' : 'Unlock donor badges, photo frames, and certificates.'],
    ].forEach(([icStr, t, d]) => {
      const f = document.createElement('div');
      f.className = 'bp-pr-feat';
      const ic = document.createElement('span');
      ic.className = 'bp-r11-step-num';
      ic.innerHTML = icStr;
      const cp = document.createElement('div');
      const ft = document.createElement('strong');
      ft.textContent = t;
      const fd = document.createElement('p');
      fd.className = 'bp-pr-muted';
      fd.textContent = d;
      cp.append(ft, fd);
      f.append(ic, cp);
      feats.appendChild(f);
    });

    const sampleCard = document.createElement('div');
    sampleCard.className = 'bp-pr-donor-card is-static';
    const scTop = document.createElement('div');
    scTop.className = 'bp-pr-dc-top';
    const scB = document.createElement('span');
    scB.className = 'bp-pr-dc-badge';
    scB.textContent = bn ? 'নমুনা কার্ড' : 'Sample card';
    scTop.appendChild(scB);
    const scMid = document.createElement('div');
    scMid.className = 'bp-pr-dc-mid';
    const scCopy = document.createElement('div');
    const scNm = document.createElement('strong');
    scNm.className = 'bp-pr-dc-name';
    scNm.textContent = bn ? 'আপনার নাম' : profile.name;
    const scSub = document.createElement('span');
    scSub.className = 'bp-pr-dc-sub';
    scSub.textContent = bn ? 'জেলা · রক্তদাতা' : profile.location;
    scCopy.append(scNm, scSub);
    const scGrp = document.createElement('span');
    scGrp.className = 'bp-pr-dc-blood';
    scGrp.textContent = profile.blood;
    scMid.append(scCopy, scGrp);
    sampleCard.append(scTop, scMid);

    left.append(lh, lp, feats, sampleCard);

    const right = document.createElement('article');
    right.className = 'bp-pr-card bp-pr-auth-card';
    const pill = document.createElement('span');
    pill.className = 'bp-pr-soft-pill';
    pill.textContent = bn ? 'অ্যাপ / ওয়েব অ্যাপ অ্যাকাউন্ট' : 'App / Web App account';
    const rh = document.createElement('h2');
    rh.className = 'bp-pr-sec-title';
    rh.textContent = bn ? 'কার্ড আনলক করতে সাইন ইন করুন' : 'Sign in to unlock your card';
    const rp = document.createElement('p');
    rp.className = 'bp-pr-muted';
    rp.textContent = bn
      ? 'আপনার ডোনার কার্ড, রক্তদানের ইতিহাস ও রিমাইন্ডার পেতে সাইন ইন করুন।'
      : 'Sign in to create and sync your Donor Card across devices, or continue as guest to explore.';

    const signInBtn = document.createElement('button');
    signInBtn.type = 'button';
    signInBtn.className = 'bp-st-btn is-primary is-lg';
    signInBtn.textContent = bn ? 'সাইন ইন' : 'Sign in';
    signInBtn.addEventListener('click', () => openSignInModal(signInBtn));

    const gBtn = document.createElement('a');
    gBtn.className = 'bp-st-btn is-secondary';
    gBtn.href = EXTERNAL_LINKS.webApp;
    gBtn.target = '_blank';
    gBtn.rel = 'noopener noreferrer';
    gBtn.textContent = bn ? 'Google দিয়ে চালিয়ে যান' : 'Continue with Google';

    const fbBtn = document.createElement('a');
    fbBtn.className = 'bp-st-btn is-secondary';
    fbBtn.href = EXTERNAL_LINKS.webApp;
    fbBtn.target = '_blank';
    fbBtn.rel = 'noopener noreferrer';
    fbBtn.textContent = bn ? 'Facebook দিয়ে চালিয়ে যান (শীঘ্রই)' : 'Continue with Facebook (Soon)';

    const guestBtn = document.createElement('a');
    guestBtn.className = 'bp-st-btn is-secondary';
    guestBtn.href = ROUTES.home;
    guestBtn.textContent = bn ? 'অতিথি হিসেবে চালিয়ে যান' : 'Continue as guest';

    const createHint = document.createElement('p');
    createHint.className = 'bp-pr-create-hint';
    const hintTxt = document.createElement('span');
    hintTxt.textContent = bn ? 'BloodPulse-এ নতুন? ' : 'New to BloodPulse? ';
    const createLink = document.createElement('a');
    createLink.href = './give.html';
    createLink.textContent = bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account';
    createHint.append(hintTxt, createLink);

    right.append(pill, rh, rp, signInBtn, gBtn, fbBtn, guestBtn, createHint);
    grid.append(left, right);
    wrap.append(grid, buildSettingsSection());
    main.appendChild(wrap);
  }

  paint();
}

bootPage({ activeTab: 'blood', render: renderProfile });
