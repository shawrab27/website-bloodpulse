import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { ICONS } from '../shared/icons.js';
import { t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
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

    // Top summary banner (no "Sign in required")
    const summaryGrid = document.createElement('div');
    summaryGrid.className = 'bp-grid-2';
    summaryGrid.append(
      createRichCard({
        title: t('healthHubTitle'),
        body: t('healthHubBody'),
        badges: [{ text: t('healthToolsCount'), variant: 'primary' }],
      }),
      createRichCard({
        title: t('healthSaveTitle'),
        body: t('healthSaveBody'),
        actions: [
          {
            label: t('commonOpenWebApp'),
            variant: 'secondary',
            href: EXTERNAL_LINKS.webApp,
            external: true,
          },
        ],
      })
    );
    main.appendChild(summaryGrid);

    // Exactly 8 tiles (matching r12_health_hub_mobile)
    const toolsSec = createSection(t('healthSectionTitle'));
    const grid = document.createElement('div');
    grid.className = 'bp-health-grid';

    HEALTH_TILES.forEach((tile) => {
      const a = document.createElement('a');
      a.className = 'bp-health-tile';
      a.href = `./health.html?view=${encodeURIComponent(tile.id)}`;
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        navigateTo(tile.id);
      });

      const top = document.createElement('div');
      top.className = 'bp-health-tile__top';
      const iconBox = document.createElement('span');
      iconBox.className = 'bp-health-tile__icon';
      iconBox.innerHTML = tile.icon;
      top.appendChild(iconBox);

      const h = document.createElement('h3');
      h.className = 'bp-health-tile__title';
      h.textContent = t(tile.titleKey);

      const p = document.createElement('p');
      p.className = 'bp-health-tile__desc';
      p.textContent = t(tile.descKey);

      const cta = document.createElement('span');
      cta.className = 'bp-health-tile__cta';
      cta.textContent = `${t(tile.ctaKey)} →`;

      a.append(top, h, p, cta);
      grid.appendChild(a);
    });
    toolsSec.appendChild(grid);
    main.appendChild(toolsSec);

    const noteSec = createSection('');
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
