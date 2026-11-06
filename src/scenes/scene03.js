import gsap from 'gsap';
import {
  B1_INJURED_POS,
  AMBULANCE_POST_HIT_X,
  AMBULANCE_EXIT_X,
} from '../config/choreo.js';

/**
 * Initializes Scene 03 (Aftermath):
 * - Ambulance keeps driving and exits fully off-stage to the RIGHT (x: 2400).
 * - Butterfly 1 slides and drops to the bottom-left corner of the stage (x: 360, y: 885).
 * - Butterfly 1 lies on its side on the ground (INJURED mode, about 90 deg, one wing group folded, weak slow flap, never fully still).
 * - Siren light fades out into the distance.
 * - Scene 3 Caption fades in, then fades out before Scene 4.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene03(timeline) {
  const ambulance = document.getElementById('ambulance');
  const butterfly1 = document.getElementById('butterfly-1');
  const captionS3 = document.getElementById('caption-s3');

  // 1. Ambulance speeds off to the RIGHT, exiting beyond the stage completely
  if (ambulance) {
    timeline.fromTo(
      ambulance,
      { x: AMBULANCE_POST_HIT_X },
      {
        x: AMBULANCE_EXIT_X,
        duration: 0.65,
        ease: 'power1.out',
      },
      's3'
    );
  }

  // 2. Siren light fades out into the distance
  timeline.to(
    ['#siren-light-left', '#siren-light-right'],
    {
      opacity: 0,
      duration: 0.40,
      ease: 'power1.out',
    },
    's3'
  );

  // 3. Butterfly 1 slides and drops to the ground into INJURED lying pose (rotation: 90deg)
  if (butterfly1) {
    timeline.to(
      butterfly1,
      {
        x: B1_INJURED_POS.x,
        y: B1_INJURED_POS.y,
        rotation: B1_INJURED_POS.rotation,
        duration: 0.55,
        ease: 'power2.out',
      },
      's3'
    );
  }

  // 4. Scene 3 Caption: fades in, then fades out before Scene 4
  if (captionS3) {
    timeline.to(captionS3, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 's3+=0.10');
    timeline.to(captionS3, { opacity: 0, duration: 0.20, ease: 'power1.out' }, 's3+=0.70');
  }
}
