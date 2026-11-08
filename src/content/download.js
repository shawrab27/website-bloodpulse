/**
 * Download & Action Links - Single Source of Truth
 *
 * Rules:
 * - Two-tone CTA band (#3A0A14 to #C30121).
 * - All app and download links come from config as null with TODO_CONFIRM.
 * - A null link is not rendered as an active link (disabled "Coming soon" chip instead).
 * - Unapproved authored strings (headline, subheadline) marked rendered: false until Tech Lead approval.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const DOWNLOAD_CONTENT = {
  sectionTag: {
    en: 'Get Started',
    bn: '',
  },
  headline: {
    en: 'Join Bangladesh’s Voluntary Blood Network',
    bn: '',
    rendered: false,
  },
  subheadline: {
    en: 'Access emergency blood search and voluntary donor matching directly from any browser.',
    bn: '',
    rendered: false,
  },
  webApp: {
    id: 'webapp',
    label: {
      en: 'Open Web App',
      bn: '',
    },
    href: null,
    status: 'TODO_CONFIRM',
    rendered: false,
    comingSoonChip: {
      en: 'Web App · Coming soon',
      bn: '',
    },
  },
  googlePlay: {
    id: 'playstore',
    label: {
      en: 'Google Play',
      bn: '',
    },
    href: null,
    status: 'TODO_CONFIRM',
    rendered: false,
    comingSoonChip: {
      en: 'Android App · Coming soon',
      bn: '',
    },
  },
  appStore: {
    id: 'appstore',
    label: {
      en: 'App Store',
      bn: '',
    },
    href: null,
    status: 'TODO_CONFIRM',
    rendered: false,
    comingSoonChip: {
      en: 'iOS App · Coming soon',
      bn: '',
    },
  },
  phoneMock: {
    label: {
      en: 'BloodPulse Web & Mobile Preview',
      bn: '',
    },
    placeholder: 'TODO-ASSET',
  },
};
