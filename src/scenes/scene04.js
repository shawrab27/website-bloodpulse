import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { getButterfly2 } from '../engine/wings.js';
import { setPhoneScreen } from '../config/screens.js';
import {
  B2_START_POS,
  B2_HOVER_NEAR_B1,
} from '../config/choreo.js';

gsap.registerPlugin(MotionPathPlugin);

let isImagePreloaded = false;

/**
 * Lazy-loads the WebP screenshot into the SVG image tag when scroll nears Scene 4.
 */
export function preloadScreenBloodhub() {
  if (isImagePreloaded) return;
  setPhoneScreen('bloodhub');
  isImagePreloaded = true;
}

/**
 * Initializes Scene 04 (Witness Arrival):
 * - Start frame: Empty calm street, Butterfly 1 lying injured on its side in bottom-left (360, 885).
 * - Background fades back from EMERGENCY to CALM (and vignette fades out).
 * - Butterfly 2 enters from the LEFT edge along a curved path (FREE_FLIGHT, head leading) toward Butterfly 1.
 * - Hovers near Butterfly 1 in concern (-25deg tilt).
 * - Butterfly 1 remains resting on the ground with weak spasms.
 * - Toward the end of S4, Butterfly 2 lifts and turns toward the right as the phone rises for Scene 5.
 * - Scene 4 Caption fades in, then fades out before Scene 5.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene04(timeline) {
  const butterfly2 = document.getElementById('butterfly-2');
  if (!butterfly2) return;

  const bgCalm = document.getElementById('bg-calm');
  const bgEmergency = document.getElementById('bg-emergency');
  const bgVignette = document.getElementById('bg-vignette');
  const b1Halo = document.getElementById('b1-halo');
  const captionS4 = document.getElementById('caption-s4');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Initial offscreen position at the LEFT edge
  gsap.set(butterfly2, {
    x: B2_START_POS.x,
    y: B2_START_POS.y,
    rotation: B2_START_POS.rotation,
    opacity: 0,
  });

  // 1. Lazy-load WebP screenshot when approaching Scene 4
  timeline.call(preloadScreenBloodhub, null, 's4-=0.2');

  // 2. Background crossfades back from EMERGENCY to CALM
  if (bgEmergency) {
    timeline.to(bgEmergency, { opacity: 0, duration: 0.7, ease: 'power1.out' }, 's4');
  }
  if (bgCalm) {
    timeline.to(bgCalm, { opacity: 1, duration: 0.7, ease: 'power1.out' }, 's4');
  }
  if (bgVignette) {
    timeline.to(bgVignette, { opacity: 0, duration: 0.7, ease: 'power1.out' }, 's4');
  }
  if (b1Halo) {
    timeline.to(b1Halo, { opacity: 0, duration: 0.7, ease: 'power1.out' }, 's4');
  }

  // 3. Butterfly 2 opacity fades in as it enters from the left
  timeline.to(
    butterfly2,
    {
      opacity: 1,
      duration: 0.15,
      ease: 'power1.out',
    },
    's4'
  );

  // 4. Butterfly 2 enters from the LEFT edge along a curved path toward Butterfly 1
  if (prefersReducedMotion) {
    timeline.to(
      butterfly2,
      {
        x: B2_HOVER_NEAR_B1.x,
        y: B2_HOVER_NEAR_B1.y,
        duration: 0.70,
        ease: 'power1.out',
      },
      's4'
    );
  } else {
    timeline.to(
      butterfly2,
      {
        motionPath: {
          path: [
            { x: B2_START_POS.x, y: B2_START_POS.y },
            { x: 120, y: 680 },
            { x: 280, y: 740 },
            { x: B2_HOVER_NEAR_B1.x, y: B2_HOVER_NEAR_B1.y },
          ],
          curviness: 1.2,
        },
        duration: 0.65,
        ease: 'power1.out',
      },
      's4'
    );
  }

  // 5. Decelerates and hovers near Butterfly 1 in concern
  timeline.to(
    butterfly2,
    {
      x: B2_HOVER_NEAR_B1.x + 5,
      y: B2_HOVER_NEAR_B1.y - 5,
      duration: 0.20,
      ease: 'sine.inOut',
    },
    's4+=0.65'
  );

  // Tilt head toward Butterfly 1 in concern
  timeline.to(
    {},
    {
      duration: 0.01,
      onStart: () => getButterfly2()?.setBaseRotation(B2_HOVER_NEAR_B1.rotation),
      onReverseComplete: () => getButterfly2()?.setBaseRotation(0),
    },
    's4+=0.65'
  );

  // 6. Lifts and turns toward the right as phone rises for Scene 5
  timeline.to(
    butterfly2,
    {
      x: 520,
      y: 700,
      rotation: 15,
      duration: 0.15,
      ease: 'power1.inOut',
    },
    's4+=0.85'
  );

  // 7. Scene 4 Caption: fades in, then fades out before Scene 5
  if (captionS4) {
    timeline.to(captionS4, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 's4+=0.10');
    timeline.to(captionS4, { opacity: 0, duration: 0.20, ease: 'power1.out' }, 's4+=0.75');
  }
}
