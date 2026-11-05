/**
 * Stories / Testimonials Flag & Content
 *
 * Rules:
 * - Behind a strict feature flag SHOW_STORIES = false.
 * - No fake testimonials allowed.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const SHOW_STORIES = false;

export const STORIES_CONTENT = {
  sectionTag: {
    en: 'Real Experiences',
    bn: '',
  },
  sectionTitle: {
    en: 'Donor & Requester Stories',
    bn: '',
  },
  sectionSubtitle: {
    en: 'Verified accounts from voluntary donors and families across Bangladesh.',
    bn: '',
  },
  // No fake testimonials are populated; populated only upon verified user consent post-launch
  items: [],
};
