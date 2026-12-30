/**
 * R02 Normal donor page (give.html) — exact Stitch desktop/mobile layout:
 * Rose hero band + 2-column layout (4 numbered sections inside left card + sticky right stepper sidebar).
 * Mocked submit adapter only (never calls production API). No old chooser/accordion remains.
 */
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { bootPage } from '../shared/pageBoot.js';
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';
import { createCallout } from '../shared/ui.js';
import { openBecomeDonorModal } from '../shared/becomeDonorModal.js';

const DIVISIONS = ['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function resolveInitialDistrict() {
  try {
    const q = (new URLSearchParams(window.location.search).get('district') || '').trim().toLowerCase();
    if (!q) return null;
    return DISTRICTS.find((d) => d.id === q || d.nameEn.toLowerCase() === q) || null;
  } catch {
    return null;
  }
}

async function mockSubmitDonorAccount(payload) {
  await new Promise((r) => setTimeout(r, 600));
  return { ok: true, id: `demo-${Date.now()}`, ...payload };
}

function bloodBagHeroSvg() {
  return `
    <svg class="bp-r02-hero__art" viewBox="0 0 460 190" fill="none" aria-hidden="true">
      <path d="M90 120 C140 165, 225 140, 232 95 C239 50, 295 38, 282 88 C268 138, 235 162, 295 160 C340 158, 360 112, 345 96 C328 78, 304 96, 326 122 C350 150, 392 142, 412 105" stroke="#C30121" stroke-width="5" stroke-linecap="round"/>
      <g transform="translate(362, 22) rotate(5)">
        <rect x="0" y="0" width="76" height="106" rx="14" fill="#FFFFFF" stroke="#E5C8CC" stroke-width="2"/>
        <rect x="8" y="34" width="60" height="62" rx="10" fill="#B6001E"/>
        <rect x="14" y="16" width="48" height="34" rx="6" fill="#FFF8F8" stroke="#E5C8CC" stroke-width="1.5"/>
        <text x="38" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#1F1A1A" font-family="sans-serif">A+</text>
        <path d="M38 56 C38 56 26 70 26 77a12 12 0 0 0 24 0c0-7-12-21-12-21z" fill="rgba(255,255,255,0.22)"/>
      </g>
      <circle cx="84" cy="116" r="22" fill="#FDE7EA" stroke="#E5B7BE" stroke-width="2"/>
      <path d="M84 103 C84 103 74 114 74 120a10 10 0 0 0 20 0c0-6-10-17-10-17z" fill="#C30121"/>
    </svg>
  `;
}

function makeLabeledInput({ id, label, type = 'text', placeholder = '', value = '', options = null }) {
  const wrap = document.createElement('div');
  wrap.className = 'bp-r02-field';
  const lbl = document.createElement('label');
  lbl.className = 'bp-r02-label';
  lbl.htmlFor = id;
  lbl.textContent = label;
  let input;
  if (options) {
    input = document.createElement('select');
    input.id = id;
    input.className = 'bp-r02-input';
    options.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      input.appendChild(opt);
    });
    if (value) input.value = value;
  } else {
    input = document.createElement('input');
    input.id = id;
    input.type = type;
    input.className = 'bp-r02-input';
    input.placeholder = placeholder;
    if (value) input.value = value;
  }
  const msg = document.createElement('span');
  msg.className = 'bp-r02-msg';
  msg.setAttribute('aria-live', 'polite');
  wrap.append(lbl, input, msg);
  return { el: wrap, input, msg };
}

function renderGive(main) {
  const bn = getLang() === 'bn';
  const initialDist = resolveInitialDistrict();

  // 1. Soft-rose Hero Band (exact Image 2)
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r02-hero';
  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r02-hero__inner';

  const heroCopy = document.createElement('div');
  heroCopy.className = 'bp-r02-hero__copy';

  const crumb = document.createElement('nav');
  crumb.className = 'bp-breadcrumb';
  crumb.setAttribute('aria-label', 'Breadcrumb');
  const backBtn = document.createElement('a');
  backBtn.className = 'bp-breadcrumb__back';
  backBtn.href = ROUTES.home;
  backBtn.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
  const cBack = document.createElement('a');
  cBack.className = 'bp-breadcrumb__link';
  cBack.href = ROUTES.home;
  cBack.textContent = bn ? 'ফিরে যান' : 'Back';
  const s1 = document.createElement('span');
  s1.className = 'bp-breadcrumb__sep';
  s1.textContent = '/';
  const cBecome = document.createElement('button');
  cBecome.type = 'button';
  cBecome.className = 'bp-breadcrumb__link bp-r02-crumb-btn';
  cBecome.textContent = bn ? 'রক্তদাতা হোন' : 'Become a donor';
  cBecome.addEventListener('click', () => openBecomeDonorModal(cBecome));
  const s2 = document.createElement('span');
  s2.className = 'bp-breadcrumb__sep';
  s2.textContent = '/';
  const cCurr = document.createElement('span');
  cCurr.className = 'bp-breadcrumb__curr';
  cCurr.textContent = bn ? 'সাধারণ রক্তদাতা' : 'Normal donor';
  crumb.append(backBtn, cBack, s1, cBecome, s2, cCurr);

  const h1 = document.createElement('h1');
  h1.className = 'bp-r02-hero__title';
  h1.textContent = bn ? 'সাধারণ রক্তদাতা' : 'Normal donor';
  const lead = document.createElement('p');
  lead.className = 'bp-r02-hero__lead';
  lead.textContent = bn
    ? 'একটি সহজ নিবন্ধন আপনাকে কাছের জরুরি রক্তের প্রয়োজনে খুঁজে পেতে সাহায্য করে।'
    : 'One quiet registration puts you on the map for someone nearby when every minute counts.';
  heroCopy.append(crumb, h1, lead);

  const artWrap = document.createElement('div');
  artWrap.className = 'bp-r02-hero__art-wrap';
  artWrap.innerHTML = bloodBagHeroSvg();

  heroInner.append(heroCopy, artWrap);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  // 2. Two-column Layout: Left 4-section form card + Right sticky stepper sidebar
  const layout = document.createElement('div');
  layout.className = 'bp-r02-layout';

  const formCard = document.createElement('form');
  formCard.className = 'bp-r02-card';
  formCard.noValidate = true;

  let activeStep = 1;
  const stepPills = [];

  function setStep(num) {
    activeStep = num;
    stepPills.forEach((p, idx) => {
      p.classList.toggle('is-active', idx + 1 === num);
    });
  }

  function makeSectionHead(num, titleText, rightEl = null) {
    const row = document.createElement('div');
    row.className = 'bp-r02-sec-head';
    const left = document.createElement('div');
    left.className = 'bp-r02-sec-title-wrap';
    const badge = document.createElement('span');
    badge.className = `bp-r02-step-num${num === 1 ? ' is-active' : ''}`;
    badge.textContent = String(num);
    const h = document.createElement('h2');
    h.className = 'bp-r02-sec-title';
    h.textContent = titleText;
    left.append(badge, h);
    row.appendChild(left);
    if (rightEl) row.appendChild(rightEl);
    return { row, badge };
  }

  // --- Section 1: Account ---
  const sec1 = document.createElement('section');
  sec1.className = 'bp-r02-sec';
  sec1.id = 'r02-sec-1';
  const s1Head = makeSectionHead(1, bn ? 'অ্যাকাউন্ট' : 'Account');

  const photoBar = document.createElement('div');
  photoBar.className = 'bp-r02-photo-bar';
  const photoLeft = document.createElement('div');
  photoLeft.className = 'bp-r02-photo-bar__left';
  const avatar = document.createElement('span');
  avatar.className = 'bp-r02-photo-avatar';
  avatar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>';
  const photoCopy = document.createElement('div');
  const pTitle = document.createElement('strong');
  pTitle.textContent = bn ? 'প্রোফাইল ছবি' : 'Profile photo';
  const pOpt = document.createElement('small');
  pOpt.textContent = bn ? 'ঐচ্ছিক' : 'Optional';
  photoCopy.append(pTitle, pOpt);
  photoLeft.append(avatar, photoCopy);

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.hidden = true;
  fileInput.addEventListener('change', () => {
    const f = fileInput.files && fileInput.files[0];
    if (f) pOpt.textContent = `✓ ${f.name}`;
  });
  const photoBtns = document.createElement('div');
  photoBtns.className = 'bp-r02-photo-bar__btns';
  const camBtn = document.createElement('button');
  camBtn.type = 'button';
  camBtn.className = 'bp-r02-mini-btn';
  camBtn.textContent = bn ? 'ক্যামেরা' : 'Camera';
  camBtn.addEventListener('click', () => { fileInput.setAttribute('capture', 'user'); fileInput.click(); });
  const galBtn = document.createElement('button');
  galBtn.type = 'button';
  galBtn.className = 'bp-r02-mini-btn';
  galBtn.textContent = bn ? 'গ্যালারি' : 'Gallery';
  galBtn.addEventListener('click', () => { fileInput.removeAttribute('capture'); fileInput.click(); });
  photoBtns.append(camBtn, galBtn, fileInput);
  photoBar.append(photoLeft, photoBtns);

  const s1Grid = document.createElement('div');
  s1Grid.className = 'bp-grid-2';
  const nameF = makeLabeledInput({ id: 'r02-name', label: bn ? 'পূর্ণ নাম' : 'Full name', placeholder: bn ? 'আপনার পূর্ণ নাম লিখুন' : 'Enter your full name' });
  const emailF = makeLabeledInput({ id: 'r02-email', label: bn ? 'ইমেইল' : 'Email', type: 'email', placeholder: 'you@example.com' });
  const phoneF = makeLabeledInput({ id: 'r02-phone', label: bn ? 'প্রাথমিক ফোন' : 'Primary phone', type: 'tel', placeholder: '01XXXXXXXXX' });
  const phone2F = makeLabeledInput({ id: 'r02-phone2', label: bn ? 'বিকল্প ফোন (ঐচ্ছিক)' : 'Secondary phone (optional)', type: 'tel', placeholder: '01XXXXXXXXX' });
  const passF = makeLabeledInput({ id: 'r02-pass', label: bn ? 'পাসওয়ার্ড' : 'Password', type: 'password', placeholder: '••••••••' });
  const confF = makeLabeledInput({ id: 'r02-conf', label: bn ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm password', type: 'password', placeholder: '••••••••' });
  s1Grid.append(nameF.el, emailF.el, phoneF.el, phone2F.el, passF.el, confF.el);
  sec1.append(s1Head.row, photoBar, s1Grid);
  sec1.addEventListener('focusin', () => setStep(1));

  // --- Section 2: Personal and blood ---
  const sec2 = document.createElement('section');
  sec2.className = 'bp-r02-sec';
  sec2.id = 'r02-sec-2';
  const s2Head = makeSectionHead(2, bn ? 'ব্যক্তিগত ও রক্তের তথ্য' : 'Personal and blood');

  const s2Grid = document.createElement('div');
  s2Grid.className = 'bp-grid-2';
  const ageF = makeLabeledInput({ id: 'r02-age', label: bn ? 'বয়স' : 'Age', type: 'number', placeholder: '18–65' });

  let gender = 'male';
  const genderWrap = document.createElement('div');
  genderWrap.className = 'bp-r02-field';
  const genderLbl = document.createElement('span');
  genderLbl.className = 'bp-r02-label';
  genderLbl.textContent = bn ? 'লিঙ্গ' : 'Gender';
  const genderRow = document.createElement('div');
  genderRow.className = 'bp-r02-pill-pair';
  const gMale = document.createElement('button');
  gMale.type = 'button';
  gMale.className = 'bp-r02-toggle-pill is-selected';
  gMale.textContent = bn ? 'পুরুষ' : 'Male';
  const gFemale = document.createElement('button');
  gFemale.type = 'button';
  gFemale.className = 'bp-r02-toggle-pill';
  gFemale.textContent = bn ? 'মহিলা' : 'Female';
  gMale.addEventListener('click', () => { gender = 'male'; gMale.classList.add('is-selected'); gFemale.classList.remove('is-selected'); });
  gFemale.addEventListener('click', () => { gender = 'female'; gFemale.classList.add('is-selected'); gMale.classList.remove('is-selected'); });
  genderRow.append(gMale, gFemale);
  genderWrap.append(genderLbl, genderRow);

  const bgOpts = [{ value: '', label: bn ? 'রক্তের গ্রুপ বেছে নিন' : 'Select blood group' }, ...BLOOD_GROUPS.map((g) => ({ value: g, label: g }))];
  const bgF = makeLabeledInput({ id: 'r02-bg', label: bn ? 'রক্তের গ্রুপ' : 'Blood group', options: bgOpts });
  const bgConfF = makeLabeledInput({ id: 'r02-bg-conf', label: bn ? 'রক্তের গ্রুপ নিশ্চিত করুন' : 'Confirm blood group', options: [{ value: '', label: bn ? 'পুনরায় বেছে নিন' : 'Confirm blood group' }, ...BLOOD_GROUPS.map((g) => ({ value: g, label: g }))] });
  bgF.msg.textContent = bn ? 'সংরক্ষণের পর লক থাকবে। শুধু অ্যাডমিন পরিবর্তন করতে পারবেন।' : 'Locked after saving. Only an admin can change it.';
  s2Grid.append(ageF.el, genderWrap, bgF.el, bgConfF.el);
  sec2.append(s2Head.row, s2Grid);
  sec2.addEventListener('focusin', () => setStep(2));

  // --- Section 3: Where you are (Student / Civilian pill toggle on section header!) ---
  const sec3 = document.createElement('section');
  sec3.className = 'bp-r02-sec';
  sec3.id = 'r02-sec-3';
  let role = 'civilian';
  const roleSwitch = document.createElement('div');
  roleSwitch.className = 'bp-r02-seg-switch';
  const rStu = document.createElement('button');
  rStu.type = 'button';
  rStu.className = 'bp-r02-seg-btn';
  rStu.textContent = bn ? 'শিক্ষার্থী' : 'Student';
  const rCiv = document.createElement('button');
  rCiv.type = 'button';
  rCiv.className = 'bp-r02-seg-btn is-selected';
  rCiv.textContent = bn ? 'সাধারণ' : 'Civilian';
  roleSwitch.append(rStu, rCiv);

  const s3Head = makeSectionHead(3, bn ? 'আপনার অবস্থান' : 'Where you are', roleSwitch);
  const locHost = document.createElement('div');
  locHost.style.display = 'grid';
  locHost.style.gap = '0.875rem';

  const divF = makeLabeledInput({ id: 'r02-div', label: bn ? 'বিভাগ' : 'Division', options: DIVISIONS.map((d) => ({ value: d, label: d })), value: initialDist ? initialDist.division : 'Dhaka' });
  const zilaF = makeLabeledInput({ id: 'r02-zila', label: bn ? 'জেলা' : 'Zila', options: DISTRICTS.map((d) => ({ value: d.nameEn, label: bn && d.nameBn ? d.nameBn : d.nameEn })), value: initialDist ? initialDist.nameEn : 'Dhaka' });
  const upzF = makeLabeledInput({ id: 'r02-upz', label: bn ? 'উপজেলা' : 'Upazila', placeholder: bn ? 'যেমন: মিরপুর' : 'e.g. Mirpur' });
  const villageF = makeLabeledInput({ id: 'r02-village', label: bn ? 'গ্রাম / এলাকা' : 'Village', placeholder: bn ? 'গ্রাম / এলাকা লিখুন' : 'Enter village / area' });
  const stuInstF = makeLabeledInput({ id: 'r02-stu-inst', label: bn ? 'শিক্ষাপ্রতিষ্ঠান' : 'Institution', placeholder: bn ? 'যেমন: ঢাকা বিশ্ববিদ্যালয়' : 'e.g. Dhaka University' });
  const stuDeptF = makeLabeledInput({ id: 'r02-stu-dept', label: bn ? 'বিভাগ / শ্রেণি' : 'Department / Class', placeholder: bn ? 'যেমন: CSE' : 'e.g. CSE' });
  const stuBatchF = makeLabeledInput({ id: 'r02-stu-batch', label: bn ? 'ব্যাচ / হল' : 'Batch / Hall', placeholder: bn ? 'যেমন: ২০২২ ব্যাচ' : 'e.g. Batch 2022' });

  divF.input.addEventListener('change', () => {
    const first = DISTRICTS.find((d) => d.division === divF.input.value);
    if (first) zilaF.input.value = first.nameEn;
  });

  function renderLocFields() {
    locHost.innerHTML = '';
    if (role === 'civilian') {
      const top3 = document.createElement('div');
      top3.className = 'bp-r02-grid-3';
      top3.append(divF.el, zilaF.el, upzF.el);
      locHost.append(top3, villageF.el);
    } else {
      const top3 = document.createElement('div');
      top3.className = 'bp-r02-grid-3';
      top3.append(stuInstF.el, stuDeptF.el, stuBatchF.el);
      locHost.append(top3, zilaF.el);
    }
  }
  rStu.addEventListener('click', () => { role = 'student'; rStu.classList.add('is-selected'); rCiv.classList.remove('is-selected'); renderLocFields(); });
  rCiv.addEventListener('click', () => { role = 'civilian'; rCiv.classList.add('is-selected'); rStu.classList.remove('is-selected'); renderLocFields(); });
  renderLocFields();
  sec3.append(s3Head.row, locHost);
  sec3.addEventListener('focusin', () => setStep(3));

  // --- Section 4: Donation history and intent ---
  const sec4 = document.createElement('section');
  sec4.className = 'bp-r02-sec';
  sec4.id = 'r02-sec-4';
  const s4Head = makeSectionHead(4, bn ? 'রক্তদানের ইতিহাস ও উদ্দেশ্য' : 'Donation history and intent');

  let neverDonated = false;
  const histGrid = document.createElement('div');
  histGrid.className = 'bp-grid-2';
  const lastDateF = makeLabeledInput({ id: 'r02-last', label: bn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last donation date', type: 'date' });
  const neverCard = document.createElement('button');
  neverCard.type = 'button';
  neverCard.className = 'bp-r02-choice-card bp-r02-choice-card--single';
  neverCard.innerHTML = `<span class="bp-r02-radio" aria-hidden="true"></span><span>${bn ? 'আমি কখনো রক্ত দিইনি' : 'I have never donated'}</span>`;
  neverCard.style.alignSelf = 'end';
  neverCard.addEventListener('click', () => {
    neverDonated = !neverDonated;
    neverCard.classList.toggle('is-selected', neverDonated);
    lastDateF.input.disabled = neverDonated;
  });
  histGrid.append(lastDateF.el, neverCard);

  let intent = 'both';
  const intentWrap = document.createElement('div');
  intentWrap.className = 'bp-r02-field';
  const intentLbl = document.createElement('span');
  intentLbl.className = 'bp-r02-label';
  intentLbl.textContent = bn ? 'উদ্দেশ্য' : 'Intent';
  const intentGrid = document.createElement('div');
  intentGrid.className = 'bp-grid-2';
  const intBoth = document.createElement('button');
  intBoth.type = 'button';
  intBoth.className = 'bp-r02-choice-card is-selected';
  intBoth.innerHTML = `<span>${bn ? 'রক্তদান ও অনুরোধ দুটোই' : 'Donate & Request Blood'}</span><span class="bp-r02-check" aria-hidden="true">✓</span>`;
  const intReq = document.createElement('button');
  intReq.type = 'button';
  intReq.className = 'bp-r02-choice-card';
  intReq.innerHTML = `<span>${bn ? 'শুধু রক্তের অনুরোধ' : 'Only Request Blood'}</span><span class="bp-r02-radio" aria-hidden="true"></span>`;
  intBoth.addEventListener('click', () => { intent = 'both'; intBoth.classList.add('is-selected'); intReq.classList.remove('is-selected'); });
  intReq.addEventListener('click', () => { intent = 'request'; intReq.classList.add('is-selected'); intBoth.classList.remove('is-selected'); });
  intentGrid.append(intBoth, intReq);
  intentWrap.append(intentLbl, intentGrid);

  const agreeWrap = document.createElement('label');
  agreeWrap.className = 'bp-r02-agree-card';
  const agreeCb = document.createElement('input');
  agreeCb.type = 'checkbox';
  const agreeText = document.createElement('span');
  agreeText.textContent = bn ? 'আমি শর্তাবলী ও গোপনীয়তা নীতিতে সম্মত।' : 'I agree to the Terms and Privacy Policy';
  agreeWrap.append(agreeCb, agreeText);

  const submitMain = createButton({ label: bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account', variant: 'primary' });
  submitMain.type = 'submit';
  submitMain.classList.add('bp-r02-submit');

  const statusHost = document.createElement('div');
  statusHost.setAttribute('aria-live', 'polite');

  sec4.append(s4Head.row, histGrid, intentWrap, agreeWrap, submitMain, statusHost);
  sec4.addEventListener('focusin', () => setStep(4));

  // Right sticky stepper sidebar (exact Image 2!)
  const sidebar = document.createElement('aside');
  sidebar.className = 'bp-r02-sidebar';
  const stepNames = [
    bn ? 'অ্যাকাউন্ট' : 'Account',
    bn ? 'ব্যক্তিগত ও রক্তের তথ্য' : 'Personal and blood',
    bn ? 'আপনার অবস্থান' : 'Where you are',
    bn ? 'রক্তদানের ইতিহাস ও উদ্দেশ্য' : 'Donation history and intent',
  ];
  const sectionsRef = [sec1, sec2, sec3, sec4];
  stepNames.forEach((lbl, idx) => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `bp-r02-side-step${idx === 0 ? ' is-active' : ''}`;
    pill.innerHTML = `<span class="bp-r02-step-num">${idx + 1}</span><span>${lbl}</span>`;
    pill.addEventListener('click', () => {
      setStep(idx + 1);
      sectionsRef[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    stepPills.push(pill);
    sidebar.appendChild(pill);
  });

  const submitSide = createButton({ label: bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account', variant: 'primary' });
  submitSide.classList.add('bp-r02-submit');
  submitSide.addEventListener('click', () => formCard.requestSubmit());
  sidebar.appendChild(submitSide);

  function syncValidation() {
    const p = passF.input.value;
    const c = confF.input.value;
    const mismatch = Boolean(c) && p !== c;
    confF.input.classList.toggle('is-error', mismatch);
    confF.msg.textContent = mismatch ? (bn ? 'পাসওয়ার্ড মেলেনি' : 'Passwords do not match') : '';
    confF.msg.classList.toggle('is-err', mismatch);

    const ready =
      nameF.input.value.trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailF.input.value.trim()) &&
      /^01\d{9}$/.test(phoneF.input.value.replace(/\D/g, '')) &&
      p.length >= 6 && p === c &&
      Boolean(bgF.input.value) && bgF.input.value === bgConfF.input.value &&
      agreeCb.checked;

    submitMain.classList.toggle('is-ready', ready);
    submitSide.classList.toggle('is-ready', ready);
  }
  [nameF.input, emailF.input, phoneF.input, passF.input, confF.input, bgF.input, bgConfF.input, agreeCb].forEach((el) => {
    el.addEventListener('input', syncValidation);
    el.addEventListener('change', syncValidation);
  });
  syncValidation();

  formCard.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    statusHost.innerHTML = '';
    if (!agreeCb.checked || passF.input.value !== confF.input.value || !nameF.input.value.trim()) {
      statusHost.appendChild(createCallout({
        variant: 'warn',
        title: bn ? 'সব আবশ্যিক তথ্য পূরণ করুন' : 'Please complete required fields',
        text: bn ? 'নাম, বৈধ ইমেইল, ১১ ডিজিটের ফোন, মিল থাকা পাসওয়ার্ড, রক্তের গ্রুপ ও সম্মতি দিন।' : 'Enter your name, valid email, 11-digit phone, matching password, blood group, and agree to Terms.',
      }));
      return;
    }
    submitMain.textContent = bn ? 'তৈরি হচ্ছে…' : 'Creating…';
    await mockSubmitDonorAccount({ name: nameF.input.value.trim(), role, intent, district: zilaF.input.value });
    submitMain.textContent = bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account';
    statusHost.appendChild(createCallout({
      title: bn ? 'অ্যাকাউন্ট তৈরি সম্পন্ন (প্রিভিউ)' : 'Account preview complete',
      text: bn
        ? 'রক্তের অনুরোধ ও নোটিফিকেশন BloodPulse অ্যাপ ও ওয়েব অ্যাপে পাবেন।'
        : 'Blood requests and notifications are managed inside the BloodPulse App and Web App.',
    }));
    statusHost.appendChild(createButton({ label: bn ? 'ওয়েব অ্যাপ খুলুন' : 'Open Web App', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }));
  });

  formCard.append(sec1, sec2, sec3, sec4);
  layout.append(formCard, sidebar);
  main.appendChild(layout);
}

bootPage({ activeTab: 'blood', render: renderGive });
