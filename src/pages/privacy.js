import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { t } from '../shared/i18n.js';
import { createBreadcrumb, createSection, createCallout, createNumberedAccordion } from '../shared/ui.js';

const PRIVACY_ITEMS = [
  { titleKey: 'prS1Title', bodyKey: 'prS1Body' },
  { titleKey: 'prS2Title', bodyKey: 'prS2Body' },
  { titleKey: 'prS3Title', bodyKey: 'prS3Body' },
  { titleKey: 'prS4Title', bodyKey: 'prS4Body' },
  { titleKey: 'prS5Title', bodyKey: 'prS5Body' },
  { titleKey: 'prS6Title', bodyKey: 'prS6Body' },
];

function renderPrivacy(main) {
  document.body.classList.add('bp-page-r12');
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r12-hero';
  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r12-hero__inner';
  heroInner.append(
    createBreadcrumb(t('prTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('prTitle'),
      lead: t('prLead'),
    }).el
  );
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'bp-r12-body';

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
  bodyWrap.appendChild(banner);

  const listSec = createSection(t('prCommitTitle'));
  listSec.appendChild(
    createNumberedAccordion(PRIVACY_ITEMS.map((item) => ({ title: t(item.titleKey), body: t(item.bodyKey) })))
  );
  bodyWrap.appendChild(listSec);

  const contactSec = createSection('');
  contactSec.appendChild(
    createCallout({
      title: t('prContactTitle'),
      text: t('prContactBody'),
    })
  );
  bodyWrap.appendChild(contactSec);
  main.appendChild(bodyWrap);
}

bootPage({ activeTab: 'blood', render: renderPrivacy });
