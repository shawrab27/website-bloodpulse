/**
 * Features Data - Single Source of Truth
 *
 * Rules:
 * - Exactly six rows: Feed, Blood Hub, Health Hub, Community, PulseAI, Profile.
 * - Object shape: { id, name, headline, bullets, bestFor, screen }
 * - PulseAI: Voice input and travel-fare estimate are TODO_CONFIRM and not rendered.
 * - Screens: labeled placeholders (TODO-ASSET) for subsequent asset swap.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const FEATURES_CONTENT = {
  sectionTag: {
    en: 'Platform Tour',
    bn: '',
  },
  sectionTitle: {
    en: 'Engineered for Life-Saving Coordination',
    bn: '',
  },
  sectionSubtitle: {
    en: 'Six specialized modules designed for donors, families, and community networks.',
    bn: '',
  },
  features: [
    {
      id: 'feed',
      name: {
        en: 'Feed',
        bn: '',
      },
      headline: {
        en: 'Community social timeline for updates and awareness',
        bn: '',
      },
      bestFor: {
        en: 'Sharing voluntary stories, alerts, and community announcements',
        bn: '',
      },
      screen: {
        id: 'screen-feed',
        assetKey: 'TODO-ASSET',
        placeholderLabel: 'Feed Screen Mockup',
      },
      bullets: [
        {
          text: {
            en: 'Post and story creator for sharing experiences and alerts',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'React, comment, and repost updates to profile archive',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Community updates and announcements across Bangladesh',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
      ],
    },
    {
      id: 'blood-hub',
      name: {
        en: 'Blood Hub',
        bn: '',
      },
      headline: {
        en: 'Emergency blood search and voluntary campaign coordination',
        bn: '',
      },
      bestFor: {
        en: 'Rapid donor discovery and verified emergency broadcasts',
        bn: '',
      },
      screen: {
        id: 'screen-bloodhub',
        assetKey: 'TODO-ASSET',
        placeholderLabel: 'Blood Hub Screen Mockup',
      },
      bullets: [
        {
          text: {
            en: 'Search for Donor: filter by blood group and area, with request-to-all broadcast',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Emergency Blood: broadcast national and personal urgent blood requests',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Blood Campaigns: discover and participate in organized donation drives',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
      ],
    },
    {
      id: 'health-hub',
      name: {
        en: 'Health Hub',
        bn: '',
      },
      headline: {
        en: 'Personal wellness analytics and clinical transfusion guidance',
        bn: '',
      },
      bestFor: {
        en: 'Tracking vital health statistics and donation readiness',
        bn: '',
      },
      screen: {
        id: 'screen-healthhub',
        assetKey: 'TODO-ASSET',
        placeholderLabel: 'Health Hub Screen Mockup',
      },
      bullets: [
        {
          text: {
            en: 'AI blood report analysis and metric explanations',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'BMI and weight tracker with personal health metrics',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Blood science knowledge base and compatibility matrix',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Donation guide, FAQ, resources (hospitals/hotlines), and recovery/aftercare',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
      ],
    },
    {
      id: 'community',
      name: {
        en: 'Community',
        bn: '',
      },
      headline: {
        en: 'Network of voluntary donors, blood banks, and volunteer clubs',
        bn: '',
      },
      bestFor: {
        en: 'Connecting with local volunteer organizations and hospital networks',
        bn: '',
      },
      screen: {
        id: 'screen-community',
        assetKey: 'TODO-ASSET',
        placeholderLabel: 'Community Screen Mockup',
      },
      bullets: [
        {
          text: {
            en: 'National blood donation communities across all 64 districts',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Hospital partners and blood bank directory',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Local clubs and personal contact circles',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Dedicated search across each community category',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
      ],
    },
    {
      id: 'pulse-ai',
      name: {
        en: 'PulseAI',
        bn: '',
      },
      headline: {
        en: 'Intelligent assistant for blood inquiries and platform navigation',
        bn: '',
      },
      bestFor: {
        en: 'Immediate answers to donation questions and guided assistance',
        bn: '',
      },
      screen: {
        id: 'screen-pulseai',
        assetKey: 'TODO-ASSET',
        placeholderLabel: 'PulseAI Screen Mockup',
      },
      bullets: [
        {
          text: {
            en: 'Q&A about blood science and platform navigation',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Guided step-by-step help for urgent requests',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        // TODO_CONFIRM: Planned features not yet confirmed; MUST NOT be rendered
        {
          text: {
            en: 'Voice input assistant for hands-free queries',
            bn: '',
          },
          status: 'TODO_CONFIRM',
          rendered: false,
        },
        {
          text: {
            en: 'Travel-fare and route estimate to destination hospital',
            bn: '',
          },
          status: 'TODO_CONFIRM',
          rendered: false,
        },
      ],
    },
    {
      id: 'profile',
      name: {
        en: 'Profile',
        bn: '',
      },
      headline: {
        en: 'Personal voluntary contribution history and recognition',
        bn: '',
      },
      bestFor: {
        en: 'Celebrating voluntary donor milestones and rank progression',
        bn: '',
      },
      screen: {
        id: 'screen-profile',
        assetKey: 'TODO-ASSET',
        placeholderLabel: 'Profile Screen Mockup',
      },
      bullets: [
        {
          text: {
            en: 'Personal donation history and impact records',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Platform rank badge recognizing completed contributions',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Next-donation countdown tracker',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Donor rating and XP progression system',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
      ],
    },
  ],
};
