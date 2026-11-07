/**
 * Footer Content & Links - Single Source of Truth
 *
 * Rules:
 * - Product, resources, contact, legal placeholders.
 * - Emergency hotlines (16263, 999) and unprovided disclaimers are TODO_CONFIRM and NOT rendered.
 * - Geographic scope: All Bangladesh (national, all 64 districts).
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const FOOTER_CONTENT = {
  brand: {
    name: 'BloodPulse',
    tagline: {
      en: 'Voluntary blood donation platform for Bangladesh.',
      bn: '',
    },
  },
  columns: [
    {
      id: 'product',
      title: {
        en: 'Product',
        bn: '',
      },
      links: [
        { label: { en: 'Open Web App', bn: '' }, href: 'https://bloodpulse.org/app', rendered: true },
        { label: { en: 'Donor Search', bn: '' }, href: 'https://bloodpulse.org/app#search', rendered: true },
        { label: { en: 'Emergency Broadcast', bn: '' }, href: 'https://bloodpulse.org/app#emergency', rendered: true },
        { label: { en: 'Compatibility Matrix', bn: '' }, href: '#compatibility', rendered: true },
        { label: { en: 'Health Hub', bn: '' }, href: 'https://bloodpulse.org/app#health-hub', rendered: true },
      ],
    },
    {
      id: 'resources',
      title: {
        en: 'Resources',
        bn: '',
      },
      links: [
        { label: { en: 'How It Works', bn: '' }, href: '#how-it-works', rendered: true },
        { label: { en: 'Choose Your Role', bn: '' }, href: '#roles', rendered: true },
        { label: { en: 'Anti-Fraud Guidelines', bn: '' }, href: '#safety', rendered: true },
        { label: { en: 'Frequently Asked Questions', bn: '' }, href: '#faq', rendered: true },
      ],
    },
    {
      id: 'contact',
      title: {
        en: 'Contact',
        bn: '',
      },
      links: [
        { label: { en: 'Contact & Support', bn: '' }, href: '#contact', rendered: true },
        // Emergency hotlines unconfirmed by Tech Lead: flagged TODO_CONFIRM, MUST NOT be rendered
        {
          label: { en: 'National Health Hotline 16263', bn: '' },
          href: 'tel:16263',
          status: 'TODO_CONFIRM',
          rendered: false,
        },
        {
          label: { en: 'Emergency Helpline 999', bn: '' },
          href: 'tel:999',
          status: 'TODO_CONFIRM',
          rendered: false,
        },
      ],
    },
    {
      id: 'legal',
      title: {
        en: 'Legal',
        bn: '',
      },
      links: [
        { label: { en: 'Privacy Policy', bn: '' }, href: '#privacy', rendered: true },
        { label: { en: 'Terms of Service', bn: '' }, href: '#terms', rendered: true },
      ],
    },
  ],
  copyright: {
    en: '© 2026 BloodPulse. Bangladesh.',
    bn: '',
  },
  // Non-profit and medical disclaimer unconfirmed by Tech Lead: flagged TODO_CONFIRM, MUST NOT be rendered
  disclaimer: {
    en: 'BloodPulse is a voluntary coordination network in Bangladesh.',
    bn: '',
    status: 'TODO_CONFIRM',
    rendered: false,
  },
};
