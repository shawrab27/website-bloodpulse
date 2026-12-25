import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createRichCard,
  createCallout,
  createField,
} from '../shared/ui.js';

function renderFamilyShield(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(createBreadcrumb('Family shield'));
  const heroSplit = document.createElement('div');
  heroSplit.className = 'bp-hero-split';

  const hero = createPageHero({
    title: 'Family shield',
    lead: "If something happens, your family's number is on your lock screen. Works offline. Your data stays on your device.",
    actions: [createButton({ label: 'Start', variant: 'primary', href: '#builder' })],
  });

  const lockMock = document.createElement('div');
  lockMock.className = 'bp-card bp-maroon-banner';
  lockMock.style.display = 'grid';
  lockMock.style.gap = '0.5rem';
  lockMock.append(
    createBadge('Lock screen preview', 'primary'),
    (() => {
      const h = document.createElement('h2');
      h.className = 'bp-card__title';
      h.textContent = 'Emergency Contact · O+';
      return h;
    })(),
    (() => {
      const p = document.createElement('p');
      p.className = 'bp-card__body';
      p.textContent = 'Anyone who finds you can see your blood group and who to call, without unlocking your phone.';
      return p;
    })()
  );

  heroSplit.append(hero.el, lockMock);
  heroBand.appendChild(heroSplit);
  main.appendChild(heroBand);

  const stepsSec = createSection('How it works');
  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'bp-grid-3';
  stepsGrid.append(
    createRichCard({
      title: '1. Add family and blood groups',
      body: 'Enter your blood group and 2 call-first emergency contacts.',
      badges: [{ text: 'Step 1' }],
    }),
    createRichCard({
      title: '2. Get your lock screen & wallet card',
      body: 'Download an offline emergency wallet card PNG or print it.',
      badges: [{ text: 'Step 2' }],
    }),
    createRichCard({
      title: '3. Set it on your phone',
      body: 'Set as lock screen wallpaper or keep beside your NID.',
      badges: [{ text: 'Step 3' }],
    })
  );
  stepsSec.appendChild(stepsGrid);
  main.appendChild(stepsSec);

  // Interactive Builder
  const builderSec = createSection('Emergency wallet card builder', 'Data stays in your browser only — never uploaded.');
  builderSec.id = 'builder';

  const state = {
    name: 'Your Name',
    bloodGroup: 'O+',
    c1Label: 'Mother',
    c1Phone: '01XXXXXXXXX',
    c2Label: 'Father',
    c2Phone: '01XXXXXXXXX',
  };

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';

  const formCard = document.createElement('div');
  formCard.className = 'bp-card';
  formCard.style.display = 'grid';
  formCard.style.gap = '0.75rem';

  const nameF = createField({ id: 'bp-fs-name', label: 'Your name', placeholder: 'Enter your full name', value: state.name });
  const grpF = createField({
    id: 'bp-fs-grp',
    label: 'Blood group',
    type: 'select',
    options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    value: state.bloodGroup,
  });
  const c1LabelF = createField({ id: 'bp-fs-c1l', label: 'Call first (relation)', value: state.c1Label });
  const c1PhoneF = createField({ id: 'bp-fs-c1p', label: 'Call first (phone)', value: state.c1Phone });
  const c2LabelF = createField({ id: 'bp-fs-c2l', label: 'Call second (relation)', value: state.c2Label });
  const c2PhoneF = createField({ id: 'bp-fs-c2p', label: 'Call second (phone)', value: state.c2Phone });

  formCard.append(nameF.el, grpF.el, c1LabelF.el, c1PhoneF.el, c2LabelF.el, c2PhoneF.el);

  const previewCol = document.createElement('div');
  previewCol.className = 'bp-card';
  previewCol.style.display = 'grid';
  previewCol.style.gap = '1rem';
  previewCol.style.alignContent = 'start';

  const cardPreview = document.createElement('div');
  cardPreview.style.padding = '1.25rem';
  cardPreview.style.borderRadius = 'var(--radius-lg)';
  cardPreview.style.border = '2px solid var(--primary)';
  cardPreview.style.background = 'var(--surface-container-low)';
  cardPreview.style.display = 'grid';
  cardPreview.style.gap = '0.75rem';

  function updatePreview() {
    cardPreview.innerHTML = '';
    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';
    head.style.gap = '0.5rem';

    const brand = document.createElement('strong');
    brand.textContent = 'BloodPulse · Family Shield';
    head.append(brand, createBadge('In emergency call', 'primary'));

    const mid = document.createElement('div');
    mid.style.display = 'flex';
    mid.style.justifyContent = 'space-between';
    mid.style.alignItems = 'center';
    mid.style.gap = '0.5rem';

    const personName = document.createElement('div');
    personName.style.fontSize = '1.25rem';
    personName.style.fontWeight = '800';
    personName.style.color = 'var(--heading)';
    personName.textContent = state.name || 'Your Name';

    const grpBadge = createBadge(state.bloodGroup, 'primary');
    grpBadge.style.fontSize = '1.125rem';
    mid.append(personName, grpBadge);

    const contacts = document.createElement('div');
    contacts.className = 'bp-grid-2';
    const c1 = document.createElement('div');
    c1.innerHTML = `<small>Call first · ${state.c1Label}</small><br><strong>${state.c1Phone}</strong>`;
    const c2 = document.createElement('div');
    c2.innerHTML = `<small>Call second · ${state.c2Label}</small><br><strong>${state.c2Phone}</strong>`;
    contacts.append(c1, c2);

    cardPreview.append(head, mid, contacts);
  }

  function downloadCard() {
    const canvas = document.createElement('canvas');
    canvas.width = 1020;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--bg').trim() || '#FFF8F7';
    const primary = styles.getPropertyValue('--primary').trim() || '#C30121';
    const maroon = styles.getPropertyValue('--maroon').trim() || '#4A1A22';
    const heading = styles.getPropertyValue('--heading').trim() || '#1F1A1A';
    const neutral = styles.getPropertyValue('--neutral-text').trim() || '#514345';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1020, 640);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, 988, 608);

    ctx.fillStyle = maroon;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('BloodPulse · Family Shield (In emergency call)', 56, 96);

    ctx.fillStyle = heading;
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText(state.name || 'Your Name', 56, 210);

    ctx.fillStyle = primary;
    ctx.font = 'bold 72px sans-serif';
    ctx.fillText(state.bloodGroup, 820, 215);

    ctx.fillStyle = heading;
    ctx.font = '30px sans-serif';
    ctx.fillText(`Call first (${state.c1Label}): ${state.c1Phone}`, 56, 360);
    ctx.fillText(`Call second (${state.c2Label}): ${state.c2Phone}`, 56, 430);
    ctx.fillStyle = neutral;
    ctx.font = '26px sans-serif';
    ctx.fillText('Keep this card in your wallet beside your NID.', 56, 540);

    const a = document.createElement('a');
    a.download = 'bloodpulse-family-shield.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  [
    [nameF.input, 'name'],
    [grpF.input, 'bloodGroup'],
    [c1LabelF.input, 'c1Label'],
    [c1PhoneF.input, 'c1Phone'],
    [c2LabelF.input, 'c2Label'],
    [c2PhoneF.input, 'c2Phone'],
  ].forEach(([el, key]) => {
    el.addEventListener('input', () => {
      state[key] = el.value;
      updatePreview();
    });
  });

  const actions = document.createElement('div');
  actions.className = 'bp-hero__actions';
  actions.append(
    createButton({ label: 'Download card', variant: 'primary', onClick: downloadCard }),
    createButton({ label: 'Print', variant: 'secondary', onClick: () => window.print() })
  );

  updatePreview();
  previewCol.append(cardPreview, actions);
  layout.append(formCard, previewCol);
  builderSec.appendChild(layout);
  main.appendChild(builderSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Offline privacy',
      text: 'Works offline. Nothing entered here is sent to any server.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderFamilyShield });
