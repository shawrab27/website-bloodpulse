/**
 * Safety & Platform Design Safeguards - Single Source of Truth
 *
 * Rules:
 * - Render as "How it is designed to work".
 * - Exactly 4 claims, each flagged TODO_CONFIRM (not yet verified end-to-end):
 *   1. donor cards show limited info before accept
 *   2. contact details stay hidden until a donor accepts
 *   3. a one-time email code confirms emergency requests
 *   4. fake-account detection exists
 * - Anti-fraud tips list.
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
    en: 'Privacy protections, verification mechanisms, and integrity standards engineered into BloodPulse.',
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
      },
      claim: {
        en: 'Donor cards show limited info before accept',
        bn: '',
      },
      description: {
        en: 'When requesters browse matching donors, cards display only blood type, approximate district, and verified badge. Identifying details remain protected.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
      verificationNote: {
        en: 'Feature specified; end-to-end test verification pending integration.',
        bn: '',
      },
    },
    {
      id: 'hidden-contact-details',
      title: {
        en: 'Protected Contact Info',
        bn: '',
      },
      claim: {
        en: 'Contact details stay hidden until a donor accepts',
        bn: '',
      },
      description: {
        en: 'Direct phone numbers and communication channels are locked and never exposed publicly. They unlock only after a donor voluntarily accepts the request.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
      verificationNote: {
        en: 'Feature specified; end-to-end test verification pending integration.',
        bn: '',
      },
    },
    {
      id: 'email-code-confirmation',
      title: {
        en: 'Emergency Request Verification',
        bn: '',
      },
      claim: {
        en: 'A one-time email code confirms emergency requests',
        bn: '',
      },
      description: {
        en: 'To deter spam and panic broadcasts, emergency blood requests require validation through a one-time email verification code before national dispatch.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
      verificationNote: {
        en: 'Feature specified; end-to-end test verification pending integration.',
        bn: '',
      },
    },
    {
      id: 'fake-account-detection',
      title: {
        en: 'Account Authenticity Guard',
        bn: '',
      },
      claim: {
        en: 'Fake-account detection exists',
        bn: '',
      },
      description: {
        en: 'Algorithmic checks monitor registration anomalies and anomalous request patterns to identify and restrict suspicious accounts.',
        bn: '',
      },
      status: 'TODO_CONFIRM',
      verificationNote: {
        en: 'Feature specified; end-to-end test verification pending integration.',
        bn: '',
      },
    },
  ],
  antiFraudTitle: {
    en: 'Anti-Fraud & Community Guidelines',
    bn: '',
  },
  antiFraudTips: [
    {
      id: 'tip-no-money',
      headline: {
        en: 'Never Send Money for Blood',
        bn: '',
      },
      detail: {
        en: 'Voluntary blood donation in Bangladesh is strictly non-remunerated. Never transfer cash, advance transportation fees, or honorarium demands to anyone.',
        bn: '',
      },
    },
    {
      id: 'tip-hospital-verify',
      headline: {
        en: 'Verify Patient Admission Directly',
        bn: '',
      },
      detail: {
        en: 'Always confirm the hospital registration and patient bed directly with official hospital admission counters before dispatching or traveling.',
        bn: '',
      },
    },
    {
      id: 'tip-secure-channels',
      headline: {
        en: 'Protect Personal Credentials',
        bn: '',
      },
      detail: {
        en: 'Never share personal banking OTPs, PIN codes, or private credentials. Platform communications stay strictly within verified app boundaries.',
        bn: '',
      },
    },
    {
      id: 'tip-report-suspicious',
      headline: {
        en: 'Report Suspicious Activity',
        bn: '',
      },
      detail: {
        en: 'If any user demands money, provides falsified hospital receipts, or behaves abusively, report the profile immediately for swift moderation.',
        bn: '',
      },
    },
  ],
};
