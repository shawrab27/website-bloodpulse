import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { t } from '../shared/i18n.js';
import { createBreadcrumb, createSection, createRichCard, createCallout } from '../shared/ui.js';

function buildEmergencyCard() {
  const card = document.createElement('div');
  card.className = 'bp-card';

  const title = document.createElement('h3');
  title.className = 'bp-card__title';
  title.textContent = t('p6EmergencyTitle');

  const body = document.createElement('p');
  body.className = 'bp-card__body';
  body.textContent = t('p6EmergencyBody');

  const actions = document.createElement('div');
  actions.className = 'bp-emerg-actions';
  actions.append(
    createButton({ label: t('p6Call999'), variant: 'primary', href: 'tel:999' }),
    createButton({ label: t('p6Call16263'), variant: 'secondary', href: 'tel:16263' })
  );

  card.append(title, body, actions);
  return card;
}

function renderSafety(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('sfTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('sfTitle'),
      lead: t('sfLead'),
    }).el
  );
  main.appendChild(heroBand);

  const rulesSec = createSection(t('sfRulesTitle'));
  const grid = document.createElement('div');
  grid.className = 'bp-grid-3';
  grid.append(
    createRichCard({
      title: t('sfRule1Title'),
      body: t('sfRule1Body'),
      badges: [{ text: t('sfRule1Badge'), variant: 'primary' }],
    }),
    createRichCard({
      title: t('sfRule2Title'),
      body: t('sfRule2Body'),
      badges: [{ text: t('sfRule2Badge'), variant: 'info' }],
    }),
    createRichCard({
      title: t('sfRule3Title'),
      body: t('sfRule3Body'),
      badges: [{ text: t('sfRule3Badge') }],
    })
  );
  rulesSec.appendChild(grid);
  main.appendChild(rulesSec);

  const reportSec = createSection(t('sfReportSecTitle'));
  const reportGrid = document.createElement('div');
  reportGrid.className = 'bp-grid-3';
  reportGrid.append(
    createRichCard({
      title: t('sfReportTitle'),
      body: t('sfReportBody'),
      actions: [{ label: t('p6OpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }],
    }),
    createRichCard({
      title: t('sfEligTitle'),
      body: t('sfEligBody'),
      actions: [{ label: t('sfEligCta'), variant: 'secondary', href: './health.html' }],
    }),
    buildEmergencyCard()
  );
  reportSec.appendChild(reportGrid);
  main.appendChild(reportSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: t('sfNoteTitle'),
      text: t('sfNoteText'),
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderSafety });
