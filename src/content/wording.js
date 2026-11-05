/**
 * Wording Standards & Terminology - Single Source of Truth
 *
 * Source: BloodPulse Editorial Guidelines (Amendment 1)
 *
 * Mandatory Rules:
 * 1. Approved metrics: "Donations completed" and "Requests supported".
 * 2. Strictly forbidden: "Life saved", "Lives saved", "Successfully transfused".
 * 3. No hyperbolic or unverified claims (e.g., "millions of donors").
 * 4. Geographic scope: Entire Bangladesh (national, all 64 districts).
 * 5. Strictly avoid mentioning any individual university (e.g. CUET, BUET, DU).
 */

export const APPROVED_METRICS = {
  donationsCompleted: 'Donations completed',
  requestsSupported: 'Requests supported',
};

export const GEOGRAPHIC_SCOPE = {
  region: 'Bangladesh',
  coverage: 'National (all 64 districts)',
  institutionMentionPolicy: 'No single university or single institution attribution; purely national community scope.',
};

export const FORBIDDEN_WORDS = [
  'Life saved',
  'Lives saved',
  'Successfully transfused',
  'Transfused successfully',
  'Millions of donors',
];

/**
 * Validates a text string against editorial wording constraints.
 *
 * @param {string} text
 * @returns {{ valid: boolean, violations: string[] }}
 */
export function validateWording(text) {
  const violations = [];
  for (const forbidden of FORBIDDEN_WORDS) {
    const regex = new RegExp(`\\b${forbidden}\\b`, 'i');
    if (regex.test(text)) {
      violations.push(`Forbidden phrase detected: "${forbidden}"`);
    }
  }
  return {
    valid: violations.length === 0,
    violations,
  };
}
