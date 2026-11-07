/**
 * Scroll pacing configuration (single source of truth for scroll budgets).
 * All distances in vh units.
 */

export const SCENE_PACING = {
  s1: 100, // Scene 1: Normalcy & brand introduction
  s2: 90,  // Scene 2: The accident (sudden, tight impact)
  s3: 90,  // Scene 3: Aftermath & injured butterfly
  s4: 100, // Scene 4: Witness butterfly arrival & sympathy
  s5: 120, // Scene 5: Digital lifeline (phone elevation & donor card focus)
  s6: 110, // Scene 6: Donor list & broadcast request
  s7: 120, // Scene 7: National map & district pulses
  s8: 90,  // Scene 8: Compatible donor match
  s9: 130, // Scene 9: Live tracking, standby reroute & arrival
};

/**
 * Calculates cumulative vh offsets for timeline labels.
 */
export function getSceneOffsets() {
  const offsets = {};
  let currentVh = 0;

  for (const [sceneKey, vh] of Object.entries(SCENE_PACING)) {
    offsets[sceneKey] = currentVh;
    currentVh += vh;
  }

  return { offsets, totalVh: currentVh };
}

export const TOTAL_SCROLL_VH = Object.values(SCENE_PACING).reduce((sum, vh) => sum + vh, 0);
export const TOTAL_SCROLL_VH_S1_S5 = TOTAL_SCROLL_VH;
