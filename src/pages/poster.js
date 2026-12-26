import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang, t } from '../shared/i18n.js';
import {
  canvasToPngBlob,
  triggerCanvasDownload,
  loadImage,
  fitCanvasText,
  wrapCanvasText,
  drawDropPath,
  drawRoundedRect,
} from '../shared/downloadCanvas.js';
import {
  createBreadcrumb,
  createSection,
  createCallout,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

const TEMPLATES = {
  urgent: { labelKey: 'postTplUrgent', bg: '#C30121', fg: '#FFFFFF', pillBg: '#4A1A22', pillFg: '#FFFFFF', barBg: '#1F1A1A' },
  clean: { labelKey: 'postTplClean', bg: '#FFFFFF', fg: '#1F1A1A', pillBg: '#FFEDEB', pillFg: '#68000C', barBg: '#C30121' },
  photo: { labelKey: 'postTplPhoto', bg: '#2B1619', fg: '#FFFFFF', pillBg: '#C30121', pillFg: '#FFFFFF', barBg: '#140B0D' },
  hope: { labelKey: 'postTplHope', bg: '#F7D6DA', fg: '#4A1A22', pillBg: '#C30121', pillFg: '#FFFFFF', barBg: '#4A1A22' },
};

const ACCENT_COLORS = [
  { id: 'crimson', labelKey: 'postColorCrimson', hex: '#C30121' },
  { id: 'maroon', labelKey: 'postColorMaroon', hex: '#4A1A22' },
  { id: 'deep', labelKey: 'postColorDeep', hex: '#8E0016' },
];

const RATIOS = {
  '1:1': { w: 1080, h: 1080, aspect: '1 / 1' },
  '4:5': { w: 1080, h: 1350, aspect: '4 / 5' },
  '9:16': { w: 1080, h: 1920, aspect: '9 / 16' },
};

const SVG_NS = 'http://www.w3.org/2000/svg';

function makeBtnContent(iconSvg, labelText) {
  const frag = document.createDocumentFragment();
  const ic = document.createElement('span');
  ic.style.width = '1.125rem';
  ic.style.height = '1.125rem';
  ic.style.marginRight = '0.375rem';
  ic.style.display = 'inline-flex';
  ic.innerHTML = iconSvg;
  const tx = document.createElement('span');
  tx.textContent = labelText;
  frag.append(ic, tx);
  return { frag, textEl: tx };
}

function renderPoster(main) {
  const lang = getLang();
  const fontFamily = lang === 'bn' ? '"Anek Bangla", sans-serif' : '"Anek Latin", "Inter", sans-serif';

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('postTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('postTitle'),
      lead: t('postLead'),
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
    bags: t('postDefaultBags'),
    hospital: t('postDefaultHosp'),
    time: t('postDefaultTime'),
    phone: t('postDefaultPhone'),
    note: t('postDefaultNote'),
  };

  const editorShell = document.createElement('div');
  editorShell.className = 'bp-card';
  editorShell.style.padding = '1.25rem';

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';
  layout.style.alignItems = 'stretch';

  // Left: Preview column (with ratio selector right beneath preview matching r06)
  const previewCol = document.createElement('div');
  previewCol.style.display = 'flex';
  previewCol.style.flexDirection = 'column';
  previewCol.style.alignItems = 'center';
  previewCol.style.justifyContent = 'center';
  previewCol.style.gap = '0.875rem';
  previewCol.style.padding = '1rem';
  previewCol.style.borderRadius = 'var(--radius-md)';
  previewCol.style.background = 'var(--surface-container-low)';

  const posterBox = document.createElement('div');
  posterBox.style.width = '100%';
  posterBox.style.maxWidth = '28rem';
  posterBox.style.minHeight = 'fit-content';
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
    row.style.alignItems = 'flex-start';
    row.style.gap = '0.5rem';
    row.style.fontSize = '0.9375rem';
    row.style.lineHeight = '1.35';
    const ic = document.createElement('span');
    ic.style.width = '1rem';
    ic.style.height = '1rem';
    ic.style.marginTop = '0.125rem';
    ic.style.flexShrink = '0';
    ic.style.display = 'inline-flex';
    ic.innerHTML = svg;
    const tx = document.createElement('span');
    tx.style.wordBreak = 'break-word';
    tx.textContent = text;
    row.append(ic, tx);
    return row;
  }

  function createSafeDropBadge(groupText, accentHex) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 64 80');
    svg.setAttribute('width', '72');
    svg.setAttribute('height', '88');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.style.display = 'block';
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M32 4C32 4 8 31 8 50a24 24 0 0 0 48 0C56 31 32 4 32 4z');
    path.setAttribute('fill', '#FFFFFF');
    path.setAttribute('stroke', accentHex);
    path.setAttribute('stroke-width', '3');
    const txt = document.createElementNS(SVG_NS, 'text');
    txt.setAttribute('x', '32');
    txt.setAttribute('y', '57');
    txt.setAttribute('text-anchor', 'middle');
    txt.setAttribute('font-size', '22');
    txt.setAttribute('font-weight', '800');
    txt.setAttribute('fill', accentHex);
    txt.textContent = groupText;
    svg.append(path, txt);
    return svg;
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
    top.style.padding = '1rem';
    top.style.display = 'flex';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'center';
    top.style.flexWrap = 'wrap';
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
    tag.textContent = t('postNeedToday');
    tag.style.padding = '0.25rem 0.625rem';
    tag.style.borderRadius = '9999px';
    tag.style.fontSize = '0.75rem';
    tag.style.fontWeight = '700';
    tag.style.background = th.pillBg;
    tag.style.color = th.pillFg;
    tag.style.whiteSpace = 'nowrap';
    top.append(brandWrap, tag);

    const mid = document.createElement('div');
    mid.style.padding = '0 1rem';
    mid.style.display = 'grid';
    mid.style.gap = '0.625rem';
    mid.style.position = 'relative';

    const heroRow = document.createElement('div');
    heroRow.style.display = 'flex';
    heroRow.style.alignItems = 'center';
    heroRow.style.gap = '0.875rem';

    if (state.showDrop) {
      const drop = document.createElement('div');
      drop.style.width = '4.25rem';
      drop.style.height = '5.25rem';
      drop.style.flexShrink = '0';
      drop.appendChild(createSafeDropBadge(state.bloodGroup, state.accent));
      heroRow.appendChild(drop);
    }

    const headCol = document.createElement('div');
    headCol.style.minWidth = '0';
    if (state.showBags) {
      const bags = document.createElement('span');
      bags.textContent = state.bags;
      bags.style.display = 'inline-block';
      bags.style.padding = '0.1875rem 0.625rem';
      bags.style.borderRadius = '9999px';
      bags.style.fontSize = '0.75rem';
      bags.style.fontWeight = '700';
      bags.style.background = th.pillBg;
      bags.style.color = th.pillFg;
      bags.style.marginBottom = '0.375rem';
      headCol.appendChild(bags);
    }

    const headline = document.createElement('div');
    headline.style.fontSize = 'clamp(1.125rem, 3vw, 1.5rem)';
    headline.style.fontWeight = '800';
    headline.style.lineHeight = '1.15';
    headline.textContent = state.showDrop ? t('postUrgentHead') : `${state.bloodGroup} ${t('postUrgentHead')}`;
    headCol.appendChild(headline);
    heroRow.appendChild(headCol);

    const details = document.createElement('div');
    details.style.display = 'grid';
    details.style.gap = '0.375rem';
    details.append(iconLine(ICONS.hospitalPlus, state.hospital), iconLine(ICONS.clock, state.time));
    if (state.showNote && state.note.trim()) details.appendChild(iconLine(ICONS.info, state.note));

    mid.append(heroRow, details);

    // Safe DOM construction (NO innerHTML interpolation for user phone!)
    const bar = document.createElement('div');
    bar.style.padding = '0.875rem 1rem';
    bar.style.background = th.barBg;
    bar.style.color = '#FFFFFF';
    bar.style.display = 'flex';
    bar.style.alignItems = 'center';
    bar.style.justifyContent = 'center';
    bar.style.gap = '0.5rem';
    bar.style.fontWeight = '800';
    bar.style.fontSize = '1.125rem';
    bar.style.position = 'relative';
    const phIc = document.createElement('span');
    phIc.style.width = '1.125rem';
    phIc.style.height = '1.125rem';
    phIc.style.display = 'inline-flex';
    phIc.innerHTML = ICONS.phone;
    const phTx = document.createElement('span');
    phTx.textContent = state.phone;
    bar.append(phIc, phTx);

    posterBox.append(top, mid, bar);
  }

  async function renderPosterCanvas() {
    const th = TEMPLATES[state.template];
    const r = RATIOS[state.ratio];
    const canvas = document.createElement('canvas');
    canvas.width = r.w;
    canvas.height = r.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background (custom photo when Photo template + uploaded image)
    ctx.fillStyle = state.template === 'urgent' ? state.accent : th.bg;
    ctx.fillRect(0, 0, r.w, r.h);

    if (state.template === 'photo' && state.photoDataUrl) {
      const bgImg = await loadImage(state.photoDataUrl);
      if (bgImg) {
        const scale = Math.max(r.w / bgImg.width, r.h / bgImg.height);
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.drawImage(bgImg, (r.w - dw) / 2, (r.h - dh) / 2, dw, dh);
        const grad = ctx.createLinearGradient(0, 0, 0, r.h);
        grad.addColorStop(0, 'rgba(20,11,13,0.68)');
        grad.addColorStop(1, 'rgba(20,11,13,0.82)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, r.w, r.h);
      }
    }

    // Watermark blood drop
    ctx.save();
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = th.fg;
    drawDropPath(ctx, r.w - 170, r.h * 0.44, 6.2);
    ctx.fill();
    ctx.restore();

    const pad = 72;
    const logoImg = await loadImage(logoUrl);
    if (logoImg) {
      drawRoundedRect(ctx, pad, pad - 6, 62, 62, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.drawImage(logoImg, pad + 6, pad, 50, 50);
    }

    ctx.fillStyle = th.fg;
    ctx.font = `800 40px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.fillText('BloodPulse', pad + 82, pad + 26);

    // Top-right "Blood needed today" pill
    const pillText = t('postNeedToday');
    ctx.font = `700 30px ${fontFamily}`;
    const pW = Math.min(420, ctx.measureText(pillText).width + 52);
    const pX = r.w - pad - pW;
    drawRoundedRect(ctx, pX, pad - 4, pW, 56, 28);
    ctx.fillStyle = th.pillBg;
    ctx.fill();
    ctx.fillStyle = th.pillFg;
    ctx.textAlign = 'center';
    ctx.fillText(fitCanvasText(ctx, pillText, pW - 28), pX + pW / 2, pad + 25);
    ctx.textAlign = 'left';

    // Center block
    const barH = 160;
    const centerY = r.h * 0.44;
    let textX = pad;

    if (state.showDrop) {
      const dropCx = pad + 110;
      const dropCy = centerY - 60;
      drawDropPath(ctx, dropCx, dropCy, 3.8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = state.accent;
      ctx.stroke();

      ctx.fillStyle = state.accent;
      ctx.font = `800 76px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.bloodGroup, dropCx, dropCy + 42);
      ctx.textAlign = 'left';
      textX = pad + 255;
    }

    let headY = centerY - 125;
    if (state.showBags && state.bags.trim()) {
      ctx.font = `700 32px ${fontFamily}`;
      const bText = fitCanvasText(ctx, state.bags, r.w - textX - pad - 40);
      const bW = ctx.measureText(bText).width + 48;
      drawRoundedRect(ctx, textX, headY, bW, 54, 27);
      ctx.fillStyle = th.pillBg;
      ctx.fill();
      ctx.fillStyle = th.pillFg;
      ctx.fillText(bText, textX + 24, headY + 28);
      headY += 86;
    }

    ctx.fillStyle = th.fg;
    ctx.font = `800 66px ${fontFamily}`;
    const mainHead = state.showDrop ? t('postUrgentHead') : `${state.bloodGroup} ${t('postUrgentHead')}`;
    const headMaxW = r.w - textX - pad;
    const words = mainHead.split(/\s+/);
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > headMaxW && line) {
        ctx.fillText(line, textX, headY);
        headY += 78;
        line = w;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, textX, headY);

    // Detail lines (wrap up to 2 lines so long hospital names & notes are readable)
    let detY = Math.max(headY + 108, centerY + 104);
    ctx.fillStyle = th.fg;
    ctx.font = `600 36px ${fontFamily}`;
    const maxLineW = r.w - pad * 2;
    const detItems = [
      { text: `✚  ${state.hospital}`, maxLines: 2 },
      { text: `◷  ${state.time}`, maxLines: 1 },
      ...(state.showNote && state.note.trim() ? [{ text: `ℹ  ${state.note}`, maxLines: 2 }] : []),
    ];
    detItems.forEach((item) => {
      const wrapped = wrapCanvasText(ctx, item.text, maxLineW, item.maxLines);
      wrapped.forEach((lineTxt, li) => {
        if (detY < r.h - barH - 42) {
          ctx.fillText(lineTxt, pad, detY);
          detY += li < wrapped.length - 1 ? 46 : 62;
        }
      });
    });

    // Bottom contact bar
    ctx.fillStyle = th.barBg;
    ctx.fillRect(0, r.h - barH, r.w, barH);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 58px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitCanvasText(ctx, `☎  ${state.phone}`, r.w - 96), r.w / 2, r.h - barH / 2);

    return canvas;
  }

  const statusNote = document.createElement('p');
  statusNote.id = 'bp-poster-status';
  statusNote.className = 'bp-card__body';
  statusNote.style.margin = '0';
  statusNote.style.fontSize = '0.875rem';
  statusNote.style.textAlign = 'center';
  statusNote.setAttribute('aria-live', 'polite');

  async function downloadPng() {
    const canvas = await renderPosterCanvas();
    if (!canvas) return;
    await triggerCanvasDownload(canvas, `bloodpulse-poster-${state.bloodGroup}.png`);
    statusNote.textContent = t('postSavedMsg');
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
  ratioTabs.style.marginBottom = '0';

  previewCol.append(posterBox, ratioTabs);

  // Right: Controls column
  const ctrlCol = document.createElement('div');
  ctrlCol.style.display = 'flex';
  ctrlCol.style.flexDirection = 'column';
  ctrlCol.style.justifyContent = 'space-between';
  ctrlCol.style.gap = '1rem';
  ctrlCol.style.minWidth = '0';

  const ctrlTop = document.createElement('div');
  ctrlTop.style.display = 'grid';
  ctrlTop.style.gap = '1rem';
  ctrlTop.style.minWidth = '0';

  const panelBody = document.createElement('div');
  panelBody.style.display = 'grid';
  panelBody.style.gap = '0.875rem';
  panelBody.style.minWidth = '0';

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
    btn.style.minWidth = '0';
    btn.style.width = '100%';

    const mini = document.createElement('div');
    mini.style.borderRadius = 'var(--radius-md)';
    mini.style.overflow = 'hidden';
    mini.style.border = state.template === key ? '2px solid var(--primary)' : '1px solid var(--outline-variant)';
    mini.style.background = key === 'urgent' ? state.accent : tpl.bg;
    mini.style.color = tpl.fg;
    mini.style.display = 'grid';
    mini.style.gap = '0.25rem';
    mini.style.minWidth = '0';
    mini.style.width = '100%';

    const mTop = document.createElement('div');
    mTop.style.padding = '0.375rem 0.5rem 0';
    mTop.style.display = 'flex';
    mTop.style.flexWrap = 'wrap';
    mTop.style.gap = '0.25rem';
    mTop.style.justifyContent = 'space-between';
    mTop.style.fontSize = '0.625rem';
    mTop.style.fontWeight = '700';
    const b1 = document.createElement('span');
    b1.textContent = 'BloodPulse';
    const b2 = document.createElement('span');
    b2.textContent = t('postMiniToday');
    mTop.append(b1, b2);

    const mMid = document.createElement('div');
    mMid.style.padding = '0.25rem 0.5rem';
    mMid.style.display = 'flex';
    mMid.style.alignItems = 'center';
    mMid.style.gap = '0.375rem';
    const badge = document.createElement('span');
    badge.style.display = 'inline-flex';
    badge.style.alignItems = 'center';
    badge.style.justifyContent = 'center';
    badge.style.width = '1.5rem';
    badge.style.height = '1.5rem';
    badge.style.borderRadius = '9999px';
    badge.style.background = '#fff';
    badge.style.color = state.accent;
    badge.style.fontSize = '0.625rem';
    badge.style.fontWeight = '800';
    badge.style.flexShrink = '0';
    badge.textContent = state.bloodGroup;
    const miniT = document.createElement('span');
    miniT.style.fontSize = '0.625rem';
    miniT.style.fontWeight = '800';
    miniT.style.lineHeight = '1.15';
    miniT.textContent = t('postMiniUrgent');
    mMid.append(badge, miniT);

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
    lbl.textContent = t(tpl.labelKey);

    btn.append(mini, lbl);
    return btn;
  }

  function renderPanel() {
    panelBody.innerHTML = '';
    if (state.tab === 'design') {
      const tplLabel = document.createElement('div');
      tplLabel.className = 'bp-field__label';
      tplLabel.textContent = t('postTemplates');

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
        fileLbl.textContent = t('postPhotoLabel');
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
        ['showDrop', t('postElDrop')],
        ['showBags', t('postElBags')],
        ['showNote', t('postElNote')],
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
        label: t('postGroupLabel'),
        type: 'select',
        options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
        value: state.bloodGroup,
      });
      grp.input.addEventListener('change', () => {
        state.bloodGroup = grp.input.value;
        drawPreview();
      });
      const bags = createField({ id: 'bp-poster-bags', label: t('postBagsLabel'), value: state.bags });
      bags.input.addEventListener('input', () => { state.bags = bags.input.value; drawPreview(); });
      const hosp = createField({ id: 'bp-poster-hosp', label: t('postHospLabel'), value: state.hospital });
      hosp.input.addEventListener('input', () => { state.hospital = hosp.input.value; drawPreview(); });
      const time = createField({ id: 'bp-poster-time', label: t('postTimeLabel'), value: state.time });
      time.input.addEventListener('input', () => { state.time = time.input.value; drawPreview(); });
      const phone = createField({ id: 'bp-poster-phone', label: t('postPhoneLabel'), value: state.phone });
      phone.input.addEventListener('input', () => { state.phone = phone.input.value; drawPreview(); });
      const note = createField({ id: 'bp-poster-note', label: t('postNoteLabel'), value: state.note });
      note.input.addEventListener('input', () => { state.note = note.input.value; drawPreview(); });
      panelBody.append(grp.el, bags.el, hosp.el, time.el, phone.el, note.el);
    } else {
      const colorLbl = document.createElement('div');
      colorLbl.className = 'bp-field__label';
      colorLbl.textContent = t('postAccentLabel');
      const colorRow = document.createElement('div');
      colorRow.className = 'bp-seg-tabs';
      ACCENT_COLORS.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-seg-tab${state.accent === c.hex ? ' is-active' : ''}`;
        b.textContent = t(c.labelKey);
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

  const tabNav = document.createElement('div');
  tabNav.className = 'bp-underline-tabs';
  tabNav.setAttribute('role', 'tablist');
  const tabDefs = [
    { id: 'design', label: t('postTabDesign') },
    { id: 'elements', label: t('postTabElements') },
    { id: 'text', label: t('postTabText') },
    { id: 'color', label: t('postTabColor') },
  ];
  const tabBtns = tabDefs.map((def) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.role = 'tab';
    b.className = `bp-underline-tab${def.id === state.tab ? ' is-active' : ''}`;
    b.setAttribute('aria-selected', def.id === state.tab ? 'true' : 'false');
    b.textContent = def.label;
    b.addEventListener('click', () => {
      state.tab = def.id;
      tabBtns.forEach((el, i) => {
        const active = tabDefs[i].id === state.tab;
        el.classList.toggle('is-active', active);
        el.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderPanel();
    });
    tabNav.appendChild(b);
    return b;
  });

  ctrlTop.append(tabNav, panelBody);

  const ctrlBottom = document.createElement('div');
  ctrlBottom.style.display = 'grid';
  ctrlBottom.style.gap = '0.5rem';
  ctrlBottom.style.paddingTop = '1rem';
  ctrlBottom.style.borderTop = '1px solid var(--outline-variant)';

  const btnPair = document.createElement('div');
  btnPair.className = 'bp-poster-btn-pair';

  const dlBtn = createButton({ variant: 'primary', onClick: downloadPng });
  dlBtn.appendChild(makeBtnContent(ICONS.download, t('postDownload')).frag);

  const shareBtn = createButton({ variant: 'secondary' });
  const shareParts = makeBtnContent(ICONS.share, t('postShare'));
  shareBtn.appendChild(shareParts.frag);

  shareBtn.addEventListener('click', async () => {
    const msg = `${state.bloodGroup} ${t('postUrgentHead')} (${state.bags}) — ${state.hospital}, ${state.time}. ${state.phone}`;
    if (navigator.share) {
      try {
        const canvas = await renderPosterCanvas();
        const blob = canvas ? await canvasToPngBlob(canvas) : null;
        if (blob && typeof File === 'function') {
          const file = new File([blob], `bloodpulse-poster-${state.bloodGroup}.png`, { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({ title: 'BloodPulse', text: msg, files: [file] });
            return;
          }
        }
        await navigator.share({ title: 'BloodPulse', text: msg });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    await navigator.clipboard?.writeText(msg).catch(() => {});
    shareParts.textEl.textContent = t('postCopied');
    setTimeout(() => {
      shareParts.textEl.textContent = t('postShare');
    }, 2000);
  });

  btnPair.append(dlBtn, shareBtn);
  ctrlBottom.append(btnPair, statusNote);

  drawPreview();
  renderPanel();
  ctrlCol.append(ctrlTop, ctrlBottom);

  layout.append(previewCol, ctrlCol);
  editorShell.appendChild(layout);
  main.appendChild(editorShell);

  const noteSec = createSection('');
  noteSec.appendChild(createCallout({ title: t('postSafeTitle'), text: t('postSafeBody') }));
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderPoster });
