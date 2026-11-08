/**
 * Features Data - Single Source of Truth
 *
 * Rules:
 * - Modules: Feed, Blood Hub, Health Hub, Community, PulseAI, Profile, Standby Donor.
 * - Object shape: { id, name, headline, bullets, bestFor, screen }
 * - Every feature's `screen` is the plain string key ("feed", "bloodhub", "healthhub", "community", "pulseai", "profile", "standby")
 *   so that integration can resolve it through Track A's SCREENS resolver (src/config/screens.js).
 * - PulseAI: Q&A about blood and the platform, guided help. The roadmap wording gets TODO_CONFIRM and is not rendered.
 * - Standby Donor: Confirmed platform feature (not part of the story). When an accepted donor cannot complete the donation,
 *   the platform can alert a standby donor. Neutral wording, no numbers, no time claims.
 * - Do not mention any donor search steps that the app does not have yet.
 * - Unapproved authored strings (Headlines, Best For lines) marked rendered: false.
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
    en: 'Specialized modules designed for donors, families, and community networks.',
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
        rendered: false,
      },
      bestFor: {
        en: 'Sharing voluntary stories, alerts, and community announcements',
        bn: '',
        rendered: false,
      },
      screen: 'feed',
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
        rendered: false,
      },
      bestFor: {
        en: 'Rapid donor discovery and verified emergency broadcasts',
        bn: '',
        rendered: false,
      },
      screen: 'bloodhub',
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
        rendered: false,
      },
      bestFor: {
        en: 'Tracking vital health statistics and donation readiness',
        bn: '',
        rendered: false,
      },
      screen: 'healthhub',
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
        rendered: false,
      },
      bestFor: {
        en: 'Connecting with local volunteer organizations and hospital networks',
        bn: '',
        rendered: false,
      },
      screen: 'community',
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
        en: 'Q&A and guided help for blood and platform questions',
        bn: '',
        rendered: false,
      },
      bestFor: {
        en: 'Immediate answers to donation questions and guided help',
        bn: '',
        rendered: false,
      },
      screen: 'pulseai',
      bullets: [
        {
          text: {
            en: 'Q&A about blood and the platform',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        {
          text: {
            en: 'Guided help for platform requests and navigation',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
        // TODO_CONFIRM: Roadmap features under development; MUST NOT be rendered until confirmed
        {
          text: {
            en: 'Roadmap: voice input assistant for hands-free queries',
            bn: '',
          },
          status: 'TODO_CONFIRM',
          rendered: false,
        },
        {
          text: {
            en: 'Roadmap: travel-fare and route estimate to destination hospital',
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
        rendered: false,
      },
      bestFor: {
        en: 'Celebrating voluntary donor milestones and rank progression',
        bn: '',
        rendered: false,
      },
      screen: 'profile',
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
    {
      id: 'standby-donor',
      name: {
        en: 'Standby Donor',
        bn: '',
      },
      headline: {
        en: 'Backup donor alerts for active blood requests',
        bn: '',
        rendered: false,
      },
      bestFor: {
        en: 'Maintaining continuous coverage if an accepted donor cannot attend',
        bn: '',
        rendered: false,
      },
      screen: 'standby',
      bullets: [
        {
          text: {
            en: 'When an accepted donor cannot complete the donation, the platform can alert a standby donor.',
            bn: '',
          },
          status: 'CONFIRMED',
          rendered: true,
        },
      ],
    },
  ],
};
