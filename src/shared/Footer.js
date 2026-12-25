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
      { key: 'playAndLearn', href: ROUTES.playAndLearn },
    ],
  },
  {
    titleKey: 'footerJoinUs',
    items: [
      { key: 'beADonor', href: ROUTES.beADonor },
      { key: 'registerClub', href: ROUTES.registerClub },
      { key: 'volunteer', href: ROUTES.volunteer },
      { key: 'becomePartner', href: ROUTES.becomePartner },
    ],
  },
  {
    titleKey: 'footerTrustHelp',
    items: [
      { key: 'howItWorks', href: ROUTES.howItWorks },
      { key: 'safetyRules', href: ROUTES.safetyRules },
      { key: 'reportScammer', href: ROUTES.reportScammer },
      { key: 'checkDonorCard', href: ROUTES.checkDonorCard },
      { key: 'faq', href: ROUTES.faq },
      { key: 'contact', href: ROUTES.contact },
    ],
  },
  {
    titleKey: 'footerLegal',
    items: [
      { key: 'privacy', href: ROUTES.privacy },
      { key: 'terms', href: ROUTES.terms },
      { key: 'deleteMyData', href: ROUTES.deleteMyData },
      { key: 'medicalDisclaimer', href: ROUTES.medicalDisclaimer },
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

  const renderedCols = FOOTER_COLUMNS.map((col) => {
    const section = document.createElement('div');
    section.className = 'bp-footer__col';

    const h = document.createElement('h3');
    h.className = 'bp-footer__col-title';

    const list = document.createElement('ul');
    list.className = 'bp-footer__list';

    const entries = col.items.map((item) => {
      const li = document.createElement('li');
      li.className = 'bp-footer__item';

      if (item.href) {
        const a = document.createElement('a');
        a.className = 'bp-footer__link';
        a.href = item.href;
        li.appendChild(a);
        list.appendChild(li);
        return { labelEl: a, badgeEl: null, key: item.key };
      }

      const text = document.createElement('span');
      text.className = 'bp-footer__text';
      const badge = document.createElement('span');
      badge.className = 'bp-footer__soon';
      li.append(text, badge);
      list.appendChild(li);
      return { labelEl: text, badgeEl: badge, key: item.key };
    });

    section.append(h, list);
    top.appendChild(section);
    return { titleEl: h, titleKey: col.titleKey, entries };
  });

  const bottom = document.createElement('div');
  bottom.className = 'bp-footer__bottom';

  const meta = document.createElement('div');
  meta.className = 'bp-footer__meta';
  const copyEl = document.createElement('span');
  const madeEl = document.createElement('span');

  const trustPhone = document.createElement('span');
  trustPhone.className = 'bp-footer__trust bp-footer__trust--strong';
  trustPhone.innerHTML = `${ICONS.lock}<span class="bp-footer__trust-text"></span>`;

  const trustGuidance = document.createElement('span');
  trustGuidance.className = 'bp-footer__trust';
  trustGuidance.innerHTML = `${ICONS.info}<span class="bp-footer__trust-text"></span>`;

  meta.append(copyEl, madeEl, trustPhone, trustGuidance);

  const bottomActions = document.createElement('div');
  bottomActions.className = 'bp-footer__actions';

  const langBtn = document.createElement('button');
  langBtn.type = 'button';
  langBtn.className = 'bp-icon-btn bp-lang-btn';
  langBtn.innerHTML = `${ICONS.globe}<span class="bp-lang-btn__code"></span>`;

  const getAppEl = document.createElement(EXTERNAL_LINKS.playStoreLive ? 'a' : 'button');
  getAppEl.className = `bp-btn bp-btn--secondary bp-btn--sm${EXTERNAL_LINKS.playStoreLive ? '' : ' bp-btn--disabled'}`;
  if (EXTERNAL_LINKS.playStoreLive) {
    getAppEl.href = EXTERNAL_LINKS.playStore;
    getAppEl.target = '_blank';
    getAppEl.rel = 'noopener noreferrer';
  } else {
    getAppEl.type = 'button';
    getAppEl.disabled = true;
    getAppEl.setAttribute('aria-disabled', 'true');
  }

  const webAppLink = document.createElement('a');
  webAppLink.className = 'bp-btn bp-btn--primary bp-btn--sm';
  webAppLink.href = EXTERNAL_LINKS.webApp;
  webAppLink.target = '_blank';
  webAppLink.rel = 'noopener noreferrer';

  bottomActions.append(langBtn, getAppEl, webAppLink);
  bottom.append(meta, bottomActions);
  footer.append(top, bottom);

  function syncLabels() {
    const lang = getLang();
    wordmark.textContent = t('brandName', lang);
    slogan.textContent = t('slogan', lang);
    ruleNote.textContent = t('noAdvanceMoney', lang);
    renderedCols.forEach((col) => {
      col.titleEl.textContent = t(col.titleKey, lang);
      col.entries.forEach(({ labelEl, badgeEl, key }) => {
        labelEl.textContent = t(key, lang);
        if (badgeEl) badgeEl.textContent = t('soon', lang);
      });
    });
    copyEl.textContent = t('footerCopyright', lang);
    madeEl.textContent = t('footerMadeIn', lang);
    trustPhone.querySelector('.bp-footer__trust-text').textContent = t('trustPhonePrivate', lang);
    trustGuidance.querySelector('.bp-footer__trust-text').textContent = t('trustGuidanceOnly', lang);
    langBtn.querySelector('.bp-lang-btn__code').textContent = t('langLabel', lang);
    langBtn.setAttribute('aria-label', t('langToggleAria', lang));
    getAppEl.textContent = t(EXTERNAL_LINKS.playStoreLive ? 'getApp' : 'getAppSoon', lang);
    webAppLink.textContent = t('openWebApp', lang);
  }

  langBtn.addEventListener('click', () => {
    toggleLang();
  });

  syncLabels();
  return { el: footer, syncLabels };
}
