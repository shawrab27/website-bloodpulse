/**
 * R01 Home — Become a Donor Modal (matches Stitch Desktop reference exactly).
 * 3 selectable cards: Normal donor (default selected crimson), Thalassemia donor, Dengue donor.
 */
import { ICONS } from './icons.js';
import { getLang } from './i18n.js';
import { createButton } from './Button.js';

export function openBecomeDonorModal(triggerEl = null) {
  const existing = document.querySelector('.bp-bd-backdrop');
  if (existing) existing.remove();
  const bn = getLang() === 'bn';

  let selected = 'normal';

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-bd-backdrop';

  const dialog = document.createElement('div');
  dialog.className = 'bp-bd-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'bp-bd-title');

  // Header
  const head = document.createElement('div');
  head.className = 'bp-bd-head';
  const headText = document.createElement('div');
  const h = document.createElement('h2');
  h.id = 'bp-bd-title';
  h.className = 'bp-bd-title';
  h.textContent = bn ? 'রক্তদাতা হোন' : 'Become a donor';
  const sub = document.createElement('p');
  sub.className = 'bp-bd-sub';
  sub.textContent = bn ? 'কীভাবে সাহায্য করতে চান বেছে নিন' : 'Choose how you want to help';
  headText.append(h, sub);

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-bd-close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';
  head.append(headText, closeX);

  // 3 selectable cards
  const cards = [
    {
      id: 'normal',
      href: './give.html',
      icon: ICONS.heart,
      title: bn ? 'সাধারণ রক্তদাতা' : 'Normal donor',
      desc: bn
        ? 'প্রতি ৯০ দিন পর একবার পূর্ণ রক্তদান করুন যখন কাছের কোনো হাসপাতালে প্রয়োজন হয়।'
        : 'Donate whole blood once every 90 days when a hospital near you needs help.',
    },
    {
      id: 'thalassemia',
      href: './thalassemia.html',
      icon: ICONS.nearYou,
      title: bn ? 'থ্যালাসেমিয়া রক্তদাতা' : 'Thalassemia donor',
      desc: bn
        ? '৬–৮ জন রক্তদাতার সার্কেলে যুক্ত হোন যারা নিয়মিত একজন রোগীর পাশে থাকেন।'
        : 'Join a circle of 6–8 donors taking turns for one patient who needs regular transfusions.',
    },
    {
      id: 'dengue',
      href: './dengue.html',
      icon: ICONS.blood,
      badge: bn ? 'শুধু প্লাটিলেট' : 'Platelets only',
      title: bn ? 'ডেঙ্গু রক্তদাতা' : 'Dengue donor',
      desc: bn
        ? 'ডেঙ্গু রোগীদের নিরাপদ সুস্থতায় অ্যাফেরেসিসের মাধ্যমে প্লাটিলেট দান করুন।'
        : 'Donate platelets through apheresis to help dengue patients recover safely.',
    },
  ];

  const grid = document.createElement('div');
  grid.className = 'bp-bd-grid';

  const cardEls = cards.map((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bp-bd-card';
    btn.setAttribute('aria-pressed', String(c.id === selected));

    const topRow = document.createElement('div');
    topRow.className = 'bp-bd-card__top';
    const iconBox = document.createElement('span');
    iconBox.className = 'bp-bd-card__icon';
    iconBox.innerHTML = c.icon;
    topRow.appendChild(iconBox);

    if (c.badge) {
      const badge = document.createElement('span');
      badge.className = 'bp-bd-card__badge';
      badge.textContent = c.badge;
      topRow.appendChild(badge);
    }

    const mark = document.createElement('span');
    mark.className = 'bp-bd-card__mark';
    mark.setAttribute('aria-hidden', 'true');
    topRow.appendChild(mark);

    const ttl = document.createElement('h3');
    ttl.className = 'bp-bd-card__title';
    ttl.textContent = c.title;

    const desc = document.createElement('p');
    desc.className = 'bp-bd-card__desc';
    desc.textContent = c.desc;

    btn.append(topRow, ttl, desc);
    btn.addEventListener('click', () => {
      selected = c.id;
      syncSelected();
    });
    grid.appendChild(btn);
    return { id: c.id, href: c.href, el: btn, mark };
  });

  function syncSelected() {
    cardEls.forEach((item) => {
      const active = item.id === selected;
      item.el.classList.toggle('is-selected', active);
      item.el.setAttribute('aria-pressed', String(active));
      item.mark.innerHTML = active
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';
    });
  }
  syncSelected();

  // Footer row: Continue CTA right-aligned + voluntary note below
  const ctaRow = document.createElement('div');
  ctaRow.className = 'bp-bd-cta-row';
  const contBtn = createButton({
    label: bn ? 'এগিয়ে যান' : 'Continue',
    variant: 'primary',
    onClick: () => {
      const target = cardEls.find((x) => x.id === selected);
      if (target && target.href) location.href = target.href;
    },
  });
  ctaRow.appendChild(contBtn);

  const footNote = document.createElement('p');
  footNote.className = 'bp-bd-note';
  footNote.textContent = bn
    ? 'BloodPulse-এ সকল রক্তদান সম্পূর্ণ স্বেচ্ছায় ও বিনামূল্যে।'
    : 'All donations on BloodPulse are strictly voluntary and free.';

  dialog.append(head, grid, ctaRow, footNote);
  backdrop.appendChild(dialog);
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
