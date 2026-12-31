/**
 * R13 Play & Learn — Guide Detail views matching Stitch Desktop:
 *   - Video mode (Video · 2:30 preview stage + 3 numbered step cards)
 *   - Documentary mode (12 min stage + 3 More documentaries + What you will learn)
 *   - Images mode (5-step visual carousel w/ clean flat-vector SVGs + click-to-zoom lightbox)
 */
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';
import { createBadge, createSegmentedTabs } from '../shared/ui.js';

export const LEARN_TOPICS = [
  { id: 'process', titleEn: 'What happens when you donate', titleBn: 'রক্তদানের সময় কী হয়', subEn: 'Video, documentary & image steps', subBn: 'ভিডিও, ডকুমেন্টারি ও চিত্র নির্দেশিকা', mode: 'video' },
  { id: 'before', titleEn: 'Before donating', titleBn: 'রক্তদানের আগে', subEn: 'Hydration, light meal & rest', subBn: 'পানি পান, হালকা খাবার ও বিশ্রাম', mode: 'images' },
  { id: 'after', titleEn: 'After donating', titleBn: 'রক্তদানের পরে', subEn: 'Recovery tips for the next 24 hours', subBn: 'পরবর্তী ২৪ ঘণ্টার যত্ন ও বিশ্রাম', mode: 'images' },
  { id: 'where', titleEn: 'Where your blood goes', titleBn: 'আপনার রক্ত কোথায় যায়', subEn: 'Testing, separation & patient care', subBn: 'পরীক্ষা, পৃথকীকরণ ও রোগীর সেবা', mode: 'doc' },
  { id: 'compat', titleEn: 'Who can give to whom', titleBn: 'কে কাকে রক্ত দিতে পারবে', subEn: 'ABO & Rh compatibility chart', subBn: 'ABO ও Rh গ্রুপ সামঞ্জস্য', mode: 'video' },
  { id: 'brokers', titleEn: 'Spot brokers in 3 rules', titleBn: '৩ নিয়মে দালাল চিনুন', subEn: 'Voluntary donation & direct verification', subBn: 'স্বেচ্ছা রক্তদান ও সরাসরি যাচাই', mode: 'doc' },
];

const DOC_ITEMS = [
  { id: 'd1', titleEn: 'A day at a blood donation center', titleBn: 'রক্তদান কেন্দ্রে একটি দিন', dur: '12 min', descEn: 'Follow first-time donors and nurses from check-in to recovery.', descBn: 'নিবন্ধন থেকে বিশ্রাম পর্যন্ত প্রথমবার রক্তদাতা ও নার্সদের বাস্তব যাত্রা।' },
  { id: 'd2', titleEn: 'Inside a blood bank lab', titleBn: 'ব্লাড ব্যাংক ল্যাবের ভেতরে', dur: '8 min', descEn: 'See how screening and grouping keep every unit safe.', descBn: 'নিরাপদ রক্ত নিশ্চিত করতে কীভাবে স্ক্রিনিং ও গ্রুপিং হয়।' },
  { id: 'd3', titleEn: "A donor's journey", titleBn: 'একজন রক্তদাতার গল্প', dur: '6 min', descEn: 'Calm 10-minute experience told by regular voluntary donors.', descBn: 'নিয়মিত স্বেচ্ছা রক্তদাতাদের অভিজ্ঞতায় ১০ মিনিটের সহজ প্রক্রিয়া।' },
  { id: 'd4', titleEn: 'How blood saves lives', titleBn: 'রক্ত কীভাবে জীবন বাঁচায়', dur: '10 min', descEn: 'How one unit splits into red cells, plasma, and platelets for up to 3 patients.', descBn: 'এক ব্যাগ রক্ত কীভাবে ৩ জন রোগীর কাজে আসতে পারে।' },
];

const STEP_IMAGES = [
  {
    num: 1,
    titleEn: 'Registration & quick form',
    titleBn: 'নিবন্ধন ও সংক্ষিপ্ত ফর্ম',
    descEn: 'Confirm your basic details, age (18–65), and last donation date (90-day safe interval).',
    descBn: 'মৌলিক তথ্য, বয়স (১৮–৬৫) এবং শেষ রক্তদানের তারিখ (৯০ দিনের বিরতি) নিশ্চিত করুন।',
    svg: '<svg viewBox="0 0 360 190" width="360" height="190" aria-hidden="true" fill="none"><rect x="70" y="24" width="220" height="142" rx="18" fill="var(--surface-container)" stroke="var(--outline-variant)" stroke-width="2"/><rect x="100" y="54" width="110" height="12" rx="6" fill="var(--primary)" opacity="0.22"/><rect x="100" y="80" width="160" height="10" rx="5" fill="var(--outline-variant)"/><rect x="100" y="102" width="140" height="10" rx="5" fill="var(--outline-variant)"/><rect x="100" y="128" width="84" height="18" rx="9" fill="var(--primary)"/><circle cx="246" cy="60" r="14" fill="var(--bp-soft-blue-bg)"/><path d="M240 60l4 4 8-8" stroke="var(--bp-soft-blue-ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  {
    num: 2,
    titleEn: 'Screening: hemoglobin and blood pressure',
    titleBn: 'স্ক্রিনিং: হিমোগ্লোবিন ও রক্তচাপ',
    descEn: 'A nurse checks your blood pressure, pulse, and hemoglobin level with a quick finger prick to confirm you are ready to donate safely.',
    descBn: 'একজন নার্স আপনার রক্তচাপ, নাড়ির গতি এবং হিমোগ্লোবিনের মাত্রা পরীক্ষা করে নিশ্চিত করেন যে আপনি নিরাপদে রক্ত দিতে প্রস্তুত।',
    svg: '<svg viewBox="0 0 280 210" width="280" height="210" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="20" y="20" width="240" height="170" rx="16" fill="#FFFFFF" stroke="#E5D1D3" stroke-width="1.5"></rect><rect x="44" y="54" width="84" height="96" rx="12" fill="#FFF5F5" stroke="#C30121" stroke-width="2"></rect><rect x="56" y="68" width="60" height="34" rx="6" fill="#66081F"></rect><text x="86" y="90" text-anchor="middle" fill="#FFFFFF" font-family="Anek Latin, sans-serif" font-size="14" font-weight="800">120/80</text><circle cx="86" cy="126" r="10" fill="#2F5D8C"></circle><path d="M82 126 L85 129 L91 123" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path><rect x="152" y="54" width="84" height="96" rx="12" fill="#FFEDEB" stroke="#C30121" stroke-width="2"></rect><path d="M194 70 C194 70 210 88 210 98 C210 107 203 114 194 114 C185 114 178 107 178 98 C178 88 194 70 194 70 Z" fill="#C30121"></path><text x="194" y="136" text-anchor="middle" fill="#68000C" font-family="Anek Latin, sans-serif" font-size="13" font-weight="800">Hb 13.4</text></svg>',
  },
  {
    num: 3,
    titleEn: 'Hydration before collection',
    titleBn: 'রক্তদানের আগে পানি পান',
    descEn: 'Drink 500 ml of clean water or ORS to keep your circulation comfortable.',
    descBn: 'রক্তচাপ স্বাভাবিক রাখতে ৫০০ মি.লি. পানি বা ওরস্যালাইন পান করুন।',
    svg: '<svg viewBox="0 0 360 190" width="360" height="190" aria-hidden="true" fill="none"><path d="M180 28 C180 28 124 94 124 128 a56 56 0 0 0 112 0 C236 94 180 28 180 28z" fill="var(--bp-soft-blue-bg)" stroke="var(--bp-soft-blue-ink)" stroke-width="2.5"/><path d="M150 126 a30 30 0 0 0 32 32" stroke="var(--bp-soft-blue-ink)" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/><text x="180" y="135" text-anchor="middle" font-family="Anek Latin,sans-serif" font-size="18" font-weight="800" fill="var(--bp-soft-blue-ink)">500 ml</text></svg>',
  },
  {
    num: 4,
    titleEn: 'Rest & snacks (10–15 minutes)',
    titleBn: 'বিশ্রাম ও হালকা খাবার (১০–১৫ মিনিট)',
    descEn: 'Relax with juice and snacks while your body begins replacing fluids quickly.',
    descBn: 'জুস ও হালকা খাবার নিয়ে বিশ্রাম নিন; শরীর দ্রুত তরল পূরণ শুরু করবে।',
    svg: '<svg viewBox="0 0 360 190" width="360" height="190" aria-hidden="true" fill="none"><rect x="116" y="70" width="104" height="72" rx="16" fill="var(--primary-container)" stroke="var(--primary)" stroke-width="2"/><path d="M220 84h20a18 18 0 0 1 0 36h-20" stroke="var(--primary)" stroke-width="3" stroke-linecap="round"/><path d="M148 56c0-10 8-14 8-22M176 56c0-10 8-14 8-22" stroke="var(--primary)" stroke-width="2.4" stroke-linecap="round"/><text x="168" y="114" text-anchor="middle" font-family="Anek Latin,sans-serif" font-size="15" font-weight="800" fill="var(--primary-text)">10–15m</text></svg>',
  },
  {
    num: 5,
    titleEn: 'Bandage & 90-day reminder',
    titleBn: 'ব্যান্ডেজ ও ৯০ দিনের রিমাইন্ডার',
    descEn: 'Keep the bandage on for 4 hours and wait 90 days before your next whole-blood donation.',
    descBn: '৪ ঘণ্টা ব্যান্ডেজ রাখুন এবং পরবর্তী পূর্ণ রক্তদানের আগে ৯০ দিন অপেক্ষা করুন।',
    svg: '<svg viewBox="0 0 360 190" width="360" height="190" aria-hidden="true" fill="none"><circle cx="180" cy="95" r="56" fill="var(--bp-soft-blue-bg)" stroke="var(--bp-soft-blue-ink)" stroke-width="2.5"/><text x="180" y="96" text-anchor="middle" font-family="Anek Latin,sans-serif" font-size="28" font-weight="800" fill="var(--bp-soft-blue-ink)">90d</text><text x="180" y="119" text-anchor="middle" font-family="Anek Latin,sans-serif" font-size="12" font-weight="600" fill="var(--bp-soft-blue-ink)">Safe interval</text></svg>',
  },
];

function openImageZoom(stepObj, bn) {
  const prevFocus = document.activeElement;
  const existing = document.querySelector('.bp-modal-backdrop');
  if (existing) existing.remove();
  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop';
  const dialog = document.createElement('div');
  dialog.className = 'bp-modal bp-r13-zoom-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';

  const stage = document.createElement('div');
  stage.className = 'bp-r13-zoom-stage';
  stage.innerHTML = stepObj.svg;

  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.style.margin = '0';
  h.textContent = bn ? stepObj.titleBn : stepObj.titleEn;

  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.margin = '0';
  p.textContent = bn ? stepObj.descBn : stepObj.descEn;

  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  dialog.append(closeX, stage, h, p);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  closeX.focus();
}

export function buildGuideDetailView(topicId, initialMode, onBack, onNextTopic, onSaveXp) {
  const bn = getLang() === 'bn';
  const topic = LEARN_TOPICS.find((x) => x.id === topicId) || LEARN_TOPICS[0];
  let mode = ['video', 'doc', 'images'].includes(initialMode) ? initialMode : topic.mode;
  let videoStep = 0;
  let activeDoc = DOC_ITEMS[0];
  let imgIdx = 1; // Step 2/5 default matches Stitch r13-images!

  const wrap = document.createElement('div');
  wrap.className = 'bp-r13-guide-wrap';

  const top = document.createElement('div');
  top.className = 'bp-r13-tf-top';
  top.append(
    createButton({ label: bn ? '← সব গাইড' : '← All guides', variant: 'secondary', onClick: onBack }),
    createBadge('+20 XP', 'info')
  );

  const head = document.createElement('div');
  const h = document.createElement('h2');
  h.className = 'bp-st-sec-title';
  h.style.margin = '0';
  h.textContent = bn ? topic.titleBn : topic.titleEn;
  const sub = document.createElement('p');
  sub.className = 'bp-pr-muted';
  sub.style.margin = '4px 0 0';
  sub.textContent = bn ? topic.subBn : topic.subEn;
  head.append(h, sub);

  const host = document.createElement('div');
  host.className = 'bp-r13-guide-host';

  const modeTabs = createSegmentedTabs({
    tabs: [
      { id: 'video', label: bn ? 'ভিডিও' : 'Video' },
      { id: 'doc', label: bn ? 'ডকুমেন্টারি' : 'Documentary' },
      { id: 'images', label: bn ? 'চিত্র গাইড' : 'Images' },
    ],
    activeId: mode,
    onChange: (nextMode) => {
      mode = nextMode;
      paint();
    },
  });

  function renderFooterActions() {
    const row = document.createElement('div');
    row.className = 'bp-r13-guide-foot';
    row.append(
      createButton({ label: bn ? 'XP সংরক্ষণ করুন' : 'Save +20 XP', variant: 'secondary', onClick: onSaveXp }),
      createButton({ label: bn ? 'বুঝেছি · পরের গাইড →' : 'Got it · Next guide →', variant: 'primary', onClick: onNextTopic })
    );
    return row;
  }

  function paintVideo() {
    const steps = [
      { tEn: '1. Registration', tBn: '১. নিবন্ধন', sEn: 'Health info & blood pressure check', sBn: 'তথ্য ও রক্তচাপ পরীক্ষা', bEn: 'Weight, hemoglobin, and blood pressure are checked before donating.', bBn: 'রক্তদানের আগে ওজন, হিমোগ্লোবিন ও রক্তচাপ পরীক্ষা করা হয়।' },
      { tEn: '2. Collection', tBn: '২. সংগ্রহ', sEn: '8–10 minutes with a sterile needle', sBn: 'জীবাণুমুক্ত সুইয়ে ৮–১০ মিনিট', bEn: 'A brand-new sterile bag and needle are used every time for 1 unit (450 ml).', bBn: 'প্রতিবার ১ ইউনিটের (৪৫০ মি.লি.) জন্য নতুন জীবাণুমুক্ত ব্যাগ ও সুই ব্যবহৃত হয়।' },
      { tEn: '3. Rest', tBn: '৩. বিশ্রাম', sEn: '10–15 minute rest', sBn: '১০–১৫ মিনিট বিশ্রাম', bEn: 'Sit and rest for 10–15 minutes after donating, drink water or juice, and return to your day.', bBn: 'দান শেষে ১০–১৫ মিনিট বসে বিশ্রাম নিন, পানি বা জুস পান করুন।' },
    ];
    const cur = steps[videoStep];

    const stage = document.createElement('div');
    stage.className = 'bp-r13-media-stage';
    const meta = document.createElement('div');
    meta.className = 'bp-r13-media-meta';
    meta.append(createBadge(bn ? 'ভিডিও · ২:৩০' : 'Video · 2:30', 'primary'), createBadge(`${bn ? 'ধাপ' : 'Step'} ${videoStep + 1}/3`, 'info'));
    const playIc = document.createElement('div');
    playIc.className = 'bp-r13-play-orb';
    playIc.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    const cap = document.createElement('h3');
    cap.className = 'bp-card__title';
    cap.style.margin = '0';
    cap.textContent = bn ? cur.bBn : cur.bEn;
    const capSub = document.createElement('p');
    capSub.className = 'bp-pr-muted';
    capSub.style.margin = '0';
    capSub.textContent = bn ? 'সম্পূর্ণ রক্তদান প্রক্রিয়া — ১০ মিনিটের সহজ গাইড' : 'Full blood donation process — simple 10-minute walkthrough';
    const nav = document.createElement('div');
    nav.className = 'bp-r12-ai-actions';
    nav.append(
      createButton({ label: bn ? '‹ আগের ধাপ' : '‹ Prev', variant: 'secondary', onClick: () => { videoStep = (videoStep + 2) % 3; paint(); } }),
      createButton({ label: bn ? 'পরের ধাপ ›' : 'Next ›', variant: 'secondary', onClick: () => { videoStep = (videoStep + 1) % 3; paint(); } })
    );
    stage.append(meta, playIc, cap, capSub, nav);

    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    steps.forEach((s, i) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = `bp-card bp-r13-step-card${i === videoStep ? ' is-active' : ''}`;
      const st = document.createElement('strong');
      st.textContent = bn ? s.tBn : s.tEn;
      const sm = document.createElement('span');
      sm.className = 'bp-pr-muted';
      sm.textContent = bn ? s.sBn : s.sEn;
      const bd = document.createElement('p');
      bd.className = 'bp-card__body';
      bd.style.margin = '4px 0 0';
      bd.textContent = bn ? s.bBn : s.bEn;
      c.append(st, sm, bd);
      c.addEventListener('click', () => { videoStep = i; paint(); });
      grid.appendChild(c);
    });

    host.append(stage, grid, renderFooterActions());
  }

  function paintDoc() {
    const stage = document.createElement('div');
    stage.className = 'bp-r13-media-stage';
    const meta = document.createElement('div');
    meta.className = 'bp-r13-media-meta';
    meta.append(
      createBadge(bn ? 'ডকুমেন্টারি' : 'Documentary', 'primary'),
      createBadge(bn ? 'নমুনা' : 'Sample', 'default'),
      createBadge(activeDoc.dur, 'info')
    );
    const playIc = document.createElement('div');
    playIc.className = 'bp-r13-play-orb';
    playIc.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    const cap = document.createElement('h3');
    cap.className = 'bp-card__title';
    cap.style.margin = '0';
    cap.textContent = bn ? activeDoc.titleBn : activeDoc.titleEn;
    const capSub = document.createElement('p');
    capSub.className = 'bp-pr-muted';
    capSub.style.margin = '0';
    capSub.textContent = bn ? activeDoc.descBn : activeDoc.descEn;
    stage.append(meta, playIc, cap, capSub);

    const moreTitle = document.createElement('h3');
    moreTitle.className = 'bp-card__title';
    moreTitle.style.margin = '0';
    moreTitle.textContent = bn ? 'আরও ডকুমেন্টারি' : 'More documentaries';
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    DOC_ITEMS.filter((d) => d.id !== activeDoc.id).forEach((d) => {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'bp-card bp-r13-step-card';
      const topR = document.createElement('div');
      topR.style.display = 'flex';
      topR.style.gap = '6px';
      topR.append(createBadge(d.dur, 'info'), createBadge(bn ? 'নমুনা' : 'Sample', 'default'));
      const nm = document.createElement('strong');
      nm.textContent = bn ? d.titleBn : d.titleEn;
      const ds = document.createElement('span');
      ds.className = 'bp-pr-muted';
      ds.textContent = bn ? d.descBn : d.descEn;
      c.append(topR, nm, ds);
      c.addEventListener('click', () => { activeDoc = d; paint(); });
      grid.appendChild(c);
    });

    const learnBox = document.createElement('div');
    learnBox.className = 'bp-card';
    const lh = document.createElement('strong');
    lh.textContent = bn ? 'যা যা শিখবেন' : 'What you will learn';
    const ul = document.createElement('ul');
    ul.className = 'bp-r12-wait-list';
    [
      bn ? 'কীভাবে সিঙ্গেল-ইউজ জীবাণুমুক্ত কিট প্রতিটি রক্তদাতাকে নিরাপদ রাখে' : 'How single-use sterile kits keep every donor safe',
      bn ? 'স্ক্রিনিং ও পরীক্ষার সময় ল্যাবের ভেতরে কী ঘটে' : 'What happens inside the lab during screening and testing',
      bn ? 'এক ব্যাগ রক্ত কীভাবে ৩ জন রোগীর জীবন বাঁচাতে পারে' : 'How one unit is separated to help up to three patients',
    ].forEach((txt) => {
      const li = document.createElement('li');
      li.textContent = txt;
      ul.appendChild(li);
    });
    learnBox.append(lh, ul);

    host.append(stage, moreTitle, grid, learnBox, renderFooterActions());
  }

  function paintImages() {
    const cur = STEP_IMAGES[imgIdx];
    const stage = document.createElement('div');
    stage.className = 'bp-r13-media-stage';
    const meta = document.createElement('div');
    meta.className = 'bp-r13-media-meta';
    meta.append(createBadge(`${bn ? 'ধাপ' : 'Step'} ${cur.num}/5`, 'info'), createBadge(bn ? 'বড় করতে ক্লিক করুন' : 'Tap image to zoom', 'default'));

    const artBtn = document.createElement('button');
    artBtn.type = 'button';
    artBtn.className = 'bp-r13-img-btn';
    artBtn.setAttribute('aria-label', bn ? 'ছবি বড় করে দেখুন' : 'Zoom step image');
    artBtn.innerHTML = cur.svg;
    artBtn.addEventListener('click', () => openImageZoom(cur, bn));

    const cap = document.createElement('h3');
    cap.className = 'bp-card__title';
    cap.style.margin = '0';
    cap.textContent = bn ? cur.titleBn : cur.titleEn;
    const capSub = document.createElement('p');
    capSub.className = 'bp-card__body';
    capSub.style.margin = '0';
    capSub.style.maxWidth = '620px';
    capSub.textContent = bn ? cur.descBn : cur.descEn;

    const nav = document.createElement('div');
    nav.className = 'bp-r12-ai-actions';
    nav.append(
      createButton({ label: bn ? '‹ আগের' : '‹ Prev', variant: 'secondary', onClick: () => { imgIdx = (imgIdx + 4) % 5; paint(); } }),
      createButton({ label: bn ? 'পরবর্তী ›' : 'Next ›', variant: 'secondary', onClick: () => { imgIdx = (imgIdx + 1) % 5; paint(); } })
    );

    const thumbs = document.createElement('div');
    thumbs.className = 'bp-r13-thumb-row';
    STEP_IMAGES.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bp-r13-thumb${i === imgIdx ? ' is-active' : ''}`;
      b.textContent = String(s.num);
      b.setAttribute('aria-label', `${bn ? 'ধাপ' : 'Step'} ${s.num}`);
      b.addEventListener('click', () => { imgIdx = i; paint(); });
      thumbs.appendChild(b);
    });

    stage.append(meta, artBtn, cap, capSub, nav, thumbs);
    host.append(stage, renderFooterActions());
  }

  function paint() {
    host.innerHTML = '';
    if (mode === 'video') paintVideo();
    else if (mode === 'doc') paintDoc();
    else paintImages();
  }

  paint();
  wrap.append(top, head, modeTabs, host);
  return wrap;
}
