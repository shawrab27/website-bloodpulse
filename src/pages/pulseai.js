/**
 * R05 PulseAI page (pulseai.html) — exact Stitch desktop/mobile layouts:
 * Supports ALL 4 Stitch Desktop states (?state=chat|closed|limit|signedout):
 *   - chat (default) : 3-turn sample preview + interactive local Q&A
 *   - closed         : centered empty prompt hero + chips + composer
 *   - limit          : dimmed conversation + daily limit status banner + disabled composer
 *   - signedout      : "How can I help?" prompt rows + "Sign in to chat" gate card
 * All user text inserted via textContent only.
 */
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { openSignInModal } from '../shared/accountModal.js';
import { getLang } from '../shared/i18n.js';

const R05_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5.1"/></svg>',
  drop: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.6C12 2.6 5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.6 12 2.6z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  calendarCheck: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4"/></svg>',
  photo: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-4.5-4.5L7 20"/></svg>',
  clip: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.1l-8.5 8.5a5 5 0 0 1-7.1-7.1l8.5-8.5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-2.8-2.8l7.8-7.8"/></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  markMini: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="#C4001D"/><path d="M20 7C14 15 10 20 10 24.5a10 10 0 0 0 20 0C30 20 26 15 20 7Z" fill="#FFFFFF"/><path d="M12.5 24h2.5l1.5-2.5 1.5 5 2-9 2 10.5 1.5-5 1.2 1h2.8" fill="none" stroke="#C4001D" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function pulseAiHeroSvg() {
  return `
    <svg viewBox="0 0 560 210" class="bp-r05-hero__svg" aria-hidden="true">
      <defs>
        <linearGradient id="paMarkGrad" x1="428" y1="54" x2="512" y2="156" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E1112E"></stop>
          <stop offset="100%" stop-color="#9E0018"></stop>
        </linearGradient>
      </defs>
      <ellipse cx="98" cy="106" rx="88" ry="72" fill="#C30121" opacity="0.06"></ellipse>
      <ellipse cx="468" cy="105" rx="92" ry="76" fill="#C30121" opacity="0.08"></ellipse>
      <ellipse cx="84" cy="196" rx="60" ry="8" fill="#7A0C20" opacity="0.09"></ellipse>
      <ellipse cx="470" cy="178" rx="56" ry="9" fill="#66081F" opacity="0.11"></ellipse>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M80 105 L168 105 C173 105, 176 96, 181 96 C186 96, 189 105, 194 105 L208 105 L213 114 L222 52 L230 144 L236 105 L248 105 C256 105, 261 90, 270 90 C278 90, 283 105, 291 105 L312 105 C317 105, 320 97, 325 97 C330 97, 333 105, 338 105 L348 105 L353 113 L361 60 L368 136 L374 105 L410 105" stroke="#F9D5D9" stroke-width="7.5" opacity="0.72"></path>
        <path class="bp-r05-ecg" d="M80 105 L168 105 C173 105, 176 96, 181 96 C186 96, 189 105, 194 105 L208 105 L213 114 L222 52 L230 144 L236 105 L248 105 C256 105, 261 90, 270 90 C278 90, 283 105, 291 105 L312 105 C317 105, 320 97, 325 97 C330 97, 333 105, 338 105 L348 105 L353 113 L361 60 L368 136 L374 105 L410 105" stroke="#C4001D" stroke-width="2.8"></path>
      </g>
      <g transform="translate(18, 21) rotate(-5 65 84)">
        <rect x="0" y="0" width="130" height="168" rx="14" fill="#FFFFFF" stroke="#D8C6C8" stroke-width="1.5"></rect>
        <rect x="12" y="12" width="106" height="30" rx="7" fill="#FFF3F3"></rect>
        <text x="22" y="33" font-family="inherit" font-size="18" font-weight="800" fill="#7A0C20">CBC</text>
        <rect x="80" y="23" width="28" height="7" rx="3.5" fill="#F9D5D9"></rect>
        <rect x="17" y="57" width="72" height="6.5" rx="3.25" fill="#CBD5E1"></rect>
        <rect x="17" y="75" width="92" height="6.5" rx="3.25" fill="#E2E8F0"></rect>
        <rect x="17" y="93" width="80" height="6.5" rx="3.25" fill="#CBD5E1"></rect>
        <rect x="17" y="111" width="95" height="6.5" rx="3.25" fill="#E2E8F0"></rect>
        <rect x="17" y="129" width="65" height="6.5" rx="3.25" fill="#CBD5E1"></rect>
        <g class="bp-r05-scan-line">
          <rect x="-5" y="83" width="140" height="12" rx="6" fill="#0D68AA" opacity="0.14"></rect>
          <line x1="-8" y1="89" x2="138" y2="89" stroke="#0D68AA" stroke-width="2.4" stroke-linecap="round"></line>
        </g>
      </g>
      <g fill="none">
        <circle cx="470" cy="105" r="88" stroke="#C4001D" stroke-width="1.3" opacity="0.16"></circle>
        <circle cx="470" cy="105" r="74" stroke="#C4001D" stroke-width="1.3" opacity="0.26"></circle>
      </g>
      <g class="bp-r05-mark" style="transform-origin: 470px 105px;">
        <circle cx="470" cy="105" r="59" fill="url(#paMarkGrad)" stroke="#8E091F" stroke-width="1.8"></circle>
        <ellipse cx="470" cy="69" rx="33" ry="15" fill="#FFFFFF" opacity="0.16"></ellipse>
        <path d="M470 57 C449 84 435 102 435 118 A35 35 0 0 0 505 118 C505 102 491 84 470 57 Z" fill="#FFFFFF"></path>
        <path d="M444 117 L452 117 L457 109 L461.5 129 L467.5 91 L473.5 135.5 L479 109 L483 119 L487 117 L496 117" fill="none" stroke="#C4001D" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"></path>
        <circle cx="444" cy="117" r="3.2" fill="#C4001D"></circle>
        <circle cx="496" cy="117" r="3.2" fill="#C4001D"></circle>
      </g>
    </svg>
  `;
}

function getGuidanceAnswer(question, bn) {
  const q = question.toLowerCase();
  if (/match|group|compatible|o-|ab\+|গ্রুপ/.test(q)) {
    return bn
      ? 'O- সর্বজনীন লোহিত রক্তদাতা এবং AB+ সর্বজনীন গ্রহীতা। সঠিক মিলের জন্য হেলথ হাবে রক্তের গ্রুপ চার্ট দেখুন এবং সর্বদা হাসপাতালে ক্রস-ম্যাচিং করান।'
      : 'O- is the universal red-cell donor and AB+ is the universal recipient. Use the Compatibility chart in Health Hub and always confirm with hospital cross-matching.';
  }
  if (/report|cbc|hb|hemoglobin|ferritin|platelet|রিপোর্ট|প্লাটিলেট/.test(q)) {
    return bn
      ? 'CBC রিপোর্টে হিমোগ্লোবিন ও প্লাটিলেট মান প্রাথমিক ধারণা দেয়। লাইভ AI বিশ্লেষণ ও ইতিহাস সংরক্ষণের জন্য BloodPulse ওয়েব অ্যাপ খুলুন; চূড়ান্ত সিদ্ধান্ত ডাক্তারের।'
      : 'A CBC report shows hemoglobin and platelet levels as general guidance. Open the BloodPulse Web App for live AI analysis; final decisions always belong to your doctor.';
  }
  if (/often|90|day|interval|rest|কতদিন|বিরতি/.test(q)) {
    return bn
      ? 'পূর্ণ রক্তদানের পর অন্তত ৯০ দিন (৩ মাস) বিরতি নিন যাতে হিমোগ্লোবিন ও আয়রন নিরাপদে ফিরে আসে। প্লাটিলেট দানের ক্ষেত্রে ১৪ দিন বিরতি ও চিকিৎসকের অনুমোদন প্রয়োজন।'
      : 'Wait at least 90 days (3 months) between whole-blood donations so hemoglobin and iron recover safely. Platelet donors may donate sooner after hospital screening.';
  }
  return bn
    ? 'রক্তদানের জন্য বয়স ১৮–৬৫ বছর, সুস্থ বোধ করা, পর্যাপ্ত পানি পান ও ৯০ দিনের বিরতি সম্পন্ন হওয়া প্রয়োজন। লাইভ গাইডেন্সের জন্য ওয়েব অ্যাপ ব্যবহার করুন।'
    : 'You are generally ready to donate if you are 18–65, feeling well, well-hydrated, and past your 90-day rest window. Confirm final screening at the blood bank.';
}

function resolveInitialState() {
  try {
    const q = (new URLSearchParams(window.location.search).get('state') || '').toLowerCase();
    if (['chat', 'closed', 'limit', 'signedout'].includes(q)) return q;
  } catch { /* ignore */ }
  return 'chat';
}

function renderPulseAI(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-pulseai');
  const bn = getLang() === 'bn';
  let activeState = resolveInitialState();

  // 1) Hero
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r05-hero';
  heroBand.setAttribute('aria-labelledby', 'r05-hero-title');

  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r03-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backBtn = document.createElement('a');
  backBtn.className = 'bp-breadcrumb__back bp-r03-back';
  backBtn.href = ROUTES.home;
  backBtn.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backBtn.innerHTML = R05_ICONS.back;
  const crumb = document.createElement('nav');
  crumb.className = 'bp-r03-crumb';
  crumb.setAttribute('aria-label', 'Breadcrumb');
  const cBlood = document.createElement('a');
  cBlood.className = 'bp-breadcrumb__link';
  cBlood.href = ROUTES.home;
  cBlood.textContent = bn ? 'রক্ত' : 'Blood';
  const s1 = document.createElement('span');
  s1.className = 'bp-breadcrumb__sep';
  s1.textContent = '/';
  const cCurr = document.createElement('span');
  cCurr.className = 'bp-breadcrumb__curr';
  cCurr.setAttribute('aria-current', 'page');
  cCurr.textContent = 'PulseAI';
  crumb.append(cBlood, s1, cCurr);
  crumbRow.append(backBtn, crumb);

  const heroRow = document.createElement('div');
  heroRow.className = 'bp-r05-hero__row';
  const copy = document.createElement('div');
  copy.className = 'bp-r05-hero__copy';
  const h1 = document.createElement('h1');
  h1.id = 'r05-hero-title';
  h1.className = 'bp-r05-hero__title';
  h1.textContent = 'PulseAI';
  const lead = document.createElement('p');
  lead.className = 'bp-r03-hero__lead';
  lead.textContent = bn
    ? 'যোগ্যতা, ৯০ দিনের বিরতি এবং রক্তের রিপোর্ট সম্পর্কে সহজ নির্দেশনা।'
    : 'Clear answers on eligibility, 90-day rest windows, and blood reports.';
  copy.append(h1, lead);

  const art = document.createElement('div');
  art.className = 'bp-r05-hero__art';
  art.setAttribute('aria-hidden', 'true');
  art.innerHTML = pulseAiHeroSvg();

  heroRow.append(copy, art);
  heroInner.append(crumbRow, heroRow);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  // 2) Equal-height 2-col layout
  const grid = document.createElement('div');
  grid.className = 'bp-r05-grid';

  const chatCard = document.createElement('section');
  chatCard.className = 'bp-r05-chat bp-pulseai-glow';
  chatCard.setAttribute('aria-label', bn ? 'PulseAI কথোপকথন' : 'PulseAI conversation');

  // Shared header with subtle state-switcher pills covering all 4 Stitch R05 Desktop screens
  const chatHead = document.createElement('div');
  chatHead.className = 'bp-r05-chat__head';
  const headLeft = document.createElement('div');
  headLeft.className = 'bp-r05-chat__head-left';
  const avatar = document.createElement('span');
  avatar.className = 'bp-r05-avatar';
  avatar.innerHTML = R05_ICONS.markMini;
  const headText = document.createElement('div');
  headText.className = 'bp-r05-chat__head-text';
  const titleRow = document.createElement('div');
  titleRow.className = 'bp-r05-chat__title-row';
  const headName = document.createElement('span');
  headName.className = 'bp-r05-chat__name';
  headName.textContent = 'PulseAI';
  const samplePill = document.createElement('span');
  samplePill.className = 'bp-r05-sample-pill';
  samplePill.textContent = bn ? 'নমুনা' : 'Sample';
  titleRow.append(headName, samplePill);
  const headSub = document.createElement('span');
  headSub.className = 'bp-r05-chat__sub';
  headSub.textContent = bn
    ? 'নির্দেশনার প্রিভিউ · চ্যাট ইতিহাস রাখতে অ্যাপে সাইন ইন করুন'
    : 'Guidance preview · Sign in inside the app to save your history';
  headText.append(titleRow, headSub);
  headLeft.append(avatar, headText);

  const stateSwitch = document.createElement('div');
  stateSwitch.className = 'bp-r05-state-switch';
  stateSwitch.setAttribute('role', 'tablist');
  stateSwitch.setAttribute('aria-label', bn ? 'PulseAI অবস্থা' : 'PulseAI views');
  const stateBtns = [
    ['chat', bn ? 'চ্যাট' : 'Chat'],
    ['closed', bn ? 'শুরু' : 'Empty'],
    ['limit', bn ? 'সীমা' : 'Limit'],
    ['signedout', bn ? 'সাইন আউট' : 'Signed out'],
  ].map(([id, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.className = `bp-r05-state-btn${activeState === id ? ' is-active' : ''}`;
    b.setAttribute('aria-selected', String(activeState === id));
    b.textContent = lbl;
    b.addEventListener('click', () => {
      activeState = id;
      renderBody();
    });
    stateSwitch.appendChild(b);
    return { id, el: b };
  });
  chatHead.append(headLeft, stateSwitch);

  const chatBody = document.createElement('div');
  chatBody.className = 'bp-r05-chat__body';

  // Messages persisted for live Chat state
  const messages = [
    {
      role: 'bot',
      text: bn
        ? 'হ্যালো! আপনি আজ রক্তদানে প্রস্তুত কিনা, CBC রিপোর্ট বোঝা বা রক্তের গ্রুপ মেলানো সম্পর্কে আমি সাহায্য করতে পারি।'
        : 'Hi! I can help check if you are ready to donate today, explain your CBC blood report, or match blood groups safely.',
      links: [
        { label: bn ? 'যোগ্যতা যাচাই' : 'Check eligibility', href: './health.html?view=ready' },
        { label: bn ? 'রিপোর্ট বিশ্লেষণ' : 'Analyze report', href: './health.html?view=ai-analysis' },
      ],
    },
    { role: 'user', text: bn ? 'আমি কতদিন পর পর রক্ত দিতে পারি?' : 'How often can I donate whole blood?' },
    {
      role: 'bot',
      text: bn
        ? 'পূর্ণ রক্তদানের মধ্যে অন্তত ৯০ দিন (৩ মাস) বিরতি দিন যাতে হিমোগ্লোবিন ও আয়রন নিরাপদে ফিরে আসে।'
        : 'Wait at least 90 days (3 months) between whole-blood donations so your hemoglobin and iron recover safely. Platelet donors can donate sooner after hospital screening.',
      links: [{ label: bn ? '৯০-দিন ক্যালকুলেটর' : 'Open 90-day calculator', href: './health.html?view=calculators' }],
    },
    { role: 'user', text: bn ? 'রক্তদানের আগে কী করা উচিত?' : 'What should I do before donating?' },
    {
      role: 'bot',
      text: bn
        ? 'রক্তদানের ২–৩ ঘণ্টা আগে হালকা আয়রনযুক্ত খাবার খান ও পর্যাপ্ত পানি পান করুন। খালি পেটে রক্ত দেবেন না।'
        : 'Eat a light, iron-rich meal 2 to 3 hours before donating and drink plenty of water. Avoid fatty foods, bring a photo ID, and never donate on an empty stomach.',
      links: [],
    },
  ];

  function sendPrompt(text) {
    const clean = text.trim();
    if (!clean) return;
    if (activeState !== 'chat') activeState = 'chat';
    messages.push({ role: 'user', text: clean });
    messages.push({ role: 'bot', text: getGuidanceAnswer(clean, bn), links: [] });
    renderBody();
  }

  function makeChipBar() {
    const bar = document.createElement('div');
    bar.className = 'bp-r05-chip-bar';
    [
      [R05_ICONS.checkCircle, bn ? 'আজ দিতে পারব?' : 'Eligible today?', bn ? 'আমি কি আজ রক্ত দিতে পারব?' : 'Am I eligible to donate?'],
      [R05_ICONS.drop, bn ? 'রক্তের গ্রুপ মিল?' : 'Blood match?', bn ? 'কোন রক্তের গ্রুপ আমার সাথে মেলে?' : 'Which blood groups match mine?'],
      [R05_ICONS.doc, bn ? 'রিপোর্ট বোঝা' : 'Read report', bn ? 'আমার রক্তের রিপোর্ট ব্যাখ্যা করুন' : 'Explain my blood report'],
    ].forEach(([ic, lbl, prompt]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bp-r05-prompt-chip';
      btn.innerHTML = `<span class="bp-r05-prompt-chip__ic">${ic}</span><span>${lbl}</span>`;
      btn.addEventListener('click', () => sendPrompt(prompt));
      bar.appendChild(btn);
    });
    return bar;
  }

  function makeComposer(disabled = false) {
    const composer = document.createElement('form');
    composer.className = `bp-r05-composer${disabled ? ' is-disabled' : ''}`;
    const attach = document.createElement('a');
    attach.className = 'bp-r05-attach-btn';
    if (!disabled) attach.href = './health.html?view=ai-analysis';
    attach.setAttribute('aria-label', bn ? 'রক্তের রিপোর্ট যুক্ত করুন' : 'Attach blood report');
    attach.innerHTML = disabled ? R05_ICONS.clip : R05_ICONS.photo;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'bp-r05-input';
    input.disabled = disabled;
    input.placeholder = disabled ? 'Ask PulseAI' : (bn ? 'PulseAI-কে জিজ্ঞাসা করুন বা রিপোর্ট লিখুন…' : 'Ask PulseAI or paste lab results...');
    input.setAttribute('aria-label', input.placeholder);

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.disabled = disabled;
    sendBtn.className = 'bp-r05-send-btn';
    sendBtn.setAttribute('aria-label', bn ? 'পাঠান' : 'Send');
    sendBtn.innerHTML = R05_ICONS.arrowUp;
    composer.append(attach, input, sendBtn);
    composer.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (disabled || !input.value.trim()) return;
      sendPrompt(input.value);
      input.value = '';
    });
    return composer;
  }

  function renderBody() {
    samplePill.hidden = activeState === 'signedout' || activeState === 'closed';
    stateBtns.forEach(({ id, el }) => {
      el.classList.toggle('is-active', id === activeState);
      el.setAttribute('aria-selected', String(id === activeState));
    });
    chatBody.innerHTML = '';

    // STATE 1: CHAT (exact R05 PulseAI - Chat Desktop)
    if (activeState === 'chat') {
      const threadWrap = document.createElement('div');
      threadWrap.className = 'bp-r05-thread-wrap';
      const thread = document.createElement('div');
      thread.className = 'bp-r05-thread';
      thread.setAttribute('aria-live', 'polite');

      messages.forEach((m) => {
        const row = document.createElement('div');
        row.className = `bp-r05-msg is-${m.role}`;
        if (m.role === 'bot') {
          const av = document.createElement('span');
          av.className = 'bp-r05-msg__av';
          av.innerHTML = R05_ICONS.markMini;
          const col = document.createElement('div');
          col.className = 'bp-r05-msg__col';
          const bubble = document.createElement('div');
          bubble.className = 'bp-r05-bubble is-bot';
          const p = document.createElement('p');
          p.textContent = m.text;
          bubble.appendChild(p);
          col.appendChild(bubble);
          if (m.links && m.links.length) {
            const linkRow = document.createElement('div');
            linkRow.className = 'bp-r05-msg__links';
            m.links.forEach(({ label, href }) => {
              const a = document.createElement('a');
              a.className = 'bp-r05-inline-chip';
              a.href = href;
              a.textContent = label;
              linkRow.appendChild(a);
            });
            col.appendChild(linkRow);
          }
          row.append(av, col);
        } else {
          const bubble = document.createElement('div');
          bubble.className = 'bp-r05-bubble is-user';
          const p = document.createElement('p');
          p.textContent = m.text;
          bubble.appendChild(p);
          row.appendChild(bubble);
        }
        thread.appendChild(row);
      });
      const fade = document.createElement('div');
      fade.className = 'bp-r05-thread-fade';
      fade.setAttribute('aria-hidden', 'true');
      threadWrap.append(thread, fade);

      const foot = document.createElement('div');
      foot.className = 'bp-r05-chat__foot';
      const disc = document.createElement('p');
      disc.className = 'bp-r05-disclaimer';
      disc.textContent = bn
        ? 'AI-সহায়তাপ্রাপ্ত নির্দেশনা — এটি চিকিৎসা নির্ণয় নয়। সর্বদা চিকিৎসকের পরামর্শ নিন।'
        : 'AI-assisted guidance — not a medical diagnosis. Always consult a doctor.';
      foot.append(makeChipBar(), makeComposer(false), disc);
      chatBody.append(threadWrap, foot);
      thread.scrollTop = thread.scrollHeight;
      return;
    }

    // STATE 2: CLOSED / EMPTY (exact R05 PulseAI - Closed Desktop)
    if (activeState === 'closed') {
      const center = document.createElement('div');
      center.className = 'bp-r05-empty';
      const logo = document.createElement('span');
      logo.className = 'bp-r05-empty__logo';
      logo.innerHTML = R05_ICONS.markMini;
      const eh = document.createElement('h2');
      eh.className = 'bp-r05-empty__title';
      eh.textContent = bn ? 'রক্তদান সম্পর্কে PulseAI-কে যেকোনো প্রশ্ন করুন' : 'Ask PulseAI anything about donating';
      const ep = document.createElement('p');
      ep.className = 'bp-r05-empty__sub';
      ep.textContent = bn
        ? 'আপনি আজ রক্তদানে প্রস্তুত কিনা, CBC রিপোর্ট বোঝা বা রক্তের গ্রুপ মেলানো সম্পর্কে সাহায্য পাবেন।'
        : 'Hi! I can help check if you are ready to donate today, explain your CBC blood report, or match blood groups safely.';
      const bar = makeChipBar();
      bar.classList.add('is-centered');
      center.append(logo, eh, ep, bar);

      const foot = document.createElement('div');
      foot.className = 'bp-r05-chat__foot';
      const disc = document.createElement('p');
      disc.className = 'bp-r05-disclaimer';
      disc.textContent = bn
        ? 'AI-সহায়তাপ্রাপ্ত নির্দেশনা — এটি চিকিৎসা নির্ণয় নয়। সর্বদা চিকিৎসকের পরামর্শ নিন।'
        : 'AI-assisted guidance — not a medical diagnosis. Always consult a doctor.';
      foot.append(makeComposer(false), disc);
      chatBody.append(center, foot);
      return;
    }

    // STATE 3: DAILY LIMIT (exact R05 PulseAI - Daily limit Desktop)
    if (activeState === 'limit') {
      const dim = document.createElement('div');
      dim.className = 'bp-r05-dim-thread';
      dim.setAttribute('aria-hidden', 'true');
      dim.innerHTML = `
        <div class="bp-r05-msg is-user"><div class="bp-r05-bubble is-user"><p>${bn ? 'আমি কি আজ রক্ত দিতে পারি?' : 'Can I donate today?'}</p></div></div>
        <div class="bp-r05-msg is-bot"><span class="bp-r05-msg__av">${R05_ICONS.markMini}</span><div class="bp-r05-msg__col"><div class="bp-r05-bubble is-bot"><p>${bn ? '১৮–৬৫ বছর বয়সী সুস্থ প্রাপ্তবয়স্করা সাধারণত ৯০ দিন পর পর রক্ত দিতে পারেন।' : 'Most healthy adults aged 18 to 65 can donate every 90 days if hemoglobin is normal.'}</p></div></div></div>
      `;

      const foot = document.createElement('div');
      foot.className = 'bp-r05-chat__foot';
      const banner = document.createElement('div');
      banner.className = 'bp-r05-limit-banner';
      banner.setAttribute('role', 'status');
      banner.innerHTML = `<span class="bp-r05-limit-banner__ic">${R05_ICONS.clock}</span><p>${bn ? 'আজকের সীমা শেষ হয়েছে। আগামীকাল আবার চেষ্টা করুন।' : "Today's limit is used up. Try again tomorrow."}</p>`;
      const disc = document.createElement('p');
      disc.className = 'bp-r05-disclaimer';
      disc.textContent = bn ? 'এটি চিকিৎসকের পরামর্শ নয়।' : "Not a doctor's advice.";
      foot.append(banner, makeComposer(true), disc);
      chatBody.append(dim, foot);
      return;
    }

    // STATE 4: SIGNED OUT (exact R05 PulseAI - Signed out Desktop)
    const sug = document.createElement('div');
    sug.className = 'bp-r05-signedout-sug';
    const sh = document.createElement('h2');
    sh.className = 'bp-r05-aside__title';
    sh.textContent = bn ? 'আমি কীভাবে সাহায্য করতে পারি?' : 'How can I help?';
    const rows = document.createElement('div');
    rows.className = 'bp-r05-sug-rows';
    [
      [R05_ICONS.calendarCheck, bn ? 'আমি কি আজ রক্ত দিতে পারি?' : 'Can I donate today?'],
      [R05_ICONS.drop, bn ? 'কোন রক্তের গ্রুপ আমার সাথে মেলে?' : 'Which blood groups match mine?'],
      [R05_ICONS.doc, bn ? 'আমার রক্তের রিপোর্ট ব্যাখ্যা করুন' : 'Explain my blood report'],
    ].forEach(([ic, txt]) => {
      const r = document.createElement('div');
      r.className = 'bp-r05-sug-row';
      r.innerHTML = `<span class="bp-r05-prompt-chip__ic">${ic}</span><span>${txt}</span>`;
      rows.appendChild(r);
    });
    sug.append(sh, rows);

    const gate = document.createElement('div');
    gate.className = 'bp-r05-gate-card';
    const gText = document.createElement('div');
    const gh = document.createElement('h2');
    gh.className = 'bp-r05-aside__title';
    gh.textContent = bn ? 'চ্যাট করতে সাইন ইন করুন' : 'Sign in to chat';
    const gp = document.createElement('p');
    gp.className = 'bp-r05-aside__sub';
    gp.textContent = bn ? 'আপনার ইতিহাস সংরক্ষণ করতে অ্যাপে সাইন ইন করুন।' : 'Sign in inside the app to save your history.';
    gText.append(gh, gp);

    const signBtn = document.createElement('button');
    signBtn.type = 'button';
    signBtn.className = 'bp-btn bp-btn--primary bp-r05-sign-btn';
    signBtn.textContent = bn ? 'সাইন ইন' : 'Sign in';
    signBtn.addEventListener('click', () => openSignInModal(signBtn));
    gate.append(gText, signBtn);
    chatBody.append(sug, gate);
  }

  renderBody();
  chatCard.append(chatHead, chatBody);

  // Right Side Card: "What PulseAI can do"
  const aside = document.createElement('aside');
  aside.className = 'bp-r05-aside';
  aside.setAttribute('aria-label', bn ? 'PulseAI কী করতে পারে' : 'What PulseAI can do');

  const asideHead = document.createElement('div');
  const aTitle = document.createElement('h2');
  aTitle.className = 'bp-r05-aside__title';
  aTitle.textContent = bn ? 'PulseAI কী করতে পারে' : 'What PulseAI can do';
  const aSub = document.createElement('p');
  aSub.className = 'bp-r05-aside__sub';
  aSub.textContent = bn ? 'চেষ্টা করতে যেকোনো কার্ডে ট্যাপ করুন।' : 'Tap an ability to try it.';
  asideHead.append(aTitle, aSub);

  const tileList = document.createElement('div');
  tileList.className = 'bp-r05-tile-list';
  const tiles = [
    {
      ic: R05_ICONS.checkCircle,
      title: bn ? 'আজ রক্তদানে প্রস্তুত কিনা যাচাই করুন' : 'Check if you are ready to donate today',
      hint: bn ? 'চেষ্টা করুন: "আমি কি আজ রক্ত দিতে পারি?"' : 'Try: "Can I donate today?"',
      prompt: bn ? 'আমি কি আজ রক্ত দিতে পারি?' : 'Am I eligible to donate?',
    },
    {
      ic: R05_ICONS.doc,
      title: bn ? 'আপনার CBC রিপোর্ট সহজভাবে বুঝুন' : 'Explain your CBC blood report',
      hint: bn ? 'চেষ্টা করুন: "আমার রিপোর্ট ব্যাখ্যা করুন"' : 'Try: "Explain my blood report"',
      prompt: bn ? 'আমার রক্তের রিপোর্ট ব্যাখ্যা করুন' : 'Explain my blood report',
    },
    {
      ic: R05_ICONS.drop,
      title: bn ? 'নিরাপদে রক্তের গ্রুপ মেলান' : 'Match blood groups safely',
      hint: bn ? 'চেষ্টা করুন: "কোন গ্রুপ আমার সাথে মেলে?"' : 'Try: "Which blood groups match mine?"',
      prompt: bn ? 'কোন রক্তের গ্রুপ আমার সাথে মেলে?' : 'Which blood groups match mine?',
    },
    {
      ic: R05_ICONS.clock,
      title: bn ? '৯০ দিনের বিরতি ও সুস্থতা' : '90-day rest windows and recovery',
      hint: bn ? 'চেষ্টা করুন: "কতদিন পর পর রক্ত দেওয়া যায়?"' : 'Try: "How often can I donate whole blood?"',
      prompt: bn ? 'আমি কতদিন পর পর রক্ত দিতে পারি?' : 'How often can I donate whole blood?',
    },
  ];
  const tileEls = tiles.map((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `bp-r05-tile${idx === 0 ? ' is-active' : ''}`;
    btn.innerHTML = `<span class="bp-r05-tile__ic">${item.ic}</span><span class="bp-r05-tile__copy"><strong>${item.title}</strong><small>${item.hint}</small></span><span class="bp-r05-tile__chev">${R05_ICONS.chevron}</span>`;
    btn.addEventListener('click', () => {
      tileEls.forEach((tEl, ti) => tEl.classList.toggle('is-active', ti === idx));
      sendPrompt(item.prompt);
    });
    tileList.appendChild(btn);
    return btn;
  });

  const asideNote = document.createElement('div');
  asideNote.className = 'bp-r05-aside__note';
  const noteStrong = document.createElement('strong');
  noteStrong.textContent = bn ? 'নির্দেশনার প্রিভিউ' : 'Guidance preview';
  const noteP = document.createElement('p');
  noteP.textContent = bn
    ? 'চ্যাট ইতিহাস সংরক্ষণের জন্য অ্যাপে সাইন ইন করুন। এটি চিকিৎসা নির্ণয় নয়।'
    : 'Sign in inside the app to save your history. Not a medical diagnosis.';
  const webLink = document.createElement('a');
  webLink.className = 'bp-btn bp-btn--primary bp-r05-webapp-btn';
  webLink.href = EXTERNAL_LINKS.webApp;
  webLink.target = '_blank';
  webLink.rel = 'noopener noreferrer';
  webLink.textContent = bn ? 'ওয়েব অ্যাপ খুলুন' : 'Open web app';
  asideNote.append(noteStrong, noteP, webLink);

  aside.append(asideHead, tileList, asideNote);
  grid.append(chatCard, aside);
  main.appendChild(grid);
}

bootPage({ activeTab: 'health', render: renderPulseAI });
