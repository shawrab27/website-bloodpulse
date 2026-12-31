/**
 * R13 Play & Learn — 3 real playable guest mini-games (no external deps, no backend writes):
 *   1. Mosquito Hunt (5 levels, +50 XP) — clear standing-water breeding spots
 *   2. Blood Group Challenge (5 levels, +75 XP) — match compatible red-cell donor test tubes
 *   3. Courage Stairs (5 steps, +60 XP) — climb 5 myth-busting steps to the golden star
 * Earns in-session guest XP via onEarnXp(points). Escape closes cleanly & restores focus.
 */
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';
import { createBadge } from '../shared/ui.js';
import { openSaveXpModal } from './playDecks.js';

const MOSQUITO_LEVELS = [
  {
    tipEn: 'Empty rooftop flower pots every 3 days so Aedes larvae cannot hatch.',
    tipBn: 'এডিস মশার লার্ভা ঠেকাতে প্রতি ৩ দিন পরপর ছাদের টব খালি করুন।',
    items: [
      { labelEn: 'Rooftop pot', labelBn: 'ছাদের টব', wet: true },
      { labelEn: 'Dry shelf', labelBn: 'শুকনো তাক', wet: false },
      { labelEn: 'Open bucket', labelBn: 'খোলা বালতি', wet: true },
      { labelEn: 'Closed bottle', labelBn: 'বন্ধ বোতল', wet: false },
    ],
  },
  {
    tipEn: 'Old tires trap dark rainwater — stack them under cover or flip them dry.',
    tipBn: 'পুরোনো টায়ারে বৃষ্টির পানি জমে থাকে — ঢেকে বা উল্টে রাখুন।',
    items: [
      { labelEn: 'Old tire', labelBn: 'পুরোনো টায়ার', wet: true },
      { labelEn: 'Clean window', labelBn: 'পরিষ্কার জানালা', wet: false },
      { labelEn: 'AC drip tray', labelBn: 'এসির ট্রে', wet: true },
      { labelEn: 'Dry towel', labelBn: 'শুকনো তোয়ালে', wet: false },
    ],
  },
  {
    tipEn: 'Scrub fridge trays and flower vases once a week to remove hidden eggs.',
    tipBn: 'সপ্তাহে একবার ফ্রিজের ট্রে ও ফুলদানি ঘষে পরিষ্কার করুন।',
    items: [
      { labelEn: 'Flower vase', labelBn: 'ফুলদানি', wet: true },
      { labelEn: 'Fridge tray', labelBn: 'ফ্রিজের ট্রে', wet: true },
      { labelEn: 'Plastic chair', labelBn: 'প্লাস্টিক চেয়ার', wet: false },
      { labelEn: 'Rain gutter', labelBn: 'বৃষ্টির নর্দমা', wet: true },
    ],
  },
  {
    tipEn: 'Cover rooftop water drums tightly with mesh or lids.',
    tipBn: 'ছাদের পানির ড্রাম শক্ত ঢাকনা বা নেট দিয়ে ঢেকে রাখুন।',
    items: [
      { labelEn: 'Water drum', labelBn: 'পানির ড্রাম', wet: true },
      { labelEn: 'Coconut shell', labelBn: 'ডাবের খোসা', wet: true },
      { labelEn: 'Bookshelf', labelBn: 'বইয়ের তাক', wet: false },
      { labelEn: 'Pet bowl', labelBn: 'পোষার বাটি', wet: true },
    ],
  },
  {
    tipEn: 'During dengue season, platelet donations save lives — keep surroundings dry.',
    tipBn: 'ডেঙ্গু মৌসুমে প্লাটিলেট জীবন বাঁচায় — চারপাশ শুকনো রাখুন।',
    items: [
      { labelEn: 'Roof corner', labelBn: 'ছাদের কোণা', wet: true },
      { labelEn: 'Discard cup', labelBn: 'ফেলে দেওয়া কাপ', wet: true },
      { labelEn: 'Dry mat', labelBn: 'শুকনো পাপোশ', wet: false },
      { labelEn: 'Saucer plate', labelBn: 'টবের পিরিচ', wet: true },
    ],
  },
];

const BLOOD_ROUNDS = [
  { patient: 'A+', opts: ['A+', 'B+', 'B-', 'AB+'], ok: ['A+'], exEn: 'A+ receives red cells from A+, A-, O+, and O-.', exBn: 'A+ রোগী A+, A-, O+ ও O- রক্ত গ্রহণ করতে পারে।' },
  { patient: 'O-', opts: ['A-', 'B+', 'O-', 'AB+'], ok: ['O-'], exEn: 'O- can only receive O- red cells, though it donates to all groups.', exBn: 'O- শুধু O- রক্ত নিতে পারে, তবে সবাইকে দিতে পারে।' },
  { patient: 'B+', opts: ['A+', 'O+', 'AB+', 'A-'], ok: ['O+'], exEn: 'O+ is safe for all Rh-positive patients including B+.', exBn: 'O+ সব Rh-পজিটিভ রোগী (B+ সহ) গ্রহণ করতে পারে।' },
  { patient: 'AB+', opts: ['A-', 'O+', 'B+', 'AB+'], ok: ['A-', 'O+', 'B+', 'AB+'], exEn: 'AB+ is the universal red-cell recipient (hospitals still cross-match!).', exBn: 'AB+ সর্বজনীন লোহিত কণিকা গ্রহীতা (হাসপাতাল তবুও ক্রস-ম্যাচ করে)।' },
  { patient: 'A-', opts: ['O+', 'O-', 'B-', 'AB-'], ok: ['O-'], exEn: 'Rh-negative patients receive Rh-negative red cells (O- or A- for A-).', exBn: 'Rh-নেগেটিভ রোগীকে Rh-নেগেটিভ রক্ত (A- এর জন্য O- বা A-) দিতে হয়।' },
];

const STAIR_STEPS = [
  {
    qEn: 'True or False: A fresh, sterile single-use needle is used for every donor.',
    qBn: 'সত্য না মিথ্যা: প্রতিটি রক্তদাতার জন্য নতুন জীবাণুমুক্ত সুই ব্যবহার হয়।',
    choices: [
      { labelEn: 'True — brand new every time', labelBn: 'সত্য — প্রতিবারই নতুন', ok: true },
      { labelEn: 'False — reused after boiling', labelBn: 'মিথ্যা — গরম করে আবার ব্যবহার হয়', ok: false },
    ],
    tipEn: 'Zero infection risk to donors — sterile kits are opened right in front of you.',
    tipBn: 'সংক্রমণের ঝুঁকি শূন্য — জীবাণুমুক্ত কিট আপনার সামনেই খোলা হয়।',
  },
  {
    qEn: 'How long does the actual blood collection usually take?',
    qBn: 'আসল রক্ত সংগ্রহের প্রক্রিয়ায় সাধারণত কত সময় লাগে?',
    choices: [
      { labelEn: 'About 8–10 minutes', labelBn: 'প্রায় ৮–১০ মিনিট', ok: true },
      { labelEn: 'Over 1 hour', labelBn: '১ ঘণ্টার বেশি', ok: false },
    ],
    tipEn: 'Only a brief pinch at the start, then calm breathing for 8–10 minutes.',
    tipBn: 'শুরুতে হালকা চিমটির মতো অনুভূতি, তারপর মাত্র ৮–১০ মিনিট।',
  },
  {
    qEn: 'What helps most to prevent dizziness during donation?',
    qBn: 'রক্তদানের সময় মাথা ঘোরা ঠেকাতে সবচেয়ে বেশি সাহায্য করে কী?',
    choices: [
      { labelEn: 'Light meal + 500 ml water', labelBn: 'হালকা খাবার + ৫০০ মি.লি. পানি', ok: true },
      { labelEn: 'Skipping breakfast', labelBn: 'সকালের নাশতা না খাওয়া', ok: false },
    ],
    tipEn: 'Hydration keeps blood pressure steady and helps you bounce right back.',
    tipBn: 'পর্যাপ্ত পানি ও খাবার রক্তচাপ স্বাভাবিক রাখে।',
  },
  {
    qEn: 'How quickly does your body replace plasma volume?',
    qBn: 'শরীর কত দ্রুত প্লাজমার পরিমাণ পূরণ করে?',
    choices: [
      { labelEn: 'Within 24–48 hours', labelBn: '২৪–৪৮ ঘণ্টার মধ্যে', ok: true },
      { labelEn: 'Takes 2 full years', labelBn: '২ বছর সময় লাগে', ok: false },
    ],
    tipEn: 'Juice, water, and rest refill your fluid volume within a day or two.',
    tipBn: 'পানি, জুস ও বিশ্রামে এক-দুই দিনেই তরল পূরণ হয়ে যায়।',
  },
  {
    qEn: 'How many days must you wait between whole-blood donations?',
    qBn: 'দুইবার পূর্ণ রক্তদানের মাঝে কত দিন বিরতি দিতে হয়?',
    choices: [
      { labelEn: '90 days (3 months)', labelBn: '৯০ দিন (৩ মাস)', ok: true },
      { labelEn: '7 days', labelBn: '৭ দিন', ok: false },
    ],
    tipEn: 'You reached the top! Age 18–65, 90-day interval — you are ready to save lives.',
    tipBn: 'আপনি চূড়ায় পৌঁছেছেন! বয়স ১৮–৬৫ ও ৯০ দিনের বিরতি — আপনি প্রস্তুত।',
  },
];

function createGameModal(title, badgeText, bn, onClose) {
  const prevFocus = document.activeElement;
  const existing = document.querySelector('.bp-modal-backdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop';
  const dialog = document.createElement('div');
  dialog.className = 'bp-modal bp-r13-game-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');

  const head = document.createElement('div');
  head.className = 'bp-modal__head';
  const left = document.createElement('div');
  left.style.display = 'flex';
  left.style.alignItems = 'center';
  left.style.gap = '10px';
  left.style.flexWrap = 'wrap';
  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.style.margin = '0';
  h.textContent = title;
  left.append(h, createBadge(badgeText, 'info'));
  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', bn ? 'বন্ধ করুন' : 'Close');
  closeX.textContent = '×';
  head.append(left, closeX);

  const body = document.createElement('div');
  body.className = 'bp-r13-game-body';

  const close = () => {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (onClose) onClose();
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  dialog.append(head, body);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  closeX.focus();
  return { body, close };
}

function renderWinScreen(body, earned, close, bn, onReplay) {
  body.innerHTML = '';
  const win = document.createElement('div');
  win.className = 'bp-r13-win-box';
  const big = document.createElement('div');
  big.className = 'bp-r12-result-val';
  big.textContent = `+${earned} XP`;
  const h = document.createElement('h4');
  h.className = 'bp-card__title';
  h.style.margin = '0';
  h.textContent = bn ? 'অভিনন্দন! সব ধাপ সম্পন্ন!' : 'Round complete!';
  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.margin = '0';
  p.textContent = bn
    ? 'আপনার গেস্ট স্কোর উপরের XP কাউন্টারে যোগ হয়েছে।'
    : 'Your earned XP has been added to your guest counter above.';
  const acts = document.createElement('div');
  acts.className = 'bp-r12-ai-actions';
  acts.style.justifyContent = 'center';
  acts.append(
    createButton({ label: bn ? 'XP সংরক্ষণ করুন' : 'Save your XP', variant: 'primary', onClick: () => { close(); openSaveXpModal(); } }),
    createButton({ label: bn ? 'আবার খেলুন' : 'Play again', variant: 'secondary', onClick: onReplay }),
    createButton({ label: bn ? 'বন্ধ করুন' : 'Done', variant: 'secondary', onClick: close })
  );
  win.append(createBadge(bn ? 'সম্পন্ন' : 'Completed', 'info'), big, h, p, acts);
  body.appendChild(win);
}

export function launchMosquitoHunt(onEarnXp) {
  const bn = getLang() === 'bn';
  const { body, close } = createGameModal(bn ? 'মশা তাড়াও (Mosquito Hunt)' : 'Mosquito Hunt', '5 levels · +50 XP', bn);
  let lvl = 0;

  function start() {
    lvl = 0;
    paint();
  }

  function paint() {
    body.innerHTML = '';
    if (lvl >= MOSQUITO_LEVELS.length) {
      renderWinScreen(body, 50, close, bn, start);
      return;
    }
    const cur = MOSQUITO_LEVELS[lvl];
    const cleared = new Set();
    const targets = cur.items.filter((x) => x.wet).length;

    const top = document.createElement('div');
    top.className = 'bp-r13-tf-top';
    const prompt = document.createElement('strong');
    prompt.textContent = bn ? `লেভেল ${lvl + 1}/৫ · জমে থাকা পানি সব ক্লিক করে পরিষ্কার করুন` : `Level ${lvl + 1}/5 · Tap every standing-water spot to clear it`;
    const prog = createBadge(`0/${targets}`, 'primary');
    top.append(prompt, prog);

    const grid = document.createElement('div');
    grid.className = 'bp-r13-hunt-grid';
    const note = document.createElement('p');
    note.className = 'bp-card__body';
    note.style.margin = '0';
    note.setAttribute('aria-live', 'polite');

    cur.items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bp-r13-hunt-tile';
      const icon = document.createElement('span');
      icon.className = 'bp-r13-hunt-badge';
      icon.textContent = item.wet ? (bn ? 'পানি' : 'Water') : (bn ? 'শুকনো' : 'Dry');
      const lbl = document.createElement('strong');
      lbl.textContent = bn ? item.labelBn : item.labelEn;
      btn.append(icon, lbl);

      btn.addEventListener('click', () => {
        if (cleared.has(idx)) return;
        if (item.wet) {
          cleared.add(idx);
          btn.classList.add('is-cleared');
          btn.disabled = true;
          icon.textContent = '✓';
          prog.textContent = `${cleared.size}/${targets}`;
          if (cleared.size === targets) {
            onEarnXp(10);
            note.textContent = bn ? `✓ +10 XP! ${cur.tipBn}` : `✓ +10 XP! ${cur.tipEn}`;
            const nextBtn = createButton({
              label: lvl + 1 < MOSQUITO_LEVELS.length ? (bn ? 'পরের লেভেল →' : 'Next level →') : (bn ? 'ফলাফল দেখুন →' : 'Finish →'),
              variant: 'primary',
              onClick: () => { lvl += 1; paint(); },
            });
            body.appendChild(nextBtn);
          }
        } else {
          btn.classList.add('is-dry');
          note.textContent = bn ? 'এটি শুকনো — এখানে মশা জন্মায় না। জমে থাকা পানি খুঁজুন!' : 'That spot is dry — mosquitoes need standing water to breed.';
        }
      });
      grid.appendChild(btn);
    });

    body.append(top, grid, note);
  }

  start();
}

export function launchBloodChallenge(onEarnXp) {
  const bn = getLang() === 'bn';
  const { body, close } = createGameModal(bn ? 'ব্লাড গ্রুপ চ্যালেঞ্জ' : 'Blood Group Challenge', '5 levels · +75 XP', bn);
  let rIdx = 0;

  function start() {
    rIdx = 0;
    paint();
  }

  function paint() {
    body.innerHTML = '';
    if (rIdx >= BLOOD_ROUNDS.length) {
      renderWinScreen(body, 75, close, bn, start);
      return;
    }
    const cur = BLOOD_ROUNDS[rIdx];
    let done = false;

    const header = document.createElement('div');
    header.className = 'bp-r13-patient-box';
    const pl = document.createElement('span');
    pl.className = 'bp-pr-muted';
    pl.textContent = bn ? `লেভেল ${rIdx + 1}/৫ · রোগীর রক্তের গ্রুপ` : `Level ${rIdx + 1}/5 · Patient blood group`;
    const pg = document.createElement('div');
    pg.className = 'bp-r12-result-val';
    pg.textContent = cur.patient;
    const hint = document.createElement('span');
    hint.textContent = bn ? 'কোন টেস্টটিউবটি নিরাপদে দেওয়া যাবে?' : 'Pick a compatible donor test tube:';
    header.append(pl, pg, hint);

    const tubesRow = document.createElement('div');
    tubesRow.className = 'bp-r13-tube-row';
    const msg = document.createElement('div');
    msg.setAttribute('aria-live', 'polite');

    cur.opts.forEach((grp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bp-r13-tube-pick';
      const fill = document.createElement('span');
      fill.className = 'bp-r13-tube-fill';
      fill.textContent = grp;
      btn.appendChild(fill);
      btn.addEventListener('click', () => {
        if (done) return;
        const ok = cur.ok.includes(grp);
        if (ok) {
          done = true;
          btn.classList.add('is-ok');
          onEarnXp(15);
          msg.innerHTML = '';
          const b = document.createElement('div');
          b.className = 'bp-r12-result-banner is-ok';
          b.textContent = bn ? `✓ সঠিক (+15 XP)! ${cur.exBn}` : `✓ Correct (+15 XP)! ${cur.exEn}`;
          const nb = createButton({
            label: rIdx + 1 < BLOOD_ROUNDS.length ? (bn ? 'পরের লেভেল →' : 'Next level →') : (bn ? 'ফলাফল দেখুন →' : 'Finish →'),
            variant: 'primary',
            onClick: () => { rIdx += 1; paint(); },
          });
          msg.append(b, nb);
          msg.style.display = 'flex';
          msg.style.flexDirection = 'column';
          msg.style.gap = '10px';
          msg.style.alignItems = 'center';
        } else {
          btn.classList.add('is-wrong');
          msg.innerHTML = '';
          const b = document.createElement('div');
          b.className = 'bp-r12-result-banner is-warn';
          b.textContent = bn ? 'এই গ্রুপটি মিলছে না — আরেকটি টেস্টটিউব চেষ্টা করুন।' : 'Not a compatible red-cell match — try another tube.';
          msg.appendChild(b);
        }
      });
      tubesRow.appendChild(btn);
    });

    body.append(header, tubesRow, msg);
  }

  start();
}

export function launchCourageStairs(onEarnXp) {
  const bn = getLang() === 'bn';
  const { body, close } = createGameModal(bn ? 'সাহসের সিঁড়ি (Courage Stairs)' : 'Courage Stairs', '5 steps · +60 XP', bn);
  let step = 0;

  function start() {
    step = 0;
    paint();
  }

  function paint() {
    body.innerHTML = '';
    if (step >= STAIR_STEPS.length) {
      renderWinScreen(body, 60, close, bn, start);
      return;
    }
    const cur = STAIR_STEPS[step];
    let done = false;

    const stairRow = document.createElement('div');
    stairRow.className = 'bp-r13-stair-vis';
    for (let i = 0; i < 5; i++) {
      const bar = document.createElement('div');
      bar.className = `bp-r13-stair-bar${i < step ? ' is-done' : i === step ? ' is-curr' : ''}`;
      bar.style.height = `${24 + i * 16}px`;
      bar.textContent = i === 4 ? '★' : String(i + 1);
      stairRow.appendChild(bar);
    }

    const q = document.createElement('h4');
    q.className = 'bp-card__title';
    q.style.margin = '0';
    q.textContent = bn ? `ধাপ ${step + 1}/৫: ${cur.qBn}` : `Step ${step + 1}/5: ${cur.qEn}`;

    const choices = document.createElement('div');
    choices.className = 'bp-r13-stair-choices';
    const msg = document.createElement('div');
    msg.setAttribute('aria-live', 'polite');

    cur.choices.forEach((ch) => {
      const btn = createButton({
        label: bn ? ch.labelBn : ch.labelEn,
        variant: 'secondary',
        onClick: () => {
          if (done) return;
          if (ch.ok) {
            done = true;
            onEarnXp(12);
            msg.innerHTML = '';
            const b = document.createElement('div');
            b.className = 'bp-r12-result-banner is-ok';
            b.textContent = bn ? `✓ +12 XP! ${cur.tipBn}` : `✓ +12 XP! ${cur.tipEn}`;
            const nb = createButton({
              label: step + 1 < STAIR_STEPS.length ? (bn ? 'পরের ধাপে উঠুন →' : 'Climb next step →') : (bn ? 'ফলাফল দেখুন →' : 'Reach the star →'),
              variant: 'primary',
              onClick: () => { step += 1; paint(); },
            });
            msg.style.display = 'flex';
            msg.style.flexDirection = 'column';
            msg.style.gap = '10px';
            msg.style.alignItems = 'center';
            msg.append(b, nb);
          } else {
            msg.innerHTML = '';
            const b = document.createElement('div');
            b.className = 'bp-r12-result-banner is-warn';
            b.textContent = bn ? 'আরেকবার ভাবুন — অন্য উত্তরটি চেষ্টা করুন!' : 'Not quite — try the other choice to climb up!';
            msg.appendChild(b);
          }
        },
      });
      choices.appendChild(btn);
    });

    body.append(stairRow, q, choices, msg);
  }

  start();
}
