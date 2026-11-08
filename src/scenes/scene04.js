import gsap from 'gsap';
import { setPhoneScreen } from '../config/screens.js';
import { getSceneActorCoordinates } from '../config/layout.js';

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
 * - Butterfly 2 starts OUTSIDE visible rect at top-left (b2Start.x, b2Start.y).
 * - Fully opaque from the very first frame of Scene 4 (opacity: 1, no fade-in, zero ghost opacity in S1-S3).
 * - Glides along S-curve head leading to b2Hover:
 *     - Distance from Butterfly 1: >= 1.2 x wingspan horizontally (576px), >= 0.8 x wingspan vertically (384px).
 * - Hovers near Butterfly 1 in sympathy/concern.
 * - Exits toward the right (b2Exit) as the phone rises for Scene 5.
 * - Never overlaps Butterfly 1 or any caption.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene04(timeline) {
  const butterfly2 = document.getElementById('butterfly-2');
  if (!butterfly2) return;

  const bgCalm = document.getElementById('bg-calm');
  const bgDusk = document.getElementById('bg-dusk') || document.getElementById('bg-emergency');
  const bgPeach = document.getElementById('bg-peach');
  const bgVignette = document.getElementById('bg-vignette');
  const bgSpotlight = document.getElementById('bg-spotlight');
  const b1Halo = document.getElementById('b1-halo');
  const captionS4 = document.getElementById('caption-s4');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coords = getSceneActorCoordinates();
  const { b2Start, b2Hover, b2Exit, b1Injured, safe, bScale, isPortrait } = coords;

  // Initial offscreen state before Scene 4: opacity strictly 0 (no ghost)
  gsap.set(butterfly2, {
    transformOrigin: '50% 50%',
    x: b2Start.x,
    y: b2Start.y,
    rotation: b2Start.rotation,
    scale: bScale,
    opacity: 0,
  });

  // 1. Lazy-load WebP screenshot when approaching Scene 4
  timeline.call(preloadScreenBloodhub, null, 's4-=0.2');

  // 2. DUSK to CALM passes through PEACH when B2 arrives
  // Phase 1 (s4 to s4+=0.35): DUSK fades out, PEACH fades in, vignette and spotlight fade
  if (bgDusk) {
    timeline.to(bgDusk, { opacity: 0, duration: 0.35, ease: 'power1.inOut' }, 's4');
  }
  if (bgPeach) {
    timeline.to(bgPeach, { opacity: 1, duration: 0.35, ease: 'power1.inOut' }, 's4');
  }
  if (bgVignette) {
    timeline.to(bgVignette, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 's4');
  }
  if (bgSpotlight) {
    timeline.to(bgSpotlight, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 's4');
  }
  if (b1Halo) {
    timeline.to(b1Halo, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 's4');
  }

  // Phase 2 (s4+=0.35 to s4+=0.70): PEACH fades out, CALM fades in
  if (bgPeach) {
    timeline.to(bgPeach, { opacity: 0, duration: 0.35, ease: 'power1.inOut' }, 's4+=0.35');
  }
  if (bgCalm) {
    timeline.to(bgCalm, { opacity: 1, duration: 0.35, ease: 'power1.inOut' }, 's4+=0.35');
  }

  // 3. At 's4': Butterfly 2 is fully opaque from the very first frame (no fade-in, no ghost)
  timeline.set(butterfly2, { opacity: 1 }, 's4');

  // 4. Glides along S-curve head leading to b2Hover
  if (prefersReducedMotion) {
    timeline.to(
      butterfly2,
      {
        x: b2Hover.x,
        y: b2Hover.y,
        rotation: b2Hover.rotation,
        duration: 0.70,
        ease: 'power1.out',
      },
      's4'
    );
  } else {
    // S-curve glide: head leading, arcing high and right to keep distance >= 1.2 x wingspan
    const midX = isPortrait ? safe.left + safe.width * 0.55 : b1Injured.x + 640;
    const midY = isPortrait ? safe.top + 360 : safe.top + 20;
    const midRot = (b2Start.rotation + b2Hover.rotation) / 2;

    timeline
      .to(
        butterfly2,
        {
          x: midX,
          y: midY,
          rotation: midRot,
          duration: 0.35,
          ease: 'power1.out',
        },
        's4'
      )
      .to(
        butterfly2,
        {
          x: b2Hover.x,
          y: b2Hover.y,
          rotation: b2Hover.rotation,
          duration: 0.35,
          ease: 'sine.inOut',
        },
        's4+=0.35'
      );
  }

  // 5. Gentle hover in sympathy / concern (distance >= 1.2x wingspan horizontally, >= 0.8x vertically)
  timeline.to(
    butterfly2,
    {
      x: b2Hover.x + 8,
      y: b2Hover.y - 6,
      duration: 0.15,
      ease: 'sine.inOut',
    },
    's4+=0.70'
  );

  // 6. Exits toward the right (b2Exit) as Scene 4 concludes
  timeline.to(
    butterfly2,
    {
      x: b2Exit.x,
      y: b2Exit.y,
      rotation: b2Exit.rotation,
      duration: 0.15,
      ease: 'power1.in',
    },
    's4+=0.85'
  );

  // 7. Scene 4 Caption: fades in, plateau >= 40%, fades out before Scene 5 (gap >= 3vh)
  if (captionS4) {
    timeline.to(captionS4, { opacity: 1, duration: 0.08, ease: 'power1.out' }, 's4+=0.10');
    timeline.to(captionS4, { opacity: 0, duration: 0.12, ease: 'power1.out' }, 's4+=0.70');
  }
}
