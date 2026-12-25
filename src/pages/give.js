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

function renderGive(main) {
  main.appendChild(createBreadcrumb('Become a donor'));

  const hero = createPageHero({
    title: 'Become a donor',
    lead: 'Choose how you want to help. All donations on BloodPulse are strictly voluntary and free.',
    actions: [
      createButton({
        label: 'Open web app',
        variant: 'primary',
        href: EXTERNAL_LINKS.webApp,
        external: true,
      }),
      createButton({
        label: 'Get the app',
        variant: 'secondary',
        href: EXTERNAL_LINKS.playStore,
        external: true,
      }),
    ],
  });
  main.appendChild(hero.el);

  // 3 Donor Pathways (from r02 choice page)
  const pathways = createSection('Choose how you want to help');
  const grid = document.createElement('div');
  grid.className = 'bp-grid-3';

  grid.append(
    createRichCard({
      title: 'Normal donor',
      body: 'Donate whole blood once every 90 days when a hospital near you needs help.',
      badges: [{ text: 'Age 18–65', variant: 'primary' }, { text: '90-day interval' }],
      actions: [
        {
          label: 'Register in web app',
          variant: 'primary',
          href: EXTERNAL_LINKS.webApp,
          external: true,
        },
      ],
    }),
    createRichCard({
      title: 'Thalassemia donor',
      body: 'Join a circle of 6–8 donors taking turns for one patient who needs regular transfusions.',
      badges: [{ text: 'Donor circle', variant: 'info' }],
      actions: [
        { label: 'Explore Thalassemia', variant: 'secondary', href: './thalassemia.html' },
      ],
    }),
    createRichCard({
      title: 'Dengue donor',
      body: 'Donate platelets through apheresis to help dengue patients recover safely.',
      badges: [{ text: 'Platelets only', variant: 'primary' }],
      actions: [
        { label: 'Explore Dengue', variant: 'secondary', href: './dengue.html' },
      ],
    })
  );
  pathways.appendChild(grid);
  main.appendChild(pathways);

  // Normal Donor Registration Steps (from r02_normal_donor_form_desktop)
  const stepsSection = createSection(
    'Normal donor registration steps',
    'Complete these 4 steps inside the BloodPulse Web App or Android App. Your phone number is never public.'
  );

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
      body: 'Last donation date (or never donated), intent (Donate & Request or Only Request), and opt-in search consent (unchecked by default).',
      badges: [{ text: 'Step 4' }],
    })
  );

  stepsSection.append(tabs, stepsGrid);
  main.appendChild(stepsSection);

  const noteSection = createSection('');
  noteSection.appendChild(
    createCallout({
      title: 'Release 1 notice',
      text: 'Account creation and blood requests happen in the BloodPulse Web App or Mobile App. No advance money. Ever.',
      variant: 'info',
    })
  );
  main.appendChild(noteSection);
}

bootPage({ activeTab: 'blood', render: renderGive });
