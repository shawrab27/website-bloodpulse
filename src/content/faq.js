/**
 * Frequently Asked Questions (FAQ) Data - Single Source of Truth
 *
 * Rules:
 * - Exactly eight questions.
 * - Any sentence that mentions clinical guidelines, eligibility, intervals,
 *   health outcomes or medical advice must become TODO_SOURCE and not be rendered.
 * - Keep only app-behavior statements that were in the Tech Lead prompt.
 * - The 3 answers restating safety claims must use framing: "The app is designed so that ..."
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
    en: 'Platform functionality, requester privacy, and volunteer participation.',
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
        en: 'The app is designed so that contact details stay hidden until a donor accepts, and donor cards show limited info before accept.',
        bn: '',
      },
      status: 'CONFIRMED',
      rendered: true,
      sourceNote: {
        en: 'Platform architecture: privacy by design',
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
        en: 'The app is designed so that a one-time email code confirms emergency requests.',
        bn: '',
      },
      status: 'CONFIRMED',
      rendered: true,
      sourceNote: {
        en: 'Platform architecture: emergency verification',
        bn: '',
      },
    },
    {
      id: 'faq-fake-accounts',
      question: {
        en: 'How does BloodPulse protect against suspicious accounts?',
        bn: '',
      },
      answer: {
        en: 'The app is designed so that fake-account detection exists.',
        bn: '',
      },
      status: 'CONFIRMED',
      rendered: true,
      sourceNote: {
        en: 'Platform architecture: account authenticity guard',
        bn: '',
      },
    },
    {
      id: 'faq-roles-both',
      question: {
        en: 'Can I both donate and request blood on BloodPulse?',
        bn: '',
      },
      answer: {
        en: 'Yes. The "Donate & Request" role is for donors who can also request blood.',
        bn: '',
      },
      status: 'CONFIRMED',
      rendered: true,
      sourceNote: {
        en: 'Platform architecture: user roles',
        bn: '',
      },
    },
    {
      id: 'faq-roles-request-only',
      question: {
        en: 'Can I use BloodPulse only to request blood without donating?',
        bn: '',
      },
      answer: {
        en: 'Yes. The "Only Request Blood" role allows patients and families to request blood directly.',
        bn: '',
      },
      status: 'CONFIRMED',
      rendered: true,
      sourceNote: {
        en: 'Platform architecture: user roles',
        bn: '',
      },
    },
    {
      id: 'faq-roles-community',
      question: {
        en: 'How can clubs or volunteer organizations participate?',
        bn: '',
      },
      answer: {
        en: 'Under the "Community or Club" role, you can join an existing club or register a new one.',
        bn: '',
      },
      status: 'CONFIRMED',
      rendered: true,
      sourceNote: {
        en: 'Platform architecture: user roles',
        bn: '',
      },
    },
    {
      id: 'faq-donor-search',
      question: {
        en: 'How does the donor search feature work?',
        bn: '',
      },
      answer: {
        en: 'Search for donors by filtering by blood group and area, with an option to request all matching donors.',
        bn: '',
      },
      status: 'CONFIRMED',
      rendered: true,
      sourceNote: {
        en: 'Platform architecture: Blood Hub features',
        bn: '',
      },
    },
    {
      id: 'faq-donation-interval',
      question: {
        en: 'How often can an individual donate blood?',
        bn: '',
      },
      // Mentions clinical guidelines, eligibility, and intervals: MUST be TODO_SOURCE and NOT rendered
      answer: {
        en: 'Donation eligibility and intervals are determined by clinical guidelines and medical evaluations.',
        bn: '',
      },
      status: 'TODO_SOURCE',
      rendered: false,
      sourceNote: {
        en: 'Awaiting clinical reference from health authorities (not rendered)',
        bn: '',
      },
    },
  ],
};
