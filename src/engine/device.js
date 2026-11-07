import gsap from 'gsap';

export const mm = gsap.matchMedia();

/**
 * Calculates and updates the CSS variable --stage-scale to cover viewport with 1920x1080 design canvas.
 */
export function updateStageScale() {
  const scale = Math.max(window.innerWidth / 1920, window.innerHeight / 1080);
  document.documentElement.style.setProperty('--stage-scale', scale.toString());
}

/**
 * Sets up device handling and viewport resize listeners.
 * Desktop, Tablet, and Mobile all render the full responsive stage.
 */
export function initDeviceBreakpoints() {
  // Initial scale calculation & resize binding
  updateStageScale();
  window.addEventListener('resize', updateStageScale);

  const fallbackEl = document.getElementById('device-fallback');
  const stageViewportEl = document.getElementById('stage-viewport');

  if (fallbackEl) fallbackEl.style.display = 'none';
  if (stageViewportEl) stageViewportEl.style.display = 'flex';

  return mm;
}

  return mm;
}
