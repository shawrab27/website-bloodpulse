import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

/**
 * Initializes Scene 01 (Normalcy):
 * - Butterfly 1 in stage center with slow idle flapping.
 * - BloodPulse logo and 3 CTA buttons near bottom.
 * - On first scroll, hero text and buttons fade out.
 * - Butterfly 1 begins curved S-shaped glide down toward street level (head leading).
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

  // Set initial spatial coordinates
  if (butterfly1) {
    gsap.set(butterfly1, { x: 960, y: 540, rotation: 0, opacity: 1 });
  }

  if (ambulance) {
    // Hidden beyond stage left before Scene 2 entry
    gsap.set(ambulance, { x: -900, y: 639, opacity: 1 });
  }

  if (heroOverlay) {
    gsap.set(heroOverlay, { opacity: 1 });
  }

  if (groundLine) {
    gsap.set([groundLine, roadGroup], { opacity: 0 });
  }

  // 1. On first scroll, logo and CTA buttons fade out (opacity only)
  timeline.to(
    heroOverlay,
    {
      opacity: 0,
      duration: 0.45,
      ease: 'power1.out',
    },
    's1'
  );

  // 2. Subtle background tint transition toward soft grey-pink street tone (opacity only)
  if (stageBg) {
    timeline.to(
      stageBg,
      {
        opacity: 0.35,
        duration: 0.5,
        ease: 'power1.out',
      },
      's1+=0.45'
    );
  }

  // 3. Ground line fades in as perspective shifts toward street level
  if (groundLine) {
    timeline.to(
      [groundLine, roadGroup],
      {
        opacity: 0.45,
        duration: 0.5,
        ease: 'power1.out',
      },
      's1+=0.45'
    );
  }

  // 4. Butterfly 1 glides downward in a smooth curved S-glide toward street level
  if (butterfly1) {
    if (prefersReducedMotion) {
      timeline.to(
        butterfly1,
        {
          x: 990,
          y: 710,
          duration: 0.55,
          ease: 'power1.out',
        },
        's1+=0.45'
      );
    } else {
      timeline.to(
        butterfly1,
        {
          motionPath: {
            path: [
              { x: 960, y: 540 },
              { x: 1040, y: 615 },
              { x: 990, y: 710 },
            ],
            curviness: 1.25,
          },
          duration: 0.55,
          ease: 'sine.inOut',
        },
        's1+=0.45'
      );
    }
  }
}
