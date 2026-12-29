/**
 * My Profile UI shell (profile.html) — built from r14_my_profile_signed_out_desktop.
 * Release 2 actions (Sign in, Google/Facebook login, Donor Card sync) are UI-only
 * and marked "Coming soon". No fake personal names or data.
 */
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { openSignInModal } from '../shared/accountModal.js';
import { getLang } from '../shared/i18n.js';
import { createBreadcrumb, createBadge } from '../shared/ui.js';

function renderProfile(main) {
  const bn = getLang() === 'bn';

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(bn ? 'আমার প্রোফাইল' : 'My Profile', { label: bn ? 'হোম' : 'Home', href: ROUTES.home }),
    createPageHero({
      title: bn ? 'আমার প্রোফাইল' : 'My Profile',
      lead: bn
        ? 'আপনার ডিজিটাল ডোনার কার্ড, ৯০ দিনের রক্তদান কাউন্টডাউন ও শেয়ার কিট (Release 2-এ আসছে)।'
        : 'Your digital Donor Card, 90-day donation countdown, and verified donor record preview.',
    }).el
  );
  main.appendChild(heroBand);

  const grid = document.createElement('div');
  grid.className = 'bp-grid-2';

  // Left card: Digital Donor Card preview (generic sample — zero fake names)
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

  // Right card: Sign-in gate (Release 2 — Coming soon)
  const right = document.createElement('article');
  right.className = 'bp-card';
  right.style.display = 'grid';
  right.style.gap = '0.875rem';
  right.style.alignContent = 'start';

  const rBadge = createBadge(bn ? 'শীঘ্রই আসছে (Release 2)' : 'Coming soon (Release 2)', 'muted');
  rBadge.style.justifySelf = 'start';
  const rh = document.createElement('h2');
  rh.className = 'bp-card__title';
  rh.textContent = bn ? 'কার্ড আনলক করতে সাইন ইন করুন' : 'Sign in to unlock your card';
  const rp = document.createElement('p');
  rp.className = 'bp-card__body';
  rp.textContent = bn
    ? 'লগইন, প্রোফাইল ও XP Release 2-এ চালু হবে। এখন অতিথি হিসেবে ঘুরে দেখুন।'
    : 'Login, profile sync, and XP launch in Release 2. Explore as a guest today.';

  const previewSignInBtn = createButton({
    label: bn ? 'সাইন ইন প্রিভিউ (UI)' : 'Preview sign-in dialog (UI)',
    variant: 'primary',
  });
  previewSignInBtn.addEventListener('click', () => openSignInModal(previewSignInBtn));

  const googleBtn = createButton({
    label: bn ? 'Google দিয়ে চালিয়ে যান — শীঘ্রই আসছে' : 'Continue with Google — Coming soon',
    variant: 'secondary',
    disabled: true,
  });

  const fbBtn = createButton({
    label: bn ? 'Facebook দিয়ে চালিয়ে যান — শীঘ্রই আসছে' : 'Continue with Facebook — Coming soon',
    variant: 'secondary',
    disabled: true,
  });

  const guestBtn = createButton({
    label: bn ? 'অতিথি হিসেবে চালিয়ে যান' : 'Continue as guest',
    variant: 'secondary',
    href: ROUTES.home,
  });

  right.append(rBadge, rh, rp, previewSignInBtn, googleBtn, fbBtn, guestBtn);
  grid.append(left, right);
  main.appendChild(grid);
}

bootPage({ activeTab: 'blood', render: renderProfile });
