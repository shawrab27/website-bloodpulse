/**
 * BloodPulse Home page (home.html) — built from r01 & r10 design references.
 * EXCLUDES "Our Features" butterfly story area, index.html, and all story files.
 * Uses src/assets/svg/hero-story-6.svg as hero background and exact A1–A16 motion.
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import heroBgUrl from '../assets/svg/hero-story-6.svg?url';
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { DEMO_MODE, DEMO_STATS } from '../demo/demoData.js';
import { getPublicStats } from '../shared/api.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang } from '../shared/i18n.js';
import { openRequestPopup } from '../shared/requestPopup.js';
import { openBecomeDonorModal } from '../shared/becomeDonorModal.js';
import {
  prefersReducedMotion,
  observeCountUp,
  attachMagnetic,
  attachLiquidCardClick,
} from '../shared/motion.js';
import { createSection, createBadge } from '../shared/ui.js';

const INTRO_SEEN_KEY = 'bp_home_intro_seen';

/**
 * A1: First visit intro, 1–2s, tap to skip: drop falls, becomes logo, site emerges.
 */
function maybePlayHomeIntro() {
  if (prefersReducedMotion()) return;
  try {
    if (localStorage.getItem(INTRO_SEEN_KEY) === '1') return;
    localStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    return;
  }
  const bn = getLang() === 'bn';
  const overlay = document.createElement('div');
  overlay.className = 'bp-home-intro';
  overlay.setAttribute('role', 'presentation');

  const dropWrap = document.createElement('span');
  dropWrap.className = 'bp-home-intro__drop';
  dropWrap.innerHTML = '<svg viewBox="0 0 24 28" fill="currentColor" style="width:100%;height:100%"><path d="M12 1C12 1 3 11.2 3 17.5a9 9 0 0 0 18 0C21 11.2 12 1 12 1z"/></svg>';

  const logo = document.createElement('img');
  logo.src = logoUrl;
  logo.alt = 'BloodPulse';
  logo.className = 'bp-home-intro__logo';
  logo.hidden = true;

  const skip = document.createElement('span');
  skip.className = 'bp-home-intro__skip';
  skip.textContent = bn ? 'বাদ দিতে ট্যাপ করুন' : 'Tap to skip';

  overlay.append(dropWrap, logo, skip);
  document.body.appendChild(overlay);

  let gone = false;
  const dismiss = () => {
    if (gone) return;
    gone = true;
    overlay.classList.add('is-leaving');
    setTimeout(() => overlay.remove(), 300);
  };
  setTimeout(() => {
    if (gone) return;
    dropWrap.hidden = true;
    logo.hidden = false;
    logo.classList.add('is-emerging');
  }, 540);
  overlay.addEventListener('click', dismiss);
  setTimeout(dismiss, 1450);
}

function renderHome(main) {
  const bn = getLang() === 'bn';
  document.body.classList.add('bp-page-home');

  // 1. B1: Full-width hero from very top (behind transparent topbar) down to number strip
  const heroWrap = document.createElement('section');
  heroWrap.className = 'bp-home-hero';
  heroWrap.setAttribute('aria-label', 'Hero');

  const bgImg = document.createElement('img');
  bgImg.src = heroBgUrl;
  bgImg.alt = '';
  bgImg.setAttribute('aria-hidden', 'true');
  bgImg.className = 'bp-home-hero__bg';

  const fg = document.createElement('div');
  fg.className = 'bp-home-hero__fg';

  // A7: "I Need Blood" only presses down, with no delay; A13: Magnetic desktop hover
  const needBtn = createButton({ label: bn ? 'আমার রক্ত দরকার' : 'I Need Blood', variant: 'primary', noDelay: true });
  needBtn.style.height = '52px';
  needBtn.addEventListener('click', () => openRequestPopup(needBtn));
  attachMagnetic(needBtn);

  const giveBtn = createButton({ label: bn ? 'আমি রক্ত দিতে চাই' : 'I Want to Give', variant: 'secondary' });
  giveBtn.style.height = '52px';
  giveBtn.addEventListener('click', () => openBecomeDonorModal(giveBtn));
  attachMagnetic(giveBtn);

  const hero = createPageHero({
    isHome: true,
    lines: bn ? ['আজ আপনার দান,', 'আজ ওদের প্রাণ।'] : ['You give today,', 'They live today'],
    actions: [needBtn, giveBtn],
  });
  hero.titleEl.classList.add('bp-hero-seq', 'bp-hero-seq--1');
  const actionsRow = hero.el.querySelector('.bp-hero__actions');
  if (actionsRow) {
    actionsRow.classList.add('bp-hero-seq', 'bp-hero-seq--2');
    actionsRow.style.display = 'grid';
    actionsRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
    actionsRow.style.gap = '16px';
    actionsRow.style.maxWidth = '460px';
    actionsRow.style.width = '100%';
    actionsRow.style.marginInline = 'auto';
  }

  // A7 / A12: Glowing Ask PulseAI bar with heartbeat logo + send arrow flying up-right
  const aiBar = document.createElement('a');
  aiBar.className = 'bp-home-ai-bar bp-pulseai-glow bp-hero-seq bp-hero-seq--3';
  aiBar.href = './pulseai.html';

  const aiLogo = document.createElement('img');
  aiLogo.src = logoUrl;
  aiLogo.alt = '';
  aiLogo.width = 24;
  aiLogo.height = 24;
  aiLogo.className = 'bp-pulseai-heart';
  aiLogo.setAttribute('aria-hidden', 'true');

  const aiText = document.createElement('span');
  aiText.className = 'bp-home-ai-bar__text';
  aiText.textContent = bn ? 'PulseAI-কে জিজ্ঞাসা করুন' : 'Ask PulseAI';

  const aiGo = document.createElement('span');
  aiGo.className = 'bp-home-ai-bar__go';
  aiGo.setAttribute('aria-hidden', 'true');
  aiGo.textContent = '→';

  aiBar.append(aiLogo, aiText, aiGo);
  fg.append(hero.el, aiBar);
  heroWrap.append(bgImg, fg);
  main.appendChild(heroWrap);

  // 2. A14: Maroon stats band — 4 in ONE row (even on phone!), count-up on scroll into view
  const statsBand = document.createElement('section');
  statsBand.className = 'bp-stats-band';
  statsBand.setAttribute('aria-label', bn ? 'পরিসংখ্যান' : 'Network stats');

  const statDefs = [
    { key: 'activeDonors', label: bn ? 'সক্রিয় রক্তদাতা' : 'Active donors' },
    { key: 'registeredDonors', label: bn ? 'মোট সদস্য' : 'Total members' },
    { key: 'peopleHelped', label: bn ? 'সহায়তা পেয়েছেন' : 'People helped' },
    { key: 'districtsCovered', label: bn ? 'আওতাভুক্ত জেলা' : 'Districts reached' },
  ];
  const statNodes = {};
  statDefs.forEach(({ key, label }) => {
    const tile = document.createElement('div');
    tile.className = 'bp-stat-tile';
    const num = document.createElement('p');
    num.className = 'bp-stat-tile__num';
    num.textContent = '0';
    const lbl = document.createElement('p');
    lbl.className = 'bp-stat-tile__label';
    lbl.textContent = label;
    tile.append(num, lbl);
    statsBand.appendChild(tile);
    statNodes[key] = num;
  });
  main.appendChild(statsBand);

  if (DEMO_MODE) {
    observeCountUp(statNodes.activeDonors, DEMO_STATS.activeDonors);
    observeCountUp(statNodes.registeredDonors, DEMO_STATS.totalMembers);
    observeCountUp(statNodes.peopleHelped, DEMO_STATS.peopleHelped);
    observeCountUp(statNodes.districtsCovered, DEMO_STATS.districtsReached);
  } else {
    getPublicStats().then((res) => {
      if (!res.ok || !statsBand.isConnected) return;
      observeCountUp(statNodes.registeredDonors, res.data.registeredDonors);
      observeCountUp(statNodes.districtsCovered, res.data.districtsCovered);
    });
  }

  // 3. A10: 4 quick-tool white shortcut cards with red liquid fill on click
  const toolsGrid = document.createElement('div');
  toolsGrid.className = 'bp-grid-4';
  const shortcuts = [
    { title: bn ? 'পোস্টার তৈরি করুন' : 'Make a poster', icon: ICONS.stories, href: './poster.html' },
    { title: bn ? 'ফ্যামিলি শিল্ড' : 'Family shield', icon: ICONS.health, href: './family-shield.html' },
    { title: bn ? 'হাসপাতাল ও অ্যাম্বুলেন্স' : 'Hospital & ambulance', icon: ICONS.nearYou, href: './hospital.html' },
    { title: bn ? 'খেলুন ও জানুন' : 'Play and learn', icon: ICONS.blood, href: './play.html' },
  ];
  shortcuts.forEach((s) => {
    const a = document.createElement('a');
    a.className = 'bp-card';
    a.href = s.href;
    a.style.textDecoration = 'none';
    a.style.display = 'flex';
    a.style.alignItems = 'center';
    a.style.justifyContent = 'center';
    a.style.flexDirection = 'column';
    a.style.gap = '0.5rem';
    a.style.textAlign = 'center';
    const ic = document.createElement('span');
    ic.style.width = '1.5rem';
    ic.style.height = '1.5rem';
    ic.style.color = 'var(--primary-text)';
    ic.innerHTML = s.icon;
    const ttl = document.createElement('span');
    ttl.style.fontWeight = '700';
    ttl.style.color = 'var(--heading)';
    ttl.textContent = s.title;
    a.append(ic, ttl);
    attachLiquidCardClick(a);
    toolsGrid.appendChild(a);
  });
  main.appendChild(toolsGrid);

  // 4. Static Our Features section (EXCLUDES butterfly story per OVERRIDE)
  const featSec = createSection(
    bn ? 'আমাদের সুবিধাসমূহ' : 'Our Features',
    bn ? 'জরুরি অনুরোধ থেকে ব্যাকআপ সুরক্ষা পর্যন্ত।' : 'Five connected moments from an urgent call to backup protection.'
  );
  featSec.id = 'our-features';

  const featGrid = document.createElement('div');
  featGrid.className = 'bp-features-grid';
  const featList = document.createElement('div');
  featList.className = 'bp-features-list';

  const scenarios = [
    {
      tag: bn ? 'ধাপ ১ · জরুরি' : 'Scenario 1 · Emergency',
      title: bn ? 'রক্তের অনুরোধ' : 'Blood Request',
      body: bn ? 'জরুরি প্রয়োজনে দ্রুত রক্তের অনুরোধ পাঠান।' : 'An urgent need triggers a structured blood request for nearby donors.',
      cta: bn ? 'অনুরোধ পাঠান' : 'Send Blood Request',
      onClick: (btn) => openRequestPopup(btn),
      icon: ICONS.blood,
    },
    {
      tag: bn ? 'ধাপ ২ · খোঁজ' : 'Scenario 2 · Discovery',
      title: bn ? 'রক্তদাতা খুঁজুন' : 'Search for Donor',
      body: bn ? 'রক্তের গ্রুপ ও ৬৪টি জেলা অনুযায়ী রক্তদাতা খুঁজুন।' : 'Filter opted-in voluntary donors by blood group and district.',
      cta: bn ? 'কাছের রক্তদাতা খুঁজুন' : 'Find Nearby Donors',
      href: './near-you.html#donors',
      icon: ICONS.nearYou,
    },
    {
      tag: bn ? 'ধাপ ৩ · নির্দেশনা' : 'Scenario 3 · Triage',
      title: 'PulseAI',
      body: bn ? 'রক্তদান যোগ্যতা ও সাধারণ নির্দেশনা জানুন।' : 'Instant donor eligibility checks and calm blood donation guidance.',
      cta: bn ? 'PulseAI দেখুন' : 'Ask PulseAI',
      href: './pulseai.html',
      icon: ICONS.health,
    },
    {
      tag: bn ? 'ধাপ ৪ · যাত্রাপথ' : 'Scenario 4 · On the Way',
      title: bn ? 'রক্তদাতা ট্র্যাকিং' : 'Donor Tracking',
      body: bn ? 'হাসপাতালে পৌঁছানো পর্যন্ত যোগাযোগ সহজ রাখুন।' : 'Coordinate arrival smoothly from donor match to hospital.',
      cta: bn ? 'মানচিত্র দেখুন' : 'Open District Map',
      href: './district-map.html',
      icon: ICONS.nearYou,
    },
    {
      tag: bn ? 'ধাপ ৫ · ব্যাকআপ' : 'Scenario 5 · Backup',
      title: bn ? 'স্ট্যান্ডবাই রক্তদাতা' : 'Standby Donor',
      body: bn ? 'প্রাথমিক দাতা দেরি করলে ব্যাকআপ প্রস্তুতি রাখুন।' : 'Keep a backup voluntary donor plan ready for peace of mind.',
      cta: bn ? 'নিরাপত্তা নিয়ম' : 'Safety Rules',
      href: './safety.html',
      icon: ICONS.info,
    },
  ];

  scenarios.forEach((sc) => {
    const card = document.createElement('article');
    card.className = 'bp-card';
    card.style.display = 'flex';
    card.style.flexWrap = 'wrap';
    card.style.alignItems = 'center';
    card.style.justifyContent = 'space-between';
    card.style.gap = '1rem';

    const copy = document.createElement('div');
    copy.style.flex = '1 1 16rem';
    copy.style.minWidth = '0';
    const meta = createBadge(sc.tag, 'primary');
    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.style.marginTop = '0.5rem';
    h.textContent = sc.title;
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = sc.body;
    copy.append(meta, h, p);

    const btn = createButton({
      label: sc.cta,
      variant: 'secondary',
      href: sc.href || null,
      arrow: Boolean(sc.href),
    });
    if (sc.onClick) btn.addEventListener('click', () => sc.onClick(btn));
    card.append(copy, btn);
    featList.appendChild(card);
  });

  const endCard = document.createElement('article');
  endCard.className = 'bp-card bp-maroon-banner';
  endCard.style.display = 'flex';
  endCard.style.flexWrap = 'wrap';
  endCard.style.alignItems = 'center';
  endCard.style.justifyContent = 'space-between';
  endCard.style.gap = '1rem';
  const endCopy = document.createElement('div');
  const endH = document.createElement('h3');
  endH.className = 'bp-card__title';
  endH.textContent = bn ? 'BloodPulse নেটওয়ার্ক' : 'BloodPulse Network';
  const endP = document.createElement('p');
  endP.className = 'bp-card__body';
  endP.textContent = bn ? 'স্বেচ্ছায় ও বিনামূল্যে রক্তদান — কখনোই অগ্রিম টাকা নয়।' : 'Voluntary and free across 64 districts of Bangladesh. No advance money.';
  endCopy.append(endH, endP);
  endCard.append(endCopy, createButton({ label: bn ? 'BloodPulse খুলুন' : 'Open BloodPulse', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true }));
  featList.appendChild(endCard);

  const showcase = document.createElement('div');
  showcase.className = 'bp-features-showcase';
  const sLogo = document.createElement('img');
  sLogo.src = logoUrl;
  sLogo.alt = 'BloodPulse';
  sLogo.className = 'bp-features-showcase__logo';
  const sTitle = document.createElement('h3');
  sTitle.className = 'bp-card__title';
  sTitle.textContent = bn ? 'একই প্ল্যাটফর্মে পুরো যাত্রা' : 'One connected flow';
  const sSteps = document.createElement('div');
  sSteps.className = 'bp-features-showcase__steps';
  scenarios.forEach((sc) => {
    const row = document.createElement('a');
    row.className = 'bp-features-showcase__step';
    row.style.textDecoration = 'none';
    row.href = sc.href || '#';
    if (sc.onClick) {
      row.addEventListener('click', (ev) => {
        ev.preventDefault();
        sc.onClick(row);
      });
    }
    const ic = document.createElement('span');
    ic.innerHTML = sc.icon;
    const lbl = document.createElement('span');
    lbl.textContent = sc.title;
    row.append(ic, lbl);
    attachLiquidCardClick(row);
    sSteps.appendChild(row);
  });
  showcase.append(sLogo, sTitle, sSteps);

  featGrid.append(featList, showcase);
  featSec.appendChild(featGrid);
  main.appendChild(featSec);

  // 5. A16: Trusted Partners — 2 opposite-scrolling marquee rows
  const partnerSec = createSection(
    bn ? 'বিশ্বস্ত সহযোগী নেটওয়ার্ক' : 'Trusted Partners',
    bn ? 'হাসপাতাল, ব্লাড ব্যাংক ও স্বেচ্ছা রক্তদান সংগঠন।' : 'Hospitals, blood banks, and voluntary community networks.'
  );
  const marquee = document.createElement('div');
  marquee.className = 'bp-marquee';

  const row1Items = bn
    ? ['হাসপাতাল', 'ব্লাড ব্যাংক', 'জরুরি সেবা', 'মেডিকেল কলেজ', 'স্বাস্থ্য কেন্দ্র']
    : ['Hospital Network', 'Blood Bank', 'Emergency Care', 'Medical College', 'Health Center'];
  const row2Items = bn
    ? ['ক্যাম্পাস ক্লাব', 'স্থানীয় সংগঠন', 'যুব নেটওয়ার্ক', 'স্বেচ্ছাসেবক দল', 'কমিউনিটি পার্টনার']
    : ['Campus Club', 'Local Community', 'Youth Network', 'Volunteer Group', 'Community Partner'];

  function makeMarqueeRow(items, dir, iconHtml) {
    const row = document.createElement('div');
    row.className = `bp-marquee__row bp-marquee__row--${dir}`;
    [...items, ...items].forEach((label) => {
      const chip = document.createElement('span');
      chip.className = 'bp-partner-chip';
      const ic = document.createElement('span');
      ic.innerHTML = iconHtml;
      const txt = document.createElement('span');
      txt.textContent = label;
      chip.append(ic, txt);
      row.appendChild(chip);
    });
    return row;
  }

  marquee.append(
    makeMarqueeRow(row1Items, 'left', ICONS.health),
    makeMarqueeRow(row2Items, 'right', ICONS.nearYou)
  );
  partnerSec.appendChild(marquee);
  main.appendChild(partnerSec);

  maybePlayHomeIntro();
}

bootPage({ activeTab: 'blood', render: renderHome });
