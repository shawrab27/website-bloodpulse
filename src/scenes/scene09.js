import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { crossfadePhoneScreen } from '../config/screens.js';
import { B2_SCENE9_HOVER } from '../config/choreo.js';

gsap.registerPlugin(MotionPathPlugin);

/**
 * Initializes Scene 09 (Live Tracking & Standby Reroute):
 * - Part A: Map recedes; phone returns to stage center-right displaying screen-tracking.
 * - ETA chip floats into position ("ETA: 8 mins away").
 * - Primary donor moves along delivery route.
 * - Caption S9a ("Follow the journey.") introduces real-time tracking.
 * - Part B: Simulated unexpected obstacle / no-response alert.
 * - Alert ring flashes red around phone; screen crossfades to screen-standby.
 * - Standby butterflies activate; Standby 1 takes over the route and arrives at destination.
 * - Caption S9b ("Problem on the way?") reassures user with instant failover.
 * - Concludes at Phase 4 boundary with designated Phase 5 entry marker.
 *
 * @param {gsap.core.Timeline} timeline - The global master timeline.
 */
export function initScene09(timeline) {
  const phone = document.getElementById('phone-container');
  const butterfly2 = document.getElementById('butterfly-2');
  const mapStage = document.getElementById('map-stage');
  const trackingStage = document.getElementById('tracking-stage');
  const etaChip = document.getElementById('eta-chip');
  const alertRing = document.getElementById('standby-alert-ring');
  const standbyContainer = document.getElementById('standby-butterflies');
  const standby1 = document.getElementById('standby-1');
  const standby2 = document.getElementById('standby-2');
  const captionS9a = document.getElementById('caption-s9a');
  const captionS9b = document.getElementById('caption-s9b');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Map dims out and Phone returns to center-right stage
  if (mapStage) {
    timeline.to(mapStage, { opacity: 0, duration: 0.4, ease: 'power1.out' }, 's9');
  }

  if (phone) {
    timeline.to(
      phone,
      {
        x: 948,
        y: 81,
        scale: 1,
        opacity: 1,
        duration: 0.5,
        ease: 'power2.out',
      },
      's9'
    );
  }

  // 1b. Butterfly 2 returns to hover cleanly beside phone (outside bezel)
  if (butterfly2) {
    timeline.to(
      butterfly2,
      {
        x: B2_SCENE9_HOVER.x,
        y: B2_SCENE9_HOVER.y,
        scale: B2_SCENE9_HOVER.scale,
        rotation: B2_SCENE9_HOVER.rotation,
        duration: 0.55,
        ease: 'power2.out',
      },
      's9'
    );
  }

  // 2. Crossfade to screen-tracking and show ETA chip
  timeline.call(() => crossfadePhoneScreen('tracking', 0.35), null, 's9+=0.05');

  if (trackingStage) {
    timeline.to(trackingStage, { opacity: 1, duration: 0.3 }, 's9+=0.1');
  }

  if (etaChip) {
    timeline.fromTo(
      etaChip,
      { scale: 0.5, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.5)' },
      's9+=0.15'
    );
  }

  // 3. Caption S9a fades in and out
  if (captionS9a) {
    timeline.to(captionS9a, { opacity: 1, duration: 0.3, ease: 'power1.out' }, 's9+=0.1');
    timeline.to(captionS9a, { opacity: 0, duration: 0.2, ease: 'power1.out' }, 's9+=0.55');
  }

  // 4. Simulated delay / standby alert beat (Scene 9b)
  if (alertRing && !prefersReducedMotion) {
    timeline.fromTo(
      alertRing,
      { scale: 0.8, opacity: 0.9 },
      { scale: 1.6, opacity: 0, duration: 0.4, ease: 'power2.out' },
      's9+=0.6'
    );
  }

  // 5. Crossfade to screen-standby
  timeline.call(() => crossfadePhoneScreen('standby', 0.35), null, 's9+=0.62');

  // 6. Standby butterflies activate
  if (standbyContainer) {
    timeline.to(standbyContainer, { opacity: 1, duration: 0.25 }, 's9+=0.65');
  }

  if (standby1 && standby2 && !prefersReducedMotion) {
    // Both standby butterflies pulse with alert glow
    timeline.fromTo(
      [standby1, standby2],
      { scale: 1 },
      { scale: 1.25, duration: 0.2, yoyo: true, repeat: 1, ease: 'back.out(2)' },
      's9+=0.68'
    );

    // Standby 1 takes over route and completes journey to phone
    timeline.to(
      standby1,
      {
        x: 1060,
        y: 480,
        rotation: 15,
        duration: 0.45,
        ease: 'power2.out',
      },
      's9+=0.85'
    );
  }

  // 7. Caption S9b fades in and out
  if (captionS9b) {
    timeline.to(captionS9b, { opacity: 1, duration: 0.3, ease: 'power1.out' }, 's9+=0.65');
    timeline.to(captionS9b, { opacity: 0, duration: 0.25, ease: 'power1.out' }, 's9+=1.15');
  }

  // PHASE 5 ENTRY: recovery scene
}
