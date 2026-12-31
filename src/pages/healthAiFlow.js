/**
 * R12 Health — 3-step AI Blood Report Reader wizard (Stitch Desktop parity):
 *   Step 1: Upload photo/PDF (local preview only — nothing leaves the device) / Manual / Sample CBC
 *   Step 2: Confirm Values (Hemoglobin, WBC, Platelets with Detected badges & adult ranges)
 *   Step 3: Analysis Result (3 metric cards, soft-blue Normal / amber check, medical disclaimer)
 * No user or file data ever enters innerHTML.
 */
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';
import { createBadge, createCallout } from '../shared/ui.js';

const AI_ICONS = {
  biotech: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v5l-4.5 9a2 2 0 0 0 1.8 2.9h9.4a2 2 0 0 0 1.8-2.9L14 8V3"/><path d="M7.5 14h9"/></svg>',
  upload: '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9.5 14.5L12 12l2.5 2.5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.5-7 10-4-1.5-7-5.4-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  analytics: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16M7 16v-5M12 16V8M17 16v-3"/></svg>',
};

const SAMPLE_CBC = { hb: '13.4', wbc: '7200', plt: '210000' };

export function buildAiAnalysisFlow(navigateTo) {
  const bn = getLang() === 'bn';
  const wrap = document.createElement('div');
  wrap.className = 'bp-r12-ai-flow';

  let step = 1;
  let sourceLabel = '';
  let detected = false;
  const values = { ...SAMPLE_CBC };

  const host = document.createElement('div');
  host.className = 'bp-r12-ai-host';

  function renderStepBar() {
    const bar = document.createElement('div');
    bar.className = 'bp-r12-step-bar';
    const steps = [
      [1, bn ? '১. রিপোর্ট দিন' : '1. Upload or enter'],
      [2, bn ? '২. মান যাচাই' : '2. Confirm values'],
      [3, bn ? '৩. বিশ্লেষণ' : '3. Result'],
    ];
    steps.forEach(([num, label]) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `bp-r12-step-chip${step === num ? ' is-active' : step > num ? ' is-done' : ''}`;
      chip.textContent = label;
      chip.disabled = num > step;
      chip.addEventListener('click', () => {
        if (num <= step) {
          step = num;
          paint();
        }
      });
      bar.appendChild(chip);
    });
    return bar;
  }

  function paintStep1() {
    const card = document.createElement('section');
    card.className = 'bp-card bp-r12-ai-card';

    const head = document.createElement('div');
    head.className = 'bp-r12-ai-head';
    const ic = document.createElement('span');
    ic.className = 'bp-hub-tile__icon';
    ic.innerHTML = AI_ICONS.biotech;
    const hCopy = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'bp-card__title';
    h.style.margin = '0';
    h.textContent = bn ? 'AI রক্তের রিপোর্ট রিডার' : 'AI Blood Report Reader';
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.style.margin = '2px 0 0';
    p.textContent = bn ? 'সিবিসি রিপোর্ট বাছাই করুন বা নিজে সংখ্যাগুলো লিখুন' : 'Upload your CBC report or type values manually';
    hCopy.append(h, p);
    const stBadge = createBadge(bn ? 'ধাপ ১ / ৩' : 'Step 1 of 3', 'primary');
    stBadge.style.marginLeft = 'auto';
    head.append(ic, hCopy, stBadge);

    // Local file picker zone (never uploads anywhere)
    const drop = document.createElement('div');
    drop.className = 'bp-r12-upload-zone';
    const uIc = document.createElement('span');
    uIc.className = 'bp-r12-upload-ic';
    uIc.innerHTML = AI_ICONS.upload;
    const uTitle = document.createElement('strong');
    uTitle.textContent = bn ? 'রক্তের রিপোর্ট বেছে নিন (ছবি বা PDF)' : 'Upload blood report (Photo or PDF)';
    const uMeta = document.createElement('span');
    uMeta.className = 'bp-pr-muted';
    uMeta.textContent = bn
      ? 'JPG, PNG, PDF · শুধুই এই ব্রাউজারে দেখা হবে (সার্ভারে পাঠানো হয় না)'
      : 'Supports JPG, PNG, PDF · Max 10 MB (local preview only — nothing is uploaded)';

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf';
    fileInput.className = 'bp-sr-only';
    fileInput.id = 'bp-r12-cbc-file';
    fileInput.addEventListener('change', () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      sourceLabel = f.name;
      detected = false;
      values.hb = '';
      values.wbc = '';
      values.plt = '';
      step = 2;
      paint();
    });

    const actRow = document.createElement('div');
    actRow.className = 'bp-r12-ai-actions';
    const pickBtn = createButton({
      label: bn ? 'ছবি বা PDF বাছাই করুন' : 'Choose photo or PDF',
      variant: 'primary',
      onClick: () => fileInput.click(),
    });
    const manualBtn = createButton({
      label: bn ? 'নিজে সংখ্যা লিখুন' : 'Enter numbers manually',
      variant: 'secondary',
      onClick: () => {
        sourceLabel = '';
        detected = false;
        values.hb = '';
        values.wbc = '';
        values.plt = '';
        step = 2;
        paint();
      },
    });
    actRow.append(pickBtn, manualBtn, fileInput);
    drop.append(uIc, uTitle, uMeta, actRow);

    // Sample CBC Report card
    const sampleCard = document.createElement('div');
    sampleCard.className = 'bp-r12-sample-card';
    const sLeft = document.createElement('div');
    const sTop = document.createElement('div');
    sTop.style.display = 'flex';
    sTop.style.alignItems = 'center';
    sTop.style.gap = '8px';
    const sH = document.createElement('strong');
    sH.textContent = bn ? 'নমুনা সিবিসি রিপোর্ট দেখুন' : 'Sample CBC Report';
    sTop.append(sH, createBadge(bn ? 'নমুনা' : 'Demo', 'info'));
    const sP = document.createElement('p');
    sP.className = 'bp-pr-muted';
    sP.style.margin = '4px 0 0';
    sP.textContent = bn
      ? 'হিমোগ্লোবিন · WBC · প্লেটলেট — আদর্শ ল্যাব ইউনিটসহ (g/dL, /µL)।'
      : 'Hemoglobin · WBC · Platelets — pre-filled with standard lab units (g/dL, /µL).';
    sLeft.append(sTop, sP);

    const sampleBtn = createButton({
      label: bn ? 'নমুনা রিপোর্ট লোড করুন →' : 'Load sample CBC report →',
      variant: 'secondary',
      onClick: () => {
        sourceLabel = bn ? 'নমুনা CBC রিপোর্ট' : 'Sample CBC Report';
        detected = true;
        values.hb = SAMPLE_CBC.hb;
        values.wbc = SAMPLE_CBC.wbc;
        values.plt = SAMPLE_CBC.plt;
        step = 2;
        paint();
      },
    });
    sampleCard.append(sLeft, sampleBtn);

    const priv = document.createElement('div');
    priv.className = 'bp-r12-priv-note';
    const pIc = document.createElement('span');
    pIc.innerHTML = AI_ICONS.shield;
    const pTxt = document.createElement('span');
    pTxt.textContent = bn
      ? 'গোপনীয় ও শুধুই তথ্যমূলক: কোনো ফাইল এই ডিভাইসের বাইরে যায় না। এটি চিকিৎসকের রোগনির্ণয় নয়।'
      : 'Private & educational only — no file leaves your device. Not a medical diagnosis.';
    priv.append(pIc, pTxt);

    card.append(head, drop, sampleCard, priv);
    return card;
  }

  function paintStep2() {
    const card = document.createElement('section');
    card.className = 'bp-card bp-r12-ai-card';

    const head = document.createElement('div');
    head.className = 'bp-r12-ai-head';
    const ic = document.createElement('span');
    ic.className = 'bp-hub-tile__icon';
    ic.innerHTML = AI_ICONS.check;
    const hCopy = document.createElement('div');
    const h = document.createElement('h2');
    h.className = 'bp-card__title';
    h.style.margin = '0';
    h.textContent = bn
      ? '৩টি মান যাচাই ও সংশোধন করুন'
      : (detected ? '3 values extracted from CBC Report' : 'Enter or confirm your CBC values');
    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.style.margin = '2px 0 0';
    p.textContent = sourceLabel
      ? (bn ? `উৎস: ${sourceLabel} · নিচের যেকোনো মান পরিবর্তন করতে পারেন` : `Source: ${sourceLabel} · Review and adjust any reading below`)
      : (bn ? 'নিচের সংখ্যাগুলো লিখুন বা সংশোধন করুন' : 'Review and adjust any reading below');
    hCopy.append(h, p);
    const stBadge = createBadge(bn ? 'ধাপ ২ / ৩' : 'Step 2 of 3', 'primary');
    stBadge.style.marginLeft = 'auto';
    head.append(ic, hCopy, stBadge);

    const rows = [
      { key: 'hb', label: bn ? 'হিমোগ্লোবিন' : 'Hemoglobin', unit: 'g/dL', ph: '13.4', range: bn ? 'প্রাপ্তবয়স্ক স্বাভাবিক মাত্রা: ১২.০–১৭.৫ g/dL' : 'Normal adult range: 12.0–17.5 g/dL' },
      { key: 'wbc', label: bn ? 'শ্বেত রক্তকণিকা (WBC)' : 'WBC', unit: '/µL', ph: '7200', range: bn ? 'প্রাপ্তবয়স্ক স্বাভাবিক মাত্রা: ৪,০০০–১১,০০০ /µL' : 'Normal adult range: 4,000–11,000 /µL' },
      { key: 'plt', label: bn ? 'প্লেটলেট' : 'Platelets', unit: '/µL', ph: '210000', range: bn ? 'প্রাপ্তবয়স্ক স্বাভাবিক মাত্রা: ১,৫০,০০০–৪,৫০,০০০ /µL' : 'Normal adult range: 150,000–450,000 /µL' },
    ];

    const list = document.createElement('div');
    list.className = 'bp-r12-confirm-list';
    const inputs = {};
    rows.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'bp-r12-confirm-row';

      const meta = document.createElement('div');
      const top = document.createElement('div');
      top.style.display = 'flex';
      top.style.alignItems = 'center';
      top.style.gap = '8px';
      const lbl = document.createElement('label');
      lbl.htmlFor = `bp-ai-${r.key}`;
      lbl.className = 'bp-r12-confirm-label';
      lbl.textContent = r.label;
      top.appendChild(lbl);
      if (detected) top.appendChild(createBadge(bn ? 'পাওয়া গেছে' : 'Detected', 'info'));
      const rg = document.createElement('p');
      rg.className = 'bp-pr-muted';
      rg.style.margin = '4px 0 0';
      rg.textContent = r.range;
      meta.append(top, rg);

      const inputBox = document.createElement('div');
      inputBox.className = 'bp-r12-unit-input';
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.id = `bp-ai-${r.key}`;
      inp.setAttribute('inputmode', 'decimal');
      inp.value = values[r.key];
      inp.placeholder = r.ph;
      inp.addEventListener('input', () => { values[r.key] = inp.value; });
      const unit = document.createElement('span');
      unit.className = 'bp-r12-unit';
      unit.textContent = r.unit;
      inputBox.append(inp, unit);
      inputs[r.key] = inp;

      row.append(meta, inputBox);
      list.appendChild(row);
    });

    const errBox = document.createElement('div');
    const foot = document.createElement('div');
    foot.className = 'bp-r12-ai-actions';
    foot.style.justifyContent = 'space-between';

    const backBtn = createButton({
      label: bn ? '← অন্য রিপোর্ট দিন' : '← Upload a different report',
      variant: 'secondary',
      onClick: () => {
        step = 1;
        paint();
      },
    });
    const analyzeBtn = createButton({
      label: bn ? 'বিশ্লেষণ করুন →' : 'Analyze →',
      variant: 'primary',
      onClick: () => {
        const clean = (s) => Number(String(s || '').replace(/,/g, '').trim());
        const hb = clean(values.hb);
        const wbc = clean(values.wbc);
        const plt = clean(values.plt);
        if (!(hb > 0) || !(wbc > 0) || !(plt > 0)) {
          errBox.innerHTML = '';
          errBox.appendChild(createCallout({
            variant: 'warn',
            title: bn ? 'সঠিক সংখ্যা লিখুন' : 'Please enter positive numbers',
            text: bn ? 'বিশ্লেষণ দেখার জন্য হিমোগ্লোবিন, WBC ও প্লেটলেটের মান দিন।' : 'Enter values for Hemoglobin, WBC, and Platelets to view your plain-language summary.',
          }));
          return;
        }
        step = 3;
        paint();
      },
    });
    foot.append(backBtn, analyzeBtn);

    card.append(head, list, errBox, foot);
    return card;
  }

  function paintStep3() {
    const clean = (s) => Number(String(s || '').replace(/,/g, '').trim());
    const hb = clean(values.hb);
    const wbc = clean(values.wbc);
    const plt = clean(values.plt);

    const hbOk = hb >= 12.5 && hb <= 17.5;
    const wbcOk = wbc >= 4000 && wbc <= 11000;
    const pltOk = plt >= 150000 && plt <= 450000;
    const allOk = hbOk && wbcOk && pltOk;

    const card = document.createElement('section');
    card.className = 'bp-card bp-r12-ai-card';

    const banner = document.createElement('div');
    banner.className = `bp-r12-result-banner${allOk ? ' is-ok' : ' is-warn'}`;
    const bIc = document.createElement('span');
    bIc.className = 'bp-hub-tile__icon';
    bIc.innerHTML = AI_ICONS.analytics;
    const bCopy = document.createElement('div');
    const bH = document.createElement('h2');
    bH.className = 'bp-card__title';
    bH.style.margin = '0';
    bH.textContent = allOk
      ? (bn ? '৩টি মান বিশ্লেষণ সম্পন্ন · সব স্বাভাবিক সীমায়' : '3 values analyzed · All within normal range')
      : (bn ? '৩টি মান বিশ্লেষণ সম্পন্ন · চিকিৎসকের সাথে দেখান' : '3 values analyzed · Some values need review');
    const bP = document.createElement('p');
    bP.className = 'bp-card__body';
    bP.style.margin = '4px 0 0';
    bP.textContent = hb >= 12.5
      ? (bn ? 'আপনার হিমোগ্লোবিন রক্তদানের ন্যূনতম মান (১২.৫ g/dL) পূরণ করেছে।' : 'Your hemoglobin meets the standard minimum (12.5 g/dL) for blood donation.')
      : (bn ? 'আপনার হিমোগ্লোবিন রক্তদানের ন্যূনতম মানের (১২.৫ g/dL) নিচে — দানের আগে ডাক্তারের পরামর্শ নিন।' : 'Your hemoglobin is below the standard 12.5 g/dL minimum for donating blood.');
    bCopy.append(bH, bP);
    const bBadge = createBadge(allOk ? (bn ? 'স্বাভাবিক' : 'Normal') : (bn ? 'পর্যালোচনা' : 'Review'), allOk ? 'info' : 'warn');
    bBadge.style.marginLeft = 'auto';
    banner.append(bIc, bCopy, bBadge);

    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';

    const cards = [
      {
        name: bn ? 'হিমোগ্লোবিন' : 'Hemoglobin',
        val: `${hb} g/dL`,
        ok: hbOk,
        note: hbOk
          ? (bn ? 'অক্সিজেন বহনের মাত্রা ভালো। রক্তদানের ১২.৫ g/dL ন্যূনতম মান পূরণ করেছে।' : 'Healthy oxygen-carrying level. Meets the standard 12.5 g/dL minimum for donating blood.')
          : (bn ? 'সাধারণ সীমা ১২.০–১৭.৫ g/dL (রক্তদানে ১২.৫+)। চিকিৎসকের পরামর্শ নিন।' : 'Outside typical adult range (12.0–17.5 g/dL). Please consult a physician.'),
      },
      {
        name: bn ? 'WBC' : 'WBC',
        val: `${Math.round(wbc).toLocaleString()} /µL`,
        ok: wbcOk,
        note: wbcOk
          ? (bn ? 'শ্বেত রক্তকণিকা স্বাভাবিক সীমায় — সক্রিয় সংক্রমণের ইঙ্গিত নেই।' : 'White blood cells are within normal range, suggesting no active infection signal.')
          : (bn ? 'সাধারণ সীমা ৪,০০০–১১,০০০ /µL। চিকিৎসকের সাথে রিপোর্টটি মিলিয়ে নিন।' : 'Outside typical range (4,000–11,000 /µL). Review this with a doctor.'),
      },
      {
        name: bn ? 'প্লেটলেট' : 'Platelets',
        val: `${Math.round(plt).toLocaleString()} /µL`,
        ok: pltOk,
        note: pltOk
          ? (bn ? 'রক্ত জমাট বাঁধার মাত্রা স্বাভাবিক ও ১,৫০,০০০ /µL-এর উপরে।' : 'Healthy clotting count, well above the 150,000 /µL threshold.')
          : (bn ? 'প্লেটলেট স্বাভাবিক সীমার (১,৫০,০০০–৪,৫০,০০০ /µL) বাইরে — দ্রুত চিকিৎসক দেখান।' : 'Outside typical range (150,000–450,000 /µL). Consult a doctor promptly.'),
      },
    ];

    cards.forEach((m) => {
      const c = document.createElement('article');
      c.className = 'bp-card bp-r12-result-card';
      const top = document.createElement('div');
      top.style.display = 'flex';
      top.style.alignItems = 'center';
      top.style.justifyContent = 'space-between';
      top.style.gap = '8px';
      const nm = document.createElement('strong');
      nm.textContent = m.name;
      top.append(nm, createBadge(m.ok ? (bn ? 'স্বাভাবিক' : 'Normal') : (bn ? 'যাচাই' : 'Check'), m.ok ? 'info' : 'warn'));

      const big = document.createElement('div');
      big.className = 'bp-r12-result-val';
      big.textContent = m.val;

      const txt = document.createElement('p');
      txt.className = 'bp-card__body';
      txt.style.margin = '0';
      txt.textContent = m.note;

      c.append(top, big, txt);
      grid.appendChild(c);
    });

    const disclaimer = createCallout({
      variant: 'info',
      title: bn ? 'চিকিৎসকের রোগনির্ণয় নয়' : 'Not a medical diagnosis',
      text: bn ? 'অসুস্থ বোধ করলে অবশ্যই অভিজ্ঞ চিকিৎসকের পরামর্শ নিন।' : 'Not a medical diagnosis. Talk to a doctor if you feel unwell.',
    });

    const foot = document.createElement('div');
    foot.className = 'bp-r12-ai-actions';
    foot.append(
      createButton({
        label: bn ? 'অন্য রিপোর্ট বিশ্লেষণ করুন' : 'Analyze another report',
        variant: 'primary',
        onClick: () => {
          step = 1;
          paint();
        },
      }),
      createButton({
        label: bn ? 'স্বাস্থ্য হাবে ফিরে যান' : 'Back to Health Hub',
        variant: 'secondary',
        onClick: () => navigateTo(''),
      })
    );

    card.append(banner, grid, disclaimer, foot);
    return card;
  }

  function paint() {
    host.innerHTML = '';
    host.appendChild(renderStepBar());
    if (step === 1) host.appendChild(paintStep1());
    else if (step === 2) host.appendChild(paintStep2());
    else host.appendChild(paintStep3());
  }

  paint();
  wrap.appendChild(host);
  return wrap;
}
