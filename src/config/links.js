/**
 * External URLs, route targets, and feature flags for BloodPulse.
 * "Get the app" opens the web app until the Play Store listing is live.
 */
export const EXTERNAL_LINKS = {
  webApp: 'https://bloodpulse-283dc.web.app/',
  // Single switch: set playStoreLive to true once the Play Store listing is published.
  playStore: 'https://play.google.com/store/apps/details?id=com.bloodpulse.app',
  playStoreLive: false,
};

export function getAppUrl() {
  return EXTERNAL_LINKS.playStoreLive ? EXTERNAL_LINKS.playStore : EXTERNAL_LINKS.webApp;
}

export const FEATURE_FLAGS = {
  // R02 normal donor registration form UI (no backend submit). OFF by default.
  donorForm: false,
};

export const ROUTES = {
  home: './home.html',
  blood: './give.html',
  nearYou: './near-you.html',
  health: './health.html',
  stories: './stories.html',
  playAndLearn: './play.html',
  beADonor: './give.html',
  profile: './profile.html',
  registerClub: './near-you.html#communities',
  volunteer: './give.html',
  becomePartner: './near-you.html#communities',
  howItWorks: './near-you.html#how-it-works',
  safetyRules: './safety.html',
  reportScammer: './safety.html',
  checkDonorCard: null, // Release 2 ("Coming soon")
  faq: './health.html?view=donation-guide',
  contact: './safety.html',
  privacy: './privacy.html',
  terms: './terms.html',
  deleteMyData: './privacy.html',
  medicalDisclaimer: './safety.html',
};
