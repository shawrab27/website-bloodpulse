/**
 * Shared BloodPulse motion system (P9).
 * Uses transform/opacity/clip-path only and honors prefers-reduced-motion.
 */

export function prefersReducedMotion() {
  try {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * G8: Venom-like radial spread theme transition from the trigger button.
 * Falls back cleanly to instant swap if View Transitions API is unavailable or reduced motion is on.
 */
export function spreadThemeTransition(triggerEl, applyFn) {
  if (prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
    applyFn();
    return;
  }
  const rect = triggerEl ? triggerEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: 0, width: 0, height: 0 };
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(() => applyFn());
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${Math.ceil(maxR)}px at ${x}px ${y}px)`] },
        { duration: 360, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    })
    .catch(() => {});
}

/**
 * G4: Liquid red pill indicator flowing smoothly between desktop TopBar tabs.
 */
export function setupLiquidNavPill(navEl) {
  if (!navEl || prefersReducedMotion()) return;
  const pill = document.createElement('span');
  pill.className = 'bp-nav-liquid-pill';
  pill.setAttribute('aria-hidden', 'true');
  navEl.prepend(pill);

  function moveTo(target, instant = false) {
    if (!target || window.innerWidth <= 768) {
      pill.style.opacity = '0';
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    if (tRect.width === 0) return;
    if (instant) pill.style.transition = 'none';
    pill.style.opacity = '1';
    pill.style.width = `${Math.round(tRect.width)}px`;
    pill.style.height = `${Math.round(tRect.height)}px`;
    pill.style.transform = `translate3d(${Math.round(tRect.left - navRect.left)}px, ${Math.round(tRect.top - navRect.top)}px, 0)`;
    if (instant) {
      pill.getBoundingClientRect();
      pill.style.transition = '';
    }
  }

  const active = navEl.querySelector('.bp-tab.is-active');
  if (active) {
    navEl.classList.add('has-liquid-pill');
    requestAnimationFrame(() => moveTo(active, true));
  }

  navEl.querySelectorAll('.bp-tab').forEach((tab) => {
    tab.addEventListener('mouseenter', () => moveTo(tab));
    tab.addEventListener('focus', () => moveTo(tab));
  });
  navEl.addEventListener('mouseleave', () => moveTo(navEl.querySelector('.bp-tab.is-active')));
  window.addEventListener('resize', () => moveTo(navEl.querySelector('.bp-tab.is-active'), true), { passive: true });
}

/**
 * G5: Pulse-shaped red underline travelling to the active in-page segmented tab.
 */
export function setupTabPulseUnderline(rowEl) {
  if (!rowEl || prefersReducedMotion()) return;
  const active = rowEl.querySelector('.bp-seg-tab.is-active');
  if (!active) return;
  let line = rowEl.querySelector('.bp-tab-pulse-line');
  if (!line) {
    line = document.createElement('span');
    line.className = 'bp-tab-pulse-line';
    line.setAttribute('aria-hidden', 'true');
    rowEl.style.position = 'relative';
    rowEl.appendChild(line);
  }
  const rRect = rowEl.getBoundingClientRect();
  const aRect = active.getBoundingClientRect();
  if (aRect.width === 0) return;
  line.style.width = `${Math.max(24, Math.round(aRect.width * 0.65))}px`;
  line.style.transform = `translate3d(${Math.round(aRect.left - rRect.left + aRect.width * 0.175)}px, 0, 0)`;
}

/**
 * G13: Count-up integer animation (no slot glitch).
 */
export function setupCountUp(el, targetValue, { suffix = '', durationMs = 700 } = {}) {
  const num = Number(targetValue);
  if (!el || !Number.isFinite(num) || num <= 0 || prefersReducedMotion()) {
    if (el) el.textContent = `${Number.isFinite(num) ? num : 0}${suffix}`;
    return;
  }
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / durationMs);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = `${Math.round(num * eased)}${suffix}`;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/**
 * Scroll reveal (transform + opacity only, staggered lightly).
 */
export function setupScrollReveal(root = document) {
  const els = root.querySelectorAll('[data-reveal]');
  if (els.length === 0) return;
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-revealed'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );
  els.forEach((el) => io.observe(el));
}

/**
 * G10: Bottom glass Undo bar with draining 4.5s progress line.
 */
export function showUndoBar({ message, undoLabel = 'Undo', onUndo, onCommit, durationMs = 4500 } = {}) {
  document.querySelector('.bp-undo-bar')?.remove();
  const bar = document.createElement('div');
  bar.className = 'bp-undo-bar';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');

  const msg = document.createElement('span');
  msg.textContent = message || '';

  const undoBtn = document.createElement('button');
  undoBtn.type = 'button';
  undoBtn.className = 'bp-btn bp-btn--secondary bp-btn--sm';
  undoBtn.textContent = undoLabel;

  const track = document.createElement('span');
  track.className = 'bp-undo-bar__track';
  const fill = document.createElement('span');
  fill.className = 'bp-undo-bar__fill';
  if (!prefersReducedMotion()) {
    fill.style.transition = `transform ${durationMs}ms linear`;
  }
  track.appendChild(fill);

  bar.append(msg, undoBtn, track);
  document.body.appendChild(bar);

  let settled = false;
  const timer = setTimeout(() => {
    if (settled) return;
    settled = true;
    bar.remove();
    if (onCommit) onCommit();
  }, durationMs);

  requestAnimationFrame(() => {
    fill.style.transform = 'scaleX(0)';
  });

  undoBtn.addEventListener('click', () => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    bar.remove();
    if (onUndo) onUndo();
  });
}

/**
 * G9: Hold-to-confirm button behavior (serious actions only).
 */
export function attachHoldToConfirm(btn, onConfirm, { holdMs = 1400 } = {}) {
  if (!btn) return;
  let timer = null;
  const clear = () => {
    btn.classList.remove('is-holding');
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };
  btn.classList.add('bp-btn--hold');
  btn.addEventListener('pointerdown', () => {
    if (btn.disabled) return;
    btn.classList.add('is-holding');
    timer = setTimeout(() => {
      clear();
      if (onConfirm) onConfirm();
    }, holdMs);
  });
  btn.addEventListener('pointerup', clear);
  btn.addEventListener('pointerleave', clear);
  btn.addEventListener('pointercancel', clear);
}
