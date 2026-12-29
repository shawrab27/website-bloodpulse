/**
 * Sign-in modal (r16_sign_in_sign_in_modal_desktop).
 * No "Preview ... (UI demo)" buttons and no "Release 2" wording.
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { getLang } from './i18n.js';
import { createButton } from './Button.js';
import { createBadge, createField } from './ui.js';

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

  const badge = createBadge(bn ? 'শীঘ্রই আসছে' : 'Coming soon', 'muted');
  badge.style.justifySelf = 'start';

  const title = document.createElement('h2');
  title.className = 'bp-card__title';
  title.textContent = bn ? 'BloodPulse-এ সাইন ইন' : 'Sign in to BloodPulse';

  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.textContent = bn
    ? 'লগইন ও প্রোফাইল সুবিধা শীঘ্রই চালু হবে।'
    : 'Sign-in and profile features are coming soon.';

  const emailF = createField({ id: 'bp-si-email', label: bn ? 'ইমেইল' : 'Email', placeholder: 'name@example.com' });
  emailF.input.disabled = true;
  const passF = createField({ id: 'bp-si-pass', label: bn ? 'পাসওয়ার্ড' : 'Password', placeholder: '••••••••' });
  passF.input.type = 'password';
  passF.input.disabled = true;

  const submitBtn = createButton({
    label: bn ? 'সাইন ইন — শীঘ্রই আসছে' : 'Sign in — Coming soon',
    variant: 'primary',
    disabled: true,
  });

  panel.append(closeX, logoWrap, badge, title, sub, emailF.el, passF.el, submitBtn);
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
