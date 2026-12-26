import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { t } from '../shared/i18n.js';
import { createBreadcrumb, createSection, createNumberedAccordion } from '../shared/ui.js';

const TERMS_ITEMS = [
  { titleKey: 'tmS1Title', bodyKey: 'tmS1Body' },
  { titleKey: 'tmS2Title', bodyKey: 'tmS2Body' },
  { titleKey: 'tmS3Title', bodyKey: 'tmS3Body' },
  { titleKey: 'tmS4Title', bodyKey: 'tmS4Body' },
  { titleKey: 'tmS5Title', bodyKey: 'tmS5Body' },
];

function renderTerms(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('tmTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('tmTitle'),
      lead: t('tmLead'),
    }).el
  );
  main.appendChild(heroBand);

  const sec = createSection(t('tmSecTitle'));
  sec.appendChild(
    createNumberedAccordion(TERMS_ITEMS.map((item) => ({ title: t(item.titleKey), body: t(item.bodyKey) })))
  );
  main.appendChild(sec);

  const noteSec = createSection('');
  const note = document.createElement('div');
  note.className = 'bp-callout';
  note.setAttribute('role', 'note');

  const body = document.createElement('div');
  body.className = 'bp-callout__body';

  const title = document.createElement('p');
  title.className = 'bp-callout__title';
  title.textContent = t('tmNoteTitle');

  const text = document.createElement('p');
  text.className = 'bp-callout__text';
  const privacyLink = document.createElement('a');
  privacyLink.className = 'bp-inline-link';
  privacyLink.href = './privacy.html';
  privacyLink.textContent = t('tmNotePrivacy');
  const safetyLink = document.createElement('a');
  safetyLink.className = 'bp-inline-link';
  safetyLink.href = './safety.html';
  safetyLink.textContent = t('tmNoteSafety');
  text.append(t('tmNoteBefore'), privacyLink, t('tmNoteMid'), safetyLink, t('tmNoteAfter'));

  body.append(title, text);
  note.appendChild(body);
  noteSec.appendChild(note);
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderTerms });
