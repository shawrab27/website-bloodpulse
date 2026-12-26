import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { t } from '../shared/i18n.js';
import { createBreadcrumb, createSection, createCallout } from '../shared/ui.js';

const PRIVACY_ITEMS = [
  { titleKey: 'prS1Title', bodyKey: 'prS1Body' },
  { titleKey: 'prS2Title', bodyKey: 'prS2Body' },
  { titleKey: 'prS3Title', bodyKey: 'prS3Body' },
  { titleKey: 'prS4Title', bodyKey: 'prS4Body' },
  { titleKey: 'prS5Title', bodyKey: 'prS5Body' },
  { titleKey: 'prS6Title', bodyKey: 'prS6Body' },
];

function createNumberedAccordion(items) {
  const stack = document.createElement('div');
  stack.className = 'bp-accordion-list';

  items.forEach((sec, idx) => {
    const details = document.createElement('details');
    details.className = 'bp-card bp-accordion';
    if (idx === 0) details.open = true;

    const summary = document.createElement('summary');
    summary.className = 'bp-accordion__summary';

    const num = document.createElement('span');
    num.className = 'bp-accordion__num';
    num.setAttribute('aria-hidden', 'true');
    num.textContent = String(idx + 1);

    const title = document.createElement('span');
    title.className = 'bp-accordion__title';
    title.textContent = t(sec.titleKey);

    const chev = document.createElement('span');
    chev.className = 'bp-accordion__chev';
    chev.setAttribute('aria-hidden', 'true');
    chev.textContent = '▾';

    summary.append(num, title, chev);

    const p = document.createElement('p');
    p.className = 'bp-card__body bp-accordion__body';
    p.textContent = t(sec.bodyKey);

    details.append(summary, p);
    stack.appendChild(details);
  });

  return stack;
}

function renderPrivacy(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('prTitle'), { label: t('p6Home'), href: './index.html' }),
    createPageHero({
      title: t('prTitle'),
      lead: t('prLead'),
    }).el
  );
  main.appendChild(heroBand);

  const banner = document.createElement('div');
  banner.className = 'bp-card bp-maroon-banner';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'bp-banner-eyebrow';
  eyebrow.textContent = t('prEyebrow');

  const h2 = document.createElement('h2');
  h2.className = 'bp-card__title';
  h2.textContent = t('prBannerTitle');

  const body = document.createElement('p');
  body.className = 'bp-card__body';
  body.textContent = t('prBannerBody');

  const dateP = document.createElement('p');
  dateP.className = 'bp-card__body';
  dateP.style.marginTop = '0.5rem';
  dateP.style.opacity = '0.9';
  const small = document.createElement('small');
  small.textContent = t('prBannerDate');
  dateP.appendChild(small);

  banner.append(eyebrow, h2, body, dateP);
  main.appendChild(banner);

  const listSec = createSection(t('prCommitTitle'));
  listSec.appendChild(createNumberedAccordion(PRIVACY_ITEMS));
  main.appendChild(listSec);

  const contactSec = createSection('');
  contactSec.appendChild(
    createCallout({
      title: t('prContactTitle'),
      text: t('prContactBody'),
    })
  );
  main.appendChild(contactSec);
}

bootPage({ activeTab: 'blood', render: renderPrivacy });
