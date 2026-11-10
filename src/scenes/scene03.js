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
  const { ambulancePostHitX, ambulanceExitX, b1Injured, GROUND_Y } = coords;

  // 1. Ambulance speeds off to the RIGHT, exiting beyond the stage completely
  if (ambulance) {
    timeline.fromTo(
      ambulance,
      { x: ambulancePostHitX },
      {
        x: ambulanceExitX,
        duration: 0.65,
        ease: 'power1.out',
        immediateRender: false,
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

  // Contact shadow beneath injured butterfly lying on ground line
  const b1Shadow = document.getElementById('b1-injured-shadow');
  if (b1Shadow) {
    gsap.set(b1Shadow, { x: b1Injured.x, y: GROUND_Y, transformOrigin: '50% 50%' });
    timeline.to(b1Shadow, { opacity: 0.35, duration: 0.25, ease: 'power2.out' }, 's3');
  }

  // Fade out airborne flight shadow when dropping onto the road
  const b1FlightShadow = butterfly1 ? butterfly1.querySelector('#b1-shadow') : null;
  if (b1FlightShadow) {
    timeline.to(b1FlightShadow, { opacity: 0, duration: 0.25, ease: 'power2.out' }, 's3');
  }

  // 3. Butterfly 1 drops to b1Injured (safe.left + 80, GROUND_Y touching, 86 deg, scale 0.6 of flying size)
  if (butterfly1) {
    timeline.to(
      butterfly1,
      {
        x: b1Injured.x,
        y: b1Injured.y,
        rotation: b1Injured.rotation,
        scaleX: b1Injured.scale,
        scaleY: b1Injured.scale,
        duration: 0.25,
        ease: 'power2.out',
      },
      's3'
    );
  }

  // Fold lower wing pair (scaleX: 0.6) so it does not read as a 4-petal flower
  const hwL = document.getElementById('b1-hw-L');
  const hwR = document.getElementById('b1-hw-R');
  if (hwL && hwR) {
    timeline.to(
      [hwL, hwR],
      {
        scaleX: 0.60,
        transformOrigin: '100px 100px',
        duration: 0.25,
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
