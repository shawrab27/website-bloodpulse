import { createButton } from './Button.js';
import { ICONS } from './icons.js';
import { setupTabPulseUnderline } from './motion.js';

export function createBreadcrumb(currentLabel, parent = { label: 'Home', href: './home.html' }) {
  const nav = document.createElement('nav');
  nav.className = 'bp-breadcrumb';
  nav.setAttribute('aria-label', 'Breadcrumb');

  const back = document.createElement('a');
  back.className = 'bp-breadcrumb__back';
  back.href = parent.href;
  back.setAttribute('aria-label', `Back to ${parent.label}`);
  back.innerHTML = ICONS.arrowLeft;

  const parentLink = document.createElement('a');
  parentLink.className = 'bp-breadcrumb__link';
  parentLink.href = parent.href;
  parentLink.textContent = parent.label;

  const sep = document.createElement('span');
  sep.className = 'bp-breadcrumb__sep';
  sep.setAttribute('aria-hidden', 'true');
  sep.textContent = '/';

  const curr = document.createElement('span');
  curr.className = 'bp-breadcrumb__curr';
  curr.textContent = currentLabel;
  curr.setAttribute('aria-current', 'page');

  nav.append(back, parentLink, sep, curr);
  return nav;
}

export function createSection(title, subtitle = '') {
  const section = document.createElement('section');
  section.className = 'bp-section';

  if (title) {
    const head = document.createElement('div');
    head.className = 'bp-section__head';
    const wrap = document.createElement('div');
    const h2 = document.createElement('h2');
    h2.className = 'bp-section__title';
    h2.textContent = title;
    wrap.appendChild(h2);
    if (subtitle) {
      const p = document.createElement('p');
      p.className = 'bp-section__sub';
      p.textContent = subtitle;
      wrap.appendChild(p);
    }
    head.appendChild(wrap);
    section.appendChild(head);
  }

  return section;
}

export function createBadge(text, variant = 'default') {
  const span = document.createElement('span');
  span.className = `bp-badge${variant !== 'default' ? ` bp-badge--${variant}` : ''}`;
  span.textContent = text;
  return span;
}

export function createCallout({ title, text, variant = 'info' } = {}) {
  const box = document.createElement('div');
  box.className = `bp-callout${variant === 'warn' ? ' bp-callout--warn' : ''}`;
  box.setAttribute('role', 'note');

  const icon = document.createElement('span');
  icon.className = 'bp-callout__icon';
  icon.innerHTML = ICONS.info;

  const body = document.createElement('div');
  body.className = 'bp-callout__body';
  if (title) {
    const tEl = document.createElement('p');
    tEl.className = 'bp-callout__title';
    tEl.textContent = title;
    body.appendChild(tEl);
  }
  if (text) {
    const p = document.createElement('p');
    p.className = 'bp-callout__text';
    p.textContent = text;
    body.appendChild(p);
  }

  box.append(icon, body);
  return box;
}

export function createEmptyState({ title, body, action = null } = {}) {
  const box = document.createElement('div');
  box.className = 'bp-empty';

  const h = document.createElement('h3');
  h.className = 'bp-empty__title';
  h.textContent = title || 'No data available yet';

  const p = document.createElement('p');
  p.className = 'bp-empty__body';
  p.textContent = body || '';

  box.append(h, p);
  if (action) {
    box.appendChild(createButton(action));
  }
  return box;
}

export function createLoadingState(message = 'Loading… This may take a moment while the service wakes up.') {
  const box = document.createElement('div');
  box.className = 'bp-empty';
  box.setAttribute('role', 'status');
  box.setAttribute('aria-live', 'polite');

  const h = document.createElement('h3');
  h.className = 'bp-empty__title';
  h.textContent = 'Loading';

  const p = document.createElement('p');
  p.className = 'bp-empty__body';
  p.textContent = message;

  box.append(h, p);
  return box;
}

export function createErrorState({
  title = 'Could not load information',
  body = 'Please check your connection and try again.',
  onRetry = null,
} = {}) {
  const box = document.createElement('div');
  box.className = 'bp-empty';
  box.setAttribute('role', 'alert');

  const h = document.createElement('h3');
  h.className = 'bp-empty__title';
  h.textContent = title;

  const p = document.createElement('p');
  p.className = 'bp-empty__body';
  p.textContent = body;

  box.append(h, p);
  if (typeof onRetry === 'function') {
    box.appendChild(createButton({ label: 'Try again', variant: 'primary', onClick: onRetry }));
  }
  return box;
}

export function createSegmentedTabs({ tabs, activeId, onChange, underline = false } = {}) {
  const nav = document.createElement('div');
  nav.className = `bp-seg-tabs${underline ? ' bp-seg-tabs--underline' : ''}`;
  nav.setAttribute('role', 'tablist');

  const buttons = tabs.map((tab) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = `bp-seg-tab${tab.id === activeId ? ' is-active' : ''}`;
    btn.setAttribute('aria-selected', tab.id === activeId ? 'true' : 'false');
    btn.textContent = tab.label;
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      if (underline) setupTabPulseUnderline(nav);
      if (onChange) onChange(tab.id);
    });
    nav.appendChild(btn);
    return btn;
  });

  if (underline) requestAnimationFrame(() => setupTabPulseUnderline(nav));
  return nav;
}

export function createField({ id, label, type = 'text', placeholder = '', options = null, hint = '', value = '' } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'bp-field';

  const lbl = document.createElement('label');
  lbl.className = 'bp-field__label';
  lbl.htmlFor = id;
  lbl.textContent = label;

  let input;
  if (type === 'select') {
    input = document.createElement('select');
    input.className = 'bp-select';
    (options || []).forEach((opt) => {
      const o = document.createElement('option');
      o.value = typeof opt === 'string' ? opt : opt.value;
      o.textContent = typeof opt === 'string' ? opt : opt.label;
      input.appendChild(o);
    });
  } else if (type === 'textarea') {
    input = document.createElement('textarea');
    input.className = 'bp-textarea';
    input.placeholder = placeholder;
  } else {
    input = document.createElement('input');
    input.className = 'bp-input';
    input.type = type;
    input.placeholder = placeholder;
  }
  input.id = id;
  if (value) input.value = value;

  wrap.append(lbl, input);
  if (hint) {
    const h = document.createElement('p');
    h.className = 'bp-field__hint';
    h.textContent = hint;
    wrap.appendChild(h);
  }

  return { el: wrap, input };
}

export function createModal({ title, content, actions = [] } = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop';
  backdrop.hidden = true;

  const dialog = document.createElement('div');
  dialog.className = 'bp-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');

  const head = document.createElement('div');
  head.className = 'bp-modal__head';

  const h = document.createElement('h2');
  h.className = 'bp-modal__title';
  h.textContent = title || '';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'bp-modal__close';
  closeBtn.setAttribute('aria-label', 'Close dialog');
  closeBtn.textContent = '×';

  head.append(h, closeBtn);
  dialog.appendChild(head);

  if (typeof content === 'string') {
    const p = document.createElement('p');
    p.textContent = content;
    dialog.appendChild(p);
  } else if (content) {
    dialog.appendChild(content);
  }

  if (actions.length > 0) {
    const row = document.createElement('div');
    row.className = 'bp-hero__actions';
    actions.forEach((a) => row.appendChild(createButton(a)));
    dialog.appendChild(row);
  }

  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);

  function close() {
    backdrop.hidden = true;
  }

  function open() {
    backdrop.hidden = false;
    closeBtn.focus();
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) close();
  });

  return { open, close, el: backdrop };
}

export function createStepStrip(steps, activeIndex = 0) {
  const wrap = document.createElement('div');
  wrap.className = 'bp-step-strip';
  steps.forEach((step, idx) => {
    const label = typeof step === 'string' ? step : step.label;
    const locked = typeof step === 'object' && Boolean(step.locked);
    const item = document.createElement('div');
    item.className = `bp-step-pill${idx === activeIndex ? ' is-active' : ''}`;
    if (locked) {
      item.style.opacity = '0.65';
      item.setAttribute('aria-disabled', 'true');
    }
    const num = document.createElement('span');
    num.className = 'bp-step-pill__num';
    num.textContent = String(idx + 1);
    const text = document.createElement('span');
    text.style.flex = '1 1 auto';
    text.textContent = label;
    item.append(num, text);
    if (locked) {
      const lockEl = document.createElement('span');
      lockEl.style.width = '1rem';
      lockEl.style.height = '1rem';
      lockEl.style.flexShrink = '0';
      lockEl.innerHTML = ICONS.lock;
      item.appendChild(lockEl);
    }
    wrap.appendChild(item);
  });
  return wrap;
}

export function createChoiceRow({ icon, title, desc, badge = '', href = '#', external = false } = {}) {
  const a = document.createElement('a');
  a.className = 'bp-choice-row';
  a.href = href;
  if (external) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }

  const iconBox = document.createElement('span');
  iconBox.className = 'bp-choice-row__icon';
  iconBox.innerHTML = icon || ICONS.blood;

  const body = document.createElement('div');
  body.className = 'bp-choice-row__body';

  const head = document.createElement('div');
  head.className = 'bp-choice-row__head';

  const titleWrap = document.createElement('div');
  titleWrap.style.display = 'flex';
  titleWrap.style.alignItems = 'center';
  titleWrap.style.gap = '0.5rem';
  titleWrap.style.flexWrap = 'wrap';

  const h = document.createElement('h2');
  h.className = 'bp-choice-row__title';
  h.textContent = title;
  titleWrap.appendChild(h);
  if (badge) titleWrap.appendChild(createBadge(badge, 'primary'));

  const chev = document.createElement('span');
  chev.style.width = '1.25rem';
  chev.style.height = '1.25rem';
  chev.style.color = 'var(--neutral-text)';
  chev.innerHTML = ICONS.chevronRight;

  head.append(titleWrap, chev);

  const p = document.createElement('p');
  p.className = 'bp-choice-row__desc';
  p.textContent = desc;

  body.append(head, p);
  a.append(iconBox, body);
  return a;
}

export function createRichCard({ title, body, badges = [], actions = [] } = {}) {
  const card = document.createElement('article');
  card.className = 'bp-card bp-card--stack';

  if (badges.length > 0) {
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    badges.forEach((b) => meta.appendChild(createBadge(b.text, b.variant)));
    card.appendChild(meta);
  }

  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.textContent = title || '';
  card.appendChild(h);

  if (body) {
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = body;
    card.appendChild(p);
  }

  if (actions.length > 0) {
    const row = document.createElement('div');
    row.className = 'bp-card__actions';
    actions.forEach((a) => row.appendChild(createButton(a)));
    card.appendChild(row);
  }

  return card;
}

export function createNumberedAccordion(items = []) {
  const stack = document.createElement('div');
  stack.className = 'bp-accordion-list';

  items.forEach((sec, idx) => {
    const details = document.createElement('details');
    details.className = 'bp-card bp-accordion';
    if (idx === 0) details.open = true;

    const summary = document.createElement('summary');
    summary.className = 'bp-accordion__summary';

    const num = document.createElement('span');
    num.className = 'bp-accordion__num';
    num.setAttribute('aria-hidden', 'true');
    num.textContent = String(idx + 1);

    const title = document.createElement('span');
    title.className = 'bp-accordion__title';
    title.textContent = sec.title || '';

    const chev = document.createElement('span');
    chev.className = 'bp-accordion__chev';
    chev.setAttribute('aria-hidden', 'true');
    chev.textContent = '▾';

    summary.append(num, title, chev);

    const p = document.createElement('p');
    p.className = 'bp-card__body bp-accordion__body';
    p.textContent = sec.body || '';

    details.append(summary, p);
    stack.appendChild(details);
  });

  return stack;
}
