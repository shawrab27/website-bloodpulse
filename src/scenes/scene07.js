import gsap from 'gsap';
import { PHONE_ASIDE_POS, BLOOD_GROUP_DONORS, B2_SCENE7_OBSERVE } from '../config/choreo.js';

/**
 * Initializes Scene 07 (National Map & 64 Districts Broadcast):
 * - Phone moves aside to reveal the national scope.
 * - Bangladesh Map Stage fades in with Dhaka centroid pulse hub.
 * - Pulse waves expand from Dhaka across divisions.
 * - 8 labeled blood-group donor butterflies bob gently and react in a staggered sequence as the pulse reaches them.
 * - Semantic caption S7 fades in and out.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene07(timeline) {
  const phone = document.getElementById('phone-container');
  const butterfly2 = document.getElementById('butterfly-2');
  const mapStage = document.getElementById('map-stage');
  const pulse1 = document.getElementById('dhaka-pulse-1');
  const pulse2 = document.getElementById('dhaka-pulse-2');
  const pulse3 = document.getElementById('dhaka-pulse-3');
  const captionS7 = document.getElementById('caption-s7');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Phone moves aside to the right edge
  if (phone) {
    timeline.to(
      phone,
      {
        x: PHONE_ASIDE_POS.x,
        y: PHONE_ASIDE_POS.y,
        opacity: PHONE_ASIDE_POS.opacity,
        scale: 0.85,
        duration: 0.5,
        ease: 'power2.inOut',
      },
      's7'
    );
  }

  // 1b. Butterfly 2 flies to left observer perch outside the map
  if (butterfly2) {
    timeline.to(
      butterfly2,
      {
        x: B2_SCENE7_OBSERVE.x,
        y: B2_SCENE7_OBSERVE.y,
        scale: B2_SCENE7_OBSERVE.scale,
        rotation: B2_SCENE7_OBSERVE.rotation,
        duration: 0.6,
        ease: 'power2.out',
      },
      's7'
    );
  }

  // 2. Map Stage fades in
  if (mapStage) {
    timeline.to(
      mapStage,
      {
        opacity: 1,
        duration: 0.4,
        ease: 'power1.out',
      },
      's7+=0.1'
    );
  }

  // 3. Dhaka Request Pulse waves expand outward
  if (!prefersReducedMotion) {
    const pulses = [pulse1, pulse2, pulse3].filter(Boolean);
    pulses.forEach((pulse, idx) => {
      timeline.fromTo(
        pulse,
        { scale: 0.8, opacity: 0.9 },
        { scale: 7, opacity: 0, duration: 0.65, ease: 'power2.out' },
        `s7+=${0.25 + idx * 0.12}`
      );
    });

    // 4. Staggered reaction of 8 blood-group butterflies as pulse reaches them
    BLOOD_GROUP_DONORS.forEach((donor, idx) => {
      const el = document.getElementById(donor.id);
      if (el) {
        timeline.fromTo(
          el,
          { scale: 1 },
          { scale: 1.25, duration: 0.2, yoyo: true, repeat: 1, ease: 'back.out(2)' },
          `s7+=${0.4 + idx * 0.08}`
        );
      }
    });
  }

  // 5. Caption S7 fades in and out
  if (captionS7) {
    timeline.to(captionS7, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 's7+=0.15');
    timeline.to(captionS7, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 's7+=0.95');
  }
}
