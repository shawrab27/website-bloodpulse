/**
 * TopBar expanding search (G12 / Search spec).
 * One icon with reserved space; expands to a bar (full width on phone); Esc/outside click closes.
 * Searches donors (area, district, division, campus, blood group — NEVER person name, phone, email),
 * areas (typo-tolerant EN/BN), and clubs via existing public APIs only.
 * All API text rendered strictly via textContent (never innerHTML).
 */
import { DISTRICTS } from '../config/districts.js';
import { getLocalClubs, searchPublicDonors } from './api.js';
import { fuzzyMatchDistricts } from './fuzzyMatch.js';
import { getLang } from './i18n.js';
import { ICONS } from './icons.js';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const DIVISIONS = ['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];

function extractBloodGroup(q) {
  const m = q.toUpperCase().match(/\b(AB|A|B|O)[+-]\b/);
  return m ? m[0] : '';
}

function makeSkeletonRows() {
  const wrap = document.createElement('div');
  wrap.className = 'bp-search-skeletons';
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('div');
    s.className = 'bp-skeleton bp-skeleton--row';
    wrap.appendChild(s);
  }
  return wrap;
}

export function createTopSearch() {
  const wrap = document.createElement('div');
  wrap.className = 'bp-topsearch';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'bp-icon-btn bp-topsearch__trigger';
  toggleBtn.setAttribute('aria-expanded', 'false');
  toggleBtn.setAttribute('aria-controls', 'bp-topsearch-panel');
  toggleBtn.innerHTML = ICONS.search || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

  const panel = document.createElement('div');
  panel.id = 'bp-topsearch-panel';
  panel.className = 'bp-topsearch__panel';
  panel.setAttribute('role', 'search');
  panel.hidden = true;

  const inputRow = document.createElement('div');
  inputRow.className = 'bp-topsearch__row';

  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'bp-topsearch__input';
  input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Search donors, areas, or clubs');

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'bp-topsearch__close';
  closeBtn.textContent = '×';

  inputRow.append(input, closeBtn);

  const results = document.createElement('div');
  results.className = 'bp-topsearch__results';
  results.setAttribute('aria-live', 'polite');

  panel.append(inputRow, results);
  wrap.append(toggleBtn, panel);

  let reqId = 0;
  let clubsCache = null;

  function syncLabels() {
    const bn = getLang() === 'bn';
    toggleBtn.setAttribute('aria-label', bn ? 'খুঁজুন' : 'Search');
    input.placeholder = bn ? 'জেলা, বিভাগ, রক্তের গ্রুপ (O+), ক্লাব…' : 'District, division, blood group (O+), club…';
    closeBtn.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close search');
  }
  syncLabels();

  function addSection(title, items) {
    if (items.length === 0) return;
    const sec = document.createElement('div');
    sec.className = 'bp-topsearch__group';
    const h = document.createElement('p');
    h.className = 'bp-topsearch__heading';
    h.textContent = title;
    sec.appendChild(h);

    items.forEach(({ label, sub, href }) => {
      const a = document.createElement('a');
      a.className = 'bp-topsearch__item';
      a.href = href;
      const t = document.createElement('span');
      t.className = 'bp-topsearch__item-title';
      t.textContent = label;
      a.appendChild(t);
      if (sub) {
        const s = document.createElement('small');
        s.className = 'bp-topsearch__item-sub';
        s.textContent = sub;
        a.appendChild(s);
      }
      sec.appendChild(a);
    });
    results.appendChild(sec);
  }

  async function runSearch() {
    const bn = getLang() === 'bn';
    const q = input.value.trim();
    const myId = ++reqId;
    results.innerHTML = '';

    if (!q) {
      const hint = document.createElement('p');
      hint.className = 'bp-topsearch__hint';
      hint.textContent = bn
        ? 'এলাকা, জেলা, বিভাগ, ক্যাম্পাস, রক্তের গ্রুপ বা ক্লাব খুঁজুন (নাম/ফোন/ইমেইল নয়)।'
        : 'Search by area, district, division, campus, blood group, or club (never name, phone, or email).';
      results.appendChild(hint);
      return;
    }

    results.appendChild(makeSkeletonRows());

    const bg = extractBloodGroup(q);
    const qLow = q.toLowerCase();
    const matchedDists = fuzzyMatchDistricts(q, DISTRICTS).slice(0, 4);
    const matchedDiv = DIVISIONS.find((d) => d.toLowerCase() === qLow || qLow.includes(d.toLowerCase()));

    try {
      const [donorRes, clubRes] = await Promise.all([
        bg || matchedDists.length > 0 || matchedDiv
          ? searchPublicDonors({
              bloodGroup: bg,
              district: matchedDists[0]?.nameEn || '',
              division: matchedDiv || '',
              limit: 4,
            })
          : Promise.resolve({ ok: true, data: { total: 0, results: [] } }),
        clubsCache ? Promise.resolve({ ok: true, data: clubsCache }) : getLocalClubs(),
      ]);

      if (myId !== reqId) return;
      results.innerHTML = '';

      if (clubRes.ok) clubsCache = clubRes.data;

      if (!donorRes.ok && !clubRes.ok) {
        const err = document.createElement('p');
        err.className = 'bp-topsearch__hint';
        err.textContent = bn ? 'এই মুহূর্তে খোঁজা যায়নি। আবার চেষ্টা করুন।' : 'Could not search right now. Please try again.';
        results.appendChild(err);
        return;
      }

      const areaItems = matchedDists.map((d) => ({
        label: bn && d.nameBn ? d.nameBn : d.nameEn,
        sub: `${d.division}`,
        href: `./near-you.html?district=${encodeURIComponent(d.id)}#donors`,
      }));

      // If user typed a blood group only
      const donorItems = [];
      if (donorRes.ok && donorRes.data.total > 0) {
        const targetDist = matchedDists[0];
        donorItems.push({
          label: bn
            ? `${donorRes.data.total} জন সক্রিয় রক্তদাতা পাওয়া গেছে${bg ? ` (${bg})` : ''}`
            : `${donorRes.data.total} available ${donorRes.data.total === 1 ? 'donor' : 'donors'}${bg ? ` (${bg})` : ''}`,
          sub: targetDist ? (bn && targetDist.nameBn ? targetDist.nameBn : targetDist.nameEn) : (matchedDiv || (bn ? 'কাছাকাছি দেখুন' : 'View in Near You')),
          href: targetDist
            ? `./near-you.html?district=${encodeURIComponent(targetDist.id)}#donors`
            : './near-you.html#donors',
        });
      }

      // Clubs matched by district or club name (never personal info)
      const clubItems = (clubRes.ok ? clubRes.data : [])
        .filter((c) => {
          const n = (c.name || '').toLowerCase();
          const d = (c.district || '').toLowerCase();
          return n.includes(qLow) || d.includes(qLow) || (matchedDists[0] && d === matchedDists[0].nameEn.toLowerCase());
        })
        .slice(0, 4)
        .map((c) => ({
          label: c.name,
          sub: c.district || (bn ? 'স্থানীয় ক্লাব' : 'Local club'),
          href: './near-you.html#communities',
        }));

      addSection(bn ? 'রক্তদাতা' : 'Donors', donorItems);
      addSection(bn ? 'এলাকা / জেলা' : 'Areas & districts', areaItems);
      addSection(bn ? 'ক্লাব' : 'Clubs', clubItems);

      if (results.childElementCount === 0) {
        const empty = document.createElement('p');
        empty.className = 'bp-topsearch__hint';
        empty.textContent = bn ? 'কোনো মিল পাওয়া যায়নি। জেলা বা রক্তের গ্রুপ দিয়ে খুঁজুন।' : 'No matches found. Try a district, division, or blood group.';
        results.appendChild(empty);
      }
    } catch {
      if (myId !== reqId) return;
      results.innerHTML = '';
      const err = document.createElement('p');
      err.className = 'bp-topsearch__hint';
      err.textContent = bn ? 'সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।' : 'Connection issue. Please try again.';
      results.appendChild(err);
    }
  }

  let debounce = 0;
  input.addEventListener('input', () => {
    clearTimeout(debounce);
    debounce = setTimeout(runSearch, 200);
  });

  function setOpen(open) {
    panel.hidden = !open;
    wrap.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      input.focus();
      runSearch();
    }
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(panel.hidden);
  });
  closeBtn.addEventListener('click', () => {
    setOpen(false);
    toggleBtn.focus();
  });
  document.addEventListener('click', (e) => {
    if (!panel.hidden && !wrap.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  return { el: wrap, syncLabels };
}
