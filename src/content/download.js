/**
 * Download & Action Links - Single Source of Truth
 *
 * Rules:
 * - Two-tone CTA band (#3A0A14 to #C30121).
 * - Render ONLY "Open Web App".
 * - Google Play and App Store are TODO_CONFIRM and not rendered (show a disabled "Coming soon" chip instead).
 * - Phone mock beside it.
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
  },
  subheadline: {
    en: 'Access emergency blood search and voluntary donor matching directly from any browser.',
    bn: '',
  },
  webApp: {
    id: 'webapp',
    label: {
      en: 'Open Web App',
      bn: '',
    },
    href: 'https://bloodpulse.org/app',
    status: 'CONFIRMED',
    rendered: true,
  },
  googlePlay: {
    id: 'playstore',
    label: {
      en: 'Google Play',
      bn: '',
    },
    href: '#',
    status: 'TODO_CONFIRM',
    rendered: false, // Must NOT render active button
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
    href: '#',
    status: 'TODO_CONFIRM',
    rendered: false, // Must NOT render active button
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
