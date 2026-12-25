/**
 * External URLs and route targets for BloodPulse Release 1.
 * Items with `null` href have no built page yet and are hidden by Footer.
 */
export const EXTERNAL_LINKS = {
  webApp: 'https://bloodpulse-283dc.web.app/',
  // Single switch: set playStoreLive to true once the Play Store listing is published.
  playStore: 'https://play.google.com/store/apps/details?id=com.bloodpulse.app',
  playStoreLive: false,
};

export const ROUTES = {
  home: './layout-preview.html',
  blood: './give.html',
  nearYou: './near-you.html',
  health: './health.html',
  stories: './stories.html',
  playAndLearn: './play.html',
  beADonor: './give.html',
  registerClub: null,
  volunteer: null,
  becomePartner: null,
  howItWorks: null,
  safetyRules: './safety.html',
  reportScammer: null,
  checkDonorCard: null,
  faq: null,
  contact: null,
  privacy: './privacy.html',
  terms: './terms.html',
  deleteMyData: null,
  medicalDisclaimer: null,
};
