/**
 * How It Works Content - Single Source of Truth
 *
 * Rules:
 * - Four steps mirroring the narrative story: Search, Request, Match, Track.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const HOW_IT_WORKS_CONTENT = {
  sectionTag: {
    en: 'Process',
    bn: '',
  },
  sectionTitle: {
    en: 'How BloodPulse Works',
    bn: '',
  },
  sectionSubtitle: {
    en: 'A transparent, four-step voluntary coordination process across Bangladesh.',
    bn: '',
  },
  steps: [
    {
      id: 'search',
      number: '01',
      title: {
        en: 'Search',
        bn: '',
      },
      headline: {
        en: 'Locate voluntary donors',
        bn: '',
      },
      description: {
        en: 'Filter voluntary donors by blood group and district to find nearby matching individuals.',
        bn: '',
      },
    },
    {
      id: 'request',
      number: '02',
      title: {
        en: 'Request',
        bn: '',
      },
      headline: {
        en: 'Broadcast urgent request',
        bn: '',
      },
      description: {
        en: 'Send an emergency broadcast to matching donors. Requests are validated via email code to deter false alarms.',
        bn: '',
      },
    },
    {
      id: 'match',
      number: '03',
      title: {
        en: 'Match',
        bn: '',
      },
      headline: {
        en: 'Direct donor response',
        bn: '',
      },
      description: {
        en: 'Available voluntary donors review the request details. Contact details are unlocked only after a donor accepts.',
        bn: '',
      },
    },
    {
      id: 'track',
      number: '04',
      title: {
        en: 'Track',
        bn: '',
      },
      headline: {
        en: 'Live transit and standby backup',
        bn: '',
      },
      description: {
        en: 'Follow real-time donor dispatch status with automated standby backup donors ready if primary donors encounter delays.',
        bn: '',
      },
    },
  ],
};
