import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { t } from '../shared/i18n.js';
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
      const heroBand = document.createElement('div');
      heroBand.className = 'bp-hero-band';
      const bc = createBreadcrumb(tileTitle, { label: t('healthTitle'), href: './health.html' });
      bc.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', (ev) => {
          ev.preventDefault();
          navigateTo('');
        });
      });
      heroBand.append(
        bc,
        createPageHero({
          title: tileTitle,
          lead: tileDesc,
        }).el
      );
      main.appendChild(heroBand);

      const contentSec = createSection('');
      contentSec.style.marginTop = '0';
      renderHealthSubView(contentSec, activeView, navigateTo);
      main.appendChild(contentSec);

      const backSec = createSection('');
      backSec.appendChild(
        createCallout({
          title: t('healthSubCalloutTitle'),
          text: t('healthSubCalloutText'),
        })
      );
      main.appendChild(backSec);
      return;
    }

    const heroBand = document.createElement('div');
    heroBand.className = 'bp-hero-band';
    heroBand.append(
      createBreadcrumb(t('healthTitle'), { label: t('commonHome'), href: ROUTES.home }),
      createPageHero({
        title: t('healthTitle'),
        lead: t('healthLead'),
      }).el
    );
    main.appendChild(heroBand);

    // Featured AI Analysis card on top (matching r12 mobile hub; no upload on web)
    const aiCard = document.createElement('section');
    aiCard.className = 'bp-ai-featured';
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
        label: t('htAiCta'),
        variant: 'primary',
        href: EXTERNAL_LINKS.webApp,
        external: true,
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
    main.appendChild(aiCard);

    // Compact 2-column grid for the 6 tiles + Recovery & Aftercare full width
    const toolsSec = createSection(t('healthSectionTitle'));
    toolsSec.style.marginTop = '1.5rem';
    const grid = document.createElement('div');
    grid.className = 'bp-hub-grid';

    HUB_GRID_IDS.forEach((id) => {
      const tile = TILE_BY_ID.get(id);
      const a = document.createElement('a');
      a.className = `bp-hub-tile${id === 'recovery-aftercare' ? ' bp-hub-tile--wide' : ''}`;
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
    main.appendChild(toolsSec);

    // Small quiet "Save results in the web app" note below the grid
    const saveNote = document.createElement('p');
    saveNote.className = 'bp-hub-save-note';
    const saveSpan = document.createElement('span');
    saveSpan.textContent = `${t('healthSaveNote')} — `;
    const saveLink = document.createElement('a');
    saveLink.href = EXTERNAL_LINKS.webApp;
    saveLink.target = '_blank';
    saveLink.rel = 'noopener noreferrer';
    saveLink.textContent = t('commonOpenWebApp');
    saveNote.append(saveSpan, saveLink);
    main.appendChild(saveNote);

    const noteSec = createSection('');
    noteSec.style.marginTop = '1rem';
    noteSec.appendChild(
      createCallout({
        title: t('commonCrossMatchTitle'),
        text: t('commonGuidanceOnly'),
      })
    );
    main.appendChild(noteSec);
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
