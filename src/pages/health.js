import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { ICONS } from '../shared/icons.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createCallout,
} from '../shared/ui.js';
import { renderHealthSubView } from './healthViews.js';

const HEALTH_TILES = [
  {
    id: 'ai-analysis',
    title: 'AI Analysis',
    desc: 'Read blood test values in simple terms inside the web app.',
    cta: 'Open view',
    icon: ICONS.health,
  },
  {
    id: 'calculators',
    title: 'Calculators',
    desc: 'Check readiness (age 18–65, 90 days) and blood group match.',
    cta: 'Open tool',
    icon: ICONS.check,
  },
  {
    id: 'accessories',
    title: 'Accessories',
    desc: 'Donor kit & gear for regular donors and blood clubs.',
    cta: 'View kits',
    icon: ICONS.photo,
  },
  {
    id: 'blood-science',
    title: 'Blood Science',
    desc: 'What is in your blood and how it circulates.',
    cta: 'Explore',
    icon: ICONS.blood,
  },
  {
    id: 'compatibility',
    title: 'Compatibility',
    desc: 'Who you can give to and receive from across all 8 groups.',
    cta: 'Check match',
    icon: ICONS.nearYou,
  },
  {
    id: 'donation-guide',
    title: 'Donation Guide',
    desc: 'Before, during, and after donating blood.',
    cta: 'Read guide',
    icon: ICONS.stories,
  },
  {
    id: 'resources',
    title: 'Resources',
    desc: 'Blood banks, labs, and district map links.',
    cta: 'View resources',
    icon: ICONS.hospitalPlus,
  },
  {
    id: 'recovery-aftercare',
    title: 'Recovery & Aftercare',
    desc: 'What your body rebuilds and the 90-day rest window.',
    cta: 'View timeline',
    icon: ICONS.heart,
  },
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
      const heroBand = document.createElement('div');
      heroBand.className = 'bp-hero-band';
      const bc = createBreadcrumb(tile.title, { label: 'Health', href: './health.html' });
      bc.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', (ev) => {
          ev.preventDefault();
          navigateTo('');
        });
      });
      heroBand.append(
        bc,
        createPageHero({
          title: tile.title,
          lead: tile.desc,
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
          title: 'Health info is guidance only',
          text: 'Final donation eligibility is always confirmed by hospital screening.',
        })
      );
      main.appendChild(backSec);
      return;
    }

    const heroBand = document.createElement('div');
    heroBand.className = 'bp-hero-band';
    heroBand.append(
      createBreadcrumb('Health', { label: 'Home', href: ROUTES.home }),
      createPageHero({
        title: 'Health',
        lead: 'Tools and guides for safe blood donation.',
      }).el
    );
    main.appendChild(heroBand);

    // Top summary banner (no "Sign in required")
    const summaryGrid = document.createElement('div');
    summaryGrid.className = 'bp-grid-2';
    summaryGrid.append(
      createRichCard({
        title: 'Health Hub',
        body: 'Explore calculators, compatibility, guides, and recovery timelines.',
        badges: [{ text: `${HEALTH_TILES.length} tools`, variant: 'primary' }],
      }),
      createRichCard({
        title: 'Save results in the web app',
        body: 'Use these guides and calculators anytime. Open the BloodPulse Web App to save results and run AI report analysis.',
        actions: [
          {
            label: 'Open web app',
            variant: 'secondary',
            href: EXTERNAL_LINKS.webApp,
            external: true,
          },
        ],
      })
    );
    main.appendChild(summaryGrid);

    // Exactly 8 tiles (matching r12_health_hub_mobile)
    const toolsSec = createSection('Health tools & guides');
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
      h.textContent = tile.title;

      const p = document.createElement('p');
      p.className = 'bp-health-tile__desc';
      p.textContent = tile.desc;

      const cta = document.createElement('span');
      cta.className = 'bp-health-tile__cta';
      cta.textContent = `${tile.cta} →`;

      a.append(top, h, p, cta);
      grid.appendChild(a);
    });
    toolsSec.appendChild(grid);
    main.appendChild(toolsSec);

    const noteSec = createSection('');
    noteSec.appendChild(
      createCallout({
        title: 'Hospitals always run a direct cross-match test before every transfusion.',
        text: 'Health info is guidance only.',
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
