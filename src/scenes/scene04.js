import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { getButterfly2 } from '../engine/wings.js';
import { setPhoneScreen } from '../config/screens.js';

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
 * - Background fades back from EMERGENCY to CALM.
 * - Butterfly 2 enters from the TOP (y < 0) along a smooth curved swoop (head leading).
 * - Decelerates and hovers gently near Butterfly 1, tilting toward it in concern (-30deg).
 * - Butterfly 1 remains resting on the ground with weak spasms.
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

  // Initial offscreen position above the stage
  gsap.set(butterfly2, { x: 680, y: -140, rotation: 0, opacity: 0 });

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

  // 3. Butterfly 2 opacity fades in
  timeline.to(
    butterfly2,
    {
      opacity: 1,
      duration: 0.15,
      ease: 'power1.out',
    },
    's4'
  );

  // 4. Butterfly 2 swoops down along a smooth curved path
  if (prefersReducedMotion) {
    timeline.to(
      butterfly2,
      {
        x: 450,
        y: 810,
        duration: 0.8,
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
            { x: 680, y: -140 },
            { x: 620, y: 260 },
            { x: 520, y: 580 },
            { x: 450, y: 810 },
          ],
          curviness: 1.25,
        },
        duration: 0.75,
        ease: 'power1.out',
      },
      's4'
    );
  }

  // 5. Decelerates, hovers gently close to Butterfly 1, tilting head toward it
  timeline.to(
    butterfly2,
    {
      x: 445,
      y: 805,
      duration: 0.25,
      ease: 'sine.inOut',
    },
    's4+=0.75'
  );

  // Set resting hover tilt toward Butterfly 1 in concern (-30deg)
  timeline.to(
    {},
    {
      duration: 0.01,
      onStart: () => getButterfly2()?.setBaseRotation(-30),
      onReverseComplete: () => getButterfly2()?.setBaseRotation(0),
    },
    's4+=0.75'
  );

  // 6. Scene 4 Caption: fades in, then fades out before Scene 5
  if (captionS4) {
    timeline.to(captionS4, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 's4+=0.1');
    timeline.to(captionS4, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 's4+=0.8');
  }
}
