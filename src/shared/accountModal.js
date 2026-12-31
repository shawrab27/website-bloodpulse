/**
 * R16 Sign-in Modal — All 7 Stitch Desktop states (Release 1: UI preview & Web App routing, NO live auth):
 *   - signin       ("Join BloodPulse" modal — Web App / Google / Facebook Soon / Guest / Create)
 *   - gate         ("Save your progress" account gate modal)
 *   - guest        ("Every drop counts" guest-state summary: 1 open, 2 account-needed cards)
 *   - create       ("Create New Account" — No OTP at registration -> opens ./give.html)
 *   - forgot       ("Forgot password" — Step 1: email input -> advances to OTP preview)
 *   - forgot-code  ("Forgot password" — Step 2: Email OTP code input, resend, verify preview)
 *   - success      ("You are signed in" — heartbeat logo + DEMO_MODE sample card / Profile link)
 * Zero user data enters innerHTML. Escape closes cleanly & restores focus.
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { EXTERNAL_LINKS } from '../config/links.js';
import { DEMO_MODE, DEMO_PROFILE_DATA } from '../demo/demoData.js';
import { getLang } from './i18n.js';
import { createButton } from './Button.js';
import { createBadge, createCallout, createField } from './ui.js';

const R16_ICONS = {
  check: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
};

const VALID_MODES = ['signin', 'gate', 'guest', 'create', 'forgot', 'forgot-code', 'success'];

export function openSignInModal(triggerEl = null, initialMode = 'signin') {
  document.querySelector('.bp-signin-backdrop')?.remove();
  const bn = getLang() === 'bn';
  let mode = VALID_MODES.includes(initialMode) ? initialMode : 'signin';
  let forgotEmail = '';

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop bp-signin-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', bn ? 'সাইন ইন' : 'Sign in');

  const panel = document.createElement('div');
  panel.className = 'bp-modal bp-signin-modal bp-r16-modal';

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';

  // Compact switcher bar so every R16 screen state can be previewed cleanly
  const switcher = document.createElement('div');
  switcher.className = 'bp-r16-switcher';
  switcher.setAttribute('role', 'tablist');
  switcher.setAttribute('aria-label', bn ? 'সাইন ইন ধাপ' : 'Sign-in screens');
  const switchDefs = [
    ['signin', bn ? 'সাইন ইন' : 'Sign in'],
    ['gate', bn ? 'গেট' : 'Gate'],
    ['guest', bn ? 'গেস্ট' : 'Guest'],
    ['create', bn ? 'নতুন' : 'Create'],
    ['forgot', bn ? 'রিসেট' : 'Forgot'],
    ['forgot-code', 'OTP'],
    ['success', bn ? 'সফল' : 'Success'],
  ];
  const switchBtns = new Map();
  switchDefs.forEach(([id, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bp-r16-sw-btn';
    b.setAttribute('role', 'tab');
    b.textContent = lbl;
    b.addEventListener('click', () => {
      mode = id;
      paint();
    });
    switchBtns.set(id, b);
    switcher.appendChild(b);
  });

  const bodyHost = document.createElement('div');
  bodyHost.className = 'bp-r16-body';

  function close() {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (triggerEl && typeof triggerEl.focus === 'function') triggerEl.focus();
  }
  function onKey(ev) {
    if (ev.key === 'Escape') close();
  }

  function makeLogo(beat = false) {
    const wrap = document.createElement('div');
    wrap.className = `bp-signin-modal__logo-wrap${beat ? ' is-beat' : ''}`;
    const img = document.createElement('img');
    img.src = logoUrl;
    img.alt = 'BloodPulse';
    img.width = 52;
    img.height = 52;
    img.className = 'bp-signin-modal__logo';
    wrap.appendChild(img);
    return wrap;
  }

  function makeHeading(titleTxt, subTxt, badgeTxt = '', badgeVariant = 'info') {
    const box = document.createElement('div');
    box.className = 'bp-r16-head';
    if (badgeTxt) box.appendChild(createBadge(badgeTxt, badgeVariant));
    const h = document.createElement('h2');
    h.className = 'bp-r16-title';
    h.textContent = titleTxt;
    const p = document.createElement('p');
    p.className = 'bp-r16-sub';
    p.textContent = subTxt;
    box.append(h, p);
    return box;
  }

  function paintAuthChoice(isGate) {
    bodyHost.append(
      makeLogo(false),
      makeHeading(
        isGate
          ? (bn ? 'আপনার অগ্রগতি সংরক্ষণ করুন' : 'Save your progress')
          : (bn ? 'BloodPulse-এ যুক্ত হোন' : 'Join BloodPulse'),
        isGate
          ? (bn ? 'আপনার XP, রিকভারি কাউন্টডাউন ও হেলথ রিপোর্ট সংরক্ষণ করতে সাইন ইন করুন।' : 'Sign in to keep your XP, recovery countdown, and Health report summary.')
          : (bn ? 'ট্র্যাক করতে, খেলতে ও সংরক্ষণ করতে আপনার অ্যাকাউন্ট ব্যবহার করুন।' : 'Create your account to track, play and save.'),
        bn ? 'ওয়েব অ্যাপ অ্যাকাউন্ট' : 'Web App account'
      )
    );

    const stack = document.createElement('div');
    stack.className = 'bp-r16-stack';

    const webBtn = createButton({
      label: bn ? 'BloodPulse ওয়েব অ্যাপে চালিয়ে যান →' : 'Continue on Web App →',
      variant: 'primary',
      href: EXTERNAL_LINKS.webApp,
      external: true,
    });
    webBtn.style.width = '100%';

    const googleRow = document.createElement('button');
    googleRow.type = 'button';
    googleRow.className = 'bp-r16-sso-btn';
    const gTxt = document.createElement('span');
    gTxt.textContent = bn ? 'Google দিয়ে চালিয়ে যান' : 'Continue with Google';
    googleRow.append(gTxt, createBadge(bn ? 'শীঘ্রই' : 'Soon', 'default'));
    googleRow.addEventListener('click', () => {
      mode = 'success';
      paint();
    });

    const fbRow = document.createElement('button');
    fbRow.type = 'button';
    fbRow.className = 'bp-r16-sso-btn';
    const fTxt = document.createElement('span');
    fTxt.textContent = bn ? 'Facebook দিয়ে চালিয়ে যান' : 'Continue with Facebook';
    fbRow.append(fTxt, createBadge(bn ? 'শীঘ্রই' : 'Soon', 'default'));
    fbRow.disabled = true;

    const orDiv = document.createElement('div');
    orDiv.className = 'bp-r16-or';
    const orSpan = document.createElement('span');
    orSpan.textContent = bn ? 'অথবা' : 'or';
    orDiv.appendChild(orSpan);

    const guestBtn = createButton({
      label: bn ? 'অতিথি হিসেবে চালিয়ে যান' : 'Continue as guest',
      variant: 'secondary',
      onClick: () => {
        mode = 'guest';
        paint();
      },
    });
    guestBtn.style.width = '100%';

    const footRow = document.createElement('div');
    footRow.className = 'bp-r16-foot-links';
    const newLink = document.createElement('button');
    newLink.type = 'button';
    newLink.className = 'bp-r16-text-link';
    newLink.textContent = bn ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create New Account';
    newLink.addEventListener('click', () => {
      mode = 'create';
      paint();
    });
    const forgotLink = document.createElement('button');
    forgotLink.type = 'button';
    forgotLink.className = 'bp-r16-text-link';
    forgotLink.textContent = bn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?';
    forgotLink.addEventListener('click', () => {
      mode = 'forgot';
      paint();
    });
    footRow.append(newLink, forgotLink);

    stack.append(webBtn, googleRow, fbRow, orDiv, guestBtn, footRow);
    bodyHost.appendChild(stack);
  }

  function paintGuest() {
    const banner = document.createElement('div');
    banner.className = 'bp-r16-guest-banner';
    const bt = document.createElement('span');
    bt.textContent = bn
      ? 'আপনি অতিথি হিসেবে দেখছেন। অগ্রগতি সেভ করতে অ্যাকাউন্ট তৈরি করুন।'
      : 'You are browsing as a guest. Create an account to save your progress.';
    banner.appendChild(bt);

    const head = makeHeading(
      bn ? 'প্রতিটি ফোঁটাই মূল্যবান' : 'Every drop counts',
      bn
        ? 'অতিথি হিসেবেই বাংলাদেশের ৬৪ জেলার রক্তদাতা, ব্লাড ব্যাংক ও স্বাস্থ্য টুল ঘুরে দেখুন।'
        : 'Browse verified blood banks, donor readiness tools and stories across Bangladesh as a guest.',
      bn ? 'গেস্ট মোড' : 'Guest mode'
    );

    const cards = [
      {
        ic: R16_ICONS.search,
        badge: bn ? 'অতিথির জন্য খোলা' : 'Open to guests',
        variant: 'info',
        title: bn ? 'রক্ত ও হাসপাতাল খুঁজুন' : 'Find blood & hospitals',
        desc: bn ? '৬৪ জেলার রক্তদাতা, ব্লাড ব্যাংক ও অ্যাম্বুলেন্স ডিরেক্টরি খুঁজুন।' : 'Search donors, blood banks, and ambulance directories across 64 districts.',
        cta: bn ? 'কাছাকাছি দেখুন →' : 'Browse Near You →',
        href: './near-you.html',
      },
      {
        ic: R16_ICONS.star,
        badge: bn ? 'সেভ করতে অ্যাকাউন্ট লাগবে' : 'Account needed to save',
        variant: 'default',
        title: bn ? 'XP ও ডোনার কার্ড সংরক্ষণ' : 'Save your XP & Donor Card',
        desc: bn ? 'কুইজ স্কোর, ৯০ দিনের কাউন্টডাউন ও QR কার্ড একসাথে রাখুন।' : 'Keep your quiz score, 90-day donation countdown, and verified QR card.',
        cta: bn ? 'এগিয়ে যেতে সাইন আপ' : 'Sign up to continue',
        onClick: () => { mode = 'create'; paint(); },
      },
      {
        ic: R16_ICONS.heart,
        badge: bn ? 'সেভ করতে অ্যাকাউন্ট লাগবে' : 'Account needed to save',
        variant: 'default',
        title: bn ? 'হেলথ রিপোর্ট ট্র্যাক করুন' : 'Track health reports',
        desc: bn ? 'হিমোগ্লোবিন চেক ও রক্তের রিপোর্ট সব ডিভাইসে সংরক্ষণ করুন।' : 'Save your hemoglobin check and blood report summary across devices.',
        cta: bn ? 'এগিয়ে যেতে সাইন আপ' : 'Sign up to continue',
        onClick: () => { mode = 'create'; paint(); },
      },
    ];

    const list = document.createElement('div');
    list.className = 'bp-r16-guest-list';
    cards.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'bp-r16-guest-card';
      const top = document.createElement('div');
      top.style.display = 'flex';
      top.style.alignItems = 'center';
      top.style.gap = '8px';
      const ic = document.createElement('span');
      ic.className = 'bp-r16-mini-ic';
      ic.innerHTML = c.ic;
      top.append(ic, createBadge(c.badge, c.variant));
      const t = document.createElement('strong');
      t.textContent = c.title;
      const d = document.createElement('p');
      d.className = 'bp-pr-muted';
      d.style.margin = '0';
      d.textContent = c.desc;
      const btn = createButton({ label: c.cta, variant: c.href ? 'secondary' : 'primary', href: c.href, onClick: c.onClick });
      btn.style.alignSelf = 'flex-start';
      card.append(top, t, d, btn);
      list.appendChild(card);
    });

    bodyHost.append(banner, head, list);
  }

  function paintCreate() {
    bodyHost.append(
      makeLogo(false),
      makeHeading(
        bn ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create New Account',
        bn
          ? 'দুই মিনিটেরও কম সময়ে স্বেচ্ছা রক্তদাতা হিসেবে নিবন্ধন করুন। নিবন্ধনে কোনো OTP লাগে না।'
          : 'Register as a voluntary donor in under two minutes. No OTP required at registration.',
        bn ? 'OTP নেই' : 'No OTP required'
      ),
      createCallout({
        variant: 'info',
        title: bn ? 'সম্পূর্ণ নিবন্ধন ফর্ম ওয়েবসাইটেই আছে' : 'Full donor registration form is ready',
        text: bn
          ? 'নাম, ইমেইল, ১১ সংখ্যার ফোন (গোপন থাকে), রক্তের গ্রুপ, বিভাগ/জেলা ও শেষ রক্তদানের তারিখসহ সম্পূর্ণ ফর্মটি খুলুন।'
          : 'Open the full form with blood group lock, division & district picker, age (18–65), 90-day interval, and profile photo.',
      })
    );
    const acts = document.createElement('div');
    acts.className = 'bp-r16-stack';
    const goGive = createButton({
      label: bn ? 'রক্তদাতা নিবন্ধন ফর্ম খুলুন →' : 'Open donor registration form →',
      variant: 'primary',
      href: './give.html',
    });
    goGive.style.width = '100%';
    const back = createButton({
      label: bn ? '← সাইন ইনে ফিরে যান' : '← Back to Sign in',
      variant: 'secondary',
      onClick: () => { mode = 'signin'; paint(); },
    });
    back.style.width = '100%';
    acts.append(goGive, back);
    bodyHost.appendChild(acts);
  }

  function paintForgotEmail() {
    bodyHost.append(
      makeLogo(false),
      makeHeading(
        bn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password',
        bn
          ? 'ওয়ান-টাইম ভেরিফিকেশন কোড (ইমেইল OTP) পেতে আপনার ইমেইল লিখুন।'
          : 'Enter your email address to receive a one-time verification code (email OTP).',
        bn ? 'ধাপ ১ / ২' : 'Step 1 of 2'
      )
    );
    const emailF = createField({
      id: 'bp-si-forgot-email',
      label: bn ? 'ইমেইল ঠিকানা' : 'Email address',
      type: 'email',
      placeholder: 'name@example.com',
      value: forgotEmail,
    });
    const errBox = document.createElement('div');
    const acts = document.createElement('div');
    acts.className = 'bp-r16-stack';
    const sendBtn = createButton({
      label: bn ? 'কোড পাঠান (প্রিভিউ) →' : 'Send code →',
      variant: 'primary',
      onClick: () => {
        const val = emailF.input.value.trim();
        if (!val || !val.includes('@')) {
          errBox.innerHTML = '';
          errBox.appendChild(createCallout({
            variant: 'warn',
            title: bn ? 'সঠিক ইমেইল লিখুন' : 'Enter a valid email',
            text: bn ? 'উদাহরণ: name@example.com' : 'Example: name@example.com',
          }));
          return;
        }
        forgotEmail = val;
        mode = 'forgot-code';
        paint();
      },
    });
    sendBtn.style.width = '100%';
    const back = createButton({
      label: bn ? '← সাইন ইনে ফিরে যান' : '← Back to Sign in',
      variant: 'secondary',
      onClick: () => { mode = 'signin'; paint(); },
    });
    back.style.width = '100%';
    acts.append(sendBtn, back);
    bodyHost.append(emailF.el, errBox, acts);
  }

  function paintForgotCode() {
    bodyHost.append(
      makeLogo(false),
      makeHeading(
        bn ? 'ইমেইল OTP যাচাই করুন' : 'Forgot password',
        bn
          ? `${forgotEmail || 'আপনার ইমেইলে'} পাঠানো ৬ সংখ্যার OTP কোড লিখুন (প্রিভিউ)।`
          : `Enter the 6-digit email OTP code sent to ${forgotEmail || 'your email'} (UI preview — no real email is sent).`,
        bn ? 'ধাপ ২ / ২' : 'Step 2 of 2'
      )
    );
    const codeF = createField({
      id: 'bp-si-otp',
      label: bn ? 'ইমেইল OTP কোড' : 'Email OTP code',
      type: 'text',
      placeholder: '123456',
    });
    codeF.input.setAttribute('inputmode', 'numeric');
    codeF.input.maxLength = 6;

    const status = document.createElement('div');
    const acts = document.createElement('div');
    acts.className = 'bp-r16-stack';

    const verifyBtn = createButton({
      label: bn ? 'OTP যাচাই ও চালিয়ে যান →' : 'Verify email OTP & continue →',
      variant: 'primary',
      onClick: () => {
        status.innerHTML = '';
        status.appendChild(createCallout({
          variant: 'info',
          title: bn ? 'ওয়েব অ্যাপ থেকে রিসেট সম্পন্ন করুন' : 'Complete reset inside the Web App',
          text: bn
            ? 'নিরাপত্তার জন্য আসল OTP যাচাই BloodPulse ওয়েব অ্যাপে সম্পন্ন হয়।'
            : 'Real OTP verification happens inside the BloodPulse Web App. No data was sent from this preview.',
        }));
      },
    });
    verifyBtn.style.width = '100%';

    const resendBtn = createButton({
      label: bn ? 'কোড পুনরায় পাঠান' : 'Resend code',
      variant: 'secondary',
      onClick: () => {
        status.innerHTML = '';
        status.appendChild(createCallout({
          variant: 'info',
          title: bn ? 'প্রিভিউ: নতুন কোড পাঠানো হয়েছে' : 'Preview: code resent',
          text: bn ? 'এটি একটি UI প্রিভিউ — কোনো আসল ইমেইল পাঠানো হয়নি।' : 'UI preview only — no real email was sent.',
        }));
      },
    });
    resendBtn.style.width = '100%';

    const back = createButton({
      label: bn ? '← সাইন ইনে ফিরে যান' : '← Back to Sign in',
      variant: 'secondary',
      onClick: () => { mode = 'signin'; paint(); },
    });
    back.style.width = '100%';

    acts.append(verifyBtn, resendBtn, back);
    bodyHost.append(codeF.el, status, acts);
  }

  function paintSuccess() {
    const sampleName = DEMO_MODE && DEMO_PROFILE_DATA ? DEMO_PROFILE_DATA.name : (bn ? 'রক্তদাতা অ্যাকাউন্ট' : 'Donor account');
    const sampleMeta = DEMO_MODE && DEMO_PROFILE_DATA
      ? `${DEMO_PROFILE_DATA.blood} · ${DEMO_PROFILE_DATA.location} · ${bn ? 'নমুনা' : 'Sample'}`
      : (bn ? 'ওয়েব অ্যাপে সক্রিয় হলে এখানে দেখাবে' : 'Synced inside the BloodPulse Web App');

    bodyHost.append(
      makeLogo(true),
      makeHeading(
        bn ? 'আপনি সাইন ইন করেছেন' : 'You are signed in',
        bn
          ? 'স্বাগতম। এটি একটি UI প্রিভিউ — আসল সাইন ইন BloodPulse ওয়েব অ্যাপে হয়।'
          : 'Welcome back. This is a UI preview — real sign-in lives in the BloodPulse Web App.',
        bn ? 'সফল প্রিভিউ' : 'Signed-in preview'
      )
    );

    const idCard = document.createElement('div');
    idCard.className = 'bp-r16-signed-card';
    const checkIc = document.createElement('span');
    checkIc.className = 'bp-r16-signed-check';
    checkIc.innerHTML = R16_ICONS.check;
    const info = document.createElement('div');
    const nm = document.createElement('strong');
    nm.textContent = sampleName;
    const mt = document.createElement('span');
    mt.className = 'bp-pr-muted';
    mt.style.display = 'block';
    mt.textContent = sampleMeta;
    info.append(nm, mt);
    idCard.append(checkIc, info);

    const acts = document.createElement('div');
    acts.className = 'bp-r16-stack';
    const profBtn = createButton({
      label: bn ? 'আমার প্রোফাইল দেখুন →' : 'Open My Profile →',
      variant: 'primary',
      href: './profile.html?view=signed-in',
    });
    profBtn.style.width = '100%';
    const contBtn = createButton({
      label: bn ? 'ব্রাউজিং চালিয়ে যান' : 'Continue browsing',
      variant: 'secondary',
      onClick: close,
    });
    contBtn.style.width = '100%';
    acts.append(profBtn, contBtn);

    bodyHost.append(idCard, acts);
  }

  function paint() {
    switchBtns.forEach((btn, id) => {
      const active = id === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    bodyHost.innerHTML = '';
    if (mode === 'gate') paintAuthChoice(true);
    else if (mode === 'guest') paintGuest();
    else if (mode === 'create') paintCreate();
    else if (mode === 'forgot') paintForgotEmail();
    else if (mode === 'forgot-code') paintForgotCode();
    else if (mode === 'success') paintSuccess();
    else paintAuthChoice(false);
  }

  paint();
  panel.append(closeX, switcher, bodyHost);
  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);

  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) close();
  });
  document.addEventListener('keydown', onKey);
  closeX.focus();
}

export function openAccountGateModal(triggerEl = null) {
  openSignInModal(triggerEl, 'gate');
}
