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

// Scene 6: Interactive Tap Targets & Broadcast Center
export const TAP_FIND_NOW = { x: 1160, y: 510 };
export const TAP_REQUEST_ALL = { x: 1160, y: 820 };
export const BROADCAST_CENTER = { x: 1160, y: 540 };

// Scene 7: National Map Coordinates & Blood Group Donors (Approximate, Illustrative)
export const PHONE_ASIDE_POS = { x: 1750, y: 200, opacity: 0.1 };
export const DHAKA_CENTROID = { x: 960, y: 520 };
export const BLOOD_GROUP_DONORS = [
  { id: 'donor-op', bloodGroup: 'O+', x: 960, y: 500 },
  { id: 'donor-ap', bloodGroup: 'A+', x: 1160, y: 650 },
  { id: 'donor-bp', bloodGroup: 'B+', x: 1140, y: 380, isMatch: true },
  { id: 'donor-abp', bloodGroup: 'AB+', x: 770, y: 430 },
  { id: 'donor-on', bloodGroup: 'O-', x: 800, y: 310 },
  { id: 'donor-an', bloodGroup: 'A-', x: 830, y: 670 },
  { id: 'donor-bn', bloodGroup: 'B-', x: 970, y: 720 },
  { id: 'donor-abn', bloodGroup: 'AB-', x: 980, y: 370 },
];

// Scene 8: Matched Donor Coordinates
export const MATCHED_DONOR_POS = { x: 1140, y: 380 };
export const REQUESTER_POS = { x: 960, y: 520 };
export const MATCHED_BADGE_POS = { x: 960, y: 440 };

// Scene 9: Tracking, Standby & Route
export const PHONE_TRACKING_POS = { x: 948, y: 81 };
export const ETA_CHIP_POS = { x: 1160, y: 220 };
export const STANDBY_DONOR_1 = { x: 860, y: 420 };
export const STANDBY_DONOR_2 = { x: 1040, y: 600 };

// When bumper (local x=698) reaches HIT_X (820):
export const AMBULANCE_HIT_X = HIT_X - 690; // 130
export const AMBULANCE_POST_HIT_X = 600;
export const AMBULANCE_EXIT_X = 2400;
