import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import {
  B1_S1_DESCENT_END,
  HIT_X,
  HIT_Y,
  B1_KNOCKBACK_POS,
  AMBULANCE_START_X,
  AMBULANCE_Y,
  AMBULANCE_HIT_X,
  AMBULANCE_POST_HIT_X,
} from '../config/choreo.js';

gsap.registerPlugin(MotionPathPlugin);

let sirenTween = null;

/**
 * Initializes continuous siren pulse animation (allowed un-scrolled animation).
 * Roof light bar: two lights (left blue, right red), alternating blinking via opacity.
 * Respects prefers-reduced-motion: flashes no faster than 1 per second.
 */
export function initSirenPulse() {
  const sirenLeft = document.getElementById('siren-light-left');
  const sirenRight = document.getElementById('siren-light-right');
  if (!sirenLeft || !sirenRight) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pulseDuration = prefersReducedMotion ? 0.6 : 0.22;

  if (sirenTween) sirenTween.kill();

  gsap.set(sirenLeft, { opacity: 1 });
  gsap.set(sirenRight, { opacity: 0.15 });

  sirenTween = gsap.timeline({ repeat: -1 });
  sirenTween
    .to(sirenLeft, { opacity: 0.15, duration: pulseDuration, ease: 'power1.inOut' }, 0)
    .to(sirenRight, { opacity: 1, duration: pulseDuration, ease: 'power1.inOut' }, 0)
    .to(sirenLeft, { opacity: 1, duration: pulseDuration, ease: 'power1.inOut' }, pulseDuration)
    .to(sirenRight, { opacity: 0.15, duration: pulseDuration, ease: 'power1.inOut' }, pulseDuration);

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  motionQuery.addEventListener('change', () => {
    initSirenPulse();
  });
}

/**
 * Initializes Scene 02 (The Accident):
 * - Background crossfades from CALM to EMERGENCY (<= 10vh, finishes before ambulance entry).
 * - Ambulance enters from the LEFT.
 * - Butterfly 1 completes descent arriving at road contact point (HIT_X, HIT_Y).
 * - Contact Beat at s2+=0.60:
 *     - 2-frame hold (0.04s)
 *     - Impact ring expands & fades (350ms, transform/opacity only)
 *     - 8 spark particles burst outward (350ms, transform/opacity only)
 *     - Stage shake <= 6px for 250ms (transform only)
 *     - Butterfly 1 knocked back and slightly up, rotation overshoot then settles.
 *     - Drawn BEHIND ambulance front so it is clearly struck, not overlapped.
 *     - Ambulance rolls forward through contact point.
 * - Scene 2 Caption fades in, then fades out before Scene 3.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene02(timeline) {
  const ambulance = document.getElementById('ambulance');
  const butterfly1 = document.getElementById('butterfly-1');
  const impactRing = document.getElementById('impact-ring');
  const impactFlash = document.getElementById('impact-flash');
  const impactSparks = document.querySelectorAll('.impact-spark');
  const canvasStage = document.getElementById('canvas-stage');
  const bgCalm = document.getElementById('bg-calm');
  const bgEmergency = document.getElementById('bg-emergency');
  const bgVignette = document.getElementById('bg-vignette');
  const b1Halo = document.getElementById('b1-halo');
  const captionS2 = document.getElementById('caption-s2');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initSirenPulse();

  // 1. Crossfade to dark emergency background & vignette <= 10vh (0.10s)
  // Must finish completely BEFORE ambulance enters
  const crossfadeDuration = 0.10;
  if (bgEmergency) {
    timeline.to(bgEmergency, { opacity: 1, duration: crossfadeDuration, ease: 'power1.out' }, 's2');
  }
  if (bgCalm) {
    timeline.to(bgCalm, { opacity: 0, duration: crossfadeDuration, ease: 'power1.out' }, 's2');
  }
  if (bgVignette) {
    timeline.to(bgVignette, { opacity: 0.85, duration: crossfadeDuration, ease: 'power1.out' }, 's2');
  }
  if (b1Halo) {
    timeline.to(b1Halo, { opacity: 0.28, duration: crossfadeDuration, ease: 'power1.out' }, 's2');
  }

  // 2. Convergence toward impact point (s2+=0.10 to s2+=0.60, duration 0.50s)
  // Butterfly 1 descends to (HIT_X, HIT_Y)
  if (butterfly1) {
    timeline.to(
      butterfly1,
      {
        x: HIT_X,
        y: HIT_Y,
        rotation: 165,
        duration: 0.50,
        ease: 'power1.in',
      },
      's2+=0.10'
    );
  }

  // Ambulance enters from the LEFT and reaches contact point at s2+=0.60
  if (ambulance) {
    timeline.fromTo(
      ambulance,
      { x: AMBULANCE_START_X, y: AMBULANCE_Y, opacity: 1 },
      {
        x: AMBULANCE_HIT_X,
        y: AMBULANCE_Y,
        opacity: 1,
        duration: 0.50,
        ease: 'power1.in',
      },
      's2+=0.10'
    );
  }

  // 3. Contact Beat at s2+=0.60:
  const contactTime = 's2+=0.60';

  // 2-frame hold (0.04s)
  timeline.to({}, { duration: 0.04 }, contactTime);

  // Impact Flash Aura
  if (impactFlash) {
    timeline.fromTo(
      impactFlash,
      { opacity: 0, scale: 0.5 },
      {
        opacity: prefersReducedMotion ? 0.35 : 0.8,
        scale: 1.3,
        duration: 0.14,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
      },
      contactTime
    );
  }

  // Impact Ring expansion (350ms, transform/opacity only)
  if (impactRing) {
    timeline.fromTo(
      impactRing,
      { scale: 0.2, opacity: 1 },
      {
        scale: prefersReducedMotion ? 1.5 : 2.8,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
      },
      contactTime
    );
  }

  // 8 Spark / Feather particles (350ms, transform/opacity only)
  if (impactSparks && impactSparks.length > 0 && !prefersReducedMotion) {
    const sparkVectors = [
      { x: -65, y: -50 },
      { x: -85, y: -20 },
      { x: -40, y: -80 },
      { x: -70, y: 30 },
      { x: -95, y: -65 },
      { x: -50, y: -35 },
      { x: -80, y: -75 },
      { x: -30, y: 40 },
    ];

    impactSparks.forEach((spark, idx) => {
      const vec = sparkVectors[idx % sparkVectors.length];
      timeline.fromTo(
        spark,
        { x: 0, y: 0, opacity: 1, scale: 1 },
        {
          x: vec.x,
          y: vec.y,
          opacity: 0,
          scale: 0.3,
          duration: 0.35,
          ease: 'power2.out',
        },
        contactTime
      );
    });
  }

  // Stage Shake: <= 6px for 250ms (transform only)
  if (canvasStage && !prefersReducedMotion) {
    timeline
      .to(canvasStage, { x: -5, y: 4, duration: 0.05, ease: 'none' }, contactTime)
      .to(canvasStage, { x: 6, y: -3, duration: 0.06, ease: 'none' }, 's2+=0.65')
      .to(canvasStage, { x: -3, y: 2, duration: 0.06, ease: 'none' }, 's2+=0.71')
      .to(canvasStage, { x: 2, y: -1, duration: 0.05, ease: 'none' }, 's2+=0.77')
      .to(canvasStage, { x: 0, y: 0, duration: 0.04, ease: 'none' }, 's2+=0.82');
  }

  // Butterfly 1 reaction: knocked back and slightly up, rotation overshoot then settles
  if (butterfly1) {
    // Knocked back and up with overshoot rotation (195 deg)
    timeline.to(
      butterfly1,
      {
        x: B1_KNOCKBACK_POS.x,
        y: B1_KNOCKBACK_POS.y,
        rotation: prefersReducedMotion ? 175 : B1_KNOCKBACK_POS.rotationOvershoot,
        duration: 0.14,
        ease: 'power2.out',
      },
      's2+=0.64'
    );

    // Rotation settles to 160 deg
    timeline.to(
      butterfly1,
      {
        x: B1_KNOCKBACK_POS.x - 10,
        y: B1_KNOCKBACK_POS.y + 10,
        rotation: B1_KNOCKBACK_POS.rotationSettle,
        duration: 0.12,
        ease: 'power1.inOut',
      },
      's2+=0.78'
    );
  }

  // Ambulance continues rolling forward through contact point
  if (ambulance) {
    timeline.to(
      ambulance,
      {
        x: AMBULANCE_POST_HIT_X,
        duration: 0.26,
        ease: 'none',
      },
      's2+=0.64'
    );
  }

  // Scene 2 Caption: fades in, then fades out before Scene 3
  if (captionS2) {
    timeline.to(captionS2, { opacity: 1, duration: 0.30, ease: 'power1.out' }, 's2+=0.15');
    timeline.to(captionS2, { opacity: 0, duration: 0.18, ease: 'power1.out' }, 's2+=0.72');
  }
}
