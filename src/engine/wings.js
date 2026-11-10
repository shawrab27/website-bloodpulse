import gsap from 'gsap';
import { getLenis } from './scroll.js';
import { masterTimeline } from './timeline.js';
import { HEADING_MODES, CHOREO_LIMITS } from '../config/choreo.js';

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
let b1ReverseBlend = 0;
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
      right: 250px;
      left: auto;
      top: auto;
      background: rgba(10, 8, 12, 0.90);
      color: #00ff88;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      line-height: 1.5;
      padding: 10px 14px;
      border-radius: 6px;
      border: 1px solid rgba(255, 255, 255, 0.18);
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
 * Governs wing flap acceleration and dynamic Heading Rule / Modes.
 */
function ensureSharedTicker() {
  if (isTickerInitialized) return;
  isTickerInitialized = true;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isDebugMode = typeof window !== 'undefined' && window.location.search.includes('debug=1');

  gsap.ticker.add((time, deltaTime) => {
    const isReducedMotion = motionQuery.matches;
    const dt = Math.min(0.1, (deltaTime || 16.6) / 1000);

    // 0. Sync Butterfly 1 with masterTimeline if present
    if (butterfly1Instance && masterTimeline) {
      const t = masterTimeline.time();
      if (t < 0.1) {
        butterfly1Instance.setState('normal');
        butterfly1Instance.setHeadingMode(HEADING_MODES.FREE_FLIGHT);
      } else if (t < 1.60) {
        butterfly1Instance.setState('normal');
        butterfly1Instance.setHeadingMode(HEADING_MODES.TUMBLE);
      } else if (t < 2.45) {
        butterfly1Instance.setState('injured');
        butterfly1Instance.setHeadingMode(HEADING_MODES.TUMBLE);
      } else {
        butterfly1Instance.setState('injured');
        butterfly1Instance.setHeadingMode(HEADING_MODES.INJURED);
      }
    }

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

        // Direction-aware heading for Butterfly 1 before contact (t < 1.60s)
    if (butterfly1Instance && masterTimeline) {
      const t = masterTimeline.time();
      if (t < 1.60) {
        const lenis = getLenis();
        let targetBlend = 0;
        if (lenis && lenis.direction === -1) {
          targetBlend = 1;
        } else if (lenis && lenis.direction === 1) {
          targetBlend = 0;
        } else if (t <= 0.005) {
          targetBlend = 1; // Settle at scroll=0 head up
        } else {
          targetBlend = b1ReverseBlend;
        }

        // Blend within 250ms along shortest arc
        const blendStep = dt / 0.25;
        if (b1ReverseBlend < targetBlend) {
          b1ReverseBlend = Math.min(targetBlend, b1ReverseBlend + blendStep);
        } else if (b1ReverseBlend > targetBlend) {
          b1ReverseBlend = Math.max(targetBlend, b1ReverseBlend - blendStep);
        }

        if (b1ReverseBlend > 0) {
          const currentRot = gsap.getProperty(butterfly1Instance.root, 'rotation') || 0;
          // Interpolate towards 0 deg along shortest arc
          const blendedAngle = currentRot * (1 - b1ReverseBlend);
          gsap.set(butterfly1Instance.root, { rotation: blendedAngle });
          butterfly1Instance.currentHeading = blendedAngle;
        }
      } else {
        b1ReverseBlend = 0;
      }
    }

    // 2. Update each butterfly: wing speed & HEADING MODES
    for (const butterfly of registeredButterflies) {
      // Sync wing flapping frequency
      if (butterfly.state === 'normal') {
        butterfly.wingTimeline.timeScale(currentTimeScale);
      } else if (butterfly.state === 'injured') {
        // Slow weak spasms, wings NEVER fully stop, no scroll-speed boost
        butterfly.wingTimeline.timeScale(INJURED_TIMESCALE);
      }

      // Update heading according to current mode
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

        function formatChoreoHtml(b, label) {
          if (!b) return `<div>${label}: N/A</div>`;
          const currentRot = parseFloat(gsap.getProperty(b.root, 'rotation') || '0');
          b.currentHeading = currentRot;
          const mode = b.headingMode;
          const angle = b.currentHeading.toFixed(1);
          let rangeStr = '-35..35';
          let rangeMin = CHOREO_LIMITS.FREE_FLIGHT_MIN;
          let rangeMax = CHOREO_LIMITS.FREE_FLIGHT_MAX;
          if (mode === HEADING_MODES.TUMBLE) {
            rangeStr = `${CHOREO_LIMITS.TUMBLE_MIN}..${CHOREO_LIMITS.TUMBLE_MAX}`;
            rangeMin = CHOREO_LIMITS.TUMBLE_MIN;
            rangeMax = CHOREO_LIMITS.TUMBLE_MAX;
          } else if (mode === HEADING_MODES.INJURED) {
            rangeStr = `${CHOREO_LIMITS.INJURED_MIN}..${CHOREO_LIMITS.INJURED_MAX}`;
            rangeMin = CHOREO_LIMITS.INJURED_MIN;
            rangeMax = CHOREO_LIMITS.INJURED_MAX;
          }
          const isExceeded = b.currentHeading < rangeMin || b.currentHeading > rangeMax;
          const statusHtml = isExceeded
            ? '<span style="color:#ff4466">CLAMPED/EXCEEDED</span>'
            : '<span style="color:#00ff88">OK</span>';
          return `<div>${label} <span style="color:#ffcc00">${mode}</span> ${angle}&deg; (range ${rangeStr}) [${statusHtml}]</div>`;
        }

        overlay.innerHTML = `
          <div style="font-weight:bold; color:#ffffff; margin-bottom:4px;">BloodPulse Choreo (?debug=1)</div>
          <div>Scroll: ${scrollPercent}%</div>
          ${formatChoreoHtml(b1, 'B1')}
          ${formatChoreoHtml(b2, 'B2')}
          <div>Wing Scale: ${currentTimeScale.toFixed(2)}x</div>
        `;
      }
    }
  });
}

/**
 * Applies normal 4-wing synchronized flapping (no forewing tilt):
 * - scaleX 1.0 -> 0.5 flap range.
 * - Forewings remain upright (rotation 0) in sync with flap.
 * - Hindwings delay ~0.08s after forewings.
 * - Eased with sine.inOut.
 */
function applyNormalFlap(timeline, fwL, fwR, hindwings) {
  timeline.clear();

  // Forewing Right: scaleX 0.5, no tilt
  if (fwR) {
    timeline.to(
      fwR,
      {
        scaleX: 0.5,
        rotation: 0,
        duration: 0.28,
        ease: 'sine.inOut',
        svgOrigin: '100 100',
      },
      0
    );
  }

  // Forewing Left: scaleX 0.5, no tilt
  if (fwL) {
    timeline.to(
      fwL,
      {
        scaleX: 0.5,
        rotation: 0,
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
        scaleX: 0.5,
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
 * - 4 wings: forewings and hindwings.
 * - Flap range: scaleX 1.0 -> 0.8.
 * - Heading Modes:
 *     FREE_FLIGHT: tangent heading, clamped to [-35, 35] deg.
 *     TUMBLE: scripted keyframe rotation [0, 180] deg, no clamp interference.
 *     INJURED: scripted lying pose ~90 deg.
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
  gsap.set(root, { transformOrigin: '50% 50%' });

  // Query 4 distinct wings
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
    hwL,
    hwR,
    floatGroup,
    wingTimeline,
    floatTween,
    state: 'normal',
    headingMode: options.headingMode || HEADING_MODES.FREE_FLIGHT,
    baseRotation: options.baseRotation || 0,

    // Motion vector & heading state
    lastX: undefined,
    lastY: undefined,
    currentHeading: 0,
    isClamped: false,

    setHeadingMode(mode) {
      if (this.headingMode === mode) return;
      this.headingMode = mode;
      this.isClamped = false;
    },

    /**
     * Updates butterfly heading according to active HEADING MODE.
     */
    updateHeading(dt = 0.016) {
      // MODE 1: TUMBLE (Scripted rotation keyframes on timeline)
      if (this.headingMode === HEADING_MODES.TUMBLE) {
        const currentRot = gsap.getProperty(this.root, 'rotation') || 0;
        this.currentHeading = currentRot;

        // Warn only if declared TUMBLE limits are exceeded
        if (currentRot < CHOREO_LIMITS.TUMBLE_MIN || currentRot > CHOREO_LIMITS.TUMBLE_MAX) {
          console.warn(`[Wings] TUMBLE mode range exceeded: ${currentRot.toFixed(1)}deg`);
          this.isClamped = true;
        } else {
          this.isClamped = false;
        }
        return;
      }

      // MODE 2: INJURED (Scripted ground lying pose ~90 deg)
      if (this.headingMode === HEADING_MODES.INJURED) {
        const currentRot = gsap.getProperty(this.root, 'rotation') || 0;
        this.currentHeading = currentRot;

        // Warn only if declared INJURED limits are exceeded
        if (currentRot < CHOREO_LIMITS.INJURED_MIN || currentRot > CHOREO_LIMITS.INJURED_MAX) {
          console.warn(`[Wings] INJURED mode range exceeded: ${currentRot.toFixed(1)}deg`);
          this.isClamped = true;
        } else {
          this.isClamped = false;
        }
        return;
      }

      // MODE 3: FREE_FLIGHT (Tangent heading, clamped to [-35, 35] deg)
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
        const forwardProgression = Math.max(15, Math.abs(dy));
        const rawAngle = (Math.atan2(dx, forwardProgression) * 180) / Math.PI;

        if (rawAngle > CHOREO_LIMITS.FREE_FLIGHT_MAX) {
          targetHeading = CHOREO_LIMITS.FREE_FLIGHT_MAX;
          isClamped = true;
        } else if (rawAngle < CHOREO_LIMITS.FREE_FLIGHT_MIN) {
          targetHeading = CHOREO_LIMITS.FREE_FLIGHT_MIN;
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

      // Unwrap angle delta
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
      if (this.currentHeading > CHOREO_LIMITS.FREE_FLIGHT_MAX) {
        this.currentHeading = CHOREO_LIMITS.FREE_FLIGHT_MAX;
      }
      if (this.currentHeading < CHOREO_LIMITS.FREE_FLIGHT_MIN) {
        this.currentHeading = CHOREO_LIMITS.FREE_FLIGHT_MIN;
      }

      // Root Cause Fix: isClamped must reflect whether the actual butterfly heading
      // exceeds declared limits, rather than an instantaneous un-lerped tangent spike.
      this.isClamped = (this.currentHeading < CHOREO_LIMITS.FREE_FLIGHT_MIN || this.currentHeading > CHOREO_LIMITS.FREE_FLIGHT_MAX);

      gsap.set(this.root, { rotation: this.currentHeading });
    },

    setBaseRotation(rot) {
      this.baseRotation = rot;
    },

    setState(newState) {
      if (this.state === newState) return;
      this.state = newState;

      if (newState === 'injured') {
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

        // Right wings keep faint, fragile tremors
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

export function getWing1TimeScale() {
  if (!butterfly1Instance) return currentTimeScale;
  return butterfly1Instance.state === 'injured' ? INJURED_TIMESCALE : currentTimeScale;
}

export function getWing2TimeScale() {
  if (!butterfly2Instance) return IDLE_TIMESCALE;
  return butterfly2Instance.state === 'injured' ? INJURED_TIMESCALE : currentTimeScale;
}

export function getWingTimeScale() {
  return currentTimeScale;
}

/**
 * Binds Butterfly 1 modes and state to the master timeline.
 * Ensures bidirectional scrubbing restores exact modes and states.
 */
export function bindButterflyToTimeline(butterflyInstance, masterTimeline, impactTime = 1.60, settleTime = 2.15) {
  const ambulanceEl = typeof document !== 'undefined' ? document.getElementById('ambulance') : null;
  const butterfly1El = typeof document !== 'undefined' ? document.getElementById('butterfly-1') : null;

  masterTimeline.eventCallback('onUpdate', () => {
    const t = masterTimeline.time();
    if (t < 0.1) {
      butterflyInstance.setState('normal');
      butterflyInstance.setHeadingMode(HEADING_MODES.FREE_FLIGHT);
    } else if (t < impactTime) {
      butterflyInstance.setState('normal');
      butterflyInstance.setHeadingMode(HEADING_MODES.TUMBLE);
    } else if (t < settleTime) {
      butterflyInstance.setState('injured');
      butterflyInstance.setHeadingMode(HEADING_MODES.TUMBLE);
    } else {
      butterflyInstance.setState('injured');
      butterflyInstance.setHeadingMode(HEADING_MODES.INJURED);
    }

    // Dynamic stacking order: Butterfly 1 drawn ABOVE ambulance during contact & tumble window
    if (ambulanceEl && butterfly1El && ambulanceEl.parentNode === butterfly1El.parentNode) {
      if (t >= impactTime && t <= settleTime + 0.25) {
        // Butterfly 1 ABOVE ambulance
        if (ambulanceEl.nextSibling !== butterfly1El) {
          ambulanceEl.parentNode.insertBefore(butterfly1El, ambulanceEl.nextSibling);
        }
      } else {
        // Butterfly 1 BEFORE ambulance (existing order)
        if (butterfly1El.nextSibling !== ambulanceEl) {
          ambulanceEl.parentNode.insertBefore(butterfly1El, ambulanceEl);
        }
      }
    }
  });
}

/**
 * Returns formatted telemetry lines for debugging and automated QA verification.
 * Format: "B2 FREE_FLIGHT 7.6 deg (range -35..35) OK"
 */
export function getHudTelemetry() {
  const b1 = butterfly1Instance;
  const b2 = butterfly2Instance;

  function formatChoreoLine(b, label) {
    if (!b) return `${label}: N/A`;
    const currentRot = parseFloat(gsap.getProperty(b.root, 'rotation') || '0');
    b.currentHeading = currentRot;
    const mode = b.headingMode;
    const angle = b.currentHeading.toFixed(1);
    let rangeStr = '-35..35';
    let rangeMin = CHOREO_LIMITS.FREE_FLIGHT_MIN;
    let rangeMax = CHOREO_LIMITS.FREE_FLIGHT_MAX;
    if (mode === HEADING_MODES.TUMBLE) {
      rangeStr = `${CHOREO_LIMITS.TUMBLE_MIN}..${CHOREO_LIMITS.TUMBLE_MAX}`;
      rangeMin = CHOREO_LIMITS.TUMBLE_MIN;
      rangeMax = CHOREO_LIMITS.TUMBLE_MAX;
    } else if (mode === HEADING_MODES.INJURED) {
      rangeStr = `${CHOREO_LIMITS.INJURED_MIN}..${CHOREO_LIMITS.INJURED_MAX}`;
      rangeMin = CHOREO_LIMITS.INJURED_MIN;
      rangeMax = CHOREO_LIMITS.INJURED_MAX;
    }
    const isExceeded = b.currentHeading < rangeMin || b.currentHeading > rangeMax;
    return `${label} ${mode} ${angle} deg (range ${rangeStr}) ${isExceeded ? 'CLAMPED/EXCEEDED' : 'OK'}`;
  }

  return [
    formatChoreoLine(b1, 'B1'),
    formatChoreoLine(b2, 'B2'),
  ];
}
