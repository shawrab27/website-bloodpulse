import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createCallout,
  createSegmentedTabs,
  createChoiceRow,
} from '../shared/ui.js';

function renderGive(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb('Become a donor', { label: 'Home', href: ROUTES.home }),
    createPageHero({
      title: 'Become a donor',
      lead: 'Choose how you want to help. Healthy donors aged 18–65 can give voluntarily and free.',
      actions: [
        createButton({ label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
        createButton({ label: 'Get the app', variant: 'secondary', href: EXTERNAL_LINKS.playStore, external: true }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  // 3 compact choice rows (matching r02_home_i_want_to_give_choice_page_mobile)
  const pathways = createSection('Choose how you want to help');
  const stack = document.createElement('div');
  stack.style.display = 'grid';
  stack.style.gap = '0.75rem';

  stack.append(
    createChoiceRow({
      icon: ICONS.heart,
      title: 'Normal donor',
      desc: 'Aged 18–65. Donate whole blood once every 90 days when a hospital near you needs help.',
      href: EXTERNAL_LINKS.webApp,
      external: true,
    }),
    createChoiceRow({
      icon: ICONS.nearYou,
      title: 'Thalassemia donor',
      desc: 'Join a circle of 6–8 donors taking turns for one patient who needs regular transfusions.',
      href: './thalassemia.html',
    }),
    createChoiceRow({
      icon: ICONS.blood,
      title: 'Dengue donor',
      badge: 'Platelets only',
      desc: 'Donate platelets through apheresis to help dengue patients recover safely.',
      href: './dengue.html',
    })
  );
  pathways.appendChild(stack);
  main.appendChild(pathways);

  // Registration steps collapsed below
  const stepsSec = createSection('Normal donor registration steps');
  const details = document.createElement('details');
  details.className = 'bp-card';

  const summary = document.createElement('summary');
  summary.style.fontWeight = '700';
  summary.style.fontSize = '1.0625rem';
  summary.style.color = 'var(--heading)';
  summary.style.cursor = 'pointer';
  summary.textContent = 'View the 4 registration steps (completed in the BloodPulse app)';

  const inner = document.createElement('div');
  inner.style.display = 'grid';
  inner.style.gap = '1rem';
  inner.style.marginTop = '1rem';

  let locationMode = 'student';
  const modeBody = document.createElement('div');
  modeBody.className = 'bp-card';

  function renderLocationMode() {
    modeBody.innerHTML = '';
    const title = document.createElement('h3');
    title.className = 'bp-card__title';
    title.textContent = locationMode === 'student' ? '3. Where you are — Student' : '3. Where you are — Civilian';

    const list = document.createElement('ul');
    list.className = 'bp-list';
    const items =
      locationMode === 'student'
        ? ['Institute name', 'Department', 'Batch', 'Class / Year']
        : ['District', 'Upazila / Area', 'Optional campus or workplace club'];
    items.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    modeBody.append(title, list);
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'student', label: 'Student' },
      { id: 'civilian', label: 'Civilian' },
    ],
    activeId: locationMode,
    onChange: (id) => {
      locationMode = id;
      renderLocationMode();
    },
  });
  renderLocationMode();

  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'bp-grid-2';
  stepsGrid.append(
    createRichCard({
      title: '1. Account',
      body: 'Full name, email, primary phone (private), optional secondary phone, and optional profile photo.',
      badges: [{ text: 'Step 1' }],
    }),
    createRichCard({
      title: '2. Personal and blood',
      body: 'Age 18–65, gender, and confirmed blood group (locked after saving; only an admin can change it).',
      badges: [{ text: 'Step 2' }],
    }),
    modeBody,
    createRichCard({
      title: '4. Donation history & intent',
      body: 'Last donation date (or never donated), intent (Donate & Request or Only Request), and opt-in search consent.',
      badges: [{ text: 'Step 4' }],
    })
  );

  inner.append(tabs, stepsGrid);
  details.append(summary, inner);
  stepsSec.appendChild(details);
  main.appendChild(stepsSec);

  const noteSection = createSection('');
  noteSection.appendChild(
    createCallout({
      title: 'Voluntary and free',
      text: 'All donations on BloodPulse are strictly voluntary and free. No advance money. Ever.',
      variant: 'info',
    })
  );
  main.appendChild(noteSection);
}

bootPage({ activeTab: 'blood', render: renderGive });
