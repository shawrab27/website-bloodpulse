/**
 * Frequently Asked Questions (FAQ) Data - Single Source of Truth
 *
 * Rules:
 * - Exactly eight questions.
 * - Sourced answers only.
 * - Medical statements need a source or TODO_SOURCE; do NOT state donation interval in days.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const FAQ_CONTENT = {
  sectionTag: {
    en: 'Questions & Answers',
    bn: '',
  },
  sectionTitle: {
    en: 'Frequently Asked Questions',
    bn: '',
  },
  sectionSubtitle: {
    en: 'Everything you need to know about voluntary donation, requester privacy, and platform rules.',
    bn: '',
  },
  items: [
    {
      id: 'faq-privacy',
      question: {
        en: 'Who can see my phone number and personal contact details?',
        bn: '',
      },
      answer: {
        en: 'Contact details remain private and locked. When requesters browse potential donors, they see only blood type, approximate district, and verified badge. Phone numbers unlock only after a donor voluntarily accepts the specific request.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'BloodPulse Privacy Architecture Specification',
        bn: '',
      },
    },
    {
      id: 'faq-emergency-verification',
      question: {
        en: 'How are emergency blood requests verified?',
        bn: '',
      },
      answer: {
        en: 'Emergency blood requests require validation through a one-time email confirmation code before being dispatched to nearby donors. This safeguard deters panic spam and malicious false alarms.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'BloodPulse Request Verification Protocol',
        bn: '',
      },
    },
    {
      id: 'faq-fees',
      question: {
        en: 'Is there any fee or financial cost to use BloodPulse?',
        bn: '',
      },
      answer: {
        en: 'No. BloodPulse is completely free for donors, patients, and volunteer groups. Voluntary blood donation in Bangladesh is strictly non-remunerated; buying or selling blood is strictly prohibited by law and platform policy.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'Safe Blood Transfusion Act & BloodPulse Terms of Service',
        bn: '',
      },
    },
    {
      id: 'faq-roles',
      question: {
        en: 'Can I both donate and request blood with one account?',
        bn: '',
      },
      answer: {
        en: 'Yes. By selecting the "Donate & Request" role, you register as an active voluntary donor while retaining full access to broadcast urgent blood requests whenever you or a family member need support.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'BloodPulse User Role Architecture',
        bn: '',
      },
    },
    {
      id: 'faq-fake-accounts',
      question: {
        en: 'How does BloodPulse detect and restrict suspicious accounts?',
        bn: '',
      },
      answer: {
        en: 'Automated anomaly checks monitor registration activity, repeated broadcast patterns, and user reports. Accounts exhibiting abusive or fraudulent behaviors are restricted immediately.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'BloodPulse Account Integrity Framework',
        bn: '',
      },
    },
    {
      id: 'faq-compatibility',
      question: {
        en: 'How does the platform match blood groups?',
        bn: '',
      },
      answer: {
        en: 'Initial digital matching follows universal red blood cell compatibility principles (ABO and Rh antigens). However, clinical hospital cross-matching and screening tests remain mandatory before any transfusion takes place.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'Clinical Transfusion Medicine Guidelines',
        bn: '',
      },
    },
    {
      id: 'faq-communities',
      question: {
        en: 'How can voluntary donation clubs and student groups register?',
        bn: '',
      },
      answer: {
        en: 'Community leaders can register voluntary blood donation organizations under the "Community or Club" role, enabling them to coordinate collective campaigns, manage club rosters, and support regional donor drives.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'BloodPulse Community Club Guide',
        bn: '',
      },
    },
    {
      id: 'faq-donation-interval',
      question: {
        en: 'How often can an individual voluntarily donate blood?',
        bn: '',
      },
      // RULE: Do NOT state donation interval in days as medical guidance without verified clinical source
      answer: {
        en: 'Donation eligibility and intervals are determined by authorized health authorities and physician evaluations based on hemoglobin levels, weight, and general health. Please consult your attending physician or hospital blood bank.',
        bn: '',
      },
      status: 'CONFIRMED',
      sourceNote: {
        en: 'World Health Organization (WHO) Blood Donor Selection Guidelines',
        bn: '',
      },
    },
  ],
};
