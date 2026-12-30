import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createCallout,
  createBadge,
  createSegmentedTabs,
} from '../shared/ui.js';

function getQuizQuestions() {
  return [
    { q: t('plQ1'), answer: true, explain: t('plQ1Ex') },
    { q: t('plQ2'), answer: false, explain: t('plQ2Ex') },
    { q: t('plQ3'), answer: true, explain: t('plQ3Ex') },
  ];
}

function buildMiniQuiz() {
  const questions = getQuizQuestions();
  const miniSec = createSection(t('plMiniTitle'), t('plMiniSub'));
  const miniCard = document.createElement('div');
  miniCard.className = 'bp-card';
  miniCard.style.display = 'grid';
  miniCard.style.gap = '1rem';

  let idx = 0;
  let score = 0;
  let answered = false;
  let done = false;

  const meta = document.createElement('div');
  meta.className = 'bp-card__meta';
  const progressBadge = createBadge('', 'default');
  const scoreBadge = createBadge('', 'info');
  meta.append(progressBadge, scoreBadge);

  const qText = document.createElement('h3');
  qText.className = 'bp-card__title';
  const feedback = document.createElement('p');
  feedback.className = 'bp-card__body';
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');

  const btnRow = document.createElement('div');
  btnRow.className = 'bp-hero__actions';
  btnRow.style.marginBottom = '0';

  const trueBtn = createButton({
    label: t('plTrue'),
    variant: 'primary',
    onClick: () => submitAnswer(true),
  });
  const falseBtn = createButton({
    label: t('plFalse'),
    variant: 'secondary',
    onClick: () => submitAnswer(false),
  });
  const nextBtn = createButton({
    label: t('plNextQ'),
    variant: 'secondary',
    onClick: () => {
      if (idx + 1 < questions.length) {
        idx += 1;
        answered = false;
        paint();
      } else {
        done = true;
        paint();
      }
    },
  });
  const restartBtn = createButton({
    label: t('plRestart'),
    variant: 'primary',
    onClick: () => {
      idx = 0;
      score = 0;
      answered = false;
      done = false;
      feedback.textContent = '';
      paint();
    },
  });

  function submitAnswer(choice) {
    if (answered || done) return;
    answered = true;
    const item = questions[idx];
    const ok = item.answer === choice;
    if (ok) score += 1;
    feedback.textContent = `${ok ? t('plCorrect') : t('plNotQuite')} ${item.explain}`;
    paint();
  }

  function paint() {
    scoreBadge.textContent = `${t('plScoreBadge')} ${score}/${questions.length}`;
    if (done) {
      progressBadge.textContent = t('plDoneTitle');
      qText.textContent = t('plDoneTitle');
      feedback.textContent = t('plDoneBody')
        .replace('{score}', String(score))
        .replace('{total}', String(questions.length));
      trueBtn.hidden = true;
      falseBtn.hidden = true;
      nextBtn.hidden = true;
      restartBtn.hidden = false;
      return;
    }

    const item = questions[idx];
    progressBadge.textContent = `${idx + 1}/${questions.length}`;
    qText.textContent = item.q;
    if (!answered) feedback.textContent = '';

    trueBtn.hidden = false;
    falseBtn.hidden = false;
    trueBtn.disabled = answered;
    falseBtn.disabled = answered;
    nextBtn.hidden = !answered;
    nextBtn.textContent = idx + 1 < questions.length ? t('plNextQ') : t('plSeeResult');
    restartBtn.hidden = true;
  }

  btnRow.append(trueBtn, falseBtn, nextBtn, restartBtn);
  miniCard.append(meta, qText, btnRow, feedback);
  miniSec.appendChild(miniCard);
  paint();
  return miniSec;
}

function renderPlay(main) {
  const bn = getLang() === 'bn';
  document.body.classList.add('bp-page-r13');

  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r13-hero';
  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r13-hero__inner';
  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backLink = document.createElement('a');
  backLink.className = 'bp-breadcrumb__back bp-r03-back';
  backLink.href = ROUTES.home;
  backLink.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backLink.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>';
  const nav = document.createElement('nav');
  nav.className = 'bp-r03-crumb';
  nav.setAttribute('aria-label', 'Breadcrumb');
  const a1 = document.createElement('a');
  a1.className = 'bp-breadcrumb__link';
  a1.href = ROUTES.home;
  a1.textContent = bn ? 'রক্ত' : 'Blood';
  const sep = document.createElement('span');
  sep.className = 'bp-breadcrumb__sep';
  sep.textContent = '/';
  const curr = document.createElement('span');
  curr.className = 'bp-breadcrumb__curr';
  curr.setAttribute('aria-current', 'page');
  curr.textContent = t('plTitle');
  nav.append(a1, sep, curr);
  crumbRow.append(backLink, nav);
  const copy = document.createElement('div');
  copy.className = 'bp-r13-hero__copy';
  const h1 = document.createElement('h1');
  h1.className = 'bp-r13-hero__title';
  h1.textContent = t('plTitle');
  const p = document.createElement('p');
  p.className = 'bp-r13-hero__lead';
  p.textContent = t('plLead');
  copy.append(h1, p);
  heroInner.append(crumbRow, copy);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  const bodyWrap = document.createElement('div');
  bodyWrap.className = 'bp-r13-body';
  main.appendChild(bodyWrap);

  let activeTab = 'games';
  const contentWrap = document.createElement('div');
  contentWrap.style.marginTop = '0';

  function renderTab() {
    contentWrap.innerHTML = '';

    if (activeTab === 'quizzes') {
      const quizGrid = document.createElement('div');
      quizGrid.className = 'bp-grid-3';
      quizGrid.append(
        createRichCard({
          title: t('plDeck5FearsTitle'),
          body: t('plDeck5FearsBody'),
          badges: [{ text: t('p6LearningOnly'), variant: 'info' }],
          actions: [{ label: t('plGuideCta'), variant: 'secondary', href: './health.html?view=donation-guide' }],
        }),
        createRichCard({
          title: t('plDeckGroupsTitle'),
          body: t('plDeckGroupsBody'),
          badges: [{ text: t('p6LearningOnly'), variant: 'info' }],
          actions: [{ label: t('plDeckGroupsCta'), variant: 'secondary', href: './health.html?view=compatibility' }],
        }),
        createRichCard({
          title: t('plDeckScamsTitle'),
          body: t('plDeckScamsBody'),
          badges: [{ text: t('p6LearningOnly'), variant: 'primary' }],
          actions: [{ label: t('plDeckScamsCta'), variant: 'secondary', href: './safety.html' }],
        }),
        createRichCard({
          title: t('plDeckCanDonateTitle'),
          body: t('plDeckCanDonateBody'),
          badges: [{ text: t('p6LearningOnly'), variant: 'info' }],
          actions: [{ label: t('plDeckCanDonateCta'), variant: 'secondary', href: './health.html?view=calculators' }],
        }),
        createRichCard({
          title: t('plDeckWeeklyTitle'),
          body: t('plDeckWeeklyBody'),
          badges: [{ text: t('p6LearningOnly'), variant: 'info' }],
          actions: [{ label: t('plDeckCanDonateCta'), variant: 'secondary', href: './health.html?view=calculators' }],
        }),
        createRichCard({
          title: t('plDeckTfTitle'),
          body: t('plDeckTfBody'),
          badges: [{ text: t('p6LearningOnly'), variant: 'info' }],
        })
      );

      contentWrap.append(quizGrid, buildMiniQuiz());
    } else if (activeTab === 'learn') {
      const learnGrid = document.createElement('div');
      learnGrid.className = 'bp-grid-3';
      learnGrid.append(
        createRichCard({
          title: t('plLearnWhatTitle'),
          body: t('plLearnWhatBody'),
          actions: [{ label: t('plGuideCta'), variant: 'secondary', href: './health.html?view=donation-guide' }],
        }),
        createRichCard({
          title: t('plLearnBeforeTitle'),
          body: t('plLearnBeforeBody'),
          actions: [{ label: t('plGuideCta'), variant: 'secondary', href: './health.html?view=donation-guide' }],
        }),
        createRichCard({
          title: t('plLearnAfterTitle'),
          body: t('plLearnAfterBody'),
          actions: [{ label: t('plRecoveryCta'), variant: 'secondary', href: './health.html?view=recovery-aftercare' }],
        }),
        createRichCard({
          title: t('plLearnWhereTitle'),
          body: t('plLearnWhereBody'),
          actions: [{ label: t('plGuideCta'), variant: 'secondary', href: './health.html?view=blood-science' }],
        }),
        createRichCard({
          title: t('plLearnCompatTitle'),
          body: t('plLearnCompatBody'),
          actions: [{ label: t('plDeckGroupsCta'), variant: 'secondary', href: './health.html?view=compatibility' }],
        }),
        createRichCard({
          title: t('plLearnScamsTitle'),
          body: t('plLearnScamsBody'),
          actions: [{ label: t('plDeckScamsCta'), variant: 'secondary', href: './safety.html' }],
        })
      );
      const bn = getLang() === 'bn';
      const mediaDefs = [
        {
          title: bn ? 'ডকুমেন্টারি: রক্তদানের যাত্রা' : 'Documentary: Journey of a Drop',
          body: bn ? 'সংগ্রহ থেকে নিরাপদ ট্রান্সফিউশন পর্যন্ত প্রতিটি ধাপ জানুন।' : 'Walk through collection, testing, storage, and safe hospital transfusion.',
          badge: bn ? 'ডকুমেন্টারি' : 'Documentary',
        },
        {
          title: bn ? 'ছবি গ্যালারি: প্রস্তুতি ও যত্ন' : 'Visual Guide: Before & After Care',
          body: bn ? 'রক্তদানের আগে ও পরে করণীয় সহজ চিত্র-নির্দেশিকা।' : 'Illustrated hydration, meal, and 90-day recovery cards.',
          badge: bn ? 'চিত্র গাইড' : 'Images',
        },
        {
          title: bn ? 'ভিডিও গাইড: প্রথমবার রক্তদান' : 'Video Guide: First-Time Donor',
          body: bn ? 'কীভাবে মাত্র ১০ মিনিটে নিরাপদে রক্তদান করবেন।' : 'Step-by-step walkthrough for calm, confident first-time donors.',
          badge: bn ? 'ভিডিও গাইড' : 'Video',
        },
      ];
      mediaDefs.forEach((m) => {
        learnGrid.appendChild(
          createRichCard({
            title: m.title,
            body: m.body,
            badges: [{ text: m.badge, variant: 'info' }],
            actions: [{
              label: bn ? 'প্রিভিউ দেখুন' : 'Open preview',
              variant: 'secondary',
              onClick: () => {
                const existing = document.querySelector('.bp-modal-backdrop');
                if (existing) existing.remove();
                const backdrop = document.createElement('div');
                backdrop.className = 'bp-modal-backdrop';
                const dialog = document.createElement('div');
                dialog.className = 'bp-modal';
                dialog.setAttribute('role', 'dialog');
                dialog.setAttribute('aria-modal', 'true');
                const head = document.createElement('div');
                head.className = 'bp-modal__head';
                const h = document.createElement('h3');
                h.className = 'bp-card__title';
                h.style.margin = '0';
                h.textContent = m.title;
                const closeX = document.createElement('button');
                closeX.type = 'button';
                closeX.className = 'bp-modal__close';
                closeX.setAttribute('aria-label', 'Close');
                closeX.textContent = '×';
                head.append(h, closeX);
                const body = document.createElement('div');
                body.className = 'bp-modal__body';
                const p = document.createElement('p');
                p.className = 'bp-card__body';
                p.textContent = m.body;
                body.appendChild(p);
                const actions = document.createElement('div');
                actions.className = 'bp-modal__actions';
                const close = () => backdrop.remove();
                closeX.addEventListener('click', close);
                backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
                actions.append(createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'primary', onClick: close }));
                dialog.append(head, body, actions);
                backdrop.appendChild(dialog);
                document.body.appendChild(backdrop);
                closeX.focus();
              },
            }],
          })
        );
      });
      contentWrap.appendChild(learnGrid);
    } else {
      const bn = getLang() === 'bn';
      const gamesGrid = document.createElement('div');
      gamesGrid.className = 'bp-grid-3';
      const gameDefs = [
        {
          title: bn ? 'মশা তাড়াও (Mosquito Hunt)' : 'Mosquito Hunt',
          body: bn ? 'ডেঙ্গু মৌসুমে প্লাটিলেট সচেতনতা নিয়ে দ্রুত ট্যাপ গেম।' : 'Tap-to-clear mosquito awareness challenge for Dengue platelet season.',
          badge: bn ? 'খেলার প্রিভিউ' : 'Preview',
          cta: bn ? 'নিয়ম দেখুন' : 'View rules',
          rules: bn ? 'ডেঙ্গু মৌসুমে এডিস মশার প্রজননস্থল চিনুন এবং প্লাটিলেট রক্তদানের সময় জানুন।' : 'Spot Aedes mosquito breeding risks and learn when Dengue patients need platelets.',
        },
        {
          title: bn ? 'ব্লাড গ্রুপ চ্যালেঞ্জ' : 'Blood Group Challenge',
          body: bn ? 'সঠিক রোগীর সাথে সঠিক রক্তের গ্রুপ মিলিয়ে দেখুন।' : 'Match compatible donor and patient blood groups under time pressure.',
          badge: bn ? 'খেলার প্রিভিউ' : 'Preview',
          cta: bn ? 'নিয়ম দেখুন' : 'View rules',
          rules: bn ? 'A+, A-, B+, B-, AB+, AB-, O+, O- গ্রুপের সঠিক সামঞ্জস্য যাচাই করুন।' : 'Match compatible A/B/AB/O donor groups accurately; hospitals always cross-match before transfusion.',
        },
        {
          title: bn ? 'সাহসের সিঁড়ি (Shahosher Sinri)' : 'Courage Ladder (Shahosher Sinri)',
          body: bn ? 'প্রথমবার রক্তদানের ভয় কাটাতে ধাপে ধাপে মজার কুইজ-সিঁড়ি।' : 'Climb each step by answering myth-busting first-time donor prompts.',
          badge: bn ? 'খেলার প্রিভিউ' : 'Preview',
          cta: bn ? 'নিয়ম দেখুন' : 'View rules',
          rules: bn ? 'রক্তদান সম্পর্কে প্রচলিত ভুল ধারণা দূর করে প্রতিটি ধাপ অতিক্রম করুন।' : 'Answer short myth-busting prompts step by step to build first-time donor confidence.',
        },
      ];
      gameDefs.forEach((g) => {
        gamesGrid.appendChild(
          createRichCard({
            title: g.title,
            body: g.body,
            badges: [{ text: g.badge, variant: 'info' }],
            actions: [{
              label: g.cta,
              variant: 'primary',
              onClick: () => {
                const existing = document.querySelector('.bp-modal-backdrop');
                if (existing) existing.remove();
                const backdrop = document.createElement('div');
                backdrop.className = 'bp-modal-backdrop';
                const dialog = document.createElement('div');
                dialog.className = 'bp-modal';
                dialog.setAttribute('role', 'dialog');
                dialog.setAttribute('aria-modal', 'true');
                const head = document.createElement('div');
                head.className = 'bp-modal__head';
                const h = document.createElement('h3');
                h.className = 'bp-card__title';
                h.style.margin = '0';
                h.textContent = g.title;
                const closeX = document.createElement('button');
                closeX.type = 'button';
                closeX.className = 'bp-modal__close';
                closeX.setAttribute('aria-label', 'Close');
                closeX.textContent = '×';
                head.append(h, closeX);
                const body = document.createElement('div');
                body.className = 'bp-modal__body';
                const p = document.createElement('p');
                p.className = 'bp-card__body';
                p.textContent = g.rules;
                body.appendChild(p);
                const actions = document.createElement('div');
                actions.className = 'bp-modal__actions';
                const close = () => backdrop.remove();
                closeX.addEventListener('click', close);
                backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
                actions.append(createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'primary', onClick: close }));
                dialog.append(head, body, actions);
                backdrop.appendChild(dialog);
                document.body.appendChild(backdrop);
                closeX.focus();
              },
            }],
          })
        );
      });
      contentWrap.appendChild(gamesGrid);
    }
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'games', label: t('plTabGames') },
      { id: 'quizzes', label: t('plTabQuizzes') },
      { id: 'learn', label: t('plTabLearn') },
    ],
    activeId: activeTab,
    onChange: (id) => {
      activeTab = id;
      renderTab();
    },
  });
  renderTab();

  bodyWrap.append(tabs, contentWrap);

  const noteSec = createSection('');
  noteSec.style.marginTop = '0';
  noteSec.appendChild(
    createCallout({
      title: t('plNoteTitle'),
      text: t('plNoteText'),
    })
  );
  bodyWrap.appendChild(noteSec);
}

bootPage({ activeTab: 'health', render: renderPlay });
