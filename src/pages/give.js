import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang, t } from '../shared/i18n.js';
import { attachLiquidCardClick } from '../shared/motion.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createCallout,
  createSegmentedTabs,
  createField,
  createBadge,
} from '../shared/ui.js';

const DIVISIONS = ['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];

function resolveInitialDistrict() {
  try {
    const q = (new URLSearchParams(window.location.search).get('district') || '').trim().toLowerCase();
    if (!q) return null;
    return DISTRICTS.find((d) => d.id === q || d.nameEn.toLowerCase() === q) || null;
  } catch {
    return null;
  }
}

/**
 * E4: Mocked donor registration submission adapter (never calls production API).
 */
async function mockSubmitDonorRegistration(payload) {
  await new Promise((r) => setTimeout(r, 650));
  return { ok: true, id: `demo-${Date.now()}`, district: payload.district };
}

function buildR02DonorFormUI(lang) {
  const bn = lang === 'bn';
  const sec = createSection(
    bn ? 'সাধারণ রক্তদাতা নিবন্ধন (R02)' : 'Normal donor registration',
    bn ? 'কোনো OTP নেই · বয়স ১৮–৬৫ · রক্তদানের বিরতি ৯০ দিন।' : 'No OTP · Age 18–65 · 90-day interval between donations.'
  );
  sec.id = 'r02-donor-form';

  const form = document.createElement('form');
  form.className = 'bp-card bp-r02-form';
  form.noValidate = true;

  // 1. Name + instant tick
  const nameF = createField({ id: 'r02-name', label: bn ? 'পূর্ণ নাম' : 'Full name', placeholder: bn ? 'আপনার পূর্ণ নাম' : 'Your full name' });
  const nameTick = document.createElement('span');
  nameTick.className = 'bp-field-status';
  nameTick.setAttribute('aria-live', 'polite');
  nameF.el.appendChild(nameTick);
  nameF.input.addEventListener('input', () => {
    const ok = nameF.input.value.trim().length >= 2;
    nameTick.textContent = ok ? '✓' : '';
    nameTick.classList.toggle('is-ok', ok);
  });

  // 2. Email + live check state
  const emailF = createField({ id: 'r02-email', label: bn ? 'ইমেইল' : 'Email address', type: 'email', placeholder: 'name@example.com' });
  const emailState = document.createElement('span');
  emailState.className = 'bp-field-status';
  emailState.setAttribute('aria-live', 'polite');
  emailF.el.appendChild(emailState);
  emailF.input.addEventListener('input', () => {
    const v = emailF.input.value.trim();
    if (!v) { emailState.textContent = ''; emailState.classList.remove('is-ok', 'is-err'); return; }
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    emailState.textContent = valid ? (bn ? '✓ বৈধ ইমেইল' : '✓ Valid email') : (bn ? 'সঠিক ইমেইল দিন' : 'Enter a valid email');
    emailState.classList.toggle('is-ok', valid);
    emailState.classList.toggle('is-err', !valid);
  });

  // 3. 11-digit phone with +880 country code
  const phoneWrap = document.createElement('div');
  phoneWrap.className = 'bp-field';
  const phoneLbl = document.createElement('label');
  phoneLbl.className = 'bp-field__label';
  phoneLbl.htmlFor = 'r02-phone';
  phoneLbl.textContent = bn ? 'ফোন নম্বর (১১ ডিজিট)' : 'Phone number (11 digits)';
  const phoneRow = document.createElement('div');
  phoneRow.className = 'bp-phone-row';
  const cc = document.createElement('span');
  cc.className = 'bp-phone-cc';
  cc.textContent = '+880';
  const phoneInput = document.createElement('input');
  phoneInput.id = 'r02-phone';
  phoneInput.type = 'tel';
  phoneInput.className = 'bp-field__input';
  phoneInput.placeholder = '01XXXXXXXXX';
  phoneInput.maxLength = 11;
  phoneRow.append(cc, phoneInput);
  const phoneState = document.createElement('span');
  phoneState.className = 'bp-field-status';
  phoneWrap.append(phoneLbl, phoneRow, phoneState);
  phoneInput.addEventListener('input', () => {
    const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
    phoneInput.value = digits;
    const ok = /^01\d{9}$/.test(digits);
    phoneState.textContent = digits ? (ok ? '✓ 11 digits' : (bn ? '০১ দিয়ে শুরু ১১ ডিজিট দিন' : '11 digits starting with 01')) : '';
    phoneState.classList.toggle('is-ok', ok);
    phoneState.classList.toggle('is-err', Boolean(digits) && !ok);
  });

  // 4. Password + strength
  const passF = createField({ id: 'r02-pass', label: bn ? 'পাসওয়ার্ড' : 'Password', type: 'password', placeholder: '••••••••' });
  const passStrength = document.createElement('span');
  passStrength.className = 'bp-field-status';
  passF.el.appendChild(passStrength);

  // 5. Confirm password + match
  const confF = createField({ id: 'r02-pass-confirm', label: bn ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm password', type: 'password', placeholder: '••••••••' });
  const confState = document.createElement('span');
  confState.className = 'bp-field-status';
  confF.el.appendChild(confState);

  function syncPasswords() {
    const p = passF.input.value;
    const score = (p.length >= 8 ? 1 : 0) + (/[A-Z]/.test(p) ? 1 : 0) + (/\d/.test(p) ? 1 : 0) + (/[^A-Za-z0-9]/.test(p) ? 1 : 0);
    passStrength.textContent = !p ? '' : score >= 3 ? (bn ? 'শক্তিশালী' : 'Strong') : score === 2 ? (bn ? 'মাঝারি' : 'Medium') : (bn ? 'দুর্বল' : 'Weak');
    passStrength.classList.toggle('is-ok', score >= 3);
    passStrength.classList.toggle('is-err', Boolean(p) && score < 2);
    const c = confF.input.value;
    if (!c) { confState.textContent = ''; confState.classList.remove('is-ok', 'is-err'); return; }
    const match = c === p;
    confState.textContent = match ? (bn ? '✓ মিলেছে' : '✓ Passwords match') : (bn ? 'পাসওয়ার্ড মেলেনি' : 'Does not match');
    confState.classList.toggle('is-ok', match);
    confState.classList.toggle('is-err', !match);
  }
  passF.input.addEventListener('input', syncPasswords);
  confF.input.addEventListener('input', syncPasswords);

  // 6. Gender toggle
  let selectedGender = 'male';
  const genderWrap = document.createElement('div');
  genderWrap.className = 'bp-field';
  const genderLbl = document.createElement('span');
  genderLbl.className = 'bp-field__label';
  genderLbl.textContent = bn ? 'লিঙ্গ' : 'Gender';
  const genderTabs = createSegmentedTabs({
    tabs: [
      { id: 'male', label: bn ? 'পুরুষ' : 'Male' },
      { id: 'female', label: bn ? 'মহিলা' : 'Female' },
      { id: 'other', label: bn ? 'অন্যান্য' : 'Other' },
    ],
    activeId: selectedGender,
    onChange: (id) => { selectedGender = id; },
  });
  genderWrap.append(genderLbl, genderTabs);

  // 7. Blood group, Division & District (pre-filled from map URL)
  const initialDist = resolveInitialDistrict();
  const bloodF = createField({
    id: 'r02-blood',
    label: bn ? 'রক্তের গ্রুপ' : 'Blood group',
    type: 'select',
    options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => ({ value: g, label: g })),
  });
  const divF = createField({
    id: 'r02-division',
    label: bn ? 'বিভাগ' : 'Division',
    type: 'select',
    options: DIVISIONS.map((d) => ({ value: d, label: d })),
    value: initialDist ? initialDist.division : 'Dhaka',
  });
  const distF = createField({
    id: 'r02-district',
    label: bn ? 'জেলা' : 'District',
    type: 'select',
    options: DISTRICTS.map((d) => ({ value: d.nameEn, label: bn && d.nameBn ? d.nameBn : d.nameEn })),
    value: initialDist ? initialDist.nameEn : 'Dhaka',
  });
  divF.input.addEventListener('change', () => {
    const first = DISTRICTS.find((d) => d.division === divF.input.value);
    if (first) distF.input.value = first.nameEn;
  });

  // 8. DOB (age 18-65) & Last donation date (90-day interval)
  const dobF = createField({ id: 'r02-dob', label: bn ? 'জন্ম তারিখ (বয়স ১৮–৬৫)' : 'Date of birth (age 18–65)', type: 'date' });
  const dobState = document.createElement('span');
  dobState.className = 'bp-field-status';
  dobF.el.appendChild(dobState);
  dobF.input.addEventListener('change', () => {
    if (!dobF.input.value) return;
    const age = (Date.now() - new Date(dobF.input.value).getTime()) / (365.25 * 24 * 3600 * 1000);
    const ok = age >= 18 && age <= 65;
    dobState.textContent = ok ? (bn ? '✓ যোগ্য বয়স' : '✓ Eligible age (18–65)') : (bn ? 'বয়স ১৮–৬৫ হতে হবে' : 'Must be between 18 and 65');
    dobState.classList.toggle('is-ok', ok);
    dobState.classList.toggle('is-err', !ok);
  });

  const lastDateF = createField({ id: 'r02-last-date', label: bn ? 'সর্বশেষ রক্তদানের তারিখ (৯০ দিনের বিরতি)' : 'Last donation date (90-day interval)', type: 'date' });
  const lastState = document.createElement('span');
  lastState.className = 'bp-field-status';
  lastDateF.el.appendChild(lastState);
  lastDateF.input.addEventListener('change', () => {
    if (!lastDateF.input.value) { lastState.textContent = ''; return; }
    const days = Math.floor((Date.now() - new Date(lastDateF.input.value).getTime()) / (24 * 3600 * 1000));
    const ok = days >= 90;
    lastState.textContent = ok
      ? (bn ? `✓ ${days} দিন হয়েছে (যোগ্য)` : `✓ ${days} days ago (eligible)`)
      : (bn ? `আরও ${Math.max(1, 90 - days)} দিন অপেক্ষা করুন` : `${Math.max(1, 90 - days)} days left in 90-day rest`);
    lastState.classList.toggle('is-ok', ok);
    lastState.classList.toggle('is-err', !ok);
  });

  // 9. Photo picker (Camera / Gallery / File)
  const photoWrap = document.createElement('div');
  photoWrap.className = 'bp-field';
  const photoLbl = document.createElement('span');
  photoLbl.className = 'bp-field__label';
  photoLbl.textContent = bn ? 'ছবি যোগ করুন (ক্যামেরা / গ্যালারি / ফাইল)' : 'Profile photo (Camera / Gallery / File)';
  const photoActions = document.createElement('div');
  photoActions.className = 'bp-photo-picker-row';
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.hidden = true;
  const camBtn = createButton({ label: bn ? 'ক্যামেরা' : 'Camera', variant: 'secondary', onClick: () => { fileInput.setAttribute('capture', 'user'); fileInput.click(); } });
  const galBtn = createButton({ label: bn ? 'গ্যালারি / ফাইল' : 'Gallery / File', variant: 'secondary', onClick: () => { fileInput.removeAttribute('capture'); fileInput.click(); } });
  const photoPreview = document.createElement('span');
  photoPreview.className = 'bp-field-status';
  fileInput.addEventListener('change', () => {
    const f = fileInput.files && fileInput.files[0];
    photoPreview.textContent = f ? `✓ ${f.name}` : '';
    photoPreview.classList.toggle('is-ok', Boolean(f));
  });
  photoActions.append(camBtn, galBtn, fileInput);
  photoWrap.append(photoLbl, photoActions, photoPreview);

  // 0. R02 Student vs Civilian Form toggle
  let donorRole = 'student';
  const roleWrap = document.createElement('div');
  roleWrap.className = 'bp-field';
  const roleLbl = document.createElement('span');
  roleLbl.className = 'bp-field__label';
  roleLbl.textContent = bn ? 'নিবন্ধনের ধরন (শিক্ষার্থী / সাধারণ)' : 'Registration type (Student / Civilian)';
  const roleExtra = document.createElement('div');
  roleExtra.className = 'bp-grid-2';

  const stuInstF = createField({ id: 'r02-stu-inst', label: bn ? 'শিক্ষাপ্রতিষ্ঠান' : 'University / College / School', placeholder: bn ? 'যেমন: ঢাকা বিশ্ববিদ্যালয়' : 'e.g. Dhaka University' });
  const stuDeptF = createField({ id: 'r02-stu-dept', label: bn ? 'বিভাগ / শ্রেণি ও ব্যাচ' : 'Department / Class & Batch', placeholder: bn ? 'যেমন: CSE, ২০২২ ব্যাচ' : 'e.g. CSE, Batch 2022' });
  const civJobF = createField({ id: 'r02-civ-job', label: bn ? 'পেশা / প্রতিষ্ঠান' : 'Occupation / Organization', placeholder: bn ? 'যেমন: প্রকৌশলী, শিক্ষক' : 'e.g. Engineer, Teacher' });
  const civAreaF = createField({ id: 'r02-civ-area', label: bn ? 'এলাকা / কর্মস্থল' : 'Area / Neighborhood', placeholder: bn ? 'যেমন: ধানমন্ডি' : 'e.g. Dhanmondi' });

  function renderRoleFields() {
    roleExtra.innerHTML = '';
    if (donorRole === 'student') roleExtra.append(stuInstF.el, stuDeptF.el);
    else roleExtra.append(civJobF.el, civAreaF.el);
  }
  const roleTabs = createSegmentedTabs({
    tabs: [
      { id: 'student', label: bn ? 'শিক্ষার্থী (Student)' : 'Student Form' },
      { id: 'civilian', label: bn ? 'সাধারণ (Civilian)' : 'Civilian Form' },
    ],
    activeId: donorRole,
    onChange: (id) => {
      donorRole = id;
      renderRoleFields();
    },
  });
  roleWrap.append(roleLbl, roleTabs);
  renderRoleFields();

  const grid = document.createElement('div');
  grid.className = 'bp-grid-2';
  grid.append(nameF.el, emailF.el, phoneWrap, passF.el, confF.el, genderWrap, bloodF.el, divF.el, distF.el, dobF.el, lastDateF.el, photoWrap);

  const statusBox = document.createElement('div');
  statusBox.setAttribute('aria-live', 'polite');

  const submitBtn = createButton({ label: bn ? 'নিবন্ধন সম্পন্ন করুন' : 'Complete registration', variant: 'primary', rtlFill: true });
  submitBtn.type = 'submit';

  let undoTimer = null;
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    statusBox.innerHTML = '';
    const nameOk = nameF.input.value.trim().length >= 2;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailF.input.value.trim());
    const phoneOk = /^01\d{9}$/.test(phoneInput.value.trim());
    const passOk = passF.input.value.length >= 6 && passF.input.value === confF.input.value;
    if (!nameOk || !emailOk || !phoneOk || !passOk) {
      statusBox.appendChild(createCallout({
        variant: 'warn',
        title: bn ? 'তথ্য যাচাই করুন' : 'Please check required fields',
        text: bn ? 'নাম, বৈধ ইমেইল, ১১ ডিজিটের ফোন এবং মিল থাকা পাসওয়ার্ড দিন।' : 'Enter your name, valid email, 11-digit phone, and matching password.',
      }));
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    const origText = submitBtn.textContent;
    submitBtn.textContent = bn ? 'প্রস্তুত হচ্ছে…' : 'Submitting…';

    // 4.5s Undo bar before mocked adapter finalizes
    const undoBar = document.createElement('div');
    undoBar.className = 'bp-undo-bar';
    const undoMsg = document.createElement('span');
    undoMsg.textContent = bn ? 'নিবন্ধন পাঠানো হচ্ছে…' : 'Sending registration…';
    const undoBtn = createButton({ label: bn ? 'বাতিল (Undo)' : 'Undo', variant: 'secondary' });
    undoBar.append(undoMsg, undoBtn);
    document.body.appendChild(undoBar);

    let canceled = false;
    undoBtn.addEventListener('click', () => {
      canceled = true;
      clearTimeout(undoTimer);
      undoBar.remove();
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      submitBtn.textContent = origText;
    });

    undoTimer = setTimeout(async () => {
      if (canceled) return;
      await mockSubmitDonorRegistration({
        name: nameF.input.value.trim(),
        email: emailF.input.value.trim(),
        phone: `+880${phoneInput.value.trim()}`,
        gender: selectedGender,
        bloodGroup: bloodF.input.value,
        district: distF.input.value,
      });
      undoBar.remove();
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      submitBtn.textContent = origText;
      statusBox.innerHTML = '';
      statusBox.appendChild(
        createCallout({
          title: bn ? 'নিবন্ধন সফল হয়েছে (নমুনা)' : 'Registration complete (Demo)',
          text: bn
            ? 'রক্তের অনুরোধ ও নোটিফিকেশন BloodPulse অ্যাপ ও ওয়েব অ্যাপের ভেতরে পাবেন।'
            : 'Blood requests and notifications are handled inside the BloodPulse App and Web App.',
        })
      );
      statusBox.appendChild(createButton({ label: t('commonOpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }));
    }, 1800);
  });

  form.append(roleWrap, roleExtra, grid, createBadge(bn ? 'স্বেচ্ছায় ও বিনামূল্যে · ৯০ দিনের বিরতি · বয়স ১৮–৬৫' : 'Voluntary & free · 90-day interval · Age 18–65', 'info'), submitBtn, statusBox);
  sec.appendChild(form);
  return sec;
}

function renderGive(main) {
  const lang = getLang();

  // E1: Remove top "Open web app" and "Get the app" buttons
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('giveTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('giveTitle'),
      lead: t('giveLead'),
    }).el
  );
  main.appendChild(heroBand);

  // E2: Exactly 3 cards (Normal, Thalassemia, Dengue) in 3 distinct red shades, whole card clickable with liquid fill + animated icon
  const pathways = createSection(t('giveChooseHead'));
  const cardsGrid = document.createElement('div');
  cardsGrid.className = 'bp-grid-3 bp-donor-choice-grid';

  let formMount = null;
  function openNormalForm() {
    if (!formMount) return;
    formMount.hidden = false;
    formMount.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const choiceDefs = [
    {
      shade: 'shade-1',
      icon: ICONS.heart,
      title: t('giveNormalTitle'),
      desc: t('giveNormalDesc'),
      onClick: openNormalForm,
    },
    {
      shade: 'shade-2',
      icon: ICONS.nearYou,
      title: t('giveThalTitle'),
      desc: t('giveThalDesc'),
      href: './thalassemia.html',
    },
    {
      shade: 'shade-3',
      icon: ICONS.blood,
      title: t('giveDengueTitle'),
      badge: t('commonPlateletsOnly'),
      desc: t('giveDengueDesc'),
      href: './dengue.html',
    },
  ];

  choiceDefs.forEach((c) => {
    const el = document.createElement(c.href ? 'a' : 'button');
    if (c.href) el.href = c.href;
    else el.type = 'button';
    el.className = `bp-donor-choice-card bp-donor-choice-card--${c.shade}`;
    const iconBox = document.createElement('span');
    iconBox.className = 'bp-donor-choice-card__icon';
    iconBox.innerHTML = c.icon;
    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.textContent = c.title;
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.textContent = c.desc;
    el.append(iconBox, h);
    if (c.badge) el.appendChild(createBadge(c.badge, 'primary'));
    el.appendChild(p);
    attachLiquidCardClick(el);
    if (c.onClick) el.addEventListener('click', c.onClick);
    cardsGrid.appendChild(el);
  });

  pathways.appendChild(cardsGrid);
  main.appendChild(pathways);

  formMount = document.createElement('div');
  formMount.appendChild(buildR02DonorFormUI(lang));
  // Show right away if ?district= is passed, or when Normal donor card is clicked
  formMount.hidden = !resolveInitialDistrict();
  main.appendChild(formMount);

  const stepsSec = createSection(t('giveStepsHead'));
  const details = document.createElement('details');
  details.className = 'bp-card';

  const summary = document.createElement('summary');
  summary.style.fontWeight = '700';
  summary.style.fontSize = '1.0625rem';
  summary.style.color = 'var(--heading)';
  summary.style.cursor = 'pointer';
  summary.textContent = t('giveStepsSummary');

  const inner = document.createElement('div');
  inner.style.display = 'grid';
  inner.style.gap = '1rem';
  inner.style.marginTop = '1rem';

  let locationMode = 'student';
  const modeBody = document.createElement('div');
  modeBody.className = 'bp-card';

  function renderLocationMode() {
    modeBody.innerHTML = '';
    const title = document.createElement('h3');
    title.className = 'bp-card__title';
    title.textContent = locationMode === 'student' ? t('giveStep3StudentTitle') : t('giveStep3CivilianTitle');

    const list = document.createElement('ul');
    list.className = 'bp-list';
    const items =
      locationMode === 'student'
        ? [t('giveStep3Student1'), t('giveStep3Student2'), t('giveStep3Student3'), t('giveStep3Student4')]
        : [t('giveStep3Civilian1'), t('giveStep3Civilian2'), t('giveStep3Civilian3')];
    items.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    modeBody.append(title, list);
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'student', label: t('giveTabStudent') },
      { id: 'civilian', label: t('giveTabCivilian') },
    ],
    activeId: locationMode,
    onChange: (id) => {
      locationMode = id;
      renderLocationMode();
    },
  });
  renderLocationMode();

  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'bp-grid-2';
  stepsGrid.append(
    createRichCard({
      title: t('giveStep1Title'),
      body: t('giveStep1Body'),
      badges: [{ text: t('giveStep1Badge') }],
    }),
    createRichCard({
      title: t('giveStep2Title'),
      body: t('giveStep2Body'),
      badges: [{ text: t('giveStep2Badge') }],
    }),
    modeBody,
    createRichCard({
      title: t('giveStep4Title'),
      body: t('giveStep4Body'),
      badges: [{ text: t('giveStep4Badge') }],
    })
  );

  inner.append(tabs, stepsGrid);
  details.append(summary, inner);
  stepsSec.appendChild(details);
  main.appendChild(stepsSec);

  const noteSection = createSection('');
  noteSection.appendChild(
    createCallout({
      title: t('giveCalloutTitle'),
      text: t('commonNoAdvanceMoney'),
      variant: 'info',
    })
  );
  main.appendChild(noteSection);
}

bootPage({ activeTab: 'blood', render: renderGive });
