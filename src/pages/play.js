import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createCallout,
  createSegmentedTabs,
} from '../shared/ui.js';

const QUIZ_QUESTIONS = [
  {
    q: 'A healthy donor must wait 90 days between whole blood donations.',
    answer: true,
    explain: 'True. BloodPulse enforces a 90-day rest interval for whole blood donations.',
  },
  {
    q: 'BloodPulse donors are allowed to ask for advance money before arriving.',
    answer: false,
    explain: 'False. All donations on BloodPulse are strictly voluntary and free. No advance money. Ever.',
  },
  {
    q: 'Donors aged 18–65 can register on BloodPulse.',
    answer: true,
    explain: 'True. Donor eligibility age on BloodPulse is 18–65 years.',
  },
];

function renderPlay(main) {
  main.appendChild(createBreadcrumb('Play and learn'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Play and learn',
      lead: 'Quizzes, games, and step-by-step guides on blood donation and donor safety.',
    }).el
  );
  main.appendChild(heroBand);

  let activeTab = 'quizzes';
  const contentWrap = document.createElement('div');

  function renderTab() {
    contentWrap.innerHTML = '';

    if (activeTab === 'quizzes') {
      const quizGrid = document.createElement('div');
      quizGrid.className = 'bp-grid-3';
      quizGrid.append(
        createRichCard({
          title: '5 Fears',
          body: 'Test common myths about donating blood.',
          badges: [{ text: 'For learning only', variant: 'info' }],
        }),
        createRichCard({
          title: 'Blood Groups',
          body: 'Check which blood group can donate to whom.',
          badges: [{ text: 'For learning only', variant: 'info' }],
          actions: [{ label: 'Open calculator', variant: 'secondary', href: './health.html#compatibility' }],
        }),
        createRichCard({
          title: 'Spot Scams',
          body: 'Recognize fake calls and advance money demands at a glance.',
          badges: [{ text: 'For learning only', variant: 'primary' }],
          actions: [{ label: 'Safety rules', variant: 'secondary', href: './safety.html' }],
        }),
        createRichCard({
          title: 'Can I Donate?',
          body: 'Check common facts about blood donation eligibility.',
          badges: [{ text: 'For learning only', variant: 'info' }],
          actions: [{ label: 'Readiness check', variant: 'secondary', href: './health.html' }],
        }),
        createRichCard({
          title: 'Weekly Quiz',
          body: 'Test your knowledge with fresh donor safety cards.',
          badges: [{ text: 'For learning only', variant: 'info' }],
        }),
        createRichCard({
          title: 'True or False',
          body: 'Quick myth-busting statements below.',
          badges: [{ text: 'For learning only', variant: 'info' }],
        })
      );

      // Interactive True / False mini-quiz
      const miniSec = createSection('Quick True or False', 'Test your knowledge right here.');
      const miniCard = document.createElement('div');
      miniCard.className = 'bp-card';
      miniCard.style.display = 'grid';
      miniCard.style.gap = '1rem';

      let idx = 0;
      const qText = document.createElement('h3');
      qText.className = 'bp-card__title';
      const feedback = document.createElement('p');
      feedback.className = 'bp-card__body';

      const btnRow = document.createElement('div');
      btnRow.className = 'bp-hero__actions';

      function showQ() {
        const item = QUIZ_QUESTIONS[idx];
        qText.textContent = `Q${idx + 1}/${QUIZ_QUESTIONS.length}: ${item.q}`;
        feedback.textContent = '';
      }

      const trueBtn = createButton({
        label: 'True',
        variant: 'primary',
        onClick: () => {
          const item = QUIZ_QUESTIONS[idx];
          feedback.textContent = (item.answer === true ? 'Correct! ' : 'Not quite. ') + item.explain;
        },
      });
      const falseBtn = createButton({
        label: 'False',
        variant: 'secondary',
        onClick: () => {
          const item = QUIZ_QUESTIONS[idx];
          feedback.textContent = (item.answer === false ? 'Correct! ' : 'Not quite. ') + item.explain;
        },
      });
      const nextBtn = createButton({
        label: 'Next question',
        variant: 'secondary',
        onClick: () => {
          idx = (idx + 1) % QUIZ_QUESTIONS.length;
          showQ();
        },
      });

      btnRow.append(trueBtn, falseBtn, nextBtn);
      showQ();
      miniCard.append(qText, btnRow, feedback);
      miniSec.appendChild(miniCard);

      contentWrap.append(quizGrid, miniSec);
    } else if (activeTab === 'learn') {
      const learnGrid = document.createElement('div');
      learnGrid.className = 'bp-grid-3';
      learnGrid.append(
        createRichCard({ title: 'What happens when you donate', body: 'Step-by-step overview from registration to rest.' }),
        createRichCard({ title: 'Before donating', body: 'Hydration, light meal & rest before your visit.' }),
        createRichCard({ title: 'After donating', body: 'Recovery tips for the next 24 hours and 90-day rest.' }),
        createRichCard({ title: 'Where your blood goes', body: 'Testing, separation & patient care.' }),
        createRichCard({
          title: 'Who can give to whom',
          body: 'ABO & Rh red blood cell compatibility.',
          actions: [{ label: 'Open chart', variant: 'secondary', href: './health.html#compatibility' }],
        }),
        createRichCard({
          title: 'Spot brokers in 3 rules',
          body: 'Voluntary donation & direct verification.',
          actions: [{ label: 'Safety rules', variant: 'secondary', href: './safety.html' }],
        })
      );
      contentWrap.appendChild(learnGrid);
    } else {
      const gamesGrid = document.createElement('div');
      gamesGrid.className = 'bp-grid-2';
      gamesGrid.append(
        createRichCard({
          title: '404 Blood Drop Catcher',
          body: 'Play our offline-ready mini-game while exploring BloodPulse.',
          badges: [{ text: 'Playable now', variant: 'primary' }],
          actions: [{ label: 'Play mini-game', variant: 'primary', href: './404.html' }],
        }),
        createRichCard({
          title: 'Save XP in the Web App',
          body: 'XP tracking and leaderboards require signing in inside the BloodPulse Web App.',
          badges: [{ text: 'Account required', variant: 'info' }],
          actions: [{ label: 'Open web app', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true }],
        })
      );
      contentWrap.appendChild(gamesGrid);
    }
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'games', label: 'Games' },
      { id: 'quizzes', label: 'Quizzes' },
      { id: 'learn', label: 'Learn' },
    ],
    activeId: activeTab,
    onChange: (id) => {
      activeTab = id;
      renderTab();
    },
  });
  renderTab();

  main.append(tabs, contentWrap);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'For learning only',
      text: 'XP saving is part of your BloodPulse Web App / Mobile App account.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'health', render: renderPlay });
