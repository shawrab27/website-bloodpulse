import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createCallout,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

const THEMES = {
  urgent: { bg: '#C30121', fg: '#FFFFFF', pillBg: '#4A1A22', pillFg: '#FFFFFF', barBg: '#1F1A1A' },
  clean: { bg: '#FFFFFF', fg: '#1F1A1A', pillBg: '#FFEDEB', pillFg: '#68000C', barBg: '#C30121' },
  hope: { bg: '#4A1A22', fg: '#FDF3F3', pillBg: '#C30121', pillFg: '#FFFFFF', barBg: '#140B0D' },
};

const RATIOS = {
  '1:1': { w: 1080, h: 1080, aspect: '1 / 1' },
  '4:5': { w: 1080, h: 1350, aspect: '4 / 5' },
  '9:16': { w: 1080, h: 1920, aspect: '9 / 16' },
};

function renderPoster(main) {
  main.appendChild(createBreadcrumb('Make a poster'));

  const hero = createPageHero({
    title: 'Make a poster',
    lead: 'Create and download a clear blood request poster in seconds.',
  });
  main.appendChild(hero.el);

  const state = {
    template: 'urgent',
    ratio: '1:1',
    tab: 'design',
    bloodGroup: 'B+',
    bags: '2 bags needed',
    hospital: 'Hospital name & ward',
    time: 'Today, as soon as possible',
    phone: '01XXXXXXXXX',
    note: 'Voluntary donation only. No advance money.',
  };

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';

  // Left: Preview
  const previewCol = document.createElement('div');
  previewCol.className = 'bp-card';
  previewCol.style.display = 'grid';
  previewCol.style.gap = '1rem';
  previewCol.style.justifyItems = 'center';

  const posterBox = document.createElement('div');
  posterBox.style.width = '100%';
  posterBox.style.maxWidth = '28rem';
  posterBox.style.borderRadius = 'var(--radius-lg)';
  posterBox.style.overflow = 'hidden';
  posterBox.style.border = '1px solid var(--outline-variant)';
  posterBox.style.display = 'flex';
  posterBox.style.flexDirection = 'column';
  posterBox.style.justifyContent = 'space-between';

  function drawPreview() {
    const th = THEMES[state.template];
    const r = RATIOS[state.ratio];
    posterBox.style.aspectRatio = r.aspect;
    posterBox.style.background = th.bg;
    posterBox.style.color = th.fg;

    posterBox.innerHTML = '';

    const top = document.createElement('div');
    top.style.padding = '1.25rem';
    top.style.display = 'flex';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'center';
    top.style.gap = '0.5rem';

    const brand = document.createElement('strong');
    brand.textContent = 'BloodPulse';
    const tag = document.createElement('span');
    tag.textContent = 'Blood needed';
    tag.style.padding = '0.25rem 0.75rem';
    tag.style.borderRadius = '9999px';
    tag.style.fontSize = '0.8125rem';
    tag.style.fontWeight = '700';
    tag.style.background = th.pillBg;
    tag.style.color = th.pillFg;
    top.append(brand, tag);

    const mid = document.createElement('div');
    mid.style.padding = '0 1.25rem';
    mid.style.display = 'grid';
    mid.style.gap = '0.5rem';

    const grp = document.createElement('div');
    grp.style.fontSize = '3rem';
    grp.style.fontWeight = '800';
    grp.style.lineHeight = '1';
    grp.textContent = state.bloodGroup;

    const headline = document.createElement('div');
    headline.style.fontSize = '1.5rem';
    headline.style.fontWeight = '800';
    headline.style.lineHeight = '1.15';
    headline.textContent = 'URGENT BLOOD NEEDED';

    const bags = document.createElement('div');
    bags.style.fontWeight = '700';
    bags.textContent = state.bags;

    const hosp = document.createElement('div');
    hosp.textContent = `Hospital: ${state.hospital}`;

    const time = document.createElement('div');
    time.textContent = `When: ${state.time}`;

    const note = document.createElement('div');
    note.style.fontSize = '0.875rem';
    note.style.opacity = '0.9';
    note.textContent = state.note;

    mid.append(grp, headline, bags, hosp, time, note);

    const bar = document.createElement('div');
    bar.style.padding = '0.875rem 1.25rem';
    bar.style.background = th.barBg;
    bar.style.color = '#FFFFFF';
    bar.style.textAlign = 'center';
    bar.style.fontWeight = '800';
    bar.style.fontSize = '1.125rem';
    bar.textContent = `Contact: ${state.phone}`;

    posterBox.append(top, mid, bar);
  }

  function downloadPng() {
    const th = THEMES[state.template];
    const r = RATIOS[state.ratio];
    const canvas = document.createElement('canvas');
    canvas.width = r.w;
    canvas.height = r.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = th.bg;
    ctx.fillRect(0, 0, r.w, r.h);

    ctx.fillStyle = th.fg;
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('BloodPulse — Blood Needed', 72, 110);

    ctx.font = 'bold 160px sans-serif';
    ctx.fillText(state.bloodGroup, 72, 320);

    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('URGENT BLOOD NEEDED', 72, 430);

    ctx.font = '38px sans-serif';
    ctx.fillText(state.bags, 72, 520);
    ctx.fillText(`Hospital: ${state.hospital}`, 72, 590);
    ctx.fillText(`When: ${state.time}`, 72, 660);
    ctx.fillText(state.note, 72, 740);

    ctx.fillStyle = th.barBg;
    ctx.fillRect(0, r.h - 160, r.w, 160);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Contact: ${state.phone}`, r.w / 2, r.h - 65);

    const link = document.createElement('a');
    link.download = `bloodpulse-poster-${state.bloodGroup}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  const ratioTabs = createSegmentedTabs({
    tabs: [
      { id: '1:1', label: '1:1' },
      { id: '4:5', label: '4:5' },
      { id: '9:16', label: '9:16' },
    ],
    activeId: state.ratio,
    onChange: (id) => {
      state.ratio = id;
      drawPreview();
    },
  });

  previewCol.append(posterBox);

  // Right: Controls
  const ctrlCol = document.createElement('div');
  ctrlCol.className = 'bp-card';
  ctrlCol.style.display = 'grid';
  ctrlCol.style.gap = '1rem';
  ctrlCol.style.alignContent = 'start';

  const panelBody = document.createElement('div');
  panelBody.style.display = 'grid';
  panelBody.style.gap = '0.75rem';

  function renderPanel() {
    panelBody.innerHTML = '';
    if (state.tab === 'design') {
      const tplTabs = createSegmentedTabs({
        tabs: [
          { id: 'urgent', label: 'Urgent' },
          { id: 'clean', label: 'Clean' },
          { id: 'hope', label: 'Hope' },
        ],
        activeId: state.template,
        onChange: (id) => {
          state.template = id;
          drawPreview();
        },
      });
      panelBody.appendChild(tplTabs);
    } else {
      const grp = createField({
        id: 'bp-poster-group',
        label: 'Blood group',
        type: 'select',
        options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        value: state.bloodGroup,
      });
      grp.input.addEventListener('change', () => {
        state.bloodGroup = grp.input.value;
        drawPreview();
      });

      const bags = createField({ id: 'bp-poster-bags', label: 'Bags needed', value: state.bags });
      bags.input.addEventListener('input', () => {
        state.bags = bags.input.value;
        drawPreview();
      });

      const hosp = createField({ id: 'bp-poster-hosp', label: 'Hospital / Location', value: state.hospital });
      hosp.input.addEventListener('input', () => {
        state.hospital = hosp.input.value;
        drawPreview();
      });

      const time = createField({ id: 'bp-poster-time', label: 'When needed', value: state.time });
      time.input.addEventListener('input', () => {
        state.time = time.input.value;
        drawPreview();
      });

      const phone = createField({ id: 'bp-poster-phone', label: 'Contact phone', value: state.phone });
      phone.input.addEventListener('input', () => {
        state.phone = phone.input.value;
        drawPreview();
      });

      panelBody.append(grp.el, bags.el, hosp.el, time.el, phone.el);
    }
  }

  const ctrlTabs = createSegmentedTabs({
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'text', label: 'Text & Details' },
    ],
    activeId: state.tab,
    onChange: (id) => {
      state.tab = id;
      renderPanel();
    },
  });

  const ratioLabel = document.createElement('div');
  ratioLabel.className = 'bp-field__label';
  ratioLabel.textContent = 'Canvas ratio';

  const actionRow = document.createElement('div');
  actionRow.className = 'bp-hero__actions';
  const copyBtn = createButton({
    label: 'Copy text',
    variant: 'secondary',
    onClick: () => {
      const msg = `${state.bloodGroup} Blood Needed (${state.bags}) — ${state.hospital}, ${state.time}. Contact: ${state.phone}. ${state.note}`;
      navigator.clipboard?.writeText(msg).catch(() => {});
      copyBtn.textContent = 'Copied';
    },
  });
  actionRow.append(createButton({ label: 'Download PNG', variant: 'primary', onClick: downloadPng }), copyBtn);

  drawPreview();
  renderPanel();
  ctrlCol.append(ctrlTabs, panelBody, ratioLabel, ratioTabs, actionRow);

  layout.append(previewCol, ctrlCol);
  main.appendChild(layout);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Safe sharing reminder',
      text: 'All donations on BloodPulse are strictly voluntary and free. Never pay advance money for blood.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderPoster });
