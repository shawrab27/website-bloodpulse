import gsap from 'gsap';
import { getSceneActorCoordinates } from '../config/layout.js';

/**
 * Initializes Scene 03 (Aftermath):
 * - Ambulance keeps driving and exits fully off-stage to the RIGHT (ambulanceExitX).
 * - Butterfly 1 slides and drops to b1Injured (safe.left + 160, GROUND_Y - 15, 90 deg, 80px margin, never clipped).
 * - Butterfly 1 lies on its side on the ground (INJURED mode, 90 deg, one wing folded, weak slow flap, never fully still).
 * - Siren light fades out into the distance.
 * - Scene 3 Caption fades in, then fades out before Scene 4.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene03(timeline) {
  const ambulance = document.getElementById('ambulance');
  const butterfly1 = document.getElementById('butterfly-1');
  const captionS3 = document.getElementById('caption-s3');

  const coords = getSceneActorCoordinates();
  const { ambulancePostHitX, ambulanceExitX, b1Injured } = coords;

  // 1. Ambulance speeds off to the RIGHT, exiting beyond the stage completely
  if (ambulance) {
    timeline.fromTo(
      ambulance,
      { x: ambulancePostHitX },
      {
        x: ambulanceExitX,
        duration: 0.65,
        ease: 'power1.out',
      },
      's3'
    );
    timeline.set(ambulance, { visibility: 'hidden', opacity: 0 }, 's3+=0.65');
  }

  // 2. Siren light fades out into the distance, road siren fades out
  timeline.to(
    ['#siren-light-left', '#siren-light-right', '#bg-siren'],
    {
      opacity: 0,
      duration: 0.40,
      ease: 'power1.out',
    },
    's3'
  );
  timeline.set('#bg-siren', { visibility: 'hidden' }, 's3+=0.40');

  // Spotlight: warm #FFE9D6 radial at 25% on injured butterfly
  const bgSpotlight = document.getElementById('bg-spotlight');
  if (bgSpotlight) {
    timeline.to(bgSpotlight, { opacity: 1, duration: 0.40, ease: 'power1.out' }, 's3+=0.10');
  }

  // 3. Butterfly 1 drops to b1Injured (safe.left + 160, GROUND_Y - 15, 90 deg, 80px margin, never clipped)
  if (butterfly1) {
    timeline.to(
      butterfly1,
      {
        x: b1Injured.x,
        y: b1Injured.y,
        rotation: b1Injured.rotation,
        duration: 0.55,
        ease: 'power2.out',
      },
      's3'
    );
  }

  // 4. Scene 3 Caption: fades in, plateau >= 40%, fades out before Scene 4 (gap >= 3vh)
  if (captionS3) {
    timeline.to(captionS3, { opacity: 1, duration: 0.08, ease: 'power1.out' }, 's3+=0.08');
    timeline.to(captionS3, { opacity: 0, duration: 0.10, ease: 'power1.out' }, 's3+=0.68');
  }
}
