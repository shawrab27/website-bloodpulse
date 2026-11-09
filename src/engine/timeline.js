import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENE_PACING, TOTAL_SCROLL_VH } from '../config/pacing.js';
import { updateStageScale } from './device.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * ONE master GSAP timeline, ALWAYS paused and driven EXCLUSIVELY by ScrollTrigger scrub.
 * In every mode (normal and reduced-motion), this timeline NEVER autoplays or animates on its own.
 */
export const masterTimeline = gsap.timeline({
  paused: true,
  defaults: {
    ease: 'none',
  },
});

export const SCENE_LABELS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'];

// Position scene labels proportionally to pacing budget
export const LABEL_TIMES = {};
let cumulativeTime = 0;
SCENE_LABELS.forEach((label) => {
  LABEL_TIMES[label] = cumulativeTime;
  masterTimeline.addLabel(label, cumulativeTime);
  const vh = SCENE_PACING[label] || 100;
  cumulativeTime += vh / 100;
});

export const TOTAL_TIMELINE_DURATION = cumulativeTime;
// Maintain timeline duration
masterTimeline.to({}, { duration: TOTAL_TIMELINE_DURATION }, 0);

let masterScrollTrigger = null;
let sceneInitializers = [];

export function registerSceneInitializers(inits) {
  sceneInitializers = inits;
}

/**
 * Rebuilds the master timeline with updated responsive coordinates.
 */
export function rebuildMasterTimeline() {
  updateStageScale();
  masterTimeline.progress(0);
  masterTimeline.clear();
  gsap.set('.scene-caption', { opacity: 0 });
  SCENE_LABELS.forEach((label) => {
    masterTimeline.addLabel(label, LABEL_TIMES[label]);
  });
  masterTimeline.to({}, { duration: TOTAL_TIMELINE_DURATION }, 0);

  const farLayer = document.getElementById('parallax-far');
  const fgLayer = document.getElementById('parallax-fg');
  if (farLayer) {
    masterTimeline.to(farLayer, { y: -160, ease: 'none', duration: TOTAL_TIMELINE_DURATION }, 0);
  }
  if (fgLayer) {
    masterTimeline.to(fgLayer, { y: -450, x: -120, ease: 'none', duration: TOTAL_TIMELINE_DURATION }, 0);
  }

  for (const init of sceneInitializers) {
    init(masterTimeline);
  }

  ScrollTrigger.refresh();
}

/**
 * Initializes ScrollTrigger scrub for the master timeline.
 * ALWAYS uses scrub: true so progress is 100% tied to scroll distance in all modes.
 */
export function initMasterTimeline() {
  if (typeof window !== 'undefined') {
    window.__timeline = masterTimeline;
    window.__ScrollTrigger = ScrollTrigger;
    window.__rebuildMasterTimeline = rebuildMasterTimeline;
  }
  // Sync scroll height to pacing configuration
  document.documentElement.style.setProperty('--scroll-height', `${TOTAL_SCROLL_VH}vh`);

  masterScrollTrigger = ScrollTrigger.create({
    animation: masterTimeline,
    trigger: '#scroll-track',
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    invalidateOnRefresh: true,
  });

  // Parallax Layers: Far (0.2x speed) and Foreground (1.4x speed)
  const farLayer = document.getElementById('parallax-far');
  const fgLayer = document.getElementById('parallax-fg');
  if (farLayer) {
    masterTimeline.to(farLayer, { y: -160, ease: 'none', duration: TOTAL_TIMELINE_DURATION }, 0);
  }
  if (fgLayer) {
    masterTimeline.to(fgLayer, { y: -450, x: -120, ease: 'none', duration: TOTAL_TIMELINE_DURATION }, 0);
  }

  return masterTimeline;
}

/**
 * Returns current active label based on timeline progress.
 */
export function getCurrentLabel() {
  const time = masterTimeline.time();
  for (let i = SCENE_LABELS.length - 1; i >= 0; i--) {
    const label = SCENE_LABELS[i];
    if (time >= LABEL_TIMES[label] - 0.05) {
      return label;
    }
  }
  return SCENE_LABELS[0];
}
