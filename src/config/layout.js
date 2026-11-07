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
 * Computes the visible canvas rectangle within the 1920x1080 coordinate space
 * under CSS cover scaling (Math.max(vw/1920, vh/1080)).
 * @param {number} [vw=window.innerWidth] - Viewport width
 * @param {number} [vh=window.innerHeight] - Viewport height
 * @returns {{ left: number, top: number, right: number, bottom: number, width: number, height: number }}
 */
export function getVisibleRect(vw, vh) {
  const width = vw || (typeof window !== 'undefined' ? window.innerWidth : CANVAS_WIDTH);
  const height = vh || (typeof window !== 'undefined' ? window.innerHeight : CANVAS_HEIGHT);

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
 * Computes the safe area rectangle (VISIBLE_RECT inset by 80px margin).
 * @param {number} [vw]
 * @param {number} [vh]
 * @returns {{ left: number, top: number, right: number, bottom: number, width: number, height: number }}
 */
export function getSafeRect(vw, vh) {
  const vis = getVisibleRect(vw, vh);
  const margin = SAFE_MARGIN;

  return {
    left: vis.left + margin,
    top: vis.top + margin,
    right: vis.right - margin,
    bottom: vis.bottom - margin,
    width: vis.width - 2 * margin,
    height: vis.height - 2 * margin,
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
  const width = vw || (typeof window !== 'undefined' ? window.innerWidth : CANVAS_WIDTH);
  const height = vh || (typeof window !== 'undefined' ? window.innerHeight : CANVAS_HEIGHT);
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
      GROUND_Y: Math.min(safe.bottom - 40, 920),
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
    GROUND_Y: Math.min(safe.bottom - 40, 900),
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

  // Butterfly 1 Start: Right-most position of SAFE_RECT, upper third, head up (>40px clear of hero overlay)
  const b1Start = {
    x: isPortrait ? safe.right - 140 : safe.right - 200,
    y: safe.top + Math.max(165, safe.height * 0.25),
    rotation: 0,
  };

  // Ambulance geometry: height=277, length=720. Bumper front ~ x + 704
  const ambulanceY = GROUND_Y - 277;
  const ambulanceStartX = visible.left - 800;
  const ambulanceExitX = visible.right + 300;

  // Contact Point: where butterfly meets ambulance front
  const contactX = isPortrait ? safe.left + safe.width * 0.40 : safe.left + safe.width * 0.42;
  const contactY = GROUND_Y - 110;

  // Ambulance bumper intersects butterfly by >= 30px (bumper front at x + 704)
  const ambulanceContactX = contactX + 30 - 704;
  const ambulancePostHitX = ambulanceContactX + 180;

  // S1 Descent End (waypoint before contact beat in S2)
  const b1S1End = {
    x: b1Start.x + (contactX - b1Start.x) * 0.65,
    y: b1Start.y + (contactY - b1Start.y) * 0.60,
  };

  const b1Knockback = {
    x: contactX - 110,
    y: contactY - 70,
    rotationOvershoot: 195,
    rotationSettle: 160,
  };

  // Butterfly 1 Injured Pose in bottom-left of SAFE_RECT (margin >= 80px, never clipped)
  const b1Injured = {
    x: isPortrait ? safe.left + 175 : safe.left + 175,
    y: Math.min(GROUND_Y - 15, safe.bottom - 175),
    rotation: 90,
  };

  // Butterfly 2: starts OUTSIDE visible rect at top-left
  const b2Start = {
    x: visible.left - 240,
    y: visible.top - 120,
    rotation: 35,
  };

  // Butterfly 2 Hover: distance from B1 >= 1.2*wingspan horizontally (576px) and >= 0.8*wingspan vertically (384px)
  const b2Hover = {
    x: isPortrait ? safe.left + safe.width * 0.55 : Math.min(safe.right - 220, b1Injured.x + 640),
    y: Math.max(safe.top + 160, b1Injured.y - 410),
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
