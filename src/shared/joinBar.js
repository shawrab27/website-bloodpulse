/**
 * Small dismissable join bar: appears after half-page scroll or on 2nd visit.
 * Dismissing hides it for 7 days via localStorage.
 */
import { ROUTES } from '../config/links.js';
import { getLang, t } from './i18n.js';
import { createButton } from './Button.js';

const DISMISS_KEY = 'bp_join_bar_dismissed_until';
const VISITS_KEY = 'bp_visit_count';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function isDismissed() {
  try {
    const until = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

function recordVisit() {
  try {
    const next = (Number(localStorage.getItem(VISITS_KEY) || 0) || 0) + 1;
    localStorage.setItem(VISITS_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function mountJoinBar({ skip = false } = {}) {
  if (skip || isDismissed()) return;
  const visits = recordVisit();
  const bar = document.createElement('aside');
  bar.className = 'bp-join-bar';
  bar.setAttribute('aria-label', 'Join BloodPulse');
  bar.hidden = true;

  const text = document.createElement('span');
  text.className = 'bp-join-bar__text';

  const joinBtn = createButton({
    label: '',
    variant: 'primary',
    href: ROUTES.beADonor,
  });
  joinBtn.classList.add('bp-btn--sm');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'bp-join-bar__close';
  closeBtn.setAttribute('aria-label', 'Dismiss');
  closeBtn.textContent = '×';

  function syncLabels() {
    const lang = getLang();
    text.textContent = lang === 'bn'
      ? 'আপনি কি রক্ত দিতে পারবেন? ২০ সেকেন্ডে যুক্ত হোন'
      : 'Can you donate blood? Join in 20 seconds';
    joinBtn.textContent = lang === 'bn' ? 'যুক্ত হোন' : 'Join now';
  }
  syncLabels();

  const actions = document.createElement('div');
  actions.className = 'bp-join-bar__actions';
  actions.append(joinBtn, closeBtn);
  bar.append(text, actions);
  document.body.appendChild(bar);

  let eligible = false;

  function isFooterInView() {
    const footerEl = document.querySelector('footer');
    if (!footerEl) return false;
    const rect = footerEl.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }

  function syncBarVisibility() {
    if (isDismissed()) return;
    const shouldShow = eligible && !isFooterInView();
    if (shouldShow) {
      bar.hidden = false;
      requestAnimationFrame(() => bar.classList.add('is-visible'));
    } else if (!bar.hidden) {
      bar.classList.remove('is-visible');
      setTimeout(() => {
        if (!bar.classList.contains('is-visible')) bar.hidden = true;
      }, 220);
    }
  }

  function show() {
    if (isDismissed()) return;
    eligible = true;
    syncBarVisibility();
  }

  window.addEventListener('scroll', syncBarVisibility, { passive: true });
  window.addEventListener('resize', syncBarVisibility, { passive: true });

  closeBtn.addEventListener('click', () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + SEVEN_DAYS_MS));
    } catch {
      // ignore storage errors
    }
    bar.classList.remove('is-visible');
    setTimeout(() => bar.remove(), 220);
  });

  if (visits >= 2) {
    setTimeout(show, 600);
  } else {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (window.scrollY >= maxScroll * 0.48) {
        window.removeEventListener('scroll', onScroll);
        show();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  return { el: bar, syncLabels };
}
