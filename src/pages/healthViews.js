import { EXTERNAL_LINKS } from '../config/links.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import {
  createSection,
  createBadge,
  createRichCard,
  createCallout,
  createEmptyState,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

export const COMPATIBILITY = {
  'O-': { give: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], receive: ['O-'] },
  'O+': { give: ['O+', 'A+', 'B+', 'AB+'], receive: ['O+', 'O-'] },
  'A-': { give: ['A-', 'A+', 'AB-', 'AB+'], receive: ['A-', 'O-'] },
  'A+': { give: ['A+', 'AB+'], receive: ['A+', 'A-', 'O+', 'O-'] },
  'B-': { give: ['B-', 'B+', 'AB-', 'AB+'], receive: ['B-', 'O-'] },
  'B+': { give: ['B+', 'AB+'], receive: ['B+', 'B-', 'O+', 'O-'] },
  'AB-': { give: ['AB-', 'AB+'], receive: ['AB-', 'A-', 'B-', 'O-'] },
  'AB+': { give: ['AB+'], receive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] },
};

function createCheckListCard({ badge = '', title, items = [] }) {
  const card = document.createElement('article');
  card.className = 'bp-card bp-card--stack';
  if (badge) {
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    meta.appendChild(createBadge(badge, 'primary'));
    card.appendChild(meta);
  }
  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.textContent = title;
  const ul = document.createElement('ul');
  ul.className = 'bp-check-list';
  items.forEach((text) => {
    const li = document.createElement('li');
    const ic = document.createElement('span');
    ic.className = 'bp-check-list__icon';
    ic.innerHTML = ICONS.check;
    const span = document.createElement('span');
    span.textContent = text;
    li.append(ic, span);
    ul.appendChild(li);
  });
  card.append(h, ul);
  return card;
}

export function buildCompatibilityBlock() {
  let selectedGroup = 'O+';
  const wrap = document.createElement('div');
  wrap.style.display = 'grid';
  wrap.style.gap = '1rem';

  const resultGrid = document.createElement('div');
  resultGrid.className = 'bp-grid-2';

  function renderCompat() {
    resultGrid.innerHTML = '';
    const info = COMPATIBILITY[selectedGroup];

    const giveCard = document.createElement('article');
    giveCard.className = 'bp-card bp-card--stack';
    const gHead = document.createElement('div');
    gHead.className = 'bp-card__meta';
    gHead.style.justifyContent = 'space-between';
    const gTitle = document.createElement('h3');
    gTitle.className = 'bp-card__title';
    gTitle.style.margin = '0';
    gTitle.textContent = 'Can give blood to';
    gHead.append(gTitle, createBadge(`${selectedGroup} donor`, 'primary'));
    const gSub = document.createElement('p');
    gSub.className = 'bp-card__body';
    gSub.textContent = 'Recipients who can safely receive your red blood cells:';
    const gPills = document.createElement('div');
    gPills.className = 'bp-card__meta';
    info.give.forEach((g) => gPills.appendChild(createBadge(g, 'primary')));
    giveCard.append(gHead, gSub, gPills);

    const recCard = document.createElement('article');
    recCard.className = 'bp-card bp-card--stack';
    const rHead = document.createElement('div');
    rHead.className = 'bp-card__meta';
    rHead.style.justifyContent = 'space-between';
    const rTitle = document.createElement('h3');
    rTitle.className = 'bp-card__title';
    rTitle.style.margin = '0';
    rTitle.textContent = 'Can receive blood from';
    rHead.append(rTitle, createBadge(`${selectedGroup} recipient`, 'info'));
    const rSub = document.createElement('p');
    rSub.className = 'bp-card__body';
    rSub.textContent = 'Donors whose red blood cells match your group:';
    const rPills = document.createElement('div');
    rPills.className = 'bp-card__meta';
    info.receive.forEach((g) => rPills.appendChild(createBadge(g, 'info')));
    recCard.append(rHead, rSub, rPills);

    resultGrid.append(giveCard, recCard);
  }

  const tabsCard = document.createElement('div');
  tabsCard.className = 'bp-card';
  const tabsTitle = document.createElement('h2');
  tabsTitle.className = 'bp-card__title';
  tabsTitle.textContent = 'Your blood group';
  const tabsSub = document.createElement('p');
  tabsSub.className = 'bp-card__body';
  tabsSub.style.marginBottom = '0.75rem';
  tabsSub.textContent = 'Tap a group to check red blood cell compatibility.';
  const groupTabs = createSegmentedTabs({
    tabs: Object.keys(COMPATIBILITY).map((g) => ({ id: g, label: g })),
    activeId: selectedGroup,
    onChange: (g) => {
      selectedGroup = g;
      renderCompat();
    },
  });
  groupTabs.style.marginBottom = '0';
  tabsCard.append(tabsTitle, tabsSub, groupTabs);

  renderCompat();
  wrap.append(
    tabsCard,
    resultGrid,
    createCallout({
      title: 'Hospitals always run a direct cross-match test before every transfusion.',
      text: 'Red blood cell compatibility shown here is guidance only.',
    })
  );
  return wrap;
}

export function evaluateReadiness(ageRaw, daysRaw) {
  const aStr = String(ageRaw ?? '').trim();
  const dStr = String(daysRaw ?? '').trim();

  if (aStr === '' || dStr === '') {
    return {
      state: 'empty',
      title: 'Enter your details to check readiness',
      text: 'Enter your age (18–65) and days since your last whole blood donation (or 999 if you have never donated).',
      variant: 'info',
    };
  }

  if (!/^-?\d+(\.\d+)?$/.test(aStr) || !/^-?\d+(\.\d+)?$/.test(dStr)) {
    return {
      state: 'invalid',
      title: 'Please enter valid numbers',
      text: 'Use whole numbers for both your age and days since your last whole blood donation.',
      variant: 'warn',
    };
  }

  const age = Number(aStr);
  const days = Number(dStr);

  if (!Number.isInteger(age) || age < 1 || age > 120) {
    return {
      state: 'invalid',
      title: 'Please enter a valid whole-number age',
      text: 'Enter your age as a whole number between 1 and 120 (decimals are not accepted).',
      variant: 'warn',
    };
  }

  if (!Number.isInteger(days) || days < 0) {
    return {
      state: 'invalid',
      title: 'Please enter valid whole days',
      text: 'Enter 0 or more whole days since your last whole blood donation (or 999 if never).',
      variant: 'warn',
    };
  }

  if (age < 18 || age > 65) {
    return {
      state: 'not_eligible',
      title: 'Not eligible yet based on age',
      text: 'Whole blood donors on BloodPulse must be 18–65 years old. Final eligibility is confirmed by hospital screening.',
      variant: 'warn',
    };
  }

  if (days < 90) {
    const remaining = 90 - days;
    return {
      state: 'not_eligible',
      title: `Wait ${remaining} more ${remaining === 1 ? 'day' : 'days'} before donating`,
      text: 'Keep at least 90 days between whole blood donations. Final eligibility is confirmed by hospital screening.',
      variant: 'warn',
    };
  }

  return {
    state: 'eligible',
    title: 'You meet the age & 90-day interval check',
    text: 'Final eligibility is always confirmed by hospital screening on the day of donation.',
    variant: 'info',
  };
}

export function buildReadinessBlock() {
  const card = document.createElement('div');
  card.className = 'bp-card';

  const title = document.createElement('h2');
  title.className = 'bp-card__title';
  title.textContent = 'Am I ready today?';
  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.style.marginBottom = '1rem';
  sub.textContent = 'Quick self-check based on donor age (18–65) and the 90-day whole blood interval.';

  const formGrid = document.createElement('div');
  formGrid.className = 'bp-grid-2';

  // Empty initial values with text/numeric input so invalid/decimal values can be validated cleanly
  const ageField = createField({
    id: 'bp-ready-age',
    label: 'Your age (years)',
    type: 'text',
    placeholder: 'e.g. 24',
  });
  ageField.input.setAttribute('inputmode', 'numeric');

  const daysField = createField({
    id: 'bp-ready-days',
    label: 'Days since last whole blood donation',
    type: 'text',
    placeholder: 'e.g. 90 (or 999 if never)',
  });
  daysField.input.setAttribute('inputmode', 'numeric');
  formGrid.append(ageField.el, daysField.el);

  const out = document.createElement('div');
  out.style.marginTop = '1rem';
  out.setAttribute('aria-live', 'polite');

  function update() {
    const res = evaluateReadiness(ageField.input.value, daysField.input.value);
    out.innerHTML = '';
    out.appendChild(createCallout({ title: res.title, text: res.text, variant: res.variant }));
  }

  ageField.input.addEventListener('input', update);
  daysField.input.addEventListener('input', update);
  update();

  card.append(title, sub, formGrid, out);
  return card;
}

export function renderHealthSubView(container, viewId, navigateTo) {
  if (viewId === 'ai-analysis') {
    const banner = document.createElement('div');
    banner.className = 'bp-soft-banner';
    const bText = document.createElement('div');
    const bH = document.createElement('h2');
    bH.className = 'bp-card__title';
    bH.textContent = 'AI Blood Report Reader';
    const bP = document.createElement('p');
    bP.className = 'bp-card__body';
    bP.textContent = 'Available in the BloodPulse Web App. No files are uploaded on this website.';
    bText.append(bH, bP);
    banner.append(
      bText,
      createButton({ label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true })
    );

    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    grid.style.marginTop = '1.5rem';
    grid.append(
      createRichCard({
        title: 'How PulseAI works',
        body: 'Inside the BloodPulse Web App, you can share a CBC report (Hemoglobin, WBC, Platelets) to get plain-language explanations and save your history privately.',
        actions: [{ label: 'Preview guidance', variant: 'secondary', href: './pulseai.html' }],
      }),
      createRichCard({
        title: 'Private & guidance only',
        body: 'Reports are processed only inside your BloodPulse account, never on this marketing website. PulseAI does not provide a medical diagnosis.',
        actions: [{ label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }],
      })
    );

    container.append(banner, grid);
    return;
  }

  if (viewId === 'calculators') {
    const readyBlock = buildReadinessBlock();
    const linksSec = createSection('More health tools');
    const grid = document.createElement('div');
    grid.className = 'bp-grid-2';
    grid.append(
      createRichCard({
        title: 'Compatibility',
        body: 'See who you can give red blood cells to and receive from across all 8 ABO/Rh blood groups.',
        actions: [{ label: 'Check match', variant: 'primary', onClick: () => navigateTo('compatibility') }],
      }),
      createRichCard({
        title: 'Recovery & Aftercare',
        body: 'What your body rebuilds after donating, plus the 90-day whole blood rest window.',
        actions: [{ label: 'View timeline', variant: 'secondary', onClick: () => navigateTo('recovery-aftercare') }],
      })
    );
    linksSec.appendChild(grid);
    container.append(readyBlock, linksSec);
    return;
  }

  if (viewId === 'compatibility') {
    container.appendChild(buildCompatibilityBlock());
    return;
  }

  if (viewId === 'accessories') {
    const banner = document.createElement('div');
    banner.className = 'bp-soft-banner';
    const bText = document.createElement('div');
    const bH = document.createElement('h2');
    bH.className = 'bp-card__title';
    bH.textContent = 'BloodPulse Donor Kit';
    const bP = document.createElement('p');
    bP.className = 'bp-card__body';
    bP.textContent = 'Gear & kits for regular donors and blood clubs.';
    bText.append(bH, bP);
    banner.append(bText, createBadge('Coming soon', 'primary'));

    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    grid.style.marginTop = '1.5rem';
    grid.append(
      createRichCard({
        title: 'Donor ID Card & Lanyard',
        body: 'BloodPulse donor ID card concept for regular voluntary donors.',
        badges: [{ text: 'Coming soon' }],
      }),
      createRichCard({
        title: 'Hydration & Recovery Pack',
        body: 'Water bottle, oral rehydration pack, and iron-rich snack guide.',
        badges: [{ text: 'Coming soon' }],
      }),
      createRichCard({
        title: 'Campus Club Drive Kit',
        body: 'Banners, donor badges, and screening checklists for student clubs.',
        badges: [{ text: 'Coming soon' }],
      })
    );
    container.append(banner, grid);
    return;
  }

  if (viewId === 'blood-science') {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    grid.append(
      createRichCard({
        title: 'Plasma',
        body: 'Straw-colored liquid that carries water, nutrients, hormones, and clotting proteins across the body.',
        badges: [{ text: '~55%', variant: 'primary' }],
      }),
      createRichCard({
        title: 'Red Blood Cells',
        body: 'Carry oxygen from your lungs to every organ using hemoglobin. Essential for thalassemia care.',
        badges: [{ text: '~44%', variant: 'primary' }],
      }),
      createRichCard({
        title: 'White Cells & Platelets',
        body: 'Fight infection and seal bleeding. Platelets help support recovery during dengue.',
        badges: [{ text: '~1%', variant: 'primary' }],
      })
    );

    const loopCard = document.createElement('div');
    loopCard.className = 'bp-card';
    loopCard.style.marginTop = '1.5rem';
    const split = document.createElement('div');
    split.className = 'bp-grid-2';
    split.style.alignItems = 'center';

    const left = document.createElement('div');
    left.append(createBadge('Circulation loop', 'primary'));
    const lh = document.createElement('h2');
    lh.className = 'bp-section__title';
    lh.style.marginTop = '0.75rem';
    lh.textContent = 'How your blood travels';
    const lp = document.createElement('p');
    lp.className = 'bp-section__sub';
    lp.textContent = 'Your heart pumps oxygen-rich blood through arteries to your organs, then veins return low-oxygen blood back to the heart and lungs in a continuous loop.';
    left.append(lh, lp);

    const right = document.createElement('div');
    right.innerHTML = `
      <svg class="bp-circ-diagram" viewBox="0 0 420 260" role="img" aria-label="Blood circulation loop from Heart to Lungs to Arteries to Organs to Veins and back to Heart">
        <defs>
          <marker id="bp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--primary)"/>
          </marker>
        </defs>
        <path d="M250 38 H332 Q348 38 348 54 V78" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M348 122 V168" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M294 202 H262" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M168 202 H138" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M84 176 V54 Q84 38 100 38 H162" fill="none" stroke="var(--maroon)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <rect x="166" y="16" width="84" height="44" rx="12" fill="var(--primary)"/>
        <text x="208" y="43" text-anchor="middle" fill="var(--on-primary)" font-size="14" font-weight="700">Heart</text>
        <rect x="296" y="80" width="104" height="42" rx="12" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5"/>
        <text x="348" y="106" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">Lungs</text>
        <rect x="296" y="180" width="104" height="44" rx="12" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5"/>
        <text x="348" y="207" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">Arteries</text>
        <rect x="170" y="180" width="90" height="44" rx="12" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5"/>
        <text x="215" y="207" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700">Organs</text>
        <rect x="34" y="180" width="100" height="44" rx="12" fill="var(--maroon)"/>
        <text x="84" y="207" text-anchor="middle" fill="var(--on-maroon)" font-size="14" font-weight="700">Veins</text>
        <rect x="44" y="102" width="76" height="24" rx="12" fill="var(--surface-container)" stroke="var(--outline-variant)" stroke-width="1.5"/>
        <text x="82" y="118" text-anchor="middle" fill="var(--heading)" font-size="11" font-weight="700">Low O₂</text>
        <rect x="308" y="138" width="80" height="24" rx="12" fill="var(--primary-container)" stroke="var(--primary)" stroke-width="1.2"/>
        <text x="348" y="154" text-anchor="middle" fill="var(--on-primary-container)" font-size="11" font-weight="700">O₂ rich</text>
      </svg>
    `;
    split.append(left, right);
    loopCard.appendChild(split);
    container.append(grid, loopCard);
    return;
  }

  if (viewId === 'donation-guide') {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    grid.append(
      createCheckListCard({
        badge: 'Stage 1',
        title: 'Before you go',
        items: [
          'Eat a full meal 2–3 hours before',
          'Drink 500 ml of water',
          'Bring a photo ID (NID or student ID)',
        ],
      }),
      createCheckListCard({
        badge: 'Stage 2',
        title: 'During donation',
        items: [
          'Quick hemoglobin & blood pressure check',
          'Collection takes 8–10 minutes (450 ml)',
          'New sterile, single-use needle every time',
        ],
      }),
      createCheckListCard({
        badge: 'Stage 3',
        title: 'Right after',
        items: [
          'Rest for 10–15 minutes with juice or snacks',
          'Keep bandage on for at least 4 hours',
          'Skip heavy exercise for 24 hours',
        ],
      })
    );

    const banner = document.createElement('div');
    banner.className = 'bp-soft-banner';
    banner.style.marginTop = '1.5rem';
    const bText = document.createElement('div');
    const bH = document.createElement('h2');
    bH.className = 'bp-card__title';
    bH.textContent = 'Basic donor eligibility in Bangladesh';
    const bP = document.createElement('p');
    bP.className = 'bp-card__body';
    bP.textContent = 'Age 18–65 years · 90 days between whole blood donations · Weight 45+ kg · Hemoglobin 12.5+ g/dL · Feeling healthy today.';
    bText.append(bH, bP);
    banner.append(
      bText,
      createButton({ label: "Check if I'm ready", variant: 'primary', onClick: () => navigateTo('calculators') })
    );

    container.append(grid, banner);
    return;
  }

  if (viewId === 'resources') {
    const empty = createEmptyState({
      title: 'Resource directory is being added',
      body: 'Labs, blood banks, and apheresis center listings are not yet available. You can browse all 64 districts on the map or check the hospital page.',
      action: { label: 'Open district map', variant: 'primary', href: './district-map.html' },
    });

    const linksGrid = document.createElement('div');
    linksGrid.className = 'bp-grid-2';
    linksGrid.style.marginTop = '1.5rem';
    linksGrid.append(
      createRichCard({
        title: 'District map',
        body: 'Explore all 64 districts and 507 local areas of Bangladesh.',
        actions: [{ label: 'Open district map', variant: 'secondary', href: './district-map.html' }],
      }),
      createRichCard({
        title: 'Hospital & ambulance',
        body: 'Check the directory page for hospital, blood bank, and ambulance updates.',
        actions: [{ label: 'Open directory', variant: 'secondary', href: './hospital.html' }],
      })
    );
    container.append(empty, linksGrid);
    return;
  }

  if (viewId === 'recovery-aftercare') {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    grid.append(
      createRichCard({
        title: 'Plasma volume returns',
        body: 'Your body replaces the liquid part of your blood quickly when you drink extra water and eat salty snacks.',
        badges: [{ text: '24–48 hours', variant: 'primary' }],
      }),
      createRichCard({
        title: 'Red cells rebuild',
        body: 'Your bone marrow produces fresh red blood cells. Iron-rich foods help restore hemoglobin stores.',
        badges: [{ text: '4–8 weeks', variant: 'primary' }],
      }),
      createRichCard({
        title: 'Next whole blood donation',
        body: 'Wait 90 days between whole blood donations.',
        badges: [{ text: '90 days', variant: 'primary' }],
      })
    );

    const row = document.createElement('div');
    row.className = 'bp-grid-2';
    row.style.marginTop = '1.5rem';
    row.append(
      createCheckListCard({
        title: 'Aftercare checklist',
        items: [
          'Drink 500 ml of water right after donating',
          'Keep the bandage on for at least 4 hours',
          'Avoid heavy lifting for the rest of the day',
          'Eat iron-rich meals (spinach, lentils, eggs)',
        ],
      }),
      createRichCard({
        title: 'Track your next eligible date',
        body: 'Check the 90-day whole blood interval here or save your donation history inside the BloodPulse Web App.',
        actions: [
          { label: 'Back to Calculators', variant: 'primary', onClick: () => navigateTo('calculators') },
          { label: 'Open web app', variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true },
        ],
      })
    );

    container.append(grid, row);
  }
}
