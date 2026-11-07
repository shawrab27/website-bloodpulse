import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { BLOOD_GROUP_DONORS, MATCHED_DONOR_POS, REQUESTER_POS } from '../config/choreo.js';

gsap.registerPlugin(MotionPathPlugin);

/**
 * Initializes Scene 08 (Compatible Match Discovery):
 * - Compatible donor butterfly (B+) glows with a vibrant green halo and elevates.
 * - The other 7 donor butterflies dim down to 0.3 opacity.
 * - Connection trail line fades in; travel dot traces curved path from donor to requester.
 * - "MATCH FOUND" badge scales in triumphantly.
 * - Semantic caption S8 fades in and out.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene08(timeline) {
  const matchConnection = document.getElementById('match-connection');
  const travelDot = document.getElementById('match-travel-dot');
  const matchedBadge = document.getElementById('badge-matched');
  const donorGlow = document.getElementById('donor-bp-glow');
  const matchedDonor = document.getElementById('donor-bp');
  const captionS8 = document.getElementById('caption-s8');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Compatible donor butterfly glows; other 7 butterflies dim to 0.3
  if (donorGlow) {
    timeline.to(donorGlow, { opacity: 0.9, duration: 0.3, ease: 'power1.out' }, 's8');
  }

  if (matchedDonor) {
    timeline.to(matchedDonor, { scale: 1.2, duration: 0.3, ease: 'back.out(1.5)' }, 's8');
  }

  BLOOD_GROUP_DONORS.forEach((donor) => {
    if (!donor.isMatch) {
      const el = document.getElementById(donor.id);
      if (el) {
        timeline.to(el, { opacity: 0.3, duration: 0.3, ease: 'power1.out' }, 's8');
      }
    }
  });

  // 2. Connection trail & traveling match dot along curved path
  if (matchConnection) {
    timeline.to(matchConnection, { opacity: 1, duration: 0.25 }, 's8+=0.15');
  }

  if (travelDot && !prefersReducedMotion) {
    timeline.fromTo(
      travelDot,
      { x: 0, y: 0 },
      {
        motionPath: {
          path: [
            { x: 0, y: 0 },
            { x: -80, y: 40 },
            { x: REQUESTER_POS.x - MATCHED_DONOR_POS.x, y: REQUESTER_POS.y - MATCHED_DONOR_POS.y },
          ],
          curviness: 1.3,
        },
        duration: 0.45,
        ease: 'power1.inOut',
      },
      's8+=0.2'
    );
  }

  // 3. Matched badge scales in
  if (matchedBadge) {
    timeline.fromTo(
      matchedBadge,
      { scale: 0.2, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.7)' },
      's8+=0.45'
    );
  }

  // 4. Caption S8 fades in and out
  if (captionS8) {
    timeline.to(captionS8, { opacity: 1, duration: 0.3, ease: 'power1.out' }, 's8+=0.1');
    timeline.to(captionS8, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 's8+=0.85');
  }
}
