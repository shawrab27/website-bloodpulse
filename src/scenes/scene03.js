import gsap from 'gsap';

/**
 * Initializes Scene 03 (Aftermath):
 * - Ambulance keeps driving and exits off-stage to the RIGHT (x > 1920).
 * - Butterfly 1 slides and settles into bottom-left corner of the stage (x: 360, y: 885).
 * - Butterfly 1 lies on its side on the ground (rotated 90deg, between 80-100deg).
 * - One wing is half folded, weak slow wing movement, wings never fully stop.
 * - Scene 3 Caption fades in, then fades out before Scene 4.
 * - Final frame: calm empty street ready for Scene 4.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene03(timeline) {
  const ambulance = document.getElementById('ambulance');
  const sirenGlow = document.getElementById('siren-glow');
  const sirenRing = document.getElementById('siren-ring');
  const butterfly1 = document.getElementById('butterfly-1');
  const captionS3 = document.getElementById('caption-s3');

  // 1. Ambulance speeds off to the RIGHT, exiting beyond the stage completely (x: 2400)
  timeline.to(
    ambulance,
    {
      x: 2400,
      duration: 0.9,
      ease: 'power1.out',
    },
    's3'
  );

  // 2. Siren light fades out into the distance
  timeline.to(
    ['#siren-light-left', '#siren-light-right'],
    {
      opacity: 0,
      duration: 0.4,
      ease: 'power1.out',
    },
    's3'
  );

  // 3. Butterfly 1 slides and settles onto its side on the ground (rotation: 90deg)
  timeline.to(
    butterfly1,
    {
      x: 360,
      y: 885,
      rotation: 90,
      duration: 0.45,
      ease: 'power1.out',
    },
    's3'
  );

  // 4. Scene 3 Caption: fades in, then fades out before Scene 4
  if (captionS3) {
    timeline.to(captionS3, { opacity: 1, duration: 0.35, ease: 'power1.out' }, 's3');
    timeline.to(captionS3, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 's3+=0.7');
  }
}
