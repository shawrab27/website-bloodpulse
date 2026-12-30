/**
 * R04 Dengue platelet donor page (dengue.html) — exact Stitch desktop/mobile screens:
 *  - Warm peach-to-rose hero with amber discs, animated amber platelet drop, 2 rotating dashed rings,
 *    faint mosquito line art, and 3 staggered glass fact cards.
 *  - Full 5-step Stitch flow + Results & Success views:
 *    1) Choose role  2) Upload report (7/5 dashed dropzone + "What we check")
 *    3) Check details (6/6 zoomable CBC report preview + editable fields, plus Unreadable photo state)
 *       -> Result tabs: Eligible (soft blue) / Needs doctor advice (amber) / Not yet (crimson) / Unverified (amber)
 *    4) Last donation date (720px main card + 360px "Platelet rules" card)
 *    5) Give consent (720px 4-checkbox card + 360px "Safety & privacy" card)
 *       -> Success ("You are registered" soft-blue check circle + summary table)
 *  - 2-column "Who can give platelets" (soft blue for eligible per brand rule) & 4-step process timeline.
 */
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';

const R04_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  dropFill: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.6C12 2.6 5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.6C12 2.6 5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  recover: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.4"/><path d="M3 4v5h5"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  heartHand: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11s-3-2-3-4a1.8 1.8 0 0 1 3-1.3A1.8 1.8 0 0 1 15 7c0 2-3 4-3 4z"/><path d="M4 15l3-1h4a2 2 0 0 1 0 4H8"/><path d="M11 18l6-1.5a2 2 0 0 0 1-3.4l-2.5.8"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.6" fill="currentColor" stroke="none"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5.1"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cancelCircle: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h4"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M12 18v-6M9.5 14.5L12 12l2.5 2.5"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><circle cx="12" cy="14" r="3.5"/></svg>',
  science: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 16h9"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L2.8 19.5h18.4L12 3.5z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r="0.8" fill="currentColor" stroke="none"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8L4.5 6v5.8c0 4.9 3.2 8.9 7.5 10.4 4.3-1.5 7.5-5.5 7.5-10.4V6L12 2.8z"/><path d="M9 12.2l2.1 2.1 4-4.2"/></svg>',
  med: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M12 10.5v6M9 13.5h6"/></svg>',
  history: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.4L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  minus: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  compass: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/></svg>',
};

function createStitchPlateletArt(bn) {
  const wrap = document.createElement('div');
  wrap.className = 'bp-r04-art-col';

  const stage = document.createElement('div');
  stage.className = 'bp-r04-art-stage';
  stage.setAttribute('role', 'img');
  stage.setAttribute('aria-label', bn ? 'অ্যাম্বার প্লাটিলেট ড্রপ ও দুটি ঘূর্ণায়মান বলয়' : 'Amber platelet drop surrounded by two rotating dashed rings with platelet discs and mosquito line art');
  stage.innerHTML = `
    <svg viewBox="0 0 320 320" class="bp-r04-art-svg" aria-hidden="true">
      <defs>
        <linearGradient id="r04DropGrad" x1="0.25" y1="0" x2="0.75" y2="1">
          <stop offset="0%" stop-color="#FDE047"></stop>
          <stop offset="48%" stop-color="#F59E0B"></stop>
          <stop offset="100%" stop-color="#D97706"></stop>
        </linearGradient>
      </defs>
      <g class="bp-r04-orbit">
        <circle cx="164" cy="164" r="136" fill="none" stroke="rgba(217, 119, 6, 0.28)" stroke-width="2" stroke-dasharray="6 6"></circle>
        <circle cx="164" cy="164" r="104" fill="none" stroke="rgba(217, 119, 6, 0.42)" stroke-width="2" stroke-dasharray="6 6"></circle>
        <circle cx="164" cy="28" r="8" fill="#F59E0B" opacity="0.78"></circle>
        <circle cx="292" cy="116" r="6" fill="#FBBF24" opacity="0.58"></circle>
        <circle cx="268" cy="252" r="10" fill="#D97706" opacity="0.65"></circle>
        <circle cx="128" cy="260" r="7" fill="#F59E0B" opacity="0.52"></circle>
        <circle cx="64" cy="196" r="9" fill="#FBBF24" opacity="0.82"></circle>
        <circle cx="240" cy="94" r="5" fill="#D97706" opacity="0.48"></circle>
      </g>
      <g class="bp-r04-mosquito" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M 22 28 L 34 38"></path>
        <path d="M 34 38 L 42 44"></path>
        <path d="M 29 33 C 24 22, 34 18, 37 28"></path>
        <path d="M 30 34 C 38 24, 46 30, 36 36"></path>
        <path d="M 27 33 L 18 39 L 15 45"></path>
        <path d="M 31 36 L 26 45 L 24 51"></path>
        <path d="M 34 38 L 36 48 L 40 53"></path>
        <path d="M 46 48 Q 84 62 114 96" stroke-dasharray="2 6"></path>
      </g>
      <ellipse cx="164" cy="284" rx="54" ry="10" fill="#92400E" opacity="0.14"></ellipse>
      <g class="bp-r04-drop">
        <path d="M 164 52 C 164 52, 92 140, 92 200 C 92 239.8, 124.2 272, 164 272 C 203.8 272, 236 239.8, 236 200 C 236 140, 164 52, 164 52 Z" fill="url(#r04DropGrad)"></path>
        <path d="M 122 198 C 122 172, 136 142, 152 114" fill="none" stroke="rgba(255, 255, 255, 0.58)" stroke-width="5" stroke-linecap="round"></path>
        <circle cx="136" cy="222" r="5" fill="rgba(255, 255, 255, 0.42)"></circle>
      </g>
    </svg>
  `;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      stage.classList.toggle('is-paused', !entries.some((e) => e.isIntersecting) || document.hidden);
    }, { threshold: 0.05 });
    io.observe(stage);
  }
  document.addEventListener('visibilitychange', () => {
    stage.classList.toggle('is-paused', document.hidden);
  });

  const cap = document.createElement('p');
  cap.className = 'bp-r04-art-cap';
  cap.textContent = bn ? 'লোহিত রক্তকণিকা আপনার শরীরে ফিরে যায়' : 'Red blood cells return to you';

  wrap.append(stage, cap);
  return wrap;
}

function renderDengue(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-dengue');
  const bn = getLang() === 'bn';

  // 1) FULL-BLEED WARM PEACH-TO-ROSE HERO + SCATTERED AMBER DISCS + DROP + 3 GLASS CARDS
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r04-hero';
  heroBand.setAttribute('aria-labelledby', 'r04-hero-title');

  const discsHost = document.createElement('div');
  discsHost.className = 'bp-r04-discs';
  discsHost.setAttribute('aria-hidden', 'true');
  [
    ['5%', '22%', '34px', '24px'],
    ['18%', '38%', '46px', '32px'],
    ['36%', '25%', '28px', '20px'],
    ['46%', '72%', '48px', '36px'],
    ['60%', '30%', '36px', '28px'],
    ['78%', '40%', '40px', '28px'],
    ['90%', '24%', '34px', '24px'],
    ['86%', '80%', '44px', '32px'],
  ].forEach(([l, tp, w, h]) => {
    const d = document.createElement('span');
    d.className = 'bp-r04-disc';
    d.style.left = l;
    d.style.top = tp;
    d.style.width = w;
    d.style.height = h;
    discsHost.appendChild(d);
  });

  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r03-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backBtn = document.createElement('a');
  backBtn.className = 'bp-breadcrumb__back bp-r03-back';
  backBtn.href = ROUTES.home;
  backBtn.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backBtn.innerHTML = R04_ICONS.back;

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
  cCurr.textContent = bn ? 'ডেঙ্গু রক্তদাতা' : 'Dengue donor';
  crumb.append(cBlood, s1, cGive, s2, cCurr);
  crumbRow.append(backBtn, crumb);

  const heroGrid = document.createElement('div');
  heroGrid.className = 'bp-r04-hero__grid';

  const heroLeft = document.createElement('div');
  heroLeft.className = 'bp-r03-hero__copy';

  const titleRow = document.createElement('div');
  titleRow.className = 'bp-r04-title-row';
  const h1 = document.createElement('h1');
  h1.id = 'r04-hero-title';
  h1.className = 'bp-r04-hero__title';
  h1.textContent = bn ? 'ডেঙ্গু রক্তদাতা' : 'Dengue donor';
  const platePill = document.createElement('span');
  platePill.className = 'bp-r04-amber-pill';
  platePill.innerHTML = `<span class="bp-r04-amber-pill__ic">${R04_ICONS.dropFill}</span>`;
  const pillTx = document.createElement('span');
  pillTx.textContent = bn ? 'শুধু প্লাটিলেট' : 'Platelets only';
  platePill.appendChild(pillTx);
  titleRow.append(h1, platePill);

  const lead = document.createElement('p');
  lead.className = 'bp-r03-hero__lead';
  lead.textContent = bn
    ? 'ডেঙ্গু চিকিৎসায় চিকিৎসকের পরামর্শে স্বেচ্ছায় প্লাটিলেট সহায়তা।'
    : 'Voluntary platelet support during dengue. Needed when a doctor says so.';

  const actions = document.createElement('div');
  actions.className = 'bp-r03-hero__actions';
  actions.append(
    createButton({ label: bn ? 'এখনই শুরু করুন' : 'Start now', variant: 'primary', href: '#steps-heading' }),
    createButton({ label: bn ? 'কিভাবে কাজ করে' : 'How it works', variant: 'secondary', href: '#season-heading' })
  );
  heroLeft.append(titleRow, lead, actions);

  const heroRight = document.createElement('div');
  heroRight.className = 'bp-r04-hero__right';
  const glassCol = document.createElement('div');
  glassCol.className = 'bp-r04-glass-col';
  [
    [R04_ICONS.clock, bn ? '৬০–৯০ মিনিট অ্যাফেরেসিস' : '60-90 min apheresis', ''],
    [R04_ICONS.recover, bn ? '৪৮ ঘণ্টায় পুনরুদ্ধার' : '48 hours recovery', 'is-shift-lg'],
    [R04_ICONS.calendar, bn ? '১৪ দিন বিরতি' : '14 days wait', 'is-shift-sm'],
  ].forEach(([ic, txt, cls]) => {
    const card = document.createElement('div');
    card.className = `bp-r04-glass-card${cls ? ` ${cls}` : ''}`;
    card.innerHTML = `<span class="bp-r04-glass-card__ic">${ic}</span>`;
    const sp = document.createElement('span');
    sp.textContent = txt;
    card.appendChild(sp);
    glassCol.appendChild(card);
  });

  heroRight.append(createStitchPlateletArt(bn), glassCol);
  heroGrid.append(heroLeft, heroRight);
  heroInner.append(crumbRow, heroGrid);
  heroBand.append(discsHost, heroInner);
  main.appendChild(heroBand);

  const contentStack = document.createElement('div');
  contentStack.className = 'bp-r03-stack';

  // 2) "YOUR STEPS" CARD — full Stitch flow (0=Role, 1=Upload, 2=Check/Unreadable, 3=Result, 4=Last date, 5=Consent, 6=Success)
  const stepsCard = document.createElement('section');
  stepsCard.className = 'bp-r03-card';
  stepsCard.setAttribute('aria-labelledby', 'steps-heading');

  const stepsTitle = document.createElement('h2');
  stepsTitle.id = 'steps-heading';
  stepsTitle.className = 'bp-r03-section-title';
  stepsTitle.textContent = bn ? 'আপনার ধাপসমূহ' : 'Your steps';

  let stage = 0; // 0 role, 1 upload, 2 check, 3 result, 4 lastdate, 5 consent, 6 success
  let selectedMode = 'platelet';
  let uploadedName = 'platelet_report.jpg';
  let hasFile = false;
  let unreadablePhoto = false;
  let zoomPct = 100;
  let resultKind = 'eligible';
  const dState = {
    platelets: '215,000',
    hb: '13.6',
    date: '14 Dec 2026',
    lastDate: '18 Nov 2026',
    past3: true,
    firstTime: false,
    c1: true,
    c2: true,
    c3: true,
    c4: true,
  };

  const STEP_LABELS = bn
    ? ['ইমেইল যাচাই', 'প্লাটিলেট রিপোর্ট আপলোড', 'তথ্য যাচাই করুন', 'শেষ রক্তদানের তারিখ', 'সম্মতি দিন']
    : ['Verify email', 'Upload blood report with platelet count', 'Check details', 'Last donation date', 'Give consent'];

  const stageToStepper = (s) => (s === 0 ? 0 : s === 1 ? 1 : s <= 3 ? 2 : s === 4 ? 3 : s === 5 ? 4 : 5);

  const stepperOl = document.createElement('ol');
  stepperOl.className = 'bp-r03-stepper';
  const stageHost = document.createElement('div');
  stageHost.className = 'bp-r03-stage';

  function renderStepper() {
    stepperOl.innerHTML = '';
    const activeIdx = stageToStepper(stage);
    STEP_LABELS.forEach((lbl, idx) => {
      const li = document.createElement('li');
      const isActive = idx === activeIdx;
      const isDone = idx < activeIdx || stage === 6;
      const isLocked = idx > activeIdx && stage !== 6;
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
        lockEl.innerHTML = R04_ICONS.lock;
        li.appendChild(lockEl);
      } else {
        li.style.cursor = 'pointer';
        li.addEventListener('click', () => {
          stage = idx === 0 ? 0 : idx === 1 ? 1 : idx === 2 ? 2 : idx === 3 ? 4 : 5;
          renderStage();
        });
      }
      stepperOl.appendChild(li);
    });
  }

  function makeFootRow(backStage, nextText, onNext) {
    const foot = document.createElement('div');
    foot.className = 'bp-r03-step-foot';

    const info = document.createElement('p');
    info.className = 'bp-r03-info-line';
    const ic = document.createElement('span');
    ic.className = 'bp-r03-info-icon';
    ic.innerHTML = R04_ICONS.info;
    const sp = document.createElement('span');
    sp.textContent = bn
      ? 'প্রায় ৩ বার পূর্ববর্তী রক্তদান প্রয়োজন। প্লাটিলেট দানের মধ্যে ১৪ দিন বিরতি নিন।'
      : 'About 3 past donations are needed. Wait 14 days between platelet donations.';
    info.append(ic, sp);

    const btns = document.createElement('div');
    btns.className = 'bp-r03-foot-btns';
    if (backStage !== null) {
      btns.appendChild(createButton({
        label: bn ? 'পেছনে' : 'Back',
        variant: 'secondary',
        onClick: () => { stage = backStage; renderStage(); },
      }));
    }
    if (nextText) {
      const nextBtn = createButton({ label: nextText, variant: 'primary', onClick: onNext });
      const arr = document.createElement('span');
      arr.className = 'bp-r03-btn-arr';
      arr.innerHTML = R04_ICONS.arrowRight;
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

  function buildRuleAside(titleText, items, footText) {
    const aside = document.createElement('aside');
    aside.className = 'bp-flow-aside-card';
    const top = document.createElement('div');
    top.className = 'bp-flow-col-gap';
    const h = document.createElement('h3');
    h.className = 'bp-r03-sub-title';
    h.textContent = titleText;
    const ul = document.createElement('ul');
    ul.className = 'bp-flow-next-list';
    items.forEach(([ic, txt]) => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="bp-flow-next-ic">${ic}</span>`;
      const sp = document.createElement('span');
      sp.textContent = txt;
      li.appendChild(sp);
      ul.appendChild(li);
    });
    top.append(h, ul);
    const foot = document.createElement('p');
    foot.className = 'bp-flow-lock-note';
    foot.textContent = footText;
    aside.append(top, foot);
    return aside;
  }

  function renderStage() {
    renderStepper();
    stageHost.innerHTML = '';

    // STAGE 0: Role selection
    if (stage === 0) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'আপনি কীভাবে সাহায্য করবেন তা বেছে নিন' : 'Choose how you help';

      const roleGrid = document.createElement('div');
      roleGrid.className = 'bp-r03-role-grid';
      roleGrid.setAttribute('role', 'radiogroup');
      const cA = buildRoleCard({
        value: 'platelet',
        icon: R04_ICONS.dropFill,
        titleText: bn ? 'ডেঙ্গু প্লাটিলেট রক্তদাতা' : 'Dengue platelet donor',
        line1: bn ? 'অ্যাফেরেসিসের মাধ্যমে শুধু প্লাটিলেট সংগ্রহ করা হয়। লোহিত রক্তকণিকা আপনার শরীরে ফিরে যায়।' : 'Only platelets are collected via apheresis. Red blood cells return to you.',
        line2: bn ? 'চিকিৎসকের পরামর্শে প্রয়োজন। ৪৮ ঘণ্টায় প্লাটিলেট পুনরুদ্ধার হয়।' : 'Needed when a doctor says so. Platelets recover in 48 hours.',
        selected: selectedMode === 'platelet',
      });
      const cB = buildRoleCard({
        value: 'active',
        icon: R04_ICONS.heartHand,
        titleText: bn ? 'সক্রিয় রক্তদাতা হোন' : 'Become an active donor',
        line1: bn ? 'শুধু সক্রিয় রক্তদাতারা যুক্ত হতে পারেন। আগে আপনার প্রোফাইল সম্পূর্ণ করুন।' : 'Only active donors can join. Complete your donor profile first.',
        line2: bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.',
        selected: selectedMode === 'active',
      });
      cA.addEventListener('click', () => { selectedMode = 'platelet'; renderStage(); });
      cB.addEventListener('click', () => { selectedMode = 'active'; renderStage(); });
      roleGrid.append(cA, cB);
      stageHost.append(h, roleGrid, makeFootRow(null, bn ? 'এগিয়ে যান' : 'Continue', () => { stage = 1; renderStage(); }));
      return;
    }

    // STAGE 1: Upload (r04-upload.html 7/5 dashed dropzone + "What we check")
    if (stage === 1) {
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
        stage = 2;
        renderStage();
      });

      const dropzone = document.createElement('div');
      dropzone.className = 'bp-flow-dropzone';
      const dzIc = document.createElement('span');
      dzIc.className = 'bp-flow-dropzone__ic';
      dzIc.innerHTML = R04_ICONS.doc;
      const dzTitle = document.createElement('h3');
      dzTitle.className = 'bp-r03-sub-title';
      dzTitle.textContent = bn ? 'রিপোর্ট এখানে আনুন বা ফাইল বাছুন' : 'Drag your report here or browse files';
      const dzSub = document.createElement('p');
      dzSub.className = 'bp-flow-muted';
      dzSub.textContent = hasFile ? `✓ ${uploadedName}` : 'PDF, JPG or PNG';
      const dzBtns = document.createElement('div');
      dzBtns.className = 'bp-flow-btn-row';
      const browseBtn = createButton({ label: bn ? 'ফাইল বাছুন' : 'Browse files', variant: 'primary', onClick: () => fileIn.click() });
      browseBtn.insertAdjacentHTML('afterbegin', `<span class="bp-flow-btn-ic">${R04_ICONS.upload}</span>`);
      const photoBtn = createButton({
        label: bn ? 'ছবি তুলুন' : 'Take a photo',
        variant: 'secondary',
        onClick: () => { unreadablePhoto = true; stage = 2; renderStage(); },
      });
      photoBtn.insertAdjacentHTML('afterbegin', `<span class="bp-flow-btn-ic">${R04_ICONS.camera}</span>`);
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
        [R04_ICONS.drop, bn ? 'প্লাটিলেট কাউন্ট (/µL)' : 'Platelet count (/µL)'],
        [R04_ICONS.science, 'Hemoglobin (g/dL)'],
        [R04_ICONS.calendar, bn ? 'রিপোর্টের তারিখ' : 'Report date'],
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
      lockLine.innerHTML = `<span class="bp-flow-lock-ic">${R04_ICONS.lock}</span>`;
      const lt = document.createElement('span');
      lt.textContent = bn ? 'আপনার রিপোর্ট কেবল এই যাচাইয়ের জন্য ব্যবহৃত হয়' : 'Your report is used only for this check';
      lockLine.appendChild(lt);
      aside.append(aTitle, list, lockLine);

      grid.append(dropzone, aside);
      stageHost.append(grid, makeFootRow(0, bn ? 'এগিয়ে যান' : 'Continue', () => {
        hasFile = true;
        unreadablePhoto = false;
        stage = 2;
        renderStage();
      }));
      return;
    }

    // STAGE 2: Check details OR Unreadable photo (r04-check.html / r04-unreadable.html)
    if (stage === 2) {
      const grid = document.createElement('div');
      grid.className = 'bp-flow-grid-6-6';

      const previewPane = document.createElement('div');
      previewPane.className = 'bp-flow-preview-pane';
      const pHead = document.createElement('div');
      pHead.className = 'bp-flow-between';
      const fName = document.createElement('div');
      fName.className = 'bp-flow-fname';
      fName.innerHTML = `<span class="bp-flow-lock-ic">${R04_ICONS.doc}</span>`;
      const fnTxt = document.createElement('strong');
      fnTxt.textContent = uploadedName;
      fName.appendChild(fnTxt);

      const zoomBar = document.createElement('div');
      zoomBar.className = 'bp-flow-zoom';
      const zOut = document.createElement('button');
      zOut.type = 'button';
      zOut.setAttribute('aria-label', bn ? 'ছোট করুন' : 'Zoom out');
      zOut.innerHTML = R04_ICONS.minus;
      const zLbl = document.createElement('span');
      zLbl.textContent = `${zoomPct}%`;
      const zIn = document.createElement('button');
      zIn.type = 'button';
      zIn.setAttribute('aria-label', bn ? 'বড় করুন' : 'Zoom in');
      zIn.innerHTML = R04_ICONS.plus;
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
      sTitle.textContent = 'CBC & Platelet Report';
      const sDate = document.createElement('span');
      sDate.textContent = unreadablePhoto ? '14 Dec' : dState.date;
      sTop.append(sTitle, sDate);

      const sRows = document.createElement('div');
      sRows.className = 'bp-flow-sheet__rows';
      [
        ['Platelet Count', unreadablePhoto ? '—' : `${dState.platelets} /µL`, true],
        ['Hemoglobin', unreadablePhoto ? '—' : `${dState.hb} g/dL`, false],
        ['Report Date', unreadablePhoto ? '—' : dState.date, false],
      ].forEach(([k, v, hi]) => {
        const r = document.createElement('div');
        r.className = `bp-flow-sheet__row${hi && !unreadablePhoto ? ' is-highlight' : ''}`;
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

      const rightPane = document.createElement('div');
      rightPane.className = 'bp-flow-aside-card';

      if (unreadablePhoto) {
        const errBox = document.createElement('div');
        errBox.className = 'bp-flow-unreadable-box';
        const errIc = document.createElement('span');
        errIc.className = 'bp-flow-status-icon is-danger';
        errIc.innerHTML = R04_ICONS.warn;
        const errH = document.createElement('h3');
        errH.className = 'bp-r03-sub-title';
        errH.textContent = bn ? 'আমরা এই ছবিটি পড়তে পারিনি' : 'We could not read this photo';
        const errP = document.createElement('p');
        errP.className = 'bp-flow-muted';
        errP.textContent = bn ? 'ভালো আলোতে পুরো পৃষ্ঠার স্পষ্ট ছবি তুলুন।' : 'Try a clear, well-lit photo of the full page';
        const retakeBtn = createButton({
          label: bn ? 'আবার ছবি তুলুন' : 'Retake photo',
          variant: 'primary',
          onClick: () => { unreadablePhoto = false; renderStage(); },
        });
        retakeBtn.insertAdjacentHTML('afterbegin', `<span class="bp-flow-btn-ic">${R04_ICONS.camera}</span>`);
        errBox.append(errIc, errH, errP, retakeBtn);
        rightPane.appendChild(errBox);
        grid.append(previewPane, rightPane);
        stageHost.append(grid, makeFootRow(1, bn ? 'স্পষ্ট প্রিভিউ দেখুন' : 'Use clear report', () => { unreadablePhoto = false; renderStage(); }));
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
        ['platelets', bn ? 'প্লাটিলেট কাউন্ট (/µL)' : 'Platelet count (/µL)', 'dg-plt', true],
        ['hb', 'Hemoglobin (g/dL)', 'dg-hb', false],
        ['date', bn ? 'রিপোর্টের তারিখ' : 'Report date', 'dg-date', false],
      ].forEach(([key, label, id, primaryField]) => {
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
        input.className = `bp-flow-input${primaryField ? ' is-featured' : ''}`;
        input.value = dState[key];
        editBtn.addEventListener('click', () => input.focus());
        input.addEventListener('input', () => { dState[key] = input.value; });
        top.append(lbl, editBtn);
        f.append(top, input);
        fields.appendChild(f);
      });

      const toggleBad = document.createElement('button');
      toggleBad.type = 'button';
      toggleBad.className = 'bp-flow-edit-link bp-flow-align-start';
      toggleBad.textContent = bn ? 'অস্পষ্ট ছবির অবস্থা দেখুন' : 'Preview unreadable photo state';
      toggleBad.addEventListener('click', () => { unreadablePhoto = true; renderStage(); });

      rightPane.append(rHead, fields, toggleBad);
      grid.append(previewPane, rightPane);
      stageHost.append(grid, makeFootRow(1, bn ? 'নিশ্চিত করে এগিয়ে যান' : 'Confirm and continue', () => {
        const plt = Number(String(dState.platelets).replace(/[^\d]/g, ''));
        resultKind = plt >= 150000 ? 'eligible' : plt >= 100000 ? 'doctor' : plt > 0 ? 'notyet' : 'unverified';
        stage = 3;
        renderStage();
      }));
      return;
    }

    // STAGE 3: Eligibility results (Eligible soft blue, Doctor advice amber, Not yet crimson, Unverified amber)
    if (stage === 3) {
      const switcher = document.createElement('div');
      switcher.className = 'bp-flow-result-switch';
      [
        ['eligible', bn ? 'যোগ্য' : 'Eligible'],
        ['doctor', bn ? 'ডাক্তারের পরামর্শ' : 'Needs doctor advice'],
        ['notyet', bn ? 'এখনো নয়' : 'Not yet'],
        ['unverified', bn ? 'যাচাই হয়নি' : 'Unverified'],
      ].forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r05-state-btn${resultKind === id ? ' is-active' : ''}`;
        b.textContent = lbl;
        b.addEventListener('click', () => { resultKind = id; renderStage(); });
        switcher.appendChild(b);
      });

      const cfg = {
        eligible: {
          cls: 'is-eligible',
          ic: R04_ICONS.checkCircle,
          label: bn ? 'প্লাটিলেট দানের জন্য যোগ্য' : 'Eligible for platelet donation',
          text: bn ? `প্লাটিলেট কাউন্ট ${dState.platelets} /µL ও হিমোগ্লোবিন ${dState.hb} g/dL অ্যাফেরেসিস মানদণ্ড পূরণ করেছে।` : `Platelet count ${dState.platelets} /µL and hemoglobin ${dState.hb} g/dL meet apheresis criteria.`,
          rows: [
            [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', bn ? '১৫০,০০০ /µL বা বেশি' : '150,000 /µL or higher', `${dState.platelets} /µL`, 'ok'],
            ['Hemoglobin', bn ? '১২.৫ g/dL বা বেশি' : '12.5 g/dL or higher', `${dState.hb} g/dL`, 'ok'],
            [bn ? 'রিপোর্টের তারিখ' : 'Report date', bn ? 'সর্বশেষ রক্তের রিপোর্ট' : 'Latest blood report', dState.date, 'ok'],
          ],
          next: [
            [R04_ICONS.clock, bn ? '৬০–৯০ মিনিট অ্যাফেরেসিস। লোহিত রক্তকণিকা আপনার শরীরে ফিরে যায়।' : '60-90 min apheresis. Red blood cells return to you.'],
            [R04_ICONS.recover, bn ? '৪৮ ঘণ্টায় প্লাটিলেট পুনরুদ্ধার হয়। প্রতি বারের মধ্যে ১৪ দিন বিরতি নিন।' : 'Platelets recover in 48 hours. Wait 14 days between turns.'],
            [R04_ICONS.shield, bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.'],
          ],
          ctaLabel: bn ? 'ধাপ ৪ এ যান' : 'Continue to step 4',
          ctaStage: 4,
        },
        doctor: {
          cls: 'is-warn',
          ic: R04_ICONS.med,
          label: bn ? 'ডাক্তারের পরামর্শ প্রয়োজন' : 'Needs doctor advice',
          text: bn ? 'সর্বশেষ রিপোর্টের মান সীমার কাছাকাছি। আগে কেন্দ্রের চিকিৎসকের সাথে নিশ্চিত করুন।' : 'Your latest report shows a borderline value. Confirm with a center doctor first.',
          rows: [
            [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', bn ? 'কেন্দ্রের চিকিৎসকের সাথে নিশ্চিত করুন' : 'Confirm with a center doctor', '148,000 /µL', 'warn'],
            ['Hemoglobin', bn ? 'আপনার রিপোর্ট থেকে' : 'From your report', `${dState.hb} g/dL`, 'ok'],
            [bn ? 'রিপোর্টের তারিখ' : 'Report date', bn ? 'আপনার রিপোর্ট থেকে' : 'From your report', dState.date, 'ok'],
          ],
          next: [
            [R04_ICONS.med, bn ? 'সময় নির্ধারণের আগে কেন্দ্রের চিকিৎসকের সাথে নিশ্চিত করুন।' : 'Confirm with a center doctor first before scheduling.'],
            [R04_ICONS.upload, bn ? 'ডাক্তার বললে নতুন রিপোর্ট আপলোড করুন।' : 'Upload a newer blood report if your doctor advises a repeat check.'],
            [R04_ICONS.shield, bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.'],
          ],
          ctaLabel: bn ? 'আবার আপলোড করুন' : 'Upload again',
          ctaStage: 1,
        },
        notyet: {
          cls: 'is-notyet',
          ic: R04_ICONS.clock,
          label: bn ? 'এখনো নয়' : 'Not yet',
          text: bn ? 'প্লাটিলেট কাউন্ট ১৫০,০০০ /µL এর নিচে। অনুগ্রহ করে অপেক্ষা করুন।' : 'Platelet count is below 150,000 /µL. Please wait before donating platelets.',
          rows: [
            [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', bn ? 'পুনরায় চেষ্টা করুন: Jan 20, 2027' : 'Try again after: Jan 20, 2027', '42,000 /µL', 'clock'],
            ['Hemoglobin', bn ? '১২.৫ g/dL বা বেশি' : '12.5 g/dL or higher', `${dState.hb} g/dL`, 'ok'],
            [bn ? 'রিপোর্টের তারিখ' : 'Report date', bn ? 'সর্বশেষ রক্তের রিপোর্ট' : 'Latest blood report', dState.date, 'ok'],
          ],
          next: [
            [R04_ICONS.calendar, bn ? 'Jan 20, 2027 এর পরে পুনরায় চেষ্টা করুন।' : 'Try again after Jan 20, 2027.'],
            [R04_ICONS.clock, bn ? 'রিপোর্ট পুনরায় যাচাইয়ের আগে ১৪ দিন বিরতি নিন।' : 'Wait 14 days between turns before re-checking your report.'],
            [R04_ICONS.shield, bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.'],
          ],
          ctaLabel: bn ? 'পেছনে যান' : 'Back',
          ctaStage: 2,
        },
        unverified: {
          cls: 'is-warn',
          ic: R04_ICONS.info,
          label: bn ? 'যাচাই হয়নি' : 'Unverified',
          text: bn ? 'আমরা এখনো আপনার রিপোর্ট নিশ্চিত করতে পারিনি। তবুও BloodPulse ব্যবহার চালিয়ে যেতে পারবেন।' : 'We could not confirm your report yet. You can still use the rest of BloodPulse.',
          rows: [
            [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', bn ? 'রিপোর্ট থেকে নিশ্চিত করা যায়নি' : 'Could not confirm from report', bn ? 'অনিশ্চিত' : 'Not confirmed', 'warn'],
            ['Hemoglobin', bn ? 'আপনার রিপোর্ট থেকে' : 'From your report', `${dState.hb} g/dL`, 'ok'],
            [bn ? 'রিপোর্টের তারিখ' : 'Report date', bn ? 'আপনার রিপোর্ট থেকে' : 'From your report', dState.date, 'ok'],
          ],
          next: [
            [R04_ICONS.upload, bn ? 'সর্বশেষ রক্তের রিপোর্টের স্পষ্ট ছবি বা PDF আপলোড করুন।' : 'Upload a clearer photo or PDF of your latest blood report.'],
            [R04_ICONS.compass, bn ? 'পুনরায় চেষ্টা করার সময়ও BloodPulse ব্যবহার চালিয়ে যেতে পারবেন।' : 'You can still use the rest of BloodPulse while you retry.'],
            [R04_ICONS.shield, bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.'],
          ],
          ctaLabel: bn ? 'স্পষ্ট রিপোর্ট আপলোড করুন' : 'Upload a clearer report',
          ctaStage: 1,
        },
      }[resultKind];

      const grid = document.createElement('div');
      grid.className = 'bp-flow-grid-7-5';

      const left = document.createElement('div');
      left.className = 'bp-flow-col-gap';
      const pill = document.createElement('span');
      pill.className = `bp-flow-status-pill ${cfg.cls}`;
      pill.innerHTML = `<span class="bp-flow-pill-ic">${cfg.ic}</span>`;
      const pl = document.createElement('span');
      pl.textContent = cfg.label;
      pill.appendChild(pl);
      const desc = document.createElement('p');
      desc.className = 'bp-flow-lead-text';
      desc.textContent = cfg.text;
      left.append(pill, desc);

      if (resultKind === 'notyet') {
        const wBar = document.createElement('div');
        wBar.className = 'bp-flow-warn-bar';
        wBar.innerHTML = `<span class="bp-flow-pill-ic">${R04_ICONS.med}</span>`;
        const wt = document.createElement('span');
        wt.textContent = bn ? 'প্লাটিলেট কাউন্ট খুব কম। অনুগ্রহ করে দ্রুত চিকিৎসক দেখান।' : 'Platelet count is very low. Please see a doctor soon.';
        wBar.appendChild(wt);
        left.appendChild(wBar);
      }

      const vH = document.createElement('h3');
      vH.className = 'bp-r03-sub-title';
      vH.textContent = bn ? 'আপনার মানসমূহ' : 'Your values';
      const valList = document.createElement('div');
      valList.className = 'bp-flow-values-list';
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
        ic.innerHTML = state === 'ok' ? R04_ICONS.checkCircle : state === 'clock' ? R04_ICONS.clock : R04_ICONS.warn;
        rCol.append(vEl, ic);
        row.append(lCol, rCol);
        valList.appendChild(row);
      });
      left.append(vH, valList);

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
      const prim = createButton({
        label: cfg.ctaLabel,
        variant: 'primary',
        onClick: () => { stage = cfg.ctaStage; renderStage(); },
      });
      prim.classList.add('bp-r03-modal-fullbtn');
      const arr = document.createElement('span');
      arr.className = 'bp-r03-btn-arr';
      arr.innerHTML = R04_ICONS.arrowRight;
      prim.appendChild(arr);
      const backOv = createButton({
        label: bn ? 'ওভারভিউতে ফিরুন' : 'Back to overview',
        variant: 'secondary',
        onClick: () => { stage = 0; renderStage(); },
      });
      backOv.classList.add('bp-r03-modal-fullbtn');
      nBtns.append(prim, backOv);
      aside.append(nTop, nBtns);

      grid.append(left, aside);
      const disc = document.createElement('p');
      disc.className = 'bp-r05-disclaimer';
      disc.textContent = bn ? 'আমাদের যোগ্যতার নিয়ম অনুসারে ফলাফল নির্ধারিত। এটি চিকিৎসা পরামর্শ নয়।' : 'Result decided by our eligibility rules. Not medical advice.';
      stageHost.append(switcher, grid, disc);
      return;
    }

    // STAGE 4: Last donation date (separate step matching r04-lastdate.html: 720px + 360px Platelet rules)
    if (stage === 4) {
      const split = document.createElement('div');
      split.className = 'bp-flow-split-form';

      const mainCard = document.createElement('div');
      mainCard.className = 'bp-flow-main-card';
      const copy = document.createElement('div');
      copy.className = 'bp-flow-col-gap';
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'আপনি সর্বশেষ কবে রক্ত দিয়েছেন?' : 'When did you last donate?';
      const p = document.createElement('p');
      p.className = 'bp-flow-lead-text';
      p.textContent = bn ? 'আপনার সর্বশেষ রক্ত বা প্লাটিলেট দানের তারিখ লিখুন।' : 'Enter your most recent blood or platelet donation date.';

      const field = document.createElement('div');
      field.className = 'bp-flow-field';
      const lbl = document.createElement('label');
      lbl.className = 'bp-flow-label';
      lbl.htmlFor = 'dg-last-date';
      lbl.textContent = bn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last donation date';
      const dateIn = document.createElement('input');
      dateIn.id = 'dg-last-date';
      dateIn.type = 'text';
      dateIn.className = 'bp-flow-input';
      dateIn.placeholder = 'DD MMM YYYY';
      dateIn.value = dState.lastDate;
      dateIn.addEventListener('input', () => { dState.lastDate = dateIn.value; });
      field.append(lbl, dateIn);

      const checks = document.createElement('div');
      checks.className = 'bp-flow-col-gap-sm';
      [
        ['past3', bn ? 'আমি প্রায় ৩ বার পূর্ববর্তী রক্তদান সম্পন্ন করেছি।' : 'I have completed about 3 past donations.'],
        ['firstTime', bn ? 'প্রথমবার প্লাটিলেট দিচ্ছি।' : 'First time donating platelets.'],
      ].forEach(([key, txt]) => {
        const cl = document.createElement('label');
        cl.className = 'bp-flow-check-card';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(dState[key]);
        cb.addEventListener('change', () => { dState[key] = cb.checked; });
        const sp = document.createElement('span');
        sp.textContent = txt;
        cl.append(cb, sp);
        checks.appendChild(cl);
      });

      copy.append(h, p, field, checks);

      const fRow = document.createElement('div');
      fRow.className = 'bp-flow-between bp-flow-divider-top';
      fRow.appendChild(createButton({ label: bn ? 'পেছনে' : 'Back', variant: 'secondary', onClick: () => { stage = 3; renderStage(); } }));
      const nextBtn = createButton({ label: bn ? 'ধাপ ৫ এ যান' : 'Continue to step 5', variant: 'primary', onClick: () => { stage = 5; renderStage(); } });
      nextBtn.insertAdjacentHTML('beforeend', `<span class="bp-r03-btn-arr">${R04_ICONS.arrowRight}</span>`);
      fRow.appendChild(nextBtn);
      mainCard.append(copy, fRow);

      const ruleAside = buildRuleAside(
        bn ? 'প্লাটিলেট নিয়মাবলি' : 'Platelet rules',
        [
          [R04_ICONS.clock, bn ? 'প্লাটিলেট দানের মধ্যে ১৪ দিন বিরতি নিন।' : 'Wait 14 days between platelet donations.'],
          [R04_ICONS.history, bn ? 'প্রায় ৩ বার পূর্ববর্তী রক্তদান প্রয়োজন।' : 'About 3 past donations are needed.'],
          [R04_ICONS.shield, bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.'],
        ],
        bn ? 'শুধুমাত্র স্বেচ্ছায় রক্তদান। কোনো অর্থ প্রদান নয়।' : 'Voluntary donation only. No payments.'
      );

      split.append(mainCard, ruleAside);
      stageHost.appendChild(split);
      return;
    }

    // STAGE 5: Give consent (separate step matching r04-consent.html: 720px 4 checkboxes + 360px Safety & privacy)
    if (stage === 5) {
      const split = document.createElement('div');
      split.className = 'bp-flow-split-form';

      const mainCard = document.createElement('div');
      mainCard.className = 'bp-flow-main-card';
      const copy = document.createElement('div');
      copy.className = 'bp-flow-col-gap';
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'আপনার সম্মতি নিশ্চিত করুন' : 'Confirm your consent';
      const p = document.createElement('p');
      p.className = 'bp-flow-lead-text';
      p.textContent = bn ? 'শেষ করতে নিচের প্রতিটি বিবৃতি পড়ে টিক দিন।' : 'Please review and tick each statement below to finish.';

      const checks = document.createElement('div');
      checks.className = 'bp-flow-col-gap-sm';
      const list = [
        ['c1', bn ? 'আমি কোনো অর্থ ছাড়াই স্বেচ্ছায় প্লাটিলেট দিতে সম্মত।' : 'I agree to donate platelets voluntarily with no payments.'],
        ['c2', bn ? 'আমি জানি অ্যাফেরেসিসে ৬০–৯০ মিনিট লাগে এবং লোহিত রক্তকণিকা আমার শরীরে ফিরে আসে।' : 'I understand apheresis takes 60-90 minutes and my red blood cells return to me.'],
        ['c3', bn ? 'আমি জানি চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'I understand the final decision is made by hospital screening.'],
        ['c4', bn ? 'কাছাকাছি ডেঙ্গু রোগীর প্লাটিলেট প্রয়োজন হলে আমাকে যোগাযোগ করতে সম্মত।' : 'I agree to be contacted when a dengue patient needs platelets nearby.'],
      ];
      list.forEach(([key, txt]) => {
        const cl = document.createElement('label');
        cl.className = 'bp-flow-check-card';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(dState[key]);
        cb.addEventListener('change', () => { dState[key] = cb.checked; });
        const sp = document.createElement('span');
        sp.textContent = txt;
        cl.append(cb, sp);
        checks.appendChild(cl);
      });
      copy.append(h, p, checks);

      const fRow = document.createElement('div');
      fRow.className = 'bp-flow-between bp-flow-divider-top';
      fRow.appendChild(createButton({ label: bn ? 'পেছনে' : 'Back', variant: 'secondary', onClick: () => { stage = 4; renderStage(); } }));
      const finishBtn = createButton({
        label: bn ? 'নিবন্ধন সম্পন্ন করুন' : 'Complete registration',
        variant: 'primary',
        onClick: () => { stage = 6; renderStage(); },
      });
      finishBtn.insertAdjacentHTML('beforeend', `<span class="bp-r03-btn-arr">${R04_ICONS.arrowRight}</span>`);
      fRow.appendChild(finishBtn);
      mainCard.append(copy, fRow);

      const safetyAside = buildRuleAside(
        bn ? 'নিরাপত্তা ও গোপনীয়তা' : 'Safety & privacy',
        [
          [R04_ICONS.heartHand, bn ? 'শুধুমাত্র স্বেচ্ছায় রক্তদান। কোনো অর্থ প্রদান নয়।' : 'Voluntary donation only. No payments.'],
          [R04_ICONS.lock, bn ? 'আপনার ফোন নম্বর কখনো প্রকাশ করা হয় না।' : 'Your phone is never public.'],
          [R04_ICONS.shield, bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.'],
        ],
        bn ? 'চিকিৎসকের পরামর্শে প্রয়োজন।' : 'Needed when a doctor says so.'
      );

      split.append(mainCard, safetyAside);
      stageHost.appendChild(split);
      return;
    }

    // STAGE 6: Success ("You are registered" matching r04-success.html — soft blue per brand rule)
    const okWrap = document.createElement('div');
    okWrap.className = 'bp-flow-success-card';
    const circle = document.createElement('span');
    circle.className = 'bp-flow-success-circle';
    circle.innerHTML = R04_ICONS.checkCircle;
    const h = document.createElement('h3');
    h.className = 'bp-r03-modal-grad-title is-lg';
    h.textContent = bn ? 'আপনি নিবন্ধিত হয়েছেন' : 'You are registered';
    const p = document.createElement('p');
    p.className = 'bp-flow-lead-text';
    p.textContent = bn ? 'অ্যাফেরেসিসের মাধ্যমে কেবল প্লাটিলেট সংগ্রহ করা হয়। লোহিত রক্তকণিকা আপনার শরীরে ফিরে আসে।' : 'Only platelets are collected via apheresis. Your red blood cells are returned to you.';

    const table = document.createElement('div');
    table.className = 'bp-flow-summary-table';
    [
      [bn ? 'রক্তদানের ধরন' : 'Donation type', bn ? 'শুধু প্লাটিলেট (অ্যাফেরেসিস)' : 'Platelets only (apheresis)'],
      [bn ? 'প্লাটিলেট কাউন্ট' : 'Platelet count', `${dState.platelets} /µL`],
      [bn ? 'পুনরুদ্ধার ও বিরতি' : 'Recovery & interval', bn ? '৪৮ ঘণ্টা · ১৪ দিন বিরতি' : '48 hours · Wait 14 days'],
      [bn ? 'স্ক্রিনিং' : 'Screening', bn ? 'হাসপাতালের স্ক্রিনিংয়ে চূড়ান্ত সিদ্ধান্ত' : 'Final decision by hospital screening'],
    ].forEach(([k, v]) => {
      const r = document.createElement('div');
      r.className = 'bp-flow-summary-row';
      const ks = document.createElement('span');
      ks.textContent = k;
      const vs = document.createElement('strong');
      vs.textContent = v;
      r.append(ks, vs);
      table.appendChild(r);
    });

    const btnRow = document.createElement('div');
    btnRow.className = 'bp-flow-btn-row is-wide';
    const backOv = createButton({ label: bn ? 'ওভারভিউতে ফিরুন' : 'Back to overview', variant: 'secondary', onClick: () => { stage = 0; renderStage(); } });
    const goProf = createButton({ label: bn ? 'আমার প্রোফাইলে যান' : 'Go to my profile', variant: 'primary', href: ROUTES.profile });
    goProf.insertAdjacentHTML('beforeend', `<span class="bp-r03-btn-arr">${R04_ICONS.arrowRight}</span>`);
    btnRow.append(backOv, goProf);

    okWrap.append(circle, h, p, table, btnRow);
    stageHost.appendChild(okWrap);
  }

  renderStage();
  stepsCard.append(stepsTitle, stepperOl, stageHost);
  contentStack.appendChild(stepsCard);

  // 3) "WHO CAN GIVE PLATELETS" (soft blue for eligible per locked brand rule)
  const eligSec = document.createElement('section');
  eligSec.className = 'bp-r03-list-sec';
  eligSec.setAttribute('aria-labelledby', 'eligibility-heading');
  const eligH = document.createElement('h2');
  eligH.id = 'eligibility-heading';
  eligH.className = 'bp-r03-section-title';
  eligH.textContent = bn ? 'কারা প্লাটিলেট দিতে পারবেন' : 'Who can give platelets';

  const eligGrid = document.createElement('div');
  eligGrid.className = 'bp-r03-role-grid';

  function buildEligCard({ titleText, items, isCan }) {
    const card = document.createElement('article');
    card.className = `bp-r04-elig-card${isCan ? ' is-can' : ' is-cannot'}`;
    const head = document.createElement('div');
    head.className = 'bp-r04-elig-head';
    const badge = document.createElement('span');
    badge.className = `bp-r04-elig-badge${isCan ? ' is-can' : ' is-cannot'}`;
    badge.innerHTML = isCan ? R04_ICONS.checkCircle : R04_ICONS.cancelCircle;
    const h = document.createElement('h3');
    h.className = 'bp-r03-sub-title';
    h.textContent = titleText;
    head.append(badge, h);

    const ul = document.createElement('ul');
    ul.className = 'bp-r04-elig-list';
    items.forEach((txt) => {
      const li = document.createElement('li');
      const ic = document.createElement('span');
      ic.className = `bp-r04-elig-ic${isCan ? ' is-can' : ' is-cannot'}`;
      ic.innerHTML = isCan ? R04_ICONS.check : R04_ICONS.close;
      const sp = document.createElement('span');
      sp.textContent = txt;
      li.append(ic, sp);
      ul.appendChild(li);
    });
    card.append(head, ul);
    return card;
  }

  eligGrid.append(
    buildEligCard({
      isCan: true,
      titleText: bn ? 'যাঁরা দিতে পারবেন' : 'Who can give',
      items: bn
        ? ['সক্রিয় রক্তদাতা (প্রায় ৩ বার পূর্ববর্তী রক্তদান)', 'প্লাটিলেট কাউন্টসহ যাচাইকৃত রক্তের রিপোর্ট', 'সর্বশেষ প্লাটিলেট দানের পর অন্তত ১৪ দিন পার হয়েছে', 'সংগ্রহের আগে হাসপাতালের স্ক্রিনিংয়ে অনুমোদিত']
        : ['Active donors with about 3 past donations', 'Verified blood report with platelet count', 'At least 14 days since your last platelet donation', 'Cleared by hospital screening before collection'],
    }),
    buildEligCard({
      isCan: false,
      titleText: bn ? 'যাঁরা এখনই দিতে পারবেন না' : 'Who cannot give yet',
      items: bn
        ? ['এখনো BloodPulse-এ সক্রিয় রক্তদাতা নন', 'গত ১৪ দিনের মধ্যে প্লাটিলেট দান করেছেন', 'প্লাটিলেট কাউন্ট রিপোর্ট অনুপস্থিত বা অস্পষ্ট', 'হাসপাতালের স্ক্রিনিংয়ে অনুমোদন পাননি']
        : ['Not yet an active donor on BloodPulse', 'Donated platelets within the last 14 days', 'Missing or unread platelet count report', 'Not cleared by hospital screening'],
    })
  );
  eligSec.append(eligH, eligGrid);
  contentStack.appendChild(eligSec);

  // 4) "WHEN PATIENTS NEED PLATELETS" (4-step horizontal timeline)
  const seasonCard = document.createElement('section');
  seasonCard.className = 'bp-r03-card';
  seasonCard.setAttribute('aria-labelledby', 'season-heading');

  const sHead = document.createElement('div');
  sHead.className = 'bp-r03-time-head';
  const sLeft = document.createElement('div');
  const sTitle = document.createElement('h2');
  sTitle.id = 'season-heading';
  sTitle.className = 'bp-r03-section-title';
  sTitle.textContent = bn ? 'রোগীদের কখন প্লাটিলেট প্রয়োজন' : 'When patients need platelets';
  const sSub = document.createElement('p');
  sSub.className = 'bp-r03-section-sub';
  sSub.textContent = bn
    ? 'সক্রিয় ডেঙ্গু মৌসুম — ঢাকা ও চট্টগ্রামের হাসপাতালে স্বেচ্ছাসেবী প্লাটিলেট রক্তদাতা প্রয়োজন।'
    : 'Active dengue season — hospitals in Dhaka and Chattogram need voluntary platelet donors.';
  sLeft.append(sTitle, sSub);
  const exBadge = document.createElement('span');
  exBadge.className = 'bp-r03-pill-badge';
  exBadge.textContent = bn ? 'উদাহরণ' : 'Example';
  sHead.append(sLeft, exBadge);

  const track = document.createElement('div');
  track.className = 'bp-r03-timeline';
  const line = document.createElement('div');
  line.className = 'bp-r03-timeline__line';
  line.setAttribute('aria-hidden', 'true');
  track.appendChild(line);

  const tGrid = document.createElement('div');
  tGrid.className = 'bp-r03-timeline__grid';
  [
    ['1', bn ? 'রিপোর্ট দেখুন' : 'Check report', bn ? 'আপনার সর্বশেষ রক্তের রিপোর্টে প্লাটিলেট কাউন্ট যাচাই করুন' : 'Check platelet count in your latest blood report', true],
    ['2', bn ? 'কেন্দ্রে যান' : 'Visit center', bn ? 'আপনার কাছের যাচাইকৃত অ্যাফেরেসিস কেন্দ্রে যান' : 'Visit a verified apheresis center near you', false],
    ['3', bn ? '৬০–৯০ মিনিট' : '60–90 minutes', bn ? 'একক-দাতা অ্যাফেরেসিস প্রক্রিয়া সম্পন্ন করুন' : 'Complete single-donor apheresis donation', false],
    ['4', bn ? '৪৮ ঘণ্টা' : '48 hours', bn ? 'বিশ্রাম নিন, পর্যাপ্ত পানি পান করুন ও ৪৮ ঘণ্টায় সেরে উঠুন' : 'Rest, drink fluids, and recover within 48 hours', false],
  ].forEach(([num, title, desc, active]) => {
    const item = document.createElement('div');
    item.className = 'bp-r04-step-item';
    const dot = document.createElement('span');
    dot.className = `bp-r04-step-dot${active ? ' is-active' : ''}`;
    dot.textContent = num;
    const h = document.createElement('span');
    h.className = 'bp-r03-time-btn__date';
    h.textContent = title;
    const p = document.createElement('span');
    p.className = 'bp-r03-time-btn__donor';
    p.textContent = desc;
    item.append(dot, h, p);
    tGrid.appendChild(item);
  });
  track.appendChild(tGrid);

  const footNote = document.createElement('p');
  footNote.className = 'bp-r04-season-note';
  footNote.textContent = bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালের স্ক্রিনিংয়ে নেওয়া হয়।' : 'Final decision is made by hospital screening.';

  seasonCard.append(sHead, track, footNote);
  contentStack.appendChild(seasonCard);
  main.appendChild(contentStack);
}

bootPage({ activeTab: 'blood', render: renderDengue });
