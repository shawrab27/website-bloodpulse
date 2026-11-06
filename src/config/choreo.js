/**
 * Choreography Configuration & Kinematic Constants
 * 
 * Single source of truth for motion paths, heading modes, contact coordinates,
 * and kinematic limits across Scenes 1-5.
 */

export const HEADING_MODES = {
  FREE_FLIGHT: 'FREE_FLIGHT', // Tangent heading from motion vector, clamped to [-35, 35] deg
  TUMBLE: 'TUMBLE',           // Scripted rotation keyframes on timeline, monotonic, no wrap [0, 180] deg
  INJURED: 'INJURED',         // Scripted ground lying pose (~90 deg)
};

export const CHOREO_LIMITS = {
  FREE_FLIGHT_MIN: -35,
  FREE_FLIGHT_MAX: 35,
  TUMBLE_MIN: -15,
  TUMBLE_MAX: 195,
  INJURED_MIN: 70,
  INJURED_MAX: 110,
};

// Road geometry
export const ROAD_GROUND_Y = 900;

// Butterfly 1 Coordinates & Hits
export const B1_START_POS = { x: 960, y: 320, rotation: 0 };
export const B1_S1_DESCENT_END = { x: 920, y: 680, rotation: 165 };

// Ambulance Impact Point (Road level contact)
export const HIT_X = 820;
export const HIT_Y = 790;

// Contact reaction knock-back position
export const B1_KNOCKBACK_POS = {
  x: HIT_X - 110, // 710
  y: HIT_Y - 70,  // 720
  rotationOvershoot: 195,
  rotationSettle: 160,
};

// Butterfly 1 Injured ground rest position (Scene 3)
export const B1_INJURED_POS = {
  x: 360,
  y: 885,
  rotation: 90,
};

// Butterfly 2 Entry Coordinates (Scene 4: enters from LEFT edge)
export const B2_START_POS = {
  x: -120,
  y: 720,
  rotation: 15,
};

export const B2_HOVER_NEAR_B1 = {
  x: 440,
  y: 810,
  rotation: -25,
};

export const B2_SCENE5_HOVER = {
  x: 690,
  y: 480,
  rotation: 10,
};

// Ambulance movement coordinates (van length 720, wheels touch y=900 at y=623)
export const AMBULANCE_START_X = -900;
export const AMBULANCE_Y = 623;
// When bumper (local x=698) reaches HIT_X (820):
export const AMBULANCE_HIT_X = HIT_X - 690; // 130
export const AMBULANCE_POST_HIT_X = 600;
export const AMBULANCE_EXIT_X = 2400;
