import gsap from 'gsap';
import { getSceneActorCoordinates } from '../config/layout.js';

/**
 * Initializes Scene 01 (Normalcy):
 * - Butterfly 1 starts at b1Start (safe.right - 200, upper third, rotation: 0, >40px clear of hero overlay).
 * - BloodPulse logo and CTA buttons near bottom.
 * - From the very first scroll, wings flap and hero overlay fades out.
 * - First 4vh (duration: 0.04s): ONE U-turn 0 -> 180 deg (power2.inOut).
 * - S-curve glide toward contact point: orientation stays strictly 180 deg (no wobble, no rotation).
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
  const coords = getSceneActorCoordinates();
  const { b1Start, b1S1End, ambulanceStartX, ambulanceY, bScale } = coords;

  // Set initial spatial coordinates with 50% 50% transform origin for clean in-place rotation
  if (butterfly1) {
    gsap.set(butterfly1, {
      transformOrigin: '50% 50%',
      x: b1Start.x,
      y: b1Start.y,
      rotation: b1Start.rotation,
      scale: bScale,
      opacity: 1,
    });
  }

  if (ambulance) {
    // Hidden beyond stage left before Scene 2 entry with opacity 0 to guarantee zero peeking
    gsap.set(ambulance, { x: ambulanceStartX, y: ambulanceY, opacity: 0, visibility: 'hidden' });
    timeline.set(ambulance, { x: ambulanceStartX, y: ambulanceY, opacity: 0, visibility: 'hidden' }, 's1');
  }

  // Ensure road siren atmosphere and impact FX are strictly hidden in Scene 1
  gsap.set('#bg-siren', { opacity: 0, visibility: 'hidden' });
  gsap.set(['#impact-ring', '#impact-flash', '#impact-particles'], { opacity: 0, visibility: 'hidden' });
  timeline.set(['#bg-siren', '#impact-ring', '#impact-flash', '#impact-particles'], { opacity: 0, visibility: 'hidden' }, 's1');

  if (heroOverlay) {
    gsap.set(heroOverlay, { opacity: 1 });
  }

  if (groundLine) {
    gsap.set([groundLine, roadGroup], { opacity: 0 });
  }

  const heroBrand = document.querySelector('.hero-brand');

  // 1. From the very first scroll, logo and CTA buttons fade out
  timeline.to(
    [heroOverlay, heroBrand],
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

  // 4. Butterfly 1 motion:
  if (butterfly1) {
    // First 4vh (duration: 0.04s): ONE U-turn 0 -> 180 deg (power2.inOut)
    timeline.to(
      butterfly1,
      {
        rotation: 180,
        duration: 0.04,
        ease: 'power2.inOut',
      },
      's1'
    );

    if (prefersReducedMotion) {
      timeline.to(
        butterfly1,
        {
          x: b1S1End.x,
          y: b1S1End.y,
          duration: 1.0,
          ease: 'power1.out',
        },
        's1'
      );
    } else {
      // S-curve glide toward contact point: orientation stays strictly 180 deg (no wobble, no rotation)
      // Monotonic descent in y (never overshoots safe area)
      timeline.to(
        butterfly1,
        {
          y: b1S1End.y,
          duration: 1.0,
          ease: 'sine.inOut',
        },
        's1'
      );

      // S-curve horizontal translation
      const midX = b1Start.x + (b1S1End.x - b1Start.x) * 0.45;
      timeline.to(
        butterfly1,
        {
          x: midX,
          duration: 0.50,
          ease: 'sine.out',
        },
        's1'
      );
      timeline.to(
        butterfly1,
        {
          x: b1S1End.x,
          duration: 0.50,
          ease: 'sine.in',
        },
        's1+=0.50'
      );
    }
  }
}
