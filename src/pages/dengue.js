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

  const stepStrip = createStepStrip([
    { label: t('dengueS1'), locked: false },
    { label: t('dengueS2'), locked: true },
    { label: t('dengueS3'), locked: true },
    { label: t('dengueS4'), locked: true },
    { label: t('dengueS5'), locked: true },
  ]);

  const subH = document.createElement('h3');
  subH.className = 'bp-card__title';
  subH.textContent = t('dengueChooseHead');

  let selectedMode = 'platelet';
  const optGrid = document.createElement('div');
  optGrid.className = 'bp-grid-2';

  const optA = createOptionCard({
    icon: ICONS.blood,
    title: t('dengueOptATitle'),
    desc: t('dengueOptADesc'),
    sub: t('dengueOptASub'),
    selected: true,
  });
  const optB = createOptionCard({
    icon: ICONS.heart,
    title: t('dengueOptBTitle'),
    desc: t('dengueOptBDesc'),
    sub: t('dengueOptBSub'),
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
  const footIc = document.createElement('span');
  footIc.style.width = '1rem';
  footIc.style.height = '1rem';
  footIc.style.flexShrink = '0';
  footIc.innerHTML = ICONS.info;
  const footTx = document.createElement('span');
  footTx.textContent = t('dengueFootNote');
  footNote.append(footIc, footTx);

  const contBtn = createButton({
    label: getLang() === 'bn' ? 'এগিয়ে যান' : 'Continue',
    variant: 'primary',
    onClick: () => {
      const existing = document.querySelector('.bp-modal-backdrop');
      if (existing) existing.remove();
      const bn = getLang() === 'bn';
      const backdrop = document.createElement('div');
      backdrop.className = 'bp-modal-backdrop';
      const dialog = document.createElement('div');
      dialog.className = 'bp-modal';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      const head = document.createElement('div');
      head.className = 'bp-modal__head';
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.style.margin = '0';
      h.textContent = selectedMode === 'platelet'
        ? (bn ? 'প্লাটিলেট দাতার অঙ্গীকার (সারসংক্ষেপ)' : 'Platelet donor pledge (summary)')
        : (bn ? 'সক্রিয় রক্তদাতা সহায়তা (সারসংক্ষেপ)' : 'Active donor support (summary)');
      const closeX = document.createElement('button');
      closeX.type = 'button';
      closeX.className = 'bp-modal__close';
      closeX.setAttribute('aria-label', 'Close');
      closeX.textContent = '×';
      head.append(h, closeX);
      const body = document.createElement('div');
      body.className = 'bp-modal__body';
      const p = document.createElement('p');
      p.className = 'bp-card__body';
      p.textContent = bn
        ? 'আপনার পছন্দটি প্রস্তুত। ডেঙ্গু মৌসুমে জরুরি অনুরোধ, যোগ্যতা যাচাই ও নোটিফিকেশন BloodPulse ওয়েব অ্যাপে পাবেন।'
        : 'Your choice is ready. Live Dengue platelet requests, eligibility checks, and alerts are coordinated in the BloodPulse Web App.';
      body.appendChild(p);
      const actions = document.createElement('div');
      actions.className = 'bp-modal__actions';
      const close = () => backdrop.remove();
      closeX.addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
      actions.append(
        createButton({ label: t('commonOpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
        createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'secondary', onClick: close })
      );
      dialog.append(head, body, actions);
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);
      closeX.focus();
    },
  });
  footRow.append(footNote, contBtn);

  stepsCard.append(stepsTitle, stepStrip, subH, optGrid, footRow);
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
