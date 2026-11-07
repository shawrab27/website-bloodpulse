import gsap from 'gsap';
import { preloadScreenBloodhub } from './scene04.js';
import { getButterfly2 } from '../engine/wings.js';

/**
 * NAMED ADJUSTABLE CONSTANTS:
 * Coordinates where Butterfly 2 hovers in front of the phone next to the "Search for Donor" card.
 * Phone left edge is x=948.
 * Butterfly 2 width is ~480px (wingspan +-240px).
 * At x=690, right wingtip reaches x=930, leaving a clean margin outside the phone bezel.
 */
export const SEARCH_DONOR_HOVER_X = 720;
export const SEARCH_DONOR_HOVER_Y = 440;
export const SEARCH_DONOR_ROTATION = -14;

/**
 * Initializes Scene 05 (The Digital Lifeline):
 * - Start frame: Butterfly 1 bottom-left (360, 885), Butterfly 2 near it (445, 805).
 * - Smartphone chassis elevates with 3D perspective from below stage (y: 1200 -> 81) to center-right.
 * - Screen shows the real app WebP (BloodPulse top bar & 3 segments: Search for Donor, Emergency Blood, Blood Campaigns).
 * - Butterfly 2 ascends in front of the phone, positioning beside the "Search for Donor" card outside the phone edge.
 * - Butterfly 1 remains visible lying on the ground in bottom-left.
 * - Contact shadow and warm radial backdrop glow fade in with phone arrival.
 * - Scene 5 Caption fades in on the left half of the stage.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene05(timeline) {
  const phone = document.getElementById('phone-container');
  const butterfly2 = document.getElementById('butterfly-2');
  const phoneShadow = document.getElementById('phone-contact-shadow');
  const phoneGlow = document.getElementById('phone-backdrop-glow');
  const captionS5 = document.getElementById('caption-s5');

  // Ensure image is loaded
  preloadScreenBloodhub();

  // Set initial position and 3D tilt of phone below the canvas
  if (phone) {
    gsap.set(phone, {
      x: 948,
      y: 1200,
      rotateY: -10,
      rotateX: 4,
      transformOrigin: 'center center',
      opacity: 1,
    });
  }

  if (phoneShadow) {
    gsap.set(phoneShadow, { scaleX: 0.3, opacity: 0, transformOrigin: 'center center' });
  }

  if (phoneGlow) {
    gsap.set(phoneGlow, { opacity: 0 });
  }

  // 1. Phone rises with 3D tilt settling into center-right (center x=1160, height=918)
  if (phone) {
    timeline.to(
      phone,
      {
        y: 81,
        rotateY: 0,
        rotateX: 0,
        duration: 0.8,
        ease: 'power2.out',
      },
      's5'
    );
  }

  // 2. Contact shadow and warm backdrop glow beneath phone
  if (phoneShadow) {
    timeline.to(
      phoneShadow,
      {
        scaleX: 1,
        opacity: 0.35,
        duration: 0.8,
        ease: 'power2.out',
      },
      's5'
    );
  }

  if (phoneGlow) {
    timeline.to(
      phoneGlow,
      {
        opacity: 0.85,
        duration: 0.8,
        ease: 'power1.out',
      },
      's5'
    );
  }

  // 3. Butterfly 2 ascends in front of the phone, positioning beside the "Search for Donor" card
  if (butterfly2) {
    timeline.to(
      butterfly2,
      {
        x: SEARCH_DONOR_HOVER_X,
        y: SEARCH_DONOR_HOVER_Y,
        scale: 0.65,
        duration: 0.85,
        ease: 'sine.inOut',
      },
      's5'
    );

    // Gently align head rotation toward phone
    timeline.to(
      butterfly2,
      {
        rotation: SEARCH_DONOR_ROTATION,
        duration: 0.35,
        ease: 'power1.out',
      },
      's5+=0.5'
    );
  }

  // 4. Scene 5 Caption: fades in on the left half of the stage, then fades out before Scene 6
  if (captionS5) {
    timeline.to(captionS5, { opacity: 1, duration: 0.4, ease: 'power1.out' }, 's5+=0.2');
    timeline.to(captionS5, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 's5+=0.85');
  }
}
