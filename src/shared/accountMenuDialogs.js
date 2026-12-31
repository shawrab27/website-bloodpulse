/**
 * R17 Account Menu & TS01 Text Size Dialogs (Release 1: UI preview & local prefs only, no live auth):
 *   - openSettingsModal(): Panel Guest / Signed-In preview, TS01 Text size (90%–130% + Aa preview + Reset),
 *     Language selector (EN / BN live toggle), Appearance theme (Light / Dark / System),
 *     Privacy/Terms/Safety links, Create New Account, Delete Account Dialog, Logout Dialog.
 *   - openDeleteAccountDialog(): Stitch r17-delete warning modal (preview only — deletes nothing).
 *   - openLogoutDialog(): Stitch r17-logout confirmation modal (preview only).
 * Zero user data enters innerHTML. Escape closes cleanly & restores focus.
 */
import { ROUTES } from '../config/links.js';
import { DEMO_MODE, DEMO_PROFILE_DATA } from '../demo/demoData.js';
import { getLang, setLang } from './i18n.js';
import { getTheme, setTheme } from './theme.js';
import { createButton } from './Button.js';
import { createBadge, createCallout } from './ui.js';

const TEXT_SIZES = [90, 100, 110, 120, 130];

function getStoredScale() {
  try {
    const v = Number(localStorage.getItem('bp-text-size') || '100');
    return TEXT_SIZES.includes(v) ? v : 100;
  } catch {
    return 100;
  }
}

function applyScale(pct) {
  document.documentElement.style.fontSize = `${pct}%`;
  try { localStorage.setItem('bp-text-size', String(pct)); } catch {}
  const rangeEl = document.getElementById('bp-textsize-range');
  if (rangeEl) {
    rangeEl.value = String(pct);
    rangeEl.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function makeModalShell(ariaLabel, bn, onClose, extraClass = '') {
  const prev = document.activeElement;
  document.querySelector('.bp-r17-backdrop')?.remove();

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop bp-r17-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', ariaLabel);

  const panel = document.createElement('div');
  panel.className = `bp-modal bp-r17-modal ${extraClass}`.trim();

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';

  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (onClose) onClose();
    if (prev && typeof prev.focus === 'function') prev.focus();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  panel.appendChild(closeX);
  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);
  return { panel, close, closeX };
}

export function openDeleteAccountDialog(onDone) {
  const bn = getLang() === 'bn';
  const { panel, close, closeX } = makeModalShell(bn ? 'অ্যাকাউন্ট মুছুন' : 'Delete Account?', bn, onDone, 'bp-r17-confirm');

  const warn = createBadge(bn ? 'স্থায়ী পদক্ষেপ' : 'Irreversible action', 'warn');
  warn.style.alignSelf = 'center';

  const h = document.createElement('h2');
  h.className = 'bp-r16-title';
  h.style.textAlign = 'center';
  h.textContent = bn ? 'অ্যাকাউন্ট মুছে ফেলবেন?' : 'Delete Account?';

  const p = document.createElement('p');
  p.className = 'bp-r16-sub';
  p.style.textAlign = 'center';
  p.textContent = bn
    ? 'আপনি কি নিশ্চিত? আপনার সব রক্তদানের রেকর্ড ও ব্যাজ স্থায়ীভাবে মুছে যাবে। (এটি শুধু UI প্রিভিউ — কোনো অ্যাকাউন্ট মোছা হবে না।)'
    : 'Are you sure you want to delete your account? All donation records, saved certificates and rankings would be permanently erased. (UI preview only — nothing is deleted.)';

  panel.append(warn, h, p);

  if (DEMO_MODE && DEMO_PROFILE_DATA) {
    const stats = document.createElement('div');
    stats.className = 'bp-r17-stats-row';
    [
      [String(DEMO_PROFILE_DATA.units), bn ? 'রক্তদান' : 'Donations'],
      [String(DEMO_PROFILE_DATA.units * 3), bn ? 'জীবন রক্ষা' : 'Lives Saved'],
      [DEMO_PROFILE_DATA.blood, bn ? 'রক্তের গ্রুপ' : 'Blood group'],
    ].forEach(([num, lbl]) => {
      const box = document.createElement('div');
      box.className = 'bp-r17-stat';
      const n = document.createElement('strong');
      n.textContent = num;
      const l = document.createElement('span');
      l.textContent = lbl;
      box.append(n, l);
      stats.appendChild(box);
    });
    panel.appendChild(stats);
  }

  const out = document.createElement('div');
  const acts = document.createElement('div');
  acts.className = 'bp-r17-dialog-acts';
  acts.append(
    createButton({ label: bn ? 'বাতিল' : 'Cancel', variant: 'secondary', onClick: close }),
    createButton({
      label: bn ? 'হ্যাঁ, মুছুন (প্রিভিউ)' : 'Yes, Delete (preview)',
      variant: 'primary',
      onClick: () => {
        out.innerHTML = '';
        out.appendChild(createCallout({
          variant: 'info',
          title: bn ? 'প্রিভিউ মোড — কোনো ডেটা মোছা হয়নি' : 'Preview only — nothing deleted',
          text: bn ? 'আসল অ্যাকাউন্ট মোছার সুবিধা BloodPulse অ্যাপের ভেতর থাকে।' : 'Account deletion happens inside the BloodPulse app.',
        }));
      },
    })
  );
  panel.append(out, acts);
  closeX.focus();
}

export function openLogoutDialog(onDone) {
  const bn = getLang() === 'bn';
  const { panel, close, closeX } = makeModalShell(bn ? 'লগ আউট?' : 'Log out?', bn, onDone, 'bp-r17-confirm');

  const h = document.createElement('h2');
  h.className = 'bp-r16-title';
  h.style.textAlign = 'center';
  h.textContent = bn ? 'লগ আউট করবেন?' : 'Log out?';

  const p = document.createElement('p');
  p.className = 'bp-r16-sub';
  p.style.textAlign = 'center';
  p.textContent = bn
    ? 'আপনি যেকোনো সময় আবার সাইন ইন করে জরুরি রক্তের অনুরোধে সাড়া দিতে পারবেন। (UI প্রিভিউ)'
    : 'Are you sure you want to log out? You can sign back in anytime to respond to urgent blood requests in your area.';

  const out = document.createElement('div');
  const acts = document.createElement('div');
  acts.className = 'bp-r17-dialog-acts';
  acts.append(
    createButton({ label: bn ? 'বাতিল' : 'Cancel', variant: 'secondary', onClick: close }),
    createButton({
      label: bn ? 'লগ আউট' : 'Log out',
      variant: 'primary',
      onClick: () => {
        out.innerHTML = '';
        out.appendChild(createCallout({
          variant: 'info',
          title: bn ? 'প্রিভিউ: আপনি লগ আউট করেছেন' : 'Preview: signed out',
          text: bn ? 'Release 1 ওয়েবসাইটে কোনো লাইভ সেশন নেই।' : 'There is no live session on the Release 1 website.',
        }));
      },
    })
  );
  panel.append(h, p, out, acts);
  closeX.focus();
}

export function openSettingsModal(triggerEl = null, initialTab = 'settings') {
  const bn = getLang() === 'bn';
  let tab = ['settings', 'language', 'textsize'].includes(initialTab) ? initialTab : 'settings';
  const { panel, close, closeX } = makeModalShell(bn ? 'সেটিংস ও অ্যাকাউন্ট' : 'Settings & Account', bn, () => {
    if (triggerEl && typeof triggerEl.focus === 'function') triggerEl.focus();
  });

  const head = document.createElement('div');
  head.className = 'bp-r16-head';
  const h = document.createElement('h2');
  h.className = 'bp-r16-title';
  h.textContent = bn ? 'সেটিংস ও অ্যাকাউন্ট' : 'Settings & Account';
  const sub = document.createElement('p');
  sub.className = 'bp-r16-sub';
  sub.textContent = bn
    ? 'লেখার আকার, ভাষা, থিম, গোপনীয়তা ও অ্যাকাউন্ট প্রিভিউ।'
    : 'Text size, language, theme, privacy policy, and account security.';
  head.append(h, sub);

  // Switcher tabs (Settings / Language / Text size)
  const sw = document.createElement('div');
  sw.className = 'bp-r16-switcher';
  sw.style.paddingRight = '0';
  const swMap = new Map();
  [
    ['settings', bn ? 'সেটিংস' : 'Settings'],
    ['textsize', bn ? 'লেখার আকার' : 'Text size'],
    ['language', bn ? 'ভাষা' : 'Language'],
  ].forEach(([id, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bp-r16-sw-btn';
    b.textContent = lbl;
    b.addEventListener('click', () => { tab = id; paint(); });
    swMap.set(id, b);
    sw.appendChild(b);
  });

  const host = document.createElement('div');
  host.className = 'bp-r16-body';

  function paintSettings() {
    // Profile preview strip (DEMO_MODE sample vs Guest)
    const idStrip = document.createElement('div');
    idStrip.className = 'bp-r17-id-strip';
    const av = document.createElement('span');
    av.className = 'bp-r17-avatar';
    av.textContent = DEMO_MODE && DEMO_PROFILE_DATA ? 'AH' : 'G';
    const info = document.createElement('div');
    const nm = document.createElement('strong');
    nm.textContent = DEMO_MODE && DEMO_PROFILE_DATA ? DEMO_PROFILE_DATA.name : (bn ? 'গেস্ট ভিজিটর' : 'Guest visitor');
    const mt = document.createElement('span');
    mt.className = 'bp-pr-muted';
    mt.style.display = 'block';
    mt.textContent = DEMO_MODE && DEMO_PROFILE_DATA
      ? `${bn ? 'রক্তদাতা' : 'Blood Donor'} · ${DEMO_PROFILE_DATA.blood} · ${DEMO_PROFILE_DATA.units} ${bn ? 'দান (নমুনা)' : 'Donated (Sample)'}`
      : (bn ? 'রিলিজ ১ · সাইন-ইন ছাড়াই ব্রাউজ করছেন' : 'Browsing without sign-in');
    info.append(nm, mt);
    idStrip.append(av, info);

    // Quick appearance theme switcher
    const themeRow = document.createElement('div');
    themeRow.className = 'bp-r17-row';
    const tl = document.createElement('strong');
    tl.textContent = bn ? 'থিম' : 'Appearance';
    const tBtns = document.createElement('div');
    tBtns.style.display = 'flex';
    tBtns.style.gap = '6px';
    const curTheme = getTheme();
    ['light', 'dark'].forEach((th) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bp-r16-sw-btn${curTheme === th ? ' is-active' : ''}`;
      b.textContent = th === 'light' ? (bn ? 'হালকা' : 'Light') : (bn ? 'ডার্ক' : 'Dark');
      b.addEventListener('click', () => {
        setTheme(th);
        paint();
      });
      tBtns.appendChild(b);
    });
    themeRow.append(tl, tBtns);

    // Settings action list
    const list = document.createElement('div');
    list.className = 'bp-r17-list';
    const items = [
      { title: bn ? 'লেখার আকার (৯০%–১৩০%)' : 'Text size (90%–130%)', meta: `${getStoredScale()}%`, onClick: () => { tab = 'textsize'; paint(); } },
      { title: bn ? 'ভাষা (EN / বাংলা)' : 'Language', meta: bn ? 'বাংলা (BD)' : 'English (US)', onClick: () => { tab = 'language'; paint(); } },
      { title: bn ? 'গোপনীয়তা নীতি' : 'Privacy Policy', meta: bn ? 'সুরক্ষা ও নীতি' : 'Terms, security & blood safety', href: ROUTES.privacy },
      { title: bn ? 'শর্তাবলি' : 'Terms of Service', meta: bn ? 'ব্যবহারের নিয়ম' : 'Platform guidelines', href: ROUTES.terms },
      { title: bn ? 'নিরাপত্তা নির্দেশিকা' : 'Safety & Help', meta: bn ? 'জরুরি তথ্য' : 'Scam prevention & 999', href: ROUTES.safety },
      { title: bn ? 'নতুন অ্যাকাউন্ট তৈরি করুন' : 'Create New Account', meta: bn ? 'রক্তদাতা নিবন্ধন' : 'Open registration form', href: './give.html' },
      { title: bn ? 'অ্যাকাউন্ট মুছুন' : 'Delete Account', meta: bn ? 'প্রিভিউ ডায়ালগ' : 'Irreversible action dialog', danger: true, onClick: () => openDeleteAccountDialog() },
      { title: bn ? 'লগ আউট' : 'Log out', meta: bn ? 'প্রিভিউ ডায়ালগ' : 'Sign-out confirmation dialog', onClick: () => openLogoutDialog() },
    ];
    items.forEach((it) => {
      const el = document.createElement(it.href ? 'a' : 'button');
      if (it.href) el.href = it.href;
      else el.type = 'button';
      el.className = `bp-r17-item${it.danger ? ' is-danger' : ''}`;
      const left = document.createElement('span');
      left.className = 'bp-r17-item__copy';
      const tt = document.createElement('strong');
      tt.textContent = it.title;
      const mt2 = document.createElement('span');
      mt2.className = 'bp-pr-muted';
      mt2.textContent = it.meta;
      left.append(tt, mt2);
      const arrow = document.createElement('span');
      arrow.className = 'bp-pr-muted';
      arrow.textContent = '›';
      el.append(left, arrow);
      if (it.onClick) el.addEventListener('click', it.onClick);
      list.appendChild(el);
    });

    host.append(idStrip, themeRow, list);
  }

  function paintTextSize() {
    let cur = getStoredScale();
    const wrap = document.createElement('div');
    wrap.className = 'bp-r16-stack';

    const desc = document.createElement('p');
    desc.className = 'bp-r16-sub';
    desc.textContent = bn
      ? 'সহজে পড়ার জন্য লেখা ছোট বা বড় করুন। পুরো সাইটে সাথে সাথে কার্যকর হবে।'
      : 'Make text smaller or bigger across the entire website immediately.';

    const pills = document.createElement('div');
    pills.className = 'bp-r17-ts-pills';

    const preview = document.createElement('div');
    preview.className = 'bp-r17-ts-preview';
    const aa = document.createElement('span');
    aa.className = 'bp-r17-ts-aa';
    aa.textContent = 'Aa';
    const sample = document.createElement('p');
    sample.style.margin = '0';
    sample.textContent = bn ? 'আজ আপনার দান, আজ ওদের প্রাণ।' : 'You give today, They live today';
    preview.append(aa, sample);

    const btns = [];
    function refresh() {
      btns.forEach(([v, b]) => b.classList.toggle('is-active', v === cur));
      sample.style.fontSize = `${cur / 100}rem`;
      aa.style.fontSize = `${1.75 * (cur / 100)}rem`;
    }
    TEXT_SIZES.forEach((pct) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bp-r17-ts-pill';
      b.textContent = `${pct}%`;
      b.addEventListener('click', () => {
        cur = pct;
        applyScale(pct);
        refresh();
      });
      btns.push([pct, b]);
      pills.appendChild(b);
    });
    refresh();

    const resetBtn = createButton({
      label: bn ? '১০০%-এ রিসেট করুন' : 'Reset to 100%',
      variant: 'secondary',
      onClick: () => {
        cur = 100;
        applyScale(100);
        refresh();
      },
    });
    resetBtn.style.alignSelf = 'flex-start';

    wrap.append(desc, pills, preview, resetBtn);
    host.appendChild(wrap);
  }

  function paintLanguage() {
    let selected = getLang();
    const wrap = document.createElement('div');
    wrap.className = 'bp-r16-stack';

    const opts = [
      { id: 'en', title: 'English', sub: 'English (US)' },
      { id: 'bn', title: 'Bangla (বাংলা)', sub: 'Bangladesh' },
    ];
    const cards = [];
    opts.forEach((o) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bp-r17-lang-card${selected === o.id ? ' is-active' : ''}`;
      const left = document.createElement('span');
      left.style.textAlign = 'left';
      const t1 = document.createElement('strong');
      t1.style.display = 'block';
      t1.textContent = o.title;
      const t2 = document.createElement('span');
      t2.className = 'bp-pr-muted';
      t2.textContent = o.sub;
      left.append(t1, t2);
      const dot = document.createElement('span');
      dot.className = 'bp-r17-radio';
      dot.textContent = selected === o.id ? '✓' : '';
      b.append(left, dot);
      b.addEventListener('click', () => {
        selected = o.id;
        cards.forEach(([id, el, d]) => {
          el.classList.toggle('is-active', id === selected);
          d.textContent = id === selected ? '✓' : '';
        });
      });
      cards.push([o.id, b, dot]);
      wrap.appendChild(b);
    });

    const saveBtn = createButton({
      label: bn ? 'ভাষা সংরক্ষণ করুন' : 'Save language',
      variant: 'primary',
      onClick: () => {
        setLang(selected);
        close();
      },
    });
    saveBtn.style.width = '100%';
    wrap.appendChild(saveBtn);
    host.appendChild(wrap);
  }

  function paint() {
    swMap.forEach((b, id) => b.classList.toggle('is-active', id === tab));
    host.innerHTML = '';
    if (tab === 'textsize') paintTextSize();
    else if (tab === 'language') paintLanguage();
    else paintSettings();
  }

  paint();
  panel.append(head, sw, host);
  closeX.focus();
}
