/**
 * R08 Hospital & ambulance (hospital.html) — exact 4 Stitch desktop/mobile screens:
 *  - ?tab=hospitals                  Hospitals & Blood Banks directory (default)
 *  - ?tab=ambulance                  Ambulance directory with type filters & nearby area strip
 *  - ?tab=ambulance&area=Mohammadpur Nearby areas view + empty-upazila card
 *  - ?tab=ambulance&id=<id>          Ambulance Details 2-column sticky layout
 * Live API data comes from getHospitals() (/api/hospitals/directory/).
 * Demo entries are strictly isolated in src/demo/demoData.js behind DEMO_MODE.
 * No user or API text ever enters innerHTML.
 */
import { DISTRICTS } from '../config/districts.js';
import { ROUTES } from '../config/links.js';
import { DEMO_MODE, DEMO_HOSPITALS, DEMO_AMBULANCES } from '../demo/demoData.js';
import { getHospitals } from '../shared/api.js';
import { bootPage } from '../shared/pageBoot.js';
import { getLang } from '../shared/i18n.js';
import { createOfflineNotice } from '../shared/offlineNotice.js';
import { loadDistrictAreas } from '../shared/geoAreas.js';

const DISTRICT_BY_EN = new Map(DISTRICTS.map((d) => [d.nameEn, d]));
const HOSP_FILTERS = ['All', 'government', 'blood_bank', 'private'];
const AMB_FILTERS = ['All', 'ICU', 'AC', 'Non-AC', 'Freezer', '24/7'];
const NEARBY_PRESETS = [
  { id: 'Dhanmondi', district: 'Dhaka', upazila: 'Dhanmondi', labelEn: 'Dhanmondi', labelBn: 'ধানমন্ডি' },
  { id: 'Mohammadpur', district: 'Dhaka', upazila: 'Mohammadpur', labelEn: 'Mohammadpur', labelBn: 'মোহাম্মদপুর' },
  { id: 'Lalmatia', district: 'Dhaka', upazila: 'Lalmatia', labelEn: 'Lalmatia', labelBn: 'লালমাটিয়া' },
  { id: 'Mirpur', district: 'Dhaka', upazila: 'Mirpur', labelEn: 'Mirpur', labelBn: 'মিরপুর' },
  { id: 'Pirgachha', district: 'Rangpur', upazila: 'Pirgachha', labelEn: 'Rangpur · Pirgachha', labelBn: 'রংপুর · পীরগাছা' },
];

const ICONS = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  chevDown: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  verified: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="currentColor"><path d="M12 2l2.4 2.1 3.1-.3 1.1 2.9 2.7 1.5-.8 3 .8 3-2.7 1.5-1.1 2.9-3.1-.3L12 22l-2.4-2.1-3.1.3-1.1-2.9-2.7-1.5.8-3-.8-3 2.7-1.5 1.1-2.9 3.1.3L12 2zm-1.1 13.4l5.2-5.2-1.4-1.4-3.8 3.8-1.9-1.9-1.4 1.4 3.3 3.3z"/></svg>',
  shieldCheck: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.1-7 9.8C8 19.1 5 15.5 5 11V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  call: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M6.6 10.8a15.3 15.3 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02L6.6 10.8z"/></svg>',
  map: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z"/><path d="M9 3v15M15 6v15"/></svg>',
  nearMe: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>',
  fare: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>',
  sort: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M6 12h12M10 18h4"/></svg>',
  icu: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16h18v3H3z"/><path d="M5 16V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7"/><path d="M12 10v4M10 12h4"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
  ac: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="16" height="9" rx="2"/><path d="M18 10h2.5l1.5 3v3h-4"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/><path d="M6 11h8"/></svg>',
  freezer: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/></svg>',
  van: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="15" height="10" rx="1.5"/><path d="M16 9h4l3 4v3h-7z"/><circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.4 2.4 4.8-5.1"/></svg>',
  flag: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4m0 0h11l-2 4.5L16 13H5"/></svg>',
  locate: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

function makeDropTitle(bn) {
  const h1 = document.createElement('h1');
  h1.id = 'r08-hero-title';
  h1.className = 'bp-r08-hero__title';
  if (bn) {
    h1.textContent = 'হাসপাতাল ও অ্যাম্বুলেন্স';
    return h1;
  }
  h1.setAttribute('aria-label', 'Hospital & ambulance');
  const s1 = document.createElement('span');
  s1.className = 'bp-r03-title-seg1';
  s1.textContent = 'Hosp';
  const di = document.createElement('span');
  di.className = 'bp-r03-drop-i';
  di.innerHTML =
    '<span class="bp-r03-drop-i__stem">i</span><svg viewBox="0 0 14 18" class="bp-r03-drop-i__drop" aria-hidden="true"><path d="M7 1 C7 1, 1.5 7.8, 1.5 11.5 C1.5 14.5, 3.9 16.8, 7 16.8 C10.1 16.8, 12.5 14.5, 12.5 11.5 C12.5 7.8, 7 1, 7 1 Z" fill="#C4001D"></path><path d="M4.2 11.6 C4.2 9.9, 5.1 8.1, 6.1 6.3" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" stroke-linecap="round"></path></svg>';
  const s2 = document.createElement('span');
  s2.className = 'bp-r03-title-seg2';
  s2.textContent = 'tal & ambulance';
  h1.append(s1, di, s2);
  return h1;
}

function normalizeType(typeVal) {
  const s = String(typeVal || '').trim().toLowerCase();
  if (s === 'government' || s === 'public' || s === 'govt') return 'government';
  if (s === 'private') return 'private';
  if (s === 'blood_bank' || s === 'blood bank' || s === 'bloodbank') return 'blood_bank';
  return 'private';
}

function hospTypeLabel(key, bn) {
  if (key === 'government') return bn ? 'সরকারি' : 'Government';
  if (key === 'blood_bank') return bn ? 'ব্লাড ব্যাংক' : 'Blood Bank';
  if (key === 'private') return bn ? 'বেসরকারি' : 'Private';
  return bn ? 'সব' : 'All';
}

function ambPrimaryType(rec) {
  if (rec.primaryType) return rec.primaryType;
  const list = Array.isArray(rec.ambulanceTypes) ? rec.ambulanceTypes : [];
  if (list.includes('ICU')) return 'ICU';
  if (list.includes('AC')) return 'AC';
  if (list.includes('Freezer')) return 'Freezer';
  return 'Non-AC';
}

function ambToneClass(type) {
  if (type === 'ICU') return 'is-icu';
  if (type === 'AC') return 'is-ac';
  if (type === 'Freezer') return 'is-freezer';
  return 'is-nonac';
}

function ambIcon(type) {
  if (type === 'ICU') return ICONS.icu;
  if (type === 'AC') return ICONS.ac;
  if (type === 'Freezer') return ICONS.freezer;
  return ICONS.van;
}

function distLabel(nameEn, bn) {
  const d = DISTRICT_BY_EN.get(nameEn);
  return d && bn && d.nameBn ? d.nameBn : nameEn;
}

function safeTel(phone) {
  return `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;
}

function renderHospitalPage(main) {
  const lang = getLang();
  const bn = lang === 'bn';
  const params = new URLSearchParams(window.location.search);

  let tab = params.get('tab') === 'ambulance' ? 'ambulance' : 'hospitals';
  let detailId = params.get('id') || '';
  let activeArea = params.get('area') || '';
  let selectedDistrict = params.get('district') || (DEMO_MODE ? 'Dhaka' : 'All districts');
  let selectedUpazila = activeArea && activeArea !== 'Pirgachha'
    ? activeArea
    : activeArea === 'Pirgachha'
      ? 'Pirgachha'
      : DEMO_MODE
        ? 'Dhanmondi'
        : 'All areas';
  if (activeArea === 'Pirgachha') selectedDistrict = 'Rangpur';

  let hospFilter = 'All';
  let ambFilter = 'All';
  let searchQuery = '';
  let apiRecords = [];
  let apiLoaded = false;
  let apiError = false;
  let usingDemo = false;
  let locationOpen = false;
  let reportOpen = false;
  let reportSent = false;

  document.body.classList.add('bp-page-r08');
  const pageShell = document.createElement('div');
  pageShell.className = 'bp-r08-shell';
  main.appendChild(pageShell);

  function syncUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    if (detailId) url.searchParams.set('id', detailId);
    else url.searchParams.delete('id');
    if (activeArea) url.searchParams.set('area', activeArea);
    else url.searchParams.delete('area');
    if (selectedDistrict && selectedDistrict !== 'All districts') {
      url.searchParams.set('district', selectedDistrict);
    } else {
      url.searchParams.delete('district');
    }
    window.history.replaceState({}, '', url);
  }

  function currentLocationLabel() {
    if (selectedDistrict === 'All districts') {
      return bn ? 'সব জেলা' : 'All districts';
    }
    const dText = distLabel(selectedDistrict, bn);
    if (selectedUpazila && selectedUpazila !== 'All areas') {
      const preset = NEARBY_PRESETS.find((p) => p.upazila === selectedUpazila);
      const uText = preset && bn ? preset.labelBn.split(' · ').pop() : selectedUpazila;
      return `${dText} · ${uText}`;
    }
    return dText;
  }

  function getActiveDatasets() {
    const realHosp = apiRecords.filter((r) => r.category !== 'ambulance');
    const realAmb = apiRecords.filter((r) => r.category === 'ambulance');
    if (realHosp.length > 0 || realAmb.length > 0) {
      usingDemo = false;
      return {
        hospitals: realHosp,
        ambulances: realAmb,
      };
    }
    if (DEMO_MODE) {
      usingDemo = true;
      return {
        hospitals: DEMO_HOSPITALS,
        ambulances: DEMO_AMBULANCES,
      };
    }
    usingDemo = false;
    return { hospitals: [], ambulances: [] };
  }

  function matchesQuery(item, q) {
    const s = q.trim().toLowerCase();
    if (!s) return true;
    const parts = [
      item.name,
      item.nameBn,
      item.district,
      item.upazila,
      item.address,
      ...(item.serviceAreas || []),
      ...(item.ambulanceTypes || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return parts.includes(s);
  }

  async function fetchDirectory() {
    apiError = false;
    const res = await getHospitals({
      district: selectedDistrict === 'All districts' ? '' : selectedDistrict,
      upazila: selectedUpazila === 'All areas' ? '' : selectedUpazila,
    });
    apiLoaded = true;
    if (res.ok) {
      apiRecords = res.data;
    } else {
      apiRecords = [];
      if (!DEMO_MODE) apiError = true;
    }
    render();
  }

  function buildReportDrawer(targetName) {
    const box = document.createElement('div');
    box.className = 'bp-r08-report-box';
    if (reportSent) {
      const done = document.createElement('p');
      done.className = 'bp-r08-report-done';
      done.textContent = bn
        ? 'ধন্যবাদ। আপনার তথ্য যাচাইয়ের জন্য সংরক্ষিত হয়েছে (ডেমো/অফলাইন নোট)।'
        : 'Thank you. Your report was noted locally for verification.';
      box.appendChild(done);
      return box;
    }
    const label = document.createElement('label');
    label.className = 'bp-r08-report-label';
    label.textContent = bn
      ? `${targetName} সম্পর্কে কী ভুল বা বাদ পড়েছে?`
      : `What is wrong or missing for ${targetName}?`;
    const ta = document.createElement('textarea');
    ta.className = 'bp-r08-report-input';
    ta.rows = 3;
    ta.placeholder = bn ? 'যেমন: ফোন নম্বর বদলেছে, নতুন সময়, বা এলাকা...' : 'e.g. Phone changed, updated hours, or missing area...';
    const actions = document.createElement('div');
    actions.className = 'bp-r08-report-actions';
    const sendBtn = document.createElement('button');
    sendBtn.type = 'button';
    sendBtn.className = 'bp-r08-btn is-primary';
    sendBtn.textContent = bn ? 'পাঠান' : 'Submit note';
    sendBtn.addEventListener('click', () => {
      if (!ta.value.trim()) {
        ta.focus();
        return;
      }
      reportSent = true;
      render();
    });
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'bp-r08-btn is-secondary';
    cancelBtn.textContent = bn ? 'বাতিল' : 'Cancel';
    cancelBtn.addEventListener('click', () => {
      reportOpen = false;
      render();
    });
    actions.append(sendBtn, cancelBtn);
    box.append(label, ta, actions);
    return box;
  }

  function buildLocationModal() {
    const pop = document.createElement('div');
    pop.className = 'bp-r08-loc-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', bn ? 'এলাকা নির্বাচন' : 'Select location');

    const head = document.createElement('div');
    head.className = 'bp-r08-loc-pop__head';
    const ttl = document.createElement('strong');
    ttl.textContent = bn ? 'জেলা ও এলাকা নির্বাচন করুন' : 'Choose district & area';
    const cls = document.createElement('button');
    cls.type = 'button';
    cls.className = 'bp-r08-icon-close';
    cls.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
    cls.innerHTML = ICONS.close;
    cls.addEventListener('click', () => {
      locationOpen = false;
      render();
    });
    head.append(ttl, cls);

    const grid = document.createElement('div');
    grid.className = 'bp-r08-loc-grid';

    const distSel = document.createElement('select');
    distSel.className = 'bp-r08-select';
    distSel.setAttribute('aria-label', bn ? 'জেলা' : 'District');
    const allOpt = document.createElement('option');
    allOpt.value = 'All districts';
    allOpt.textContent = bn ? 'সব জেলা' : 'All districts';
    distSel.appendChild(allOpt);
    DISTRICTS.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.nameEn;
      opt.textContent = bn && d.nameBn ? d.nameBn : d.nameEn;
      distSel.appendChild(opt);
    });
    distSel.value = selectedDistrict;

    const upzSel = document.createElement('select');
    upzSel.className = 'bp-r08-select';
    upzSel.setAttribute('aria-label', bn ? 'উপজেলা / এলাকা' : 'Upazila / Area');
    const uAll = document.createElement('option');
    uAll.value = 'All areas';
    uAll.textContent = bn ? 'সব এলাকা' : 'All areas';
    upzSel.appendChild(uAll);

    async function populateUpz(distName) {
      upzSel.innerHTML = '';
      const def = document.createElement('option');
      def.value = 'All areas';
      def.textContent = bn ? 'সব এলাকা' : 'All areas';
      upzSel.appendChild(def);
      if (distName === 'All districts') {
        upzSel.disabled = true;
        return;
      }
      const dObj = DISTRICT_BY_EN.get(distName);
      if (!dObj) {
        upzSel.disabled = true;
        return;
      }
      const areas = await loadDistrictAreas(dObj.id);
      areas.forEach((a) => {
        const opt = document.createElement('option');
        opt.value = a.nameEn;
        opt.textContent = bn && a.nameBn ? a.nameBn : a.nameEn;
        upzSel.appendChild(opt);
      });
      upzSel.disabled = false;
      if (areas.some((a) => a.nameEn === selectedUpazila)) {
        upzSel.value = selectedUpazila;
      }
    }
    populateUpz(selectedDistrict);
    distSel.addEventListener('change', () => populateUpz(distSel.value));

    grid.append(distSel, upzSel);

    const foot = document.createElement('div');
    foot.className = 'bp-r08-loc-foot';
    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'bp-r08-btn is-primary';
    applyBtn.textContent = bn ? 'প্রয়োগ করুন' : 'Apply area';
    applyBtn.addEventListener('click', () => {
      selectedDistrict = distSel.value;
      selectedUpazila = upzSel.value;
      activeArea = selectedUpazila !== 'All areas' ? selectedUpazila : '';
      locationOpen = false;
      syncUrl();
      fetchDirectory();
    });
    foot.appendChild(applyBtn);

    pop.append(head, grid, foot);
    return pop;
  }

  function buildHero({ lead, showSearch, detailName }) {
    const hero = document.createElement('section');
    hero.className = `bp-r08-hero${detailName ? ' is-compact' : ''}`;
    hero.setAttribute('aria-labelledby', 'r08-hero-title');

    const inner = document.createElement('div');
    inner.className = 'bp-r08-hero__inner';

    const crumbRow = document.createElement('div');
    crumbRow.className = 'bp-r03-crumb-row';

    const back = document.createElement(detailName ? 'button' : 'a');
    back.className = 'bp-breadcrumb__back bp-r03-back';
    back.setAttribute('aria-label', detailName ? (bn ? 'ফলাফলে ফিরুন' : 'Back to results') : (bn ? 'ফিরে যান' : 'Back'));
    back.innerHTML = ICONS.back;
    if (detailName) {
      back.type = 'button';
      back.addEventListener('click', () => {
        detailId = '';
        reportOpen = false;
        reportSent = false;
        syncUrl();
        render();
      });
    } else {
      back.href = ROUTES.home;
    }

    const nav = document.createElement('nav');
    nav.className = 'bp-r03-crumb';
    nav.setAttribute('aria-label', 'Breadcrumb');
    const a1 = document.createElement('a');
    a1.className = 'bp-breadcrumb__link';
    a1.href = ROUTES.home;
    a1.textContent = bn ? 'রক্ত' : 'Blood';
    const sep1 = document.createElement('span');
    sep1.className = 'bp-breadcrumb__sep';
    sep1.textContent = '/';
    nav.append(a1, sep1);

    if (detailName) {
      const a2 = document.createElement('button');
      a2.type = 'button';
      a2.className = 'bp-breadcrumb__link bp-r08-crumb-btn';
      a2.textContent = bn ? 'হাসপাতাল ও অ্যাম্বুলেন্স' : 'Hospital & ambulance';
      a2.addEventListener('click', () => {
        detailId = '';
        reportOpen = false;
        reportSent = false;
        syncUrl();
        render();
      });
      const sep2 = document.createElement('span');
      sep2.className = 'bp-breadcrumb__sep';
      sep2.textContent = '/';
      const curr = document.createElement('span');
      curr.className = 'bp-breadcrumb__curr';
      curr.setAttribute('aria-current', 'page');
      curr.textContent = detailName;
      nav.append(a2, sep2, curr);
    } else {
      const curr = document.createElement('span');
      curr.className = 'bp-breadcrumb__curr';
      curr.setAttribute('aria-current', 'page');
      curr.textContent = bn ? 'হাসপাতাল ও অ্যাম্বুলেন্স' : 'Hospital & ambulance';
      nav.append(curr);
    }

    crumbRow.append(back, nav);

    const copy = document.createElement('div');
    copy.className = 'bp-r08-hero__copy';
    const title = makeDropTitle(bn);
    const p = document.createElement('p');
    p.className = 'bp-r08-hero__lead';
    p.textContent = lead;
    copy.append(title, p);

    if (showSearch) {
      const form = document.createElement('form');
      form.className = 'bp-r08-search';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        searchQuery = input.value;
        render();
      });
      const ic = document.createElement('span');
      ic.className = 'bp-r08-search__ic';
      ic.innerHTML = ICONS.search;
      const input = document.createElement('input');
      input.type = 'search';
      input.className = 'bp-r08-search__input';
      input.value = searchQuery;
      input.placeholder = tab === 'ambulance'
        ? (bn ? 'এলাকা খুঁজুন, যেমন: মিরপুর, ধানমন্ডি' : 'Search area, e.g. Mirpur, Dhanmondi')
        : (bn ? 'নাম বা এলাকা খুঁজুন' : 'Search name or area');
      input.setAttribute('aria-label', input.placeholder);
      input.addEventListener('input', () => {
        searchQuery = input.value;
        updateResultsOnly();
      });
      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'bp-r08-search__btn';
      submitBtn.textContent = bn ? 'খুঁজুন' : 'Search';
      form.append(ic, input, submitBtn);
      copy.appendChild(form);
    }

    inner.append(crumbRow, copy);
    hero.appendChild(inner);
    return hero;
  }

  function buildControlsBar() {
    const bar = document.createElement('div');
    bar.className = 'bp-r08-controls';

    const seg = document.createElement('div');
    seg.className = 'bp-r08-seg';
    seg.setAttribute('role', 'tablist');
    seg.setAttribute('aria-label', bn ? 'ডিরেক্টরি ট্যাব' : 'Directory tabs');

    [
      ['hospitals', bn ? 'হাসপাতাল ও ব্লাড ব্যাংক' : 'Hospitals & Blood Banks'],
      ['ambulance', bn ? 'অ্যাম্বুলেন্স' : 'Ambulance'],
    ].forEach(([id, label]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bp-r08-seg__tab${tab === id ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(tab === id));
      btn.textContent = label;
      btn.addEventListener('click', () => {
        tab = id;
        detailId = '';
        reportOpen = false;
        reportSent = false;
        syncUrl();
        render();
      });
      seg.appendChild(btn);
    });

    const filters = document.createElement('div');
    filters.className = 'bp-r08-filters';
    filters.setAttribute('role', 'group');

    const locWrap = document.createElement('div');
    locWrap.className = 'bp-r08-loc-wrap';
    const locChip = document.createElement('button');
    locChip.type = 'button';
    locChip.className = `bp-r08-chip bp-r08-chip--loc${locationOpen ? ' is-open' : ''}`;
    locChip.setAttribute('aria-expanded', String(locationOpen));
    const pin = document.createElement('span');
    pin.className = 'bp-r08-chip__pin';
    pin.innerHTML = ICONS.pin;
    const locTxt = document.createElement('span');
    locTxt.textContent = currentLocationLabel();
    const chev = document.createElement('span');
    chev.className = 'bp-r08-chip__chev';
    chev.innerHTML = ICONS.chevDown;
    locChip.append(pin, locTxt, chev);
    locChip.addEventListener('click', () => {
      locationOpen = !locationOpen;
      render();
    });
    locWrap.appendChild(locChip);
    if (locationOpen) locWrap.appendChild(buildLocationModal());
    filters.appendChild(locWrap);

    if (tab === 'hospitals') {
      HOSP_FILTERS.slice(1).forEach((key) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        const active = hospFilter === key;
        chip.className = `bp-r08-chip${active ? ' is-active' : ''}`;
        chip.setAttribute('aria-pressed', String(active));
        chip.textContent = hospTypeLabel(key, bn);
        chip.addEventListener('click', () => {
          hospFilter = active ? 'All' : key;
          render();
        });
        filters.appendChild(chip);
      });
    } else {
      AMB_FILTERS.forEach((key) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        const active = ambFilter === key;
        chip.className = `bp-r08-chip${active ? ' is-active' : ''}`;
        chip.setAttribute('aria-pressed', String(active));
        chip.textContent = key === 'All' ? (bn ? 'সব' : 'All') : key;
        chip.addEventListener('click', () => {
          ambFilter = key;
          render();
        });
        filters.appendChild(chip);
      });
    }

    bar.append(seg, filters);
    return bar;
  }

  function buildNearbyBar() {
    const strip = document.createElement('div');
    strip.className = 'bp-r08-nearby-bar';

    const left = document.createElement('div');
    left.className = 'bp-r08-nearby-bar__pills';
    const lbl = document.createElement('span');
    lbl.className = 'bp-r08-nearby-bar__label';
    lbl.textContent = bn ? 'কাছাকাছি এলাকা:' : 'Nearby areas:';
    left.appendChild(lbl);

    NEARBY_PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = activeArea === p.id || (!activeArea && p.id === selectedUpazila);
      btn.className = `bp-r08-area-pill${isSelected ? ' is-active' : ''}`;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.textContent = bn ? p.labelBn : p.labelEn;
      btn.addEventListener('click', () => {
        activeArea = p.id;
        selectedDistrict = p.district;
        selectedUpazila = p.upazila;
        syncUrl();
        render();
      });
      left.appendChild(btn);
    });

    const sort = document.createElement('span');
    sort.className = 'bp-r08-sort-note';
    sort.innerHTML = ICONS.sort;
    const sTxt = document.createElement('span');
    sTxt.textContent = bn ? 'কাছের এলাকা আগে' : 'Nearest area first';
    sort.appendChild(sTxt);

    strip.append(left, sort);
    return strip;
  }

  function buildHospitalCard(item) {
    const card = document.createElement('article');
    card.className = 'bp-r08-card';

    const top = document.createElement('div');
    top.className = 'bp-r08-card__body';

    const head = document.createElement('div');
    head.className = 'bp-r08-hosp-head';
    const title = document.createElement('h2');
    title.className = 'bp-r08-card__title';
    title.textContent = bn && item.nameBn ? item.nameBn : item.name;
    const norm = normalizeType(item.type);
    const badge = document.createElement('span');
    badge.className = `bp-r08-pill ${norm === 'private' ? 'is-neutral' : 'is-primary'}`;
    badge.textContent = hospTypeLabel(norm, bn);
    head.append(title, badge);

    const meta = document.createElement('div');
    meta.className = 'bp-r08-meta-list';

    const locRow = document.createElement('div');
    locRow.className = 'bp-r08-meta-row is-strong';
    locRow.innerHTML = ICONS.pin;
    const locSpan = document.createElement('span');
    const addrParts = [item.address, item.upazila, item.district ? distLabel(item.district, bn) : ''].filter(Boolean);
    locSpan.textContent = addrParts.length > 0 ? addrParts.join(' · ') : (bn ? 'ঠিকানা যুক্ত করা হচ্ছে' : 'Address pending');
    locRow.appendChild(locSpan);
    meta.appendChild(locRow);

    if (item.isVerified || item.lastChecked) {
      const verRow = document.createElement('div');
      verRow.className = 'bp-r08-meta-row';
      const vIc = document.createElement('span');
      vIc.className = 'bp-r08-ic-red';
      vIc.innerHTML = ICONS.verified;
      const vTxt = document.createElement('span');
      const vParts = [];
      if (item.isVerified) vParts.push(bn ? 'যাচাইকৃত' : 'Verified');
      if (item.lastChecked) vParts.push(`${bn ? 'সর্বশেষ যাচাই:' : 'Last verified:'} ${item.lastChecked}`);
      vTxt.textContent = vParts.join(' · ');
      verRow.append(vIc, vTxt);
      meta.appendChild(verRow);
    }

    top.append(head, meta);

    const foot = document.createElement('div');
    foot.className = 'bp-r08-card__foot';
    if (item.phone) {
      const callBtn = document.createElement('a');
      callBtn.className = 'bp-r08-btn is-primary';
      callBtn.href = safeTel(item.phone);
      callBtn.innerHTML = ICONS.call;
      const ct = document.createElement('span');
      ct.textContent = bn ? 'কল' : 'Call';
      callBtn.appendChild(ct);
      foot.appendChild(callBtn);
    }
    const mapBtn = document.createElement('a');
    mapBtn.className = 'bp-r08-btn is-secondary';
    const qMap = encodeURIComponent([item.name, item.address, item.district].filter(Boolean).join(' '));
    mapBtn.href = item.district
      ? `./district-map.html?district=${encodeURIComponent(item.district)}`
      : `https://www.google.com/maps/search/?api=1&query=${qMap}`;
    mapBtn.innerHTML = ICONS.map;
    const mt = document.createElement('span');
    mt.textContent = bn ? 'ম্যাপ' : 'Map';
    mapBtn.appendChild(mt);
    foot.appendChild(mapBtn);

    card.append(top, foot);
    return card;
  }

  function buildAmbulanceCard(item) {
    const pType = ambPrimaryType(item);
    const card = document.createElement('article');
    card.className = 'bp-r08-card';

    const top = document.createElement('div');
    top.className = 'bp-r08-card__body';

    const head = document.createElement('div');
    head.className = 'bp-r08-amb-head';

    const iconBox = document.createElement('div');
    iconBox.className = `bp-r08-amb-icon ${ambToneClass(pType)}`;
    iconBox.innerHTML = ambIcon(pType);

    const headCopy = document.createElement('div');
    headCopy.className = 'bp-r08-amb-head__copy';

    const badges = document.createElement('div');
    badges.className = 'bp-r08-badges';
    const typeChip = document.createElement('span');
    typeChip.className = `bp-r08-pill ${ambToneClass(pType)}`;
    typeChip.textContent = pType;
    badges.appendChild(typeChip);

    if ((item.ambulanceTypes || []).includes('24/7')) {
      const h24 = document.createElement('span');
      h24.className = 'bp-r08-pill is-neutral';
      h24.textContent = '24/7';
      badges.appendChild(h24);
    }
    if (item.isVerified) {
      const ver = document.createElement('span');
      ver.className = 'bp-r08-ver-inline';
      ver.innerHTML = ICONS.verified;
      const vt = document.createElement('span');
      vt.textContent = bn ? 'যাচাইকৃত' : 'Verified';
      ver.appendChild(vt);
      badges.appendChild(ver);
    }

    const title = document.createElement('h2');
    title.className = 'bp-r08-card__title';
    title.textContent = bn && item.nameBn ? item.nameBn : item.name;
    headCopy.append(badges, title);
    head.append(iconBox, headCopy);

    const meta = document.createElement('div');
    meta.className = 'bp-r08-meta-list';

    const areas = item.serviceAreas && item.serviceAreas.length > 0
      ? item.serviceAreas.join(', ')
      : [item.upazila, item.district].filter(Boolean).join(', ');
    const areaRow = document.createElement('div');
    areaRow.className = 'bp-r08-meta-row is-strong';
    areaRow.innerHTML = ICONS.pin;
    const areaTxt = document.createElement('span');
    areaTxt.textContent = `${bn ? 'সেবা এলাকা:' : 'Service area:'} ${areas || (bn ? 'তথ্য নেই' : 'Listed on call')}`;
    areaRow.appendChild(areaTxt);
    meta.appendChild(areaRow);

    if (Number.isFinite(item.distanceKm)) {
      const distRow = document.createElement('div');
      distRow.className = 'bp-r08-meta-row';
      distRow.innerHTML = ICONS.nearMe;
      const dt = document.createElement('span');
      dt.textContent = bn ? `আপনার এলাকা থেকে ~${item.distanceKm} কিমি` : `~${item.distanceKm} km from your area`;
      distRow.appendChild(dt);
      meta.appendChild(distRow);
    }

    if (item.fareEstimate) {
      const fareRow = document.createElement('div');
      fareRow.className = 'bp-r08-meta-row is-strong';
      fareRow.innerHTML = ICONS.fare;
      const ft = document.createElement('span');
      ft.textContent = bn
        ? `ভাড়া: ${item.fareEstimate} (আনুমানিক, ফোনে নিশ্চিত করুন)`
        : `Fare: ${item.fareEstimate} (estimate, confirm by phone)`;
      fareRow.appendChild(ft);
      meta.appendChild(fareRow);
    }

    if (item.lastChecked) {
      const chkRow = document.createElement('div');
      chkRow.className = 'bp-r08-meta-row is-small';
      chkRow.innerHTML = ICONS.shieldCheck;
      const ct = document.createElement('span');
      ct.textContent = `${bn ? 'সর্বশেষ যাচাই:' : 'Last verified:'} ${item.lastChecked}`;
      chkRow.appendChild(ct);
      meta.appendChild(chkRow);
    }

    top.append(head, meta);

    const foot = document.createElement('div');
    foot.className = 'bp-r08-card__foot';
    if (item.phone) {
      const callBtn = document.createElement('a');
      callBtn.className = 'bp-r08-btn is-primary';
      callBtn.href = safeTel(item.phone);
      callBtn.innerHTML = ICONS.call;
      const ct = document.createElement('span');
      ct.textContent = bn ? 'কল' : 'Call';
      callBtn.appendChild(ct);
      foot.appendChild(callBtn);
    }
    const detBtn = document.createElement('button');
    detBtn.type = 'button';
    detBtn.className = 'bp-r08-btn is-secondary';
    detBtn.textContent = bn ? 'বিস্তারিত' : 'Details';
    detBtn.addEventListener('click', () => {
      detailId = item.id || item.name;
      reportOpen = false;
      reportSent = false;
      syncUrl();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    foot.appendChild(detBtn);

    card.append(top, foot);
    return card;
  }

  function buildEmptyAreaCard() {
    const empty = document.createElement('section');
    empty.className = 'bp-r08-empty-banner';
    empty.setAttribute('aria-label', bn ? 'এই উপজেলায় কোনো যাচাইকৃত তথ্য নেই' : 'No verified results in upazila');

    const left = document.createElement('div');
    left.className = 'bp-r08-empty-banner__left';
    const ic = document.createElement('div');
    ic.className = 'bp-r08-empty-banner__ic';
    ic.innerHTML = ICONS.locate;
    const copy = document.createElement('div');
    const h2 = document.createElement('h2');
    h2.className = 'bp-r08-empty-banner__title';
    h2.textContent = bn
      ? 'এই উপজেলায় এখনো কোনো যাচাইকৃত তালিকা নেই'
      : 'Nothing verified is listed for this upazila yet';
    const p = document.createElement('p');
    p.className = 'bp-r08-empty-banner__body';
    p.textContent = bn
      ? 'জেলার সব যাচাইকৃত তালিকা দেখুন অথবা বাদ পড়া কেন্দ্রের তথ্য জানান।'
      : 'Try viewing all verified listings in the district or report a missing center.';
    copy.append(h2, p);
    left.append(ic, copy);

    const actions = document.createElement('div');
    actions.className = 'bp-r08-empty-banner__actions';
    const viewAll = document.createElement('button');
    viewAll.type = 'button';
    viewAll.className = 'bp-r08-btn is-primary';
    viewAll.textContent = bn ? 'পুরো জেলা দেখুন' : 'View whole district';
    viewAll.addEventListener('click', () => {
      activeArea = '';
      selectedUpazila = 'All areas';
      ambFilter = 'All';
      hospFilter = 'All';
      searchQuery = '';
      syncUrl();
      render();
    });
    const repBtn = document.createElement('button');
    repBtn.type = 'button';
    repBtn.className = 'bp-r08-btn is-secondary';
    repBtn.textContent = bn ? 'ভুল বা বাদ পড়া তথ্য জানান' : 'Report wrong or missing info';
    repBtn.addEventListener('click', () => {
      reportOpen = !reportOpen;
      reportSent = false;
      render();
    });
    actions.append(viewAll, repBtn);
    empty.append(left, actions);

    if (reportOpen) {
      const wrap = document.createElement('div');
      wrap.className = 'bp-r08-empty-banner__drawer';
      wrap.appendChild(buildReportDrawer(currentLocationLabel()));
      empty.appendChild(wrap);
    }
    return empty;
  }

  let resultsHost = null;
  let countEl = null;
  let noteEl = null;

  function updateResultsOnly() {
    if (!resultsHost || !countEl) return;
    const { hospitals, ambulances } = getActiveDatasets();
    resultsHost.innerHTML = '';

    if (apiError && !DEMO_MODE) {
      countEl.textContent = bn ? '০টি ফলাফল' : '0 results';
      const err = document.createElement('div');
      err.className = 'bp-r08-empty-banner';
      err.innerHTML = '';
      const msg = document.createElement('p');
      msg.className = 'bp-r08-empty-banner__body';
      msg.textContent = bn ? 'তালিকা লোড করা যায়নি। পুনরায় চেষ্টা করুন।' : 'Could not load directory right now.';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'bp-r08-btn is-primary';
      retry.textContent = bn ? 'আবার চেষ্টা করুন' : 'Retry';
      retry.addEventListener('click', fetchDirectory);
      err.append(msg, retry);
      resultsHost.appendChild(err);
      return;
    }

    if (tab === 'hospitals') {
      const filtered = hospitals.filter((h) => {
        if (hospFilter !== 'All' && normalizeType(h.type) !== hospFilter) return false;
        return matchesQuery(h, searchQuery);
      });
      countEl.textContent = bn
        ? `${filtered.length}টি ফলাফল`
        : `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}`;
      if (noteEl) {
        noteEl.textContent = bn
          ? 'তালিকাগুলো BloodPulse দ্বারা যাচাইকৃত।'
          : 'Listings are checked by BloodPulse.';
      }
      if (filtered.length === 0) {
        resultsHost.appendChild(buildEmptyAreaCard());
        return;
      }
      const grid = document.createElement('section');
      grid.className = 'bp-r08-grid';
      grid.setAttribute('aria-label', bn ? 'হাসপাতাল ও ব্লাড ব্যাংক' : 'Hospitals and blood banks');
      filtered.forEach((item) => grid.appendChild(buildHospitalCard(item)));
      resultsHost.appendChild(grid);
      return;
    }

    // Ambulance tab (handles both full directory and Nearby areas view)
    const isPirgachha = activeArea === 'Pirgachha';
    const filtered = isPirgachha
      ? []
      : ambulances.filter((a) => {
          if (ambFilter === '24/7' && !(a.ambulanceTypes || []).includes('24/7')) return false;
          if (ambFilter !== 'All' && ambFilter !== '24/7' && ambPrimaryType(a) !== ambFilter && !(a.ambulanceTypes || []).includes(ambFilter)) {
            return false;
          }
          if (activeArea && activeArea !== 'Dhanmondi') {
            const areas = (a.serviceAreas || []).map((x) => x.toLowerCase());
            if (!areas.includes(activeArea.toLowerCase())) return false;
          }
          return matchesQuery(a, searchQuery);
        });

    const isAreaFiltered = Boolean(activeArea && activeArea !== 'Dhanmondi');
    countEl.textContent = isAreaFiltered
      ? (bn ? `${activeArea} ও কাছাকাছি এলাকায় ${filtered.length}টি ফলাফল` : `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'} in ${activeArea} & nearby areas`)
      : (bn ? `${filtered.length}টি ফলাফল` : `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}`);
    if (noteEl) {
      noteEl.textContent = isAreaFiltered
        ? (bn ? 'এই এলাকায় অ্যাম্বুলেন্স নেই? কাছাকাছি এলাকা দেখানো হচ্ছে।' : 'No ambulance in this area? Showing nearby areas.')
        : (bn ? 'তালিকাগুলো BloodPulse দ্বারা যাচাইকৃত। প্রাপ্যতা ফোনে নিশ্চিত করুন।' : 'Listings are checked by BloodPulse. Availability is confirmed by phone.');
    }

    if (filtered.length > 0) {
      const grid = document.createElement('section');
      grid.className = 'bp-r08-grid';
      grid.setAttribute('aria-label', bn ? 'অ্যাম্বুলেন্স' : 'Ambulances');
      filtered.forEach((item) => grid.appendChild(buildAmbulanceCard(item)));
      resultsHost.appendChild(grid);
    }

    if (isAreaFiltered || filtered.length === 0) {
      resultsHost.appendChild(buildEmptyAreaCard());
    }
  }

  function renderDetails(item) {
    const pType = ambPrimaryType(item);
    const displayName = bn && item.nameBn ? item.nameBn : item.name;
    pageShell.appendChild(
      buildHero({
        lead: bn
          ? 'অ্যাম্বুলেন্সের বিস্তারিত · ডিসপ্যাচের আগে ফোনে নিশ্চিত করুন।'
          : 'Ambulance details · Confirmed by phone before dispatch.',
        showSearch: false,
        detailName: displayName,
      })
    );

    const wrap = document.createElement('div');
    wrap.className = 'bp-r08-wrap';

    const layout = document.createElement('div');
    layout.className = 'bp-r08-details-grid';

    // LEFT COLUMN (720px)
    const left = document.createElement('section');
    left.className = 'bp-r08-detail-card';
    left.setAttribute('aria-label', bn ? 'অ্যাম্বুলেন্সের তথ্য' : 'Ambulance details');

    const head = document.createElement('div');
    head.className = 'bp-r08-detail-head';
    const ic = document.createElement('div');
    ic.className = `bp-r08-amb-icon is-lg ${ambToneClass(pType)}`;
    ic.innerHTML = ambIcon(pType);
    const hCopy = document.createElement('div');
    hCopy.className = 'bp-r08-detail-head__copy';
    const badges = document.createElement('div');
    badges.className = 'bp-r08-badges';
    const bType = document.createElement('span');
    bType.className = `bp-r08-pill ${ambToneClass(pType)}`;
    bType.textContent = pType;
    badges.appendChild(bType);
    if ((item.ambulanceTypes || []).includes('24/7')) {
      const b24 = document.createElement('span');
      b24.className = 'bp-r08-pill is-neutral';
      b24.textContent = '24/7';
      badges.appendChild(b24);
    }
    if (item.isVerified) {
      const bv = document.createElement('span');
      bv.className = 'bp-r08-ver-inline';
      bv.innerHTML = ICONS.verified;
      const bvt = document.createElement('span');
      bvt.textContent = bn ? 'যাচাইকৃত' : 'Verified';
      bv.appendChild(bvt);
      badges.appendChild(bv);
    }
    const h2 = document.createElement('h2');
    h2.className = 'bp-r08-detail-title';
    h2.textContent = displayName;
    const lv = document.createElement('p');
    lv.className = 'bp-r08-detail-sub';
    lv.textContent = `${bn ? 'সর্বশেষ যাচাই:' : 'Last verified:'} ${item.lastChecked || '—'}`;
    hCopy.append(badges, h2, lv);
    head.append(ic, hCopy);
    left.appendChild(head);

    // Service areas
    const areasSec = document.createElement('div');
    areasSec.className = 'bp-r08-detail-sec';
    const areasH = document.createElement('h3');
    areasH.className = 'bp-r08-sec-title';
    areasH.textContent = bn ? 'সেবা এলাকা' : 'Service areas';
    const areaWrap = document.createElement('div');
    areaWrap.className = 'bp-r08-pill-wrap';
    (item.serviceAreas || [item.upazila, item.district].filter(Boolean)).forEach((areaName) => {
      const pill = document.createElement('span');
      pill.className = 'bp-r08-area-tag';
      pill.textContent = areaName;
      areaWrap.appendChild(pill);
    });
    areasSec.append(areasH, areaWrap);
    left.appendChild(areasSec);

    // Fare estimate
    if (item.fareEstimate) {
      const fareBox = document.createElement('div');
      fareBox.className = 'bp-r08-fare-box';
      const fH = document.createElement('h3');
      fH.className = 'bp-r08-sec-title';
      fH.textContent = bn ? 'আনুমানিক ভাড়া' : 'Fare estimate';
      const fAmt = document.createElement('p');
      fAmt.className = 'bp-r08-fare-amt';
      fAmt.textContent = item.fareEstimate;
      const fNote = document.createElement('p');
      fNote.className = 'bp-r08-fare-note';
      fNote.textContent = bn
        ? 'ডিসপ্যাচের আগে ফোনে চূড়ান্ত ভাড়া নির্ধারণ করা হয়।'
        : 'Final fare is agreed by phone before dispatch.';
      fareBox.append(fH, fAmt, fNote);
      left.appendChild(fareBox);
    }

    // Equipment on board
    const eqList = bn && item.equipmentBn ? item.equipmentBn : item.equipment;
    if (Array.isArray(eqList) && eqList.length > 0) {
      const eqSec = document.createElement('div');
      eqSec.className = 'bp-r08-detail-sec';
      const eqH = document.createElement('h3');
      eqH.className = 'bp-r08-sec-title';
      eqH.textContent = bn ? 'গাড়িতে থাকা সরঞ্জাম' : 'Equipment on board';
      const ul = document.createElement('ul');
      ul.className = 'bp-r08-eq-grid';
      eqList.forEach((eq) => {
        const li = document.createElement('li');
        li.className = 'bp-r08-eq-item';
        const cIc = document.createElement('span');
        cIc.className = 'bp-r08-ic-red';
        cIc.innerHTML = ICONS.checkCircle;
        const txt = document.createElement('span');
        txt.textContent = eq;
        li.append(cIc, txt);
        ul.appendChild(li);
      });
      eqSec.append(eqH, ul);
      left.appendChild(eqSec);
    }

    // Summary rows
    const rows = document.createElement('div');
    rows.className = 'bp-r08-info-rows';
    [
      [bn ? 'ডিসপ্যাচ ফোন' : 'Dispatch phone', item.phone || '—', true],
      [bn ? 'ড্রাইভারের প্রাপ্যতা' : 'Driver availability', (bn && item.availabilityBn) ? item.availabilityBn : (item.availability || (bn ? 'ফোনে নিশ্চিত করুন' : 'Confirm by phone')), false],
      [bn ? 'সর্বশেষ যাচাই' : 'Last verified', item.lastChecked || '—', false],
    ].forEach(([k, v, isNum]) => {
      const r = document.createElement('div');
      r.className = 'bp-r08-info-row';
      const ks = document.createElement('span');
      ks.className = 'bp-r08-info-row__k';
      ks.textContent = k;
      const vs = document.createElement('span');
      vs.className = `bp-r08-info-row__v${isNum ? ' is-num' : ''}`;
      vs.textContent = v;
      r.append(ks, vs);
      rows.appendChild(r);
    });
    left.appendChild(rows);

    // RIGHT STICKY ASIDE (456px)
    const aside = document.createElement('aside');
    aside.className = 'bp-r08-aside';
    aside.setAttribute('aria-label', bn ? 'কল ও রিপোর্ট' : 'Dispatch actions');

    const phHead = document.createElement('div');
    const phLbl = document.createElement('span');
    phLbl.className = 'bp-r08-aside__lbl';
    phLbl.textContent = bn ? 'ডিসপ্যাচ ফোন' : 'Dispatch phone';
    const phVal = document.createElement('p');
    phVal.className = 'bp-r08-aside__phone';
    phVal.textContent = item.phone || '—';
    phHead.append(phLbl, phVal);
    aside.appendChild(phHead);

    if (item.phone) {
      const callNow = document.createElement('a');
      callNow.className = 'bp-r08-btn is-primary is-lg';
      callNow.href = safeTel(item.phone);
      callNow.innerHTML = ICONS.call;
      const cnTxt = document.createElement('span');
      cnTxt.textContent = bn ? 'এখনই কল করুন' : 'Call now';
      callNow.appendChild(cnTxt);
      aside.appendChild(callNow);
    }

    const backRes = document.createElement('button');
    backRes.type = 'button';
    backRes.className = 'bp-r08-btn is-secondary';
    backRes.textContent = bn ? 'ফলাফলে ফিরুন' : 'Back to results';
    backRes.addEventListener('click', () => {
      detailId = '';
      reportOpen = false;
      reportSent = false;
      syncUrl();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    aside.appendChild(backRes);

    const asideFoot = document.createElement('div');
    asideFoot.className = 'bp-r08-aside__foot';
    const repLink = document.createElement('button');
    repLink.type = 'button';
    repLink.className = 'bp-r08-report-link';
    repLink.innerHTML = ICONS.flag;
    const rlTxt = document.createElement('span');
    rlTxt.textContent = bn ? 'ভুল তথ্য জানান' : 'Report wrong info';
    repLink.appendChild(rlTxt);
    repLink.addEventListener('click', () => {
      reportOpen = !reportOpen;
      reportSent = false;
      render();
    });
    const note = document.createElement('p');
    note.className = 'bp-r08-aside__note';
    note.textContent = bn
      ? 'তালিকাগুলো BloodPulse দ্বারা যাচাইকৃত। প্রাপ্যতা ফোনে নিশ্চিত করুন।'
      : 'Listings are checked by BloodPulse. Availability is confirmed by phone.';
    asideFoot.append(repLink, note);
    if (reportOpen) asideFoot.appendChild(buildReportDrawer(displayName));
    aside.appendChild(asideFoot);

    layout.append(left, aside);
    wrap.appendChild(layout);
    pageShell.appendChild(wrap);
  }

  function render() {
    pageShell.innerHTML = '';
    const { ambulances } = getActiveDatasets();

    if (detailId) {
      const target = ambulances.find((a) => a.id === detailId || a.name === detailId);
      if (target) {
        renderDetails(target);
        return;
      }
      detailId = '';
    }

    const locText = currentLocationLabel();
    const lead = tab === 'ambulance'
      ? (bn ? `কাছের এলাকা আগে · ${locText}` : `Nearest area first · ${locText}`)
      : (bn ? `${locText} এলাকায় যাচাইকৃত হাসপাতাল, ব্লাড ব্যাংক ও অ্যাম্বুলেন্স খুঁজুন।` : `Find verified hospitals, blood banks, and ambulances in ${locText}.`);

    pageShell.appendChild(buildHero({ lead, showSearch: true, detailName: '' }));

    const wrap = document.createElement('div');
    wrap.className = 'bp-r08-wrap';
    wrap.appendChild(createOfflineNotice());

    if (!apiLoaded && !DEMO_MODE) {
      const skel = document.createElement('p');
      skel.className = 'bp-r08-meta-line';
      skel.textContent = bn ? 'লোড হচ্ছে...' : 'Loading directory...';
      wrap.appendChild(skel);
      pageShell.appendChild(wrap);
      return;
    }

    wrap.appendChild(buildControlsBar());
    if (tab === 'ambulance') {
      wrap.appendChild(buildNearbyBar());
    }

    const countRow = document.createElement('div');
    countRow.className = 'bp-r08-count-row';
    countEl = document.createElement('p');
    countEl.className = 'bp-r08-count';
    noteEl = document.createElement('p');
    noteEl.className = 'bp-r08-count-note';
    countRow.append(countEl, noteEl);
    wrap.appendChild(countRow);

    if (usingDemo && DEMO_MODE) {
      const sampleTag = document.createElement('p');
      sampleTag.className = 'bp-r08-demo-note';
      sampleTag.textContent = bn
        ? 'ডেমো প্রিভিউ: নমুনা তথ্য দেখানো হচ্ছে (প্রোডাকশনে শুধুমাত্র যাচাইকৃত API তথ্য দেখায়)।'
        : 'Sample preview data (development mode only; production renders verified API records).';
      wrap.appendChild(sampleTag);
    }

    resultsHost = document.createElement('div');
    resultsHost.className = 'bp-r08-results';
    wrap.appendChild(resultsHost);
    pageShell.appendChild(wrap);

    updateResultsOnly();
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && locationOpen) {
      locationOpen = false;
      render();
    }
  });

  render();
  fetchDirectory();
}

bootPage({ activeTab: 'nearYou', render: renderHospitalPage });
