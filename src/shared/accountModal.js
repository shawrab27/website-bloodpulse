/**
 * Sign-in modal (r16_sign_in_sign_in_modal_desktop).
 * No "Preview ... (UI demo)" buttons and no "Release 2" wording.
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { getLang } from './i18n.js';
import { createButton } from './Button.js';
import { createBadge, createField, createSegmentedTabs } from './ui.js';

export function openSignInModal(triggerEl = null) {
  document.querySelector('.bp-signin-backdrop')?.remove();
  const bn = getLang() === 'bn';

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop bp-signin-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', bn ? 'সাইন ইন' : 'Sign in');

  const panel = document.createElement('div');
  panel.className = 'bp-modal bp-signin-modal';

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';

  const logoWrap = document.createElement('div');
  logoWrap.className = 'bp-signin-modal__logo-wrap';
  const logoImg = document.createElement('img');
  logoImg.src = logoUrl;
  logoImg.alt = 'BloodPulse';
  logoImg.width = 56;
  logoImg.height = 56;
  logoImg.className = 'bp-signin-modal__logo';
  logoWrap.appendChild(logoImg);

  const badge = createBadge(bn ? 'অ্যাপ / ওয়েব অ্যাপ অ্যাকাউন্ট' : 'App / Web App account', 'info');
  badge.style.justifySelf = 'start';

  const title = document.createElement('h2');
  title.className = 'bp-card__title';
  title.textContent = bn ? 'BloodPulse-এ সাইন ইন' : 'Sign in to BloodPulse';

  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.textContent = bn
    ? 'আপনার নিরাপদ অ্যাকাউন্ট BloodPulse ওয়েব অ্যাপে পরিচালিত হয়।'
    : 'Your secure account lives in the BloodPulse Web App.';

  const contentHost = document.createElement('div');
  contentHost.style.display = 'grid';
  contentHost.style.gap = '0.75rem';

  function renderMode(mode) {
    contentHost.innerHTML = '';
    if (mode === 'forgot') {
      const emailF = createField({ id: 'bp-si-forgot-email', label: bn ? 'আপনার ইমেইল' : 'Account email', type: 'email', placeholder: 'name@example.com' });
      const info = document.createElement('p');
      info.className = 'bp-card__body';
      info.style.margin = '0';
      info.textContent = bn ? 'পাসওয়ার্ড রিসেট কোড (OTP) BloodPulse ওয়েব অ্যাপ থেকে পাঠানো হয়।' : 'Password reset OTP codes are sent inside the BloodPulse Web App.';
      contentHost.append(emailF.el, info, createButton({ label: bn ? 'ওয়েব অ্যাপে রিসেট করুন' : 'Reset on Web App', variant: 'primary', href: 'https://bloodpulse-283dc.web.app/', external: true }));
      return;
    }
    if (mode === 'create') {
      const nameF = createField({ id: 'bp-si-name', label: bn ? 'পূর্ণ নাম' : 'Full name', placeholder: bn ? 'আপনার নাম' : 'Your name' });
      const emailF = createField({ id: 'bp-si-new-email', label: bn ? 'ইমেইল' : 'Email', type: 'email', placeholder: 'name@example.com' });
      contentHost.append(nameF.el, emailF.el, createButton({ label: bn ? 'রক্তদাতা নিবন্ধন ফর্ম খুলুন' : 'Open donor registration form', variant: 'primary', href: './give.html' }));
      return;
    }
    const emailF = createField({ id: 'bp-si-email', label: bn ? 'ইমেইল' : 'Email', type: 'email', placeholder: 'name@example.com' });
    const passF = createField({ id: 'bp-si-pass', label: bn ? 'পাসওয়ার্ড' : 'Password', type: 'password', placeholder: '••••••••' });
    const submitBtn = createButton({
      label: bn ? 'ওয়েব অ্যাপে সাইন ইন করুন' : 'Sign in on Web App',
      variant: 'primary',
      href: 'https://bloodpulse-283dc.web.app/',
      external: true,
    });
    contentHost.append(emailF.el, passF.el, submitBtn);
  }

  const modeTabs = createSegmentedTabs({
    tabs: [
      { id: 'signin', label: bn ? 'সাইন ইন' : 'Sign in' },
      { id: 'create', label: bn ? 'নতুন অ্যাকাউন্ট' : 'Create' },
      { id: 'forgot', label: bn ? 'পাসওয়ার্ড রিসেট' : 'Forgot' },
    ],
    activeId: 'signin',
    onChange: (m) => renderMode(m),
  });
  modeTabs.style.marginBottom = '0';
  renderMode('signin');

  panel.append(closeX, logoWrap, badge, title, sub, modeTabs, contentHost);
  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);

  function close() {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (triggerEl && triggerEl.focus) triggerEl.focus();
  }
  function onKey(ev) {
    if (ev.key === 'Escape') close();
  }
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) close();
  });
  document.addEventListener('keydown', onKey);
  closeX.focus();
}
