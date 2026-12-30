/**
 * My Profile (profile.html) — built from r14_my_profile_signed_out_desktop.
 * No "Preview ... (UI demo)" buttons and no "Release 2" wording.
 */
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { openSignInModal } from '../shared/accountModal.js';
import { getLang, toggleLang } from '../shared/i18n.js';
import { getTextSize, setTextSize, getTheme, toggleTheme } from '../shared/theme.js';
import { createBreadcrumb, createBadge, createSection } from '../shared/ui.js';

function renderProfile(main) {
  const bn = getLang() === 'bn';

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(bn ? 'আমার প্রোফাইল' : 'My Profile', { label: bn ? 'হোম' : 'Home', href: ROUTES.home }),
    createPageHero({
      title: bn ? 'আমার প্রোফাইল' : 'My Profile',
      lead: bn
        ? 'আপনার ডিজিটাল ডোনার কার্ড, ৯০ দিনের রক্তদান কাউন্টডাউন ও শেয়ার কিট।'
        : 'Your digital Donor Card, 90-day donation countdown, and verified donor record.',
    }).el
  );
  main.appendChild(heroBand);

  const grid = document.createElement('div');
  grid.className = 'bp-grid-2';

  const left = document.createElement('article');
  left.className = 'bp-card';
  left.style.display = 'grid';
  left.style.gap = '1rem';

  const lh = document.createElement('h2');
  lh.className = 'bp-card__title';
  lh.textContent = bn ? 'আপনার ডোনার কার্ড পান' : 'Get your Donor Card';
  const lp = document.createElement('p');
  lp.className = 'bp-card__body';
  lp.textContent = bn ? 'নিরাপদ ও দ্রুত রক্তদানের জন্য আপনার ডিজিটাল আইডি।' : 'Your digital ID for safer, faster voluntary donation.';

  const list = document.createElement('ul');
  list.className = 'bp-list';
  (bn
    ? [
        'QR ডোনার আইডি — ফোন নম্বর ছাড়াই রক্তের গ্রুপ দেখান',
        '৯০ দিনের কাউন্টডাউন — পরবর্তী নিরাপদ রক্তদানের তারিখ জানুন',
        'শেয়ার কিট ও সার্টিফিকেট — ডোনার ব্যাজ ও ফটো ফ্রেম আনলক করুন',
      ]
    : [
        'QR donor ID — show your blood group without sharing your phone number',
        '90-day donation countdown — know your next safe donation date',
        'Share kit & certificates — unlock donor badges and photo frames',
      ]
  ).forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    list.appendChild(li);
  });

  const sampleCard = document.createElement('div');
  sampleCard.className = 'bp-card bp-maroon-banner';
  sampleCard.style.display = 'flex';
  sampleCard.style.justifyContent = 'space-between';
  sampleCard.style.alignItems = 'center';
  sampleCard.style.gap = '1rem';

  const scLeft = document.createElement('div');
  const scMeta = document.createElement('div');
  scMeta.className = 'bp-card__meta';
  scMeta.appendChild(createBadge(bn ? 'নমুনা কার্ড' : 'Sample card', 'default'));
  const scTitle = document.createElement('strong');
  scTitle.style.display = 'block';
  scTitle.style.fontSize = '1.25rem';
  scTitle.style.marginTop = '0.375rem';
  scTitle.textContent = bn ? 'আপনার নাম' : 'Your name';
  const scSub = document.createElement('small');
  scSub.textContent = bn ? 'জেলা · রক্তদাতা' : 'District · Voluntary Donor';
  scLeft.append(scMeta, scTitle, scSub);

  const scGroup = document.createElement('span');
  scGroup.style.fontFamily = 'var(--font-heading)';
  scGroup.style.fontSize = '2rem';
  scGroup.style.fontWeight = '800';
  scGroup.textContent = 'O+';

  sampleCard.append(scLeft, scGroup);
  left.append(lh, lp, list, sampleCard);

  const right = document.createElement('article');
  right.className = 'bp-card';
  right.style.display = 'grid';
  right.style.gap = '0.875rem';
  right.style.alignContent = 'start';

  const rBadge = createBadge(bn ? 'অ্যাপ / ওয়েব অ্যাপ অ্যাকাউন্ট' : 'App / Web App account', 'info');
  rBadge.style.justifySelf = 'start';
  const rh = document.createElement('h2');
  rh.className = 'bp-card__title';
  rh.textContent = bn ? 'কার্ড আনলক করতে সাইন ইন করুন' : 'Sign in to unlock your card';
  const rp = document.createElement('p');
  rp.className = 'bp-card__body';
  rp.textContent = bn
    ? 'আপনার ডোনার কার্ড, রক্তদানের ইতিহাস ও রিমাইন্ডার পেতে BloodPulse ওয়েব অ্যাপে সাইন ইন করুন।'
    : 'Sign in inside the BloodPulse Web App to unlock your donor card, history, and 90-day reminders.';

  const signInBtn = createButton({
    label: bn ? 'সাইন ইন' : 'Sign in',
    variant: 'primary',
  });
  signInBtn.addEventListener('click', () => openSignInModal(signInBtn));

  const googleBtn = createButton({
    label: bn ? 'Google দিয়ে চালিয়ে যান' : 'Continue with Google',
    variant: 'secondary',
    href: 'https://bloodpulse-283dc.web.app/',
    external: true,
  });

  const fbBtn = createButton({
    label: bn ? 'Facebook দিয়ে চালিয়ে যান' : 'Continue with Facebook',
    variant: 'secondary',
    href: 'https://bloodpulse-283dc.web.app/',
    external: true,
  });

  const guestBtn = createButton({
    label: bn ? 'অতিথি হিসেবে চালিয়ে যান' : 'Continue as guest',
    variant: 'secondary',
    href: ROUTES.home,
  });

  right.append(rBadge, rh, rp, signInBtn, googleBtn, fbBtn, guestBtn);
  grid.append(left, right);
  main.appendChild(grid);

  // R14 Share Kit & TS01 Standalone Settings (Text size 90–130%, Theme, Language)
  const extraGrid = document.createElement('div');
  extraGrid.className = 'bp-grid-2';

  const shareSec = createSection(bn ? 'শেয়ার কিট' : 'Share Kit');
  const shareCard = document.createElement('article');
  shareCard.className = 'bp-card';
  shareCard.style.display = 'grid';
  shareCard.style.gap = '0.75rem';
  const shareP = document.createElement('p');
  shareP.className = 'bp-card__body';
  shareP.textContent = bn
    ? 'বন্ধু ও পরিবারের সাথে BloodPulse শেয়ার করে স্বেচ্ছা রক্তদানে উৎসাহিত করুন।'
    : 'Share BloodPulse with friends and family to grow voluntary blood donation.';
  const copyStatus = document.createElement('span');
  copyStatus.className = 'bp-field-status is-ok';
  const copyBtn = createButton({
    label: bn ? 'শেয়ার লিংক কপি করুন' : 'Copy share message',
    variant: 'secondary',
    onClick: () => {
      const msg = bn
        ? 'আজ আপনার দান, আজ ওদের প্রাণ। BloodPulse-এ যুক্ত হোন: https://bloodpulse-283dc.web.app/'
        : 'You give today, They live today. Join BloodPulse: https://bloodpulse-283dc.web.app/';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(msg).catch(() => {});
      }
      copyStatus.textContent = bn ? '✓ কপি হয়েছে!' : '✓ Copied to clipboard!';
    },
  });
  shareCard.append(shareP, copyBtn, copyStatus);
  shareSec.appendChild(shareCard);

  const settingsSec = createSection(bn ? 'সেটিংস ও টেক্সট সাইজ' : 'Settings & Text Size');
  const setCard = document.createElement('article');
  setCard.className = 'bp-card';
  setCard.style.display = 'grid';
  setCard.style.gap = '0.875rem';

  const sizeLbl = document.createElement('label');
  sizeLbl.htmlFor = 'bp-settings-ts';
  sizeLbl.style.fontWeight = '700';
  sizeLbl.style.color = 'var(--heading)';
  const curSize = getTextSize();
  sizeLbl.textContent = `${bn ? 'টেক্সট সাইজ' : 'Text size'}: ${curSize}%`;
  const range = document.createElement('input');
  range.id = 'bp-settings-ts';
  range.type = 'range';
  range.min = '90';
  range.max = '130';
  range.step = '5';
  range.value = String(curSize);
  range.addEventListener('input', () => {
    const next = setTextSize(range.value);
    sizeLbl.textContent = `${bn ? 'টেক্সট সাইজ' : 'Text size'}: ${next}%`;
  });

  const toggleRow = document.createElement('div');
  toggleRow.style.display = 'flex';
  toggleRow.style.flexWrap = 'wrap';
  toggleRow.style.gap = '0.5rem';
  const themeBtn = createButton({
    label: getTheme() === 'dark' ? (bn ? 'লাইট থিম' : 'Switch to Light') : (bn ? 'ডার্ক থিম' : 'Switch to Dark'),
    variant: 'secondary',
    onClick: () => {
      const next = toggleTheme();
      themeBtn.textContent = next === 'dark' ? (bn ? 'লাইট থিম' : 'Switch to Light') : (bn ? 'ডার্ক থিম' : 'Switch to Dark');
    },
  });
  const langBtn = createButton({
    label: bn ? 'English-এ পরিবর্তন' : 'Switch to বাংলা',
    variant: 'secondary',
    onClick: () => toggleLang(),
  });
  toggleRow.append(themeBtn, langBtn);
  setCard.append(sizeLbl, range, toggleRow);
  settingsSec.appendChild(setCard);

  extraGrid.append(shareSec, settingsSec);
  main.appendChild(extraGrid);
}

bootPage({ activeTab: 'blood', render: renderProfile });
