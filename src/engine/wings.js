import gsap from 'gsap';
import { getLenis } from './scroll.js';

// Kinematic scale boundaries
const IDLE_TIMESCALE = 0.3;
const MAX_TIMESCALE = 1.8;
const INJURED_TIMESCALE = 0.10;

// Shared registry of active butterflies
const registeredButterflies = new Set();
let butterfly1Instance = null;
let butterfly2Instance = null;

let smoothedVelocity = 0;
let currentTimeScale = IDLE_TIMESCALE;
let isTickerInitialized = false;

// Debug telemetry overlay element
let debugOverlayEl = null;

function getOrCreateDebugOverlay() {
  if (debugOverlayEl) return debugOverlayEl;
  if (typeof document === 'undefined') return null;

  debugOverlayEl = document.getElementById('debug-telemetry-overlay');
  if (!debugOverlayEl) {
    debugOverlayEl = document.createElement('div');
    debugOverlayEl.id = 'debug-telemetry-overlay';
    debugOverlayEl.style.cssText = `
      position: fixed;
      bottom: 16px;
      left: 16px;
      background: rgba(10, 8, 12, 0.88);
      color: #00ff88;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      line-height: 1.5;
      padding: 10px 14px;
      border-radius: 6px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      z-index: 99999;
      pointer-events: none;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    `;
    document.body.appendChild(debugOverlayEl);
  }
  return debugOverlayEl;
}

/**
 * Initializes the single shared GSAP ticker callback for all butterflies.
 * Governs wing flap acceleration and the dynamic Heading Rule for all active butterflies.
 */
function ensureSharedTicker() {
  if (isTickerInitialized) return;
  isTickerInitialized = true;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isDebugMode = typeof window !== 'undefined' && window.location.search.includes('debug=1');

  gsap.ticker.add((time, deltaTime) => {
    const isReducedMotion = motionQuery.matches;
    const dt = Math.min(0.1, (deltaTime || 16.6) / 1000);

    // 1. Calculate synchronized wing flapping timeScale
    if (isReducedMotion) {
      currentTimeScale = IDLE_TIMESCALE;
    } else {
      const lenis = getLenis();
      const rawVelocity = Math.abs(lenis ? lenis.velocity : 0);

      // Smooth velocity with responsive lerp
      smoothedVelocity += (rawVelocity - smoothedVelocity) * 0.12;

      // Map smoothed velocity to timeScale (0.3 idle up to 1.8 peak)
      const targetTimeScale = Math.min(
        MAX_TIMESCALE,
        Math.max(IDLE_TIMESCALE, IDLE_TIMESCALE + smoothedVelocity * 0.12)
      );

      // Smooth damping back to idle when scrolling pauses
      const dampFactor = targetTimeScale < currentTimeScale ? 0.08 : 0.16;
      currentTimeScale += (targetTimeScale - currentTimeScale) * dampFactor;
    }

    // 2. Update each butterfly: wing speed & HEADING DIRECTION RULE
    for (const butterfly of registeredButterflies) {
      // Sync wing flapping frequency
      if (butterfly.state === 'normal') {
        butterfly.wingTimeline.timeScale(currentTimeScale);
      } else if (butterfly.state === 'injured') {
        // Slow weak spasms, wings NEVER fully stop, no scroll-speed boost
        butterfly.wingTimeline.timeScale(INJURED_TIMESCALE);
      }

      // Update heading rotation (tangent of base curve, upright +-35deg, max 90deg/s)
      butterfly.updateHeading(dt);
    }

    // 3. Render telemetry if ?debug=1 active
    if (isDebugMode) {
      const overlay = getOrCreateDebugOverlay();
      if (overlay) {
        const scrollPercent = (
          (window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)) *
          100
        ).toFixed(1);

        const b1 = butterfly1Instance;
        const b2 = butterfly2Instance;

        const b1Angle = b1 ? b1.currentHeading.toFixed(1) : 'N/A';
        const b1Clamp = b1 ? (b1.isClamped ? '<span style="color:#ff4466">CLAMPED</span>' : '<span style="color:#00ff88">OK</span>') : 'N/A';
        const b2Angle = b2 ? b2.currentHeading.toFixed(1) : 'N/A';
        const b2Clamp = b2 ? (b2.isClamped ? '<span style="color:#ff4466">CLAMPED</span>' : '<span style="color:#00ff88">OK</span>') : 'N/A';

        overlay.innerHTML = `
          <div style="font-weight:bold; color:#ffffff; margin-bottom:4px;">BloodPulse Telemetry (?debug=1)</div>
          <div>Scroll: ${scrollPercent}%</div>
          <div>B1 Heading: ${b1Angle}&deg; [${b1Clamp}]</div>
          <div>B2 Heading: ${b2Angle}&deg; [${b2Clamp}]</div>
          <div>Wing Scale: ${currentTimeScale.toFixed(2)}x</div>
        `;
      }
    }
  });
}

/**
 * Applies normal 4-wing synchronized flapping with natural tilt:
 * - scaleX 1.0 -> 0.8 (never thin or sliver-like).
 * - Forewings rotate +/-5deg around svgOrigin "100 100" in sync with flap (left wing opposite sign of right).
 * - Hindwings delay ~0.08s after forewings.
 * - Eased with sine.inOut.
 */
function applyNormalFlap(timeline, fwL, fwR, hindwings) {
  timeline.clear();

  // Forewing Right: scaleX 0.8, tilt -5deg
  if (fwR) {
    timeline.to(
      fwR,
      {
        scaleX: 0.8,
        rotation: -5,
        duration: 0.28,
        ease: 'sine.inOut',
        svgOrigin: '100 100',
      },
      0
    );
  }

  // Forewing Left: scaleX 0.8, tilt +5deg (mirrored opposite sign)
  if (fwL) {
    timeline.to(
      fwL,
      {
        scaleX: 0.8,
        rotation: 5,
        duration: 0.28,
        ease: 'sine.inOut',
        svgOrigin: '100 100',
      },
      0
    );
  }

  // Hindwings flap with ~0.08s phase offset
  if (hindwings.length > 0) {
    timeline.to(
      hindwings,
      {
        scaleX: 0.8,
        duration: 0.28,
        ease: 'sine.inOut',
        svgOrigin: '100 100',
      },
      0.08
    );
  }

  timeline.repeat(-1).yoyo(true);
}

/**
 * Creates and registers an articulated 4-wing butterfly controller instance.
 *
 * Requirements:
 * - 4 wings: forewings (#fw-L, #fw-R) and hindwings (#hw-L, #hw-R).
 * - Hindwings flap ~0.08s after forewings.
 * - Animate ONLY scaleX 1.0 -> 0.8, ease sine.inOut.
 * - Forewings rotate +/-5deg around svgOrigin "100 100" in sync with flap.
 * - Transform origin at (100, 100) (GSAP svgOrigin: "100 100", transform-box: view-box).
 * - Heading Rule: tangent of base curve ONLY (sway excluded), unwrapped, low-pass filter (0.08),
 *   clamped to +-35deg from upright (0deg = straight up), max angular speed 90deg/s,
 *   blends to 0deg when moving slowly (< 20px/s) or standing.
 *
 * @param {Element|string} rootElement - SVG group element of the butterfly
 * @param {Object} options - Configuration options
 * @returns {Object} Butterfly instance controller
 */
export function createButterfly(rootElement, options = {}) {
  const root = typeof rootElement === 'string' ? document.querySelector(rootElement) : rootElement;
  if (!root) {
    console.warn(`[Wings] Root element not found: ${rootElement}`);
    return null;
  }

  ensureSharedTicker();

  // Query 4 distinct wings (supports both id and class patterns)
  const fwL = root.querySelector('#fw-L, .fw-L, [id$="fw-L"]');
  const fwR = root.querySelector('#fw-R, .fw-R, [id$="fw-R"]');
  const hwL = root.querySelector('#hw-L, .hw-L, [id$="hw-L"]');
  const hwR = root.querySelector('#hw-R, .hw-R, [id$="hw-R"]');
  const floatGroup = root.querySelector('.butterfly-float') || root;

  const forewings = [fwL, fwR].filter(Boolean);
  const hindwings = [hwL, hwR].filter(Boolean);
  const leftWings = [fwL, hwL].filter(Boolean);
  const rightWings = [fwR, hwR].filter(Boolean);
  const allWings = [...forewings, ...hindwings];

  // Set transform origin on body hinge (100, 100 in 200x180 viewBox)
  gsap.set(allWings, {
    transformBox: 'view-box',
    transformOrigin: '100px 100px',
    svgOrigin: '100 100',
  });

  // 1. Natural flapping timeline (scaleX 1.0 -> 0.8, tilt +/-5deg, ease sine.inOut)
  const wingTimeline = gsap.timeline();
  applyNormalFlap(wingTimeline, fwL, fwR, hindwings);
  wingTimeline.timeScale(IDLE_TIMESCALE);

  // 2. Gentle idle hovering float (subtle y and rotation drift, transform only)
  const floatTween = gsap.to(floatGroup, {
    y: '+=8',
    rotation: 2.5,
    duration: 2.2,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  const butterflyRecord = {
    root,
    fwL,
    fwR,
    forewings,
    hindwings,
    leftWings,
    rightWings,
    floatGroup,
    wingTimeline,
    floatTween,
    state: 'normal',
    baseRotation: options.baseRotation || 0,

    // Motion vector & heading state
    lastX: undefined,
    lastY: undefined,
    currentHeading: 0,
    isClamped: false,

    /**
     * Updates butterfly heading based on direction of travel (Head Leading).
     * Follows tangent of base curve ONLY (sway excluded).
     * Clamped to +-35deg from upright (0deg = straight up).
     * Angular speed clamped to max 90deg/s.
     * Blends back to 0deg when moving slowly (< 20px/s) or standing.
     */
    updateHeading(dt = 0.016) {
      if (this.state === 'injured') {
        // Lying injured on the ground: preserve scene's injured orientation (~90deg)
        return;
      }

      const currentX = gsap.getProperty(this.root, 'x');
      const currentY = gsap.getProperty(this.root, 'y');

      if (this.lastX === undefined) {
        this.lastX = currentX;
        this.lastY = currentY;
        this.currentHeading = gsap.getProperty(this.root, 'rotation') || 0;
        return;
      }

      const dx = currentX - this.lastX;
      const dy = currentY - this.lastY;
      this.lastX = currentX;
      this.lastY = currentY;

      const effectiveDt = Math.max(0.001, dt);
      const speedPxPerSec = Math.hypot(dx, dy) / effectiveDt;

      let targetHeading = 0;
      let isClamped = false;

      if (speedPxPerSec >= 20) {
        // Tangent angle relative to upright: lateral banking direction
        // dx > 0 banks right (+), dx < 0 banks left (-), forwardProgression maps forward travel
        const forwardProgression = Math.max(15, Math.abs(dy));
        const rawAngle = (Math.atan2(dx, forwardProgression) * 180) / Math.PI;

        if (rawAngle > 35) {
          console.warn(`[Wings] Clamp exceeded: ${rawAngle.toFixed(1)}deg`);
          targetHeading = 35;
          isClamped = true;
        } else if (rawAngle < -35) {
          console.warn(`[Wings] Clamp exceeded: ${rawAngle.toFixed(1)}deg`);
          targetHeading = -35;
          isClamped = true;
        } else {
          targetHeading = rawAngle;
        }

        // Blend smoothly back to 0deg for lower speeds (20 to 50 px/s)
        if (speedPxPerSec < 50) {
          const blendFactor = (speedPxPerSec - 20) / 30;
          targetHeading = targetHeading * blendFactor;
        }
      } else {
        // Stationary or moving slowly (< 20px/s): blend back to 0deg (upright)
        targetHeading = 0;
      }

      this.isClamped = isClamped;

      // Unwrap angle delta: if delta > 180, -360; if < -180, +360
      let delta = targetHeading - this.currentHeading;
      while (delta > 180) delta -= 360;
      while (delta < -180) delta += 360;

      // Low-pass filter (lerp 0.08)
      let angularStep = delta * 0.08;

      // Clamp angular speed to max 90deg/s
      const maxStep = 90 * effectiveDt;
      if (angularStep > maxStep) angularStep = maxStep;
      if (angularStep < -maxStep) angularStep = -maxStep;

      this.currentHeading += angularStep;

      // Strict bound to [-35, 35]
      if (this.currentHeading > 35) this.currentHeading = 35;
      if (this.currentHeading < -35) this.currentHeading = -35;

      gsap.set(this.root, { rotation: this.currentHeading });
    },

    /**
     * Sets the base resting rotation when stationary or hovering.
     */
    setBaseRotation(rot) {
      this.baseRotation = rot;
    },

    /**
     * Switches between 'normal' flight and 'injured' aftermath.
     */
    setState(newState) {
      if (this.state === newState) return;
      this.state = newState;

      if (newState === 'injured') {
        // Injured: butterfly lies on its side (rotation ~90deg on ground).
        // One wing half folded (scaleX ~0.85), other wing has faint slow spasms.
        // Wings NEVER fully stop.
        wingTimeline.clear();
        wingTimeline.timeScale(INJURED_TIMESCALE);

        // Fold left wings halfway
        gsap.to(leftWings, {
          scaleX: 0.85,
          rotation: 0,
          duration: 0.4,
          ease: 'power1.out',
          svgOrigin: '100 100',
        });

        // Right wings keep faint, fragile tremors (scaleX 0.82 to 0.92)
        wingTimeline.to(rightWings, {
          scaleX: 0.82,
          duration: 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          svgOrigin: '100 100',
        });

        floatTween.pause();
      } else {
        // Restore normal flight: scaleX 1.0 -> 0.8 with +/-5deg tilt and 0.08s hindwing offset
        applyNormalFlap(wingTimeline, fwL, fwR, hindwings);
        wingTimeline.timeScale(currentTimeScale);
        floatTween.play();
      }
    },

    destroy() {
      wingTimeline.kill();
      floatTween.kill();
      registeredButterflies.delete(this);
    },
  };

  registeredButterflies.add(butterflyRecord);
  return butterflyRecord;
}

/**
 * Assigns named references for telemetry tracking.
 */
export function registerNamedButterfly(name, instance) {
  if (name === 'butterfly1') butterfly1Instance = instance;
  if (name === 'butterfly2') butterfly2Instance = instance;
}

export function getButterfly1() {
  return butterfly1Instance;
}

export function getButterfly2() {
  return butterfly2Instance;
}

/**
 * Returns current wing timeScale for Butterfly 1.
 */
export function getWing1TimeScale() {
  if (!butterfly1Instance) return currentTimeScale;
  return butterfly1Instance.state === 'injured' ? INJURED_TIMESCALE : currentTimeScale;
}

/**
 * Returns current wing timeScale for Butterfly 2.
 */
export function getWing2TimeScale() {
  if (!butterfly2Instance) return IDLE_TIMESCALE;
  return butterfly2Instance.state === 'injured' ? INJURED_TIMESCALE : currentTimeScale;
}

/**
 * Legacy compatibility export for single HUD readout.
 */
export function getWingTimeScale() {
  return currentTimeScale;
}

/**
 * Binds a butterfly's state (normal vs injured) to timeline position.
 * Bidirectional: scrubbing backward restores 'normal' state.
 */
export function bindButterflyToTimeline(butterflyInstance, masterTimeline, impactTime = 1.65) {
  masterTimeline.eventCallback('onUpdate', () => {
    const t = masterTimeline.time();
    if (t < impactTime) {
      butterflyInstance.setState('normal');
    } else {
      butterflyInstance.setState('injured');
    }
  });
}
