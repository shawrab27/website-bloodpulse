/**
 * R06 Make a poster (poster.html) — Canva-style interactive poster editor:
 *  - Every element of the template is an independent editable layer:
 *    click to select, drag to move, drag any corner to resize (smaller/bigger),
 *    drag top knob to rotate (-180° to +180°, Shift snaps 15°),
 *    double-click text/pills to rewrite inline, click × or press Delete to remove.
 *  - Transparent flat SVG sticker library (24 blood-donation elements, NO white background boxes!).
 *  - Undo, Duplicate, Bring forward, Reset layout toolbar.
 *  - All 5 Stitch tabs (?tab=design|elements|text|color|share) + exact high-res PNG/JPG/PDF export.
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { getLang } from '../shared/i18n.js';
import {
  canvasToPngBlob,
  loadImage,
  fitCanvasText,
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
  close: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  rotate: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg>',
  undo: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  layerUp: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
};

// 24 transparent blood-donation SVG stickers (NO white background boxes!)
const STICKERS = [
  // Blood
  {
    id: 'drop', cat: 'Blood', en: 'Blood drop', bn: 'রক্তের ফোঁটা',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 8C36 8 15 31 15 45C15 56.6 24.4 64 36 64C47.6 64 57 56.6 57 45C57 31 36 8 36 8Z" fill="#C30121"/><path d="M36 8C36 8 57 31 57 45C57 56.6 47.6 64 36 64V8Z" fill="#66081F" opacity="0.24"/><path d="M25 41C25 47 28 52 32.5 54" stroke="#FFFFFF" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round"/><circle cx="51" cy="22" r="5" fill="#FDE68A"/></svg>',
  },
  {
    id: 'bag', cat: 'Blood', en: 'Donation bag', bn: 'রক্তের ব্যাগ',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 6V13" stroke="#9CA3AF" stroke-width="3.5" stroke-linecap="round"/><rect x="19" y="13" width="34" height="46" rx="9" fill="#E5E7EB"/><rect x="23" y="17" width="26" height="38" rx="6" fill="#FFFFFF"/><path d="M23 36H49V50C49 52.8 46.8 55 44 55H28C25.2 55 23 52.8 23 50V36Z" fill="#C30121"/><rect x="29" y="21" width="14" height="9" rx="2" fill="#FCA5A5"/><path d="M36 40C36 40 31.5 44.5 31.5 47C31.5 49.2 33.5 51 36 51C38.5 51 40.5 49.2 40.5 47C40.5 44.5 36 40 36 40Z" fill="#FFFFFF" opacity="0.9"/><path d="M28 59V64C28 66.5 31 67 36 67" stroke="#C30121" stroke-width="3" stroke-linecap="round"/></svg>',
  },
  {
    id: 'platelet', cat: 'Blood', en: 'Platelet drop', bn: 'প্লাটিলেট',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 8C36 8 15 31 15 45C15 56.6 24.4 64 36 64C47.6 64 57 56.6 57 45C57 31 36 8 36 8Z" fill="#F59E0B"/><path d="M36 8C36 8 57 31 57 45C57 56.6 47.6 64 36 64V8Z" fill="#D97706" opacity="0.45"/><path d="M25 41C25 47 28 52 32.5 54" stroke="#FEF3C7" stroke-width="3.6" stroke-linecap="round"/><circle cx="53" cy="20" r="4" fill="#FDE047"/><circle cx="19" cy="24" r="3" fill="#FCD34D"/></svg>',
  },
  {
    id: 'ivdrip', cat: 'Blood', en: 'IV drip', bn: 'আইভি ড্রিপ',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M24 8H48" stroke="#64748B" stroke-width="4" stroke-linecap="round"/><path d="M36 8V14" stroke="#64748B" stroke-width="3.5"/><rect x="21" y="14" width="30" height="30" rx="8" fill="#E5E7EB" stroke="#94A3B8" stroke-width="2"/><path d="M23 28H49V36C49 39.3 46.3 42 43 42H29C25.7 42 23 39.3 23 36V28Z" fill="#C30121"/><path d="M36 44V52" stroke="#C30121" stroke-width="3"/><circle cx="36" cy="54" r="3.5" fill="#C30121"/><path d="M36 57.5C36 63 45 65 53 60" stroke="#C30121" stroke-width="3" stroke-linecap="round" fill="none"/></svg>',
  },
  {
    id: 'tube', cat: 'Blood', en: 'Blood tube', bn: 'টেস্ট টিউব',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><g transform="rotate(24 36 36)"><rect x="27" y="10" width="18" height="8" rx="3" fill="#66081F"/><rect x="28" y="18" width="16" height="38" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2.5"/><path d="M29.5 34H42.5V48C42.5 51.6 39.6 54.5 36 54.5C32.4 54.5 29.5 51.6 29.5 48V34Z" fill="#C30121"/><path d="M32.5 25V31" stroke="#CBD5E1" stroke-width="2.5" stroke-linecap="round"/><path d="M32.5 38V45" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="2.5" stroke-linecap="round"/></g></svg>',
  },
  {
    id: 'arms', cat: 'Blood', en: 'Donor arms', bn: 'রক্তদাতা',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><rect x="9" y="14" width="14" height="27" rx="7" fill="#FAD2B8"/><rect x="49" y="31" width="14" height="27" rx="7" fill="#FAD2B8"/><path d="M16 41C16 53 56 19 56 31" stroke="#E11D48" stroke-width="3.8" stroke-linecap="round"/><rect x="27" y="25" width="18" height="22" rx="6" fill="#C30121"/><path d="M36 30C36 30 31.8 34.8 31.8 37.5C31.8 39.8 33.7 41.7 36 41.7C38.3 41.7 40.2 39.8 40.2 37.5C40.2 34.8 36 30 36 30Z" fill="#FFFFFF"/></svg>',
  },

  // People
  {
    id: 'hands', cat: 'People', en: 'Heart hands', bn: 'হাতে হৃদয়',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 16C31.5 10 19.5 12.5 19.5 22.5C19.5 32.5 36 42 36 42C36 42 52.5 32.5 52.5 22.5C52.5 12.5 40.5 10 36 16Z" fill="#E11D48"/><path d="M36 16C40.5 10 52.5 12.5 52.5 22.5C52.5 32.5 36 42 36 42V16Z" fill="#881337" opacity="0.28"/><path d="M26 20C24.8 22 24.8 25 26.8 26.8" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2.5" stroke-linecap="round"/><path d="M11 45C14.5 40.5 21 40.5 26 44.5L34.5 51H21.5L11 45Z" fill="#FAD2B8"/><path d="M61 45C57.5 40.5 51 40.5 46 44.5L37.5 51H50.5L61 45Z" fill="#FAD2B8"/><path d="M9 49C9 45.2 13.2 43.8 17.5 45.8L32 53H40L54.5 45.8C58.8 43.8 63 45.2 63 49V59H9V49Z" fill="#64748B"/><rect x="9" y="55" width="54" height="5" rx="2.5" fill="#334155"/></svg>',
  },
  {
    id: 'family', cat: 'People', en: 'Family', bn: 'পরিবার',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><circle cx="22" cy="22" r="8.5" fill="#FAD2B8"/><path d="M10 59C10 44 14.5 35 22 35C29.5 35 34 44 34 59H10Z" fill="#C30121"/><circle cx="50" cy="23" r="8" fill="#FAD2B8"/><path d="M38 59C38 45 42.5 36 50 36C57.5 36 62 45 62 59H38Z" fill="#475569"/><circle cx="36" cy="36" r="6.5" fill="#FAD2B8"/><path d="M27 59C27 49 30.5 44.5 36 44.5C41.5 44.5 45 49 45 59H27Z" fill="#F59E0B"/></svg>',
  },
  {
    id: 'doctor', cat: 'People', en: 'Doctor', bn: 'চিকিৎসক',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><circle cx="29" cy="22" r="10.5" fill="#FAD2B8"/><path d="M18.5 20C18.5 13.5 23.5 10.5 29 10.5C34.5 10.5 39.5 13.5 39.5 20" fill="#475569"/><path d="M12 59C12 44.5 19.5 36 29 36C38.5 36 46 44.5 46 59H12Z" fill="#F1F5F9"/><path d="M25 36L29 47L33 36" fill="#C30121"/><rect x="42" y="32" width="19" height="25" rx="3.5" fill="#66081F"/><rect x="45" y="36" width="13" height="17" rx="2" fill="#FFFFFF"/><rect x="47.5" y="30" width="8" height="4" rx="1.5" fill="#64748B"/><path d="M48.5 42.5H54.5M48.5 47.5H52.5" stroke="#C30121" stroke-width="2.4" stroke-linecap="round"/></svg>',
  },
  {
    id: 'donorhero', cat: 'People', en: 'Hero badge', bn: 'রক্তদাতা ব্যাজ',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><circle cx="36" cy="36" r="26" fill="#C30121"/><circle cx="36" cy="36" r="21" stroke="#FDE68A" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M36 18C36 18 24 31 24 39.5C24 46.2 29.4 51.5 36 51.5C42.6 51.5 48 46.2 48 39.5C48 31 36 18 36 18Z" fill="#FFFFFF"/><path d="M36 33L37.5 36.2L41 36.6L38.4 39L39.1 42.4L36 40.7L32.9 42.4L33.6 39L31 36.6L34.5 36.2L36 33Z" fill="#C30121"/></svg>',
  },
  {
    id: 'carecircle', cat: 'People', en: 'Care circle', bn: 'কেয়ার সার্কেল',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><circle cx="36" cy="36" r="23" stroke="#FCA5A5" stroke-width="3" stroke-dasharray="6 4"/><circle cx="36" cy="36" r="9.5" fill="#C30121"/><circle cx="36" cy="13" r="6" fill="#FFFFFF" stroke="#C30121" stroke-width="3"/><circle cx="59" cy="36" r="6" fill="#FFFFFF" stroke="#C30121" stroke-width="3"/><circle cx="36" cy="59" r="6" fill="#FFFFFF" stroke="#C30121" stroke-width="3"/><circle cx="13" cy="36" r="6" fill="#FFFFFF" stroke="#C30121" stroke-width="3"/></svg>',
  },

  // Medical
  {
    id: 'hospital', cat: 'Medical', en: 'Hospital', bn: 'হাসপাতাল',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><rect x="11" y="26" width="50" height="35" rx="4" fill="#E2E8F0"/><rect x="19" y="14" width="34" height="47" rx="4" fill="#FFFFFF"/><rect x="26" y="9" width="20" height="10" rx="3" fill="#C30121"/><path d="M36 19V31M30 25H42" stroke="#C30121" stroke-width="4.2" stroke-linecap="round"/><rect x="24" y="38" width="8" height="8" rx="1.5" fill="#BFDBFE"/><rect x="40" y="38" width="8" height="8" rx="1.5" fill="#BFDBFE"/><rect x="31" y="49" width="10" height="12" rx="2" fill="#475569"/></svg>',
  },
  {
    id: 'ambulance', cat: 'Medical', en: 'Ambulance', bn: 'অ্যাম্বুলেন্স',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><rect x="22" y="17" width="9" height="5" rx="2" fill="#EF4444"/><path d="M8 25C8 22.8 9.8 21 12 21H43L59 33V49C59 50.7 57.7 52 56 52H11C9.3 52 8 50.7 8 49V25Z" fill="#FFFFFF"/><path d="M8 38H59V46H8V38Z" fill="#C30121"/><path d="M44 24H51L57 33H44V24Z" fill="#93C5FD"/><path d="M23 26V34M19 30H27" stroke="#C30121" stroke-width="3.8" stroke-linecap="round"/><circle cx="21" cy="52" r="6.5" fill="#1E293B"/><circle cx="21" cy="52" r="2.6" fill="#E2E8F0"/><circle cx="49" cy="52" r="6.5" fill="#1E293B"/><circle cx="49" cy="52" r="2.6" fill="#E2E8F0"/></svg>',
  },
  {
    id: 'medcross', cat: 'Medical', en: 'Medical cross', bn: 'মেডিকেল ক্রস',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><circle cx="36" cy="36" r="28" fill="#FFFFFF"/><path d="M36 18V54M18 36H54" stroke="#C30121" stroke-width="13" stroke-linecap="round"/></svg>',
  },
  {
    id: 'firstaid', cat: 'Medical', en: 'First aid kit', bn: 'ফার্স্ট এইড',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M26 22V17C26 14.8 27.8 13 30 13H42C44.2 13 46 14.8 46 17V22" stroke="#94A3B8" stroke-width="4.5" stroke-linecap="round"/><rect x="10" y="22" width="52" height="36" rx="8" fill="#FFFFFF"/><rect x="10" y="22" width="52" height="10" rx="5" fill="#E2E8F0"/><path d="M36 33V49M28 41H44" stroke="#C30121" stroke-width="6" stroke-linecap="round"/></svg>',
  },
  {
    id: 'steth', cat: 'Medical', en: 'Stethoscope', bn: 'স্টেথোস্কোপ',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M18 14V26C18 34.8 24.7 42 33 42C41.3 42 48 34.8 48 26V14" stroke="#E2E8F0" stroke-width="4.5" stroke-linecap="round"/><circle cx="18" cy="12" r="3.5" fill="#C30121"/><circle cx="48" cy="12" r="3.5" fill="#C30121"/><path d="M33 42V51C33 57 38 61 44 61C50 61 55 57 55 51V44" stroke="#E2E8F0" stroke-width="4.5" stroke-linecap="round"/><circle cx="55" cy="40" r="7" fill="#C30121" stroke="#FFFFFF" stroke-width="3"/></svg>',
  },
  {
    id: 'bandage', cat: 'Medical', en: 'Care bandage', bn: 'ব্যান্ডেজ',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><g transform="rotate(-35 36 36)"><rect x="8" y="25" width="56" height="22" rx="11" fill="#FDE6C4"/><rect x="24" y="25" width="24" height="22" fill="#FFFFFF" opacity="0.9"/><circle cx="18" cy="33" r="1.8" fill="#D97706" opacity="0.5"/><circle cx="18" cy="39" r="1.8" fill="#D97706" opacity="0.5"/><circle cx="54" cy="33" r="1.8" fill="#D97706" opacity="0.5"/><circle cx="54" cy="39" r="1.8" fill="#D97706" opacity="0.5"/><path d="M36 30.5V41.5M30.5 36H41.5" stroke="#C30121" stroke-width="3.2" stroke-linecap="round"/></g></svg>',
  },

  // Urgent
  {
    id: 'heartbeat', cat: 'Urgent', en: 'Heartbeat', bn: 'হৃৎস্পন্দন',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><rect x="7" y="17" width="58" height="38" rx="10" fill="#1F1A1A" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="3"/><path d="M12 36H24L29.5 22L36 50L42 29L46.5 36H60" stroke="#F43F5E" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="54" cy="24" r="3" fill="#FDE047"/></svg>',
  },
  {
    id: 'clock', cat: 'Urgent', en: 'Clock', bn: 'সময়',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><circle cx="36" cy="36" r="24" fill="#FFFFFF"/><path d="M36 17A19 19 0 0 1 55 36H36V17Z" fill="#FCA5A5"/><path d="M36 23V36L45 42" stroke="#C30121" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="36" cy="36" r="3.5" fill="#66081F"/></svg>',
  },
  {
    id: 'urgentstar', cat: 'Urgent', en: 'SOS starburst', bn: 'জরুরি ব্যাজ',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 4L43 16L57 12L54 26L68 33L56 41L62 55L47 54L41 68L32 56L19 63L20 48L6 44L17 34L10 21L25 22L28 8L36 4Z" fill="#FACC15"/><path d="M36 21V39" stroke="#991B1B" stroke-width="6.5" stroke-linecap="round"/><circle cx="36" cy="49" r="3.8" fill="#991B1B"/></svg>',
  },
  {
    id: 'ribbon', cat: 'Urgent', en: 'Hope ribbon', bn: 'রিবন',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 10C26 10 21 17.5 21 25C21 35 39 51 47 62L55 56C47 45 31 32 31 25C31 21 33 19 36 19C39 19 41 21 41 25C41 32 25 45 17 56L25 62C33 51 51 35 51 25C51 17.5 46 10 36 10Z" fill="#E11D48"/></svg>',
  },

  // Shapes
  {
    id: 'pin', cat: 'Shapes', en: 'Location pin', bn: 'অবস্থান',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 9C23.8 9 14 18.8 14 31C14 46.8 36 62 36 62C36 62 58 46.8 58 31C58 18.8 48.2 9 36 9Z" fill="#EF4444"/><path d="M36 9C48.2 9 58 18.8 58 31C58 46.8 36 62 36 62V9Z" fill="#991B1B" opacity="0.25"/><circle cx="36" cy="30" r="10" fill="#FFFFFF"/><circle cx="36" cy="30" r="4.5" fill="#C30121"/></svg>',
  },
  {
    id: 'heart', cat: 'Shapes', en: 'Heart', bn: 'হৃদয়',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 61C36 61 11 45.2 11 26.8C11 17.8 18 11 26.5 11C31.5 11 34.4 13.7 36 16.5C37.6 13.7 40.5 11 45.5 11C54 11 61 17.8 61 26.8C61 45.2 36 61 36 61Z" fill="#F43F5E"/><path d="M21 24C21 20 23.5 17 27 17" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="3.5" stroke-linecap="round"/></svg>',
  },
  {
    id: 'shield', cat: 'Shapes', en: 'Verified shield', bn: 'যাচাইকৃত শিল্ড',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" fill="none"><path d="M36 7L12 17V34.5C12 49.5 22.3 61.8 36 66C49.7 61.8 60 49.5 60 34.5V17L36 7Z" fill="#2563EB"/><path d="M25.5 36.5L32.8 43.8L47 29.5" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
];

// 8 curated Stitch theme swatches (Color tab)
const COLOR_THEMES = [
  { id: 'blush', name: 'Warm Blush', bg: '#FDF3F3', accent: '#C30121', bar: '#66081F', dot: '#C30121' },
  { id: 'white', name: 'Pure White', bg: '#FFFFFF', accent: '#C30121', bar: '#C30121', dot: '#C30121' },
  { id: 'maroon', name: 'Deep Maroon', bg: '#66081F', accent: '#C30121', bar: '#C30121', dot: '#FFEDEB' },
  { id: 'crimson', name: 'Crimson', bg: '#C30121', accent: '#FFFFFF', bar: '#1F1A1A', dot: '#FFFFFF' },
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

// 1 kept classic ("Urgent") + 6 new clean editable templates inspired by user references
const TEMPLATES = [
  { id: 'urgent', en: 'Urgent', bn: 'জরুরি', bg: '#C30121', accent: '#FFFFFF', bar: '#1F1A1A', highlight: '#FFE4E6' },
  { id: 'pulsedark', en: 'Pulse Dark', bn: 'পালস ডার্ক', bg: '#0F172A', accent: '#E11D48', bar: '#C30121', highlight: '#F43F5E' },
  { id: 'minimal', en: 'Minimal Square', bn: 'মিনিমাল', bg: '#FAF7F7', accent: '#C30121', bar: '#C30121', highlight: '#C30121' },
  { id: 'banner', en: 'Bold Banner', bn: 'বোল্ড ব্যানার', bg: '#B9001A', accent: '#FFFFFF', bar: '#1F1A1A', highlight: '#C30121' },
  { id: 'bag', en: 'Clean Bag', bn: 'ব্লাড ব্যাগ', bg: '#FFFBFB', accent: '#C30121', bar: '#C30121', highlight: '#C30121' },
  { id: 'diagonal', en: 'Diagonal Split', bn: 'ডায়াগোনাল', bg: '#FFFFFF', accent: '#C30121', bar: '#C30121', highlight: '#C30121' },
  { id: 'rounded', en: 'Rounded Card', bn: 'রাউন্ডেড কার্ড', bg: '#7A0C20', accent: '#FFEDEB', bar: '#4A0714', highlight: '#FF8FA3' },
];

const RATIOS = {
  '1:1': { w: 1080, h: 1080, aspect: 1 },
  '4:5': { w: 1080, h: 1350, aspect: 4 / 5 },
  '9:16': { w: 1080, h: 1920, aspect: 9 / 16 },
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

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function makeTemplateLayers(tplId, state) {
  const pBn = state.posterLang === 'bn';
  const g = state.bloodGroup;
  const bags = state.bags;
  const h = state.hospital;
  const t = state.time;
  const n = state.note;
  const emerg = pBn ? 'জরুরি' : 'EMERGENCY';
  const urgent3 = pBn ? 'জরুরি\nরক্ত\nপ্রয়োজন' : 'URGENT\nBLOOD\nNEEDED';

  const shortBags = String(bags || '').replace(/\s*needed$/i, '').trim() || bags;
  if (tplId === 'pulsedark') {
    return [
      { id: 'brand', type: 'brand', x: 22, y: 10, scale: 0.92, rotation: 0 },
      { id: 'todayPill', type: 'pill', variant: 'accent', text: `▲ ${emerg}`, x: 77, y: 10, scale: 0.92, rotation: 0 },
      { id: 'dropBadge', type: 'dropBadge', text: g, sub: shortBags, x: 25, y: 40, scale: 1.15, rotation: 0 },
      { id: 'div1', type: 'vDivider', x: 47, y: 41, scale: 1, rotation: 0 },
      { id: 'headline', type: 'headlineAccent', text: urgent3, x: 72, y: 41, scale: 0.95, rotation: 0 },
      { id: 'hospital', type: 'detail', icon: 'hospital', text: h, x: 35, y: 65, scale: 0.92, rotation: 0 },
      { id: 'time', type: 'detail', icon: 'clock', text: t, x: 29, y: 72, scale: 0.92, rotation: 0 },
      { id: 'note', type: 'detail', icon: 'info', text: n, x: 34, y: 79, scale: 0.92, rotation: 0 },
    ];
  }

  if (tplId === 'minimal') {
    return [
      { id: 'brand', type: 'brand', x: 22, y: 10, scale: 0.92, rotation: 0 },
      { id: 'todayPill', type: 'pill', variant: 'soft', text: emerg, x: 78, y: 10, scale: 0.96, rotation: 0 },
      { id: 'dropBadge', type: 'squareBadge', text: g, sub: shortBags, x: 24, y: 40, scale: 1.05, rotation: 0 },
      { id: 'div1', type: 'vDivider', x: 46, y: 40, scale: 1, rotation: 0 },
      { id: 'headline', type: 'headlineAccent', text: urgent3, x: 72, y: 40, scale: 0.95, rotation: 0 },
      { id: 'hospital', type: 'detail', icon: 'hospital', text: h, x: 35, y: 65, scale: 0.92, rotation: 0 },
      { id: 'time', type: 'detail', icon: 'clock', text: t, x: 29, y: 72, scale: 0.92, rotation: 0 },
      { id: 'note', type: 'detail', icon: 'info', text: n, x: 34, y: 79, scale: 0.92, rotation: 0 },
    ];
  }

  if (tplId === 'banner') {
    return [
      { id: 'brand', type: 'brand', x: 22, y: 10, scale: 0.92, rotation: 0 },
      { id: 'headline', type: 'bannerHeadline', text: urgent3, x: 48, y: 34, scale: 1.0, rotation: -4 },
      { id: 'dropBadge', type: 'comboPill', text: g, sub: shortBags, x: 50, y: 58, scale: 1.0, rotation: 0 },
      { id: 'hospital', type: 'detail', icon: 'hospital', text: h, x: 50, y: 69, scale: 0.88, rotation: 0 },
      { id: 'time', type: 'detail', icon: 'clock', text: t, x: 50, y: 75, scale: 0.88, rotation: 0 },
      { id: 'note', type: 'detail', icon: 'info', text: n, x: 50, y: 81, scale: 0.88, rotation: 0 },
    ];
  }

  if (tplId === 'bag') {
    return [
      { id: 'brand', type: 'brand', x: 22, y: 10, scale: 0.92, rotation: 0 },
      { id: 'dropBadge', type: 'bagBadge', text: g, sub: shortBags, x: 25, y: 47, scale: 1.08, rotation: 0 },
      { id: 'headline', type: 'headlineAccent', text: urgent3, x: 70, y: 34, scale: 0.96, rotation: 0 },
      { id: 'div1', type: 'hDivider', x: 64, y: 52, scale: 1, rotation: 0 },
      { id: 'hospital', type: 'detail', icon: 'hospital', text: h, x: 67, y: 61, scale: 0.88, rotation: 0 },
      { id: 'time', type: 'detail', icon: 'clock', text: t, x: 62, y: 68, scale: 0.88, rotation: 0 },
      { id: 'note', type: 'detail', icon: 'info', text: n, x: 66, y: 75, scale: 0.88, rotation: 0 },
    ];
  }

  if (tplId === 'diagonal') {
    return [
      { id: 'brand', type: 'brand', x: 22, y: 10, scale: 0.92, rotation: 0 },
      { id: 'headline', type: 'headlineAccent', text: urgent3, x: 32, y: 38, scale: 0.98, rotation: 0 },
      { id: 'dropBadge', type: 'dropBadge', text: g, sub: shortBags, x: 78, y: 44, scale: 1.15, rotation: 0 },
      { id: 'hospital', type: 'detail', icon: 'hospital', text: h, x: 33, y: 63, scale: 0.9, rotation: 0 },
      { id: 'time', type: 'detail', icon: 'clock', text: t, x: 27, y: 70, scale: 0.9, rotation: 0 },
      { id: 'note', type: 'detail', icon: 'info', text: n, x: 32, y: 77, scale: 0.9, rotation: 0 },
    ];
  }

  if (tplId === 'rounded') {
    return [
      { id: 'brand', type: 'brand', x: 50, y: 10, scale: 0.92, rotation: 0 },
      { id: 'headline', type: 'headlineAccent', text: urgent3, align: 'center', x: 50, y: 35, scale: 1.02, rotation: 0 },
      { id: 'dropBadge', type: 'dropBadge', text: g, sub: '', x: 26, y: 68, scale: 0.82, rotation: 0 },
      { id: 'div1', type: 'vDivider', x: 40, y: 68, scale: 0.78, rotation: 0 },
      { id: 'hospital', type: 'detail', icon: 'hospital', text: h, x: 64, y: 61, scale: 0.85, rotation: 0 },
      { id: 'time', type: 'detail', icon: 'clock', text: t, x: 58, y: 68, scale: 0.85, rotation: 0 },
      { id: 'note', type: 'detail', icon: 'info', text: n, x: 63, y: 75, scale: 0.85, rotation: 0 },
    ];
  }

  // Default kept classic: "urgent"
  return [
    { id: 'brand', type: 'brand', x: 23, y: 11, scale: 1, rotation: 0 },
    { id: 'todayPill', type: 'pill', variant: 'accent', text: pBn ? 'আজ রক্ত প্রয়োজন' : 'Blood needed today', x: 76, y: 11, scale: 0.92, rotation: 0 },
    { id: 'dropBadge', type: 'dropBadge', text: g, sub: '', x: 20, y: 38, scale: 1, rotation: 0 },
    { id: 'bagsPill', type: 'pill', variant: 'bar', text: bags, x: 54, y: 26, scale: 0.95, rotation: 0 },
    { id: 'headline', type: 'headline', text: pBn ? 'জরুরি\nরক্ত প্রয়োজন' : 'URGENT\nBLOOD NEEDED', x: 65, y: 41, scale: 0.95, rotation: 0 },
    { id: 'hospital', type: 'detail', icon: 'hospital', text: h, x: 35, y: 63, scale: 0.94, rotation: 0 },
    { id: 'time', type: 'detail', icon: 'clock', text: t, x: 29, y: 70, scale: 0.94, rotation: 0 },
    { id: 'note', type: 'detail', icon: 'info', text: n, x: 34, y: 77, scale: 0.94, rotation: 0 },
  ];
}

function makeDefaultLayers(state) {
  return makeTemplateLayers(state.template || 'urgent', state);
}

function templateBackdropSvg(tplId, accentHex, bgHex) {
  const isLight = getLuminance(bgHex) > 0.45;
  if (tplId === 'pulsedark') {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-r06-backdrop-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="380" cy="390" r="170" fill="${accentHex}" opacity="0.16"/>
      <path d="M210 300 H282 L298 256 L316 334 L334 282 L348 300 H404" fill="none" stroke="${accentHex}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
    </svg>`;
  }
  if (tplId === 'minimal') {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-r06-backdrop-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="360" cy="18" r="118" fill="${accentHex}" opacity="0.1"/>
      <circle cx="390" cy="350" r="95" fill="${accentHex}" opacity="0.08"/>
      <rect x="28" y="222" width="235" height="106" rx="16" fill="none" stroke="${accentHex}" stroke-opacity="0.22" stroke-width="2"/>
    </svg>`;
  }
  if (tplId === 'banner') {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-r06-backdrop-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <polygon points="0,0 245,0 130,400 0,400" fill="#000000" opacity="0.14"/>
      <circle cx="360" cy="40" r="90" fill="#FFFFFF" opacity="0.06"/>
    </svg>`;
  }
  if (tplId === 'bag') {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-r06-backdrop-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <circle cx="375" cy="15" r="96" fill="${accentHex}" opacity="0.14"/>
      <circle cx="15" cy="370" r="88" fill="${accentHex}" opacity="0.1"/>
    </svg>`;
  }
  if (tplId === 'diagonal') {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-r06-backdrop-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <polygon points="300,0 400,0 400,400 185,400" fill="${accentHex}"/>
      <polygon points="265,0 290,0 175,400 150,400" fill="${accentHex}" opacity="0.18"/>
    </svg>`;
  }
  if (tplId === 'rounded') {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-r06-backdrop-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M0 95 Q190 40 400 150 V400 H0 Z" fill="#FFFFFF" opacity="0.05"/>
      <rect x="28" y="214" width="344" height="114" rx="57" fill="#FFEDEB" opacity="0.96"/>
    </svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" class="bp-r06-backdrop-svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M335 72 C335 72 260 162 260 218 C260 262 293.6 296 335 296 C376.4 296 410 262 410 218 C410 162 335 72 335 72Z" fill="${isLight ? '#000000' : '#FFFFFF'}" opacity="0.11"/>
  </svg>`;
}

function renderPoster(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-poster');

  const uiBn = getLang() === 'bn';
  const params = new URLSearchParams(window.location.search);
  const initTab = ['design', 'elements', 'text', 'color', 'share'].includes(params.get('tab'))
    ? params.get('tab')
    : 'design';

  let uidCounter = 1;
  const nextUid = (prefix) => `${prefix}-${uidCounter++}`;

  const state = {
    tab: initTab,
    template: 'urgent',
    themeId: 'crimson',
    ratio: '1:1',
    bgColor: '#C30121',
    accentColor: '#FFFFFF',
    barColor: '#1F1A1A',
    highlightColor: '#FFE4E6',
    colorTarget: 'bg',
    posterLang: uiBn ? 'bn' : 'en',
    bloodGroup: 'B+',
    bags: uiBn ? '২ ব্যাগ রক্ত প্রয়োজন' : '2 bags needed',
    hospital: uiBn ? 'ঢাকা মেডিকেল কলেজ' : 'Dhaka Medical College',
    time: uiBn ? 'আজ সন্ধ্যা ৬:০০ টা' : 'Today, 6:00 PM',
    note: uiBn ? 'জরুরি বিভাগ, বেড ১৪' : 'Emergency ward, Bed 14',
    phone: '01711-000000',
    photoDataUrl: '',
    elSearch: '',
    elCat: 'All',
    layers: [],
    selectedId: null,
    editingId: null,
    history: [],
    format: 'PNG',
    quality: 'high',
    statusMsg: uiBn ? 'পোস্টার ডাউনলোড বা শেয়ার করার জন্য প্রস্তুত।' : 'Poster ready to download or share.',
  };
  state.layers = makeDefaultLayers(state);

  function pushHistory() {
    state.history.push(JSON.stringify({
      layers: state.layers,
      bgColor: state.bgColor,
      accentColor: state.accentColor,
      barColor: state.barColor,
      bloodGroup: state.bloodGroup,
      bags: state.bags,
      hospital: state.hospital,
      time: state.time,
      note: state.note,
      phone: state.phone,
    }));
    if (state.history.length > 30) state.history.shift();
  }

  function undo() {
    const snap = state.history.pop();
    if (!snap) return;
    const data = JSON.parse(snap);
    Object.assign(state, data);
    state.selectedId = null;
    state.editingId = null;
    drawPreview();
    renderToolPanel();
  }

  function syncFieldFromLayer(layer) {
    if (!layer) return;
    if (layer.id === 'dropBadge') state.bloodGroup = layer.text;
    else if (layer.id === 'bagsPill') state.bags = layer.text;
    else if (layer.id === 'hospital') state.hospital = layer.text;
    else if (layer.id === 'time') state.time = layer.text;
    else if (layer.id === 'note') state.note = layer.text;
  }

  function syncLayerFromField(id, text) {
    const l = state.layers.find((x) => x.id === id);
    if (l) l.text = text;
    if (id === 'bagsPill') {
      const b = state.layers.find((x) => x.id === 'dropBadge' && 'sub' in x);
      if (b) b.sub = text;
    }
  }

  // 1) FULL-BLEED BLUSH HERO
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
    ? 'যেকোনো উপাদান ক্লিক করে সরান, বড়-ছোট করুন, ঘোরান, লিখুন বা মুছে ফেলুন।'
    : 'Click any item to move, resize, rotate, double-click to edit text, or delete.';
  heroCopy.append(h1, lead);

  heroInner.append(crumbRow, heroCopy);
  heroBand.appendChild(heroInner);
  main.appendChild(heroBand);

  // 2) MAIN 1200PX WORKSPACE CARD
  const wrap = document.createElement('div');
  wrap.className = 'bp-r06-wrap';

  const workspace = document.createElement('div');
  workspace.className = 'bp-r06-workspace';

  // LEFT: LIVE EDITABLE CANVAS STAGE + MINI TOOLBAR + RATIO SWITCHER
  const previewPane = document.createElement('section');
  previewPane.className = 'bp-r06-preview-pane';
  previewPane.setAttribute('aria-label', uiBn ? 'লাইভ পোস্টার ক্যানভাস' : 'Live editable poster canvas');

  // Top-right corner Undo / Reset buttons inside the template preview pane
  const cornerUndo = document.createElement('div');
  cornerUndo.className = 'bp-r06-corner-tools';

  const undoBtn = document.createElement('button');
  undoBtn.type = 'button';
  undoBtn.className = 'bp-r06-corner-btn';
  undoBtn.title = uiBn ? 'আগের অবস্থা (Undo)' : 'Undo';
  undoBtn.setAttribute('aria-label', uiBn ? 'আগের অবস্থা' : 'Undo');
  undoBtn.innerHTML = UI_ICONS.undo;
  undoBtn.addEventListener('click', undo);

  const resetCanvasBtn = document.createElement('button');
  resetCanvasBtn.type = 'button';
  resetCanvasBtn.className = 'bp-r06-corner-btn';
  resetCanvasBtn.title = uiBn ? 'টেমপ্লেট রিসেট' : 'Reset template';
  resetCanvasBtn.setAttribute('aria-label', uiBn ? 'রিসেট' : 'Reset template');
  resetCanvasBtn.innerHTML = UI_ICONS.rotate;
  resetCanvasBtn.addEventListener('click', () => {
    pushHistory();
    state.layers = makeDefaultLayers(state);
    state.selectedId = null;
    state.editingId = null;
    drawPreview();
  });

  cornerUndo.append(undoBtn, resetCanvasBtn);

  const stageArea = document.createElement('div');
  stageArea.className = 'bp-r06-stage-area';

  const posterBox = document.createElement('div');
  posterBox.className = 'bp-r06-poster';

  // Deselect when clicking empty area
  posterBox.addEventListener('pointerdown', (ev) => {
    if (ev.target === posterBox || ev.target.classList.contains('bp-r06-poster__wm') || ev.target.closest('.bp-r06-poster__wm')) {
      if (state.selectedId || state.editingId) {
        state.selectedId = null;
        state.editingId = null;
        drawPreview();
      }
    }
  });
  stageArea.addEventListener('pointerdown', (ev) => {
    if (ev.target === stageArea && (state.selectedId || state.editingId)) {
      state.selectedId = null;
      state.editingId = null;
      drawPreview();
    }
  });

  // Delete selected layer via Delete / Backspace key
  document.addEventListener('keydown', (ev) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && state.selectedId) {
      ev.preventDefault();
      pushHistory();
      state.layers = state.layers.filter((l) => l.id !== state.selectedId);
      state.selectedId = null;
      drawPreview();
    } else if (ev.key === 'Escape' && (state.selectedId || state.editingId)) {
      state.selectedId = null;
      state.editingId = null;
      drawPreview();
    }
  });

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

  const tipLine = document.createElement('p');
  tipLine.className = 'bp-r06-canvas-tip';
  tipLine.textContent = uiBn
    ? 'টিপ: যেকোনো লেখায় ডাবল-ক্লিক করে সম্পাদনা করুন · কোণ টেনে বড়-ছোট · উপরের বৃত্ত টেনে ঘোরান · Delete চাপলে মুছে যাবে।'
    : 'Tip: Double-click any text to rewrite · Drag corners to resize · Drag top knob to rotate · Press Delete to remove.';

  stageArea.appendChild(posterBox);
  previewPane.append(cornerUndo, stageArea, ratioBar, tipLine);

  function getPosterFont() {
    return state.posterLang === 'bn' ? '"Anek Bangla", sans-serif' : '"Anek Latin", "Inter", sans-serif';
  }

  function fitPosterBox() {
    if (stageArea.clientWidth < 40 || stageArea.clientHeight < 40) return;
    const r = RATIOS[state.ratio];
    const sw = Math.max(180, stageArea.clientWidth - 16);
    const sh = Math.max(220, stageArea.clientHeight - 16);
    const fitH = Math.min(sh, sw / r.aspect);
    const fitW = fitH * r.aspect;
    posterBox.style.width = `${Math.round(fitW)}px`;
    posterBox.style.height = `${Math.round(fitH)}px`;
    posterBox.style.maxWidth = '100%';
    posterBox.style.maxHeight = '100%';
    const pu = clamp(Math.min(fitW, fitH) / 480, 0.56, 1.06);
    posterBox.style.setProperty('--pu', String(pu));
  }

  window.addEventListener('resize', () => {
    fitPosterBox();
  });
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => fitPosterBox());
    ro.observe(stageArea);
  }
  requestAnimationFrame(() => fitPosterBox());

  function applyTemplate(tplId) {
    const tpl = TEMPLATES.find((t) => t.id === tplId) || TEMPLATES[0];
    state.template = tpl.id;
    state.bgColor = tpl.bg;
    state.accentColor = tpl.accent;
    state.barColor = tpl.bar;
    state.highlightColor = tpl.highlight || tpl.accent;
    state.themeId = tpl.id === 'urgent' ? 'crimson' : tpl.id === 'minimal' || tpl.id === 'bag' || tpl.id === 'diagonal' ? 'white' : tpl.id === 'rounded' ? 'maroon' : 'custom';
    state.layers = makeTemplateLayers(tpl.id, state);
    state.selectedId = null;
    state.editingId = null;
  }

  function buildLayerContent(layer, fg, barFg) {
    const content = document.createElement('div');
    content.className = 'bp-r06-layer__inner';
    const isRoundedDetail = state.template === 'rounded' && layer.type === 'detail';
    const effectiveFg = isRoundedDetail ? '#1F1A1A' : fg;

    if (layer.type === 'brand') {
      content.classList.add('bp-r06-poster__brand');
      content.style.color = fg;
      const logoWrap = document.createElement('span');
      logoWrap.className = 'bp-r06-poster__logo-wrap';
      const img = document.createElement('img');
      img.src = logoUrl;
      img.alt = 'BloodPulse';
      img.draggable = false;
      logoWrap.appendChild(img);
      const name = document.createElement('strong');
      name.textContent = 'BloodPulse';
      content.append(logoWrap, name);
      return content;
    }

    if (layer.type === 'pill') {
      content.classList.add('bp-r06-poster__pill');
      const isBar = layer.variant === 'bar';
      const isSoft = layer.variant === 'soft';
      const bg = isBar ? state.barColor : isSoft ? '#FDE4E7' : state.accentColor;
      content.style.background = bg;
      content.style.color = isBar ? barFg : isSoft ? '#C30121' : contrastText(bg);
      content.textContent = layer.text;
      return content;
    }

    if (layer.type === 'dropBadge') {
      content.classList.add('bp-r06-poster__drop');
      const fill = state.template === 'rounded' ? '#C30121' : state.template === 'diagonal' ? '#FFFFFF' : state.accentColor;
      content.appendChild(createDropSvgEl(layer.text, fill, contrastText(fill)));
      if (layer.sub) {
        const sub = document.createElement('span');
        sub.className = 'bp-r06-drop-sub';
        sub.style.color = contrastText(fill);
        sub.textContent = layer.sub;
        content.appendChild(sub);
      }
      return content;
    }

    if (layer.type === 'squareBadge') {
      content.classList.add('bp-r06-sq-badge');
      content.style.background = state.accentColor;
      content.style.color = contrastText(state.accentColor);
      const big = document.createElement('strong');
      big.textContent = layer.text;
      content.appendChild(big);
      if (layer.sub) {
        const sm = document.createElement('span');
        sm.textContent = layer.sub;
        content.appendChild(sm);
      }
      return content;
    }

    if (layer.type === 'bagBadge') {
      content.classList.add('bp-r06-bag-badge');
      content.innerHTML = `<svg viewBox="0 0 110 156" class="bp-r06-bag-svg" aria-hidden="true">
        <path d="M55 4V16" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>
        <rect x="14" y="16" width="82" height="108" rx="18" fill="#E2E8F0"/>
        <rect x="20" y="22" width="70" height="96" rx="13" fill="#FFFFFF"/>
        <path d="M20 40H90V105C90 112.2 84.2 118 77 118H33C25.8 118 20 112.2 20 105V40Z" fill="${state.accentColor}"/>
        <rect x="22" y="48" width="66" height="44" rx="8" fill="#FFFFFF"/>
        <rect x="46" y="124" width="18" height="10" rx="3" fill="#94A3B8"/>
        <path d="M55 134V154" stroke="${state.accentColor}" stroke-width="5" stroke-linecap="round"/>
      </svg>`;
      const label = document.createElement('div');
      label.className = 'bp-r06-bag-label';
      const big = document.createElement('strong');
      big.textContent = layer.text;
      label.appendChild(big);
      if (layer.sub) {
        const sm = document.createElement('span');
        sm.textContent = layer.sub;
        label.appendChild(sm);
      }
      content.appendChild(label);
      return content;
    }

    if (layer.type === 'comboPill') {
      content.classList.add('bp-r06-combo-pill');
      const d = document.createElement('span');
      d.className = 'bp-r06-combo-drop';
      d.style.background = state.bgColor;
      d.style.color = '#FFFFFF';
      d.textContent = layer.text;
      const bar = document.createElement('span');
      bar.className = 'bp-r06-combo-sep';
      const s = document.createElement('strong');
      s.style.color = state.bgColor;
      s.textContent = layer.sub || '2 bags';
      content.append(d, bar, s);
      return content;
    }

    if (layer.type === 'bannerHeadline') {
      content.classList.add('bp-r06-banner-box');
      const lines = String(layer.text || '').split('\n');
      lines.forEach((ln, i) => {
        const sp = document.createElement('span');
        sp.textContent = ln;
        if (i === 1) sp.style.color = state.highlightColor || '#C30121';
        content.appendChild(sp);
      });
      return content;
    }

    if (layer.type === 'headlineAccent') {
      content.classList.add('bp-r06-poster__headline', 'is-accented');
      if (layer.align === 'center') content.style.textAlign = 'center';
      content.style.color = layer.customColor || fg;
      const lines = String(layer.text || '').split('\n');
      lines.forEach((ln, i) => {
        const sp = document.createElement('span');
        sp.className = 'bp-r06-hl-line';
        sp.textContent = ln;
        if (i === 1) sp.style.color = state.highlightColor || state.accentColor;
        content.appendChild(sp);
      });
      return content;
    }

    if (layer.type === 'vDivider') {
      content.classList.add('bp-r06-vdivider');
      content.style.background = isLightColor(state.bgColor) ? 'rgba(31,26,26,0.28)' : 'rgba(255,255,255,0.35)';
      if (state.template === 'rounded') content.style.background = 'rgba(122,12,32,0.35)';
      return content;
    }

    if (layer.type === 'hDivider') {
      content.classList.add('bp-r06-hdivider');
      content.style.background = state.accentColor;
      return content;
    }

    if (layer.type === 'headline') {
      content.classList.add('bp-r06-poster__headline');
      content.style.color = layer.customColor || fg;
      content.textContent = layer.text;
      return content;
    }

    if (layer.type === 'customText') {
      content.classList.add('bp-r06-poster__custom-text');
      content.style.color = layer.customColor || fg;
      content.textContent = layer.text;
      return content;
    }

    if (layer.type === 'detail') {
      content.classList.add('bp-r06-poster__detail-row');
      content.style.color = effectiveFg;
      const ic = document.createElement('span');
      ic.className = 'bp-r06-poster__det-ic';
      ic.innerHTML = UI_ICONS[layer.icon] || UI_ICONS.info;
      const tx = document.createElement('span');
      tx.className = 'bp-r06-layer__text';
      tx.textContent = layer.text;
      content.append(ic, tx);
      return content;
    }

    if (layer.type === 'sticker') {
      const stk = STICKERS.find((s) => s.id === layer.stickerId);
      content.classList.add('bp-r06-poster__sticker');
      if (stk) content.insertAdjacentHTML('beforeend', stk.svg);
      return content;
    }

    if (layer.type === 'image') {
      content.classList.add('bp-r06-poster__sticker');
      const img = document.createElement('img');
      img.src = layer.src;
      img.alt = '';
      img.draggable = false;
      content.appendChild(img);
      return content;
    }

    return content;
  }

  function isLightColor(hex) {
    return getLuminance(hex) > 0.45;
  }

  function startInlineEdit(layer, layerEl) {
    if (!['pill', 'dropBadge', 'squareBadge', 'bagBadge', 'comboPill', 'headline', 'headlineAccent', 'bannerHeadline', 'detail', 'customText'].includes(layer.type)) return;
    state.selectedId = layer.id;
    state.editingId = layer.id;
    layerEl.classList.add('is-editing');

    const isMulti = ['headline', 'headlineAccent', 'bannerHeadline', 'customText'].includes(layer.type);
    const input = document.createElement(isMulti ? 'textarea' : 'input');
    input.className = 'bp-r06-inline-edit';
    input.value = layer.text;
    if (input.tagName === 'TEXTAREA') input.rows = 2;

    const commit = () => {
      const val = input.value.trim();
      if (val) {
        pushHistory();
        layer.text = val;
        syncFieldFromLayer(layer);
      }
      state.editingId = null;
      drawPreview();
      if (state.tab === 'text') renderToolPanel();
    };

    input.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        state.editingId = null;
        drawPreview();
      } else if (ev.key === 'Enter' && (input.tagName === 'INPUT' || ev.ctrlKey || ev.metaKey)) {
        ev.preventDefault();
        commit();
      }
    });
    input.addEventListener('blur', commit);

    layerEl.appendChild(input);
    input.focus();
    input.select();
  }

  function attachLayerInteractions(layer, el, angleBadge) {
    // Select + Move
    el.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest('button') || ev.target.closest('.bp-r06-handle') || ev.target.closest('.bp-r06-rot-knob') || ev.target.closest('.bp-r06-inline-edit')) return;
      ev.stopPropagation();
      const wasSelected = state.selectedId === layer.id;
      state.selectedId = layer.id;
      if (!wasSelected) {
        drawPreview();
      }
      const startX = ev.clientX;
      const startY = ev.clientY;
      const origX = layer.x;
      const origY = layer.y;
      let moved = false;
      const rect = posterBox.getBoundingClientRect();

      const onMove = (m) => {
        const dxPx = m.clientX - startX;
        const dyPx = m.clientY - startY;
        if (!moved && Math.hypot(dxPx, dyPx) < 3) return;
        if (!moved) {
          pushHistory();
          moved = true;
        }
        layer.x = clamp(origX + (dxPx / rect.width) * 100, 5, 95);
        layer.y = clamp(origY + (dyPx / rect.height) * 100, 5, 86);
        const liveEl = posterBox.querySelector(`[data-layer-id="${layer.id}"]`);
        if (liveEl) {
          liveEl.style.left = `${layer.x}%`;
          liveEl.style.top = `${layer.y}%`;
        }
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Double-click to edit text inline
    el.addEventListener('dblclick', (ev) => {
      ev.stopPropagation();
      startInlineEdit(layer, el);
    });

    if (state.selectedId !== layer.id) return;

    // Floating Duplicate / Bring to front action pill — ONLY visible when selected!
    const selBar = document.createElement('div');
    selBar.className = 'bp-r06-sel-bar';
    selBar.addEventListener('pointerdown', (ev) => ev.stopPropagation());

    const dupBtn = document.createElement('button');
    dupBtn.type = 'button';
    dupBtn.className = 'bp-r06-sel-btn';
    dupBtn.title = uiBn ? 'কপি করুন' : 'Duplicate';
    dupBtn.setAttribute('aria-label', uiBn ? 'কপি করুন' : 'Duplicate');
    dupBtn.innerHTML = UI_ICONS.copy;
    dupBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      pushHistory();
      const copy = { ...layer, id: nextUid(layer.type), x: clamp(layer.x + 5, 10, 90), y: clamp(layer.y + 5, 10, 82) };
      state.layers.push(copy);
      state.selectedId = copy.id;
      drawPreview();
    });

    const frontBtn = document.createElement('button');
    frontBtn.type = 'button';
    frontBtn.className = 'bp-r06-sel-btn';
    frontBtn.title = uiBn ? 'সামনে আনুন' : 'Bring to front';
    frontBtn.setAttribute('aria-label', uiBn ? 'সামনে আনুন' : 'Bring to front');
    frontBtn.innerHTML = UI_ICONS.layerUp;
    frontBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const idx = state.layers.findIndex((l) => l.id === layer.id);
      if (idx < 0 || idx === state.layers.length - 1) return;
      pushHistory();
      const [moved] = state.layers.splice(idx, 1);
      state.layers.push(moved);
      drawPreview();
    });

    selBar.append(dupBtn, frontBtn);
    el.appendChild(selBar);

    // Delete button (×)
    const rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.className = 'bp-r06-sticker-rm';
    rmBtn.setAttribute('aria-label', uiBn ? 'মুছে ফেলুন' : 'Delete element');
    rmBtn.innerHTML = UI_ICONS.close;
    rmBtn.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    rmBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      pushHistory();
      state.layers = state.layers.filter((l) => l.id !== layer.id);
      state.selectedId = null;
      drawPreview();
    });
    el.appendChild(rmBtn);

    // Rotate handle (top stem + knob)
    const rotStem = document.createElement('span');
    rotStem.className = 'bp-r06-rot-stem';
    rotStem.setAttribute('aria-hidden', 'true');
    const rotKnob = document.createElement('button');
    rotKnob.type = 'button';
    rotKnob.className = 'bp-r06-rot-knob';
    rotKnob.setAttribute('aria-label', uiBn ? 'ঘোরান' : 'Rotate element');
    rotKnob.innerHTML = UI_ICONS.rotate;
    rotKnob.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      pushHistory();
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const onMove = (m) => {
        let deg = Math.atan2(m.clientY - cy, m.clientX - cx) * (180 / Math.PI) + 90;
        if (m.shiftKey) deg = Math.round(deg / 15) * 15;
        deg = Math.round(((deg + 180) % 360) - 180);
        layer.rotation = deg;
        el.style.transform = `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scale})`;
        if (angleBadge) {
          angleBadge.hidden = false;
          angleBadge.textContent = `${deg}°`;
        }
      };
      const onUp = () => {
        if (angleBadge) angleBadge.hidden = true;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
    el.append(rotStem, rotKnob);

    // 4 corner resize handles (ALL corners resize smoothly bigger & smaller!)
    ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
      if (pos === 'tr') return; // tr holds the Delete × button
      const h = document.createElement('span');
      h.className = `bp-r06-handle is-${pos}`;
      h.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        pushHistory();
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const startDist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy));
        const startScale = layer.scale;
        const onMove = (m) => {
          const curDist = Math.hypot(m.clientX - cx, m.clientY - cy);
          layer.scale = clamp(startScale * (curDist / startDist), 0.35, 2.8);
          el.style.transform = `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scale})`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
      el.appendChild(h);
    });
  }

  function drawPreview() {
    fitPosterBox();
    const fg = contrastText(state.bgColor);
    const barFg = contrastText(state.barColor);
    const font = getPosterFont();

    posterBox.style.color = fg;
    posterBox.style.fontFamily = font;
    posterBox.style.background = state.bgColor;
    posterBox.innerHTML = '';

    // Clean geometric vector backdrop specific to each template
    const wm = document.createElement('div');
    wm.className = 'bp-r06-poster__wm-full';
    wm.setAttribute('aria-hidden', 'true');
    wm.innerHTML = templateBackdropSvg(state.template, state.accentColor, state.bgColor);
    posterBox.appendChild(wm);

    // Live rotation angle pill
    const angleBadge = document.createElement('div');
    angleBadge.className = 'bp-r06-angle-pill';
    angleBadge.hidden = true;
    posterBox.appendChild(angleBadge);

    // Render every interactive layer
    state.layers.forEach((layer) => {
      const el = document.createElement('div');
      el.className = `bp-r06-layer${state.selectedId === layer.id ? ' is-selected' : ''}`;
      el.dataset.layerId = layer.id;
      el.style.left = `${layer.x}%`;
      el.style.top = `${layer.y}%`;
      el.style.transform = `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scale})`;
      el.appendChild(buildLayerContent(layer, fg, barFg));
      attachLayerInteractions(layer, el, angleBadge);
      posterBox.appendChild(el);
    });

    // Bottom contact bar (locked safety rule: phone is always shown on the poster)
    const bar = document.createElement('div');
    bar.className = 'bp-r06-poster__bar bp-r06-poster__bar--pinned';
    bar.style.background = state.barColor;
    bar.style.color = barFg;
    const phIc = document.createElement('span');
    phIc.className = 'bp-r06-poster__bar-ic';
    phIc.innerHTML = UI_ICONS.call;
    const phTx = document.createElement('span');
    phTx.textContent = state.phone || '01711-000000';
    bar.append(phIc, phTx);
    bar.addEventListener('click', (ev) => {
      ev.stopPropagation();
      setTab('text');
    });
    posterBox.appendChild(bar);
  }

  // HIGH-RES CANVAS EXPORT — mirrors every layer's exact (x%, y%, scale, rotation) transparently!
  async function renderCanvas() {
    const r = RATIOS[state.ratio];
    const scaleFactor = state.quality === 'standard' ? 0.67 : 1;
    const w = Math.round(r.w * scaleFactor);
    const h = Math.round(r.h * scaleFactor);
    const fg = contrastText(state.bgColor);
    const barFg = contrastText(state.barColor);
    const font = getPosterFont();
    const previewRefW = posterBox.getBoundingClientRect().width || 496;
    const unit = r.w / previewRefW; // maps preview px -> export px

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

    // Draw template SVG backdrop cleanly onto export canvas
    const bdSvg = templateBackdropSvg(state.template, state.accentColor, state.bgColor);
    const bdImg = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(bdSvg)}`);
    if (bdImg) {
      ctx.drawImage(bdImg, 0, 0, dw, dh);
    }

    const logoImg = await loadImage(logoUrl);

    for (const layer of state.layers) {
      ctx.save();
      ctx.translate((layer.x / 100) * dw, (layer.y / 100) * dh);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.scale(layer.scale, layer.scale);

      const isRoundedDetail = state.template === 'rounded' && layer.type === 'detail';
      const effFg = isRoundedDetail ? '#1F1A1A' : fg;

      if (layer.type === 'brand') {
        if (logoImg) {
          drawRoundedRect(ctx, -108, -28, 56, 56, 12);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.drawImage(logoImg, -102, -22, 44, 44);
        }
        ctx.fillStyle = fg;
        ctx.font = `800 ${Math.round(17 * unit)}px ${font}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('BloodPulse', -38, 0);
      } else if (layer.type === 'pill') {
        const isBar = layer.variant === 'bar';
        const isSoft = layer.variant === 'soft';
        const bg = isBar ? state.barColor : isSoft ? '#FDE4E7' : state.accentColor;
        const pfg = isBar ? barFg : isSoft ? '#C30121' : contrastText(bg);
        const fz = Math.round((isBar ? 16 : 13) * unit);
        ctx.font = `800 ${fz}px ${font}`;
        const tw = ctx.measureText(layer.text).width;
        const pw = tw + Math.round(28 * unit);
        const ph = Math.round((isBar ? 34 : 28) * unit);
        drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, isBar ? 12 : ph / 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.fillStyle = pfg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, 0, 1);
      } else if (layer.type === 'dropBadge') {
        const fill = state.template === 'rounded' ? '#C30121' : state.template === 'diagonal' ? '#FFFFFF' : state.accentColor;
        drawDropPath(ctx, 0, -10, 4.1);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.fillStyle = contrastText(fill);
        ctx.font = `800 84px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, 0, layer.sub ? 38 : 52);
        if (layer.sub) {
          ctx.font = `700 28px ${font}`;
          ctx.fillText(layer.sub, 0, 96);
        }
      } else if (layer.type === 'squareBadge') {
        const s = Math.round(120 * unit);
        drawRoundedRect(ctx, -s / 2, -s / 2, s, s, 28);
        ctx.fillStyle = state.accentColor;
        ctx.fill();
        ctx.fillStyle = contrastText(state.accentColor);
        ctx.font = `900 ${Math.round(44 * unit)}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, 0, layer.sub ? -14 : 0);
        if (layer.sub) {
          ctx.font = `700 ${Math.round(14 * unit)}px ${font}`;
          ctx.fillText(layer.sub, 0, 38);
        }
      } else if (layer.type === 'bagBadge') {
        const bagSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 156"><path d="M55 4V16" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/><rect x="14" y="16" width="82" height="108" rx="18" fill="#E2E8F0"/><rect x="20" y="22" width="70" height="96" rx="13" fill="#FFFFFF"/><path d="M20 40H90V105C90 112.2 84.2 118 77 118H33C25.8 118 20 112.2 20 105V40Z" fill="${state.accentColor}"/><rect x="28" y="48" width="54" height="44" rx="8" fill="#FFFFFF"/><rect x="46" y="124" width="18" height="10" rx="3" fill="#94A3B8"/><path d="M55 134V154" stroke="${state.accentColor}" stroke-width="5" stroke-linecap="round"/></svg>`;
        const bImg = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(bagSvg)}`);
        const bw = Math.round(115 * unit);
        const bh = Math.round(162 * unit);
        if (bImg) ctx.drawImage(bImg, -bw / 2, -bh / 2, bw, bh);
        ctx.fillStyle = '#1F1A1A';
        ctx.font = `900 ${Math.round(24 * unit)}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, 0, layer.sub ? -14 : -4);
        if (layer.sub) {
          ctx.font = `800 ${Math.round(11 * unit)}px ${font}`;
          ctx.fillText(layer.sub, 0, 14);
        }
      } else if (layer.type === 'comboPill') {
        const pw = Math.round(210 * unit);
        const ph = Math.round(52 * unit);
        drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.fillStyle = state.bgColor;
        ctx.beginPath();
        ctx.arc(-pw / 2 + ph / 2 + 8, 0, ph * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(16 * unit)}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(layer.text, -pw / 2 + ph / 2 + 8, 1);
        ctx.fillStyle = state.bgColor;
        ctx.font = `900 ${Math.round(19 * unit)}px ${font}`;
        ctx.fillText(layer.sub || '2 bags', 28, 1);
      } else if (layer.type === 'bannerHeadline') {
        const fz = Math.round(35 * unit);
        const lines = String(layer.text || '').split('\n');
        ctx.font = `900 ${fz}px ${font}`;
        const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width), 120);
        const bw = maxW + Math.round(56 * unit);
        const bh = lines.length * fz * 1.05 + Math.round(28 * unit);
        drawRoundedRect(ctx, -bw / 2, -bh / 2, bw, bh, 18);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const startY = -((lines.length - 1) * fz * 1.05) / 2;
        lines.forEach((ln, idx) => {
          ctx.fillStyle = idx === 1 ? (state.highlightColor || '#C30121') : '#1F1A1A';
          ctx.fillText(ln, 0, startY + idx * fz * 1.05);
        });
      } else if (layer.type === 'vDivider') {
        ctx.fillStyle = isLightColor(state.bgColor) ? 'rgba(31,26,26,0.28)' : 'rgba(255,255,255,0.35)';
        ctx.fillRect(-2, -Math.round(70 * unit), 4, Math.round(140 * unit));
      } else if (layer.type === 'hDivider') {
        ctx.fillStyle = state.accentColor;
        ctx.fillRect(-Math.round(44 * unit), -3, Math.round(88 * unit), 6);
      } else if (layer.type === 'headline' || layer.type === 'headlineAccent' || layer.type === 'customText') {
        const fz = Math.round((layer.type === 'customText' ? 22 : 34) * unit);
        const lines = String(layer.text || '').split('\n');
        ctx.font = `900 ${fz}px ${font}`;
        const centered = layer.align === 'center';
        ctx.textAlign = centered ? 'center' : 'left';
        ctx.textBaseline = 'middle';
        const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width), 40);
        const lh = fz * 1.02;
        const startY = -((lines.length - 1) * lh) / 2;
        lines.forEach((ln, idx) => {
          ctx.fillStyle = layer.type === 'headlineAccent' && idx === 1 ? (state.highlightColor || state.accentColor) : (layer.customColor || fg);
          ctx.fillText(ln, centered ? 0 : -maxW / 2, startY + idx * lh);
        });
      } else if (layer.type === 'detail') {
        const fz = Math.round(15 * unit);
        ctx.fillStyle = effFg;
        ctx.font = `700 ${fz}px ${font}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const glyph = layer.icon === 'hospital' ? '✚ ' : layer.icon === 'clock' ? '◷ ' : 'ℹ ';
        ctx.fillText(`${glyph}${layer.text}`, 0, 0);
      } else if (layer.type === 'sticker' || layer.type === 'image') {
        const stk = layer.type === 'sticker' ? STICKERS.find((s) => s.id === layer.stickerId) : null;
        const src = layer.type === 'image' ? layer.src : (stk ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stk.svg)}` : '');
        if (src) {
          const sImg = await loadImage(src);
          if (sImg) {
            const sz = Math.round(92 * unit);
            ctx.drawImage(sImg, -sz / 2, -sz / 2, sz, sz);
          }
        }
      }
      ctx.restore();
    }

    // Bottom contact bar
    const barH = Math.round(68 * unit);
    ctx.fillStyle = state.barColor;
    ctx.fillRect(0, dh - barH, dw, barH);
    ctx.fillStyle = barFg;
    ctx.font = `800 ${Math.round(28 * unit)}px ${font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitCanvasText(ctx, `☎  ${state.phone || '01711-000000'}`, dw - 96), dw / 2, dh - barH / 2);

    ctx.restore();
    return canvas;
  }

  async function handleExport(fmt = state.format) {
    state.selectedId = null;
    state.editingId = null;
    drawPreview();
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

  // RIGHT: 480PX TOOL PANEL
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
    if (nextTab === 'share') {
      state.selectedId = null;
      state.editingId = null;
      drawPreview();
    }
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

    const bgWrap = document.createElement('div');
    bgWrap.className = 'bp-r06-mini__bg';
    bgWrap.innerHTML = templateBackdropSvg(tpl.id, tpl.accent, tpl.bg);
    mini.appendChild(bgWrap);

    const mBody = document.createElement('div');
    mBody.className = 'bp-r06-mini__content';
    const topTxt = document.createElement('span');
    topTxt.className = 'bp-r06-mini__brand';
    topTxt.textContent = 'BloodPulse';
    const center = document.createElement('div');
    center.className = `bp-r06-mini__hero is-${tpl.id}`;
    const bdg = document.createElement('span');
    bdg.className = `bp-r06-mini__badge is-${tpl.id}`;
    bdg.style.background = tpl.id === 'rounded' ? '#C30121' : tpl.id === 'diagonal' ? '#FFFFFF' : tpl.accent;
    bdg.style.color = contrastText(bdg.style.background);
    bdg.textContent = state.bloodGroup;
    const hl = document.createElement('strong');
    hl.textContent = uiBn ? 'জরুরি রক্ত' : 'URGENT\nBLOOD';
    if (tpl.id === 'banner') {
      hl.className = 'bp-r06-mini__banner-hl';
    }
    if (tpl.id === 'diagonal') center.append(hl, bdg);
    else if (tpl.id === 'banner') center.append(hl, bdg);
    else center.append(bdg, hl);
    mBody.append(topTxt, center);

    const mBar = document.createElement('div');
    mBar.className = 'bp-r06-mini__bar';
    mBar.style.background = tpl.bar;
    mBar.style.color = contrastText(tpl.bar);
    mBar.textContent = state.phone;

    mini.append(mBody, mBar);
    const lbl = document.createElement('span');
    lbl.className = 'bp-r06-tpl-lbl';
    lbl.textContent = uiBn ? tpl.bn : tpl.en;
    btn.append(mini, lbl);
    btn.addEventListener('click', () => {
      pushHistory();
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

    // 2) ELEMENTS TAB (24 transparent blood-donation SVG stickers!)
    else if (state.tab === 'elements') {
      const h = document.createElement('h2');
      h.className = 'bp-r06-panel-title';
      h.textContent = uiBn ? 'উপাদান (স্বচ্ছ)' : 'Elements';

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
      ['All', 'Blood', 'People', 'Medical', 'Urgent', 'Shapes'].forEach((cat) => {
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
          btn.className = 'bp-r06-el-tile';
          const box = document.createElement('div');
          box.className = 'bp-r06-el-art is-checker';
          box.innerHTML = s.svg;
          const lbl = document.createElement('span');
          lbl.textContent = uiBn ? s.bn : s.en;
          btn.append(box, lbl);
          btn.addEventListener('click', () => {
            pushHistory();
            const count = state.layers.filter((l) => l.type === 'sticker' || l.type === 'image').length;
            const added = {
              id: nextUid('sticker'),
              type: 'sticker',
              stickerId: s.id,
              x: clamp(78 - (count % 3) * 6, 20, 86),
              y: clamp(68 - (count % 2) * 8, 20, 78),
              scale: 1,
              rotation: 0,
            };
            state.layers.push(added);
            state.selectedId = added.id;
            drawPreview();
          });
          elGrid.appendChild(btn);
        });

        // Dashed upload tile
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
            pushHistory();
            const added = {
              id: nextUid('img'),
              type: 'image',
              src: String(reader.result || ''),
              x: 78, y: 68, scale: 1, rotation: 0,
            };
            state.layers.push(added);
            state.selectedId = added.id;
            drawPreview();
          };
          reader.readAsDataURL(f);
        });
        galBtn.addEventListener('click', () => fileIn.click());
        galBtn.append(upBox, upLbl, fileIn);
        elGrid.appendChild(galBtn);
      }

      sIn.addEventListener('input', () => { state.elSearch = sIn.value; fillElGrid(); });
      fillElGrid();

      const hint = document.createElement('p');
      hint.className = 'bp-r06-hint';
      hint.textContent = uiBn
        ? 'সব উপাদান স্বচ্ছ (সাদা ব্যাকগ্রাউন্ড নেই)। ক্লিক করে ক্যানভাসে যোগ করুন।'
        : 'All elements have transparent backgrounds. Tap any item to add it to the poster.';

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
            o.value = g; o.textContent = g; o.selected = g === val;
            inp.appendChild(o);
          });
          inp.addEventListener('change', () => onChange(inp.value));
        } else {
          inp = document.createElement('input');
          inp.type = 'text'; inp.value = val;
          inp.addEventListener('input', () => onChange(inp.value));
        }
        inp.className = 'bp-r06-input';
        l.append(sp, inp);
        return l;
      };

      pair.append(
        makeField(uiBn ? 'রক্তের গ্রুপ' : 'Blood group', state.bloodGroup, (v) => { state.bloodGroup = v; syncLayerFromField('dropBadge', v); drawPreview(); }, true),
        makeField(uiBn ? 'ব্যাগ' : 'Bags', state.bags, (v) => { state.bags = v; syncLayerFromField('bagsPill', v); drawPreview(); })
      );

      const addTextBtn = document.createElement('button');
      addTextBtn.type = 'button';
      addTextBtn.className = 'bp-r06-add-text-btn';
      addTextBtn.innerHTML = `<span class="bp-r06-mini-tool__ic">${UI_ICONS.plus}</span>`;
      const atLbl = document.createElement('span');
      atLbl.textContent = uiBn ? 'নতুন লেখা যোগ করুন' : 'Add custom text to canvas';
      addTextBtn.appendChild(atLbl);
      addTextBtn.addEventListener('click', () => {
        pushHistory();
        const added = {
          id: nextUid('text'),
          type: 'customText',
          text: uiBn ? 'এখানে লিখুন' : 'Double-click to edit',
          x: 50, y: 50, scale: 1, rotation: 0,
        };
        state.layers.push(added);
        state.selectedId = added.id;
        drawPreview();
      });

      const phoneField = document.createElement('div');
      phoneField.className = 'bp-r06-field';
      const pLbl = document.createElement('span');
      pLbl.textContent = uiBn ? 'ফোন' : 'Phone';
      const pBox = document.createElement('div');
      pBox.className = 'bp-r06-phone-lock';
      const pIn = document.createElement('input');
      pIn.type = 'tel'; pIn.value = state.phone;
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
          pushHistory();
          state.posterLang = code;
          if (code === 'bn') {
            syncLayerFromField('todayPill', 'আজ রক্ত প্রয়োজন');
            syncLayerFromField('headline', 'জরুরি\nরক্ত প্রয়োজন');
            if (state.bags === '2 bags needed') { state.bags = '২ ব্যাগ রক্ত প্রয়োজন'; syncLayerFromField('bagsPill', state.bags); }
            if (state.hospital === 'Dhaka Medical College') { state.hospital = 'ঢাকা মেডিকেল কলেজ'; syncLayerFromField('hospital', state.hospital); }
            if (state.time === 'Today, 6:00 PM') { state.time = 'আজ সন্ধ্যা ৬:০০ টা'; syncLayerFromField('time', state.time); }
            if (state.note === 'Emergency ward, Bed 14') { state.note = 'জরুরি বিভাগ, বেড ১৪'; syncLayerFromField('note', state.note); }
          } else {
            syncLayerFromField('todayPill', 'Blood needed today');
            syncLayerFromField('headline', 'URGENT\nBLOOD NEEDED');
            if (state.bags === '২ ব্যাগ রক্ত প্রয়োজন') { state.bags = '2 bags needed'; syncLayerFromField('bagsPill', state.bags); }
            if (state.hospital === 'ঢাকা মেডিকেল কলেজ') { state.hospital = 'Dhaka Medical College'; syncLayerFromField('hospital', state.hospital); }
            if (state.time === 'আজ সন্ধ্যা ৬:০০ টা') { state.time = 'Today, 6:00 PM'; syncLayerFromField('time', state.time); }
            if (state.note === 'জরুরি বিভাগ, বেড ১৪') { state.note = 'Emergency ward, Bed 14'; syncLayerFromField('note', state.note); }
          }
          drawPreview();
          renderToolPanel();
        });
        lSeg.appendChild(b);
      });
      langWrap.append(lLbl, lSeg);

      form.append(
        pair,
        makeField(uiBn ? 'হাসপাতাল' : 'Hospital', state.hospital, (v) => { state.hospital = v; syncLayerFromField('hospital', v); drawPreview(); }),
        makeField(uiBn ? 'কখন প্রয়োজন' : 'Needed by', state.time, (v) => { state.time = v; syncLayerFromField('time', v); drawPreview(); }),
        makeField(uiBn ? 'সংক্ষিপ্ত বার্তা (ঐচ্ছিক)' : 'Short message (optional)', state.note, (v) => { state.note = v; syncLayerFromField('note', v); drawPreview(); }),
        addTextBtn,
        phoneField,
        langWrap
      );
      tabBody.append(h, form);
    }

    // 4) COLOR TAB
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
        pushHistory();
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
          pushHistory();
          state.themeId = th.id;
          state.bgColor = th.bg;
          state.accentColor = th.dot;
          state.barColor = th.bar;
          state.highlightColor = th.dot === '#FFFFFF' ? '#FFE4E6' : th.dot;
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
          pushHistory();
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
      autoNote.textContent = uiBn ? 'ভালো পাঠযোগ্যতার জন্য লেখার রঙ স্বয়ংক্রিয়ভাবে পরিবর্তিত হয়।' : 'Text color adjusts automatically for contrast.';

      custSec.append(ch, seg, swatchRow, autoNote);
      tabBody.append(head, themeGrid, custSec);
    }

    // 5) EXPORT & SHARE PANEL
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
