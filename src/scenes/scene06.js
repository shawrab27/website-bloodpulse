import gsap from 'gsap';
import { TAP_FIND_NOW, TAP_REQUEST_ALL } from '../config/choreo.js';
import { crossfadePhoneScreen } from '../config/screens.js';

/**
 * Initializes Scene 06 (Donor Discovery & Broadcast):
 * - Butterfly 2 flies from hover position to "Find Now" on the Search for Donor card.
 * - Tap ripple triggers on screen, and phone crossfades from Blood Hub to screen-donors.
 * - Butterfly 2 navigates to the "Request to All" CTA at the bottom of the donor list.
 * - Second tap triggers broadcast rings radiating outwards across the screen.
 * - Semantic caption S6 fades in and out.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene06(timeline) {
  const butterfly2 = document.getElementById('butterfly-2');
  const tapRipple = document.getElementById('phone-tap-ripple');
  const broadcastRings = document.getElementById('phone-broadcast-rings');
  const ring1 = document.getElementById('broadcast-ring-1');
  const ring2 = document.getElementById('broadcast-ring-2');
  const ring3 = document.getElementById('broadcast-ring-3');
  const captionS6 = document.getElementById('caption-s6');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Butterfly 2 moves to gesture at "Find Now" button on phone
  if (butterfly2) {
    timeline.to(
      butterfly2,
      {
        x: TAP_FIND_NOW.x,
        y: TAP_FIND_NOW.y,
        scale: 0.65,
        rotation: -10,
        duration: 0.35,
        ease: 'power2.out',
      },
      's6'
    );
  }

  // 2. First tap beat at "Find Now" (screen local coordinates cx: 216, cy: 290)
  if (tapRipple) {
    timeline.set(tapRipple, { cx: 216, cy: 290, scale: 0.5, opacity: 0 }, 's6+=0.34');
    timeline.to(
      tapRipple,
      {
        scale: 3.5,
        opacity: 0.85,
        duration: 0.12,
        ease: 'power1.out',
      },
      's6+=0.35'
    );
    timeline.to(
      tapRipple,
      {
        scale: 5,
        opacity: 0,
        duration: 0.18,
        ease: 'power1.out',
      },
      's6+=0.47'
    );
  }

  // 3. Screen crossfades to authentic screen-donors
  timeline.call(() => crossfadePhoneScreen('donors', 0.30), null, 's6+=0.38');

  // 4. Butterfly 2 glides to "Request to All" action button
  if (butterfly2) {
    timeline.to(
      butterfly2,
      {
        x: TAP_REQUEST_ALL.x,
        y: TAP_REQUEST_ALL.y,
        scale: 0.62,
        rotation: 8,
        duration: 0.35,
        ease: 'power1.inOut',
      },
      's6+=0.48'
    );
  }

  // 5. Second tap beat at "Request to All" (screen local coordinates cx: 284, cy: 261)
  if (tapRipple) {
    timeline.set(tapRipple, { cx: 284, cy: 261, scale: 0.5, opacity: 0 }, 's6+=0.82');
    timeline.to(
      tapRipple,
      {
        scale: 4,
        opacity: 0.9,
        duration: 0.12,
        ease: 'power1.out',
      },
      's6+=0.83'
    );
    timeline.to(
      tapRipple,
      {
        scale: 6,
        opacity: 0,
        duration: 0.18,
        ease: 'power1.out',
      },
      's6+=0.95'
    );
  }

  // 6. Broadcast rings radiate from phone
  if (broadcastRings && !prefersReducedMotion) {
    timeline.to(broadcastRings, { opacity: 1, duration: 0.05 }, 's6+=0.84');

    const rings = [ring1, ring2, ring3].filter(Boolean);
    rings.forEach((ring, index) => {
      timeline.fromTo(
        ring,
        { scale: 0.3, opacity: 0.85 },
        { scale: 2.4, opacity: 0, duration: 0.45, ease: 'power2.out' },
        `s6+=${0.84 + index * 0.08}`
      );
    });

    timeline.to(broadcastRings, { opacity: 0, duration: 0.1 }, 's6+=1.15');
  }

  // 7. Caption S6 fades in and out
  if (captionS6) {
    timeline.to(captionS6, { opacity: 1, duration: 0.3, ease: 'power1.out' }, 's6+=0.1');
    timeline.to(captionS6, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 's6+=0.85');
  }
}
