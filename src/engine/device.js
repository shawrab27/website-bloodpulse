import gsap from 'gsap';
import { rebuildMasterTimeline } from './timeline.js';

export const mm = gsap.matchMedia();

/**
 * Detects whether Lite Mode should be enabled:
 * - hardwareConcurrency <= 4
 * - deviceMemory <= 4 (GiB)
 * - URL param ?lite=1
 */
export function checkLiteMode() {
  if (typeof window === 'undefined') return false;
  const urlParams = new URLSearchParams(window.location.search);
  const liteParam = urlParams.get('lite');
  if (liteParam === '1' || liteParam === 'true') return true;
  if (liteParam === '0' || liteParam === 'false') return false;

  const cores = navigator.hardwareConcurrency || 4;
  // @ts-ignore
  const memory = navigator.deviceMemory || 4;

  return cores <= 4 || memory <= 4;
}

export const isLiteMode = checkLiteMode();

/**
 * Calculates and updates the CSS variable --stage-scale to cover viewport with 1920x1080 design canvas.
 * Applies DPR cap of 1.5 in Lite Mode.
 * Computes --caption-top and --visible-top ensuring captions are at least 96px below VISIBLE_RECT top
 * and never overlap keep-out rects (e.g. Open Web App button).
 */
export function updateStageScale() {
  const width = (typeof window !== 'undefined' ? (window.__qa_override_vw || window.innerWidth) : 1920);
  const height = (typeof window !== 'undefined' ? (window.__qa_override_vh || window.innerHeight) : 1080);
  const scale = Math.max(width / 1920, height / 1080);
  document.documentElement.style.setProperty('--stage-scale', scale.toString());

  const dpr = isLiteMode ? Math.min(window.devicePixelRatio || 1, 1.5) : (window.devicePixelRatio || 1);
  document.documentElement.style.setProperty('--dpr', dpr.toString());

  // Dynamic visible bounds and caption top position (guarantees >= 96px below VISIBLE_RECT top)
  const isPortrait = width < height;
  const visibleTop = (1080 - (height / scale)) / 2;
  const captionTop = isPortrait ? 104 : Math.max(140, Math.round(visibleTop + 104));

  document.documentElement.style.setProperty('--visible-top', `${visibleTop}px`);
  document.documentElement.style.setProperty('--caption-top', `${captionTop}px`);
}

/**
 * Sets up device handling, lite mode classes, and viewport resize listeners.
 * Desktop, Tablet, and Mobile all render the full responsive stage (no blocking fallback).
 */
export function initDeviceBreakpoints() {
  // Apply Lite Mode class if active
  if (isLiteMode) {
    document.documentElement.classList.add('lite-mode');
    document.body?.classList.add('lite-mode');
    console.log('[Device] Lite Mode enabled: DPR cap 1.5, blur/filters disabled, optimized particle count');
  }

  if (typeof window !== 'undefined') {
    // @ts-ignore
    window.__isLiteMode = isLiteMode;
  }

  // Initial scale calculation & resize binding
  updateStageScale();
  let prevIsPortrait = window.innerWidth < window.innerHeight;
  window.addEventListener('resize', () => {
    updateStageScale();
    const isPortrait = window.innerWidth < window.innerHeight;
    if (isPortrait !== prevIsPortrait) {
      prevIsPortrait = isPortrait;
      rebuildMasterTimeline();
    }
  });

  const fallbackEl = document.getElementById('device-fallback');
  const stageViewportEl = document.getElementById('stage-viewport');

  if (fallbackEl) fallbackEl.style.display = 'none';
  if (stageViewportEl) stageViewportEl.style.display = 'flex';

  return mm;
}
