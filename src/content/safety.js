/**
 * Safety & Platform Design Safeguards - Single Source of Truth
 *
 * Rules:
 * - Render as "How it is designed to work".
 * - Exactly 4 claims, each flagged TODO_CONFIRM:
 *   1. Donor cards show limited info before accept.
 *   2. Contact details stay hidden until a donor accepts.
 *   3. A one-time email code confirms emergency requests.
 *   4. Fake-account detection exists.
 * - One sentence each, only the claims given; no extra unconfirmed details.
 * - Public safety subtitle makes no claim.
 * - Anti-fraud guidelines list; unconfirmed/unsourced tips marked TODO_SOURCE/TODO_CONFIRM and not rendered.
 * - Unapproved authored strings marked rendered: false until Tech Lead approval.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const SAFETY_CONTENT = {
  sectionTag: {
    en: 'Trust & Safety',
    bn: '',
  },
  sectionTitle: {
    en: 'How It Is Designed to Work',
    bn: '',
  },
  sectionSubtitle: {
    en: 'Platform design principles and volunteer guidelines.',
    bn: '',
  },
  designStageBadge: {
    en: 'Architecture Stage · Verification Pending',
    bn: '',
  },
  claims: [
    {
      id: 'limited-card-info',
      title: {
        en: 'Pre-Acceptance Privacy',
        bn: '',
        rendered: false,
      },
      claim: {
        en: 'Donor cards show limited info before accept.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
    },
    {
      id: 'hidden-contact-details',
      title: {
        en: 'Protected Contact Details',
        bn: '',
        rendered: false,
      },
      claim: {
        en: 'Contact details stay hidden until a donor accepts.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
    },
    {
      id: 'email-code-confirmation',
      title: {
        en: 'Emergency Request Verification',
        bn: '',
        rendered: false,
      },
      claim: {
        en: 'A one-time email code confirms emergency requests.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
    },
    {
      id: 'fake-account-detection',
      title: {
        en: 'Account Authenticity Guard',
        bn: '',
        rendered: false,
      },
      claim: {
        en: 'Fake-account detection exists.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
    },
  ],
  antiFraudTitle: {
    en: 'Anti-Fraud Guidelines',
    bn: '',
  },
  antiFraudTips: [
    {
      id: 'tip-no-money',
      headline: {
        en: 'No Money for Blood',
        bn: '',
        rendered: false,
      },
      detail: {
        en: 'Voluntary blood donation in Bangladesh is strictly unpaid. Do not transfer cash, fees, or monetary requests.',
        bn: '',
        rendered: false,
      },
      status: 'TODO_SOURCE',
      rendered: false,
    },
    {
      id: 'tip-hospital-verify',
      headline: {
        en: 'Verify Patient Hospital Admission',
        bn: '',
        rendered: false,
      },
      detail: {
        en: 'Confirm patient hospital details directly with hospital admission staff before travel.',
        bn: '',
        rendered: false,
      },
      status: 'TODO_CONFIRM',
      rendered: false,
    },
    {
      id: 'tip-secure-channels',
      headline: {
        en: 'Protect Personal Credentials',
        bn: '',
        rendered: false,
      },
      detail: {
        en: 'Do not share banking codes, passwords, or personal account credentials.',
        bn: '',
        rendered: false,
      },
      status: 'TODO_CONFIRM',
      rendered: false,
    },
    {
      id: 'tip-report-suspicious',
      headline: {
        en: 'Report Suspicious Activity',
        bn: '',
        rendered: false,
      },
      detail: {
        en: 'Report any payment demands or suspicious behavior immediately.',
        bn: '',
        rendered: false,
      },
      status: 'TODO_CONFIRM',
      rendered: false,
    },
  ],
};
