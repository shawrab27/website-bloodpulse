import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import {
  createBreadcrumb,
  createSection,
  createCallout,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

const TEMPLATES = {
  urgent: { label: 'Urgent', bg: '#C30121', fg: '#FFFFFF', pillBg: '#4A1A22', pillFg: '#FFFFFF', barBg: '#1F1A1A' },
  clean: { label: 'Clean', bg: '#FFFFFF', fg: '#1F1A1A', pillBg: '#FFEDEB', pillFg: '#68000C', barBg: '#C30121' },
  photo: { label: 'Photo', bg: '#2B1619', fg: '#FFFFFF', pillBg: '#C30121', pillFg: '#FFFFFF', barBg: '#140B0D' },
  hope: { label: 'Hope', bg: '#F7D6DA', fg: '#4A1A22', pillBg: '#C30121', pillFg: '#FFFFFF', barBg: '#4A1A22' },
};

const ACCENT_COLORS = [
  { id: 'crimson', label: 'Crimson', hex: '#C30121' },
  { id: 'maroon', label: 'Maroon', hex: '#4A1A22' },
  { id: 'deep', label: 'Deep Red', hex: '#8E0016' },
];

const RATIOS = {
  '1:1': { w: 1080, h: 1080, aspect: '1 / 1' },
  '4:5': { w: 1080, h: 1350, aspect: '4 / 5' },
  '9:16': { w: 1080, h: 1920, aspect: '9 / 16' },
};

function renderPoster(main) {
  main.appendChild(createBreadcrumb('Make a poster'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Make a poster',
      lead: 'Create and share a clear blood request poster in seconds.',
    }).el
  );
  main.appendChild(heroBand);

  const state = {
    template: 'urgent',
    ratio: '1:1',
    tab: 'design',
    accent: '#C30121',
    showDrop: true,
    showBags: true,
    showNote: true,
    photoDataUrl: '',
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
  previewCol.style.alignContent = 'start';

  const posterBox = document.createElement('div');
  posterBox.style.width = '100%';
  posterBox.style.maxWidth = '28rem';
  posterBox.style.borderRadius = 'var(--radius-lg)';
  posterBox.style.overflow = 'hidden';
  posterBox.style.border = '1px solid var(--outline-variant)';
  posterBox.style.display = 'flex';
  posterBox.style.flexDirection = 'column';
  posterBox.style.justifyContent = 'space-between';
  posterBox.style.position = 'relative';

  function drawPreview() {
    const th = TEMPLATES[state.template];
    const r = RATIOS[state.ratio];
    posterBox.style.aspectRatio = r.aspect;
    posterBox.style.background =
      state.template === 'photo' && state.photoDataUrl
        ? `linear-gradient(rgba(20,11,13,0.68), rgba(20,11,13,0.78)), url(${state.photoDataUrl}) center/cover`
        : state.template === 'urgent'
          ? state.accent
          : th.bg;
    posterBox.style.color = th.fg;
    posterBox.innerHTML = '';

    const top = document.createElement('div');
    top.style.padding = '1.25rem';
    top.style.display = 'flex';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'center';
    top.style.gap = '0.5rem';

    const brandWrap = document.createElement('div');
    brandWrap.style.display = 'inline-flex';
    brandWrap.style.alignItems = 'center';
    brandWrap.style.gap = '0.5rem';
    const logo = document.createElement('img');
    logo.src = logoUrl;
    logo.alt = 'BloodPulse';
    logo.width = 24;
    logo.height = 24;
    logo.style.borderRadius = '6px';
    logo.style.background = '#FFFFFF';
    logo.style.padding = '2px';
    const brand = document.createElement('strong');
    brand.textContent = 'BloodPulse';
    brandWrap.append(logo, brand);

    const tag = document.createElement('span');
    tag.textContent = 'Blood needed today';
    tag.style.padding = '0.25rem 0.75rem';
    tag.style.borderRadius = '9999px';
    tag.style.fontSize = '0.8125rem';
    tag.style.fontWeight = '700';
    tag.style.background = th.pillBg;
    tag.style.color = th.pillFg;
    top.append(brandWrap, tag);

    const mid = document.createElement('div');
    mid.style.padding = '0 1.25rem';
    mid.style.display = 'grid';
    mid.style.gap = '0.625rem';

    const heroRow = document.createElement('div');
    heroRow.style.display = 'flex';
    heroRow.style.alignItems = 'center';
    heroRow.style.gap = '1rem';

    if (state.showDrop) {
      const drop = document.createElement('div');
      drop.style.width = '4.5rem';
      drop.style.height = '5.5rem';
      drop.style.flexShrink = '0';
      drop.innerHTML = `<svg viewBox="0 0 64 80" width="72" height="88" style="width:100%;height:100%;display:block;" aria-hidden="true">
        <path d="M32 4C32 4 8 31 8 50a24 24 0 0 0 48 0C56 31 32 4 32 4z" fill="#FFFFFF" stroke="${state.accent}" stroke-width="3"/>
        <text x="32" y="57" text-anchor="middle" font-size="22" font-weight="800" fill="${state.accent}">${state.bloodGroup}</text>
      </svg>`;
      heroRow.appendChild(drop);
    }

    const headCol = document.createElement('div');
    if (state.showBags) {
      const bags = document.createElement('span');
      bags.textContent = state.bags;
      bags.style.display = 'inline-block';
      bags.style.padding = '0.1875rem 0.625rem';
      bags.style.borderRadius = '9999px';
      bags.style.fontSize = '0.8125rem';
      bags.style.fontWeight = '700';
      bags.style.background = th.pillBg;
      bags.style.color = th.pillFg;
      bags.style.marginBottom = '0.375rem';
      headCol.appendChild(bags);
    }

    const headline = document.createElement('div');
    headline.style.fontSize = '1.5rem';
    headline.style.fontWeight = '800';
    headline.style.lineHeight = '1.15';
    headline.textContent = state.showDrop ? 'URGENT BLOOD NEEDED' : `${state.bloodGroup} URGENT BLOOD NEEDED`;
    headCol.appendChild(headline);
    heroRow.appendChild(headCol);

    const details = document.createElement('div');
    details.style.display = 'grid';
    details.style.gap = '0.25rem';
    details.style.fontSize = '0.9375rem';
    const hosp = document.createElement('div');
    hosp.textContent = `Hospital: ${state.hospital}`;
    const time = document.createElement('div');
    time.textContent = `When: ${state.time}`;
    details.append(hosp, time);

    if (state.showNote) {
      const note = document.createElement('div');
      note.style.fontSize = '0.875rem';
      note.style.opacity = '0.9';
      note.textContent = state.note;
      details.appendChild(note);
    }

    mid.append(heroRow, details);

    const bar = document.createElement('div');
    bar.style.padding = '0.875rem 1.25rem';
    bar.style.background = th.barBg;
    bar.style.color = '#FFFFFF';
    bar.style.textAlign = 'center';
    bar.style.fontWeight = '800';
    bar.style.fontSize = '1.125rem';
    bar.textContent = `Call: ${state.phone}`;

    posterBox.append(top, mid, bar);
  }

  function downloadPng() {
    const th = TEMPLATES[state.template];
    const r = RATIOS[state.ratio];
    const canvas = document.createElement('canvas');
    canvas.width = r.w;
    canvas.height = r.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = state.template === 'urgent' ? state.accent : th.bg;
    ctx.fillRect(0, 0, r.w, r.h);

    ctx.fillStyle = th.fg;
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('BloodPulse — Blood Needed Today', 72, 110);

    ctx.font = 'bold 150px sans-serif';
    ctx.fillText(state.bloodGroup, 72, 310);

    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('URGENT BLOOD NEEDED', 72, 420);

    ctx.font = '38px sans-serif';
    if (state.showBags) ctx.fillText(state.bags, 72, 505);
    ctx.fillText(`Hospital: ${state.hospital}`, 72, 575);
    ctx.fillText(`When: ${state.time}`, 72, 645);
    if (state.showNote) ctx.fillText(state.note, 72, 725);

    ctx.fillStyle = th.barBg;
    ctx.fillRect(0, r.h - 160, r.w, 160);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Call: ${state.phone}`, r.w / 2, r.h - 65);

    const link = document.createElement('a');
    link.download = `bloodpulse-poster-${state.bloodGroup}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  previewCol.appendChild(posterBox);

  // Right: Single Editor Panel
  const ctrlCol = document.createElement('div');
  ctrlCol.className = 'bp-card';
  ctrlCol.style.display = 'grid';
  ctrlCol.style.gap = '1rem';
  ctrlCol.style.alignContent = 'start';

  const panelBody = document.createElement('div');
  panelBody.style.display = 'grid';
  panelBody.style.gap = '0.875rem';

  function renderPanel() {
    panelBody.innerHTML = '';
    if (state.tab === 'design') {
      const tplLabel = document.createElement('div');
      tplLabel.className = 'bp-field__label';
      tplLabel.textContent = 'Templates';

      const thumbGrid = document.createElement('div');
      thumbGrid.className = 'bp-grid-2';

      Object.entries(TEMPLATES).forEach(([key, tpl]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bp-card';
        btn.style.padding = '0.625rem';
        btn.style.cursor = 'pointer';
        btn.style.textAlign = 'left';
        btn.style.borderColor = state.template === key ? 'var(--primary)' : 'var(--outline-variant)';
        btn.style.borderWidth = state.template === key ? '2px' : '1px';

        const swatch = document.createElement('div');
        swatch.style.height = '4rem';
        swatch.style.borderRadius = 'var(--radius-sm)';
        swatch.style.background = key === 'urgent' ? state.accent : tpl.bg;
        swatch.style.color = tpl.fg;
        swatch.style.padding = '0.5rem';
        swatch.style.fontSize = '0.75rem';
        swatch.style.fontWeight = '700';
        swatch.style.border = '1px solid var(--outline-variant)';
        swatch.textContent = `${state.bloodGroup} · ${tpl.label}`;

        const lbl = document.createElement('div');
        lbl.style.marginTop = '0.375rem';
        lbl.style.fontWeight = '700';
        lbl.style.color = state.template === key ? 'var(--primary-text)' : 'var(--heading)';
        lbl.textContent = tpl.label;

        btn.append(swatch, lbl);
        btn.addEventListener('click', () => {
          state.template = key;
          drawPreview();
          renderPanel();
        });
        thumbGrid.appendChild(btn);
      });

      panelBody.append(tplLabel, thumbGrid);

      if (state.template === 'photo') {
        const fileWrap = document.createElement('div');
        fileWrap.className = 'bp-field';
        const fileLbl = document.createElement('label');
        fileLbl.className = 'bp-field__label';
        fileLbl.htmlFor = 'bp-poster-photo';
        fileLbl.textContent = 'Choose photo (stays in browser, never uploaded)';
        const fileIn = document.createElement('input');
        fileIn.id = 'bp-poster-photo';
        fileIn.type = 'file';
        fileIn.accept = 'image/*';
        fileIn.className = 'bp-input';
        fileIn.addEventListener('change', () => {
          const f = fileIn.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            state.photoDataUrl = String(reader.result || '');
            drawPreview();
          };
          reader.readAsDataURL(f);
        });
        fileWrap.append(fileLbl, fileIn);
        panelBody.appendChild(fileWrap);
      }
    } else if (state.tab === 'elements') {
      [
        ['showDrop', 'Show blood drop badge'],
        ['showBags', 'Show bags needed pill'],
        ['showNote', 'Show voluntary donation note'],
      ].forEach(([key, text]) => {
        const row = document.createElement('label');
        row.className = 'bp-card';
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.gap = '0.75rem';
        row.style.cursor = 'pointer';
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = state[key];
        cb.addEventListener('change', () => {
          state[key] = cb.checked;
          drawPreview();
        });
        row.append(cb, document.createTextNode(text));
        panelBody.appendChild(row);
      });
    } else if (state.tab === 'text') {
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
    } else {
      const colorLbl = document.createElement('div');
      colorLbl.className = 'bp-field__label';
      colorLbl.textContent = 'Accent color';
      const colorRow = document.createElement('div');
      colorRow.className = 'bp-seg-tabs';
      ACCENT_COLORS.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-seg-tab${state.accent === c.hex ? ' is-active' : ''}`;
        b.textContent = c.label;
        b.addEventListener('click', () => {
          state.accent = c.hex;
          drawPreview();
          renderPanel();
        });
        colorRow.appendChild(b);
      });
      panelBody.append(colorLbl, colorRow);
    }
  }

  const ctrlTabs = createSegmentedTabs({
    tabs: [
      { id: 'design', label: 'Design' },
      { id: 'elements', label: 'Elements' },
      { id: 'text', label: 'Text' },
      { id: 'color', label: 'Color' },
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

  const shareBtn = createButton({
    label: 'Share',
    variant: 'secondary',
    onClick: async () => {
      const msg = `${state.bloodGroup} Blood Needed (${state.bags}) — ${state.hospital}, ${state.time}. Call: ${state.phone}. ${state.note}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: 'BloodPulse Blood Request', text: msg });
          return;
        } catch {
          // Fallback to clipboard
        }
      }
      await navigator.clipboard?.writeText(msg).catch(() => {});
      shareBtn.textContent = 'Copied';
    },
  });
  shareBtn.innerHTML = `<span style="width:1.125rem;height:1.125rem;margin-right:0.375rem;display:inline-flex">${ICONS.share}</span><span>Share</span>`;

  const dlBtn = createButton({ label: 'Download', variant: 'primary', onClick: downloadPng });
  dlBtn.innerHTML = `<span style="width:1.125rem;height:1.125rem;margin-right:0.375rem;display:inline-flex">${ICONS.download}</span><span>Download</span>`;

  const actionRow = document.createElement('div');
  actionRow.className = 'bp-hero__actions';
  actionRow.append(dlBtn, shareBtn);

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
