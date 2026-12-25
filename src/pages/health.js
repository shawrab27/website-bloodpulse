import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createRichCard,
  createCallout,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

const COMPATIBILITY = {
  'O-': { give: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], receive: ['O-'] },
  'O+': { give: ['O+', 'A+', 'B+', 'AB+'], receive: ['O+', 'O-'] },
  'A-': { give: ['A-', 'A+', 'AB-', 'AB+'], receive: ['A-', 'O-'] },
  'A+': { give: ['A+', 'AB+'], receive: ['A+', 'A-', 'O+', 'O-'] },
  'B-': { give: ['B-', 'B+', 'AB-', 'AB+'], receive: ['B-', 'O-'] },
  'B+': { give: ['B+', 'AB+'], receive: ['B+', 'B-', 'O+', 'O-'] },
  'AB-': { give: ['AB-', 'AB+'], receive: ['AB-', 'A-', 'B-', 'O-'] },
  'AB+': { give: ['AB+'], receive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] },
};

function renderHealth(main) {
  main.appendChild(createBreadcrumb('Health'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Health',
      lead: 'Check your readiness, blood tools, and donation guides.',
    }).el
  );
  main.appendChild(heroBand);

  // Top summary banner
  const summaryGrid = document.createElement('div');
  summaryGrid.className = 'bp-grid-2';
  summaryGrid.append(
    createRichCard({
      title: 'Health Hub',
      body: 'Check your readiness, blood tools & guides.',
      badges: [{ text: '6 tools', variant: 'primary' }],
    }),
    createRichCard({
      title: 'Sign in required for saved results',
      body: 'Health Hub requires a BloodPulse account to save results and open AI analysis in the Web App.',
      badges: [{ text: 'Web App / Mobile App', variant: 'info' }],
      actions: [{ label: 'Open web app', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true }],
    })
  );
  main.appendChild(summaryGrid);

  // 6 Tools Grid
  const toolsSec = createSection('Health tools & guides');
  const toolsGrid = document.createElement('div');
  toolsGrid.className = 'bp-grid-3';
  toolsGrid.append(
    createRichCard({
      title: 'AI Analysis',
      body: 'Read blood test values with PulseAI inside your signed-in account.',
      badges: [{ text: 'New', variant: 'primary' }],
      actions: [{ label: 'Open PulseAI', variant: 'secondary', href: './pulseai.html' }],
    }),
    createRichCard({
      title: 'Calculators',
      body: 'Blood group compatibility & 90-day readiness check.',
      badges: [{ text: 'Tools', variant: 'info' }],
      actions: [{ label: 'Use below', variant: 'secondary', href: '#compatibility' }],
    }),
    createRichCard({
      title: 'Resources',
      body: 'Labs, hospitals & apheresis centers across 64 districts.',
      badges: [{ text: '64 districts' }],
      actions: [{ label: 'View hospitals', variant: 'secondary', href: './hospital.html' }],
    }),
    createRichCard({
      title: 'Donation Guide',
      body: 'Before, during & after your blood donation.',
      badges: [{ text: 'Guide' }],
      actions: [{ label: 'Read guide', variant: 'secondary', href: '#guide' }],
    }),
    createRichCard({
      title: 'Blood Science',
      body: 'What is in your blood: red blood cells, platelets, and plasma.',
      badges: [{ text: '3 topics' }],
      actions: [{ label: 'Explore', variant: 'secondary', href: '#guide' }],
    }),
    createRichCard({
      title: 'Accessories',
      body: 'Donor kit & gear for hydration, rest, and donor ID.',
      badges: [{ text: '3 kits' }],
      actions: [{ label: 'View guide', variant: 'secondary', href: '#guide' }],
    })
  );
  toolsSec.appendChild(toolsGrid);
  main.appendChild(toolsSec);

  // Compatibility Calculator
  const compatSec = createSection(
    'Blood compatibility',
    'Pick your blood group to see who you can give red blood cells to and receive from.'
  );
  compatSec.id = 'compatibility';

  let selectedGroup = 'O+';
  const compatResult = document.createElement('div');
  compatResult.className = 'bp-grid-2';

  function renderCompat() {
    compatResult.innerHTML = '';
    const info = COMPATIBILITY[selectedGroup];

    const giveCard = document.createElement('article');
    giveCard.className = 'bp-card bp-card--stack';
    const giveTitle = document.createElement('h3');
    giveTitle.className = 'bp-card__title';
    giveTitle.textContent = `Can give blood to (${selectedGroup} donor)`;
    const givePills = document.createElement('div');
    givePills.className = 'bp-card__meta';
    info.give.forEach((g) => givePills.appendChild(createBadge(g, 'primary')));
    giveCard.append(giveTitle, givePills);

    const recCard = document.createElement('article');
    recCard.className = 'bp-card bp-card--stack';
    const recTitle = document.createElement('h3');
    recTitle.className = 'bp-card__title';
    recTitle.textContent = `Can receive blood from (${selectedGroup} recipient)`;
    const recPills = document.createElement('div');
    recPills.className = 'bp-card__meta';
    info.receive.forEach((g) => recPills.appendChild(createBadge(g, 'info')));
    recCard.append(recTitle, recPills);

    compatResult.append(giveCard, recCard);
  }

  const groupTabs = createSegmentedTabs({
    tabs: Object.keys(COMPATIBILITY).map((g) => ({ id: g, label: g })),
    activeId: selectedGroup,
    onChange: (g) => {
      selectedGroup = g;
      renderCompat();
    },
  });
  renderCompat();

  compatSec.append(groupTabs, compatResult);
  main.appendChild(compatSec);

  // Readiness Check (Age 18-65, 90-day interval)
  const readySec = createSection(
    'Am I ready today?',
    'Quick self-check based on BloodPulse donor rules (age 18–65, 90 days between whole blood donations).'
  );
  const readyCard = document.createElement('div');
  readyCard.className = 'bp-card';

  const formGrid = document.createElement('div');
  formGrid.className = 'bp-grid-2';

  const ageField = createField({ id: 'bp-ready-age', label: 'Your age (years)', type: 'number', placeholder: '18–65', value: '24' });
  const daysField = createField({
    id: 'bp-ready-days',
    label: 'Days since last whole blood donation',
    type: 'number',
    placeholder: '90 or more (or 999 if never)',
    value: '90',
  });
  formGrid.append(ageField.el, daysField.el);

  const readyOut = document.createElement('div');
  readyOut.style.marginTop = '1rem';

  function updateReadiness() {
    readyOut.innerHTML = '';
    const age = Number(ageField.input.value);
    const days = Number(daysField.input.value);
    const eligible = Number.isFinite(age) && age >= 18 && age <= 65 && Number.isFinite(days) && days >= 90;
    readyOut.appendChild(
      createCallout({
        title: eligible ? 'You meet the age & 90-day interval check' : 'Not eligible yet based on age or 90-day interval',
        text: eligible
          ? 'Final eligibility is always confirmed by hospital screening on the day of donation.'
          : 'Donors must be 18–65 years old with at least 90 days since their last whole blood donation.',
        variant: eligible ? 'info' : 'warn',
      })
    );
  }

  ageField.input.addEventListener('input', updateReadiness);
  daysField.input.addEventListener('input', updateReadiness);
  updateReadiness();

  readyCard.append(formGrid, readyOut);
  readySec.appendChild(readyCard);
  main.appendChild(readySec);

  // Guide & Blood Science
  const guideSec = createSection('Donation guide & blood science');
  guideSec.id = 'guide';
  const guideGrid = document.createElement('div');
  guideGrid.className = 'bp-grid-3';
  guideGrid.append(
    createRichCard({
      title: 'Before donating',
      body: 'Eat a balanced meal, drink water, and bring a valid ID. Sleep well the night before.',
    }),
    createRichCard({
      title: 'During donation',
      body: 'Whole blood collection takes about 8–12 minutes. Single-donor platelet apheresis takes 60–90 minutes.',
    }),
    createRichCard({
      title: 'Aftercare & 90-day rest',
      body: 'Rest for 10–15 minutes, drink fluids, avoid heavy lifting for 24 hours, and wait 90 days before your next whole blood donation.',
    })
  );
  guideSec.appendChild(guideGrid);
  main.appendChild(guideSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Hospitals always run a direct cross-match test before every transfusion.',
      text: 'Health info is guidance only.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'health', render: renderHealth });
