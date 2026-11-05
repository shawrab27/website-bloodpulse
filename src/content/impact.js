/**
 * Impact & Statistics Content - Single Source of Truth
 *
 * Rules:
 * - No invented numbers.
 * - Statistics without verified production sources are null with status 'TODO_SOURCE'.
 * - Null values render as an em dash ('—').
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const IMPACT_CONTENT = {
  sectionTag: {
    en: 'Real Impact',
    bn: '',
  },
  sectionTitle: {
    en: 'Why It Matters',
    bn: '',
  },
  sectionSubtitle: {
    en: 'Connecting voluntary blood donors with urgent requests across Bangladesh.',
    bn: '',
  },
  stats: [
    {
      id: 'donations-completed',
      label: {
        en: 'Donations completed',
        bn: '',
      },
      value: null, // Awaiting launch verification; renders as '—'
      suffix: {
        en: '',
        bn: '',
      },
      status: 'TODO_SOURCE',
      sourceNote: {
        en: 'Awaiting platform database launch',
        bn: '',
      },
    },
    {
      id: 'requests-supported',
      label: {
        en: 'Requests supported',
        bn: '',
      },
      value: null, // Awaiting launch verification; renders as '—'
      suffix: {
        en: '',
        bn: '',
      },
      status: 'TODO_SOURCE',
      sourceNote: {
        en: 'Awaiting platform database launch',
        bn: '',
      },
    },
    {
      id: 'districts-covered',
      label: {
        en: 'Districts covered',
        bn: '',
      },
      value: '64',
      suffix: {
        en: 'Districts',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'All administrative districts of Bangladesh',
        bn: '',
      },
    },
    {
      id: 'response-time',
      label: {
        en: 'Emergency match response',
        bn: '',
      },
      value: null, // Field measurement in validation; renders as '—'
      suffix: {
        en: '',
        bn: '',
      },
      status: 'TODO_SOURCE',
      sourceNote: {
        en: 'Field validation in progress',
        bn: '',
      },
    },
  ],
};
