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
import { launchMosquitoHunt, launchBloodChallenge, launchCourageStairs } from './playGamesModal.js';

// Exact SVGs extracted from Stitch R13 Games (success check badge uses soft blue #2F5D8C per locked rule)
const GAME_VISUALS = {
  mosquito: `<svg viewBox="0 0 88 88" width="144" height="144" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="88" height="88" fill="#66081F"></rect>
    <rect x="0" y="62" width="88" height="26" fill="#4E0517"></rect>
    <circle cx="20" cy="22" r="5" fill="#0EA5E9"></circle>
    <path d="M20 12L25 20H15L20 12Z" fill="#0EA5E9"></path>
    <circle cx="70" cy="20" r="3.5" fill="#8B1230"></circle>
    <line x1="28" y1="58" x2="14" y2="72" stroke="#2B2B2B" stroke-width="9" stroke-linecap="round"></line>
    <line x1="28" y1="58" x2="14" y2="72" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"></line>
    <circle cx="46" cy="40" r="24" fill="#FFFFFF" stroke="#2B2B2B" stroke-width="3.5"></circle>
    <circle cx="46" cy="40" r="19" fill="#FFEDEB"></circle>
    <circle cx="46" cy="40" r="14" stroke="#C30121" stroke-width="2" stroke-dasharray="5 3"></circle>
    <line x1="46" y1="23" x2="46" y2="28" stroke="#C30121" stroke-width="2.2" stroke-linecap="round"></line>
    <line x1="46" y1="52" x2="46" y2="57" stroke="#C30121" stroke-width="2.2" stroke-linecap="round"></line>
    <line x1="29" y1="40" x2="34" y2="40" stroke="#C30121" stroke-width="2.2" stroke-linecap="round"></line>
    <line x1="58" y1="40" x2="63" y2="40" stroke="#C30121" stroke-width="2.2" stroke-linecap="round"></line>
    <ellipse cx="46" cy="41" rx="7" ry="3.2" fill="#2B2B2B"></ellipse>
    <circle cx="53.5" cy="40.5" r="2.2" fill="#2B2B2B"></circle>
    <line x1="55.5" y1="40.5" x2="60" y2="41.5" stroke="#2B2B2B" stroke-width="1.5" stroke-linecap="round"></line>
    <path d="M44 38C38 28 31 30 35 35C37.5 38 41.5 38 44 38Z" fill="#8E7D7F" stroke="#2B2B2B" stroke-width="1.2"></path>
    <path d="M47 38C45 27 38 27 40 33C41.5 36.5 44.5 38 47 38Z" fill="#FFFFFF" stroke="#2B2B2B" stroke-width="1.2"></path>
    <path d="M42 44L37 50M46 44L44 51M50 44L54 50" stroke="#2B2B2B" stroke-width="1.6" stroke-linecap="round"></path>
    <circle cx="67" cy="65" r="13" fill="#2F5D8C" stroke="#FFFFFF" stroke-width="2.5"></circle>
    <path d="M62 65L65.5 68.5L72.5 61.5" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"></path>
  </svg>`,
  tubes: `<svg viewBox="0 0 88 88" width="144" height="144" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="88" height="88" fill="#C30121"></rect>
    <rect x="0" y="64" width="88" height="24" fill="#9E011B"></rect>
    <rect x="10" y="68" width="68" height="7" rx="3.5" fill="#2B2B2B"></rect>
    <rect x="13" y="25" width="18" height="45" rx="9" fill="#FFFFFF" stroke="#2B2B2B" stroke-width="2.5"></rect>
    <path d="M15.5 40H28.5V61C28.5 64.5899 25.5899 67.5 22 67.5C18.4101 67.5 15.5 64.5899 15.5 61V40Z" fill="#66081F"></path>
    <rect x="11" y="22" width="22" height="5" rx="2.5" fill="#2B2B2B"></rect>
    <text x="22" y="57" text-anchor="middle" fill="#FFFFFF" font-family="Anek Latin, sans-serif" font-size="9.5" font-weight="800">O+</text>
    <rect x="35" y="17" width="18" height="49" rx="9" fill="#FFFFFF" stroke="#2B2B2B" stroke-width="2.5"></rect>
    <path d="M37.5 31H50.5V57C50.5 60.5899 47.5899 63.5 44 63.5C40.4101 63.5 37.5 60.5899 37.5 57V31Z" fill="#2F5D8C"></path>
    <rect x="33" y="14" width="22" height="5" rx="2.5" fill="#2B2B2B"></rect>
    <text x="44" y="51" text-anchor="middle" fill="#FFFFFF" font-family="Anek Latin, sans-serif" font-size="8.5" font-weight="800">AB+</text>
    <rect x="57" y="25" width="18" height="45" rx="9" fill="#FFFFFF" stroke="#2B2B2B" stroke-width="2.5"></rect>
    <path d="M59.5 43H72.5V61C72.5 64.5899 69.5899 67.5 66 67.5C62.4101 67.5 59.5 64.5899 59.5 61V43Z" fill="#F59E0B"></path>
    <rect x="55" y="22" width="22" height="5" rx="2.5" fill="#2B2B2B"></rect>
    <text x="66" y="59" text-anchor="middle" fill="#2B2B2B" font-family="Anek Latin, sans-serif" font-size="9.5" font-weight="800">A+</text>
    <path d="M22 14C30 6 58 6 66 14" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"></path>
    <path d="M61 15.5L67 15.5L66 9.5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
  </svg>`,
  stairs: `<svg viewBox="0 0 88 88" width="144" height="144" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="88" height="88" fill="#2B2B2B"></rect>
    <rect x="0" y="66" width="88" height="22" fill="#1E1819"></rect>
    <rect x="10" y="58" width="16" height="14" rx="2" fill="#FFEDEB"></rect>
    <rect x="26" y="47" width="16" height="25" rx="2" fill="#F5D5D8"></rect>
    <rect x="42" y="36" width="16" height="36" rx="2" fill="#66081F"></rect>
    <rect x="58" y="25" width="20" height="47" rx="2" fill="#C30121"></rect>
    <line x1="10" y1="58" x2="26" y2="58" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"></line>
    <line x1="26" y1="47" x2="42" y2="47" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"></line>
    <line x1="42" y1="36" x2="58" y2="36" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"></line>
    <line x1="58" y1="25" x2="78" y2="25" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"></line>
    <circle cx="34" cy="24" r="5.5" fill="#FFFFFF"></circle>
    <path d="M27 34C27 30.5 30 29.5 34 29.5C38 29.5 41 30.5 41 34L39 42H29L27 34Z" fill="#C30121" stroke="#FFFFFF" stroke-width="1.5"></path>
    <path d="M31 42L27 47M37 42L42 46" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"></path>
    <path d="M40 33L47 28" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"></path>
    <circle cx="68" cy="14" r="10" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2"></circle>
    <path d="M68 8.5L69.7 12L73.5 12.5L70.7 15.2L71.4 19L68 17.2L64.6 19L65.3 15.2L62.5 12.5L66.3 12L68 8.5Z" fill="#FFFFFF"></path>
  </svg>`,
};

const PLAY_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
const STAR_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>';

function renderPlay(main) {
  const bn = getLang() === 'bn';
  document.body.classList.add('bp-page-r13');

  const params = new URLSearchParams(window.location.search);
  let activeTab = ['games', 'quizzes', 'learn'].includes(params.get('tab')) ? params.get('tab') : 'games';
  let activeDeck = params.get('deck') || '';
  let activeGuide = params.get('guide') || '';
  let activeMode = params.get('mode') || '';
  let sessionXp = 0;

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

  const topRow = document.createElement('div');
  topRow.className = 'bp-r13-hero-top';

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
  a1.textContent = bn ? 'ফিরে যান' : 'Back';
  const sep = document.createElement('span');
  sep.className = 'bp-breadcrumb__sep';
  sep.textContent = '/';
  const curr = document.createElement('span');
  curr.className = 'bp-breadcrumb__curr';
  curr.setAttribute('aria-current', 'page');
  curr.textContent = t('plTitle');
  nav.append(a1, sep, curr);
  crumbRow.append(backLink, nav);

  // Tactile Stitch top-right XP pill (tracks real in-session guest XP earned from playing)
  const xpPill = document.createElement('button');
  xpPill.type = 'button';
  xpPill.className = 'bp-r13-xp-pill';
  xpPill.setAttribute('aria-label', bn ? 'মোট গেস্ট XP — সংরক্ষণ করতে ক্লিক করুন' : 'Guest session XP — click to save');
  const xpStar = document.createElement('span');
  xpStar.className = 'bp-r13-xp-pill__star';
  xpStar.innerHTML = STAR_ICON;
  const xpVal = document.createElement('span');
  xpVal.className = 'bp-r13-xp-pill__val';
  xpVal.textContent = `${sessionXp} XP`;
  xpPill.append(xpStar, xpVal);
  xpPill.addEventListener('click', openSaveXpModal);

  function addXp(amount) {
    sessionXp += amount;
    xpVal.textContent = `${sessionXp} XP`;
  }

  topRow.append(crumbRow, xpPill);

  const copy = document.createElement('div');
  copy.className = 'bp-r13-hero__copy';
  const h1 = document.createElement('h1');
  h1.className = 'bp-r13-hero__title';
  h1.textContent = t('plTitle');
  const p = document.createElement('p');
  p.className = 'bp-r13-hero__lead';
  p.textContent = bn
    ? 'ইন্টারঅ্যাক্টিভ গেম, সোয়াইপ কুইজ ও ধাপে ধাপে রক্তদানের গাইড।'
    : 'Interactive games, swipe quizzes, and step-by-step donation guides.';
  copy.append(h1, p);
  heroInner.append(topRow, copy);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'bp-r13-body';
  main.appendChild(bodyWrap);

  const contentWrap = document.createElement('div');

  function renderGames() {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3 bp-r13-games-grid';
    const games = [
      {
        bg: '#66081F',
        art: GAME_VISUALS.mosquito,
        levels: bn ? '৫টি লেভেল' : '5 levels',
        xp: '+50 XP',
        title: bn ? 'মশা তাড়াও (Mosquito Hunt)' : 'Mosquito Hunt',
        body: bn ? 'কোণা, ছাদের টব ও পুরোনো টায়ারে জমে থাকা পানি খুঁজে পরিষ্কার করুন' : 'Find and clear standing water in corners, rooftop pots, and old tires',
        launch: () => launchMosquitoHunt(addXp),
      },
      {
        bg: '#C30121',
        art: GAME_VISUALS.tubes,
        levels: bn ? '৫টি লেভেল' : '5 levels',
        xp: '+75 XP',
        title: bn ? 'ব্লাড গ্রুপ চ্যালেঞ্জ' : 'Blood Group Challenge',
        body: bn ? 'জরুরি অবস্থায় কোন গ্রুপ কাকে রক্ত দিতে পারে তা টেস্টটিউব মিলিয়ে শিখুন' : 'Match test tubes to learn which blood group can donate to whom in emergencies',
        launch: () => launchBloodChallenge(addXp),
      },
      {
        bg: '#2B2B2B',
        art: GAME_VISUALS.stairs,
        levels: bn ? '৫টি ধাপ' : '5 steps',
        xp: '+60 XP',
        title: bn ? 'সাহসের সিঁড়ি (Courage Stairs)' : 'Courage Stairs',
        body: bn ? 'ধাপে ধাপে সুইয়ের ভয় কাটিয়ে প্রথম রক্তদানের আত্মবিশ্বাস তৈরি করুন' : 'Overcome needle fear step by step and feel confident before your first donation',
        launch: () => launchCourageStairs(addXp),
      },
    ];
    games.forEach((g) => {
      const card = document.createElement('article');
      card.className = 'bp-r13-game-card';

      const top = document.createElement('div');
      top.className = 'bp-r13-game-top';

      const badges = document.createElement('div');
      badges.className = 'bp-r13-game-badges';
      const lvlPill = document.createElement('span');
      lvlPill.className = 'bp-r13-lvl-pill';
      lvlPill.textContent = g.levels;
      const xpBadge = document.createElement('span');
      xpBadge.className = 'bp-r13-xp-tag';
      xpBadge.textContent = g.xp;
      badges.append(lvlPill, xpBadge);

      const frame = document.createElement('div');
      frame.className = 'bp-r13-game-frame';
      frame.style.background = g.bg;
      frame.innerHTML = g.art;

      const h = document.createElement('h3');
      h.className = 'bp-r13-game-title';
      h.textContent = g.title;

      const bd = document.createElement('p');
      bd.className = 'bp-r13-game-desc';
      bd.textContent = g.body;

      top.append(badges, frame, h, bd);

      const foot = document.createElement('div');
      foot.className = 'bp-r13-game-foot';
      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'bp-r13-play-btn';
      const pIc = document.createElement('span');
      pIc.className = 'bp-r13-play-ic';
      pIc.innerHTML = PLAY_ICON;
      const pTxt = document.createElement('span');
      pTxt.textContent = bn ? 'খেলুন' : 'Play';
      playBtn.append(pIc, pTxt);
      playBtn.addEventListener('click', g.launch);
      foot.appendChild(playBtn);

      card.append(top, foot);
      grid.appendChild(card);
    });

    const guestNote = document.createElement('p');
    guestNote.className = 'bp-r13-guest-note';
    guestNote.textContent = bn
      ? 'প্রথম রাউন্ড অতিথি হিসেবে খেলুন। শুধু সব ডিভাইসে XP সেভ করতে চাইলে সাইন-ইন করুন।'
      : 'Play the first round as a guest. Sign in only when you want to save your XP across devices.';

    contentWrap.append(grid, guestNote);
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
      playPill.innerHTML = PLAY_ICON;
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
