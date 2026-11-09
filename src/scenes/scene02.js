import gsap from 'gsap';
import { getSceneActorCoordinates } from '../config/layout.js';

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
 * - Ambulance enters from the LEFT (ambulanceStartX).
 * - Butterfly 1 completes descent arriving at road contact point (contactX, contactY).
 * - Contact Beat at s2+=0.60:
 *     - 2-frame hold (0.04s)
 *     - Squash-and-stretch on Butterfly 1 (scaleX: 1.15, scaleY: 0.70 then scaleX: 0.85, scaleY: 1.20 then scale: 0.82)
 *     - 10 Feather / wing-scale particles burst outward (transform/opacity only)
 *     - Stage shake <= 6px for 250ms (transform only)
 *     - Front bumper intersects butterfly by >= 30px
 *     - Butterfly 1 knocked back to left (b1Knockback), drawn behind ambulance front.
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
  const impactParticles = document.getElementById('impact-particles');
  const impactSparks = document.querySelectorAll('.impact-spark');
  const canvasStage = document.getElementById('canvas-stage');
  const bgCalm = document.getElementById('bg-calm');
  const bgDusk = document.getElementById('bg-dusk') || document.getElementById('bg-emergency');
  const bgSiren = document.getElementById('bg-siren');
  const bgVignette = document.getElementById('bg-vignette');
  const b1Halo = document.getElementById('b1-halo');
  const captionS2 = document.getElementById('caption-s2');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coords = getSceneActorCoordinates();
  const {
    contactX,
    contactY,
    ambulanceStartX,
    ambulanceY,
    ambulanceContactX,
    ambulancePostHitX,
    b1Knockback,
    bScale,
  } = coords;

  initSirenPulse();

  // Position impact FX at exact contact point (strictly hidden until contact beat)
  if (impactParticles) {
    gsap.set(impactParticles, { x: contactX, y: contactY, opacity: 0, visibility: 'hidden' });
  }
  if (impactRing) {
    gsap.set(impactRing, { x: contactX, y: contactY, transformOrigin: '50% 50%', opacity: 0, visibility: 'hidden' });
  }
  if (impactFlash) {
    gsap.set(impactFlash, { x: contactX, y: contactY, transformOrigin: '50% 50%', opacity: 0, visibility: 'hidden' });
  }

  // 1. Initial background state for Scene 2 (CALM active until impact)
  gsap.set(bgCalm, { opacity: 1 });
  if (bgDusk) gsap.set(bgDusk, { opacity: 0 });
  if (bgSiren) gsap.set(bgSiren, { opacity: 0, visibility: 'hidden' });
  if (bgVignette) gsap.set(bgVignette, { opacity: 0 });

  // 2. Convergence toward impact point (s2+=0.10 to s2+=0.60, duration 0.50s)
  // Butterfly 1 descends to (contactX, contactY) with orientation staying strictly 180 deg
  if (butterfly1) {
    timeline.to(
      butterfly1,
      {
        x: contactX,
        y: contactY,
        rotation: 180,
        duration: 0.50,
        ease: 'power1.in',
      },
      's2+=0.10'
    );
  }

  // Ambulance enters from the LEFT and reaches contact point at s2+=0.60
  // Hidden and offstage before s2+=0.10; becomes visible as entrance starts
  if (ambulance) {
    timeline.set(ambulance, { visibility: 'visible', opacity: 1 }, 's2+=0.10');
    timeline.fromTo(
      ambulance,
      { x: ambulanceStartX, y: ambulanceY },
      {
        x: ambulanceContactX,
        y: ambulanceY,
        duration: 0.50,
        ease: 'power1.in',
        immediateRender: false,
      },
      's2+=0.10'
    );
  }

  // 3. Contact Beat at s2+=0.60:
  const contactTime = 's2+=0.60';

  // Enable visibility for impact elements & siren atmosphere at exact impact
  timeline.set('#bg-siren', { visibility: 'visible' }, contactTime);
  timeline.set(['#impact-ring', '#impact-flash', '#impact-particles'], { visibility: 'visible' }, contactTime);

  // 2-frame hold (0.04s)
  timeline.to({}, { duration: 0.04 }, contactTime);

  // CALM to DUSK switches at impact moment
  if (bgDusk) {
    timeline.to(bgDusk, { opacity: 1, duration: 0.12, ease: 'power2.out' }, contactTime);
  }
  if (bgCalm) {
    timeline.to(bgCalm, { opacity: 0, duration: 0.12, ease: 'power2.out' }, contactTime);
  }
  if (bgVignette) {
    timeline.to(bgVignette, { opacity: 0.85, duration: 0.12, ease: 'power2.out' }, contactTime);
  }
  if (bgSiren) {
    timeline.to(bgSiren, { opacity: 1, duration: 0.12, ease: 'power1.out' }, contactTime);
  }

  // Squash-and-stretch on Butterfly 1:
  // scaleX: 1.15, scaleY: 0.70 then scaleX: 0.85, scaleY: 1.20 then scale: bScale
  if (butterfly1) {
    timeline
      .to(
        butterfly1,
        {
          scaleX: 1.15 * bScale,
          scaleY: 0.70 * bScale,
          duration: 0.05,
          ease: 'power2.out',
        },
        contactTime
      )
      .to(
        butterfly1,
        {
          scaleX: 0.85 * bScale,
          scaleY: 1.20 * bScale,
          duration: 0.08,
          ease: 'power1.out',
        },
        `${contactTime}+=0.05`
      )
      .to(
        butterfly1,
        {
          scaleX: bScale,
          scaleY: bScale,
          duration: 0.10,
          ease: 'sine.inOut',
        },
        `${contactTime}+=0.13`
      );
  }

  // Impact Flash Aura (path feather starburst)
  if (impactFlash) {
    timeline.fromTo(
      impactFlash,
      { opacity: 0, scale: 0.3 },
      {
        opacity: prefersReducedMotion ? 0.35 : 0.8,
        scale: 1.4,
        duration: 0.14,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
      },
      contactTime
    );
  }

  // Impact Ring expansion (path diamond ring, 350ms, transform/opacity only)
  if (impactRing) {
    timeline.fromTo(
      impactRing,
      { scale: 0.3, opacity: 0.9 },
      {
        scale: prefersReducedMotion ? 1.5 : 2.5,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
      },
      contactTime
    );
  }

  // 10 Feather / Wing-Scale Particles (350ms, transform/opacity only, alternating maroon and red)
  if (impactSparks && impactSparks.length > 0 && !prefersReducedMotion) {
    const sparkVectors = [
      { x: -75, y: -50, rot: -45 },
      { x: -95, y: -20, rot: -15 },
      { x: -45, y: -80, rot: -60 },
      { x: -80, y: 35, rot: 30 },
      { x: -110, y: -60, rot: -30 },
      { x: -60, y: -35, rot: -10 },
      { x: -90, y: -85, rot: -75 },
      { x: -40, y: 45, rot: 50 },
      { x: -120, y: 10, rot: 10 },
      { x: -70, y: -100, rot: -90 },
    ];

    impactSparks.forEach((spark, idx) => {
      const vec = sparkVectors[idx % sparkVectors.length];
      timeline.fromTo(
        spark,
        { x: 0, y: 0, rotation: 0, opacity: 1, scale: 1 },
        {
          x: vec.x,
          y: vec.y,
          rotation: vec.rot,
          opacity: 0,
          scale: 0.3,
          duration: 0.35,
          ease: 'power2.out',
        },
        contactTime
      );
    });

    timeline.set(['#impact-ring', '#impact-flash', '#impact-particles'], { visibility: 'hidden' }, 's2+=0.95');
  }

  // Stage Shake: <= 6px for 250ms (transform only)
  if (canvasStage && !prefersReducedMotion) {
    const shakeTime = contactTime;
    timeline
      .to(canvasStage, { x: -5, y: 3, duration: 0.05, ease: 'power1.inOut' }, shakeTime)
      .to(canvasStage, { x: 6, y: -4, duration: 0.05, ease: 'power1.inOut' }, `${shakeTime}+=0.05`)
      .to(canvasStage, { x: -4, y: 2, duration: 0.05, ease: 'power1.inOut' }, `${shakeTime}+=0.10`)
      .to(canvasStage, { x: 3, y: -2, duration: 0.05, ease: 'power1.inOut' }, `${shakeTime}+=0.15`)
      .to(canvasStage, { x: 0, y: 0, duration: 0.05, ease: 'power1.out' }, `${shakeTime}+=0.20`);
  }

  // Butterfly 1 Knockback to left, drawn behind ambulance front
  if (butterfly1) {
    timeline.to(
      butterfly1,
      {
        x: b1Knockback.x,
        y: b1Knockback.y,
        duration: 0.16,
        ease: 'power2.out',
      },
      's2+=0.64'
    );
    timeline.to(
      butterfly1,
      {
        rotation: b1Knockback.rotationOvershoot,
        duration: 0.10,
        ease: 'power2.out',
      },
      's2+=0.64'
    );
    timeline.to(
      butterfly1,
      {
        rotation: b1Knockback.rotationSettle,
        duration: 0.12,
        ease: 'sine.inOut',
      },
      's2+=0.74'
    );
  }

  // Ambulance rolls forward through contact point
  if (ambulance) {
    timeline.to(
      ambulance,
      {
        x: ambulancePostHitX,
        duration: 0.22,
        ease: 'power1.out',
      },
      's2+=0.64'
    );
  }

  // 4. Scene 2 Caption: fades in, plateau >= 40%, fades out before Scene 3 (gap >= 3vh)
  if (captionS2) {
    timeline.to(captionS2, { opacity: 1, duration: 0.08, ease: 'power1.out' }, 's2+=0.08');
    timeline.to(captionS2, { opacity: 0, duration: 0.10, ease: 'power1.out' }, 's2+=0.68');
  }
}
