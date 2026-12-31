import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { ROUTES } from '../config/links.js';
import { ICONS } from './icons.js';
import { getLang, toggleLang, t } from './i18n.js';
import { getTheme, toggleTheme, getTextSize, setTextSize } from './theme.js';
import { setupLiquidNavPill, spreadThemeTransition } from './motion.js';
import { openSignInModal } from './accountModal.js';
import { openSettingsModal, openLogoutDialog } from './accountMenuDialogs.js';

const TABS = [
  { id: 'blood', labelKey: 'navBlood', icon: ICONS.blood, href: ROUTES.blood, anim: 'drop' },
  { id: 'nearYou', labelKey: 'navNearYou', icon: ICONS.nearYou, href: ROUTES.nearYou, anim: 'people' },
  { id: 'health', labelKey: 'navHealth', icon: ICONS.health, href: ROUTES.health, anim: 'shield' },
  { id: 'stories', labelKey: 'navStories', icon: ICONS.stories, href: ROUTES.stories, anim: 'cards' },
];

export function createTopBar({ activeTab = 'blood' } = {}) {
  const header = document.createElement('header');
  header.className = 'bp-topbar';

  const navWrap = document.createElement('div');
  navWrap.className = 'bp-topbar__inner';

  const brand = document.createElement('a');
  brand.className = 'bp-brand';
  brand.href = ROUTES.home;

  const logo = document.createElement('img');
  logo.src = logoUrl;
  logo.alt = 'BloodPulse';
  logo.width = 32;
  logo.height = 32;
  logo.className = 'bp-brand__logo';

  const wordmark = document.createElement('span');
  wordmark.className = 'bp-brand__name';
  wordmark.textContent = t('brandName');

  brand.append(logo, wordmark);

  const tabsNav = document.createElement('nav');
  tabsNav.className = 'bp-tabs';
  tabsNav.setAttribute('aria-label', 'Primary navigation');

  const tabLinks = TABS.map((tab) => {
    const a = document.createElement('a');
    a.className = `bp-tab bp-tab--${tab.anim}${tab.id === activeTab ? ' is-active' : ''}`;
    a.href = tab.href || '#';
    if (tab.id === activeTab) a.setAttribute('aria-current', 'page');
    const iconSpan = document.createElement('span');
    iconSpan.className = 'bp-tab__icon';
    iconSpan.innerHTML = tab.icon;
    const labelSpan = document.createElement('span');
    labelSpan.className = 'bp-tab__label';
    labelSpan.textContent = t(tab.labelKey);
    a.append(iconSpan, labelSpan);
    tabsNav.appendChild(a);
    return { el: a, labelEl: labelSpan, labelKey: tab.labelKey };
  });

  const actions = document.createElement('div');
  actions.className = 'bp-topbar__actions';

  const langBtn = document.createElement('button');
  langBtn.type = 'button';
  langBtn.className = 'bp-icon-btn bp-lang-btn';
  langBtn.innerHTML = `${ICONS.globe}<span class="bp-lang-btn__code"></span>`;

  // A6: Sliding sun/moon knob theme toggle
  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'bp-theme-switch';
  themeBtn.setAttribute('role', 'switch');
  const knob = document.createElement('span');
  knob.className = 'bp-theme-switch__knob';
  knob.setAttribute('aria-hidden', 'true');
  themeBtn.appendChild(knob);

  const personWrap = document.createElement('div');
  personWrap.className = 'bp-person-wrap';

  const personBtn = document.createElement('button');
  personBtn.type = 'button';
  personBtn.className = 'bp-person-btn';
  personBtn.setAttribute('aria-expanded', 'false');
  personBtn.setAttribute('aria-controls', 'bp-person-menu');
  personBtn.innerHTML = `<span class="bp-person-btn__icon">${ICONS.person}</span>`;

  // A5: Whole-page blur backdrop when profile menu is open
  const pageBlur = document.createElement('div');
  pageBlur.className = 'bp-page-blur-overlay';
  pageBlur.hidden = true;
  document.body.appendChild(pageBlur);

  const menu = document.createElement('div');
  menu.id = 'bp-person-menu';
  menu.className = 'bp-person-menu';
  menu.setAttribute('role', 'dialog');
  menu.hidden = true;

  const sliderLabel = document.createElement('label');
  sliderLabel.className = 'bp-textsize-label';
  sliderLabel.htmlFor = 'bp-textsize-range';
  const sliderTitle = document.createElement('span');
  const sliderVal = document.createElement('span');
  sliderVal.className = 'bp-textsize-val';
  sliderLabel.append(sliderTitle, sliderVal);

  const sliderTrack = document.createElement('div');
  sliderTrack.className = 'bp-textsize-track';
  const range = document.createElement('input');
  range.id = 'bp-textsize-range';
  range.type = 'range';
  range.min = '90';
  range.max = '130';
  range.step = '5';
  range.className = 'bp-textsize-range';
  const dropThumb = document.createElement('span');
  dropThumb.className = 'bp-drop-thumb';
  dropThumb.setAttribute('aria-hidden', 'true');
  dropThumb.innerHTML = '<svg viewBox="0 0 24 28" width="18" height="22" fill="currentColor"><path d="M12 1C12 1 3 11.2 3 17.5a9 9 0 0 0 18 0C21 11.2 12 1 12 1z"/></svg>';
  sliderTrack.append(range, dropThumb);

  const menuDivider = document.createElement('hr');
  menuDivider.className = 'bp-menu-divider';

  const accountLinks = document.createElement('div');
  accountLinks.className = 'bp-account-menu__links';
  const profileLink = document.createElement('a');
  profileLink.className = 'bp-account-menu__item';
  profileLink.href = ROUTES.profile;
  const signInItem = document.createElement('button');
  signInItem.type = 'button';
  signInItem.className = 'bp-account-menu__item';
  const playLink = document.createElement('a');
  playLink.className = 'bp-account-menu__item';
  playLink.href = ROUTES.playAndLearn;
  const settingsLink = document.createElement('button');
  settingsLink.type = 'button';
  settingsLink.className = 'bp-account-menu__item';
  const langItem = document.createElement('button');
  langItem.type = 'button';
  langItem.className = 'bp-account-menu__item';
  const privacyLink = document.createElement('a');
  privacyLink.className = 'bp-account-menu__item';
  privacyLink.href = ROUTES.privacy;
  const termsLink = document.createElement('a');
  termsLink.className = 'bp-account-menu__item';
  termsLink.href = ROUTES.terms;
  const logoutItem = document.createElement('button');
  logoutItem.type = 'button';
  logoutItem.className = 'bp-account-menu__item';

  accountLinks.append(profileLink, signInItem, playLink, settingsLink, langItem, privacyLink, termsLink, logoutItem);
  menu.append(sliderLabel, sliderTrack, menuDivider, accountLinks);
  personWrap.append(personBtn, menu);
  actions.append(langBtn, themeBtn, personWrap);
  navWrap.append(brand, tabsNav, actions);
  header.appendChild(navWrap);

  requestAnimationFrame(() => setupLiquidNavPill(tabsNav));

  function updateThumb(val) {
    const pct = (val - 90) / 40;
    const scale = 0.8 + pct * 0.55;
    dropThumb.style.setProperty('--thumb-pct', String(pct));
    dropThumb.style.setProperty('--thumb-scale', scale.toFixed(2));
    sliderVal.textContent = `${val}%`;
  }

  function syncThemeKnob() {
    const isDark = getTheme() === 'dark';
    themeBtn.classList.toggle('is-dark', isDark);
    themeBtn.setAttribute('aria-checked', String(isDark));
    knob.innerHTML = isDark ? ICONS.moon : ICONS.sun;
  }

  function syncLabels() {
    const lang = getLang();
    wordmark.textContent = t('brandName', lang);
    tabLinks.forEach((item) => {
      item.labelEl.textContent = t(item.labelKey, lang);
    });
    langBtn.querySelector('.bp-lang-btn__code').textContent = t('langLabel', lang);
    langBtn.setAttribute('aria-label', t('langToggleAria', lang));
    themeBtn.setAttribute('aria-label', t('themeToggleAria', lang));
    syncThemeKnob();
    personBtn.setAttribute('aria-label', t('personMenuAria', lang));
    menu.setAttribute('aria-label', t('personMenuAria', lang));
    sliderTitle.textContent = t('textSizeLabel', lang);
    profileLink.textContent = lang === 'bn' ? 'আমার প্রোফাইল' : 'My Profile';
    signInItem.textContent = lang === 'bn' ? 'সাইন ইন' : 'Sign in';
    playLink.textContent = t('playAndLearn', lang);
    settingsLink.textContent = lang === 'bn' ? 'সেটিংস ও টেক্সট সাইজ' : 'Settings & Text Size';
    langItem.textContent = lang === 'bn' ? 'ভাষা (EN / বাংলা)' : 'Language (EN / BN)';
    privacyLink.textContent = lang === 'bn' ? 'গোপনীয়তা নীতি' : 'Privacy Policy';
    termsLink.textContent = lang === 'bn' ? 'শর্তাবলী' : 'Terms of Service';
    logoutItem.textContent = lang === 'bn' ? 'লগ আউট (প্রিভিউ)' : 'Log out (preview)';
  }

  function setMenuOpen(open) {
    personBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      header.classList.add('is-menu-open');
      menu.hidden = false;
      pageBlur.hidden = false;
      requestAnimationFrame(() => {
        menu.classList.add('is-open');
        pageBlur.classList.add('is-open');
      });
      range.focus();
    } else {
      menu.classList.remove('is-open');
      pageBlur.classList.remove('is-open');
      setTimeout(() => {
        if (!menu.classList.contains('is-open')) {
          menu.hidden = true;
          pageBlur.hidden = true;
          header.classList.remove('is-menu-open');
        }
      }, 200);
    }
  }

  range.value = String(getTextSize());
  updateThumb(getTextSize());
  syncLabels();

  langBtn.addEventListener('click', () => {
    toggleLang();
    syncLabels();
  });

  themeBtn.addEventListener('click', () => {
    spreadThemeTransition(knob, () => {
      toggleTheme();
      syncThemeKnob();
    });
  });

  signInItem.addEventListener('click', () => {
    setMenuOpen(false);
    openSignInModal(personBtn);
  });

  settingsLink.addEventListener('click', () => {
    setMenuOpen(false);
    openSettingsModal(personBtn, 'settings');
  });

  langItem.addEventListener('click', () => {
    setMenuOpen(false);
    openSettingsModal(personBtn, 'language');
  });

  logoutItem.addEventListener('click', () => {
    setMenuOpen(false);
    openLogoutDialog();
  });

  personBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(menu.hidden);
  });

  pageBlur.addEventListener('click', () => setMenuOpen(false));

  range.addEventListener('input', () => {
    const next = setTextSize(range.value);
    updateThumb(next);
  });

  document.addEventListener('click', (e) => {
    if (!menu.hidden && !personWrap.contains(e.target)) setMenuOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setMenuOpen(false);
      personBtn.focus();
    }
  });

  return { el: header, syncLabels };
}
