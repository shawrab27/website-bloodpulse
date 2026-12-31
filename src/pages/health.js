import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createCallout,
} from '../shared/ui.js';
import { renderHealthSubView } from './healthViews.js';

const HEALTH_TILES = [
  { id: 'ai-analysis', titleKey: 'htAiTitle', descKey: 'htAiDesc', ctaKey: 'htAiCta', icon: ICONS.health },
  { id: 'calculators', titleKey: 'htCalcTitle', descKey: 'htCalcDesc', ctaKey: 'htCalcCta', icon: ICONS.check },
  { id: 'accessories', titleKey: 'htAccTitle', descKey: 'htAccDesc', ctaKey: 'htAccCta', icon: ICONS.photo },
  { id: 'blood-science', titleKey: 'htSciTitle', descKey: 'htSciDesc', ctaKey: 'htSciCta', icon: ICONS.blood },
  { id: 'compatibility', titleKey: 'htCompTitle', descKey: 'htCompDesc', ctaKey: 'htCompCta', icon: ICONS.nearYou },
  { id: 'donation-guide', titleKey: 'htGuideTitle', descKey: 'htGuideDesc', ctaKey: 'htGuideCta', icon: ICONS.stories },
  { id: 'resources', titleKey: 'htResTitle', descKey: 'htResDesc', ctaKey: 'htResCta', icon: ICONS.hospitalPlus },
  { id: 'recovery-aftercare', titleKey: 'htRecTitle', descKey: 'htRecDesc', ctaKey: 'htRecCta', icon: ICONS.heart },
];

const HUB_GRID_IDS = [
  'calculators',
  'accessories',
  'blood-science',
  'compatibility',
  'donation-guide',
  'resources',
  'recovery-aftercare',
];

const TILE_BY_ID = new Map(HEALTH_TILES.map((item) => [item.id, item]));

function currentViewFromUrl() {
  try {
    const v = new URLSearchParams(window.location.search).get('view') || '';
    return TILE_BY_ID.has(v) ? v : '';
  } catch {
    return '';
  }
}

let healthPopHandler = null;

function renderHealth(main) {
  let activeView = currentViewFromUrl();
  const bn = getLang() === 'bn';
  document.body.classList.add('bp-page-r12');

  function makeHealthHero({ title, lead, crumbLabel, backHref, backAction }) {
    const hero = document.createElement('section');
    hero.className = 'bp-r12-hero';
    const inner = document.createElement('div');
    inner.className = 'bp-r12-hero__inner';

    const crumbRow = document.createElement('div');
    crumbRow.className = 'bp-r03-crumb-row';
    const back = document.createElement('a');
    back.className = 'bp-breadcrumb__back bp-r03-back';
    back.href = backHref;
    back.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
    back.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
    if (backAction) {
      back.addEventListener('click', (ev) => {
        ev.preventDefault();
        backAction();
      });
    }

    const nav = document.createElement('nav');
    nav.className = 'bp-r03-crumb';
    nav.setAttribute('aria-label', 'Breadcrumb');
    const a1 = document.createElement('a');
    a1.className = 'bp-breadcrumb__link';
    a1.href = ROUTES.home;
    a1.textContent = bn ? 'রক্ত' : 'Blood';
    const s1 = document.createElement('span');
    s1.className = 'bp-breadcrumb__sep';
    s1.textContent = '/';
    nav.append(a1, s1);

    if (backAction) {
      const a2 = document.createElement('a');
      a2.className = 'bp-breadcrumb__link';
      a2.href = './health.html';
      a2.textContent = t('healthTitle');
      a2.addEventListener('click', (ev) => {
        ev.preventDefault();
        backAction();
      });
      const s2 = document.createElement('span');
      s2.className = 'bp-breadcrumb__sep';
      s2.textContent = '/';
      const curr = document.createElement('span');
      curr.className = 'bp-breadcrumb__curr';
      curr.setAttribute('aria-current', 'page');
      curr.textContent = crumbLabel;
      nav.append(a2, s2, curr);
    } else {
      const curr = document.createElement('span');
      curr.className = 'bp-breadcrumb__curr';
      curr.setAttribute('aria-current', 'page');
      curr.textContent = crumbLabel;
      nav.append(curr);
    }

    crumbRow.append(back, nav);

    const copy = document.createElement('div');
    copy.className = 'bp-r12-hero__copy';
    const h1 = document.createElement('h1');
    h1.className = 'bp-r12-hero__title';
    h1.textContent = title;
    const p = document.createElement('p');
    p.className = 'bp-r12-hero__lead';
    p.textContent = lead;
    copy.append(h1, p);

    inner.append(crumbRow, copy);
    hero.appendChild(inner);
    return hero;
  }

  function navigateTo(viewId = '') {
    const next = TILE_BY_ID.has(viewId) ? viewId : '';
    activeView = next;
    const url = next ? `./health.html?view=${encodeURIComponent(next)}` : './health.html';
    if (window.location.search !== (next ? `?view=${next}` : '')) {
      history.pushState({ view: next }, '', url);
    }
    paint();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function paint() {
    main.innerHTML = '';

    if (activeView) {
      const tile = TILE_BY_ID.get(activeView);
      const tileTitle = t(tile.titleKey);
      const tileDesc = t(tile.descKey);
      main.appendChild(
        makeHealthHero({
          title: tileTitle,
          lead: tileDesc,
          crumbLabel: tileTitle,
          backHref: './health.html',
          backAction: () => navigateTo(''),
        })
      );

      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'bp-r12-body';
      const contentSec = createSection('');
      contentSec.style.marginTop = '0';
      renderHealthSubView(contentSec, activeView, navigateTo);
      bodyWrap.appendChild(contentSec);

      const backSec = createSection('');
      backSec.appendChild(
        createCallout({
          title: t('healthSubCalloutTitle'),
          text: t('healthSubCalloutText'),
        })
      );
      bodyWrap.appendChild(backSec);
      main.appendChild(bodyWrap);
      return;
    }

    main.appendChild(
      makeHealthHero({
        title: t('healthTitle'),
        lead: t('healthLead'),
        crumbLabel: t('healthTitle'),
        backHref: ROUTES.home,
        backAction: null,
      })
    );

    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'bp-r12-body';

    // Featured AI Analysis card on top (matching r12 hub; no upload on web)
    const aiCard = document.createElement('section');
    aiCard.className = 'bp-ai-featured bp-pulseai-glow';
    aiCard.style.boxShadow = 'var(--pulse-glow)';
    aiCard.setAttribute('aria-labelledby', 'bp-ai-feat-title');

    const aiTop = document.createElement('div');
    aiTop.className = 'bp-ai-featured__head';

    const aiIcon = document.createElement('span');
    aiIcon.className = 'bp-ai-featured__icon';
    aiIcon.innerHTML = ICONS.health;

    const aiCopy = document.createElement('div');
    aiCopy.className = 'bp-ai-featured__copy';
    const aiTitle = document.createElement('h2');
    aiTitle.id = 'bp-ai-feat-title';
    aiTitle.className = 'bp-ai-featured__title';
    aiTitle.textContent = t('htAiTitle');
    const aiDesc = document.createElement('p');
    aiDesc.className = 'bp-ai-featured__desc';
    aiDesc.textContent = t('htAiDesc');
    aiCopy.append(aiTitle, aiDesc);
    aiTop.append(aiIcon, aiCopy);

    const aiActions = document.createElement('div');
    aiActions.className = 'bp-ai-featured__actions';
    aiActions.appendChild(
      createButton({
        label: bn ? 'PulseAI-কে জিজ্ঞাসা করুন →' : 'Ask PulseAI →',
        variant: 'primary',
        href: './pulseai.html',
      })
    );
    const aiMore = document.createElement('a');
    aiMore.className = 'bp-ai-featured__more';
    aiMore.href = './health.html?view=ai-analysis';
    aiMore.textContent = `${t('htAiLearnMore')} →`;
    aiMore.addEventListener('click', (ev) => {
      ev.preventDefault();
      navigateTo('ai-analysis');
    });
    aiActions.appendChild(aiMore);

    aiCard.append(aiTop, aiActions);
    bodyWrap.appendChild(aiCard);

    // Compact Stitch grid for the 6 tools + Recovery & Aftercare wide card
    const toolsSec = createSection(t('healthSectionTitle'));
    toolsSec.style.marginTop = '0';
    const grid = document.createElement('div');
    grid.className = 'bp-hub-grid bp-r12-grid';

    HUB_GRID_IDS.forEach((id) => {
      const tile = TILE_BY_ID.get(id);
      const a = document.createElement('a');
      a.className = `bp-hub-tile bp-r12-tile${id === 'recovery-aftercare' ? ' bp-hub-tile--wide' : ''}`;
      a.href = `./health.html?view=${encodeURIComponent(tile.id)}`;
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        navigateTo(tile.id);
      });

      const iconBox = document.createElement('span');
      iconBox.className = 'bp-hub-tile__icon';
      iconBox.innerHTML = tile.icon;

      const textWrap = document.createElement('span');
      textWrap.className = 'bp-hub-tile__text';

      const h = document.createElement('span');
      h.className = 'bp-hub-tile__title';
      h.textContent = t(tile.titleKey);

      const cta = document.createElement('span');
      cta.className = 'bp-hub-tile__cta';
      cta.textContent = `${t(tile.ctaKey)} →`;

      textWrap.append(h, cta);
      a.append(iconBox, textWrap);
      grid.appendChild(a);
    });
    toolsSec.appendChild(grid);
    bodyWrap.appendChild(toolsSec);

    // Quiet note without external web app button
    const saveNote = document.createElement('p');
    saveNote.className = 'bp-hub-save-note';
    saveNote.textContent = t('healthSaveNote');
    bodyWrap.appendChild(saveNote);

    const noteSec = createSection('');
    noteSec.style.marginTop = '0';
    noteSec.appendChild(
      createCallout({
        title: t('commonCrossMatchTitle'),
        text: t('commonGuidanceOnly'),
      })
    );
    const rev = document.createElement('p');
    rev.className = 'bp-r12-reviewed';
    rev.textContent = bn ? 'সর্বশেষ পর্যালোচিত: ১৫ ডিসেম্বর ২০২৬' : 'Last reviewed: 15 Dec 2026';
    bodyWrap.append(noteSec, rev);
    main.appendChild(bodyWrap);
  }

  if (healthPopHandler) window.removeEventListener('popstate', healthPopHandler);
  healthPopHandler = () => {
    activeView = currentViewFromUrl();
    paint();
  };
  window.addEventListener('popstate', healthPopHandler);

  paint();
}

bootPage({ activeTab: 'health', render: renderHealth });
