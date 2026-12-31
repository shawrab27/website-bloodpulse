import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createSection,
  createCallout,
  createBadge,
  createSegmentedTabs,
} from '../shared/ui.js';
import { QUIZ_DECKS, buildTrueFalseDeck, openSaveXpModal } from './playDecks.js';
import { LEARN_TOPICS, buildGuideDetailView } from './playLearnViews.js';

const GAME_VISUALS = {
  mosquito: '<svg viewBox="0 0 280 120" width="280" height="120" aria-hidden="true" fill="none"><rect width="280" height="120" rx="14" fill="var(--primary-container)"/><circle cx="140" cy="60" r="34" fill="var(--surface)" stroke="var(--primary)" stroke-width="2" stroke-opacity="0.3"/><path d="M124 62c8-10 24-10 32 0" stroke="var(--primary)" stroke-width="3" stroke-linecap="round"/><path d="M140 42v36M116 48l16 10M164 48l-16 10" stroke="var(--primary)" stroke-width="2.4" stroke-linecap="round"/><circle cx="76" cy="40" r="10" fill="var(--bp-soft-blue-bg)"/><circle cx="212" cy="80" r="14" fill="var(--bp-soft-blue-bg)"/></svg>',
  tubes: '<svg viewBox="0 0 280 120" width="280" height="120" aria-hidden="true" fill="none"><rect width="280" height="120" rx="14" fill="var(--surface-container)" stroke="var(--outline-variant)"/><g><rect x="64" y="24" width="38" height="72" rx="19" fill="var(--surface)" stroke="var(--primary)" stroke-width="2"/><rect x="68" y="56" width="30" height="36" rx="15" fill="var(--primary)"/><text x="83" y="79" text-anchor="middle" font-family="Anek Latin,sans-serif" font-size="11" font-weight="800" fill="#FFF">O+</text></g><g><rect x="121" y="18" width="38" height="78" rx="19" fill="var(--surface)" stroke="#2F5D8C" stroke-width="2"/><rect x="125" y="48" width="30" height="44" rx="15" fill="#2F5D8C"/><text x="140" y="74" text-anchor="middle" font-family="Anek Latin,sans-serif" font-size="10.5" font-weight="800" fill="#FFF">AB+</text></g><g><rect x="178" y="24" width="38" height="72" rx="19" fill="var(--surface)" stroke="var(--primary)" stroke-width="2"/><rect x="182" y="56" width="30" height="36" rx="15" fill="var(--primary)"/><text x="197" y="79" text-anchor="middle" font-family="Anek Latin,sans-serif" font-size="11" font-weight="800" fill="#FFF">A+</text></g></svg>',
  stairs: '<svg viewBox="0 0 280 120" width="280" height="120" aria-hidden="true" fill="none"><rect width="280" height="120" rx="14" fill="var(--bp-soft-blue-bg)"/><rect x="46" y="84" width="44" height="16" rx="5" fill="var(--bp-soft-blue-ink)" opacity="0.35"/><rect x="86" y="68" width="44" height="32" rx="5" fill="var(--bp-soft-blue-ink)" opacity="0.52"/><rect x="126" y="52" width="44" height="48" rx="5" fill="var(--bp-soft-blue-ink)" opacity="0.7"/><rect x="166" y="36" width="44" height="64" rx="5" fill="var(--bp-soft-blue-ink)"/><path d="M188 18l4 8 8 1-6 6 1.5 8-7.5-4-7.5 4 1.5-8-6-6 8-1z" fill="var(--primary)"/></svg>',
};

function openRulesModal(title, bodyText, bn) {
  const prevFocus = document.activeElement;
  const existing = document.querySelector('.bp-modal-backdrop');
  if (existing) existing.remove();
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
  h.textContent = title;
  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';
  head.append(h, closeX);
  const body = document.createElement('div');
  body.className = 'bp-modal__body';
  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.textContent = bodyText;
  body.appendChild(p);
  const actions = document.createElement('div');
  actions.className = 'bp-modal__actions';
  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  actions.append(
    createButton({ label: bn ? 'XP সংরক্ষণ করুন' : 'Save XP', variant: 'secondary', onClick: () => { close(); openSaveXpModal(); } }),
    createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'primary', onClick: close })
  );
  dialog.append(head, body, actions);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  closeX.focus();
}

function renderPlay(main) {
  const bn = getLang() === 'bn';
  document.body.classList.add('bp-page-r13');

  const params = new URLSearchParams(window.location.search);
  let activeTab = ['games', 'quizzes', 'learn'].includes(params.get('tab')) ? params.get('tab') : 'games';
  let activeDeck = params.get('deck') || '';
  let activeGuide = params.get('guide') || '';
  let activeMode = params.get('mode') || '';

  function syncUrl() {
    const q = new URLSearchParams();
    q.set('tab', activeTab);
    if (activeTab === 'quizzes' && activeDeck) q.set('deck', activeDeck);
    if (activeTab === 'learn' && activeGuide) {
      q.set('guide', activeGuide);
      if (activeMode) q.set('mode', activeMode);
    }
    history.replaceState({}, '', `./play.html?${q.toString()}`);
  }

  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r13-hero';
  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r13-hero__inner';
  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backLink = document.createElement('a');
  backLink.className = 'bp-breadcrumb__back bp-r03-back';
  backLink.href = ROUTES.home;
  backLink.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backLink.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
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
  curr.textContent = t('plTitle');
  nav.append(a1, sep, curr);
  crumbRow.append(backLink, nav);
  const copy = document.createElement('div');
  copy.className = 'bp-r13-hero__copy';
  const h1 = document.createElement('h1');
  h1.className = 'bp-r13-hero__title';
  h1.textContent = t('plTitle');
  const p = document.createElement('p');
  p.className = 'bp-r13-hero__lead';
  p.textContent = t('plLead');
  copy.append(h1, p);
  heroInner.append(crumbRow, copy);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'bp-r13-body';
  main.appendChild(bodyWrap);

  const contentWrap = document.createElement('div');

  function renderGames() {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    const games = [
      {
        art: GAME_VISUALS.mosquito,
        levels: bn ? '৫টি লেভেল' : '5 levels',
        xp: '+50 XP',
        title: bn ? 'মশা তাড়াও (Mosquito Hunt)' : 'Mosquito Hunt',
        body: bn ? 'কোণা, ছাদের টব ও পুরোনো টায়ারে জমে থাকা পানি খুঁজে পরিষ্কার করুন।' : 'Find and clear standing water in corners, rooftop pots, and old tires.',
        rules: bn ? 'ডেঙ্গু মৌসুমে এডিস মশার প্রজননস্থল চিনুন এবং প্লাটিলেট রক্তদানের সময় জানুন।' : 'Spot Aedes mosquito breeding risks and learn when Dengue patients need platelets.',
      },
      {
        art: GAME_VISUALS.tubes,
        levels: bn ? '৫টি লেভেল' : '5 levels',
        xp: '+75 XP',
        title: bn ? 'ব্লাড গ্রুপ চ্যালেঞ্জ' : 'Blood Group Challenge',
        body: bn ? 'জরুরি অবস্থায় কোন গ্রুপ কাকে রক্ত দিতে পারে তা টেস্টটিউব মিলিয়ে শিখুন।' : 'Match test tubes to learn which blood group can donate to whom in emergencies.',
        rules: bn ? 'A+, A-, B+, B-, AB+, AB-, O+, O- গ্রুপের সঠিক সামঞ্জস্য যাচাই করুন।' : 'Match compatible A/B/AB/O donor groups accurately; hospitals always cross-match before transfusion.',
      },
      {
        art: GAME_VISUALS.stairs,
        levels: bn ? '৫টি ধাপ' : '5 steps',
        xp: '+60 XP',
        title: bn ? 'সাহসের সিঁড়ি (Courage Stairs)' : 'Courage Stairs',
        body: bn ? 'ধাপে ধাপে সুইয়ের ভয় কাটিয়ে প্রথম রক্তদানের আত্মবিশ্বাস তৈরি করুন।' : 'Overcome needle fear step by step and feel confident before your first donation.',
        rules: bn ? 'রক্তদান সম্পর্কে প্রচলিত ভুল ধারণা দূর করে প্রতিটি ধাপ অতিক্রম করুন।' : 'Answer short myth-busting prompts step by step to build first-time donor confidence.',
      },
    ];
    games.forEach((g) => {
      const card = document.createElement('article');
      card.className = 'bp-card bp-r13-game-card';
      const art = document.createElement('div');
      art.className = 'bp-r13-game-art';
      art.innerHTML = g.art;
      const meta = document.createElement('div');
      meta.className = 'bp-card__meta';
      meta.append(createBadge(g.levels, 'default'), createBadge(g.xp, 'info'));
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.style.margin = '0';
      h.textContent = g.title;
      const bd = document.createElement('p');
      bd.className = 'bp-card__body';
      bd.style.margin = '0';
      bd.textContent = g.body;
      const btn = createButton({
        label: bn ? 'খেলুন / নিয়ম →' : 'Play →',
        variant: 'primary',
        onClick: () => openRulesModal(g.title, g.rules, bn),
      });
      btn.style.marginTop = 'auto';
      btn.style.alignSelf = 'flex-start';
      card.append(art, meta, h, bd, btn);
      grid.appendChild(card);
    });

    const guestRow = document.createElement('div');
    guestRow.className = 'bp-r13-guest-bar';
    const gp = document.createElement('p');
    gp.className = 'bp-card__body';
    gp.style.margin = '0';
    gp.textContent = bn
      ? 'প্রথম রাউন্ড অতিথি হিসেবে খেলুন। শুধু সব ডিভাইসে XP সেভ করতে চাইলে সাইন-ইন করুন।'
      : 'Play the first round as a guest. Sign in only when you want to save your XP across devices.';
    guestRow.append(gp, createButton({ label: bn ? 'XP সংরক্ষণ করুন' : 'Save XP', variant: 'secondary', onClick: openSaveXpModal }));

    contentWrap.append(grid, guestRow);
  }

  function renderQuizzes() {
    if (activeDeck) {
      contentWrap.appendChild(
        buildTrueFalseDeck(
          activeDeck,
          () => {
            activeDeck = '';
            syncUrl();
            renderTab();
          },
          openSaveXpModal
        )
      );
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    QUIZ_DECKS.forEach((d) => {
      const card = document.createElement('article');
      card.className = 'bp-card bp-r13-deck-card';
      const meta = document.createElement('div');
      meta.className = 'bp-card__meta';
      meta.append(
        createBadge(bn ? 'শুধু শেখার জন্য' : 'For learning only', 'info'),
        createBadge(bn ? '১০টি কার্ড' : '10 cards', 'default')
      );
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.style.margin = '0';
      h.textContent = bn ? d.titleBn : d.titleEn;
      const bd = document.createElement('p');
      bd.className = 'bp-card__body';
      bd.style.margin = '0';
      bd.textContent = bn ? d.descBn : d.descEn;
      const btn = createButton({
        label: bn ? 'ডেক শুরু করুন →' : 'Start deck →',
        variant: 'secondary',
        onClick: () => {
          activeDeck = d.id;
          syncUrl();
          renderTab();
        },
      });
      btn.style.marginTop = 'auto';
      btn.style.alignSelf = 'flex-start';
      card.append(meta, h, bd, btn);
      grid.appendChild(card);
    });
    contentWrap.appendChild(grid);
  }

  function renderLearn() {
    if (activeGuide) {
      const idx = LEARN_TOPICS.findIndex((x) => x.id === activeGuide);
      const nextTopic = LEARN_TOPICS[(idx + 1) % LEARN_TOPICS.length];
      contentWrap.appendChild(
        buildGuideDetailView(
          activeGuide,
          activeMode,
          () => {
            activeGuide = '';
            activeMode = '';
            syncUrl();
            renderTab();
          },
          () => {
            activeGuide = nextTopic.id;
            activeMode = nextTopic.mode;
            syncUrl();
            renderTab();
          },
          openSaveXpModal
        )
      );
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    LEARN_TOPICS.forEach((topic) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'bp-card bp-r13-learn-card';
      const topR = document.createElement('div');
      topR.className = 'bp-r13-learn-top';
      const playPill = document.createElement('span');
      playPill.className = 'bp-r13-mini-play';
      playPill.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
      const mLabel = topic.mode === 'doc' ? (bn ? 'ডকুমেন্টারি' : 'Documentary') : topic.mode === 'images' ? (bn ? 'চিত্র গাইড' : 'Images') : (bn ? 'ভিডিও' : 'Video');
      topR.append(createBadge(mLabel, 'info'), playPill);
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.style.margin = '0';
      h.textContent = bn ? topic.titleBn : topic.titleEn;
      const bd = document.createElement('p');
      bd.className = 'bp-card__body';
      bd.style.margin = '0';
      bd.textContent = bn ? topic.subBn : topic.subEn;
      card.append(topR, h, bd);
      card.addEventListener('click', () => {
        activeGuide = topic.id;
        activeMode = topic.mode;
        syncUrl();
        renderTab();
      });
      grid.appendChild(card);
    });
    contentWrap.appendChild(grid);
  }

  function renderTab() {
    contentWrap.innerHTML = '';
    if (activeTab === 'quizzes') renderQuizzes();
    else if (activeTab === 'learn') renderLearn();
    else renderGames();
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'games', label: t('plTabGames') },
      { id: 'quizzes', label: t('plTabQuizzes') },
      { id: 'learn', label: t('plTabLearn') },
    ],
    activeId: activeTab,
    onChange: (id) => {
      activeTab = id;
      activeDeck = '';
      activeGuide = '';
      activeMode = '';
      syncUrl();
      renderTab();
    },
  });
  renderTab();

  bodyWrap.append(tabs, contentWrap);

  const noteSec = createSection('');
  noteSec.style.marginTop = '0';
  noteSec.appendChild(
    createCallout({
      title: t('plNoteTitle'),
      text: t('plNoteText'),
    })
  );
  bodyWrap.appendChild(noteSec);
}

bootPage({ activeTab: 'health', render: renderPlay });
