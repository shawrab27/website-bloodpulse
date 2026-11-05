/**
 * Blood Compatibility Matrix & Rules - Single Source of Truth
 *
 * Rules:
 * - Interactive blood-group selector showing "can donate to" and "can receive from" for red cells.
 * - Donate map (exact specification):
 *   O-: all | O+: O+,A+,B+,AB+ | A-: A-,A+,AB-,AB+ | A+: A+,AB+ |
 *   B-: B-,B+,AB-,AB+ | B+: B+,AB+ | AB-: AB-,AB+ | AB+: AB+
 * - Derive "can receive from" programmatically and execute a dev-time assertion.
 * - Note: general guidance; hospitals confirm by cross-matching.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const RED_CELL_DONATE_MAP = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal red blood cell donor
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

/**
 * Programmatically derives the "can receive from" map from the donate map.
 * A recipient R can receive red blood cells from donor D if and only if
 * RED_CELL_DONATE_MAP[D] includes R.
 *
 * @param {Record<string, string[]>} donateMap
 * @param {string[]} groups
 * @returns {Record<string, string[]>}
 */
export function deriveCanReceiveFrom(donateMap = RED_CELL_DONATE_MAP, groups = BLOOD_GROUPS) {
  const receiveMap = {};
  for (const recipient of groups) {
    receiveMap[recipient] = groups.filter((donor) => {
      const allowedRecipients = donateMap[donor] || [];
      return allowedRecipients.includes(recipient);
    });
  }
  return receiveMap;
}

export const RED_CELL_RECEIVE_MAP = deriveCanReceiveFrom(RED_CELL_DONATE_MAP, BLOOD_GROUPS);

/**
 * Dev-time assertion verifying mathematical and clinical validity of derivation.
 */
export function assertCompatibilityDerivation() {
  const derived = deriveCanReceiveFrom(RED_CELL_DONATE_MAP, BLOOD_GROUPS);

  // Assertion 1: O- is universal red cell donor; everyone must be able to receive from O-
  for (const group of BLOOD_GROUPS) {
    if (!derived[group].includes('O-')) {
      throw new Error(`[Assertion Error] Red cell group ${group} must be able to receive from universal donor O-`);
    }
  }

  // Assertion 2: AB+ is universal recipient; must receive from all 8 groups
  if (derived['AB+'].length !== 8) {
    throw new Error(`[Assertion Error] AB+ must receive from all 8 blood groups; received ${derived['AB+'].length}`);
  }

  // Assertion 3: O- can only receive from O-
  if (derived['O-'].length !== 1 || derived['O-'][0] !== 'O-') {
    throw new Error(`[Assertion Error] O- can only receive from O-`);
  }

  // Assertion 4: A+ receives from O-, O+, A-, A+
  const aPlusExpected = ['O-', 'O+', 'A-', 'A+'];
  if (derived['A+'].join(',') !== aPlusExpected.join(',')) {
    throw new Error(`[Assertion Error] A+ derivation mismatch: got ${derived['A+'].join(',')}`);
  }

  return true;
}

// Run assertion immediately on module load
try {
  assertCompatibilityDerivation();
} catch (err) {
  console.error(err);
}

export const COMPATIBILITY_CONTENT = {
  sectionTag: {
    en: 'Blood Science',
    bn: '',
  },
  sectionTitle: {
    en: 'Blood Group Compatibility',
    bn: '',
  },
  sectionSubtitle: {
    en: 'Explore red blood cell compatibility for voluntary donation and emergency transfusion.',
    bn: '',
  },
  selectorLabel: {
    en: 'Select a Blood Group to inspect compatibility:',
    bn: '',
  },
  canDonateToLabel: {
    en: 'Can Donate Red Cells To',
    bn: '',
  },
  canReceiveFromLabel: {
    en: 'Can Receive Red Cells From',
    bn: '',
  },
  disclaimer: {
    en: 'Note: General educational guidance only. Hospital clinical laboratory cross-matching is always mandatory prior to any transfusion.',
    bn: '',
  },
  universalDonorNote: {
    en: 'Universal Red Cell Donor',
    bn: '',
  },
  universalRecipientNote: {
    en: 'Universal Red Cell Recipient',
    bn: '',
  },
};
