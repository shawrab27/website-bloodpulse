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
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb('Make a poster'),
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
    hospital: 'Dhaka Medical College',
    time: 'Today, 6:00 PM',
    phone: '01XXXXXXXXX',
    note: 'Emergency ward · Voluntary donation only.',
  };

  // ONE bordered editor container
  const editorShell = document.createElement('div');
  editorShell.className = 'bp-card';
  editorShell.style.padding = '1.5rem';

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';
  layout.style.alignItems = 'stretch';

  // Left: Preview column
  const previewCol = document.createElement('div');
  previewCol.style.display = 'flex';
  previewCol.style.flexDirection = 'column';
  previewCol.style.alignItems = 'center';
  previewCol.style.justifyContent = 'center';
  previewCol.style.padding = '1rem';
  previewCol.style.borderRadius = 'var(--radius-md)';
  previewCol.style.background = 'var(--surface-container-low)';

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

  function iconLine(svg, text) {
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.gap = '0.5rem';
    row.style.fontSize = '0.9375rem';
    const ic = document.createElement('span');
    ic.style.width = '1rem';
    ic.style.height = '1rem';
    ic.style.flexShrink = '0';
    ic.style.display = 'inline-flex';
    ic.innerHTML = svg;
    const t = document.createElement('span');
    t.textContent = text;
    row.append(ic, t);
    return row;
  }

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

    // Large watermark drop
    const watermark = document.createElement('div');
    watermark.setAttribute('aria-hidden', 'true');
    watermark.style.position = 'absolute';
    watermark.style.right = '-1.5rem';
    watermark.style.top = '18%';
    watermark.style.width = '11rem';
    watermark.style.height = '13.5rem';
    watermark.style.opacity = '0.12';
    watermark.style.pointerEvents = 'none';
    watermark.innerHTML = `<svg viewBox="0 0 64 80" width="176" height="216" style="width:100%;height:100%;display:block;"><path d="M32 4C32 4 8 31 8 50a24 24 0 0 0 48 0C56 31 32 4 32 4z" fill="currentColor"/></svg>`;
    posterBox.appendChild(watermark);

    const top = document.createElement('div');
    top.style.padding = '1.25rem';
    top.style.display = 'flex';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'center';
    top.style.gap = '0.5rem';
    top.style.position = 'relative';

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
    mid.style.gap = '0.75rem';
    mid.style.position = 'relative';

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
    details.style.gap = '0.375rem';
    details.append(iconLine(ICONS.hospitalPlus, state.hospital), iconLine(ICONS.clock, state.time));
    if (state.showNote) details.appendChild(iconLine(ICONS.info, state.note));

    mid.append(heroRow, details);

    const bar = document.createElement('div');
    bar.style.padding = '0.875rem 1.25rem';
    bar.style.background = th.barBg;
    bar.style.color = '#FFFFFF';
    bar.style.display = 'flex';
    bar.style.alignItems = 'center';
    bar.style.justifyContent = 'center';
    bar.style.gap = '0.5rem';
    bar.style.fontWeight = '800';
    bar.style.fontSize = '1.125rem';
    bar.style.position = 'relative';
    bar.innerHTML = `<span style="width:1.125rem;height:1.125rem;display:inline-flex">${ICONS.phone}</span><span>${state.phone}</span>`;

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
    ctx.fillText('BloodPulse — Blood needed today', 72, 110);

    ctx.font = 'bold 150px sans-serif';
    ctx.fillText(state.bloodGroup, 72, 310);

    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('URGENT BLOOD NEEDED', 72, 420);

    ctx.font = '38px sans-serif';
    if (state.showBags) ctx.fillText(state.bags, 72, 505);
    ctx.fillText(state.hospital, 72, 575);
    ctx.fillText(state.time, 72, 645);
    if (state.showNote) ctx.fillText(state.note, 72, 725);

    ctx.fillStyle = th.barBg;
    ctx.fillRect(0, r.h - 160, r.w, 160);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.phone, r.w / 2, r.h - 65);

    const link = document.createElement('a');
    link.download = `bloodpulse-poster-${state.bloodGroup}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  previewCol.appendChild(posterBox);

  // Right: Controls column with Download/Share pinned at bottom
  const ctrlCol = document.createElement('div');
  ctrlCol.style.display = 'flex';
  ctrlCol.style.flexDirection = 'column';
  ctrlCol.style.justifyContent = 'space-between';
  ctrlCol.style.gap = '1rem';

  const ctrlTop = document.createElement('div');
  ctrlTop.style.display = 'grid';
  ctrlTop.style.gap = '1rem';

  const panelBody = document.createElement('div');
  panelBody.style.display = 'grid';
  panelBody.style.gap = '0.875rem';

  function createMiniThumb(key, tpl) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.padding = '0';
    btn.style.border = 'none';
    btn.style.background = 'transparent';
    btn.style.cursor = 'pointer';
    btn.style.textAlign = 'left';
    btn.style.display = 'grid';
    btn.style.gap = '0.375rem';

    const mini = document.createElement('div');
    mini.style.borderRadius = 'var(--radius-md)';
    mini.style.overflow = 'hidden';
    mini.style.border = state.template === key ? '2px solid var(--primary)' : '1px solid var(--outline-variant)';
    mini.style.background = key === 'urgent' ? state.accent : tpl.bg;
    mini.style.color = tpl.fg;
    mini.style.display = 'grid';
    mini.style.gap = '0.25rem';

    const mTop = document.createElement('div');
    mTop.style.padding = '0.375rem 0.5rem 0';
    mTop.style.display = 'flex';
    mTop.style.justifyContent = 'space-between';
    mTop.style.fontSize = '0.625rem';
    mTop.style.fontWeight = '700';
    mTop.innerHTML = `<span>BloodPulse</span><span>Today</span>`;

    const mMid = document.createElement('div');
    mMid.style.padding = '0.25rem 0.5rem';
    mMid.style.display = 'flex';
    mMid.style.alignItems = 'center';
    mMid.style.gap = '0.375rem';
    mMid.innerHTML = `
      <span style="display:inline-flex;align-items:center;justify-content:center;width:1.5rem;height:1.5rem;border-radius:9999px;background:#fff;color:${state.accent};font-size:0.625rem;font-weight:800;flex-shrink:0">${state.bloodGroup}</span>
      <span style="font-size:0.625rem;font-weight:800;line-height:1.1">URGENT<br>BLOOD</span>
    `;

    const mBar = document.createElement('div');
    mBar.style.padding = '0.25rem 0.5rem';
    mBar.style.background = tpl.barBg;
    mBar.style.color = '#FFFFFF';
    mBar.style.fontSize = '0.5625rem';
    mBar.style.fontWeight = '700';
    mBar.style.textAlign = 'center';
    mBar.textContent = '01XXXXXXXXX';

    mini.append(mTop, mMid, mBar);

    const lbl = document.createElement('span');
    lbl.style.fontWeight = '700';
    lbl.style.fontSize = '0.875rem';
    lbl.style.color = state.template === key ? 'var(--primary-text)' : 'var(--heading)';
    lbl.textContent = tpl.label;

    btn.append(mini, lbl);
    return btn;
  }

  function renderPanel() {
    panelBody.innerHTML = '';
    if (state.tab === 'design') {
      const tplLabel = document.createElement('div');
      tplLabel.className = 'bp-field__label';
      tplLabel.textContent = 'Templates';

      const thumbGrid = document.createElement('div');
      thumbGrid.className = 'bp-grid-2';

      Object.entries(TEMPLATES).forEach(([key, tpl]) => {
        const btn = createMiniThumb(key, tpl);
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
        fileLbl.textContent = 'Choose photo (stays in your browser)';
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
        ['showNote', 'Show emergency ward note'],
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

  // Underlined tab bar
  const tabNav = document.createElement('div');
  tabNav.className = 'bp-underline-tabs';
  tabNav.setAttribute('role', 'tablist');
  const tabDefs = [
    { id: 'design', label: 'Design' },
    { id: 'elements', label: 'Elements' },
    { id: 'text', label: 'Text' },
    { id: 'color', label: 'Color' },
  ];
  const tabBtns = tabDefs.map((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.role = 'tab';
    b.className = `bp-underline-tab${t.id === state.tab ? ' is-active' : ''}`;
    b.textContent = t.label;
    b.addEventListener('click', () => {
      state.tab = t.id;
      tabBtns.forEach((el, i) => el.classList.toggle('is-active', tabDefs[i].id === state.tab));
      renderPanel();
    });
    tabNav.appendChild(b);
    return b;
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

  ctrlTop.append(tabNav, panelBody, ratioLabel, ratioTabs);

  // Pinned bottom actions
  const ctrlBottom = document.createElement('div');
  ctrlBottom.style.display = 'grid';
  ctrlBottom.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  ctrlBottom.style.gap = '0.75rem';
  ctrlBottom.style.paddingTop = '1rem';
  ctrlBottom.style.borderTop = '1px solid var(--outline-variant)';

  const dlBtn = createButton({ label: 'Download', variant: 'primary', onClick: downloadPng });
  dlBtn.innerHTML = `<span style="width:1.125rem;height:1.125rem;margin-right:0.375rem;display:inline-flex">${ICONS.download}</span><span>Download</span>`;

  const shareBtn = createButton({
    label: 'Share',
    variant: 'secondary',
    onClick: async () => {
      const msg = `${state.bloodGroup} Blood Needed (${state.bags}) — ${state.hospital}, ${state.time}. Call: ${state.phone}.`;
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

  ctrlBottom.append(dlBtn, shareBtn);

  drawPreview();
  renderPanel();
  ctrlCol.append(ctrlTop, ctrlBottom);

  layout.append(previewCol, ctrlCol);
  editorShell.appendChild(layout);
  main.appendChild(editorShell);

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
