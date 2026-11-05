import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

let sirenTween = null;

/**
 * Initializes continuous siren pulse animation (allowed un-scrolled animation).
 * Respects prefers-reduced-motion: flashes no faster than 1 per second.
 */
export function initSirenPulse() {
  const sirenGlow = document.getElementById('siren-glow');
  const sirenRing = document.getElementById('siren-ring');
  if (!sirenGlow || !sirenRing) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Under reduced-motion: <= 1 pulse per second (duration 0.6s each way = 1.2s cycle)
  const pulseDuration = prefersReducedMotion ? 0.6 : 0.2;

  if (sirenTween) sirenTween.kill();

  sirenTween = gsap.to([sirenGlow, sirenRing], {
    opacity: 0.9,
    duration: pulseDuration,
    repeat: -1,
    yoyo: true,
    ease: 'power1.inOut',
  });

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  motionQuery.addEventListener('change', () => {
    initSirenPulse();
  });
}

/**
 * Initializes Scene 02 (Accident):
 * - Butterfly 1 continues curved S-glide down toward street level before the strike.
 * - Ambulance enters from the LEFT with siren light pulsing.
 * - Two-tone background crossfades from CALM to EMERGENCY.
 * - Soft light halo surrounds butterfly on dark background.
 * - Ambulance reaches butterfly and strikes it.
 * - Butterfly tilts, tumbles, and falls to ground.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene02(timeline) {
  const ambulance = document.getElementById('ambulance');
  const butterfly1 = document.getElementById('butterfly-1');
  const impactFlash = document.getElementById('impact-flash');
  const bgCalm = document.getElementById('bg-calm');
  const bgEmergency = document.getElementById('bg-emergency');
  const b1Halo = document.getElementById('b1-halo');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Initialize un-scrolled siren pulse
  initSirenPulse();

  // Crossfade to dark emergency background & soft light halo around butterfly
  if (bgEmergency) {
    timeline.to(bgEmergency, { opacity: 1, duration: 0.65, ease: 'power1.in' }, 's2');
  }
  if (bgCalm) {
    timeline.to(bgCalm, { opacity: 0, duration: 0.65, ease: 'power1.in' }, 's2');
  }
  if (b1Halo) {
    timeline.to(b1Halo, { opacity: 0.25, duration: 0.65, ease: 'power1.in' }, 's2');
  }

  // 1. Butterfly 1 continues curved S-glide down toward street level (s2 to s2+=0.65)
  if (butterfly1) {
    if (prefersReducedMotion) {
      timeline.to(
        butterfly1,
        {
          x: 840,
          y: 780,
          duration: 0.65,
          ease: 'power1.out',
        },
        's2'
      );
    } else {
      timeline.to(
        butterfly1,
        {
          motionPath: {
            path: [
              { x: 990, y: 710 },
              { x: 930, y: 755 },
              { x: 840, y: 780 },
            ],
            curviness: 1.2,
          },
          duration: 0.65,
          ease: 'sine.inOut',
        },
        's2'
      );
    }
  }

  // 2. Ambulance rushes in from the LEFT (x: -900 to x: 380)
  timeline.fromTo(
    ambulance,
    { x: -900, y: 639 },
    {
      x: 380,
      y: 639,
      duration: 0.65,
      ease: 'power1.in',
    },
    's2'
  );

  // 3. Impact at s2+=0.65:
  if (impactFlash) {
    timeline.fromTo(
      impactFlash,
      { opacity: 0, scale: 0.8 },
      {
        opacity: prefersReducedMotion ? 0.3 : 0.6,
        scale: prefersReducedMotion ? 1.0 : 1.2,
        duration: 0.08,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
      },
      's2+=0.65'
    );
  }

  // Butterfly is struck and knocked forward
  timeline.to(
    butterfly1,
    {
      x: 740,
      y: 750,
      rotation: prefersReducedMotion ? 25 : 45,
      duration: 0.12,
      ease: 'power2.out',
    },
    's2+=0.65'
  );

  // Butterfly tumbles down toward the ground line near y=900
  timeline.to(
    butterfly1,
    {
      x: 560,
      y: 885,
      rotation: prefersReducedMotion ? 65 : 85,
      duration: 0.23,
      ease: 'power2.in',
    },
    's2+=0.77'
  );

  // 4. Ambulance continues rolling through the impact
  timeline.to(
    ambulance,
    {
      x: 600,
      duration: 0.35,
      ease: 'none',
    },
    's2+=0.65'
  );

  // 5. Scene 2 Caption: fades in, then fades out before Scene 3
  const captionS2 = document.getElementById('caption-s2');
  if (captionS2) {
    timeline.to(captionS2, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 's2+=0.1');
    timeline.to(captionS2, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 's2+=0.7');
  }
}
