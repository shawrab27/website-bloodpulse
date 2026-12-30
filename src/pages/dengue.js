/**
 * R04 Dengue platelet donor page (dengue.html) — exact Stitch desktop/mobile layout:
 * Full-bleed warm peach-to-rose hero with amber discs, animated amber platelet drop,
 * 2 rotating dashed rings with 6 discs, faint mosquito line-art motif, and 3 staggered glass cards;
 * 5-step "Your steps" card with 2 large role cards + full interactive CBC flow;
 * 2-column "Who can give platelets" (soft blue for eligible per brand rule) and 4-step process timeline.
 */
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';
import {
  createCallout,
  createField,
  createSegmentedTabs,
} from '../shared/ui.js';

const R04_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  dropFill: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.6C12 2.6 5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6z"/></svg>',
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

      <!-- Rotating dashed rings and 6 platelet discs -->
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

      <!-- Faint thin line-art mosquito motif at upper left -->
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

      <!-- Soft grounded contact shadow beneath drop (no expensive filter) -->
      <ellipse cx="164" cy="284" rx="54" ry="10" fill="#92400E" opacity="0.14"></ellipse>

      <!-- Large smooth amber-to-gold platelet drop (falls softly on enter) -->
      <g class="bp-r04-drop">
        <path d="M 164 52 C 164 52, 92 140, 92 200 C 92 239.8, 124.2 272, 164 272 C 203.8 272, 236 239.8, 236 200 C 236 140, 164 52, 164 52 Z" fill="url(#r04DropGrad)"></path>
        <path d="M 122 198 C 122 172, 136 142, 152 114" fill="none" stroke="rgba(255, 255, 255, 0.58)" stroke-width="5" stroke-linecap="round"></path>
        <circle cx="136" cy="222" r="5" fill="rgba(255, 255, 255, 0.42)"></circle>
      </g>
    </svg>
  `;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      stage.classList.toggle('is-paused', !visible || document.hidden);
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

  // Breadcrumb row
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

  // Split 6/6 hero grid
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
  platePill.innerHTML = `<span class="bp-r04-amber-pill__ic">${R04_ICONS.dropFill}</span><span>${bn ? 'শুধু প্লাটিলেট' : 'Platelets only'}</span>`;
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
  const dropArt = createStitchPlateletArt(bn);

  const glassCol = document.createElement('div');
  glassCol.className = 'bp-r04-glass-col';
  [
    [R04_ICONS.clock, bn ? '৬০–৯০ মিনিট অ্যাফেরেসিস' : '60-90 min apheresis', ''],
    [R04_ICONS.recover, bn ? '৪৮ ঘণ্টায় পুনরুদ্ধার' : '48 hours recovery', 'is-shift-lg'],
    [R04_ICONS.calendar, bn ? '১৪ দিন বিরতি' : '14 days wait', 'is-shift-sm'],
  ].forEach(([ic, txt, cls]) => {
    const card = document.createElement('div');
    card.className = `bp-r04-glass-card${cls ? ` ${cls}` : ''}`;
    card.innerHTML = `<span class="bp-r04-glass-card__ic">${ic}</span><span>${txt}</span>`;
    glassCol.appendChild(card);
  });

  heroRight.append(dropArt, glassCol);
  heroGrid.append(heroLeft, heroRight);

  heroInner.append(crumbRow, heroGrid);
  heroBand.append(discsHost, heroInner);
  main.appendChild(heroBand);

  // Content stack (64px section gap)
  const contentStack = document.createElement('div');
  contentStack.className = 'bp-r03-stack';

  // 2) "YOUR STEPS" CARD (exact R03/R04 5-step card + 2 role cards + interactive CBC flow)
  const stepsCard = document.createElement('section');
  stepsCard.className = 'bp-r03-card';
  stepsCard.setAttribute('aria-labelledby', 'steps-heading');

  const stepsTitle = document.createElement('h2');
  stepsTitle.id = 'steps-heading';
  stepsTitle.className = 'bp-r03-section-title';
  stepsTitle.textContent = bn ? 'আপনার ধাপসমূহ' : 'Your steps';

  let activeStep = 0;
  let selectedMode = 'platelet';
  let uploadedName = '';
  let unreadablePhoto = false;
  const dState = { group: 'O+', platelets: '240000', hb: '13.5', lastDate: '', consent1: true, consent2: true, consent3: true };
  let resultKind = 'eligible';

  const STEP_LABELS = bn
    ? ['ইমেইল যাচাই', 'প্লাটিলেট রিপোর্ট আপলোড', 'তথ্য যাচাই করুন', 'শেষ রক্তদানের তারিখ', 'সম্মতি দিন']
    : ['Verify email', 'Upload blood report with platelet count', 'Check details', 'Last donation date', 'Give consent'];

  const stepperOl = document.createElement('ol');
  stepperOl.className = 'bp-r03-stepper';
  const stageHost = document.createElement('div');
  stageHost.className = 'bp-r03-stage';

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
        lockEl.innerHTML = R04_ICONS.lock;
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
    info.innerHTML = `<span class="bp-r03-info-icon">${R04_ICONS.info}</span><span>${
      bn
        ? 'প্রায় ৩ বার পূর্ববর্তী রক্তদান প্রয়োজন। প্লাটিলেট দানের মধ্যে ১৪ দিন বিরতি নিন।'
        : 'About 3 past donations are needed. Wait 14 days between platelet donations.'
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
      cA.addEventListener('click', () => { selectedMode = 'platelet'; renderStep(); });
      cB.addEventListener('click', () => { selectedMode = 'active'; renderStep(); });
      roleGrid.append(cA, cB);

      stageHost.append(h, roleGrid, makeFootRow(null, bn ? 'এগিয়ে যান' : 'Continue', () => { activeStep = 1; renderStep(); }));
      return;
    }

    if (activeStep === 1) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'CBC / প্লাটিলেট রিপোর্ট আপলোড করুন' : 'Upload CBC / platelet report';
      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = 'image/*,.pdf';
      fileIn.hidden = true;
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
        createButton({ label: bn ? 'ফাইল বেছে নিন' : 'Choose CBC file', variant: 'primary', onClick: () => fileIn.click() }),
        createButton({ label: bn ? 'অস্পষ্ট ছবির অবস্থা দেখুন' : 'Preview unreadable photo', variant: 'secondary', onClick: () => { unreadablePhoto = true; renderStep(); } })
      );
      const status = document.createElement('p');
      status.className = 'bp-card__body';
      status.textContent = uploadedName ? `✓ ${uploadedName}` : (bn ? 'কোনো ফাইল সার্ভারে আপলোড হয় না (প্রিভিউ)।' : 'No file is uploaded to any server in this preview.');
      stageHost.append(h, btns, fileIn, status);
      if (unreadablePhoto) {
        stageHost.appendChild(createCallout({
          variant: 'warn',
          title: bn ? 'ছবিটি অস্পষ্ট' : 'Photo is unreadable',
          text: bn ? 'প্লাটিলেট সংখ্যা ও তারিখ স্পষ্ট দেখা যায় এমন ছবি আবার আপলোড করুন।' : 'Retake a sharp photo showing the platelet count and report date clearly.',
        }));
      }
      stageHost.appendChild(makeFootRow(0, bn ? 'তথ্য যাচাই করুন' : 'Check details', () => { activeStep = 2; renderStep(); }));
      return;
    }

    if (activeStep === 2) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'রিপোর্টের মান নিশ্চিত করুন' : 'Check CBC details';
      const grid = document.createElement('div');
      grid.className = 'bp-r02-grid-2';
      const gF = createField({ id: 'dg-chk-group', label: bn ? 'রক্তের গ্রুপ' : 'Blood group', type: 'select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => ({ value: g, label: g })), value: dState.group });
      const pltF = createField({ id: 'dg-chk-plt', label: bn ? 'প্লাটিলেট কাউন্ট (/µL)' : 'Platelet count (/µL)', value: dState.platelets });
      const hbF = createField({ id: 'dg-chk-hb', label: 'Hemoglobin (g/dL)', value: dState.hb });
      gF.input.addEventListener('change', () => { dState.group = gF.input.value; });
      pltF.input.addEventListener('input', () => { dState.platelets = pltF.input.value; });
      hbF.input.addEventListener('input', () => { dState.hb = hbF.input.value; });
      grid.append(gF.el, pltF.el, hbF.el);
      stageHost.append(h, grid, makeFootRow(1, bn ? 'শেষ রক্তদান ও সম্মতি' : 'Last date & consent', () => { activeStep = 3; renderStep(); }));
      return;
    }

    if (activeStep === 3) {
      const h = document.createElement('h3');
      h.className = 'bp-r03-sub-title';
      h.textContent = bn ? 'সর্বশেষ রক্তদানের তারিখ ও সম্মতি' : 'Last donation date & consent';
      const dateF = createField({ id: 'dg-last-date', label: bn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last donation date', type: 'date', value: dState.lastDate });
      dateF.input.addEventListener('change', () => { dState.lastDate = dateF.input.value; });
      const checks = document.createElement('div');
      checks.className = 'bp-r04-consent-list';
      [
        ['consent1', bn ? 'আমি স্বেচ্ছায় ও বিনামূল্যে প্লাটিলেট দিতে চাই।' : 'I volunteer freely with no advance payment.'],
        ['consent2', bn ? 'আমার বয়স ১৮–৬৫ বছরের মধ্যে।' : 'I am between 18 and 65 years old.'],
        ['consent3', bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালে ডাক্তারের পরীক্ষায় হবে।' : 'Final screening will be confirmed by the hospital doctor.'],
      ].forEach(([key, label]) => {
        const lbl = document.createElement('label');
        lbl.className = 'bp-r04-consent-row';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(dState[key]);
        cb.addEventListener('change', () => { dState[key] = cb.checked; });
        lbl.append(cb, document.createTextNode(label));
        checks.appendChild(lbl);
      });
      stageHost.append(h, dateF.el, checks, makeFootRow(2, bn ? 'ফলাফল দেখুন' : 'View result', () => {
        const plt = Number(dState.platelets);
        resultKind = plt >= 150000 ? 'eligible' : plt >= 100000 ? 'doctor' : 'notyet';
        activeStep = 4;
        renderStep();
      }));
      return;
    }

    const h = document.createElement('h3');
    h.className = 'bp-r03-sub-title';
    h.textContent = bn ? 'প্লাটিলেট যোগ্যতার ফলাফল' : 'Platelet screening result';
    const tabs = createSegmentedTabs({
      tabs: [
        { id: 'eligible', label: bn ? 'যোগ্য' : 'Eligible' },
        { id: 'doctor', label: bn ? 'ডাক্তারের পরামর্শ' : 'Doctor advice' },
        { id: 'notyet', label: bn ? 'এখনো নয়' : 'Not yet' },
        { id: 'unverified', label: bn ? 'যাচাই হয়নি' : 'Unverified' },
        { id: 'success', label: bn ? 'সফল' : 'Success' },
      ],
      activeId: resultKind,
      onChange: (id) => { resultKind = id; renderStep(); },
    });
    const map = {
      eligible: { title: bn ? 'প্রাথমিকভাবে যোগ্য' : 'Result: Eligible (preview)', text: bn ? `প্লাটিলেট ${dState.platelets}/µL ও Hb ${dState.hb} g/dL প্রাথমিক নির্দেশনায় উপযুক্ত।` : `Platelets ${dState.platelets}/µL and Hb ${dState.hb} g/dL fit baseline platelet criteria.`, variant: 'info' },
      doctor: { title: bn ? 'ডাক্তারের পরামর্শ নিন' : 'Result: Doctor advice needed', text: bn ? 'রিপোর্টের মান সীমার কাছাকাছি; রক্তদানের আগে অবশ্যই চিকিৎসকের সাথে পরামর্শ করুন।' : 'Values are borderline — please confirm directly with a transfusion physician.', variant: 'warn' },
      notyet: { title: bn ? 'এখনো রক্তদান করবেন না' : 'Result: Not yet', text: bn ? 'প্লাটিলেট বা হিমোগ্লোবিন পর্যাপ্ত নয়। সম্পূর্ণ সুস্থ হওয়ার পর পুনরায় চেষ্টা করুন।' : 'Platelet count or recovery status is below baseline. Rest and check again later.', variant: 'warn' },
      unverified: { title: bn ? 'যাচাই প্রয়োজন' : 'Result: Unverified', text: bn ? 'স্বয়ংক্রিয়ভাবে তথ্য যাচাই করা যায়নি। হাসপাতালে সরাসরি পরীক্ষা করুন।' : 'Automated check could not confirm the report. Verify at the hospital blood bank.', variant: 'warn' },
      success: { title: bn ? 'প্রস্তুতি সম্পন্ন!' : 'Ready — Pledge preview complete', text: bn ? 'লাইভ ডেঙ্গু প্লাটিলেট অনুরোধ ও নোটিফিকেশন BloodPulse ওয়েব অ্যাপে পাবেন।' : 'Live Dengue platelet requests and alerts are handled inside the BloodPulse Web App.', variant: 'info' },
    };
    const cur = map[resultKind];
    stageHost.append(h, tabs, createCallout({ title: cur.title, text: cur.text, variant: cur.variant }));
    stageHost.appendChild(
      resultKind === 'success'
        ? makeNavButton(0, bn ? 'ওয়েব অ্যাপ খুলুন' : 'Open Web App', () => window.open(EXTERNAL_LINKS.webApp, '_blank', 'noopener,noreferrer'))
        : makeFootRow(3, bn ? 'সম্পন্ন দেখুন' : 'Continue to success', () => { resultKind = 'success'; renderStep(); })
    );
  }

  function makeNavButton(backIdx, label, onClick) {
    return makeFootRow(backIdx, label, onClick);
  }

  renderStep();
  stepsCard.append(stepsTitle, stepperOl, stageHost);
  contentStack.appendChild(stepsCard);

  // 3) "WHO CAN GIVE PLATELETS" (2 equal cards — soft calm blue for eligible per brand rule)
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
        ? [
            'সক্রিয় রক্তদাতা (প্রায় ৩ বার পূর্ববর্তী রক্তদান)',
            'প্লাটিলেট কাউন্টসহ যাচাইকৃত রক্তের রিপোর্ট',
            'সর্বশেষ প্লাটিলেট দানের পর অন্তত ১৪ দিন পার হয়েছে',
            'সংগ্রহের আগে হাসপাতালের স্ক্রিনিংয়ে অনুমোদিত',
          ]
        : [
            'Active donors with about 3 past donations',
            'Verified blood report with platelet count',
            'At least 14 days since your last platelet donation',
            'Cleared by hospital screening before collection',
          ],
    }),
    buildEligCard({
      isCan: false,
      titleText: bn ? 'যাঁরা এখনই দিতে পারবেন না' : 'Who cannot give yet',
      items: bn
        ? [
            'এখনো BloodPulse-এ সক্রিয় রক্তদাতা নন',
            'গত ১৪ দিনের মধ্যে প্লাটিলেট দান করেছেন',
            'প্লাটিলেট কাউন্ট রিপোর্ট অনুপস্থিত বা অস্পষ্ট',
            'হাসপাতালের স্ক্রিনিংয়ে অনুমোদন পাননি',
          ]
        : [
            'Not yet an active donor on BloodPulse',
            'Donated platelets within the last 14 days',
            'Missing or unread platelet count report',
            'Not cleared by hospital screening',
          ],
    })
  );
  eligSec.append(eligH, eligGrid);
  contentStack.appendChild(eligSec);

  // 4) "WHEN PATIENTS NEED PLATELETS" (4-step horizontal timeline card)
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
