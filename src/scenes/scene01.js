import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import {
  B1_START_POS,
  B1_S1_DESCENT_END,
  AMBULANCE_START_X,
  AMBULANCE_Y,
} from '../config/choreo.js';

gsap.registerPlugin(MotionPathPlugin);

/**
 * Initializes Scene 01 (Normalcy):
 * - Butterfly 1 starts at upper centre (960, 320, rotation 0).
 * - BloodPulse logo and 3 CTA buttons near bottom.
 * - From the very first scroll, wings flap and hero overlay fades out.
 * - Butterfly 1 begins slow S-curve descent toward the road.
 * - Scripted tumble rotation: 0 -> about 165 deg (upside-down, head down) with gentle +-10 deg wobble.
 * - Wing flap speed rises, then slows during the tumble.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene01(timeline) {
  const butterfly1 = document.getElementById('butterfly-1');
  const heroOverlay = document.getElementById('scene-01-hero');
  const groundLine = document.getElementById('ground-line');
  const roadGroup = document.getElementById('road-group');
  const stageBg = document.getElementById('stage-bg-rect');
  const ambulance = document.getElementById('ambulance');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Set initial spatial coordinates
  if (butterfly1) {
    gsap.set(butterfly1, {
      x: B1_START_POS.x,
      y: B1_START_POS.y,
      rotation: B1_START_POS.rotation,
      scale: 0.82,
      opacity: 1,
    });
  }

  if (ambulance) {
    // Hidden beyond stage left before Scene 2 entry with opacity 0 to guarantee zero peeking
    gsap.set(ambulance, { x: AMBULANCE_START_X, y: AMBULANCE_Y, opacity: 0 });
  }

  if (heroOverlay) {
    gsap.set(heroOverlay, { opacity: 1 });
  }

  if (groundLine) {
    gsap.set([groundLine, roadGroup], { opacity: 0 });
  }

  // 1. From the very first scroll, logo and CTA buttons fade out
  timeline.to(
    heroOverlay,
    {
      opacity: 0,
      duration: 0.35,
      ease: 'power1.out',
    },
    's1'
  );

  // 2. Subtle background tint transition toward soft street tone
  if (stageBg) {
    timeline.to(
      stageBg,
      {
        opacity: 0.35,
        duration: 0.5,
        ease: 'power1.out',
      },
      's1+=0.35'
    );
  }

  // 3. Ground line & road surface fade in as perspective shifts toward street level
  if (groundLine) {
    timeline.to(
      [groundLine, roadGroup],
      {
        opacity: 0.45,
        duration: 0.5,
        ease: 'power1.out',
      },
      's1+=0.35'
    );
  }

  // 4. Butterfly 1 slow S-curve descent from upper centre toward road
  if (butterfly1) {
    if (prefersReducedMotion) {
      timeline.to(
        butterfly1,
        {
          x: B1_S1_DESCENT_END.x,
          y: B1_S1_DESCENT_END.y,
          rotation: 45,
          duration: 1.0,
          ease: 'power1.out',
        },
        's1'
      );
    } else {
      // S-curve translation path (duration 1.0 = entire S1 budget)
      timeline.to(
        butterfly1,
        {
          motionPath: {
            path: [
              { x: B1_START_POS.x, y: B1_START_POS.y },
              { x: 1040, y: 440 },
              { x: 920, y: 560 },
              { x: B1_S1_DESCENT_END.x, y: B1_S1_DESCENT_END.y },
            ],
            curviness: 1.25,
          },
          duration: 1.0,
          ease: 'sine.inOut',
        },
        's1'
      );

      // Scripted monotonic rotation: 0 -> 165 deg with gentle +-10 deg wobble
      timeline
        .to(butterfly1, { rotation: 35, duration: 0.20, ease: 'sine.inOut' }, 's1')
        .to(butterfly1, { rotation: 25, duration: 0.15, ease: 'sine.inOut' }, 's1+=0.20')
        .to(butterfly1, { rotation: 80, duration: 0.20, ease: 'sine.inOut' }, 's1+=0.35')
        .to(butterfly1, { rotation: 72, duration: 0.15, ease: 'sine.inOut' }, 's1+=0.55')
        .to(butterfly1, { rotation: 140, duration: 0.15, ease: 'sine.inOut' }, 's1+=0.70')
        .to(butterfly1, { rotation: B1_S1_DESCENT_END.rotation, duration: 0.15, ease: 'sine.inOut' }, 's1+=0.85');
    }
  }
}
