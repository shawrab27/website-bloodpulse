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

import { GROUND_Y } from './layout.js';

// Road geometry
export const ROAD_GROUND_Y = GROUND_Y;

// Butterfly 1 Coordinates & Hits (Starts lowered with ample breathing room below heading)
export const B1_START_POS = { x: 960, y: 440, rotation: 0 };
export const B1_S1_DESCENT_END = { x: 920, y: 700, rotation: 165 };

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
  x: 720,
  y: 440,
  rotation: -14,
};

// Ambulance movement coordinates (van length 720, wheels touch y=900 at y=623)
export const AMBULANCE_START_X = -1400;
export const AMBULANCE_Y = 623;

// Scene 6: Interactive Tap Targets & Broadcast Center matched to real app screenshot
export const TAP_FIND_NOW = { x: 1080, y: 400 };
export const TAP_REQUEST_ALL = { x: 1180, y: 371 };
export const BROADCAST_CENTER = { x: 1232, y: 371 };

// Scene 7: National Map Coordinates & Blood Group Donors (Aligned to authentic BD map)
export const PHONE_ASIDE_POS = { x: 1750, y: 200, opacity: 0.1 };
export const DHAKA_CENTROID = { x: 1044, y: 488 };
export const BLOOD_GROUP_DONORS = [
  { id: 'donor-op', bloodGroup: 'O+', x: 1044, y: 488, rotation: 0 },
  { id: 'donor-ap', bloodGroup: 'A+', x: 1200, y: 640, rotation: 12 },
  { id: 'donor-bp', bloodGroup: 'B+', x: 1210, y: 320, rotation: -10, isMatch: true },
  { id: 'donor-abp', bloodGroup: 'AB+', x: 880, y: 380, rotation: -8 },
  { id: 'donor-on', bloodGroup: 'O-', x: 880, y: 220, rotation: 6 },
  { id: 'donor-an', bloodGroup: 'A-', x: 1020, y: 640, rotation: -14 },
  { id: 'donor-bn', bloodGroup: 'B-', x: 940, y: 620, rotation: 10 },
  { id: 'donor-abn', bloodGroup: 'AB-', x: 1040, y: 340, rotation: -6 },
];

// Observer and Hover waypoints for Butterfly 2
export const B2_SCENE7_OBSERVE = { x: 420, y: 520, scale: 0.55, rotation: 12 };
export const B2_SCENE9_HOVER = { x: 740, y: 440, scale: 0.6, rotation: -12 };

// Scene 8: Matched Donor Coordinates
export const MATCHED_DONOR_POS = { x: 1210, y: 320 };
export const REQUESTER_POS = { x: 1044, y: 488 };
export const MATCHED_BADGE_POS = { x: 1044, y: 410 };

// Scene 9: Tracking, Standby & Route
export const PHONE_TRACKING_POS = { x: 948, y: 81 };
export const ETA_CHIP_POS = { x: 1160, y: 220 };
export const STANDBY_DONOR_1 = { x: 860, y: 420 };
export const STANDBY_DONOR_2 = { x: 1040, y: 600 };

// When bumper (local x=698) reaches HIT_X (820):
export const AMBULANCE_HIT_X = HIT_X - 690; // 130
export const AMBULANCE_POST_HIT_X = 600;
export const AMBULANCE_EXIT_X = 2400;
