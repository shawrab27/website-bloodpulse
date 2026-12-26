import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { t } from '../shared/i18n.js';
import { createBreadcrumb, createSection } from '../shared/ui.js';

const TERMS_ITEMS = [
  { titleKey: 'tmS1Title', bodyKey: 'tmS1Body' },
  { titleKey: 'tmS2Title', bodyKey: 'tmS2Body' },
  { titleKey: 'tmS3Title', bodyKey: 'tmS3Body' },
  { titleKey: 'tmS4Title', bodyKey: 'tmS4Body' },
  { titleKey: 'tmS5Title', bodyKey: 'tmS5Body' },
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

function renderTerms(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('tmTitle'), { label: t('p6Home'), href: './index.html' }),
    createPageHero({
      title: t('tmTitle'),
      lead: t('tmLead'),
    }).el
  );
  main.appendChild(heroBand);

  const sec = createSection(t('tmSecTitle'), t('tmDraftDate'));
  sec.appendChild(createNumberedAccordion(TERMS_ITEMS));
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
