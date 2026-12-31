import { getLang, t } from '../shared/i18n.js';
import { createButton } from '../shared/Button.js';
import {
  createSection,
  createBadge,
  createRichCard,
  createCallout,
  createField,
} from '../shared/ui.js';

const NUM_RE = /^-?\d+(\.\d+)?$/;

export function evaluateBmi(weightRaw, heightRaw) {
  const wStr = String(weightRaw ?? '').trim();
  const hStr = String(heightRaw ?? '').trim();
  if (wStr === '' || hStr === '') {
    return { state: 'empty', title: t('calcBmiEmptyTitle'), text: t('calcBmiEmptyText'), variant: 'info', bmi: null };
  }
  if (!NUM_RE.test(wStr) || !NUM_RE.test(hStr)) {
    return { state: 'invalid', title: t('calcBmiInvalidTitle'), text: t('calcBmiInvalidText'), variant: 'warn', bmi: null };
  }
  const w = Number(wStr);
  const hCm = Number(hStr);
  if (w < 20 || w > 300 || hCm < 80 || hCm > 250) {
    return { state: 'invalid', title: t('calcBmiInvalidTitle'), text: t('calcBmiInvalidText'), variant: 'warn', bmi: null };
  }
  const hM = hCm / 100;
  const bmi = w / (hM * hM);
  const bmiStr = bmi.toFixed(1);
  let cat = t('calcBmiCatObese');
  let variant = 'warn';
  if (bmi < 18.5) {
    cat = t('calcBmiCatUnder');
    variant = 'warn';
  } else if (bmi < 25) {
    cat = t('calcBmiCatNormal');
    variant = 'info';
  } else if (bmi < 30) {
    cat = t('calcBmiCatOver');
    variant = 'warn';
  }
  return {
    state: 'ok',
    bmi: Number(bmiStr),
    category: cat,
    title: `${t('calcBmiResultPrefix')} ${bmiStr} — ${cat}`,
    text: t('calcBmiNote'),
    variant,
  };
}

export function evaluateHydration(weightRaw) {
  const wStr = String(weightRaw ?? '').trim();
  if (wStr === '') {
    return { state: 'empty', title: t('calcHydEmptyTitle'), text: t('calcHydEmptyText'), variant: 'info', ml: null };
  }
  if (!NUM_RE.test(wStr)) {
    return { state: 'invalid', title: t('calcHydInvalidTitle'), text: t('calcHydInvalidText'), variant: 'warn', ml: null };
  }
  const w = Number(wStr);
  if (w < 20 || w > 300) {
    return { state: 'invalid', title: t('calcHydInvalidTitle'), text: t('calcHydInvalidText'), variant: 'warn', ml: null };
  }
  const ml = Math.round(w * 35);
  const liters = (ml / 1000).toFixed(2).replace(/\.?0+$/, '');
  return {
    state: 'ok',
    ml,
    title: `${t('calcHydResultPrefix')} ${ml} ml (${liters} L)`,
    text: t('calcHydNote'),
    variant: 'info',
  };
}

export function evaluateNextDonationDate(dateRaw, todayDate = new Date()) {
  const dStr = String(dateRaw ?? '').trim();
  if (dStr === '') {
    return { state: 'empty', title: t('calcNextEmptyTitle'), text: t('calcNextEmptyText'), variant: 'info', nextIso: null };
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dStr);
  if (!m) {
    return { state: 'invalid', title: t('calcNextInvalidTitle'), text: t('calcNextInvalidText'), variant: 'warn', nextIso: null };
  }
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const lastUtc = new Date(Date.UTC(y, mo - 1, d));
  if (
    lastUtc.getUTCFullYear() !== y ||
    lastUtc.getUTCMonth() !== mo - 1 ||
    lastUtc.getUTCDate() !== d
  ) {
    return { state: 'invalid', title: t('calcNextInvalidTitle'), text: t('calcNextInvalidText'), variant: 'warn', nextIso: null };
  }
  const todayUtc = Date.UTC(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
  if (lastUtc.getTime() > todayUtc) {
    return { state: 'invalid', title: t('calcNextFutureTitle'), text: t('calcNextFutureText'), variant: 'warn', nextIso: null };
  }
  const nextUtc = new Date(lastUtc.getTime() + 90 * 86400000);
  const nextIso = `${nextUtc.getUTCFullYear()}-${String(nextUtc.getUTCMonth() + 1).padStart(2, '0')}-${String(nextUtc.getUTCDate()).padStart(2, '0')}`;
  const diffDays = Math.ceil((nextUtc.getTime() - todayUtc) / 86400000);
  const status = diffDays <= 0
    ? t('calcNextPassed')
    : `${t('calcNextWaitPrefix')} ${diffDays} ${diffDays === 1 ? t('calcNextWaitDay') : t('calcNextWaitDays')}`;
  return {
    state: 'ok',
    nextIso,
    remainingDays: Math.max(0, diffDays),
    title: `${t('calcNextResultPrefix')} ${nextIso}`,
    text: `${status} ${t('calcNextNote')}`,
    variant: diffDays <= 0 ? 'info' : 'warn',
  };
}

function createYesNoRow(labelText, value, onPick, name) {
  const row = document.createElement('div');
  row.className = 'bp-yesno-row';
  const lbl = document.createElement('span');
  lbl.className = 'bp-yesno-row__label';
  lbl.textContent = labelText;

  const group = document.createElement('div');
  group.className = 'bp-yesno-group';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', labelText);

  const yesBtn = document.createElement('button');
  yesBtn.type = 'button';
  yesBtn.className = `bp-seg-tab${value === true ? ' is-active' : ''}`;
  yesBtn.dataset.qa = `${name}-yes`;
  yesBtn.setAttribute('aria-pressed', value === true ? 'true' : 'false');
  yesBtn.textContent = t('calcCheckYes');
  yesBtn.addEventListener('click', () => onPick(true));

  const noBtn = document.createElement('button');
  noBtn.type = 'button';
  noBtn.className = `bp-seg-tab${value === false ? ' is-active' : ''}`;
  noBtn.dataset.qa = `${name}-no`;
  noBtn.setAttribute('aria-pressed', value === false ? 'true' : 'false');
  noBtn.textContent = t('calcCheckNo');
  noBtn.addEventListener('click', () => onPick(false));

  group.append(yesBtn, noBtn);
  row.append(lbl, group);
  return row;
}

function buildBmiCard() {
  const card = document.createElement('div');
  card.className = 'bp-card';
  const h = document.createElement('h2');
  h.className = 'bp-card__title';
  h.textContent = t('calcBmiTitle');
  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.marginBottom = '1rem';
  p.textContent = t('calcBmiSub');

  const grid = document.createElement('div');
  grid.className = 'bp-grid-2';
  const wField = createField({ id: 'bp-bmi-weight', label: t('calcWeightLabel'), type: 'text', placeholder: t('calcWeightPh') });
  wField.input.setAttribute('inputmode', 'decimal');
  const hField = createField({ id: 'bp-bmi-height', label: t('calcHeightLabel'), type: 'text', placeholder: t('calcHeightPh') });
  hField.input.setAttribute('inputmode', 'decimal');
  grid.append(wField.el, hField.el);

  const out = document.createElement('div');
  out.id = 'bp-bmi-out';
  out.style.marginTop = '1rem';
  out.setAttribute('aria-live', 'polite');

  function update() {
    const res = evaluateBmi(wField.input.value, hField.input.value);
    out.innerHTML = '';
    out.appendChild(createCallout({ title: res.title, text: res.text, variant: res.variant }));
  }
  wField.input.addEventListener('input', update);
  hField.input.addEventListener('input', update);
  update();

  card.append(h, p, grid, out);
  return card;
}

function buildHydrationCard() {
  const card = document.createElement('div');
  card.className = 'bp-card';
  const h = document.createElement('h2');
  h.className = 'bp-card__title';
  h.textContent = t('calcHydTitle');
  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.marginBottom = '1rem';
  p.textContent = t('calcHydSub');

  const wField = createField({ id: 'bp-hyd-weight', label: t('calcWeightLabel'), type: 'text', placeholder: t('calcWeightPh') });
  wField.input.setAttribute('inputmode', 'decimal');

  const out = document.createElement('div');
  out.id = 'bp-hyd-out';
  out.style.marginTop = '1rem';
  out.setAttribute('aria-live', 'polite');

  function update() {
    const res = evaluateHydration(wField.input.value);
    out.innerHTML = '';
    out.appendChild(createCallout({ title: res.title, text: res.text, variant: res.variant }));
  }
  wField.input.addEventListener('input', update);
  update();

  card.append(h, p, wField.el, out);
  return card;
}

function buildNextDateCard() {
  const card = document.createElement('div');
  card.className = 'bp-card';
  const h = document.createElement('h2');
  h.className = 'bp-card__title';
  h.textContent = t('calcNextTitle');
  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.marginBottom = '1rem';
  p.textContent = t('calcNextSub');

  const dField = createField({ id: 'bp-next-date', label: t('calcNextDateLabel'), type: 'date' });

  const out = document.createElement('div');
  out.id = 'bp-next-out';
  out.style.marginTop = '1rem';
  out.setAttribute('aria-live', 'polite');

  function update() {
    const res = evaluateNextDonationDate(dField.input.value);
    out.innerHTML = '';
    out.appendChild(createCallout({ title: res.title, text: res.text, variant: res.variant }));
  }
  dField.input.addEventListener('input', update);
  dField.input.addEventListener('change', update);
  update();

  card.append(h, p, dField.el, out);
  return card;
}

function buildPreScreenCard() {
  const card = document.createElement('div');
  card.className = 'bp-card';
  const h = document.createElement('h2');
  h.className = 'bp-card__title';
  h.textContent = t('calcPreTitle');
  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.marginBottom = '1rem';
  p.textContent = t('calcPreSub');

  const state = [null, null, null, null];
  const labels = [
    t('calcPreAgeLabel'),
    t('calcPreWeightLabel'),
    t('calcPreIntervalLabel'),
    t('calcPreWellLabel'),
  ];
  const listWrap = document.createElement('div');
  listWrap.className = 'bp-yesno-list';
  const out = document.createElement('div');
  out.id = 'bp-pre-out';
  out.style.marginTop = '1rem';
  out.setAttribute('aria-live', 'polite');

  function paint() {
    listWrap.innerHTML = '';
    labels.forEach((lbl, idx) => {
      listWrap.appendChild(createYesNoRow(lbl, state[idx], (val) => {
        state[idx] = val;
        paint();
      }, `pre-${idx}`));
    });
    out.innerHTML = '';
    if (state.some((v) => v === null)) {
      out.appendChild(createCallout({ title: t('calcPreEmptyTitle'), text: t('calcPreEmptyText'), variant: 'info' }));
    } else if (state.every((v) => v === true)) {
      out.appendChild(createCallout({ title: t('calcPrePassTitle'), text: t('calcPrePassText'), variant: 'info' }));
    } else {
      out.appendChild(createCallout({ title: t('calcPreWaitTitle'), text: t('calcPreWaitText'), variant: 'warn' }));
    }
  }
  paint();
  card.append(h, p, listWrap, out);
  return card;
}

function buildThreeSecCard() {
  const bn = getLang() === 'bn';
  const card = document.createElement('div');
  card.className = 'bp-card bp-r12-ready-card';

  const head = document.createElement('div');
  head.style.display = 'flex';
  head.style.justifyContent = 'space-between';
  head.style.alignItems = 'center';
  head.style.gap = '0.5rem';
  head.style.flexWrap = 'wrap';
  const h = document.createElement('h2');
  h.className = 'bp-card__title';
  h.style.margin = '0';
  h.textContent = bn ? 'আজ কি আমি রক্তদানের জন্য প্রস্তুত?' : 'Am I ready today?';
  const scoreBadge = createBadge(bn ? '০/৩' : '0/3 checks', 'default');
  scoreBadge.id = 'bp-3sec-badge';
  head.append(h, scoreBadge);

  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.margin = '0.375rem 0 1rem';
  p.textContent = bn ? 'রক্তদানের আগে ৩টি দ্রুত প্রশ্নের উত্তর দিন।' : 'Quick 3-question check on sleep, recent meal, and how you feel.';

  const state = [null, null, null];
  const labels = [
    bn ? 'গত রাতে ৬ ঘণ্টার বেশি ঘুমিয়েছেন?' : 'Did you sleep 6+ hours last night?',
    bn ? 'গত ৩ ঘণ্টার মধ্যে খেয়েছেন?' : 'Did you eat in the last 3 hours?',
    bn ? 'আজ কি সুস্থ বোধ করছেন (জ্বর/সর্দি নেই)?' : 'Do you feel well today (no fever/cold)?',
  ];
  const waitReasons = [
    bn ? 'গত রাতে ৬ ঘণ্টার কম ঘুম হয়েছে — কম ঘুমে মাথা ঘোরা বাড়তে পারে।' : 'Slept less than 6 hours last night — low sleep increases dizziness after donating.',
    bn ? 'গত ৩ ঘণ্টার মধ্যে খাওয়া হয়নি — খালি পেটে রক্তদান করবেন না।' : 'Haven’t eaten in the last 3 hours — never donate on an empty stomach.',
    bn ? 'আজ সুস্থ বোধ করছেন না — পুরোপুরি সুস্থ হওয়া পর্যন্ত অপেক্ষা করুন।' : 'Not feeling well today — wait until you fully recover from fever or cold.',
  ];
  const listWrap = document.createElement('div');
  listWrap.className = 'bp-yesno-list';
  const out = document.createElement('div');
  out.id = 'bp-3sec-out';
  out.style.marginTop = '1rem';
  out.setAttribute('aria-live', 'polite');

  function paint() {
    const yesCount = state.filter((v) => v === true).length;
    const noIdx = state.map((v, i) => (v === false ? i : -1)).filter((i) => i >= 0);
    scoreBadge.textContent = `${yesCount}/3 ${bn ? 'সম্পন্ন' : 'checks'}`;
    listWrap.innerHTML = '';
    labels.forEach((lbl, idx) => {
      const qHead = document.createElement('div');
      qHead.className = 'bp-r12-q-wrap';
      const qNum = document.createElement('span');
      qNum.className = 'bp-r12-q-num';
      qNum.textContent = bn ? `প্রশ্ন ${idx + 1} / ৩` : `Question ${idx + 1} of 3`;
      qHead.append(qNum, createYesNoRow(lbl, state[idx], (val) => {
        state[idx] = val;
        paint();
      }, `chk-${idx}`));
      listWrap.appendChild(qHead);
    });
    out.innerHTML = '';
    if (state.some((v) => v === null)) {
      scoreBadge.className = 'bp-badge bp-badge--default';
      const demoNotToday = createButton({
        label: bn ? '“আজ নয়” অবস্থা দেখুন' : 'View "Not today" state',
        variant: 'secondary',
        onClick: () => {
          state[0] = false;
          state[1] = true;
          state[2] = true;
          paint();
        },
      });
      const row = document.createElement('div');
      row.style.marginTop = '0.75rem';
      row.appendChild(demoNotToday);
      out.append(
        createCallout({ title: t('calcCheckEmptyTitle'), text: t('calcCheckEmptyText'), variant: 'info' }),
        row
      );
    } else if (yesCount === 3) {
      scoreBadge.className = 'bp-badge bp-badge--info';
      const resBox = document.createElement('div');
      resBox.className = 'bp-r12-result-banner is-ok';
      const copy = document.createElement('div');
      const rt = document.createElement('strong');
      rt.textContent = bn ? '৩/৩ সব যাচাই সম্পন্ন · আপনি প্রস্তুত মনে হচ্ছে' : 'All checks passed · You look ready';
      const rp = document.createElement('p');
      rp.className = 'bp-card__body';
      rp.style.margin = '4px 0 0';
      rp.textContent = bn ? 'রক্তদানের আগে ৫০০ মি.লি. পানি পান করুন এবং ছবিসহ পরিচয়পত্র সাথে রাখুন।' : 'Drink 500 ml of water before donating and carry your photo ID.';
      copy.append(rt, rp);
      resBox.append(copy, createBadge(bn ? 'প্রস্তুত' : '3/3 Ready', 'info'));

      const act = document.createElement('div');
      act.className = 'bp-r12-ai-actions';
      act.style.marginTop = '0.75rem';
      act.append(
        createButton({ label: bn ? 'রক্তদানের জায়গা খুঁজুন' : 'Find a donation spot', variant: 'primary', href: './near-you.html' }),
        createButton({
          label: bn ? '“আজ নয়” অবস্থা দেখুন' : 'View "Not today" state',
          variant: 'secondary',
          onClick: () => {
            state[0] = false;
            paint();
          },
        })
      );
      out.append(resBox, act);
    } else {
      scoreBadge.className = 'bp-badge bp-badge--primary';
      const resBox = document.createElement('div');
      resBox.className = 'bp-r12-result-banner is-warn';
      const copy = document.createElement('div');
      const rt = document.createElement('strong');
      rt.textContent = bn ? `আজ নয় (${yesCount}/৩) · রক্তদানের আগে অপেক্ষা করুন` : `Not today (${yesCount}/3) · Wait before donating`;
      const ul = document.createElement('ul');
      ul.className = 'bp-r12-wait-list';
      noIdx.forEach((idx) => {
        const li = document.createElement('li');
        li.textContent = waitReasons[idx];
        ul.appendChild(li);
      });
      const tip = document.createElement('p');
      tip.className = 'bp-card__body';
      tip.style.margin = '6px 0 0';
      tip.textContent = bn ? 'বিশ্রাম নিন, খাবার ও পানি খান, তারপর আবার চেষ্টা করুন।' : 'Rest, eat and drink water, then try again.';
      copy.append(rt, ul, tip);
      resBox.append(copy, createBadge(bn ? 'আজ নয়' : 'Not today', 'warn'));

      const act = document.createElement('div');
      act.className = 'bp-r12-ai-actions';
      act.style.marginTop = '0.75rem';
      act.append(
        createButton({
          label: bn ? 'আবার যাচাই করুন' : 'Reset check',
          variant: 'primary',
          onClick: () => {
            state[0] = null; state[1] = null; state[2] = null;
            paint();
          },
        })
      );
      out.append(resBox, act);
    }
  }
  paint();
  card.append(head, p, listWrap, out);
  return card;
}

const TOOL_IDS = ['ready', 'bmi', 'hydration', 'next-date', 'checklist', 'pre-screen', 'wellness'];

function readToolFromUrl() {
  try {
    const val = new URLSearchParams(window.location.search).get('tool') || '';
    return TOOL_IDS.includes(val) ? val : 'ready';
  } catch {
    return 'ready';
  }
}

export function buildCalculatorsView(readyBlock, navigateTo) {
  const wrap = document.createElement('div');
  wrap.style.display = 'grid';
  wrap.style.gap = '1.25rem';

  const tools = [
    { id: 'ready', label: t('calcTabReady'), build: () => readyBlock },
    { id: 'bmi', label: t('calcTabBmi'), build: buildBmiCard },
    { id: 'hydration', label: t('calcTabHyd'), build: buildHydrationCard },
    { id: 'next-date', label: t('calcTabNext'), build: buildNextDateCard },
    { id: 'checklist', label: t('calcTabCheck'), build: buildThreeSecCard },
    { id: 'pre-screen', label: t('calcTabPre'), build: buildPreScreenCard },
    {
      id: 'wellness',
      label: t('calcTabWell'),
      build: () =>
        createRichCard({
          title: t('calcWellTitle'),
          body: t('calcWellBody'),
          badges: [{ text: 'Web App', variant: 'info' }],
          actions: [{ label: 'Open Web App', variant: 'primary', href: 'https://bloodpulse-283dc.web.app/', external: true }],
        }),
    },
  ];

  // Build panels once so user input stays preserved when switching tabs
  const panels = new Map();
  tools.forEach((tool) => {
    const panel = document.createElement('div');
    panel.setAttribute('role', 'tabpanel');
    panel.id = `bp-calc-panel-${tool.id}`;
    panel.setAttribute('aria-labelledby', `bp-calc-tab-${tool.id}`);
    panel.appendChild(tool.build());
    panels.set(tool.id, panel);
  });

  const tablist = document.createElement('div');
  tablist.className = 'bp-calc-tabs';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', t('calcTabsAria'));

  let activeId = readToolFromUrl();
  const tabButtons = [];

  function selectTool(id, { focus = false, updateUrl = true } = {}) {
    activeId = TOOL_IDS.includes(id) ? id : 'ready';
    tabButtons.forEach(({ id: tid, btn }) => {
      const sel = tid === activeId;
      btn.classList.toggle('is-active', sel);
      btn.setAttribute('aria-selected', sel ? 'true' : 'false');
      btn.setAttribute('tabindex', sel ? '0' : '-1');
      if (sel && focus) btn.focus();
    });
    panels.forEach((panel, pid) => {
      panel.hidden = pid !== activeId;
    });
    if (updateUrl) {
      try {
        const params = new URLSearchParams(window.location.search);
        params.set('view', 'calculators');
        params.set('tool', activeId);
        history.replaceState({ view: 'calculators', tool: activeId }, '', `./health.html?${params.toString()}`);
      } catch {}
    }
  }

  tools.forEach((tool, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `bp-calc-tab-${tool.id}`;
    btn.className = 'bp-calc-tab';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-controls', `bp-calc-panel-${tool.id}`);
    btn.textContent = tool.label;
    btn.addEventListener('click', () => selectTool(tool.id));
    btn.addEventListener('keydown', (ev) => {
      let nextIdx = -1;
      if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tools.length;
      else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tools.length) % tools.length;
      else if (ev.key === 'Home') nextIdx = 0;
      else if (ev.key === 'End') nextIdx = tools.length - 1;
      if (nextIdx >= 0) {
        ev.preventDefault();
        selectTool(tools[nextIdx].id, { focus: true });
      }
    });
    tabButtons.push({ id: tool.id, btn });
    tablist.appendChild(btn);
  });

  const panelHost = document.createElement('div');
  panels.forEach((panel) => panelHost.appendChild(panel));

  selectTool(activeId, { updateUrl: false });

  const linksSec = createSection(t('calcMoreHead'));
  const linksGrid = document.createElement('div');
  linksGrid.className = 'bp-grid-2';
  linksGrid.append(
    createRichCard({
      title: t('htCompTitle'),
      body: t('calcCompDesc'),
      actions: [{ label: t('htCompCta'), variant: 'primary', onClick: () => navigateTo('compatibility') }],
    }),
    createRichCard({
      title: t('htRecTitle'),
      body: t('calcRecDesc'),
      actions: [{ label: t('htRecCta'), variant: 'secondary', onClick: () => navigateTo('recovery-aftercare') }],
    })
  );
  linksSec.appendChild(linksGrid);

  const bn = getLang() === 'bn';
  const quickHub = document.createElement('div');
  quickHub.className = 'bp-grid-3';
  [
    {
      title: bn ? 'আজ কি আমি প্রস্তুত?' : 'Am I ready today?',
      body: bn ? 'ঘুম, খাবার ও সুস্থতার ওপর ৩টি দ্রুত প্রশ্ন।' : 'Quick 3-question check on sleep, recent meal, and how you feel.',
      cta: bn ? 'যাচাই শুরু করুন →' : 'Start check →',
      onClick: () => selectTool('checklist'),
    },
    {
      title: bn ? 'রক্তের মিল' : 'Compatibility',
      body: bn ? '৮টি রক্তের গ্রুপে কাকে দিতে ও কার থেকে নিতে পারবেন।' : 'Who you can give to and receive from across all 8 ABO/Rh blood types.',
      cta: bn ? 'মিল দেখুন →' : 'Check match →',
      onClick: () => navigateTo('compatibility'),
    },
    {
      title: bn ? 'সুস্থতা ও পরবর্তী সময়' : 'Recovery & Aftercare',
      body: bn ? 'শরীর কীভাবে রক্ত পূরণ করে ও পরবর্তী রক্তদানের সময়।' : 'What your body rebuilds and when, plus next-donation timeline.',
      cta: bn ? 'সময়রেখা দেখুন →' : 'View timeline →',
      onClick: () => navigateTo('recovery-aftercare'),
    },
  ].forEach((item) => {
    quickHub.appendChild(createRichCard({
      title: item.title,
      body: item.body,
      actions: [{ label: item.cta, variant: 'secondary', onClick: item.onClick }],
    }));
  });

  wrap.append(quickHub, tablist, panelHost, linksSec);
  return wrap;
}
