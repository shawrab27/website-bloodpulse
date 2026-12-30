/**
 * R06 Make a poster (poster.html) — exact Stitch desktop/mobile editor with all 5 sub-pages:
 *  - ?tab=design   (2x2 rich mini-poster templates + Canvas ratio)
 *  - ?tab=elements (search + category chips + 11 flat SVG stickers + Add from gallery + drag/resize/remove)
 *  - ?tab=text     (Blood group, Bags, Hospital, Needed by, Short message, Phone always shown, Bangla/English)
 *  - ?tab=color    (8 Aa theme swatches + Reset + Custom Background/Accent + Pick + auto-contrast)
 *  - ?tab=share    (Export & share: locked phone banner, PNG/JPG/PDF, Quality, WhatsApp/Facebook/Copy/More, soft-blue status)
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { getLang } from '../shared/i18n.js';
import {
  canvasToPngBlob,
  loadImage,
  fitCanvasText,
  wrapCanvasText,
  drawDropPath,
  drawRoundedRect,
} from '../shared/downloadCanvas.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

const UI_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  hospital: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4 21V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v15h-6v-5h-4v5H4zm7-12V7h2v2h2v2h-2v2h-2v-2H9V9h2z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.6 3.2 2-1 1.7L11 13.7V7h2v5.6z"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>',
  call: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M6.6 10.8a15.3 15.3 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02L6.6 10.8z"/></svg>',
  download: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M4 19h16"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5.1"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  upload: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 20h16"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  eyedrop: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5l-4-4-2 2 1 1-9 9v4h4l9-9 1 1 2-2z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.8A8 8 0 1 1 21 12z"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

// All 11 exact Stitch flat vector illustrations (Elements tab)
const STICKERS = [
  {
    id: 'drop',
    cat: 'Blood',
    en: 'Blood drop',
    bn: 'রক্তের ফোঁটা',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="62" rx="18" ry="4" fill="#E7DFDF"/><path d="M36 10C36 10 16 32 16 45C16 55.5 25 61 36 61C47 61 56 55.5 56 45C56 32 36 10 36 10Z" fill="#C30121"/><path d="M36 10C36 10 56 32 56 45C56 55.5 47 61 36 61V10Z" fill="#66081F" opacity="0.22"/><path d="M25 41C25 46.5 28 51 32 53" stroke="#FFEDEB" stroke-width="3.5" stroke-linecap="round"/><circle cx="48" cy="24" r="5" fill="#FAD2B8"/></svg>',
  },
  {
    id: 'bag',
    cat: 'Blood',
    en: 'Donation bag',
    bn: 'রক্তের ব্যাগ',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="63" rx="18" ry="4" fill="#E7DFDF"/><path d="M36 8V14" stroke="#7C7272" stroke-width="3.5" stroke-linecap="round"/><rect x="20" y="14" width="32" height="44" rx="8" fill="#E7DFDF"/><rect x="24" y="18" width="24" height="36" rx="5" fill="#FFFFFF"/><path d="M24 35H48V49C48 51.8 45.8 54 43 54H29C26.2 54 24 51.8 24 49V35Z" fill="#C30121"/><rect x="29" y="22" width="14" height="9" rx="2" fill="#FAD2B8"/><path d="M36 40C36 40 31.5 44.5 31.5 47C31.5 49.2 33.5 51 36 51C38.5 51 40.5 49.2 40.5 47C40.5 44.5 36 40 36 40Z" fill="#FFEDEB"/></svg>',
  },
  {
    id: 'hands',
    cat: 'People',
    en: 'Heart hands',
    bn: 'হাতে হৃদয়',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="60" rx="22" ry="5" fill="#E7DFDF"/><path d="M36 16C31.5 10 20 12.5 20 22C20 31.5 36 41 36 41C36 41 52 31.5 52 22C52 12.5 40.5 10 36 16Z" fill="#C30121"/><path d="M36 16C40.5 10 52 12.5 52 22C52 31.5 36 41 36 41V16Z" fill="#66081F" opacity="0.22"/><path d="M26 20C25 22 25 24.5 26.5 26" stroke="#FFEDEB" stroke-width="2.5" stroke-linecap="round"/><path d="M12 43C15 39 21 39 26 43L34 49H22L12 43Z" fill="#FAD2B8"/><path d="M60 43C57 39 51 39 46 43L38 49H50L60 43Z" fill="#FAD2B8"/><path d="M10 47C10 43.5 14 42 18 44L32 51H40L54 44C58 42 62 43.5 62 47V57H10V47Z" fill="#7C7272"/><rect x="10" y="53" width="52" height="5" rx="2.5" fill="#66081F"/></svg>',
  },
  {
    id: 'hospital',
    cat: 'Medical',
    en: 'Hospital',
    bn: 'হাসপাতাল',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="62" rx="24" ry="4" fill="#E7DFDF"/><rect x="12" y="26" width="48" height="34" rx="4" fill="#E7DFDF"/><rect x="20" y="14" width="32" height="46" rx="4" fill="#FFFFFF" stroke="#E7DFDF" stroke-width="2"/><rect x="26" y="10" width="20" height="8" rx="3" fill="#C30121"/><path d="M36 20V32M30 26H42" stroke="#C30121" stroke-width="4" stroke-linecap="round"/><rect x="25" y="38" width="7" height="7" rx="1.5" fill="#FAD2B8"/><rect x="40" y="38" width="7" height="7" rx="1.5" fill="#FAD2B8"/><rect x="31" y="49" width="10" height="11" rx="2" fill="#7C7272"/></svg>',
  },
  {
    id: 'ambulance',
    cat: 'Medical',
    en: 'Ambulance',
    bn: 'অ্যাম্বুলেন্স',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="58" rx="26" ry="4" fill="#E7DFDF"/><rect x="24" y="18" width="8" height="5" rx="2" fill="#C30121"/><path d="M10 25C10 22.8 11.8 21 14 21H42L56 32V49C56 50.7 54.7 52 53 52H13C11.3 52 10 50.7 10 49V25Z" fill="#E7DFDF"/><path d="M10 38H56V46H10V38Z" fill="#C30121"/><path d="M43 24H50L55 32H43V24Z" fill="#FAD2B8"/><path d="M24 26V34M20 30H28" stroke="#C30121" stroke-width="3.5" stroke-linecap="round"/><circle cx="22" cy="52" r="6" fill="#66081F"/><circle cx="22" cy="52" r="2.5" fill="#E7DFDF"/><circle cx="48" cy="52" r="6" fill="#66081F"/><circle cx="48" cy="52" r="2.5" fill="#E7DFDF"/></svg>',
  },
  {
    id: 'doctor',
    cat: 'People',
    en: 'Doctor',
    bn: 'চিকিৎসক',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="62" rx="22" ry="4" fill="#E7DFDF"/><circle cx="30" cy="22" r="10" fill="#FAD2B8"/><path d="M20 20C20 14 25 11 30 11C35 11 40 14 40 20" fill="#7C7272"/><path d="M14 58C14 44 21 36 30 36C39 36 46 44 46 58H14Z" fill="#E7DFDF"/><path d="M26 36L30 46L34 36" fill="#C30121"/><rect x="42" y="32" width="18" height="24" rx="3" fill="#66081F"/><rect x="45" y="36" width="12" height="16" rx="1.5" fill="#FFFFFF"/><rect x="47" y="30" width="8" height="4" rx="1.5" fill="#7C7272"/><path d="M48 42H54M48 47H52" stroke="#C30121" stroke-width="2.2" stroke-linecap="round"/></svg>',
  },
  {
    id: 'family',
    cat: 'People',
    en: 'Family',
    bn: 'পরিবার',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="61" rx="24" ry="4" fill="#E7DFDF"/><circle cx="23" cy="23" r="8" fill="#FAD2B8"/><path d="M12 57C12 43 16 35 23 35C30 35 34 43 34 57H12Z" fill="#C30121"/><circle cx="49" cy="24" r="7.5" fill="#FAD2B8"/><path d="M38 57C38 44 42 36 49 36C56 36 60 44 60 57H38Z" fill="#7C7272"/><circle cx="36" cy="36" r="6" fill="#FAD2B8"/><path d="M28 57C28 48 31 44 36 44C41 44 44 48 44 57H28Z" fill="#66081F"/></svg>',
  },
  {
    id: 'heartbeat',
    cat: 'Urgent',
    en: 'Heartbeat',
    bn: 'হৃৎস্পন্দন',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><rect x="8" y="16" width="56" height="40" rx="10" fill="#E7DFDF"/><rect x="13" y="21" width="46" height="30" rx="6" fill="#FFFFFF"/><path d="M15 36H25L29.5 25L35.5 47L41 31L45 36H57" stroke="#C30121" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="51" cy="25" r="3" fill="#FAD2B8"/></svg>',
  },
  {
    id: 'clock',
    cat: 'Urgent',
    en: 'Clock',
    bn: 'সময়',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="62" rx="18" ry="4" fill="#E7DFDF"/><circle cx="36" cy="35" r="22" fill="#E7DFDF"/><circle cx="36" cy="35" r="17" fill="#FFFFFF"/><path d="M36 18A17 17 0 0 1 53 35H36V18Z" fill="#FAD2B8"/><path d="M36 24V35L44 40" stroke="#C30121" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="36" cy="35" r="3" fill="#66081F"/></svg>',
  },
  {
    id: 'pin',
    cat: 'Shapes',
    en: 'Location pin',
    bn: 'অবস্থান',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="60" rx="18" ry="4.5" fill="#E7DFDF"/><path d="M36 11C24.4 11 15 20.4 15 32C15 46.5 36 58 36 58C36 58 57 46.5 57 32C57 20.4 47.6 11 36 11Z" fill="#C30121"/><path d="M36 11C47.6 11 57 20.4 57 32C57 46.5 36 58 36 58V11Z" fill="#66081F" opacity="0.22"/><circle cx="36" cy="31" r="9" fill="#FAD2B8"/><circle cx="36" cy="31" r="4.5" fill="#FFFFFF"/></svg>',
  },
  {
    id: 'arms',
    cat: 'Blood',
    en: 'Donor arms',
    bn: 'রক্তদাতা',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><ellipse cx="36" cy="61" rx="22" ry="4" fill="#E7DFDF"/><rect x="10" y="14" width="14" height="26" rx="6" fill="#FAD2B8"/><rect x="48" y="32" width="14" height="26" rx="6" fill="#FAD2B8"/><path d="M17 40C17 52 55 20 55 32" stroke="#66081F" stroke-width="3.5" stroke-linecap="round"/><rect x="28" y="26" width="16" height="20" rx="5" fill="#C30121"/><path d="M36 31C36 31 32.5 35 32.5 37C32.5 38.9 34.1 40.5 36 40.5C37.9 40.5 39.5 38.9 39.5 37C39.5 35 36 31 36 31Z" fill="#FFEDEB"/></svg>',
  },
];

// 8 curated Stitch theme swatches (Color tab)
const COLOR_THEMES = [
  { id: 'blush', name: 'Warm Blush', bg: '#FDF3F3', accent: '#C30121', bar: '#66081F', dot: '#C30121' },
  { id: 'white', name: 'Pure White', bg: '#FFFFFF', accent: '#C30121', bar: '#C30121', dot: '#C30121' },
  { id: 'maroon', name: 'Deep Maroon', bg: '#66081F', accent: '#C30121', bar: '#C30121', dot: '#FFEDEB' },
  { id: 'crimson', name: 'Crimson', bg: '#C30121', accent: '#66081F', bar: '#1F1A1A', dot: '#FFFFFF' },
  { id: 'charcoal', name: 'Charcoal', bg: '#1F1A1A', accent: '#C30121', bar: '#C30121', dot: '#C30121' },
  { id: 'rose', name: 'Soft Rose', bg: '#FFEDEB', accent: '#C30121', bar: '#66081F', dot: '#C30121' },
  { id: 'stone', name: 'Warm Stone', bg: '#EFECE8', accent: '#66081F', bar: '#C30121', dot: '#66081F' },
  { id: 'navy', name: 'Navy Alert', bg: '#1E293B', accent: '#C30121', bar: '#C30121', dot: '#FFEDEB' },
];

const QUICK_SWATCHES = [
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Blush', hex: '#FDF3F3' },
  { name: 'Rose', hex: '#FFEDEB' },
  { name: 'Crimson', hex: '#C30121' },
  { name: 'Maroon', hex: '#66081F' },
  { name: 'Charcoal', hex: '#1F1A1A' },
];

const TEMPLATES = [
  { id: 'urgent', en: 'Urgent', bn: 'জরুরি', bg: '#C30121', accent: '#FFFFFF', bar: '#1F1A1A', pillBg: '#FFFFFF', pillFg: '#C30121', badgeBg: '#1F1A1A', badgeFg: '#FFFFFF' },
  { id: 'clean', en: 'Clean', bn: 'ক্লিন', bg: '#FFFFFF', accent: '#C30121', bar: '#C30121', pillBg: '#FFEDEB', pillFg: '#66081F', badgeBg: '#1F1A1A', badgeFg: '#FFFFFF' },
  { id: 'photo', en: 'Photo', bn: 'ছবি', bg: '#3B0F1A', accent: '#C30121', bar: '#C30121', pillBg: '#FFFFFF', pillFg: '#C30121', badgeBg: '#C30121', badgeFg: '#FFFFFF' },
  { id: 'hope', en: 'Hope', bn: 'আশা', bg: '#FFEDEB', accent: '#66081F', bar: '#66081F', pillBg: '#66081F', pillFg: '#FFFFFF', badgeBg: '#66081F', badgeFg: '#FFFFFF' },
];

const RATIOS = {
  '1:1': { w: 1080, h: 1080, aspect: '1 / 1', maxW: '31rem' },
  '4:5': { w: 1080, h: 1350, aspect: '4 / 5', maxW: '26rem' },
  '9:16': { w: 1080, h: 1920, aspect: '9 / 16', maxW: '19.5rem' },
};

function getLuminance(hex) {
  const clean = String(hex || '#FFFFFF').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const rgb = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastText(bgHex) {
  return getLuminance(bgHex) > 0.45 ? '#1F1A1A' : '#FFFFFF';
}

function createDropSvgEl(groupText, fillHex, textHex) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 88 112');
  svg.setAttribute('aria-hidden', 'true');
  svg.className.baseVal = 'bp-r06-drop-svg';
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M44 4C44 4 8 47 8 73C8 92.9 24.1 109 44 109C63.9 109 80 92.9 80 73C80 47 44 4 44 4Z');
  path.setAttribute('fill', fillHex);
  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', '44');
  text.setAttribute('y', '78');
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('font-size', '34');
  text.setAttribute('font-weight', '800');
  text.setAttribute('fill', textHex);
  text.textContent = groupText;
  svg.append(path, text);
  return svg;
}

function renderPoster(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-poster');

  const uiBn = getLang() === 'bn';
  const params = new URLSearchParams(window.location.search);
  const initTab = ['design', 'elements', 'text', 'color', 'share'].includes(params.get('tab'))
    ? params.get('tab')
    : 'design';

  const state = {
    tab: initTab,
    template: 'urgent',
    themeId: 'crimson',
    ratio: '1:1',
    bgColor: '#C30121',
    accentColor: '#FFFFFF',
    barColor: '#1F1A1A',
    colorTarget: 'bg',
    posterLang: uiBn ? 'bn' : 'en',
    bloodGroup: 'B+',
    bags: uiBn ? '২ ব্যাগ রক্ত প্রয়োজন' : '2 bags needed',
    hospital: uiBn ? 'ঢাকা মেডিকেল কলেজ' : 'Dhaka Medical College',
    time: uiBn ? 'আজ সন্ধ্যা ৬:০০ টা' : 'Today, 6:00 PM',
    note: uiBn ? 'জরুরি বিভাগ, বেড ১৪' : 'Emergency ward, Bed 14',
    phone: '01711-000000',
    photoDataUrl: '',
    // Elements tab state
    elSearch: '',
    elCat: 'All',
    stickerId: '',
    stickerUrl: '',
    stickerX: 80, // %
    stickerY: 71, // %
    stickerSize: 88, // px inside preview
    // Export / Share tab state
    format: 'PNG',
    quality: 'high',
    statusMsg: uiBn ? 'পোস্টার ডাউনলোড বা শেয়ার করার জন্য প্রস্তুত।' : 'Poster ready to download or share.',
  };

  // 1) FULL-BLEED BLUSH HERO (~200px, exact Stitch r06 header)
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r06-hero';
  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r03-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r03-crumb-row';
  const backBtn = document.createElement('a');
  backBtn.className = 'bp-breadcrumb__back bp-r03-back';
  backBtn.href = ROUTES.home;
  backBtn.setAttribute('aria-label', uiBn ? 'ফিরে যান' : 'Back');
  backBtn.innerHTML = UI_ICONS.back;
  const crumb = document.createElement('nav');
  crumb.className = 'bp-r03-crumb';
  crumb.setAttribute('aria-label', 'Breadcrumb');
  const cBlood = document.createElement('a');
  cBlood.className = 'bp-breadcrumb__link';
  cBlood.href = ROUTES.home;
  cBlood.textContent = uiBn ? 'রক্ত' : 'Blood';
  const sep = document.createElement('span');
  sep.className = 'bp-breadcrumb__sep';
  sep.textContent = '/';
  const cCurr = document.createElement('span');
  cCurr.className = 'bp-breadcrumb__curr';
  cCurr.setAttribute('aria-current', 'page');
  cCurr.textContent = uiBn ? 'পোস্টার তৈরি করুন' : 'Make a poster';
  crumb.append(cBlood, sep, cCurr);
  crumbRow.append(backBtn, crumb);

  const heroCopy = document.createElement('div');
  heroCopy.className = 'bp-r06-hero__copy';
  const h1 = document.createElement('h1');
  h1.className = 'bp-r06-hero__title';
  h1.textContent = uiBn ? 'পোস্টার তৈরি করুন' : 'Make a poster';
  const lead = document.createElement('p');
  lead.className = 'bp-r03-hero__lead';
  lead.textContent = uiBn
    ? 'কয়েক সেকেন্ডে পরিষ্কার রক্তের অনুরোধ পোস্টার তৈরি ও শেয়ার করুন।'
    : 'Create and share a clear blood request poster in seconds.';
  heroCopy.append(h1, lead);

  heroInner.append(crumbRow, heroCopy);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  // 2) MAIN 1200PX WORKSPACE CARD (Preview Left + 480px Tool Panel Right)
  const wrap = document.createElement('div');
  wrap.className = 'bp-r06-wrap';

  const workspace = document.createElement('div');
  workspace.className = 'bp-r06-workspace';

  // LEFT: LIVE PREVIEW STAGE + RATIO SWITCHER
  const previewPane = document.createElement('section');
  previewPane.className = 'bp-r06-preview-pane';
  previewPane.setAttribute('aria-label', uiBn ? 'লাইভ পোস্টার প্রিভিউ' : 'Live poster preview');

  const stageArea = document.createElement('div');
  stageArea.className = 'bp-r06-stage-area';

  const posterBox = document.createElement('div');
  posterBox.className = 'bp-r06-poster';

  const ratioBar = document.createElement('div');
  ratioBar.className = 'bp-r06-ratio-bar';
  ratioBar.setAttribute('role', 'group');
  ratioBar.setAttribute('aria-label', uiBn ? 'পোস্টারের অনুপাত' : 'Poster aspect ratio');

  function syncRatioButtons() {
    document.querySelectorAll('[data-r06-ratio]').forEach((btn) => {
      const active = btn.dataset.r06Ratio === state.ratio;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  Object.keys(RATIOS).forEach((ratioKey) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `bp-r06-ratio-btn${state.ratio === ratioKey ? ' is-active' : ''}`;
    b.dataset.r06Ratio = ratioKey;
    b.setAttribute('aria-pressed', String(state.ratio === ratioKey));
    b.textContent = ratioKey;
    b.addEventListener('click', () => {
      state.ratio = ratioKey;
      syncRatioButtons();
      drawPreview();
    });
    ratioBar.appendChild(b);
  });

  stageArea.appendChild(posterBox);
  previewPane.append(stageArea, ratioBar);

  function getPosterCopy() {
    const pBn = state.posterLang === 'bn';
    return {
      today: pBn ? 'আজ রক্ত প্রয়োজন' : 'Blood needed today',
      urgentTop: pBn ? 'জরুরি' : 'URGENT',
      urgentBot: pBn ? 'রক্ত প্রয়োজন' : 'BLOOD NEEDED',
      font: pBn ? '"Anek Bangla", sans-serif' : '"Anek Latin", "Inter", sans-serif',
    };
  }

  function applyTemplate(tplId) {
    const tpl = TEMPLATES.find((t) => t.id === tplId) || TEMPLATES[0];
    state.template = tpl.id;
    state.bgColor = tpl.bg;
    state.accentColor = tpl.accent;
    state.barColor = tpl.bar;
    state.themeId = tpl.id === 'urgent' ? 'crimson' : tpl.id === 'clean' ? 'white' : tpl.id === 'hope' ? 'rose' : 'maroon';
  }

  function drawPreview() {
    const r = RATIOS[state.ratio];
    const fg = contrastText(state.bgColor);
    const barFg = contrastText(state.barColor);
    const copy = getPosterCopy();

    posterBox.style.aspectRatio = r.aspect;
    posterBox.style.maxWidth = r.maxW;
    posterBox.style.color = fg;
    posterBox.style.fontFamily = copy.font;
    posterBox.style.background = state.template === 'photo' && state.photoDataUrl
      ? `linear-gradient(rgba(102,8,31,0.78), rgba(20,11,13,0.9)), url(${state.photoDataUrl}) center/cover`
      : state.bgColor;
    posterBox.innerHTML = '';

    // Watermark drop
    const wm = document.createElement('div');
    wm.className = 'bp-r06-poster__wm';
    wm.setAttribute('aria-hidden', 'true');
    wm.innerHTML = '<svg viewBox="0 0 180 220" fill="none"><path d="M90 8C90 8 18 92 18 142C18 181.8 50.2 214 90 214C129.8 214 162 181.8 162 142C162 92 90 8 90 8Z" fill="currentColor"/></svg>';
    posterBox.appendChild(wm);

    // Clean top bar strip for "Clean" template
    if (state.template === 'clean') {
      const strip = document.createElement('div');
      strip.className = 'bp-r06-poster__strip';
      strip.style.background = state.barColor;
      posterBox.appendChild(strip);
    }

    const body = document.createElement('div');
    body.className = 'bp-r06-poster__body';

    // Top row: official logo + "Blood needed today" pill
    const top = document.createElement('div');
    top.className = 'bp-r06-poster__top';
    const brand = document.createElement('div');
    brand.className = 'bp-r06-poster__brand';
    const logoWrap = document.createElement('span');
    logoWrap.className = 'bp-r06-poster__logo-wrap';
    const logo = document.createElement('img');
    logo.src = logoUrl;
    logo.alt = 'BloodPulse';
    logoWrap.appendChild(logo);
    const brandName = document.createElement('strong');
    brandName.textContent = 'BloodPulse';
    brand.append(logoWrap, brandName);

    const todayPill = document.createElement('span');
    todayPill.className = 'bp-r06-poster__pill';
    todayPill.style.background = state.accentColor;
    todayPill.style.color = contrastText(state.accentColor);
    todayPill.textContent = copy.today;
    top.append(brand, todayPill);

    // Hero block: large drop with Blood group + bags + URGENT BLOOD NEEDED
    const hero = document.createElement('div');
    hero.className = 'bp-r06-poster__hero';
    const dropWrap = document.createElement('div');
    dropWrap.className = 'bp-r06-poster__drop';
    const dropFill = state.template === 'clean' || state.template === 'hope' ? state.barColor : state.accentColor;
    dropWrap.appendChild(createDropSvgEl(state.bloodGroup, dropFill, contrastText(dropFill)));

    const headCol = document.createElement('div');
    headCol.className = 'bp-r06-poster__headcol';
    if (state.bags.trim()) {
      const bagBadge = document.createElement('span');
      bagBadge.className = 'bp-r06-poster__bags';
      bagBadge.style.background = state.barColor;
      bagBadge.style.color = barFg;
      bagBadge.textContent = state.bags;
      headCol.appendChild(bagBadge);
    }
    const headline = document.createElement('p');
    headline.className = 'bp-r06-poster__headline';
    headline.textContent = `${copy.urgentTop}\n${copy.urgentBot}`;
    headCol.appendChild(headline);
    hero.append(dropWrap, headCol);

    // Key details
    const details = document.createElement('div');
    details.className = 'bp-r06-poster__details';
    [
      [UI_ICONS.hospital, state.hospital],
      [UI_ICONS.clock, state.time],
      ...(state.note.trim() ? [[UI_ICONS.info, state.note]] : []),
    ].forEach(([ic, txt]) => {
      const row = document.createElement('div');
      row.className = 'bp-r06-poster__detail-row';
      const iconEl = document.createElement('span');
      iconEl.className = 'bp-r06-poster__det-ic';
      iconEl.innerHTML = ic;
      const tEl = document.createElement('span');
      tEl.textContent = txt;
      row.append(iconEl, tEl);
      details.appendChild(row);
    });

    body.append(top, hero, details);
    posterBox.appendChild(body);

    // Optional draggable / resizable sticker or gallery image with 4 corner handles
    const activeSticker = STICKERS.find((s) => s.id === state.stickerId);
    if (activeSticker || state.stickerUrl) {
      const box = document.createElement('div');
      box.className = 'bp-r06-sticker-layer';
      box.style.left = `${state.stickerX}%`;
      box.style.top = `${state.stickerY}%`;
      box.style.width = `${state.stickerSize}px`;
      box.style.height = `${state.stickerSize}px`;
      box.setAttribute('aria-label', activeSticker ? activeSticker.en : 'Custom image');

      if (state.stickerUrl) {
        const img = document.createElement('img');
        img.src = state.stickerUrl;
        img.alt = '';
        img.draggable = false;
        box.appendChild(img);
      } else if (activeSticker) {
        box.insertAdjacentHTML('beforeend', activeSticker.svg);
      }

      // Remove button
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'bp-r06-sticker-rm';
      rmBtn.setAttribute('aria-label', uiBn ? 'সরিয়ে ফেলুন' : 'Remove element');
      rmBtn.innerHTML = UI_ICONS.close;
      rmBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
      rmBtn.addEventListener('click', () => {
        state.stickerId = '';
        state.stickerUrl = '';
        drawPreview();
        renderToolPanel();
      });
      box.appendChild(rmBtn);

      // 4 corner handles (drag bottom-right to resize)
      ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
        const h = document.createElement('span');
        h.className = `bp-r06-handle is-${pos}`;
        if (pos === 'br') {
          h.addEventListener('pointerdown', (ev) => {
            ev.stopPropagation();
            ev.preventDefault();
            const startX = ev.clientX;
            const startSize = state.stickerSize;
            const onMove = (m) => {
              state.stickerSize = Math.max(48, Math.min(180, startSize + (m.clientX - startX)));
              box.style.width = `${state.stickerSize}px`;
              box.style.height = `${state.stickerSize}px`;
            };
            const onUp = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          });
        }
        box.appendChild(h);
      });

      // Drag sticker to reposition
      box.addEventListener('pointerdown', (ev) => {
        if (ev.target.closest('button')) return;
        ev.preventDefault();
        const rect = posterBox.getBoundingClientRect();
        const startX = ev.clientX;
        const startY = ev.clientY;
        const origX = state.stickerX;
        const origY = state.stickerY;
        const onMove = (m) => {
          const dx = ((m.clientX - startX) / rect.width) * 100;
          const dy = ((m.clientY - startY) / rect.height) * 100;
          state.stickerX = Math.max(12, Math.min(88, origX + dx));
          state.stickerY = Math.max(16, Math.min(82, origY + dy));
          box.style.left = `${state.stickerX}%`;
          box.style.top = `${state.stickerY}%`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });

      posterBox.appendChild(box);
    }

    // Bottom contact bar (phone always shown)
    const bar = document.createElement('div');
    bar.className = 'bp-r06-poster__bar';
    bar.style.background = state.barColor;
    bar.style.color = barFg;
    const phIc = document.createElement('span');
    phIc.className = 'bp-r06-poster__bar-ic';
    phIc.innerHTML = UI_ICONS.call;
    const phTx = document.createElement('span');
    phTx.textContent = state.phone || '01711-000000';
    bar.append(phIc, phTx);
    posterBox.appendChild(bar);
  }

  // CANVAS EXPORT (PNG / JPG / Print-to-PDF)
  async function renderCanvas() {
    const r = RATIOS[state.ratio];
    const scaleFactor = state.quality === 'standard' ? 0.67 : 1;
    const w = Math.round(r.w * scaleFactor);
    const h = Math.round(r.h * scaleFactor);
    const fg = contrastText(state.bgColor);
    const barFg = contrastText(state.barColor);
    const copy = getPosterCopy();

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.save();
    ctx.scale(scaleFactor, scaleFactor);
    const dw = r.w;
    const dh = r.h;

    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, dw, dh);

    if (state.template === 'photo' && state.photoDataUrl) {
      const bgImg = await loadImage(state.photoDataUrl);
      if (bgImg) {
        const sc = Math.max(dw / bgImg.width, dh / bgImg.height);
        ctx.drawImage(bgImg, (dw - bgImg.width * sc) / 2, (dh - bgImg.height * sc) / 2, bgImg.width * sc, bgImg.height * sc);
        const grad = ctx.createLinearGradient(0, 0, 0, dh);
        grad.addColorStop(0, 'rgba(102,8,31,0.78)');
        grad.addColorStop(1, 'rgba(20,11,13,0.92)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, dw, dh);
      }
    }

    // Watermark
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = fg;
    drawDropPath(ctx, dw - 165, dh * 0.42, 6);
    ctx.fill();
    ctx.restore();

    if (state.template === 'clean') {
      ctx.fillStyle = state.barColor;
      ctx.fillRect(0, 0, dw, 22);
    }

    const pad = 72;
    const logoImg = await loadImage(logoUrl);
    if (logoImg) {
      drawRoundedRect(ctx, pad, pad - 6, 62, 62, 14);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.drawImage(logoImg, pad + 6, pad, 50, 50);
    }
    ctx.fillStyle = fg;
    ctx.font = `800 40px ${copy.font}`;
    ctx.textBaseline = 'middle';
    ctx.fillText('BloodPulse', pad + 82, pad + 26);

    // Top pill
    ctx.font = `700 28px ${copy.font}`;
    const pW = Math.min(430, ctx.measureText(copy.today).width + 52);
    drawRoundedRect(ctx, dw - pad - pW, pad - 4, pW, 56, 28);
    ctx.fillStyle = state.accentColor;
    ctx.fill();
    ctx.fillStyle = contrastText(state.accentColor);
    ctx.textAlign = 'center';
    ctx.fillText(fitCanvasText(ctx, copy.today, pW - 28), dw - pad - pW / 2, pad + 25);
    ctx.textAlign = 'left';

    // Center blood drop + headline
    const barH = 158;
    const cy = dh * 0.43;
    const dropFill = state.template === 'clean' || state.template === 'hope' ? state.barColor : state.accentColor;
    drawDropPath(ctx, pad + 112, cy - 52, 4.1);
    ctx.fillStyle = dropFill;
    ctx.fill();
    ctx.fillStyle = contrastText(dropFill);
    ctx.font = `800 84px ${copy.font}`;
    ctx.textAlign = 'center';
    ctx.fillText(state.bloodGroup, pad + 112, cy + 12);
    ctx.textAlign = 'left';

    const tx = pad + 265;
    let hy = cy - 115;
    if (state.bags.trim()) {
      ctx.font = `700 32px ${copy.font}`;
      const bText = fitCanvasText(ctx, state.bags, dw - tx - pad - 44);
      const bW = ctx.measureText(bText).width + 52;
      drawRoundedRect(ctx, tx, hy, bW, 58, 16);
      ctx.fillStyle = state.barColor;
      ctx.fill();
      ctx.fillStyle = barFg;
      ctx.fillText(bText, tx + 26, hy + 30);
      hy += 96;
    }
    ctx.fillStyle = fg;
    ctx.font = `800 72px ${copy.font}`;
    ctx.fillText(copy.urgentTop, tx, hy);
    hy += 76;
    ctx.fillText(copy.urgentBot, tx, hy);

    // Detail rows
    let detY = Math.max(hy + 108, cy + 112);
    ctx.font = `600 36px ${copy.font}`;
    [
      `✚  ${state.hospital}`,
      `◷  ${state.time}`,
      ...(state.note.trim() ? [`ℹ  ${state.note}`] : []),
    ].forEach((raw) => {
      wrapCanvasText(ctx, raw, dw - pad * 2, 2).forEach((ln, li) => {
        if (detY < dh - barH - 42) {
          ctx.fillText(ln, pad, detY);
          detY += li === 0 ? 58 : 48;
        }
      });
    });

    // Optional sticker or gallery image
    const activeSticker = STICKERS.find((s) => s.id === state.stickerId);
    const stickerSrc = state.stickerUrl || (activeSticker ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(activeSticker.svg)}` : '');
    if (stickerSrc) {
      const sImg = await loadImage(stickerSrc);
      if (sImg) {
        const sizePx = (state.stickerSize / 520) * dw;
        const sx = (state.stickerX / 100) * dw - sizePx / 2;
        const sy = (state.stickerY / 100) * dh - sizePx / 2;
        ctx.drawImage(sImg, sx, sy, sizePx, sizePx);
      }
    }

    // Bottom contact bar
    ctx.fillStyle = state.barColor;
    ctx.fillRect(0, dh - barH, dw, barH);
    ctx.fillStyle = barFg;
    ctx.font = `800 60px ${copy.font}`;
    ctx.textAlign = 'center';
    ctx.fillText(fitCanvasText(ctx, `☎  ${state.phone || '01711-000000'}`, dw - 96), dw / 2, dh - barH / 2);

    ctx.restore();
    return canvas;
  }

  async function handleExport(fmt = state.format) {
    const canvas = await renderCanvas();
    if (!canvas) return;
    if (fmt === 'PDF') {
      const dataUrl = canvas.toDataURL('image/png');
      const win = window.open('', '_blank', 'noopener,noreferrer');
      if (win) {
        const img = win.document.createElement('img');
        img.src = dataUrl;
        img.style.maxWidth = '100%';
        img.style.display = 'block';
        img.style.margin = '0 auto';
        win.document.body.style.margin = '0';
        win.document.body.appendChild(img);
        img.onload = () => win.print();
      }
      state.statusMsg = uiBn ? 'প্রিন্ট / PDF সংরক্ষণ ডায়ালগ খোলা হয়েছে।' : 'Print / Save as PDF window opened.';
    } else {
      const mime = fmt === 'JPG' ? 'image/jpeg' : 'image/png';
      const ext = fmt === 'JPG' ? 'jpg' : 'png';
      const blob = await new Promise((res) => canvas.toBlob(res, mime, state.quality === 'high' ? 0.95 : 0.8));
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bloodpulse-poster-${state.bloodGroup}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
      state.statusMsg = uiBn ? `পোস্টার ${ext.toUpperCase()} হিসেবে ডাউনলোড হয়েছে।` : `Poster downloaded as ${ext.toUpperCase()}.`;
    }
    const statusEl = document.getElementById('bp-r06-share-status');
    if (statusEl) statusEl.textContent = state.statusMsg;
  }

  // RIGHT: 480PX TOOL PANEL (4-tab header + scrollable content + pinned bottom action bar)
  const toolAside = document.createElement('aside');
  toolAside.className = 'bp-r06-tool-panel';
  toolAside.setAttribute('aria-label', uiBn ? 'পোস্টার ডিজাইন টুল' : 'Poster design tools');

  const tabNav = document.createElement('nav');
  tabNav.className = 'bp-r06-tabs';
  tabNav.setAttribute('aria-label', uiBn ? 'এডিটর ট্যাব' : 'Editor tabs');

  const TAB_DEFS = [
    ['design', uiBn ? 'ডিজাইন' : 'Design'],
    ['elements', uiBn ? 'উপাদান' : 'Elements'],
    ['text', uiBn ? 'লেখা' : 'Text'],
    ['color', uiBn ? 'রঙ' : 'Color'],
  ];

  function setTab(nextTab) {
    state.tab = nextTab;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', nextTab);
    window.history.replaceState({}, '', url);
    renderToolPanel();
  }

  const tabBody = document.createElement('div');
  tabBody.className = 'bp-r06-tab-body';

  const footerBar = document.createElement('div');
  footerBar.className = 'bp-r06-tool-foot';

  function renderTabs() {
    tabNav.innerHTML = '';
    TAB_DEFS.forEach(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      const active = state.tab === id;
      b.className = `bp-r06-tab${active ? ' is-active' : ''}`;
      if (active) b.setAttribute('aria-current', 'page');
      b.textContent = label;
      b.addEventListener('click', () => setTab(id));
      tabNav.appendChild(b);
    });
  }

  function buildMiniTemplateCard(tpl) {
    const btn = document.createElement('button');
    btn.type = 'button';
    const selected = state.template === tpl.id;
    btn.className = `bp-r06-tpl-btn${selected ? ' is-selected' : ''}`;
    btn.setAttribute('aria-pressed', String(selected));

    const mini = document.createElement('div');
    mini.className = 'bp-r06-mini';
    mini.style.background = tpl.bg;
    mini.style.color = contrastText(tpl.bg);

    if (selected) {
      const tick = document.createElement('span');
      tick.className = 'bp-r06-tick-badge';
      tick.innerHTML = UI_ICONS.check;
      mini.appendChild(tick);
    }
    if (tpl.id === 'clean') {
      const s = document.createElement('div');
      s.className = 'bp-r06-mini__strip';
      s.style.background = tpl.bar;
      mini.appendChild(s);
    }
    if (tpl.id === 'photo') {
      mini.style.background = 'linear-gradient(180deg, #66081F 0%, #241016 100%)';
    }

    const mTop = document.createElement('div');
    mTop.className = 'bp-r06-mini__top';
    const bName = document.createElement('span');
    bName.textContent = 'BloodPulse';
    const tTag = document.createElement('span');
    tTag.textContent = uiBn ? 'আজ' : 'Today';
    mTop.append(bName, tTag);

    const mMid = document.createElement('div');
    mMid.className = 'bp-r06-mini__mid';
    const d = document.createElement('span');
    d.className = 'bp-r06-mini__drop';
    const dFill = tpl.id === 'clean' || tpl.id === 'hope' ? tpl.bar : tpl.accent;
    d.style.background = dFill;
    d.style.color = contrastText(dFill);
    d.textContent = state.bloodGroup;
    const tx = document.createElement('div');
    tx.className = 'bp-r06-mini__tx';
    const bgTag = document.createElement('span');
    bgTag.style.background = tpl.badgeBg;
    bgTag.style.color = tpl.badgeFg;
    bgTag.textContent = uiBn ? '২ ব্যাগ' : '2 bags';
    const hTxt = document.createElement('strong');
    hTxt.textContent = uiBn ? 'জরুরি রক্ত' : 'URGENT BLOOD';
    tx.append(bgTag, hTxt);
    mMid.append(d, tx);

    const mLoc = document.createElement('div');
    mLoc.className = 'bp-r06-mini__loc';
    mLoc.textContent = uiBn ? 'ঢাকা মেডিকেল · ৬ টা' : 'Dhaka Medical · 6 PM';

    const mBar = document.createElement('div');
    mBar.className = 'bp-r06-mini__bar';
    mBar.style.background = tpl.bar;
    mBar.style.color = contrastText(tpl.bar);
    mBar.textContent = state.phone;

    mini.append(mTop, mMid, mLoc, mBar);
    const lbl = document.createElement('span');
    lbl.className = 'bp-r06-tpl-lbl';
    lbl.textContent = uiBn ? tpl.bn : tpl.en;
    btn.append(mini, lbl);
    btn.addEventListener('click', () => {
      applyTemplate(tpl.id);
      drawPreview();
      renderToolPanel();
    });
    return btn;
  }

  function renderToolPanel() {
    renderTabs();
    tabBody.innerHTML = '';
    footerBar.innerHTML = '';

    // 1) DESIGN TAB
    if (state.tab === 'design') {
      const h = document.createElement('h2');
      h.className = 'bp-r06-panel-title';
      h.textContent = uiBn ? 'টেমপ্লেটসমূহ' : 'Templates';

      const grid = document.createElement('div');
      grid.className = 'bp-r06-tpl-grid';
      TEMPLATES.forEach((tpl) => grid.appendChild(buildMiniTemplateCard(tpl)));

      const rSec = document.createElement('div');
      rSec.className = 'bp-r06-ratio-sec';
      const rLbl = document.createElement('h3');
      rLbl.className = 'bp-r06-sub-label';
      rLbl.textContent = uiBn ? 'ক্যানভাস অনুপাত' : 'Canvas ratio';
      const rRow = document.createElement('div');
      rRow.className = 'bp-r06-ratio-grid';
      Object.keys(RATIOS).forEach((k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r06-pill-choice${state.ratio === k ? ' is-active' : ''}`;
        b.dataset.r06Ratio = k;
        b.setAttribute('aria-pressed', String(state.ratio === k));
        b.textContent = k;
        b.addEventListener('click', () => {
          state.ratio = k;
          syncRatioButtons();
          drawPreview();
        });
        rRow.appendChild(b);
      });
      rSec.append(rLbl, rRow);
      tabBody.append(h, grid, rSec);

      if (state.template === 'photo') {
        const upLbl = document.createElement('label');
        upLbl.className = 'bp-r06-gallery-inline';
        upLbl.textContent = uiBn ? 'পটভূমির ছবি আপলোড করুন' : 'Upload background photo';
        const fIn = document.createElement('input');
        fIn.type = 'file';
        fIn.accept = 'image/*';
        fIn.hidden = true;
        fIn.addEventListener('change', () => {
          const f = fIn.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => { state.photoDataUrl = String(reader.result || ''); drawPreview(); };
          reader.readAsDataURL(f);
        });
        upLbl.appendChild(fIn);
        tabBody.appendChild(upLbl);
      }
    }

    // 2) ELEMENTS TAB (Search + Categories + 11 flat SVG stickers + Add from gallery)
    else if (state.tab === 'elements') {
      const h = document.createElement('h2');
      h.className = 'bp-r06-panel-title';
      h.textContent = uiBn ? 'উপাদান' : 'Elements';

      const searchWrap = document.createElement('label');
      searchWrap.className = 'bp-r06-search';
      searchWrap.innerHTML = `<span class="bp-r06-search__ic">${UI_ICONS.search}</span>`;
      const sIn = document.createElement('input');
      sIn.type = 'search';
      sIn.placeholder = uiBn ? 'উপাদান খুঁজুন' : 'Search elements';
      sIn.value = state.elSearch;
      searchWrap.appendChild(sIn);

      const catRow = document.createElement('div');
      catRow.className = 'bp-r06-cat-row';
      const CATS = ['All', 'Blood', 'People', 'Medical', 'Urgent', 'Shapes'];
      CATS.forEach((cat) => {
        const cb = document.createElement('button');
        cb.type = 'button';
        cb.className = `bp-r06-cat-chip${state.elCat === cat ? ' is-active' : ''}`;
        cb.setAttribute('aria-pressed', String(state.elCat === cat));
        cb.textContent = cat;
        cb.addEventListener('click', () => { state.elCat = cat; renderToolPanel(); });
        catRow.appendChild(cb);
      });

      const elGrid = document.createElement('div');
      elGrid.className = 'bp-r06-el-grid';

      function fillElGrid() {
        elGrid.innerHTML = '';
        const q = state.elSearch.trim().toLowerCase();
        STICKERS.filter((s) => {
          const matchCat = state.elCat === 'All' || s.cat === state.elCat;
          const matchQ = !q || s.en.toLowerCase().includes(q) || s.bn.includes(q) || s.cat.toLowerCase().includes(q);
          return matchCat && matchQ;
        }).forEach((s) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          const selected = state.stickerId === s.id && !state.stickerUrl;
          btn.className = `bp-r06-el-tile${selected ? ' is-selected' : ''}`;
          btn.setAttribute('aria-pressed', String(selected));
          const box = document.createElement('div');
          box.className = 'bp-r06-el-art';
          box.innerHTML = s.svg;
          const lbl = document.createElement('span');
          lbl.textContent = uiBn ? s.bn : s.en;
          btn.append(box, lbl);
          btn.addEventListener('click', () => {
            state.stickerUrl = '';
            state.stickerId = selected ? '' : s.id;
            drawPreview();
            renderToolPanel();
          });
          elGrid.appendChild(btn);
        });

        // 12th tile: Add from gallery (dashed border)
        const galBtn = document.createElement('button');
        galBtn.type = 'button';
        galBtn.className = 'bp-r06-el-tile is-upload';
        const upBox = document.createElement('div');
        upBox.className = 'bp-r06-el-art is-dashed';
        upBox.innerHTML = `<span class="bp-r06-up-circle">${UI_ICONS.upload}</span>`;
        const upLbl = document.createElement('span');
        upLbl.textContent = uiBn ? 'গ্যালারি থেকে যোগ' : 'Add from gallery';
        const fileIn = document.createElement('input');
        fileIn.type = 'file';
        fileIn.accept = 'image/*';
        fileIn.hidden = true;
        fileIn.addEventListener('change', () => {
          const f = fileIn.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            state.stickerId = '';
            state.stickerUrl = String(reader.result || '');
            drawPreview();
            renderToolPanel();
          };
          reader.readAsDataURL(f);
        });
        galBtn.addEventListener('click', () => fileIn.click());
        galBtn.append(upBox, upLbl, fileIn);
        elGrid.appendChild(galBtn);
      }

      sIn.addEventListener('input', () => {
        state.elSearch = sIn.value;
        fillElGrid();
      });
      fillElGrid();

      const hint = document.createElement('p');
      hint.className = 'bp-r06-hint';
      hint.textContent = uiBn
        ? 'ছবিটি সরাতে বা বড়-ছোট করতে পোস্টারে ড্র্যাগ করুন।'
        : 'Drag the image on the poster to move or resize it.';

      tabBody.append(h, searchWrap, catRow, elGrid, hint);
    }

    // 3) TEXT TAB
    else if (state.tab === 'text') {
      const h = document.createElement('h2');
      h.className = 'bp-r06-panel-title';
      h.textContent = uiBn ? 'পোস্টারের লেখা' : 'Poster text';

      const form = document.createElement('form');
      form.className = 'bp-r06-text-form';
      form.addEventListener('submit', (ev) => ev.preventDefault());

      const pair = document.createElement('div');
      pair.className = 'bp-r06-two-col';

      const makeField = (lblTxt, val, onChange, isSelect = false) => {
        const l = document.createElement('label');
        l.className = 'bp-r06-field';
        const sp = document.createElement('span');
        sp.textContent = lblTxt;
        let inp;
        if (isSelect) {
          inp = document.createElement('select');
          ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].forEach((g) => {
            const o = document.createElement('option');
            o.value = g;
            o.textContent = g;
            o.selected = g === val;
            inp.appendChild(o);
          });
          inp.addEventListener('change', () => onChange(inp.value));
        } else {
          inp = document.createElement('input');
          inp.type = 'text';
          inp.value = val;
          inp.addEventListener('input', () => onChange(inp.value));
        }
        inp.className = 'bp-r06-input';
        l.append(sp, inp);
        return l;
      };

      pair.append(
        makeField(uiBn ? 'রক্তের গ্রুপ' : 'Blood group', state.bloodGroup, (v) => { state.bloodGroup = v; drawPreview(); }, true),
        makeField(uiBn ? 'ব্যাগ' : 'Bags', state.bags, (v) => { state.bags = v; drawPreview(); })
      );

      const phoneField = document.createElement('div');
      phoneField.className = 'bp-r06-field';
      const pLbl = document.createElement('span');
      pLbl.textContent = uiBn ? 'ফোন' : 'Phone';
      const pBox = document.createElement('div');
      pBox.className = 'bp-r06-phone-lock';
      const pIn = document.createElement('input');
      pIn.type = 'tel';
      pIn.value = state.phone;
      pIn.setAttribute('aria-label', uiBn ? 'ফোন নম্বর' : 'Phone number');
      pIn.addEventListener('input', () => { state.phone = pIn.value; drawPreview(); });
      const lockIc = document.createElement('span');
      lockIc.className = 'bp-r06-lock-ic';
      lockIc.innerHTML = UI_ICONS.lock;
      pBox.append(pIn, lockIc);
      const pHint = document.createElement('p');
      pHint.className = 'bp-r06-hint';
      pHint.textContent = uiBn ? 'পোস্টারে ফোন নম্বর সর্বদা দেখানো হয়' : 'Phone number is always shown on the poster';
      phoneField.append(pLbl, pBox, pHint);

      const langWrap = document.createElement('div');
      langWrap.className = 'bp-r06-lang-sec';
      const lLbl = document.createElement('span');
      lLbl.className = 'bp-r06-sub-label';
      lLbl.textContent = uiBn ? 'ভাষা' : 'Language';
      const lSeg = document.createElement('div');
      lSeg.className = 'bp-r06-seg';
      [['bn', 'Bangla'], ['en', 'English']].forEach(([code, txt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r06-seg-btn${state.posterLang === code ? ' is-active' : ''}`;
        b.setAttribute('aria-pressed', String(state.posterLang === code));
        b.textContent = txt;
        b.addEventListener('click', () => {
          state.posterLang = code;
          if (code === 'bn' && state.bags === '2 bags needed') {
            state.bags = '২ ব্যাগ রক্ত প্রয়োজন';
            state.hospital = 'ঢাকা মেডিকেল কলেজ';
            state.time = 'আজ সন্ধ্যা ৬:০০ টা';
            state.note = 'জরুরি বিভাগ, বেড ১৪';
          } else if (code === 'en' && state.bags === '২ ব্যাগ রক্ত প্রয়োজন') {
            state.bags = '2 bags needed';
            state.hospital = 'Dhaka Medical College';
            state.time = 'Today, 6:00 PM';
            state.note = 'Emergency ward, Bed 14';
          }
          drawPreview();
          renderToolPanel();
        });
        lSeg.appendChild(b);
      });
      langWrap.append(lLbl, lSeg);

      form.append(
        pair,
        makeField(uiBn ? 'হাসপাতাল' : 'Hospital', state.hospital, (v) => { state.hospital = v; drawPreview(); }),
        makeField(uiBn ? 'কখন প্রয়োজন' : 'Needed by', state.time, (v) => { state.time = v; drawPreview(); }),
        makeField(uiBn ? 'সংক্ষিপ্ত বার্তা (ঐচ্ছিক)' : 'Short message (optional)', state.note, (v) => { state.note = v; drawPreview(); }),
        phoneField,
        langWrap
      );
      tabBody.append(h, form);
    }

    // 4) COLOR TAB (8 Aa swatches + Reset + Custom Background/Accent + Pick)
    else if (state.tab === 'color') {
      const head = document.createElement('div');
      head.className = 'bp-flow-between';
      const h = document.createElement('h2');
      h.className = 'bp-r06-panel-title';
      h.textContent = uiBn ? 'থিম' : 'Themes';
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'bp-r06-reset-link';
      resetBtn.textContent = uiBn ? 'রিসেট' : 'Reset';
      resetBtn.addEventListener('click', () => {
        applyTemplate(state.template);
        drawPreview();
        renderToolPanel();
      });
      head.append(h, resetBtn);

      const themeGrid = document.createElement('div');
      themeGrid.className = 'bp-r06-theme-grid';
      COLOR_THEMES.forEach((th) => {
        const b = document.createElement('button');
        b.type = 'button';
        const active = state.themeId === th.id;
        b.className = `bp-r06-theme-tile${active ? ' is-selected' : ''}`;
        b.style.background = th.bg;
        b.setAttribute('aria-pressed', String(active));
        b.setAttribute('aria-label', `${th.name} theme`);
        if (active) {
          const tick = document.createElement('span');
          tick.className = 'bp-r06-tick-badge is-corner';
          tick.innerHTML = UI_ICONS.check;
          b.appendChild(tick);
        }
        const top = document.createElement('div');
        top.className = 'bp-r06-theme-top';
        const aa = document.createElement('span');
        aa.style.color = contrastText(th.bg);
        aa.textContent = 'Aa';
        const dot = document.createElement('span');
        dot.className = 'bp-r06-theme-dot';
        dot.style.background = th.dot;
        top.append(aa, dot);
        const bar = document.createElement('span');
        bar.className = 'bp-r06-theme-bar';
        bar.style.background = th.bar;
        b.append(top, bar);
        b.addEventListener('click', () => {
          state.themeId = th.id;
          state.bgColor = th.bg;
          state.accentColor = th.dot;
          state.barColor = th.bar;
          drawPreview();
          renderToolPanel();
        });
        themeGrid.appendChild(b);
      });

      const custSec = document.createElement('div');
      custSec.className = 'bp-r06-custom-sec';
      const ch = document.createElement('h3');
      ch.className = 'bp-r06-sub-label';
      ch.textContent = uiBn ? 'কাস্টম' : 'Custom';
      const seg = document.createElement('div');
      seg.className = 'bp-r06-seg';
      [['bg', uiBn ? 'পটভূমি' : 'Background'], ['accent', uiBn ? 'অ্যাকসেন্ট' : 'Accent']].forEach(([tId, tLbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r06-seg-btn${state.colorTarget === tId ? ' is-active' : ''}`;
        b.setAttribute('aria-pressed', String(state.colorTarget === tId));
        b.textContent = tLbl;
        b.addEventListener('click', () => { state.colorTarget = tId; renderToolPanel(); });
        seg.appendChild(b);
      });

      const swatchRow = document.createElement('div');
      swatchRow.className = 'bp-r06-swatch-row';
      const dots = document.createElement('div');
      dots.className = 'bp-r06-dots';
      const curHex = state.colorTarget === 'bg' ? state.bgColor : state.accentColor;
      QUICK_SWATCHES.forEach((sw) => {
        const db = document.createElement('button');
        db.type = 'button';
        db.className = `bp-r06-swatch${curHex.toLowerCase() === sw.hex.toLowerCase() ? ' is-active' : ''}`;
        db.style.background = sw.hex;
        db.setAttribute('aria-label', sw.name);
        db.addEventListener('click', () => {
          state.themeId = 'custom';
          if (state.colorTarget === 'bg') state.bgColor = sw.hex;
          else state.accentColor = sw.hex;
          drawPreview();
          renderToolPanel();
        });
        dots.appendChild(db);
      });

      const pickLbl = document.createElement('label');
      pickLbl.className = 'bp-r06-pick-btn';
      pickLbl.innerHTML = `<span class="bp-r06-pick-ic">${UI_ICONS.eyedrop}</span>`;
      const pickTxt = document.createElement('span');
      pickTxt.textContent = uiBn ? 'বাছুন' : 'Pick';
      const colorIn = document.createElement('input');
      colorIn.type = 'color';
      colorIn.value = curHex;
      colorIn.className = 'bp-r06-sr-only';
      colorIn.addEventListener('input', () => {
        state.themeId = 'custom';
        if (state.colorTarget === 'bg') state.bgColor = colorIn.value;
        else state.accentColor = colorIn.value;
        drawPreview();
      });
      pickLbl.append(pickTxt, colorIn);
      swatchRow.append(dots, pickLbl);

      const autoNote = document.createElement('p');
      autoNote.className = 'bp-r06-hint';
      autoNote.textContent = uiBn
        ? 'ভালো পাঠযোগ্যতার জন্য লেখার রঙ স্বয়ংক্রিয়ভাবে পরিবর্তিত হয়।'
        : 'Text color adjusts automatically for contrast.';

      custSec.append(ch, seg, swatchRow, autoNote);
      tabBody.append(head, themeGrid, custSec);
    }

    // 5) EXPORT & SHARE PANEL (matches r06-share.html)
    else {
      const head = document.createElement('div');
      head.className = 'bp-r06-share-head';
      const h = document.createElement('h2');
      h.className = 'bp-r06-panel-title';
      h.textContent = uiBn ? 'এক্সপোর্ট ও শেয়ার' : 'Export & share';
      const sub = document.createElement('p');
      sub.className = 'bp-r06-hint';
      sub.textContent = uiBn ? 'মানুষের আপনার সাথে যোগাযোগ করার উপায় দরকার।' : 'People need a way to reach you.';
      head.append(h, sub);

      // Locked contact card
      const phCard = document.createElement('div');
      phCard.className = 'bp-r06-ph-card';
      const phL = document.createElement('div');
      phL.className = 'bp-r06-ph-card__left';
      const phIc = document.createElement('span');
      phIc.className = 'bp-r06-ph-card__ic';
      phIc.innerHTML = UI_ICONS.call;
      const phTx = document.createElement('div');
      const phNum = document.createElement('strong');
      phNum.textContent = state.phone || '01711-000000';
      const phNote = document.createElement('span');
      phNote.textContent = uiBn ? 'পোস্টারে ফোন নম্বর সর্বদা দেখানো হয়' : 'Phone number is always shown on the poster';
      phTx.append(phNum, phNote);
      phL.append(phIc, phTx);
      const lock = document.createElement('span');
      lock.className = 'bp-r06-lock-ic';
      lock.innerHTML = UI_ICONS.lock;
      phCard.append(phL, lock);

      // Format selector
      const fmtSec = document.createElement('div');
      fmtSec.className = 'bp-r06-share-sec';
      const fmtLbl = document.createElement('span');
      fmtLbl.className = 'bp-r06-sub-label';
      fmtLbl.textContent = uiBn ? 'ফরম্যাট' : 'Format';
      const fmtRow = document.createElement('div');
      fmtRow.className = 'bp-r06-ratio-grid';
      ['PNG', 'JPG', 'PDF'].forEach((f) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r06-pill-choice${state.format === f ? ' is-active' : ''}`;
        b.setAttribute('aria-pressed', String(state.format === f));
        b.textContent = f;
        b.addEventListener('click', () => { state.format = f; renderToolPanel(); });
        fmtRow.appendChild(b);
      });
      fmtSec.append(fmtLbl, fmtRow);

      // Quality selector
      const qSec = document.createElement('div');
      qSec.className = 'bp-r06-share-sec';
      const qLbl = document.createElement('span');
      qLbl.className = 'bp-r06-sub-label';
      qLbl.textContent = uiBn ? 'মান' : 'Quality';
      const qRow = document.createElement('div');
      qRow.className = 'bp-r06-two-col';
      [['high', uiBn ? 'উচ্চ (প্রিন্ট)' : 'High (Print)'], ['standard', uiBn ? 'স্ট্যান্ডার্ড' : 'Standard']].forEach(([qId, qTxt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-r06-pill-outline${state.quality === qId ? ' is-active' : ''}`;
        b.setAttribute('aria-pressed', String(state.quality === qId));
        b.textContent = qTxt;
        b.addEventListener('click', () => { state.quality = qId; renderToolPanel(); });
        qRow.appendChild(b);
      });
      qSec.append(qLbl, qRow);

      // Share targets
      const sSec = document.createElement('div');
      sSec.className = 'bp-r06-share-sec';
      const sLbl = document.createElement('span');
      sLbl.className = 'bp-r06-sub-label';
      sLbl.textContent = uiBn ? 'শেয়ার করুন' : 'Share to';
      const sGrid = document.createElement('div');
      sGrid.className = 'bp-r06-two-col';
      const shareText = `${state.bloodGroup} urgent blood needed (${state.bags}) — ${state.hospital}, ${state.time}. Call: ${state.phone}`;

      [
        [UI_ICONS.chat, 'WhatsApp', () => window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer')],
        [UI_ICONS.globe, 'Facebook', () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank', 'noopener,noreferrer')],
        [UI_ICONS.link, uiBn ? 'লিংক কপি' : 'Copy link', async () => {
          await navigator.clipboard?.writeText(shareText).catch(() => {});
          state.statusMsg = uiBn ? 'পোস্টারের তথ্য কপি করা হয়েছে।' : 'Poster details copied to clipboard.';
          const el = document.getElementById('bp-r06-share-status');
          if (el) el.textContent = state.statusMsg;
        }],
        [UI_ICONS.share, uiBn ? 'আরও' : 'More', async () => {
          if (navigator.share) {
            try {
              const canvas = await renderCanvas();
              const blob = canvas ? await canvasToPngBlob(canvas) : null;
              if (blob && typeof File === 'function') {
                const file = new File([blob], `bloodpulse-poster-${state.bloodGroup}.png`, { type: 'image/png' });
                if (!navigator.canShare || navigator.canShare({ files: [file] })) {
                  await navigator.share({ title: 'BloodPulse', text: shareText, files: [file] });
                  return;
                }
              }
              await navigator.share({ title: 'BloodPulse', text: shareText });
            } catch { /* cancelled */ }
          } else {
            await navigator.clipboard?.writeText(shareText).catch(() => {});
            state.statusMsg = uiBn ? 'পোস্টারের তথ্য কপি করা হয়েছে।' : 'Poster details copied to clipboard.';
            const el = document.getElementById('bp-r06-share-status');
            if (el) el.textContent = state.statusMsg;
          }
        }],
      ].forEach(([ic, lbl, onClick]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bp-r06-share-tile';
        b.innerHTML = `<span class="bp-r06-share-tile__ic">${ic}</span>`;
        const tx = document.createElement('span');
        tx.textContent = lbl;
        b.appendChild(tx);
        b.addEventListener('click', onClick);
        sGrid.appendChild(b);
      });
      sSec.append(sLbl, sGrid);

      // Soft-blue status banner (brand rule: soft blue for success/ready, never green)
      const statusBox = document.createElement('div');
      statusBox.className = 'bp-r06-status-box';
      statusBox.setAttribute('role', 'status');
      statusBox.innerHTML = `<span class="bp-r06-status-box__ic">${UI_ICONS.checkCircle}</span>`;
      const stP = document.createElement('p');
      stP.id = 'bp-r06-share-status';
      stP.textContent = state.statusMsg;
      statusBox.appendChild(stP);

      tabBody.append(head, phCard, fmtSec, qSec, sSec, statusBox);

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'bp-r06-foot-btn is-primary';
      dlBtn.innerHTML = `<span class="bp-r06-btn-ic">${UI_ICONS.download}</span>`;
      const dlTx = document.createElement('span');
      dlTx.textContent = state.format === 'PDF'
        ? (uiBn ? 'PDF সংরক্ষণ' : 'Save PDF')
        : (uiBn ? `${state.format} ডাউনলোড` : `Download ${state.format}`);
      dlBtn.appendChild(dlTx);
      dlBtn.addEventListener('click', () => handleExport(state.format));

      const backEd = document.createElement('button');
      backEd.type = 'button';
      backEd.className = 'bp-r06-foot-btn is-secondary';
      backEd.textContent = uiBn ? 'এডিটরে ফিরুন' : 'Back to editor';
      backEd.addEventListener('click', () => setTab('design'));
      footerBar.append(dlBtn, backEd);
      return;
    }

    // Standard bottom bar for Design / Elements / Text / Color tabs
    const dlMain = document.createElement('button');
    dlMain.type = 'button';
    dlMain.className = 'bp-r06-foot-btn is-primary';
    dlMain.innerHTML = `<span class="bp-r06-btn-ic">${UI_ICONS.download}</span>`;
    const dlTx = document.createElement('span');
    dlTx.textContent = uiBn ? 'ডাউনলোড' : 'Download';
    dlMain.appendChild(dlTx);
    dlMain.addEventListener('click', () => setTab('share'));

    const shMain = document.createElement('button');
    shMain.type = 'button';
    shMain.className = 'bp-r06-foot-btn is-secondary';
    shMain.innerHTML = `<span class="bp-r06-btn-ic">${UI_ICONS.share}</span>`;
    const shTx = document.createElement('span');
    shTx.textContent = uiBn ? 'শেয়ার' : 'Share';
    shMain.appendChild(shTx);
    shMain.addEventListener('click', () => setTab('share'));
    footerBar.append(dlMain, shMain);
  }

  toolAside.append(tabNav, tabBody, footerBar);
  workspace.append(previewPane, toolAside);
  wrap.appendChild(workspace);
  main.appendChild(wrap);

  drawPreview();
  renderToolPanel();
}

bootPage({ activeTab: 'blood', render: renderPoster });
