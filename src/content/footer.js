/**
 * Footer Content & Links - Single Source of Truth
 *
 * Rules:
 * - Product, resources, contact, legal placeholders.
 * - Geographic scope: All Bangladesh (national, all 64 districts).
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const FOOTER_CONTENT = {
  brand: {
    name: 'BloodPulse',
    tagline: {
      en: 'A nationwide voluntary blood donation & emergency matching platform for Bangladesh.',
      bn: '',
    },
    mission: {
      en: 'Empowering communities across all 64 districts with transparent, non-remunerated voluntary blood coordination.',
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
        { label: { en: 'Open Web App', bn: '' }, href: 'https://bloodpulse.org/app' },
        { label: { en: 'Donor Search', bn: '' }, href: 'https://bloodpulse.org/app#search' },
        { label: { en: 'Emergency Broadcast', bn: '' }, href: 'https://bloodpulse.org/app#emergency' },
        { label: { en: 'Compatibility Matrix', bn: '' }, href: '#compatibility' },
        { label: { en: 'Health Hub', bn: '' }, href: 'https://bloodpulse.org/app#health-hub' },
      ],
    },
    {
      id: 'resources',
      title: {
        en: 'Resources',
        bn: '',
      },
      links: [
        { label: { en: 'Donation Guidelines', bn: '' }, href: '#faq' },
        { label: { en: 'Community Clubs', bn: '' }, href: '#roles' },
        { label: { en: 'Blood Banks Directory', bn: '' }, href: 'https://bloodpulse.org/app#blood-banks' },
        { label: { en: 'Anti-Fraud Guidelines', bn: '' }, href: '#safety' },
      ],
    },
    {
      id: 'contact',
      title: {
        en: 'Emergency & Contact',
        bn: '',
      },
      links: [
        { label: { en: 'National Health Hotline 16263', bn: '' }, href: 'tel:16263' },
        { label: { en: 'Emergency Helpline 999', bn: '' }, href: 'tel:999' },
        { label: { en: 'Support: contact@bloodpulse.org', bn: '' }, href: 'mailto:contact@bloodpulse.org' },
        { label: { en: 'Report a False Request', bn: '' }, href: 'mailto:safety@bloodpulse.org' },
      ],
    },
    {
      id: 'legal',
      title: {
        en: 'Legal & Compliance',
        bn: '',
      },
      links: [
        { label: { en: 'Privacy Policy', bn: '' }, href: '#privacy' },
        { label: { en: 'Terms of Service', bn: '' }, href: '#terms' },
        { label: { en: 'Voluntary Donation Code', bn: '' }, href: '#code' },
        { label: { en: 'Security & Verification', bn: '' }, href: '#safety' },
      ],
    },
  ],
  copyright: {
    en: '© 2026 BloodPulse. Voluntary, non-profit community platform for Bangladesh.',
    bn: '',
  },
  disclaimer: {
    en: 'BloodPulse is an open voluntary coordination network and is not a clinical healthcare provider. Clinical cross-matching must always be conducted by qualified medical transfusion laboratories.',
    bn: '',
  },
};
