/**
 * Shared BloodPulse motion system — EXACTLY A1–A16.
 * Transform/opacity/clip-path first; honors prefers-reduced-motion.
 */

export function prefersReducedMotion() {
  try {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * A6: Smooth circular radial spread from the theme toggle button, both ways.
 */
export function spreadThemeTransition(triggerEl, applyFn) {
  if (prefersReducedMotion() || typeof document.startViewTransition !== 'function') {
    applyFn();
    return;
  }
  const rect = triggerEl ? triggerEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: 0, width: 0, height: 0 };
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const xPct = ((x / vw) * 100).toFixed(3);
  const yPct = ((y / vh) * 100).toFixed(3);
  const startR = Math.round((rect.width / 2) * (window.devicePixelRatio || 1));
  const cssMaxR = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)));
  const maxR = Math.ceil(cssMaxR * (window.devicePixelRatio || 1));
  const duration = 900;
  const easing = 'cubic-bezier(0.37, 0, 0.22, 1)';

  const root = document.documentElement;
  root.classList.add('is-theme-switching');

  // Subtle crimson blood-wave crest riding the leading edge of the reveal
  const wave = document.createElement('div');
  wave.className = 'bp-blood-wave';
  wave.setAttribute('aria-hidden', 'true');
  wave.style.left = `${x}px`;
  wave.style.top = `${y}px`;
  wave.style.width = `${cssMaxR * 2}px`;
  wave.style.height = `${cssMaxR * 2}px`;
  document.body.appendChild(wave);

  const transition = document.startViewTransition(() => {
    applyFn();
  });
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(${startR}px at ${xPct}% ${yPct}%)`, `circle(${maxR}px at ${xPct}% ${yPct}%)`] },
        { duration, easing, pseudoElement: '::view-transition-new(root)' }
      );
      const startScale = Math.max(0.01, (rect.width / 2) / cssMaxR);
      root.animate(
        [
          { transform: `scale(${startScale})`, opacity: 0.95 },
          { transform: 'scale(0.55)', opacity: 0.78, offset: 0.52 },
          { transform: 'scale(1.04)', opacity: 0 },
        ],
        { duration, easing, fill: 'forwards', pseudoElement: '::view-transition-new(bp-blood-wave)' }
      );
    })
    .catch(() => {});
  transition.finished
    .finally(() => {
      root.classList.remove('is-theme-switching');
      wave.remove();
    });
}

/**
 * A3: Top bar red pill turns liquid as it flows to the next item, then becomes a pill again.
 */
export function setupLiquidNavPill(navEl) {
  if (!navEl || prefersReducedMotion()) return;
  const pill = document.createElement('span');
  pill.className = 'bp-nav-liquid-pill';
  pill.setAttribute('aria-hidden', 'true');
  navEl.prepend(pill);

  let settleTimer = null;
  function moveTo(target, instant = false) {
    if (!target || window.innerWidth <= 768) {
      pill.style.opacity = '0';
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    if (tRect.width === 0) return;
    navEl.querySelectorAll('.bp-tab').forEach((t) => t.classList.toggle('is-pill-target', t === target));
    if (instant) {
      pill.style.transition = 'none';
      pill.classList.remove('is-flowing');
    } else {
      pill.classList.add('is-flowing');
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => pill.classList.remove('is-flowing'), 240);
    }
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
  navEl.addEventListener('focusout', (e) => {
    if (!e.relatedTarget || !navEl.contains(e.relatedTarget)) {
      moveTo(navEl.querySelector('.bp-tab.is-active'));
    }
  });
  window.addEventListener('resize', () => moveTo(navEl.querySelector('.bp-tab.is-active'), true), { passive: true });
}

/**
 * A5: Heartbeat-shaped red underline travels ONLY on plain-text tab rows.
 */
export function setupTabPulseUnderline(rowEl) {
  if (!rowEl || !rowEl.classList.contains('bp-seg-tabs--underline') || prefersReducedMotion()) return;
  const active = rowEl.querySelector('.bp-seg-tab.is-active');
  if (!active) return;
  let line = rowEl.querySelector('.bp-tab-pulse-line');
  if (!line) {
    line = document.createElement('span');
    line.className = 'bp-tab-pulse-line';
    line.setAttribute('aria-hidden', 'true');
    line.innerHTML = '<svg viewBox="0 0 64 10" preserveAspectRatio="none"><path d="M0 5 L22 5 L26 1.5 L31 8.5 L35 2.5 L38 5 L64 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    rowEl.style.position = 'relative';
    rowEl.appendChild(line);
  }
  const rRect = rowEl.getBoundingClientRect();
  const aRect = active.getBoundingClientRect();
  if (aRect.width === 0) return;
  line.style.width = `${Math.round(aRect.width)}px`;
  line.style.transform = `translate3d(${Math.round(aRect.left - rRect.left)}px, 0, 0)`;
}

/**
 * A13: Magnetic hover effect on desktop fine pointers only (I Need Blood, I Want to Give, Be a donor).
 */
export function attachMagnetic(el, strength = 0.18) {
  if (!el || prefersReducedMotion()) return;
  const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!fine) return;
  el.classList.add('bp-magnetic');
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  });
  el.addEventListener('pointerleave', () => {
    el.style.transform = '';
  });
}

/**
 * A7: Liquid red fill on white buttons and clickable cards from click point.
 */
export function attachLiquidCardClick(el) {
  if (!el) return;
  el.classList.add('bp-liquid-card');
  el.addEventListener('click', (e) => {
    if (el.dataset.noDelay === '1' || prefersReducedMotion()) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX ? e.clientX - r.left : r.width / 2;
    const y = e.clientY ? e.clientY - r.top : r.height / 2;
    el.style.setProperty('--liq-x', `${Math.round(x)}px`);
    el.style.setProperty('--liq-y', `${Math.round(y)}px`);
    el.classList.add('is-liquid-filled');
    const isLink = el.tagName === 'A' && el.getAttribute('href') && !el.getAttribute('href').startsWith('#') && el.target !== '_blank';
    if (isLink) {
      e.preventDefault();
      setTimeout(() => { location.href = el.href; }, 300);
    } else {
      setTimeout(() => el.classList.remove('is-liquid-filled'), 480);
    }
  });
}

/**
 * B3: Count-up numbers every time the element enters the viewport.
 */
export function observeCountUp(el, targetValue, { durationMs = 750 } = {}) {
  const num = Number(targetValue);
  if (!el || !Number.isFinite(num) || num <= 0 || prefersReducedMotion() || !('IntersectionObserver' in window)) {
    if (el) el.textContent = String(Number.isFinite(num) ? num : 0);
    return;
  }
  let running = false;
  const run = () => {
    if (running) return;
    running = true;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(num * eased));
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        running = false;
      }
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      run();
    }
  }, { threshold: 0.15 });
  io.observe(el);
}

/**
 * A15: Scroll reveal with staggered cards (stays visible if already in view or reduced motion).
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
    { threshold: 0.04, rootMargin: '0px 0px -12px 0px' }
  );
  els.forEach((el) => io.observe(el));
}
