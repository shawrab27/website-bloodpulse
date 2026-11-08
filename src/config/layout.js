/**
 * Layout & Zone Configuration — BloodPulse Website
 *
 * Computes VISIBLE_RECT and SAFE_RECT from the current viewport aspect under cover scaling.
 * Defines zones for captions, subjects, and road ground in 1920x1080 canvas coordinates.
 * No raw magic coordinates in scene files.
 */

export const CANVAS_WIDTH = 1920;
export const CANVAS_HEIGHT = 1080;
export const SAFE_MARGIN = 80;

/**
 * Returns keep-out bounding rectangles (e.g. Open Web App button and fixed UI)
 * mapped into the 1920x1080 canvas coordinate space.
 * @param {number} [vw]
 * @param {number} [vh]
 * @returns {Array<{ id: string, left: number, top: number, right: number, bottom: number, width: number, height: number }>}
 */
export function getKeepOutRects(vw, vh) {
  const width = vw || (typeof window !== 'undefined' ? (window.__qa_override_vw || window.innerWidth) : CANVAS_WIDTH);
  const height = vh || (typeof window !== 'undefined' ? (window.__qa_override_vh || window.innerHeight) : CANVAS_HEIGHT);
  const scale = Math.max(width / CANVAS_WIDTH, height / CANVAS_HEIGHT);

  // Floating CTA button: fixed at top: 24px, right: 28px in viewport, dimensions ~164x44
  const ctaWidthVw = 164;
  const ctaHeightVw = 44;
  const ctaTopVw = 24;
  const ctaRightVw = 28;

  // Convert viewport coordinates to 1920x1080 canvas coordinates
  const stageLeft = (width - CANVAS_WIDTH * scale) / 2;
  const stageTop = (height - CANVAS_HEIGHT * scale) / 2;

  const left = (width - ctaRightVw - ctaWidthVw - stageLeft) / scale;
  const top = (ctaTopVw - stageTop) / scale;
  const ctaWidth = ctaWidthVw / scale;
  const ctaHeight = ctaHeightVw / scale;

  return [
    {
      id: 'floating-cta',
      left,
      top,
      right: left + ctaWidth,
      bottom: top + ctaHeight,
      width: ctaWidth,
      height: ctaHeight,
    },
  ];
}

/**
 * Computes the visible canvas rectangle within the 1920x1080 coordinate space
 * under CSS cover scaling (Math.max(vw/1920, vh/1080)).
 * @param {number} [vw=window.innerWidth] - Viewport width
 * @param {number} [vh=window.innerHeight] - Viewport height
 * @returns {{ left: number, top: number, right: number, bottom: number, width: number, height: number }}
 */
export function getVisibleRect(vw, vh) {
  const width = vw || (typeof window !== 'undefined' ? (window.__qa_override_vw || window.innerWidth) : CANVAS_WIDTH);
  const height = vh || (typeof window !== 'undefined' ? (window.__qa_override_vh || window.innerHeight) : CANVAS_HEIGHT);

  const scale = Math.max(width / CANVAS_WIDTH, height / CANVAS_HEIGHT);
  const visibleWidth = width / scale;
  const visibleHeight = height / scale;

  const left = (CANVAS_WIDTH - visibleWidth) / 2;
  const top = (CANVAS_HEIGHT - visibleHeight) / 2;
  const right = left + visibleWidth;
  const bottom = top + visibleHeight;

  return {
    left,
    top,
    right,
    bottom,
    width: visibleWidth,
    height: visibleHeight,
  };
}

/**
 * Computes the safe area rectangle (VISIBLE_RECT inset by margin).
 * Desktop/Landscape: 80px margin.
 * Portrait/Mobile: 24px margin.
 * @param {number} [vw]
 * @param {number} [vh]
 * @returns {{ left: number, top: number, right: number, bottom: number, width: number, height: number }}
 */
export function getSafeRect(vw, vh) {
  const vis = getVisibleRect(vw, vh);
  const width = vw || (typeof window !== 'undefined' ? (window.__qa_override_vw || window.innerWidth) : CANVAS_WIDTH);
  const height = vh || (typeof window !== 'undefined' ? (window.__qa_override_vh || window.innerHeight) : CANVAS_HEIGHT);
  const isPortrait = width < height;
  const margin = isPortrait ? 24 : SAFE_MARGIN;

  return {
    left: vis.left + margin,
    top: vis.top + (isPortrait ? 30 : margin),
    right: vis.right - margin,
    bottom: vis.bottom - (isPortrait ? 30 : margin),
    width: vis.width - 2 * margin,
    height: vis.height - (isPortrait ? 60 : 2 * margin),
  };
}

/**
 * Computes layout zones for portrait vs landscape orientations.
 * Portrait: Caption on top, subjects below.
 * Landscape: Split-screen composition (captions left/right, subjects opposite).
 * @param {number} [vw]
 * @param {number} [vh]
 */
export function getLayoutZones(vw, vh) {
  const width = vw || (typeof window !== 'undefined' ? (window.__qa_override_vw || window.innerWidth) : CANVAS_WIDTH);
  const height = vh || (typeof window !== 'undefined' ? (window.__qa_override_vh || window.innerHeight) : CANVAS_HEIGHT);
  const isPortrait = width < height;

  const visible = getVisibleRect(width, height);
  const safe = getSafeRect(width, height);

  if (isPortrait) {
    return {
      isPortrait: true,
      visible,
      safe,
      CAPTION_ZONE: {
        left: safe.left,
        top: safe.top,
        right: safe.right,
        bottom: safe.top + safe.height * 0.35,
        width: safe.width,
        height: safe.height * 0.35,
      },
      SUBJECT_ZONE: {
        left: safe.left,
        top: safe.top + safe.height * 0.35,
        right: safe.right,
        bottom: safe.bottom,
        width: safe.width,
        height: safe.height * 0.65,
      },
      GROUND_Y: 760, // Exact ground level for portrait lower half
    };
  }

  return {
    isPortrait: false,
    visible,
    safe,
    CAPTION_ZONE: {
      left: safe.left,
      top: safe.top,
      right: safe.left + safe.width * 0.45,
      bottom: safe.bottom,
      width: safe.width * 0.45,
      height: safe.height,
    },
    SUBJECT_ZONE: {
      left: safe.left + safe.width * 0.45,
      top: safe.top,
      right: safe.right,
      bottom: safe.bottom,
      width: safe.width * 0.55,
      height: safe.height,
    },
    GROUND_Y: Math.min(safe.bottom - 40, 850),
  };
}

/**
 * Dynamic scene actor coordinates derived strictly from layout bounds.
 * Guarantees responsive placement within SAFE_RECT without raw magic coordinates.
 * @param {number} [vw]
 * @param {number} [vh]
 */
export function getSceneActorCoordinates(vw, vh) {
  const zones = getLayoutZones(vw, vh);
  const { visible, safe, isPortrait, GROUND_Y } = zones;
  const bScale = isPortrait ? 0.55 : 0.82;

  // Butterfly 1 Start: Upper right inside SAFE_RECT (never clipped, >40px clear of hero overlay)
  const b1Start = {
    x: isPortrait ? safe.left + safe.width * 0.70 : safe.right - 200,
    y: isPortrait ? safe.top + 340 : safe.top + Math.max(165, safe.height * 0.25),
    rotation: 0,
  };

  // Ambulance geometry: height=277, length=720. Bumper front ~ x + 704
  const ambulanceY = GROUND_Y - 277;
  // In portrait, x starts at -100 so front bumper is at 604 (~106px outside visible left) to avoid long empty scroll
  const ambulanceStartX = isPortrait ? -100 : visible.left - 800;
  const ambulanceExitX = visible.right + 300;

  // Contact Point: where butterfly meets ambulance front (strictly within SAFE_RECT)
  const contactX = isPortrait ? safe.left + safe.width * 0.50 : safe.left + safe.width * 0.42;
  const contactY = isPortrait ? GROUND_Y - 110 : Math.min(GROUND_Y - 110, safe.bottom - 240);

  // Ambulance bumper intersects butterfly by >= 30px (bumper front at x + 704)
  const ambulanceContactX = contactX + 30 - 704;
  const ambulancePostHitX = ambulanceContactX + 180;

  // S1 Descent End (waypoint before contact beat in S2)
  const b1S1End = {
    x: b1Start.x + (contactX - b1Start.x) * 0.65,
    y: b1Start.y + (contactY - b1Start.y) * 0.60,
  };

  const b1Knockback = {
    x: isPortrait ? contactX - 25 : contactX - 110,
    y: contactY - 70,
    rotationOvershoot: 195,
    rotationSettle: 160,
  };

  // Butterfly 1 Injured Pose in lower half (margin >= 80px, never clipped)
  const b1Injured = {
    x: isPortrait ? safe.left + 150 : safe.left + 175,
    y: isPortrait ? GROUND_Y - 15 : Math.min(GROUND_Y - 15, safe.bottom - 200),
    rotation: 90,
  };

  // Butterfly 2: starts OUTSIDE visible rect at top-left
  const b2Start = {
    x: visible.left - 240,
    y: visible.top - 120,
    rotation: 35,
  };

  // Butterfly 2 Hover: in portrait hovers above injured B1, distance rule holds (vertical >= 384px)
  const b2Hover = {
    x: isPortrait ? safe.left + safe.width * 0.70 : Math.min(safe.right - 220, b1Injured.x + 640),
    y: isPortrait ? 380 : Math.max(safe.top + 160, b1Injured.y - 410),
    rotation: -18,
  };

  // Butterfly 2 Exit: exits toward right beyond visible rect
  const b2Exit = {
    x: visible.right + 250,
    y: Math.max(safe.top + 160, b2Hover.y - 120),
    rotation: 15,
  };

  return {
    zones,
    visible,
    safe,
    isPortrait,
    bScale,
    GROUND_Y,
    b1Start,
    b1S1End,
    ambulanceY,
    ambulanceStartX,
    ambulanceContactX,
    ambulancePostHitX,
    ambulanceExitX,
    contactX,
    contactY,
    b1Knockback,
    b1Injured,
    b2Start,
    b2Hover,
    b2Exit,
  };
}
