/**
 * Dedicated R11 Near You Stitch sub-views (rendered via near-you.html?view=<id>):
 *  - ?view=search          Find a donor near you (search bar, fuzzy hint, filters, Request to All, Empty state)
 *  - ?view=results         Donor results (Active / Passive legend + donor cards)
 *  - ?view=campus          Campus Search (School / College / University + 8 department drilldown cards)
 *  - ?view=clubs           Clubs & Communities (National / Local / Campus, Organizations & Medical Partners)
 *  - ?view=club-detail&id= Club Details (Club photo frame, About Us, 4 stat tiles, Executive Committee)
 *  - ?view=local           Local Communities (3-step Division -> District -> Upazila picker + 8 division cards)
 *  - ?view=local-donors    Local Clubs & Anonymous Donors in district + Become a Local Donor CTA
 * Demo entries are strictly behind DEMO_MODE. No user or API text ever enters innerHTML.
 */
import { ROUTES } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import {
  DEMO_MODE,
  DEMO_DONORS,
  DEMO_CLUBS,
  DEMO_CAMPUS_SCHOOLS,
  DEMO_NATIONAL_ORGS,
  DEMO_CLUB_DETAILS,
} from '../demo/demoData.js';
import { searchPublicDonors, getNationalCommunities, getLocalClubs } from '../shared/api.js';
import { fuzzyMatchDistricts } from '../shared/fuzzyMatch.js';
import { loadDistrictAreas } from '../shared/geoAreas.js';
import { openRequestPopup } from '../shared/requestPopup.js';
import { divisionLabel } from '../shared/i18nStep3.js';
import { buildCampaignHeroSvg } from './nearYouHeroArt.js';

const DIVISIONS = ['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];
const BLOOD_GROUPS = ['All', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ICONS = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  verified: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M12 2l2.4 2.1 3.1-.3 1.1 2.9 2.7 1.5-.8 3 .8 3-2.7 1.5-1.1 2.9-3.1-.3L12 22l-2.4-2.1-3.1.3-1.1-2.9-2.7-1.5.8-3-.8-3 2.7-1.5 1.1-2.9 3.1.3L12 2zm-1.1 13.4l5.2-5.2-1.4-1.4-3.8 3.8-1.9-1.9-1.4 1.4 3.3 3.3z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.8C12 2.8 5.5 10.6 5.5 15a6.5 6.5 0 0 0 13 0C18.5 10.6 12 2.8 12 2.8z"/></svg>',
  groups: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 4 5"/></svg>',
  school: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/></svg>',
  photo: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 15l-5-5-6 6"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  mega: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
};

function makeDropTitle(bn, plain, pre, post) {
  const h1 = document.createElement('h1');
  h1.className = 'bp-r11-hero__title bp-nyv-title';
  if (bn || !pre) {
    h1.textContent = plain;
    return h1;
  }
  h1.setAttribute('aria-label', `${pre}i${post}`);
  const s1 = document.createElement('span');
  s1.className = 'bp-r03-title-seg1';
  s1.textContent = pre;
  const di = document.createElement('span');
  di.className = 'bp-r03-drop-i';
  di.innerHTML =
    '<span class="bp-r03-drop-i__stem">i</span><svg viewBox="0 0 14 18" class="bp-r03-drop-i__drop" aria-hidden="true"><path d="M7 1 C7 1, 1.5 7.8, 1.5 11.5 C1.5 14.5, 3.9 16.8, 7 16.8 C10.1 16.8, 12.5 14.5, 12.5 11.5 C12.5 7.8, 7 1, 7 1 Z" fill="#C4001D"></path><path d="M4.2 11.6 C4.2 9.9, 5.1 8.1, 6.1 6.3" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" stroke-linecap="round"></path></svg>';
  const s2 = document.createElement('span');
  s2.className = 'bp-r03-title-seg2';
  s2.textContent = post;
  h1.append(s1, di, s2);
  return h1;
}

function makeSubHero({ bn, plain, pre, post, lead, crumbs, action, withArt = false }) {
  const hero = document.createElement('section');
  hero.className = `bp-r11-hero${withArt ? ' bp-nyv-hero-with-art' : ''}`;
  const inner = document.createElement('div');
  inner.className = 'bp-r11-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const back = document.createElement('a');
  back.className = 'bp-breadcrumb__back bp-r03-back';
  back.href = './near-you.html';
  back.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back to Near You');
  back.innerHTML = ICONS.back;

  const nav = document.createElement('nav');
  nav.className = 'bp-r03-crumb';
  nav.setAttribute('aria-label', 'Breadcrumb');
  crumbs.forEach((c, idx) => {
    if (idx > 0) {
      const s = document.createElement('span');
      s.className = 'bp-breadcrumb__sep';
      s.textContent = '/';
      nav.appendChild(s);
    }
    if (c.href) {
      const a = document.createElement('a');
      a.className = 'bp-breadcrumb__link';
      a.href = c.href;
      a.textContent = c.label;
      nav.appendChild(a);
    } else {
      const sp = document.createElement('span');
      sp.className = 'bp-breadcrumb__curr';
      sp.setAttribute('aria-current', 'page');
      sp.textContent = c.label;
      nav.appendChild(sp);
    }
  });
  crumbRow.append(back, nav);

  const row = document.createElement('div');
  row.className = `bp-r11-hero__row${withArt ? ' bp-nyv-hero-split' : ''}`;
  const copy = document.createElement('div');
  copy.className = 'bp-r11-hero__copy';
  copy.appendChild(makeDropTitle(bn, plain, pre, post));
  const p = document.createElement('p');
  p.className = 'bp-r11-hero__lead';
  p.textContent = lead;
  copy.appendChild(p);
  if (action && withArt) {
    const actWrap = document.createElement('div');
    actWrap.className = 'bp-nyv-hero-act';
    actWrap.appendChild(action);
    copy.appendChild(actWrap);
  }
  row.appendChild(copy);
  if (!withArt && action) row.appendChild(action);

  inner.append(crumbRow, row);
  hero.appendChild(inner);
  if (withArt) hero.appendChild(buildCampaignHeroSvg());
  return hero;
}

function buildDonorRowCard(d, bn) {
  const card = document.createElement('article');
  card.className = 'bp-nyv-donor-card';
  const left = document.createElement('div');
  left.className = 'bp-nyv-donor-left';
  const bg = document.createElement('span');
  bg.className = 'bp-nyv-blood-chip';
  bg.textContent = d.bloodGroup || d.blood_group || 'O+';
  const info = document.createElement('div');
  const nm = document.createElement('strong');
  nm.className = 'bp-nyv-card-title';
  nm.textContent = d.name || (bn ? 'স্বেচ্ছা রক্তদাতা' : 'Anonymous Donor');
  const loc = document.createElement('span');
  loc.className = 'bp-nyv-muted-row';
  loc.innerHTML = ICONS.pin;
  const lt = document.createElement('span');
  lt.textContent = d.district || (bn ? 'এলাকা গোপন' : 'District');
  loc.appendChild(lt);
  info.append(nm, loc);
  left.append(bg, info);

  const right = document.createElement('div');
  right.className = 'bp-nyv-donor-right';
  const isAvail = d.available !== false;
  const status = document.createElement('span');
  status.className = `bp-nyv-status${isAvail ? ' is-active' : ''}`;
  status.textContent = isAvail ? (bn ? 'সক্রিয়' : 'Active') : (bn ? 'বিরতিতে' : 'Passive');
  const reqBtn = document.createElement('button');
  reqBtn.type = 'button';
  reqBtn.className = 'bp-st-btn is-primary';
  reqBtn.textContent = bn ? 'অনুরোধ' : 'Request';
  reqBtn.addEventListener('click', () => openRequestPopup(reqBtn));
  right.append(status, reqBtn);

  card.append(left, right);
  return card;
}

export function renderNearYouSubView(main, view, lang) {
  const bn = lang === 'bn';
  const params = new URLSearchParams(window.location.search);
  document.body.classList.add('bp-page-r11');

  const body = document.createElement('div');
  body.className = 'bp-r11-body';

  // ===== 1. SEARCH (Exact Stitch R11 Visual — BLOOD CAMPAIGN hero + 3-col cards) =====
  if (view === 'search') {
    main.appendChild(
      makeSubHero({
        bn,
        plain: bn ? 'কাছাকাছি রক্তদাতা খুঁজুন' : 'Find a donor near you',
        pre: 'F',
        post: 'nd a donor near you',
        lead: bn ? 'আপনার সবচেয়ে কাছের রক্তদাতা খুঁজুন' : 'Search your nearest donor',
        crumbs: [
          { label: bn ? 'রক্ত' : 'Blood', href: ROUTES.home },
          { label: bn ? 'কাছাকাছি' : 'Near You', href: './near-you.html' },
          { label: bn ? 'অনুসন্ধান' : 'Search' },
        ],
        withArt: true,
      })
    );

    const searchCard = document.createElement('div');
    searchCard.className = 'bp-nyv-search-card';

    const form = document.createElement('form');
    form.className = 'bp-nyv-search-pill';
    const sIc = document.createElement('span');
    sIc.className = 'bp-nyv-search-ic';
    sIc.innerHTML = ICONS.search;
    const qIn = document.createElement('input');
    qIn.type = 'search';
    qIn.className = 'bp-st-search__input';
    qIn.placeholder = bn ? 'ক্যাম্পাস, জেলা বা এলাকা লিখুন…' : 'Search by Campus, District, or Location';
    qIn.value = DEMO_MODE ? 'Boust Saidpur' : '';
    const sBtn = document.createElement('button');
    sBtn.type = 'submit';
    sBtn.className = 'bp-r08-search__btn';
    sBtn.textContent = bn ? 'খুঁজুন' : 'Search';
    form.append(sIc, qIn, sBtn);

    const metaRow = document.createElement('div');
    metaRow.className = 'bp-nyv-search-meta';
    const hint = document.createElement('p');
    hint.className = 'bp-nyv-hint';
    const hintLink = document.createElement('a');
    hintLink.href = './near-you.html?view=campus&level=university';
    hintLink.className = 'bp-nyv-hint__link';
    hintLink.textContent = 'BAUST, Saidpur?';
    const hintLbl = document.createElement('span');
    hintLbl.textContent = bn ? 'আপনি কি খুঁজছেন: ' : 'Did you mean: ';
    hint.append(hintLbl, hintLink);
    if (!DEMO_MODE) hint.hidden = true;

    const filterPills = document.createElement('div');
    filterPills.className = 'bp-nyv-filter-pills';
    const CHEV_SVG = '<svg viewBox="0 0 12 8" width="11" height="7" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1.2 1.6L6 6.4l4.8-4.8"/></svg>';
    function makePillSelect(ariaLabel, options) {
      const wrap = document.createElement('div');
      wrap.className = 'bp-nyv-pill-dd';
      const face = document.createElement('span');
      face.className = 'bp-nyv-pill-dd__face';
      face.setAttribute('aria-hidden', 'true');
      const labelEl = document.createElement('span');
      labelEl.className = 'bp-nyv-pill-dd__label';
      const chev = document.createElement('span');
      chev.className = 'bp-nyv-pill-dd__chev';
      chev.innerHTML = CHEV_SVG;
      face.append(labelEl, chev);

      const sel = document.createElement('select');
      sel.className = 'bp-nyv-pill-dd__native';
      sel.setAttribute('aria-label', ariaLabel);
      options.forEach(({ value, label }) => {
        const o = document.createElement('option');
        o.value = value;
        o.textContent = label;
        sel.appendChild(o);
      });
      const sync = () => {
        const cur = sel.options[sel.selectedIndex];
        labelEl.textContent = cur ? cur.textContent : '';
      };
      sync();
      sel.addEventListener('change', sync);
      wrap.append(face, sel);
      return { wrap, sel, sync };
    }

    const bgCtrl = makePillSelect(
      bn ? 'রক্তের গ্রুপ' : 'Blood Group',
      BLOOD_GROUPS.map((g) => ({ value: g, label: g === 'All' ? (bn ? 'রক্তের গ্রুপ' : 'Blood Group') : g }))
    );
    const divCtrl = makePillSelect(
      bn ? 'বিভাগ' : 'Division',
      [{ value: '', label: bn ? 'বিভাগ' : 'Division' }, ...DIVISIONS.map((dv) => ({ value: dv, label: divisionLabel(dv, lang) }))]
    );
    const distCtrl = makePillSelect(
      bn ? 'জেলা' : 'District',
      [{ value: '', label: bn ? 'জেলা' : 'District' }, ...DISTRICTS.map((d) => ({ value: d.nameEn, label: bn && d.nameBn ? d.nameBn : d.nameEn }))]
    );
    const bgSel = bgCtrl.sel;
    const divSel = divCtrl.sel;
    const distSel = distCtrl.sel;
    filterPills.append(bgCtrl.wrap, divCtrl.wrap, distCtrl.wrap);
    metaRow.append(hint, filterPills);
    searchCard.append(form, metaRow);

    // Header row: Available Donors + maroon Request to All
    const secHead = document.createElement('div');
    secHead.className = 'bp-nyv-sec-head';
    const secLeft = document.createElement('div');
    const secH2 = document.createElement('h2');
    secH2.className = 'bp-st-sec-title';
    secH2.textContent = bn ? 'পাওয়া যাচ্ছে এমন রক্তদাতা' : 'Available Donors';
    const countP = document.createElement('p');
    countP.className = 'bp-pr-muted';
    secLeft.append(secH2, countP);

    const reqAll = document.createElement('button');
    reqAll.type = 'button';
    reqAll.className = 'bp-nyv-req-all';
    reqAll.innerHTML = ICONS.mega;
    const rat = document.createElement('span');
    rat.textContent = bn ? 'সবার কাছে অনুরোধ' : 'Request to All';
    reqAll.appendChild(rat);
    reqAll.addEventListener('click', () => openRequestPopup(reqAll));
    secHead.append(secLeft, reqAll);

    const grid3 = document.createElement('div');
    grid3.className = 'bp-nyv-grid-3';

    const moreWrap = document.createElement('div');
    moreWrap.className = 'bp-nyv-more-wrap';
    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'bp-st-btn is-secondary';
    moreBtn.textContent = bn ? 'আরও দেখুন ⌄' : 'See more ⌄';
    moreWrap.appendChild(moreBtn);

    let showAll = false;
    let apiRows = [];
    const STITCH_SAMPLE_DONORS = DEMO_MODE
      ? [
          { name: 'Arif Hossain', bloodGroup: 'AB+', district: 'Saidpur, Nilphamari', badge: 'Sample', available: true },
          { name: 'Sumaiya Akter', bloodGroup: 'O+', district: 'Dhaka', badge: 'Sample', available: true },
          { name: 'Tanvir Ahmed', bloodGroup: 'A+', district: 'Rangpur', badge: 'Sample', available: false },
          { name: 'Nusrat Jahan', bloodGroup: 'B+', district: 'Sylhet', badge: 'Sample', available: true },
          { name: 'Mahbub Hasan', bloodGroup: 'O-', district: 'Dinajpur', badge: 'Sample', available: true },
          { name: 'Farhana Yasmin', bloodGroup: 'A-', district: 'Rajshahi', badge: 'Sample', available: true },
          { name: 'Rakibul Islam', bloodGroup: 'B-', district: 'Bogura', badge: 'Sample', available: true },
          { name: 'Tasnim Chowdhury', bloodGroup: 'AB-', district: 'Chattogram', badge: 'Sample', available: true },
        ]
      : [];

    function paintList() {
      grid3.innerHTML = '';
      const q = qIn.value.trim();
      if (q && q.toLowerCase().includes('boust')) {
        hint.hidden = false;
        hintLink.textContent = 'BAUST, Saidpur?';
        hintLink.href = './near-you.html?view=campus&level=university';
      } else if (q) {
        const m = fuzzyMatchDistricts(q, DISTRICTS);
        if (m.length > 0) {
          hint.hidden = false;
          hintLink.textContent = `${bn && m[0].nameBn ? m[0].nameBn : m[0].nameEn}?`;
          hintLink.href = `./near-you.html?district=${encodeURIComponent(m[0].id)}#donors`;
        } else {
          hint.hidden = true;
        }
      } else {
        hint.hidden = true;
      }

      const pool = apiRows.length > 0 ? apiRows : STITCH_SAMPLE_DONORS;
      const useQueryFilter = q && !q.toLowerCase().includes('boust');
      const filtered = pool.filter((d) => {
        const bgOk = bgSel.value === 'All' || (d.bloodGroup || d.blood_group) === bgSel.value;
        const dOk = !distSel.value || (d.district || '').toLowerCase().includes(distSel.value.toLowerCase());
        const dvOk = !divSel.value || DISTRICTS.some((x) => x.division === divSel.value && (d.district || '').toLowerCase().includes(x.nameEn.toLowerCase()));
        const qOk = !useQueryFilter || `${d.name || ''} ${d.district || ''}`.toLowerCase().includes(q.toLowerCase());
        return bgOk && dOk && dvOk && qOk;
      });

      countP.textContent = bn
        ? `আপনার কাছাকাছি ${filtered.length} জন পাওয়া গেছে`
        : `${filtered.length} found near you`;

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'bp-pr-locked-box bp-nyv-span-all';
        const eh = document.createElement('strong');
        eh.textContent = bn ? 'কোনো রক্তদাতা পাওয়া যায়নি' : 'No matching donors found';
        const ep = document.createElement('p');
        ep.className = 'bp-pr-muted';
        ep.textContent = bn ? 'অন্য জেলা বা রক্তের গ্রুপ দিয়ে আবার চেষ্টা করুন।' : 'Try another district or blood group, or send a request to all nearby donors.';
        const er = document.createElement('button');
        er.type = 'button';
        er.className = 'bp-st-btn is-primary';
        er.textContent = bn ? 'ফিল্টার রিসেট করুন' : 'Reset filters';
        er.addEventListener('click', () => {
          qIn.value = '';
          bgSel.value = 'All';
          divSel.value = '';
          distSel.value = '';
          bgCtrl.sync();
          divCtrl.sync();
          distCtrl.sync();
          paintList();
        });
        empty.append(eh, ep, er);
        grid3.appendChild(empty);
        moreWrap.hidden = true;
        return;
      }

      const shown = showAll ? filtered : filtered.slice(0, 6);
      shown.forEach((d) => {
        const isAvail = d.available !== false;
        const card = document.createElement('article');
        card.className = 'bp-nyv-dcard';

        const top = document.createElement('div');
        top.className = 'bp-nyv-dcard__top';
        const bgChip = document.createElement('span');
        bgChip.className = `bp-nyv-bg-pill${isAvail ? '' : ' is-muted'}`;
        bgChip.textContent = d.bloodGroup || d.blood_group || 'O+';
        const tag = document.createElement('span');
        tag.className = 'bp-nyv-tag-pill';
        tag.textContent = d.badge || (bn ? 'নমুনা' : 'Sample');
        top.append(bgChip, tag);

        const nm = document.createElement('h3');
        nm.className = 'bp-nyv-dcard__name';
        nm.textContent = d.name || (bn ? 'স্বেচ্ছা রক্তদাতা' : 'Donor');

        const loc = document.createElement('p');
        loc.className = 'bp-nyv-muted-row';
        loc.innerHTML = ICONS.pin;
        const lt = document.createElement('span');
        lt.textContent = d.district || 'Bangladesh';
        loc.appendChild(lt);

        const st = document.createElement('span');
        st.className = `bp-nyv-avail${isAvail ? ' is-avail' : ''}`;
        st.textContent = isAvail ? (bn ? 'পাওয়া যাচ্ছে' : 'Available') : (bn ? 'এখন নেই' : 'Not available');

        const reqBtn = document.createElement('button');
        reqBtn.type = 'button';
        reqBtn.className = `bp-st-btn bp-nyv-dcard__btn ${isAvail ? 'is-primary' : 'is-secondary'}`;
        reqBtn.textContent = bn ? 'অনুরোধ' : 'Request';
        reqBtn.addEventListener('click', () => openRequestPopup(reqBtn));

        card.append(top, nm, loc, st, reqBtn);
        grid3.appendChild(card);
      });

      moreWrap.hidden = filtered.length <= 6;
      moreBtn.textContent = showAll ? (bn ? 'কম দেখুন ⌃' : 'Show less ⌃') : (bn ? 'আরও দেখুন ⌄' : 'See more ⌄');
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      paintList();
    });
    moreBtn.addEventListener('click', () => {
      showAll = !showAll;
      paintList();
    });
    qIn.addEventListener('input', paintList);
    bgSel.addEventListener('change', paintList);
    divSel.addEventListener('change', paintList);
    distSel.addEventListener('change', paintList);
    body.append(searchCard, secHead, grid3, moreWrap);
    main.appendChild(body);
    paintList();
    searchPublicDonors({ limit: 30 }).then((res) => {
      if (!DEMO_MODE && res.ok && res.data.results.length > 0) {
        apiRows = res.data.results;
        paintList();
      }
    });
    return;
  }

  // ===== 2. DONOR RESULTS (Active / Passive legend) =====
  if (view === 'results') {
    const dept = params.get('dept') || '';
    main.appendChild(
      makeSubHero({
        bn,
        plain: bn ? 'রক্তদাতা ফলাফল' : 'Donor results',
        pre: 'F',
        post: 'nd a donor near you',
        lead: dept
          ? `${dept} · ${bn ? 'সক্রিয় ও বিরতিতে থাকা রক্তদাতাদের তালিকা।' : 'Active donors can donate now; Passive donors are in their 90-day recovery.'}`
          : (bn ? 'সক্রিয় রক্তদাতারা এখন দান করতে পারবেন; বিরতিতে থাকা রক্তদাতারা ৯০ দিনের পুনরুদ্ধার সময়ে আছেন।' : 'Active: can donate now · Passive: cannot donate right now'),
        crumbs: [
          { label: bn ? 'রক্ত' : 'Blood', href: ROUTES.home },
          { label: bn ? 'কাছাকাছি' : 'Near You', href: './near-you.html' },
          { label: bn ? 'রক্তদাতা ফলাফল' : 'Donor results' },
        ],
      })
    );

    const legend = document.createElement('div');
    legend.className = 'bp-nyv-legend';
    const actPill = document.createElement('span');
    actPill.className = 'bp-nyv-status is-active';
    actPill.textContent = bn ? 'সক্রিয়: এখন রক্তদান করতে পারবেন' : 'Active: can donate now';
    const pasPill = document.createElement('span');
    pasPill.className = 'bp-nyv-status';
    pasPill.textContent = bn ? 'বিরতিতে: এখন দান করতে পারবেন না' : 'Passive: cannot donate right now';
    legend.append(actPill, pasPill);

    const listHost = document.createElement('div');
    listHost.className = 'bp-nyv-list';
    const pool = DEMO_MODE ? DEMO_DONORS : [];
    if (pool.length === 0) {
      const e = document.createElement('div');
      e.className = 'bp-st-empty';
      e.textContent = bn ? 'এখনো কোনো পাবলিক রক্তদাতা পাওয়া যায়নি।' : 'No public donors listed for this filter yet.';
      listHost.appendChild(e);
    } else {
      pool.forEach((d, idx) => listHost.appendChild(buildDonorRowCard({ ...d, available: idx % 3 !== 2 }, bn)));
    }
    body.append(legend, listHost);
    main.appendChild(body);
    return;
  }

  // ===== 3. CAMPUS SEARCH (School / College / University — exact Stitch screens) =====
  if (view === 'campus') {
    const rawLevel = params.get('level') || 'university';
    let level = ['school', 'college', 'university'].includes(rawLevel) ? rawLevel : 'university';
    let selectedSchoolIdx = 0;
    let hscClassFilter = 'all';

    function setCampusLevel(nextLevel) {
      level = nextLevel;
      selectedSchoolIdx = 0;
      hscClassFilter = 'all';
      const url = new URL(window.location.href);
      url.searchParams.set('view', 'campus');
      url.searchParams.set('level', nextLevel);
      window.history.replaceState({}, '', url);
      paintCampusPage();
    }

    function paintCampusPage() {
      main.innerHTML = '';
      const createCampusBtn = document.createElement('a');
      createCampusBtn.className = 'bp-st-btn is-primary';
      createCampusBtn.href = './give.html';
      createCampusBtn.textContent = bn ? 'ক্যাম্পাস গ্রুপ খুলুন' : 'Create your campus blood group';

      const levelLabel = level === 'school' ? (bn ? 'স্কুল' : 'School') : level === 'college' ? (bn ? 'কলেজ' : 'College') : (bn ? 'বিশ্ববিদ্যালয়' : 'University');
      const leadText =
        level === 'school'
          ? (bn ? 'স্কুল অনুসন্ধান · প্রাক্তন শিক্ষার্থী, সিনিয়র স্বেচ্ছাসেবক ও শিক্ষকদের সাথে যুক্ত হোন।' : 'School search · Connect with senior student donors, alumni, and faculty across schools.')
          : level === 'college'
            ? (bn ? 'কলেজ অনুসন্ধান · এইচএসসি বিভাগ ও অনার্স ডিপার্টমেন্ট অনুযায়ী রক্তদাতা খুঁজুন।' : 'College search · Find donors by HSC class, Science, Commerce, Arts, or Honours.')
            : (bn ? 'ক্যাম্পাস অনুসন্ধান · স্কুল, কলেজ ও বিশ্ববিদ্যালয়ের শিক্ষার্থী রক্তদাতাদের সাথে যুক্ত হোন।' : 'Campus search · Connect with student donors across schools, colleges, and universities.');

      main.appendChild(
        makeSubHero({
          bn,
          plain: bn ? `${levelLabel} অনুসন্ধান` : 'Find a donor near you',
          pre: 'F',
          post: 'nd a donor near you',
          lead: leadText,
          crumbs: [
            { label: bn ? 'রক্ত' : 'Blood', href: ROUTES.home },
            { label: bn ? 'কাছাকাছি' : 'Near You', href: './near-you.html' },
            { label: bn ? 'ক্যাম্পাস' : 'Campus search', href: './near-you.html?view=campus' },
            { label: levelLabel },
          ],
          action: createCampusBtn,
          withArt: true,
        })
      );

      const pageBody = document.createElement('div');
      pageBody.className = 'bp-r11-body';

      const levelBar = document.createElement('div');
      levelBar.className = 'bp-r08-seg';
      levelBar.style.alignSelf = 'flex-start';
      [
        ['school', bn ? 'স্কুল' : 'School'],
        ['college', bn ? 'কলেজ' : 'College'],
        ['university', bn ? 'বিশ্ববিদ্যালয়' : 'University'],
      ].forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r08-seg__tab${level === id ? ' is-active' : ''}`;
        b.textContent = lbl;
        b.addEventListener('click', () => setCampusLevel(id));
        levelBar.appendChild(b);
      });
      pageBody.appendChild(levelBar);

      if (level === 'school') {
        const ageNote = document.createElement('div');
        ageNote.className = 'bp-st-inshort';
        const nt = document.createElement('strong');
        nt.textContent = bn ? 'বয়স ও নিরাপত্তা নিয়ম' : 'Age & eligibility rule';
        const np = document.createElement('p');
        np.textContent = bn
          ? 'বাংলাদেশে রক্তদানের জন্য বয়স ১৮–৬৫ বছর হতে হবে। স্কুলে শুধু ১৮+ প্রাক্তন শিক্ষার্থী, শিক্ষক ও কর্মীরা রক্তদান করতে পারেন।'
          : 'Voluntary blood donors must be aged 18–65. For schools, only eligible 18+ alumni, senior volunteers, teachers, and staff can donate.';
        ageNote.append(nt, np);
        pageBody.appendChild(ageNote);
      }

      const schools = DEMO_MODE ? (DEMO_CAMPUS_SCHOOLS[level] || []) : [];
      if (schools.length === 0) {
        const e = document.createElement('div');
        e.className = 'bp-st-empty';
        e.textContent = bn ? 'এই বিভাগে এখনো কোনো ক্যাম্পাস তালিকাভুক্ত হয়নি।' : 'No campuses listed in this category yet.';
        pageBody.appendChild(e);
        main.appendChild(pageBody);
        return;
      }

      const schoolPills = document.createElement('div');
      schoolPills.className = 'bp-st-cats';
      schools.forEach((sc, idx) => {
        const p = document.createElement('button');
        p.type = 'button';
        p.className = `bp-r11-jump-chip${selectedSchoolIdx === idx ? ' is-active-red' : ''}`;
        p.textContent = `${sc.name} · ${sc.district}`;
        p.addEventListener('click', () => {
          selectedSchoolIdx = idx;
          hscClassFilter = 'all';
          paintCampusPage();
        });
        schoolPills.appendChild(p);
      });
      pageBody.appendChild(schoolPills);

      const cur = schools[selectedSchoolIdx] || schools[0];

      // College HSC sections (All Classes / Class 11 / Class 12 filter)
      if (level === 'college' && Array.isArray(cur.hscSections) && cur.hscSections.length > 0) {
        const hHead = document.createElement('div');
        hHead.className = 'bp-st-sec-head';
        const hh = document.createElement('h2');
        hh.className = 'bp-st-sec-title';
        hh.textContent = bn ? `${cur.name} — এইচএসসি বিভাগ (${cur.hscSections.length})` : `${cur.name} — Choose section (HSC · ${cur.hscSections.length})`;
        const cTabs = document.createElement('div');
        cTabs.className = 'bp-st-cats';
        [
          ['all', bn ? 'সব ক্লাস' : 'All Classes'],
          ['11', bn ? 'একাদশ' : 'Class 11'],
          ['12', bn ? 'দ্বাদশ' : 'Class 12'],
        ].forEach(([fid, flbl]) => {
          const fb = document.createElement('button');
          fb.type = 'button';
          fb.className = `bp-r11-jump-chip${hscClassFilter === fid ? ' is-active-red' : ''}`;
          fb.textContent = flbl;
          fb.addEventListener('click', () => {
            hscClassFilter = fid;
            paintCampusPage();
          });
          cTabs.appendChild(fb);
        });
        hHead.append(hh, cTabs);
        pageBody.appendChild(hHead);

        const hGrid = document.createElement('div');
        hGrid.className = 'bp-st-grid-3';
        cur.hscSections.forEach((sec) => {
          const countVal = hscClassFilter === '11' ? sec.c11 : hscClassFilter === '12' ? sec.c12 : sec.total;
          const card = document.createElement('a');
          card.className = 'bp-st-folder bp-nyv-dept-card';
          card.href = `./near-you.html?view=results&dept=${encodeURIComponent(`${cur.name} · ${sec.code}`)}`;
          const top = document.createElement('div');
          top.className = 'bp-st-folder__top';
          const code = document.createElement('span');
          code.className = 'bp-nyv-blood-chip';
          code.textContent = sec.code;
          const cnt = document.createElement('span');
          cnt.className = 'bp-st-pill is-sample';
          cnt.textContent = `${countVal} donors`;
          top.append(code, cnt);
          const nm = document.createElement('strong');
          nm.className = 'bp-st-folder__title';
          nm.textContent = sec.name;
          const split = document.createElement('span');
          split.className = 'bp-st-muted';
          split.textContent = `Class 11 · ${sec.c11}  |  Class 12 · ${sec.c12}`;
          const act = document.createElement('span');
          act.className = 'bp-st-link-btn';
          act.textContent = bn ? 'রক্তদাতা দেখুন →' : 'View donors →';
          card.append(top, nm, split, act);
          hGrid.appendChild(card);
        });
        pageBody.appendChild(hGrid);
      }

      // Classes (School) or Departments / Honours (College & University)
      if (Array.isArray(cur.depts) && cur.depts.length > 0) {
        const dh = document.createElement('h2');
        dh.className = 'bp-st-sec-title';
        dh.textContent =
          level === 'school'
            ? (bn ? `${cur.name} — ক্লাস ও ব্যাচ (${cur.depts.length})` : `${cur.name} — Choose class (${cur.depts.length} classes & batches)`)
            : level === 'college'
              ? (bn ? `অনার্স বিভাগ (${cur.depts.length})` : `Honours · ${cur.depts.length} departments`)
              : (bn ? `${cur.name} — বিভাগসমূহ (${cur.depts.length})` : `${cur.name} — Choose department (${cur.depts.length})`);
        const dGrid = document.createElement('div');
        dGrid.className = 'bp-st-grid-4';
        cur.depts.forEach((dp) => {
          const card = document.createElement('a');
          card.className = 'bp-st-folder bp-nyv-dept-card';
          card.href = `./near-you.html?view=results&dept=${encodeURIComponent(`${cur.name} · ${dp.code}`)}`;
          const top = document.createElement('div');
          top.className = 'bp-st-folder__top';
          const code = document.createElement('span');
          code.className = 'bp-nyv-blood-chip';
          code.textContent = dp.code;
          const cnt = document.createElement('span');
          cnt.className = 'bp-st-pill is-sample';
          cnt.textContent = `${dp.count} donors`;
          top.append(code, cnt);
          const nm = document.createElement('strong');
          nm.className = 'bp-st-folder__title';
          nm.textContent = dp.name;
          const act = document.createElement('span');
          act.className = 'bp-st-link-btn';
          act.textContent = bn ? 'রক্তদাতা দেখুন →' : 'View donors →';
          card.append(top, nm, act);
          dGrid.appendChild(card);
        });
        pageBody.append(dh, dGrid);
      }

      main.appendChild(pageBody);
    }

    paintCampusPage();
    return;
  }

  // ===== 4. CLUBS & COMMUNITIES =====
  if (view === 'clubs') {
    main.appendChild(
      makeSubHero({
        bn,
        plain: bn ? 'কমিউনিটি ও ক্লাব' : 'Communities',
        pre: 'Commun',
        post: 'ties',
        lead: bn ? 'জাতীয় ও স্থানীয় রক্তদান সংগঠনগুলোর সাথে যুক্ত হোন।' : 'Connect with national blood donation organizations and local clubs.',
        crumbs: [
          { label: bn ? 'রক্ত' : 'Blood', href: ROUTES.home },
          { label: bn ? 'কাছাকাছি' : 'Near You', href: './near-you.html' },
          { label: bn ? 'কমিউনিটি' : 'Communities' },
        ],
      })
    );

    const navChips = document.createElement('div');
    navChips.className = 'bp-st-cats';
    [
      [bn ? 'জাতীয় সংগঠন' : 'National', './near-you.html?view=clubs', true],
      [bn ? 'স্থানীয় ক্লাব' : 'Local', './near-you.html?view=local', false],
      [bn ? 'ক্যাম্পাস' : 'Campus', './near-you.html?view=campus', false],
    ].forEach(([lbl, href, active]) => {
      const a = document.createElement('a');
      a.className = `bp-r11-jump-chip${active ? ' is-active-red' : ''}`;
      a.href = href;
      a.textContent = lbl;
      navChips.appendChild(a);
    });

    const orgGrid = document.createElement('div');
    orgGrid.className = 'bp-st-grid-3';
    const items = DEMO_MODE ? DEMO_NATIONAL_ORGS : [];
    items.forEach((org) => {
      const card = document.createElement('article');
      card.className = 'bp-pr-card';
      const top = document.createElement('div');
      top.className = 'bp-st-card__top';
      const ic = document.createElement('span');
      ic.className = 'bp-st-card__ic';
      ic.innerHTML = ICONS.drop;
      const b = document.createElement('span');
      b.className = 'bp-st-pill is-sample';
      b.textContent = org.badge;
      top.append(ic, b);
      const h = document.createElement('h3');
      h.className = 'bp-st-card__title';
      h.textContent = org.name;
      const p = document.createElement('p');
      p.className = 'bp-st-card__excerpt';
      p.textContent = org.desc;
      const det = document.createElement('a');
      det.className = 'bp-st-btn is-secondary';
      det.href = `./near-you.html?view=club-detail&id=${encodeURIComponent(org.id)}`;
      det.textContent = bn ? 'বিস্তারিত' : 'Details';
      card.append(top, h, p, det);
      orgGrid.appendChild(card);
    });

    if (!DEMO_MODE) {
      getNationalCommunities().then((res) => {
        if (!res.ok || res.data.length === 0) {
          const e = document.createElement('div');
          e.className = 'bp-st-empty';
          e.textContent = bn ? 'কোনো জাতীয় সংগঠন পাওয়া যায়নি।' : 'No verified organizations listed yet.';
          orgGrid.appendChild(e);
          return;
        }
        res.data.forEach((c) => {
          const card = document.createElement('article');
          card.className = 'bp-pr-card';
          const h = document.createElement('h3');
          h.className = 'bp-st-card__title';
          h.textContent = c.name;
          const p = document.createElement('p');
          p.className = 'bp-st-card__excerpt';
          p.textContent = c.description || '';
          card.append(h, p);
          orgGrid.appendChild(card);
        });
      });
    }

    body.append(navChips, orgGrid);
    main.appendChild(body);
    return;
  }

  // ===== 5. CLUB DETAILS =====
  if (view === 'club-detail') {
    const id = params.get('id') || 'c1';
    const club = (DEMO_MODE && DEMO_CLUB_DETAILS[id]) || {
      id,
      name: bn ? 'স্থানীয় ব্লাড ক্লাব (নমুনা)' : 'Dhanmondi Blood Circle',
      district: 'Dhaka',
      upazila: 'Dhanmondi',
      about: 'A community-led voluntary blood donor network connecting verified local donors with hospitals and families.',
      members: '—',
      activeDonors: '—',
      drives: '—',
      units: '—',
      committee: [],
    };
    main.appendChild(
      makeSubHero({
        bn,
        plain: club.name,
        pre: '',
        post: '',
        lead: `${club.upazila ? `${club.upazila}, ` : ''}${club.district} · ${bn ? 'স্বেচ্ছা রক্তদান কমিউনিটি' : 'Local Community (Sample)'}`,
        crumbs: [
          { label: bn ? 'রক্ত' : 'Blood', href: ROUTES.home },
          { label: bn ? 'কাছাকাছি' : 'Near You', href: './near-you.html' },
          { label: bn ? 'কমিউনিটি' : 'Communities', href: './near-you.html?view=clubs' },
          { label: club.name },
        ],
      })
    );

    const topGrid = document.createElement('div');
    topGrid.className = 'bp-pr-grid-2';
    const photo = document.createElement('div');
    photo.className = 'bp-nyv-club-photo';
    photo.innerHTML = ICONS.photo;
    const pLbl = document.createElement('span');
    pLbl.textContent = bn ? 'ক্লাব ফটো ফ্রেম' : 'Club photo';
    photo.appendChild(pLbl);

    const aboutCard = document.createElement('article');
    aboutCard.className = 'bp-pr-card';
    const pill = document.createElement('span');
    pill.className = 'bp-pr-soft-pill';
    pill.innerHTML = ICONS.verified;
    const pt = document.createElement('span');
    pt.textContent = bn ? 'যাচাইকৃত ক্লাব (নমুনা)' : 'Verified Club (Sample)';
    pill.appendChild(pt);
    const ah = document.createElement('h2');
    ah.className = 'bp-pr-sec-title';
    ah.textContent = bn ? 'আমাদের সম্পর্কে' : 'About Us';
    const ap = document.createElement('p');
    ap.className = 'bp-pr-muted';
    ap.textContent = club.about;
    const acts = document.createElement('div');
    acts.className = 'bp-pr-row-wrap';
    const don = document.createElement('a');
    don.className = 'bp-st-btn is-primary';
    don.href = './give.html';
    don.textContent = bn ? 'রক্তদান করুন' : 'Donate Now';
    const req = document.createElement('button');
    req.type = 'button';
    req.className = 'bp-st-btn is-secondary';
    req.textContent = bn ? 'রক্তের অনুরোধ' : 'Request blood';
    req.addEventListener('click', () => openRequestPopup(req));
    acts.append(don, req);
    aboutCard.append(pill, ah, ap, acts);
    topGrid.append(photo, aboutCard);

    const stats = document.createElement('div');
    stats.className = 'bp-st-grid-4';
    [
      [String(club.members), bn ? 'সদস্য' : 'Members'],
      [String(club.activeDonors), bn ? 'সক্রিয় রক্তদাতা' : 'Active Donors'],
      [String(club.drives), bn ? 'ক্যাম্পেইন' : 'Drives Held'],
      [String(club.units), bn ? 'ইউনিট দান' : 'Units Donated'],
    ].forEach(([n, l]) => {
      const s = document.createElement('div');
      s.className = 'bp-pr-stat';
      const ns = document.createElement('strong');
      ns.textContent = n;
      const ls = document.createElement('span');
      ls.textContent = l;
      s.append(ns, ls);
      stats.appendChild(s);
    });

    body.append(topGrid, stats);
    if (club.committee && club.committee.length > 0) {
      const ch = document.createElement('h2');
      ch.className = 'bp-st-sec-title';
      ch.textContent = bn ? 'কার্যনির্বাহী কমিটি (নমুনা)' : 'Executive Committee (Sample)';
      const cGrid = document.createElement('div');
      cGrid.className = 'bp-st-grid-3';
      club.committee.forEach((m) => {
        const mc = document.createElement('div');
        mc.className = 'bp-pr-card';
        const nm = document.createElement('strong');
        nm.className = 'bp-st-card__title';
        nm.textContent = m.name;
        const rl = document.createElement('span');
        rl.className = 'bp-pr-muted';
        rl.textContent = m.role;
        mc.append(nm, rl);
        cGrid.appendChild(mc);
      });
      body.append(ch, cGrid);
    }
    main.appendChild(body);
    return;
  }

  // ===== 6. LOCAL COMMUNITIES (3-step Division -> District -> Upazila) =====
  if (view === 'local') {
    main.appendChild(
      makeSubHero({
        bn,
        plain: bn ? 'স্থানীয় কমিউনিটি' : 'Local Communities',
        pre: 'Local Commun',
        post: 'ties',
        lead: bn ? 'আপনার এলাকার রক্তদাতা ও ক্যাম্পেইন খুঁজুন।' : 'Pick your division, district, and upazila to find local blood clubs and donors.',
        crumbs: [
          { label: bn ? 'রক্ত' : 'Blood', href: ROUTES.home },
          { label: bn ? 'কাছাকাছি' : 'Near You', href: './near-you.html' },
          { label: bn ? 'স্থানীয়' : 'Local Communities' },
        ],
      })
    );

    const stepCard = document.createElement('div');
    stepCard.className = 'bp-pr-card';
    const stepRow = document.createElement('div');
    stepRow.className = 'bp-st-grid-3';
    const divSel = document.createElement('select');
    divSel.className = 'bp-r08-select';
    DIVISIONS.forEach((dv) => {
      const o = document.createElement('option');
      o.value = dv;
      o.textContent = divisionLabel(dv, lang);
      divSel.appendChild(o);
    });
    const distSel = document.createElement('select');
    distSel.className = 'bp-r08-select';
    const upzSel = document.createElement('select');
    upzSel.className = 'bp-r08-select';

    async function syncDist() {
      distSel.innerHTML = '';
      DISTRICTS.filter((d) => d.division === divSel.value).forEach((d) => {
        const o = document.createElement('option');
        o.value = d.id;
        o.textContent = bn && d.nameBn ? d.nameBn : d.nameEn;
        distSel.appendChild(o);
      });
      await syncUpz();
    }
    async function syncUpz() {
      upzSel.innerHTML = '';
      const def = document.createElement('option');
      def.value = '';
      def.textContent = bn ? 'সব উপজেলা' : 'All upazilas';
      upzSel.appendChild(def);
      const areas = await loadDistrictAreas(distSel.value);
      areas.forEach((a) => {
        const o = document.createElement('option');
        o.value = a.nameEn;
        o.textContent = bn && a.nameBn ? a.nameBn : a.nameEn;
        upzSel.appendChild(o);
      });
    }
    divSel.addEventListener('change', syncDist);
    distSel.addEventListener('change', syncUpz);
    syncDist();

    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.className = 'bp-st-btn is-primary';
    goBtn.textContent = bn ? 'ক্লাব ও রক্তদাতা দেখুন →' : 'View local clubs & donors →';
    goBtn.addEventListener('click', () => {
      window.location.href = `./near-you.html?view=local-donors&district=${encodeURIComponent(distSel.value)}`;
    });
    stepRow.append(divSel, distSel, upzSel);
    stepCard.append(stepRow, goBtn);

    const divGrid = document.createElement('div');
    divGrid.className = 'bp-st-grid-4';
    DIVISIONS.forEach((dv) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'bp-st-folder';
      const top = document.createElement('div');
      top.className = 'bp-st-folder__top';
      const ic = document.createElement('span');
      ic.className = 'bp-st-folder__ic';
      ic.innerHTML = ICONS.groups;
      top.appendChild(ic);
      const nm = document.createElement('strong');
      nm.className = 'bp-st-folder__title';
      nm.textContent = divisionLabel(dv, lang);
      const cnt = document.createElement('span');
      cnt.className = 'bp-st-muted';
      const dCount = DISTRICTS.filter((d) => d.division === dv).length;
      cnt.textContent = `${dCount} ${bn ? 'টি জেলা' : 'districts'}`;
      card.append(top, nm, cnt);
      card.addEventListener('click', () => {
        divSel.value = dv;
        syncDist();
      });
      divGrid.appendChild(card);
    });

    body.append(stepCard, divGrid);
    main.appendChild(body);
    return;
  }

  // ===== 7. LOCAL CLUBS & DONORS =====
  if (view === 'local-donors') {
    const distId = params.get('district') || 'dhaka';
    const dObj = DISTRICTS.find((d) => d.id === distId) || DISTRICTS.find((d) => d.nameEn.toLowerCase() === distId.toLowerCase());
    const dName = dObj ? (bn && dObj.nameBn ? dObj.nameBn : dObj.nameEn) : 'Dhaka';
    main.appendChild(
      makeSubHero({
        bn,
        plain: bn ? `${dName} স্থানীয় ক্লাব ও রক্তদাতা` : `Local Blood Clubs · ${dName}`,
        pre: '',
        post: '',
        lead: bn ? `${dName} জেলার ক্লাব ও স্বেচ্ছা রক্তদাতাদের তালিকা।` : `Verified local clubs and anonymous donors in ${dName}.`,
        crumbs: [
          { label: bn ? 'রক্ত' : 'Blood', href: ROUTES.home },
          { label: bn ? 'কাছাকাছি' : 'Near You', href: './near-you.html' },
          { label: bn ? 'স্থানীয়' : 'Local', href: './near-you.html?view=local' },
          { label: dName },
        ],
      })
    );

    const clubGrid = document.createElement('div');
    clubGrid.className = 'bp-st-grid-2';
    const clubs = DEMO_MODE
      ? (() => {
          const match = DEMO_CLUBS.filter((c) => (c.district || '').toLowerCase() === (dObj ? dObj.nameEn.toLowerCase() : distId.toLowerCase()));
          return match.length > 0 ? match : DEMO_CLUBS;
        })()
      : [];
    clubs.forEach((c) => {
      const card = document.createElement('article');
      card.className = 'bp-pr-card';
      const h = document.createElement('h3');
      h.className = 'bp-st-card__title';
      h.textContent = c.name;
      const p = document.createElement('p');
      p.className = 'bp-pr-muted';
      p.textContent = `${c.district}${c.members_count ? ` · ${c.members_count} members` : ''}`;
      const act = document.createElement('a');
      act.className = 'bp-st-btn is-secondary';
      act.href = `./near-you.html?view=club-detail&id=${encodeURIComponent(c.id)}`;
      act.textContent = bn ? 'ক্লাব দেখুন' : 'View Club';
      card.append(h, p, act);
      clubGrid.appendChild(card);
    });
    if (!DEMO_MODE) {
      getLocalClubs().then((res) => {
        if (!res.ok || res.data.length === 0) return;
        res.data.forEach((c) => {
          const card = document.createElement('article');
          card.className = 'bp-pr-card';
          const h = document.createElement('h3');
          h.className = 'bp-st-card__title';
          h.textContent = c.name;
          const p = document.createElement('p');
          p.className = 'bp-pr-muted';
          p.textContent = c.district || '';
          card.append(h, p);
          clubGrid.appendChild(card);
        });
      });
    }

    const dh = document.createElement('h2');
    dh.className = 'bp-st-sec-title';
    dh.textContent = bn ? `${dName}-এর স্থানীয় রক্তদাতা` : `Local Donors in ${dName}`;
    const dList = document.createElement('div');
    dList.className = 'bp-nyv-list';
    (DEMO_MODE ? DEMO_DONORS.slice(0, 4) : []).forEach((d, i) =>
      dList.appendChild(buildDonorRowCard({ ...d, name: `Anonymous Donor #${104 + i * 105}`, district: dName }, bn))
    );

    const cta = document.createElement('div');
    cta.className = 'bp-r11-hosp-banner';
    const ct = document.createElement('div');
    ct.className = 'bp-r11-hosp-banner__copy';
    const ch = document.createElement('h3');
    ch.className = 'bp-r11-hosp-banner__title';
    ch.textContent = bn ? `${dName}-এ স্থানীয় রক্তদাতা হোন` : 'Become a Local Donor';
    const cp = document.createElement('p');
    cp.className = 'bp-r11-hosp-banner__body';
    cp.textContent = bn ? 'জরুরি প্রয়োজনে কাছাকাছি রোগীদের পাশে দাঁড়াতে যুক্ত হোন।' : `Join donors in ${dName} and help patients nearby when urgent requests arrive.`;
    ct.append(ch, cp);
    const cb = document.createElement('a');
    cb.className = 'bp-st-btn is-primary';
    cb.href = `./give.html?district=${encodeURIComponent(dObj ? dObj.id : 'dhaka')}`;
    cb.textContent = bn ? 'স্থানীয় রক্তদাতা হোন' : 'Become a Local Donor';
    cta.append(ct, cb);

    body.append(clubGrid, dh, dList, cta);
    main.appendChild(body);
  }
}
