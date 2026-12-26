import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import {
  triggerCanvasDownload,
  fitCanvasText,
  wrapCanvasText,
  drawRoundedRect,
} from '../shared/downloadCanvas.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createRichCard,
  createCallout,
  createField,
} from '../shared/ui.js';

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

function renderFamilyShield(main) {
  const lang = getLang();
  const fontFamily = lang === 'bn' ? '"Anek Bangla", sans-serif' : '"Anek Latin", "Inter", sans-serif';

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(createBreadcrumb(t('fsTitle'), { label: t('commonHome'), href: ROUTES.home }));
  const heroSplit = document.createElement('div');
  heroSplit.className = 'bp-hero-split';

  const hero = createPageHero({
    title: t('fsTitle'),
    lead: t('fsLead'),
    actions: [createButton({ label: t('fsStart'), variant: 'primary', href: '#builder' })],
  });

  const lockMock = document.createElement('div');
  lockMock.className = 'bp-card bp-maroon-banner';
  lockMock.style.display = 'grid';
  lockMock.style.gap = '0.5rem';
  const lmTitle = document.createElement('h2');
  lmTitle.className = 'bp-card__title';
  lmTitle.textContent = `${t('fsPreviewTitle')} · O+`;
  const lmBody = document.createElement('p');
  lmBody.className = 'bp-card__body';
  lmBody.textContent = t('fsPreviewBody');
  lockMock.append(createBadge(t('fsPreviewBadge'), 'primary'), lmTitle, lmBody);

  heroSplit.append(hero.el, lockMock);
  heroBand.appendChild(heroSplit);
  main.appendChild(heroBand);

  const stepsSec = createSection(t('fsHowHead'));
  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'bp-grid-3';
  stepsGrid.append(
    createRichCard({ title: t('fsS1Title'), body: t('fsS1Body'), badges: [{ text: t('fsS1Badge') }] }),
    createRichCard({ title: t('fsS2Title'), body: t('fsS2Body'), badges: [{ text: t('fsS2Badge') }] }),
    createRichCard({ title: t('fsS3Title'), body: t('fsS3Body'), badges: [{ text: t('fsS3Badge') }] })
  );
  stepsSec.appendChild(stepsGrid);
  main.appendChild(stepsSec);

  // Interactive Builder
  const builderSec = createSection(t('fsBuilderHead'), t('fsBuilderSub'));
  builderSec.id = 'builder';

  const state = {
    name: t('fsDefaultName'),
    bloodGroup: 'O+',
    c1Label: t('fsDefaultC1'),
    c1Phone: t('fsDefaultPhone'),
    c2Label: t('fsDefaultC2'),
    c2Phone: t('fsDefaultPhone'),
    members: [], // optional, up to 4 family members (local only)
  };

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';

  const formCard = document.createElement('div');
  formCard.className = 'bp-card';
  formCard.style.display = 'grid';
  formCard.style.gap = '0.75rem';

  const nameF = createField({ id: 'bp-fs-name', label: t('fsNameLabel'), placeholder: t('fsNamePh'), value: state.name });
  const grpF = createField({
    id: 'bp-fs-grp',
    label: t('postGroupLabel'),
    type: 'select',
    options: GROUPS,
    value: state.bloodGroup,
  });
  const c1LabelF = createField({ id: 'bp-fs-c1l', label: t('fsC1Rel'), value: state.c1Label });
  const c1PhoneF = createField({ id: 'bp-fs-c1p', label: t('fsC1Phone'), value: state.c1Phone });
  const c2LabelF = createField({ id: 'bp-fs-c2l', label: t('fsC2Rel'), value: state.c2Label });
  const c2PhoneF = createField({ id: 'bp-fs-c2p', label: t('fsC2Phone'), value: state.c2Phone });

  const famHead = document.createElement('div');
  famHead.style.display = 'flex';
  famHead.style.flexWrap = 'wrap';
  famHead.style.justifyContent = 'space-between';
  famHead.style.alignItems = 'center';
  famHead.style.gap = '0.5rem';
  famHead.style.marginTop = '0.25rem';
  const famTitle = document.createElement('span');
  famTitle.className = 'bp-field__label';
  famTitle.style.margin = '0';
  famTitle.textContent = t('fsFamilyHead');
  const addFamBtn = createButton({ label: `+ ${t('fsAddMember')}`, variant: 'secondary' });
  addFamBtn.style.minHeight = '2.25rem';
  addFamBtn.style.padding = '0 0.75rem';
  addFamBtn.style.fontSize = '0.8125rem';
  addFamBtn.style.whiteSpace = 'nowrap';
  famHead.append(famTitle, addFamBtn);

  const famList = document.createElement('div');
  famList.style.display = 'grid';
  famList.style.gap = '0.5rem';

  function renderFamilyInputs() {
    famList.innerHTML = '';
    addFamBtn.disabled = state.members.length >= 4;
    state.members.forEach((m, idx) => {
      const row = document.createElement('div');
      row.style.display = 'grid';
      row.style.gridTemplateColumns = 'minmax(0, 1fr) 5rem auto';
      row.style.gap = '0.5rem';
      row.style.alignItems = 'center';

      const nIn = document.createElement('input');
      nIn.type = 'text';
      nIn.className = 'bp-input';
      nIn.placeholder = t('fsMemberNamePh');
      nIn.value = m.name;
      nIn.addEventListener('input', () => { state.members[idx].name = nIn.value; updatePreview(); });

      const gSel = document.createElement('select');
      gSel.className = 'bp-input';
      GROUPS.forEach((g) => {
        const o = document.createElement('option');
        o.value = g;
        o.textContent = g;
        gSel.appendChild(o);
      });
      gSel.value = m.group;
      gSel.addEventListener('change', () => { state.members[idx].group = gSel.value; updatePreview(); });

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'bp-btn bp-btn--secondary bp-btn--sm';
      rmBtn.textContent = '×';
      rmBtn.setAttribute('aria-label', t('fsRemove'));
      rmBtn.addEventListener('click', () => {
        state.members.splice(idx, 1);
        renderFamilyInputs();
        updatePreview();
      });

      row.append(nIn, gSel, rmBtn);
      famList.appendChild(row);
    });
  }

  addFamBtn.addEventListener('click', () => {
    if (state.members.length >= 4) return;
    state.members.push({ name: '', group: 'O+' });
    renderFamilyInputs();
    updatePreview();
  });

  formCard.append(nameF.el, grpF.el, c1LabelF.el, c1PhoneF.el, c2LabelF.el, c2PhoneF.el, famHead, famList);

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

  function makeContactCell(caption, phone) {
    const cell = document.createElement('div');
    const sm = document.createElement('small');
    sm.style.display = 'block';
    sm.style.color = 'var(--neutral-text)';
    sm.textContent = caption;
    const st = document.createElement('strong');
    st.style.color = 'var(--heading)';
    st.style.wordBreak = 'break-word';
    st.textContent = phone;
    cell.append(sm, st);
    return cell;
  }

  function updatePreview() {
    cardPreview.innerHTML = '';
    const head = document.createElement('div');
    head.style.display = 'flex';
    head.style.justifyContent = 'space-between';
    head.style.alignItems = 'center';
    head.style.flexWrap = 'wrap';
    head.style.gap = '0.5rem';

    const brand = document.createElement('strong');
    brand.textContent = t('fsCardBrand');
    head.append(brand, createBadge(t('fsCardBadge'), 'primary'));

    const mid = document.createElement('div');
    mid.style.display = 'flex';
    mid.style.justifyContent = 'space-between';
    mid.style.alignItems = 'center';
    mid.style.gap = '0.5rem';

    const personName = document.createElement('div');
    personName.style.fontSize = '1.25rem';
    personName.style.fontWeight = '800';
    personName.style.color = 'var(--heading)';
    personName.style.wordBreak = 'break-word';
    personName.textContent = state.name || t('fsDefaultName');

    const grpBadge = createBadge(state.bloodGroup, 'primary');
    grpBadge.style.fontSize = '1.125rem';
    grpBadge.style.flexShrink = '0';
    mid.append(personName, grpBadge);

    // Safe DOM construction (NO innerHTML interpolation!)
    const contacts = document.createElement('div');
    contacts.className = 'bp-grid-2';
    contacts.append(
      makeContactCell(`${t('fsCallFirst')} · ${state.c1Label}`, state.c1Phone),
      makeContactCell(`${t('fsCallSecond')} · ${state.c2Label}`, state.c2Phone)
    );

    cardPreview.append(head, mid, contacts);

    const activeMembers = state.members.filter((m) => m.name.trim());
    if (activeMembers.length > 0) {
      const famRow = document.createElement('div');
      famRow.style.display = 'flex';
      famRow.style.flexWrap = 'wrap';
      famRow.style.gap = '0.375rem';
      famRow.style.paddingTop = '0.5rem';
      famRow.style.borderTop = '1px solid var(--outline-variant)';
      activeMembers.forEach((m) => {
        famRow.appendChild(createBadge(`${m.name.trim()} (${m.group})`, 'default'));
      });
      cardPreview.appendChild(famRow);
    }
  }

  const statusMsg = document.createElement('p');
  statusMsg.id = 'bp-fs-status';
  statusMsg.className = 'bp-card__body';
  statusMsg.style.margin = '0';
  statusMsg.style.fontSize = '0.875rem';
  statusMsg.setAttribute('aria-live', 'polite');

  async function downloadCard() {
    const canvas = document.createElement('canvas');
    canvas.width = 1020;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFF8F7';
    ctx.fillRect(0, 0, 1020, 640);
    ctx.strokeStyle = '#C30121';
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, 988, 608);

    ctx.fillStyle = '#4A1A22';
    ctx.font = `700 32px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, `${t('fsCardBrand')} (${t('fsCardBadge')})`, 900), 56, 96);

    ctx.fillStyle = '#1F1A1A';
    const cNameText = state.name || t('fsDefaultName');
    ctx.font = `800 48px ${fontFamily}`;
    let cNameLines = wrapCanvasText(ctx, cNameText, 720, 2);
    if (cNameLines.length > 1) {
      ctx.font = `800 40px ${fontFamily}`;
      cNameLines = wrapCanvasText(ctx, cNameText, 720, 2);
    }
    cNameLines.forEach((ln, idx) => {
      ctx.fillText(ln, 56, (cNameLines.length > 1 ? 182 : 210) + idx * 48);
    });

    drawRoundedRect(ctx, 816, 152, 148, 86, 43);
    ctx.fillStyle = '#C30121';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 46px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.bloodGroup, 890, 196);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#1F1A1A';
    ctx.font = `600 30px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, `${t('fsCallFirst')} (${state.c1Label}): ${state.c1Phone}`, 908), 56, 330);
    ctx.fillText(fitCanvasText(ctx, `${t('fsCallSecond')} (${state.c2Label}): ${state.c2Phone}`, 908), 56, 398);

    const activeMembers = state.members.filter((m) => m.name.trim());
    if (activeMembers.length > 0) {
      ctx.fillStyle = '#4A1A22';
      ctx.font = `600 24px ${fontFamily}`;
      const list = activeMembers.map((m) => `${m.name.trim()} (${m.group})`).join(' · ');
      ctx.fillText(fitCanvasText(ctx, list, 908), 56, 468);
    }

    ctx.fillStyle = '#514345';
    ctx.font = `400 26px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, t('fsCardNote'), 908), 56, 560);

    await triggerCanvasDownload(canvas, 'bloodpulse-family-shield-card.png');
    statusMsg.textContent = t('fsSavedCard');
  }

  async function downloadWallpaper() {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep dark maroon lock-screen background with top space clear for phone clock
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#140B0D');
    grad.addColorStop(0.55, '#2A0D14');
    grad.addColorStop(1, '#140B0D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Emergency strip card in lower half (never hidden behind lock-screen clock)
    const cx = 72;
    const cw = W - 144;
    const cy = 960;
    const activeMembers = state.members.filter((m) => m.name.trim());
    const ch = activeMembers.length > 0 ? 740 : 620;

    drawRoundedRect(ctx, cx, cy, cw, ch, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#C30121';
    ctx.stroke();

    ctx.fillStyle = '#C30121';
    ctx.font = `800 32px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, `${t('fsCardBrand')} · ${t('fsCardBadge')}`, cw - 96), cx + 48, cy + 84);

    ctx.fillStyle = '#1F1A1A';
    const wNameText = state.name || t('fsDefaultName');
    ctx.font = `800 54px ${fontFamily}`;
    let wNameLines = wrapCanvasText(ctx, wNameText, cw - 280, 2);
    if (wNameLines.length > 1) {
      ctx.font = `800 44px ${fontFamily}`;
      wNameLines = wrapCanvasText(ctx, wNameText, cw - 280, 2);
    }
    wNameLines.forEach((ln, idx) => {
      ctx.fillText(ln, cx + 48, cy + (wNameLines.length > 1 ? 156 : 178) + idx * 52);
    });

    drawRoundedRect(ctx, cx + cw - 208, cy + 118, 160, 88, 44);
    ctx.fillStyle = '#C30121';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 46px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.bloodGroup, cx + cw - 128, cy + 163);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#4A1A22';
    ctx.font = `700 30px ${fontFamily}`;
    ctx.fillText(`${t('fsCallFirst')} · ${state.c1Label}`, cx + 48, cy + 286);
    ctx.fillStyle = '#1F1A1A';
    ctx.font = `800 48px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, state.c1Phone, cw - 96), cx + 48, cy + 346);

    ctx.fillStyle = '#4A1A22';
    ctx.font = `700 30px ${fontFamily}`;
    ctx.fillText(`${t('fsCallSecond')} · ${state.c2Label}`, cx + 48, cy + 440);
    ctx.fillStyle = '#1F1A1A';
    ctx.font = `800 48px ${fontFamily}`;
    ctx.fillText(fitCanvasText(ctx, state.c2Phone, cw - 96), cx + 48, cy + 500);

    if (activeMembers.length > 0) {
      ctx.fillStyle = '#514345';
      ctx.font = `600 26px ${fontFamily}`;
      const list = activeMembers.map((m) => `${m.name.trim()} (${m.group})`).join(' · ');
      const mLines = wrapCanvasText(ctx, list, cw - 96, 2);
      mLines.forEach((ln, idx) => ctx.fillText(ln, cx + 48, cy + 600 + idx * 38));
    }

    ctx.fillStyle = '#514345';
    ctx.font = `600 26px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText(t('fsPrivTitle'), W / 2, H - 100);

    await triggerCanvasDownload(canvas, 'bloodpulse-family-shield-wallpaper-1080x1920.png');
    statusMsg.textContent = t('fsSavedWall');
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
  actions.style.display = 'grid';
  actions.style.gap = '0.625rem';
  actions.append(
    createButton({ label: t('fsDlWallpaper'), variant: 'primary', onClick: downloadWallpaper }),
    createButton({ label: t('fsDlCard'), variant: 'secondary', onClick: downloadCard }),
    createButton({ label: t('fsPrint'), variant: 'secondary', onClick: () => window.print() })
  );

  renderFamilyInputs();
  updatePreview();
  previewCol.append(cardPreview, actions, statusMsg);
  layout.append(formCard, previewCol);
  builderSec.appendChild(layout);
  main.appendChild(builderSec);

  // 2-minute phone setup guide (matching r07)
  const setupSec = createSection(t('fsSetupHead'));
  const setupGrid = document.createElement('div');
  setupGrid.className = 'bp-grid-2';
  [
    [t('fsAndroidTitle'), [t('fsAndroid1'), t('fsAndroid2'), t('fsAndroid3')]],
    [t('fsIosTitle'), [t('fsIos1'), t('fsIos2'), t('fsIos3')]],
  ].forEach(([title, items]) => {
    const c = document.createElement('article');
    c.className = 'bp-card bp-card--stack';
    const h = document.createElement('h3');
    h.className = 'bp-card__title';
    h.textContent = title;
    const ol = document.createElement('ol');
    ol.className = 'bp-list';
    items.forEach((tx) => {
      const li = document.createElement('li');
      li.textContent = tx;
      ol.appendChild(li);
    });
    c.append(h, ol);
    setupGrid.appendChild(c);
  });
  setupSec.appendChild(setupGrid);
  main.appendChild(setupSec);

  const noteSec = createSection('');
  noteSec.appendChild(createCallout({ title: t('fsPrivTitle'), text: t('fsPrivBody') }));
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderFamilyShield });
