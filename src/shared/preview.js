import './fonts.css';
import '../styles/tokens.css';
import './layout.css';

import { EXTERNAL_LINKS } from '../config/links.js';
import { createPageShell } from './PageShell.js';
import { createPageHero } from './PageHero.js';
import { createButton } from './Button.js';
import { createCard } from './Card.js';
import { t } from './i18n.js';

const root = document.getElementById('app');

function renderPreviewContent(main) {
  main.innerHTML = '';

  const hero = createPageHero({
    lines: [t('previewTitleLine1'), t('previewTitleLine2')],
    isHome: true,
    lead: t('previewLead'),
    actions: [
      createButton({
        label: t('previewPrimaryBtn'),
        variant: 'primary',
        href: EXTERNAL_LINKS.webApp,
        external: true,
      }),
      createButton({
        label: EXTERNAL_LINKS.playStoreLive ? t('previewSecondaryBtn') : t('getAppSoon'),
        variant: 'secondary',
        href: EXTERNAL_LINKS.playStoreLive ? EXTERNAL_LINKS.playStore : null,
        external: EXTERNAL_LINKS.playStoreLive,
        disabled: !EXTERNAL_LINKS.playStoreLive,
      }),
    ],
  });

  const grid = document.createElement('section');
  grid.className = 'bp-card-grid';
  grid.append(
    createCard({ title: t('previewCard1Title'), body: t('previewCard1Body') }).el,
    createCard({ title: t('previewCard2Title'), body: t('previewCard2Body') }).el
  );

  main.append(hero.el, grid);
}

const shell = createPageShell({
  activeTab: 'blood',
  onRender: renderPreviewContent,
});

root.appendChild(shell.el);
