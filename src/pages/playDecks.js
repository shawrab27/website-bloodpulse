/**
 * R13 Play & Learn — 6 Quiz decks, interactive swipeable True/False card view,
 * and Stitch-matched Save XP account gate modal (Release 1: guest play, no live auth).
 * All API/user text stays out of innerHTML.
 */
import { EXTERNAL_LINKS } from '../config/links.js';
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';
import { createBadge } from '../shared/ui.js';

const BASE_CARDS = [
  {
    en: 'You should rest briefly instead of doing heavy work right after donating blood.',
    bn: 'রক্তদানের পরপরই ভারী কাজ না করে কিছুক্ষণ বিশ্রাম নেওয়া উচিত।',
    ans: true,
    exEn: 'Sit and rest 10–15 minutes with juice or water and avoid heavy lifting for 24 hours.',
    exBn: 'দান শেষে ১০–১৫ মিনিট বিশ্রাম নিয়ে পানি বা জুস খান এবং ২৪ ঘণ্টা ভারী কাজ এড়িয়ে চলুন।',
  },
  {
    en: 'A brand-new sterile, single-use needle is used for every donor.',
    bn: 'প্রতিটি রক্তদানের সময় সম্পূর্ণ নতুন ও জীবাণুমুক্ত সিঙ্গেল-ইউজ সুই ব্যবহার করা হয়।',
    ans: true,
    exEn: 'Licensed blood banks never reuse needles — donation cannot transmit infections to donors.',
    exBn: 'অনুমোদিত ব্লাড ব্যাংকে কখনোই সুই পুনরায় ব্যবহার করা হয় না।',
  },
  {
    en: 'You can donate whole blood every 30 days safely.',
    bn: 'প্রতি ৩০ দিন পরপর নিরাপদে পূর্ণ রক্তদান করা যায়।',
    ans: false,
    exEn: 'The safe interval in Bangladesh is 90 days between whole-blood donations.',
    exBn: 'বাংলাদেশে দুইবার পূর্ণ রক্তদানের নিরাপদ বিরতি ৯০ দিন।',
  },
  {
    en: 'O- red blood cells can be given to any ABO/Rh group in emergencies.',
    bn: 'জরুরি অবস্থায় O- লোহিত রক্তকণিকা যেকোনো রক্তের গ্রুপে দেওয়া যায়।',
    ans: true,
    exEn: 'O- is the universal red-cell donor; hospitals still perform a cross-match test first.',
    exBn: 'O- হলো সর্বজনীন লোহিত কণিকা দাতা; তবুও হাসপাতাল আগে ক্রস-ম্যাচ পরীক্ষা করে।',
  },
  {
    en: 'You should pay a broker in advance to reserve blood for a patient.',
    bn: 'রোগীর জন্য রক্ত রাখতে দালালকে আগে টাকা দেওয়া উচিত।',
    ans: false,
    exEn: 'BloodPulse donations are strictly voluntary and free — never pay brokers or send advance money.',
    exBn: 'BloodPulse-এ রক্তদান সম্পূর্ণ স্বেচ্ছামূলক ও বিনামূল্যে — কখনোই অগ্রিম টাকা দেবেন না।',
  },
  {
    en: 'Drinking 500 ml of water before donating helps prevent dizziness.',
    bn: 'রক্তদানের আগে ৫০০ মি.লি. পানি পান করলে মাথা ঘোরা কমে।',
    ans: true,
    exEn: 'Good hydration keeps blood pressure steady during and after donation.',
    exBn: 'পর্যাপ্ত পানি পান করলে রক্তদানের সময় ও পরে রক্তচাপ স্বাভাবিক থাকে।',
  },
  {
    en: 'Donors in Bangladesh must be between 18 and 65 years old.',
    bn: 'বাংলাদেশে রক্তদাতার বয়স ১৮ থেকে ৬৫ বছরের মধ্যে হতে হয়।',
    ans: true,
    exEn: 'Age 18–65, weight 45+ kg, hemoglobin 12.5+ g/dL, and feeling well today.',
    exBn: 'বয়স ১৮–৬৫ বছর, ওজন ৪৫+ কেজি, হিমোগ্লোবিন ১২.৫+ g/dL এবং সুস্থ থাকতে হবে।',
  },
  {
    en: 'Donating blood permanently lowers your body’s blood supply.',
    bn: 'রক্তদান করলে শরীরের রক্ত স্থায়ীভাবে কমে যায়।',
    ans: false,
    exEn: 'Plasma returns within 24–48 hours and red cells rebuild over 4–8 weeks.',
    exBn: 'প্লাজমা ২৪–৪৮ ঘণ্টার মধ্যে এবং লোহিত কণিকা ৪–৮ সপ্তাহে আবার তৈরি হয়ে যায়।',
  },
  {
    en: 'You should never donate blood on an empty stomach.',
    bn: 'খালি পেটে কখনোই রক্তদান করা উচিত নয়।',
    ans: true,
    exEn: 'Eat a balanced meal 2–3 hours before donating to keep blood sugar steady.',
    exBn: 'রক্তদানের ২–৩ ঘণ্টা আগে হালকা পুষ্টিকর খাবার খাওয়া জরুরি।',
  },
  {
    en: 'Hospitals skip cross-matching if two donors share the same blood group.',
    bn: 'রক্তের গ্রুপ মিলে গেলে হাসপাতাল ক্রস-ম্যাচ পরীক্ষা বাদ দেয়।',
    ans: false,
    exEn: 'Hospitals always run a direct cross-match test before every transfusion.',
    exBn: 'প্রতিটি ট্রান্সফিউশনের আগে হাসপাতাল অবশ্যই সরাসরি ক্রস-ম্যাচ পরীক্ষা করে।',
  },
];

export const QUIZ_DECKS = [
  {
    id: '5-fears',
    icon: 'psychology',
    titleEn: '5 Fears',
    titleBn: '৫টি ভয়',
    descEn: 'Swipe right for true and left for false to overcome common myths',
    descBn: 'সাধারণ ভুল ধারণা কাটাতে ডানে সত্য ও বামে মিথ্যা সোয়াইপ করুন',
    cards: [BASE_CARDS[1], BASE_CARDS[7], BASE_CARDS[0], BASE_CARDS[5], BASE_CARDS[8], BASE_CARDS[2], BASE_CARDS[6], BASE_CARDS[3], BASE_CARDS[4], BASE_CARDS[9]],
  },
  {
    id: 'blood-groups',
    icon: 'bloodtype',
    titleEn: 'Blood Groups',
    titleBn: 'রক্তের গ্রুপ',
    descEn: 'Swipe cards to check which blood group can donate to whom',
    descBn: 'কোন রক্তের গ্রুপ কাকে দান করতে পারে তা কার্ড সোয়াইপ করে যাচাই করুন',
    cards: [BASE_CARDS[3], BASE_CARDS[9], BASE_CARDS[6], BASE_CARDS[2], BASE_CARDS[1], BASE_CARDS[0], BASE_CARDS[5], BASE_CARDS[7], BASE_CARDS[8], BASE_CARDS[4]],
  },
  {
    id: 'spot-scams',
    icon: 'shield',
    titleEn: 'Spot Scams',
    titleBn: 'প্রতারণা চিনুন',
    descEn: 'Recognize fake calls and advance money demands at a glance',
    descBn: 'ভুয়া কল ও অগ্রিম টাকার দাবি এক নজরে চেনার অনুশীলন',
    cards: [BASE_CARDS[4], BASE_CARDS[9], BASE_CARDS[1], BASE_CARDS[6], BASE_CARDS[2], BASE_CARDS[0], BASE_CARDS[5], BASE_CARDS[3], BASE_CARDS[7], BASE_CARDS[8]],
  },
  {
    id: 'can-donate',
    icon: 'heart',
    titleEn: 'Can I Donate?',
    titleBn: 'আমি কি দিতে পারি?',
    descEn: 'Check common facts about blood donation eligibility',
    descBn: 'রক্তদানের যোগ্যতা সম্পর্কে প্রয়োজনীয় তথ্য যাচাই করুন',
    cards: [BASE_CARDS[6], BASE_CARDS[2], BASE_CARDS[8], BASE_CARDS[5], BASE_CARDS[0], BASE_CARDS[1], BASE_CARDS[7], BASE_CARDS[3], BASE_CARDS[9], BASE_CARDS[4]],
  },
  {
    id: 'weekly',
    icon: 'calendar',
    titleEn: 'Weekly Quiz',
    titleBn: 'সাপ্তাহিক কুইজ',
    descEn: 'Test your knowledge with 10 fresh cards',
    descBn: '১০টি বাছাইকৃত কার্ডে নিজের জ্ঞান যাচাই করুন',
    cards: [...BASE_CARDS].reverse(),
  },
  {
    id: 'true-false',
    icon: 'swap',
    titleEn: 'True or False',
    titleBn: 'সত্য না মিথ্যা',
    descEn: 'Swipe right if true and left if false',
    descBn: 'সত্য হলে ডানে এবং মিথ্যা হলে বামে সোয়াইপ করুন',
    cards: BASE_CARDS,
  },
];

export function openSaveXpModal() {
  const bn = getLang() === 'bn';
  const prevFocus = document.activeElement;
  const existing = document.querySelector('.bp-modal-backdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop';
  const dialog = document.createElement('div');
  dialog.className = 'bp-modal bp-r13-xp-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'bp-xp-title');

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';

  const badge = document.createElement('div');
  badge.className = 'bp-r13-xp-icon';
  badge.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>';

  const title = document.createElement('h2');
  title.id = 'bp-xp-title';
  title.className = 'bp-card__title';
  title.style.margin = '0';
  title.textContent = bn ? 'আপনার XP সংরক্ষণ করুন' : 'Save your XP';

  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.style.margin = '0';
  sub.textContent = bn
    ? 'আপনার কুইজ স্কোর ও ডোনার ব্যাজ সব ডিভাইসে সংরক্ষিত রাখতে ওয়েব অ্যাপে যুক্ত হোন।'
    : 'Keep your quiz score and donor badges across devices.';

  const actions = document.createElement('div');
  actions.className = 'bp-r13-xp-actions';
  const appBtn = createButton({
    label: bn ? 'ওয়েব অ্যাপ খুলুন →' : 'Open Web App →',
    variant: 'primary',
    href: EXTERNAL_LINKS.webApp,
    external: true,
  });
  const orLine = document.createElement('span');
  orLine.className = 'bp-pr-muted';
  orLine.style.fontSize = '0.875rem';
  orLine.textContent = bn ? 'অথবা' : 'or';

  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKey);
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  const guestBtn = createButton({
    label: bn ? 'অতিথি হিসেবে চালিয়ে যান' : 'Continue as guest',
    variant: 'secondary',
    onClick: close,
  });

  const note = document.createElement('p');
  note.className = 'bp-pr-muted';
  note.style.margin = '4px 0 0';
  note.style.fontSize = '0.85rem';
  note.textContent = bn
    ? 'প্রথম রাউন্ড অতিথি হিসেবে খেলুন। শুধু XP সেভ করতে চাইলে অ্যাকাউন্ট খুলুন।'
    : 'Play the first round as guest. Create an account only when you want to save XP.';

  actions.append(appBtn, orLine, guestBtn);
  dialog.append(closeX, badge, title, sub, actions, note);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  guestBtn.focus();
}

export function buildTrueFalseDeck(deckId, onBack, onSaveXp) {
  const bn = getLang() === 'bn';
  const deck = QUIZ_DECKS.find((d) => d.id === deckId) || QUIZ_DECKS[5];
  const cards = deck.cards;

  let idx = 0;
  let score = 0;
  let answered = false;
  let lastOk = false;

  const wrap = document.createElement('div');
  wrap.className = 'bp-r13-tf-wrap';

  const topBar = document.createElement('div');
  topBar.className = 'bp-r13-tf-top';
  const backBtn = createButton({
    label: bn ? '← সব কুইজ ডেক' : '← All quiz decks',
    variant: 'secondary',
    onClick: onBack,
  });
  const metaRight = document.createElement('div');
  metaRight.style.display = 'flex';
  metaRight.style.alignItems = 'center';
  metaRight.style.gap = '8px';
  const progBadge = createBadge(`1/${cards.length}`, 'primary');
  const scoreBadge = createBadge(bn ? 'স্কোর 0' : 'Score 0', 'info');
  metaRight.append(progBadge, scoreBadge);
  topBar.append(backBtn, metaRight);

  const hint = document.createElement('p');
  hint.className = 'bp-r13-tf-hint';
  hint.textContent = bn
    ? `${deck.titleBn} · সত্য হলে ডানে ও মিথ্যা হলে বামে সোয়াইপ বা ক্লিক করুন`
    : `${deck.titleEn} · Swipe right for true · left for false`;

  const track = document.createElement('div');
  track.className = 'bp-r13-tf-prog-track';
  const fill = document.createElement('div');
  fill.className = 'bp-r13-tf-prog-fill';
  track.appendChild(fill);

  const stage = document.createElement('div');
  stage.className = 'bp-r13-tf-stage';

  const feedback = document.createElement('div');
  feedback.className = 'bp-r13-tf-feedback';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');

  const controls = document.createElement('div');
  controls.className = 'bp-r13-tf-controls';
  const falseBtn = document.createElement('button');
  falseBtn.type = 'button';
  falseBtn.className = 'bp-r13-tf-btn is-false';
  falseBtn.textContent = bn ? '← মিথ্যা · বামে' : '← False · Left';
  const trueBtn = document.createElement('button');
  trueBtn.type = 'button';
  trueBtn.className = 'bp-r13-tf-btn is-true';
  trueBtn.textContent = bn ? 'সত্য · ডানে →' : 'True · Right →';
  controls.append(falseBtn, trueBtn);

  const nextWrap = document.createElement('div');
  nextWrap.style.display = 'flex';
  nextWrap.style.justifyContent = 'center';

  function answer(choice) {
    if (answered || idx >= cards.length) return;
    answered = true;
    const item = cards[idx];
    lastOk = item.ans === choice;
    if (lastOk) score += 1;
    const cardEl = stage.querySelector('.bp-r13-tf-card');
    if (cardEl) {
      cardEl.style.transform = choice ? 'translateX(26px) rotate(3deg)' : 'translateX(-26px) rotate(-3deg)';
      cardEl.classList.add(lastOk ? 'is-ok' : 'is-wrong');
    }
    paintFeedback(item);
    updateButtons();
  }

  function paintFeedback(item) {
    feedback.innerHTML = '';
    if (!answered) return;
    const box = document.createElement('div');
    box.className = `bp-r12-result-banner ${lastOk ? 'is-ok' : 'is-warn'}`;
    const copy = document.createElement('div');
    const st = document.createElement('strong');
    st.textContent = lastOk ? (bn ? 'সঠিক উত্তর!' : 'Correct!') : (bn ? 'ঠিক হয়নি' : 'Not quite');
    const tx = document.createElement('p');
    tx.className = 'bp-card__body';
    tx.style.margin = '4px 0 0';
    tx.textContent = bn ? item.exBn : item.exEn;
    copy.append(st, tx);
    box.appendChild(copy);
    feedback.appendChild(box);
  }

  function updateButtons() {
    scoreBadge.textContent = `${bn ? 'স্কোর' : 'Score'} ${score}`;
    falseBtn.disabled = answered;
    trueBtn.disabled = answered;
    nextWrap.innerHTML = '';
    if (answered) {
      const nextBtn = createButton({
        label: idx + 1 < cards.length ? (bn ? 'পরবর্তী কার্ড →' : 'Next card →') : (bn ? 'ফলাফল দেখুন →' : 'See result →'),
        variant: 'primary',
        onClick: () => {
          idx += 1;
          answered = false;
          paint();
        },
      });
      nextWrap.appendChild(nextBtn);
    }
  }

  falseBtn.addEventListener('click', () => answer(false));
  trueBtn.addEventListener('click', () => answer(true));

  const onKey = (e) => {
    if (!wrap.isConnected) {
      document.removeEventListener('keydown', onKey);
      return;
    }
    if (document.querySelector('.bp-modal-backdrop')) return;
    if (!answered && idx < cards.length) {
      if (e.key === 'ArrowLeft') answer(false);
      else if (e.key === 'ArrowRight') answer(true);
    } else if (answered && e.key === 'Enter') {
      idx += 1;
      answered = false;
      paint();
    }
  };
  document.addEventListener('keydown', onKey);

  function paint() {
    stage.innerHTML = '';
    feedback.innerHTML = '';
    nextWrap.innerHTML = '';

    if (idx >= cards.length) {
      progBadge.textContent = bn ? 'সম্পন্ন' : 'Done';
      fill.style.width = '100%';
      controls.hidden = true;
      const done = document.createElement('div');
      done.className = 'bp-card bp-r13-tf-done';
      const sc = document.createElement('div');
      sc.className = 'bp-r12-result-val';
      sc.textContent = `${score}/${cards.length}`;
      const h = document.createElement('h3');
      h.className = 'bp-card__title';
      h.style.margin = '0';
      h.textContent = bn ? 'চমৎকার! ডেক সম্পন্ন হয়েছে' : 'Deck complete!';
      const p = document.createElement('p');
      p.className = 'bp-card__body';
      p.style.margin = '0';
      p.textContent = bn
        ? 'আপনার স্কোর ও +২০ XP সব ডিভাইসে রাখতে চাইলে ওয়েব অ্যাপে সংরক্ষণ করুন।'
        : 'You earned +20 XP (preview). Save your progress across devices in the web app.';
      const row = document.createElement('div');
      row.className = 'bp-r12-ai-actions';
      row.style.justifyContent = 'center';
      row.append(
        createButton({ label: bn ? 'XP সংরক্ষণ করুন' : 'Save your XP', variant: 'primary', onClick: onSaveXp }),
        createButton({
          label: bn ? 'আবার খেলুন' : 'Play again',
          variant: 'secondary',
          onClick: () => {
            idx = 0; score = 0; answered = false;
            controls.hidden = false;
            paint();
          },
        })
      );
      done.append(createBadge(bn ? 'শিক্ষামূলক' : 'For learning only', 'info'), sc, h, p, row);
      stage.appendChild(done);
      return;
    }

    controls.hidden = false;
    progBadge.textContent = `${idx + 1}/${cards.length}`;
    fill.style.width = `${Math.round(((idx + 1) / cards.length) * 100)}%`;

    const item = cards[idx];
    const cardEl = document.createElement('div');
    cardEl.className = 'bp-r13-tf-card';
    const labelRow = document.createElement('div');
    labelRow.className = 'bp-r13-tf-card-top';
    const lF = document.createElement('span');
    lF.textContent = bn ? '← মিথ্যা' : '← False';
    const lT = document.createElement('span');
    lT.textContent = bn ? 'সত্য →' : 'True →';
    labelRow.append(lF, createBadge(bn ? 'কুইজ' : 'Quiz', 'default'), lT);

    const q = document.createElement('h3');
    q.className = 'bp-r13-tf-q';
    q.textContent = bn ? item.bn : item.en;

    const dragHint = document.createElement('p');
    dragHint.className = 'bp-pr-muted';
    dragHint.style.margin = '0';
    dragHint.textContent = bn ? 'বামে বা ডানে টানুন অথবা নিচের বোতামে চাপুন' : 'Drag left or right, or use the buttons below';

    cardEl.append(labelRow, q, dragHint);

    // Lightweight pointer drag (transform only, honors reduced motion)
    let startX = null;
    cardEl.addEventListener('pointerdown', (e) => {
      if (answered) return;
      startX = e.clientX;
      cardEl.setPointerCapture(e.pointerId);
      cardEl.style.transition = 'none';
    });
    cardEl.addEventListener('pointermove', (e) => {
      if (startX === null || answered) return;
      const dx = Math.max(-140, Math.min(140, e.clientX - startX));
      cardEl.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`;
    });
    const endDrag = (e) => {
      if (startX === null || answered) return;
      const dx = e.clientX - startX;
      startX = null;
      cardEl.style.transition = '';
      if (dx > 70) answer(true);
      else if (dx < -70) answer(false);
      else cardEl.style.transform = '';
    };
    cardEl.addEventListener('pointerup', endDrag);
    cardEl.addEventListener('pointercancel', () => {
      startX = null;
      cardEl.style.transition = '';
      cardEl.style.transform = '';
    });

    stage.appendChild(cardEl);
    updateButtons();
  }

  wrap.append(topBar, hint, track, stage, controls, feedback, nextWrap);
  paint();
  return wrap;
}
