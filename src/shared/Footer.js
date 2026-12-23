import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { ICONS } from './icons.js';
import { getLang, toggleLang, t } from './i18n.js';

const FOOTER_COLUMNS = [
  {
    titleKey: 'footerExplore',
    items: [
      { key: 'navBlood', href: ROUTES.blood },
      { key: 'navNearYou', href: ROUTES.nearYou },
      { key: 'navHealth', href: ROUTES.health },
      { key: 'navStories', href: ROUTES.stories },
      { key: 'playAndLearn', label: 'Play and learn', href: ROUTES.playAndLearn },
    ],
  },
  {
    titleKey: 'footerJoinUs',
    items: [
      { key: 'beADonor', label: 'Be a donor', href: ROUTES.beADonor },
      { key: 'registerClub', label: 'Register your club', href: ROUTES.registerClub },
      { key: 'volunteer', label: 'Volunteer', href: ROUTES.volunteer },
      { key: 'becomePartner', label: 'Become a partner', href: ROUTES.becomePartner },
    ],
  },
  {
    titleKey: 'footerTrustHelp',
    items: [
      { key: 'howItWorks', label: 'How BloodPulse works', href: ROUTES.howItWorks },
      { key: 'safetyRules', label: 'Safety rules', href: ROUTES.safetyRules },
      { key: 'reportScammer', label: 'Report a scammer', href: ROUTES.reportScammer },
      { key: 'checkDonorCard', label: 'Check a donor card', href: ROUTES.checkDonorCard },
      { key: 'faq', label: 'FAQ', href: ROUTES.faq },
      { key: 'contact', label: 'Contact', href: ROUTES.contact },
    ],
  },
  {
    titleKey: 'footerLegal',
    items: [
      { key: 'privacy', label: 'Privacy', href: ROUTES.privacy },
      { key: 'terms', label: 'Terms', href: ROUTES.terms },
      { key: 'deleteMyData', label: 'Delete my data', href: ROUTES.deleteMyData },
      { key: 'medicalDisclaimer', label: 'Medical disclaimer', href: ROUTES.medicalDisclaimer },
    ],
  },
];

export function createFooter() {
  const footer = document.createElement('footer');
  footer.className = 'bp-footer';

  const top = document.createElement('div');
  top.className = 'bp-footer__top';

  const brandCol = document.createElement('div');
  brandCol.className = 'bp-footer__brand';

  const brandRow = document.createElement('div');
  brandRow.className = 'bp-brand';
  const logo = document.createElement('img');
  logo.src = logoUrl;
  logo.alt = 'BloodPulse';
  logo.width = 28;
  logo.height = 28;
  logo.className = 'bp-brand__logo';
  const wordmark = document.createElement('span');
  wordmark.className = 'bp-brand__name';
  brandRow.append(logo, wordmark);

  const slogan = document.createElement('p');
  slogan.className = 'bp-footer__slogan';

  const ruleNote = document.createElement('p');
  ruleNote.className = 'bp-footer__note';

  brandCol.append(brandRow, slogan, ruleNote);
  top.appendChild(brandCol);

  const cols = document.createElement('div');
  cols.className = 'bp-footer__cols';

  const renderedCols = [];
  FOOTER_COLUMNS.forEach((col) => {
    const visibleItems = col.items.filter((item) => Boolean(item.href));
    if (visibleItems.length === 0) return;

    const section = document.createElement('div');
    section.className = 'bp-footer__col';

    const h = document.createElement('h3');
    h.className = 'bp-footer__col-title';

    const list = document.createElement('ul');
    list.className = 'bp-footer__list';

    const links = visibleItems.map((item) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'bp-footer__link';
      a.href = item.href;
      li.appendChild(a);
      list.appendChild(li);
      return { el: a, item };
    });

    section.append(h, list);
    cols.appendChild(section);
    renderedCols.push({ titleEl: h, titleKey: col.titleKey, links });
  });

  top.appendChild(cols);

  const bottom = document.createElement('div');
  bottom.className = 'bp-footer__bottom';

  const meta = document.createElement('div');
  meta.className = 'bp-footer__meta';
  const copyEl = document.createElement('span');
  const madeEl = document.createElement('span');
  meta.append(copyEl, madeEl);

  const bottomActions = document.createElement('div');
  bottomActions.className = 'bp-footer__actions';

  const langBtn = document.createElement('button');
  langBtn.type = 'button';
  langBtn.className = 'bp-icon-btn bp-lang-btn';
  langBtn.innerHTML = `${ICONS.globe}<span class="bp-lang-btn__code"></span>`;

  const getAppLink = document.createElement('a');
  getAppLink.className = 'bp-btn bp-btn--secondary bp-btn--sm';
  getAppLink.href = EXTERNAL_LINKS.playStore;
  getAppLink.target = '_blank';
  getAppLink.rel = 'noopener noreferrer';

  const webAppLink = document.createElement('a');
  webAppLink.className = 'bp-btn bp-btn--primary bp-btn--sm';
  webAppLink.href = EXTERNAL_LINKS.webApp;
  webAppLink.target = '_blank';
  webAppLink.rel = 'noopener noreferrer';

  bottomActions.append(langBtn, getAppLink, webAppLink);
  bottom.append(meta, bottomActions);
  footer.append(top, bottom);

  function syncLabels() {
    const lang = getLang();
    wordmark.textContent = t('brandName', lang);
    slogan.textContent = t('slogan', lang);
    ruleNote.textContent = t('noAdvanceMoney', lang);
    renderedCols.forEach((col) => {
      col.titleEl.textContent = t(col.titleKey, lang);
      col.links.forEach(({ el, item }) => {
        el.textContent = item.label ? item.label : t(item.key, lang);
      });
    });
    copyEl.textContent = t('footerCopyright', lang);
    madeEl.textContent = t('footerMadeIn', lang);
    langBtn.querySelector('.bp-lang-btn__code').textContent = t('langLabel', lang);
    langBtn.setAttribute('aria-label', t('langToggleAria', lang));
    getAppLink.textContent = t('getApp', lang);
    webAppLink.textContent = t('openWebApp', lang);
  }

  langBtn.addEventListener('click', () => {
    toggleLang();
  });

  syncLabels();
  return { el: footer, syncLabels };
}
