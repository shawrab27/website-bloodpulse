/**
 * Footer Content & Links - Single Source of Truth
 *
 * Rules:
 * - Product, resources, contact, legal placeholders.
 * - Emergency hotlines and unprovided disclaimers are TODO_CONFIRM and NOT rendered.
 * - App and download links come as null with TODO_CONFIRM and are NOT rendered.
 * - Dead anchors (#privacy, #terms, #contact) point to nothing: rendered: false with TODO_CONTENT.
 * - Keep only anchors that exist (#how-it-works, #roles, #safety, #faq, #compatibility).
 * - Footer tagline: use only "Bangladesh's national blood network."
 * - Geographic scope: All Bangladesh (national, all 64 districts).
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const FOOTER_CONTENT = {
  brand: {
    name: 'BloodPulse',
    tagline: {
      en: "Bangladesh's national blood network.",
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
        { label: { en: 'Open Web App', bn: '' }, href: null, status: 'TODO_CONFIRM', rendered: false },
        { label: { en: 'Donor Search', bn: '' }, href: null, status: 'TODO_CONFIRM', rendered: false },
        { label: { en: 'Emergency Broadcast', bn: '' }, href: null, status: 'TODO_CONFIRM', rendered: false },
        { label: { en: 'Compatibility Matrix', bn: '' }, href: '#compatibility', rendered: true },
        { label: { en: 'Health Hub', bn: '' }, href: null, status: 'TODO_CONFIRM', rendered: false },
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
        { label: { en: 'Contact & Support', bn: '' }, href: '#contact', status: 'TODO_CONTENT', rendered: false },
        {
          label: { en: 'National Health Hotline 16263', bn: '' },
          href: null,
          status: 'TODO_CONFIRM',
          rendered: false,
        },
        {
          label: { en: 'Emergency Helpline 999', bn: '' },
          href: null,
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
        { label: { en: 'Privacy Policy', bn: '' }, href: '#privacy', status: 'TODO_CONTENT', rendered: false },
        { label: { en: 'Terms of Service', bn: '' }, href: '#terms', status: 'TODO_CONTENT', rendered: false },
      ],
    },
  ],
  copyright: {
    en: '© 2026 BloodPulse. Bangladesh.',
    bn: '',
  },
  disclaimer: {
    en: 'BloodPulse is a voluntary coordination network in Bangladesh.',
    bn: '',
    status: 'TODO_CONFIRM',
    rendered: false,
  },
};
