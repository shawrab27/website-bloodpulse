/**
 * Release 2 Sign-in modal UI shell (r16_sign_in_sign_in_modal_desktop).
 * UI demo ONLY — no live login, no backend call. Sign-in button triggers
 * logo heartbeat -> fly-to-topbar demo animation, then shows Release 2 note.
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { getLang } from './i18n.js';
import { prefersReducedMotion } from './motion.js';
import { createButton } from './Button.js';
import { createBadge, createField } from './ui.js';

export function openSignInModal(triggerEl = null) {
  document.querySelector('.bp-signin-backdrop')?.remove();
  const lang = getLang();
  const bn = lang === 'bn';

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

  const badge = createBadge(bn ? 'শীঘ্রই আসছে (Release 2)' : 'Coming soon (Release 2)', 'muted');
  const title = document.createElement('h2');
  title.className = 'bp-card__title';
  title.textContent = bn ? 'BloodPulse-এ সাইন ইন' : 'Sign in to BloodPulse';

  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.textContent = bn
    ? 'লগইন, প্রোফাইল ও XP শীঘ্রই আসছে। এটি শুধুমাত্র UI প্রিভিউ — কোনো তথ্য পাঠানো হয় না।'
    : 'Login, profile, and XP are coming soon. This is a UI preview only — nothing is sent.';

  const emailF = createField({ id: 'bp-r2-email', label: bn ? 'ইমেইল' : 'Email', placeholder: 'name@example.com' });
  emailF.input.disabled = true;
  const passF = createField({ id: 'bp-r2-pass', label: bn ? 'পাসওয়ার্ড' : 'Password', placeholder: '••••••••' });
  passF.input.type = 'password';
  passF.input.disabled = true;

  const statusNote = document.createElement('p');
  statusNote.className = 'bp-card__body';
  statusNote.style.color = 'var(--bp-soft-blue-ink)';
  statusNote.hidden = true;

  const demoBtn = createButton({
    label: bn ? 'লোগো অ্যানিমেশন প্রিভিউ (UI)' : 'Preview sign-in motion (UI demo)',
    variant: 'primary',
    onClick: () => {
      statusNote.hidden = false;
      statusNote.textContent = bn
        ? 'প্রিভিউ সম্পন্ন। আসল লগইন শীঘ্রই আসছে।'
        : 'Preview complete. Real login is coming soon.';
      if (prefersReducedMotion()) return;
      logoImg.classList.add('is-lub-dub');
      const topLogo = document.querySelector('.bp-topbar .bp-brand__logo');
      if (topLogo) {
        setTimeout(() => {
          const from = logoImg.getBoundingClientRect();
          const to = topLogo.getBoundingClientRect();
          const dx = to.left - from.left;
          const dy = to.top - from.top;
          const clone = logoImg.cloneNode(true);
          clone.style.position = 'fixed';
          clone.style.left = `${from.left}px`;
          clone.style.top = `${from.top}px`;
          clone.style.width = `${from.width}px`;
          clone.style.height = `${from.height}px`;
          clone.style.zIndex = '1200';
          clone.style.pointerEvents = 'none';
          clone.style.transition = 'transform 540ms cubic-bezier(0.23, 1, 0.32, 1), opacity 540ms ease';
          document.body.appendChild(clone);
          requestAnimationFrame(() => {
            clone.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.5)`;
            clone.style.opacity = '0.2';
          });
          setTimeout(() => clone.remove(), 580);
        }, 420);
      }
      setTimeout(() => logoImg.classList.remove('is-lub-dub'), 900);
    },
  });

  const submitBtn = createButton({
    label: bn ? 'সাইন ইন — শীঘ্রই আসছে' : 'Sign in — Coming soon',
    variant: 'secondary',
    disabled: true,
  });

  const actions = document.createElement('div');
  actions.style.display = 'grid';
  actions.style.gap = '0.625rem';
  actions.append(submitBtn, demoBtn);

  panel.append(closeX, logoWrap, badge, title, sub, emailF.el, passF.el, statusNote, actions);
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
