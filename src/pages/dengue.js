import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createCallout,
  createStepStrip,
  createField,
  createSegmentedTabs,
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
    <svg viewBox="0 0 240 240" width="240" height="240" style="width:100%;height:auto;display:block;overflow:visible;" role="img" aria-label="">
      <defs>
        <linearGradient id="bp-platelet-grad" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#F7C948"/>
          <stop offset="55%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#D97706"/>
        </linearGradient>
      </defs>
      <g class="bp-dengue-orbit">
        <circle cx="120" cy="120" r="92" fill="none" stroke="var(--outline-variant)" stroke-width="1.5" stroke-dasharray="5 5"/>
        <circle cx="188" cy="120" r="6" fill="#F59E0B"/>
        <circle cx="54" cy="148" r="4.5" fill="#D97706" opacity="0.7"/>
        <circle cx="164" cy="56" r="4" fill="#F7C948"/>
      </g>
      <circle cx="120" cy="120" r="68" fill="var(--primary-container)" opacity="0.45"/>
      <g class="bp-dengue-drop">
        <path d="M120 42 C120 42 74 102 74 138 C74 166 94.6 186 120 186 C145.4 186 166 166 166 138 C166 102 120 42 120 42 Z" fill="url(#bp-platelet-grad)"/>
        <path d="M98 134 C96 150 104 162 114 168" fill="none" stroke="#FFF8E1" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
      </g>
      <path d="M40 62 C52 54 66 54 78 60" fill="none" stroke="var(--outline)" stroke-width="1.5" stroke-dasharray="3 3"/>
      <g transform="translate(30,54)" fill="none" stroke="var(--neutral-text)" stroke-width="1.6" stroke-linecap="round">
        <line x1="0" y1="6" x2="12" y2="10"/>
        <ellipse cx="4" cy="3" rx="5" ry="2.5" transform="rotate(-25 4 3)"/>
        <ellipse cx="10" cy="3" rx="5" ry="2.5" transform="rotate(20 10 3)"/>
        <line x1="12" y1="10" x2="16" y2="14"/>
      </g>
    </svg>
  `;
  const svg = svgBox.querySelector('svg');
  if (svg) svg.setAttribute('aria-label', t('dengueArtAria'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      svgBox.classList.toggle('is-paused', !visible || document.hidden);
    }, { threshold: 0.05 });
    io.observe(svgBox);
  }
  document.addEventListener('visibilitychange', () => {
    svgBox.classList.toggle('is-paused', document.hidden);
  });

  const cap = document.createElement('span');
  cap.style.fontSize = '0.9375rem';
  cap.style.fontWeight = '600';
  cap.style.color = 'var(--heading)';
  cap.style.textAlign = 'center';
  cap.textContent = t('dengueReturnCap');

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
  heroBand.appendChild(createBreadcrumb(t('dengueTitle'), { label: t('giveTitle'), href: './give.html' }));

  const heroCard = document.createElement('div');
  heroCard.className = 'bp-dengue-hero-band';

  // Faint mosquito line art (matching r04_dengue_overview_desktop)
  const mosquitoArt = document.createElement('span');
  mosquitoArt.className = 'bp-dengue-mosquito-art';
  mosquitoArt.setAttribute('aria-hidden', 'true');
  mosquitoArt.innerHTML = `<svg viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="82" cy="88" rx="18" ry="8" transform="rotate(-24 82 88)"/>
    <ellipse cx="62" cy="98" rx="14" ry="5" transform="rotate(-24 62 98)"/>
    <path d="M98 81 L122 68 M92 75 C106 46, 134 38, 128 60 M76 80 C62 48, 36 42, 48 64"/>
    <path d="M72 96 L52 126 L38 124 M84 94 L76 130 L64 134 M94 90 L108 122 L122 124"/>
  </svg>`;

  const heroGrid = document.createElement('div');
  heroGrid.className = 'bp-dengue-hero';

  const heroLeft = document.createElement('div');
  const hero = createPageHero({
    title: t('dengueTitle'),
    lead: t('dengueLead'),
    actions: [
      createButton({ label: getLang() === 'bn' ? 'যোগ্যতা যাচাই করুন' : 'Check readiness', variant: 'primary', href: '#steps' }),
      createButton({ label: t('commonHowItWorks'), variant: 'secondary', href: '#steps' }),
    ],
  });
  const tagRow = document.createElement('div');
  tagRow.className = 'bp-pill-row';
  tagRow.append(
    createBadge(t('commonPlateletsOnly'), 'primary'),
    createBadge(t('commonAge1865'), 'default')
  );
  heroLeft.append(hero.el, tagRow);

  const dropWrap = document.createElement('div');
  dropWrap.className = 'bp-dengue-amber-drop';
  dropWrap.appendChild(createPlateletArt());

  const factsCol = document.createElement('div');
  factsCol.className = 'bp-dengue-facts';
  [
    { icon: ICONS.clock, text: t('dengueFact1') },
    { icon: ICONS.heart, text: t('dengueFact2') },
    { icon: ICONS.blood, text: t('dengueFact3') },
  ].forEach((f) => {
    const pill = document.createElement('div');
    pill.className = 'bp-fact-pill bp-dengue-glass-card';
    const ic = document.createElement('span');
    ic.className = 'bp-fact-pill__icon';
    ic.innerHTML = f.icon;
    const tx = document.createElement('span');
    tx.textContent = f.text;
    pill.append(ic, tx);
    factsCol.appendChild(pill);
  });

  heroGrid.append(heroLeft, dropWrap, factsCol);
  heroCard.append(mosquitoArt, heroGrid);
  heroBand.appendChild(heroCard);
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
  stepsTitle.textContent = t('dengueYourSteps');

  const bn = getLang() === 'bn';
  let activeStep = 0;
  let selectedMode = 'platelet';
  let uploadedName = '';
  let unreadablePhoto = false;
  let dState = { group: 'O+', platelets: '240000', hb: '13.5', lastDate: '', consent1: true, consent2: true, consent3: true };
  let resultKind = 'eligible';

  const stripHost = document.createElement('div');
  const stageHost = document.createElement('div');
  stageHost.style.display = 'grid';
  stageHost.style.gap = '1rem';

  function renderStrip() {
    stripHost.innerHTML = '';
    stripHost.appendChild(
      createStepStrip(
        [
          { label: t('dengueS1'), locked: false },
          { label: t('dengueS2'), locked: activeStep < 1 },
          { label: t('dengueS3'), locked: activeStep < 2 },
          { label: t('dengueS4'), locked: activeStep < 3 },
          { label: t('dengueS5'), locked: activeStep < 4 },
        ],
        activeStep
      )
    );
  }

  function makeNavRow(backStep, nextLabel, onNext) {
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
    const footIc = document.createElement('span');
    footIc.style.width = '1rem';
    footIc.style.height = '1rem';
    footIc.style.flexShrink = '0';
    footIc.innerHTML = ICONS.info;
    const footTx = document.createElement('span');
    footTx.textContent = t('dengueFootNote');
    footNote.append(footIc, footTx);

    const btns = document.createElement('div');
    btns.style.display = 'flex';
    btns.style.gap = '0.5rem';
    if (backStep !== null) {
      btns.appendChild(createButton({ label: bn ? '← পেছনে' : '← Back', variant: 'secondary', onClick: () => { activeStep = backStep; renderStep(); } }));
    }
    if (nextLabel) {
      btns.appendChild(createButton({ label: nextLabel, variant: 'primary', onClick: onNext }));
    }
    footRow.append(footNote, btns);
    return footRow;
  }

  function renderStep() {
    renderStrip();
    stageHost.innerHTML = '';

    // Step 1: Choose mode
    if (activeStep === 0) {
      const subH = document.createElement('h3');
      subH.className = 'bp-card__title';
      subH.textContent = t('dengueChooseHead');
      const optGrid = document.createElement('div');
      optGrid.className = 'bp-grid-2';
      const optA = createOptionCard({ icon: ICONS.blood, title: t('dengueOptATitle'), desc: t('dengueOptADesc'), sub: t('dengueOptASub'), selected: selectedMode === 'platelet' });
      const optB = createOptionCard({ icon: ICONS.heart, title: t('dengueOptBTitle'), desc: t('dengueOptBDesc'), sub: t('dengueOptBSub'), selected: selectedMode === 'active' });
      optA.btn.addEventListener('click', () => { selectedMode = 'platelet'; renderStep(); });
      optB.btn.addEventListener('click', () => { selectedMode = 'active'; renderStep(); });
      optGrid.append(optA.btn, optB.btn);
      stageHost.append(subH, optGrid, makeNavRow(null, bn ? 'রিপোর্ট আপলোড →' : 'Upload CBC report →', () => { activeStep = 1; renderStep(); }));
      return;
    }

    // Step 2: Upload CBC report & Unreadable photo state
    if (activeStep === 1) {
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.textContent = bn ? 'CBC / প্লাটিলেট রিপোর্ট আপলোড করুন' : 'Upload CBC / platelet report';
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*,.pdf';
      fileInput.hidden = true;
      fileInput.addEventListener('change', () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        uploadedName = f.name;
        unreadablePhoto = false;
        renderStep();
      });
      const actions = document.createElement('div');
      actions.className = 'bp-photo-picker-row';
      actions.append(
        createButton({ label: bn ? 'ফাইল বেছে নিন' : 'Choose CBC file', variant: 'primary', onClick: () => fileInput.click() }),
        createButton({ label: bn ? 'অস্পষ্ট ছবির অবস্থা দেখুন' : 'Preview unreadable photo', variant: 'secondary', onClick: () => { unreadablePhoto = true; renderStep(); } })
      );
      const status = document.createElement('p');
      status.className = 'bp-card__body';
      status.textContent = uploadedName ? `✓ ${uploadedName}` : (bn ? 'কোনো ফাইল সার্ভারে আপলোড হয় না (প্রিভিউ)।' : 'No file is uploaded to any server in this preview.');
      stageHost.append(h, actions, fileInput, status);
      if (unreadablePhoto) {
        stageHost.appendChild(createCallout({
          variant: 'warn',
          title: bn ? 'ছবিটি অস্পষ্ট' : 'Photo is unreadable',
          text: bn ? 'প্লাটিলেট সংখ্যা ও তারিখ স্পষ্ট দেখা যায় এমন ছবি আবার আপলোড করুন।' : 'Retake a sharp photo showing the platelet count and report date clearly.',
        }));
      }
      stageHost.appendChild(makeNavRow(0, bn ? 'তথ্য যাচাই করুন →' : 'Check details →', () => { activeStep = 2; renderStep(); }));
      return;
    }

    // Step 3: Check details (platelet count, Hb, blood group)
    if (activeStep === 2) {
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.textContent = bn ? 'রিপোর্টের মান নিশ্চিত করুন' : 'Check CBC details';
      const grid = document.createElement('div');
      grid.className = 'bp-grid-2';
      const gF = createField({ id: 'dg-chk-group', label: bn ? 'রক্তের গ্রুপ' : 'Blood group', type: 'select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => ({ value: g, label: g })), value: dState.group });
      const pltF = createField({ id: 'dg-chk-plt', label: bn ? 'প্লাটিলেট কাউন্ট (/µL)' : 'Platelet count (/µL)', value: dState.platelets });
      const hbF = createField({ id: 'dg-chk-hb', label: 'Hemoglobin (g/dL)', value: dState.hb });
      gF.input.addEventListener('change', () => { dState.group = gF.input.value; });
      pltF.input.addEventListener('input', () => { dState.platelets = pltF.input.value; });
      hbF.input.addEventListener('input', () => { dState.hb = hbF.input.value; });
      grid.append(gF.el, pltF.el, hbF.el);
      stageHost.append(h, grid, makeNavRow(1, bn ? 'শেষ রক্তদান ও সম্মতি →' : 'Last date & consent →', () => { activeStep = 3; renderStep(); }));
      return;
    }

    // Step 4: Last donation date & Consent
    if (activeStep === 3) {
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.textContent = bn ? 'সর্বশেষ রক্তদানের তারিখ ও সম্মতি' : 'Last donation date & consent';
      const dateF = createField({ id: 'dg-last-date', label: bn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last donation date', type: 'date', value: dState.lastDate });
      dateF.input.addEventListener('change', () => { dState.lastDate = dateF.input.value; });
      const checks = document.createElement('div');
      checks.style.display = 'grid';
      checks.style.gap = '0.5rem';
      [
        ['consent1', bn ? 'আমি স্বেচ্ছায় ও বিনামূল্যে প্লাটিলেট দিতে চাই।' : 'I volunteer freely with no advance payment.'],
        ['consent2', bn ? 'আমার বয়স ১৮–৬৫ বছরের মধ্যে।' : 'I am between 18 and 65 years old.'],
        ['consent3', bn ? 'চূড়ান্ত সিদ্ধান্ত হাসপাতালে ডাক্তারের পরীক্ষায় হবে।' : 'Final screening will be confirmed by the hospital doctor.'],
      ].forEach(([key, label]) => {
        const lbl = document.createElement('label');
        lbl.style.display = 'flex';
        lbl.style.alignItems = 'center';
        lbl.style.gap = '0.5rem';
        lbl.style.color = 'var(--heading)';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(dState[key]);
        cb.addEventListener('change', () => { dState[key] = cb.checked; });
        lbl.append(cb, document.createTextNode(label));
        checks.appendChild(lbl);
      });
      stageHost.append(h, dateF.el, checks, makeNavRow(2, bn ? 'ফলাফল দেখুন →' : 'View result →', () => {
        const plt = Number(dState.platelets);
        resultKind = plt >= 150000 ? 'eligible' : plt >= 100000 ? 'doctor' : 'notyet';
        activeStep = 4;
        renderStep();
      }));
      return;
    }

    // Step 5: Result states (Eligible / Doctor advice / Not yet / Unverified) + Success
    const h = document.createElement('h3');
    h.className = 'bp-card__title';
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
        ? makeNavRow(0, bn ? 'ওয়েব অ্যাপ খুলুন' : 'Open Web App', () => { window.open(EXTERNAL_LINKS.webApp, '_blank', 'noopener,noreferrer'); })
        : makeNavRow(3, bn ? 'সম্পন্ন দেখুন →' : 'Continue to success →', () => { resultKind = 'success'; renderStep(); })
    );
  }

  renderStep();
  stepsCard.append(stepsTitle, stripHost, stageHost);
  stepsSec.appendChild(stepsCard);
  main.appendChild(stepsSec);

  // Who can give platelets
  const whoSec = createSection(t('dengueWhoHead'));
  const whoGrid = document.createElement('div');
  whoGrid.className = 'bp-grid-2';
  whoGrid.append(
    createCheckCard({
      title: t('dengueCanGiveTitle'),
      badge: { text: t('commonEligible'), variant: 'info' },
      items: [t('dengueCan1'), t('dengueCan2'), t('dengueCan3'), t('dengueCan4')],
    }),
    createCheckCard({
      title: t('dengueCannotTitle'),
      badge: { text: t('commonNotEligible'), variant: 'primary' },
      isReject: true,
      items: [t('dengueCannot1'), t('dengueCannot2'), t('dengueCannot3'), t('dengueCannot4')],
    })
  );
  whoSec.appendChild(whoGrid);
  main.appendChild(whoSec);

  // When patients need platelets (4-step horizontal timeline)
  const processSec = createSection(t('dengueProcHead'), t('dengueProcSub'));
  const processCard = document.createElement('div');
  processCard.className = 'bp-card';

  const row = document.createElement('div');
  row.className = 'bp-grid-4';
  [
    ['1', t('dengueP1Title'), t('dengueP1Desc'), true],
    ['2', t('dengueP2Title'), t('dengueP2Desc'), false],
    ['3', t('dengueP3Title'), t('dengueP3Desc'), false],
    ['4', t('dengueP4Title'), t('dengueP4Desc'), false],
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
      title: t('dengueCalloutTitle'),
      text: t('dengueCalloutText'),
      variant: 'info',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderDengue });
