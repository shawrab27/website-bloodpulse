/**
 * User Roles Data - Single Source of Truth
 *
 * Rules:
 * - Exactly three cards:
 *   1. "Donate & Request" (donor who can also request)
 *   2. "Only Request Blood" (request-only role)
 *   3. "Community or Club" (join a club, or register one)
 * - No hospital or corporate organization role.
 * - CTA URLs from config (null with TODO_CONFIRM if unconfirmed; rendered as disabled chip/button).
 * - Unapproved authored strings (subtitles, descriptions, actions) marked rendered: false until Tech Lead approval.
 * - Keyed by locale ({ en: ..., bn: '' }).
 */

export const ROLES_CONTENT = {
  sectionTag: {
    en: 'Participation',
    bn: '',
  },
  sectionTitle: {
    en: 'Choose Your Role',
    bn: '',
  },
  sectionSubtitle: {
    en: 'Join as an active donor, request emergency support, or coordinate volunteer groups.',
    bn: '',
  },
  roles: [
    {
      id: 'donate-and-request',
      title: {
        en: 'Donate & Request',
        bn: '',
      },
      subtitle: {
        en: 'Active voluntary donor',
        bn: '',
        rendered: false,
      },
      description: {
        en: 'Register as an active donor ready to respond to requests, with the ability to request blood whenever you or your loved ones need it.',
        bn: '',
        rendered: false,
      },
      badge: {
        en: 'Donor & Requester',
        bn: '',
      },
      actions: [
        { en: 'Accept emergency calls', bn: '' },
        { en: 'Track donation history', bn: '' },
        { en: 'Broadcast urgent requests', bn: '' },
      ],
      cta: {
        label: {
          en: 'Join as Donor',
          bn: '',
        },
        href: null,
        status: 'TODO_CONFIRM',
        rendered: false,
      },
    },
    {
      id: 'only-request-blood',
      title: {
        en: 'Only Request Blood',
        bn: '',
      },
      subtitle: {
        en: 'Direct requester access',
        bn: '',
        rendered: false,
      },
      description: {
        en: 'Designed for patients, families, and caregivers who urgently need blood without registering as active voluntary donors.',
        bn: '',
        rendered: false,
      },
      badge: {
        en: 'Requester Only',
        bn: '',
      },
      actions: [
        { en: 'Filter donors by blood group & district', bn: '' },
        { en: 'Send request to all matching donors', bn: '' },
        { en: 'Track incoming donor status', bn: '' },
      ],
      cta: {
        label: {
          en: 'Request Blood',
          bn: '',
        },
        href: null,
        status: 'TODO_CONFIRM',
        rendered: false,
      },
    },
    {
      id: 'community-or-club',
      title: {
        en: 'Community or Club',
        bn: '',
      },
      subtitle: {
        en: 'Volunteer networks',
        bn: '',
        rendered: false,
      },
      description: {
        en: 'Connect with established blood donation organizations, join a local volunteer club, or register your own club to coordinate group drives.',
        bn: '',
        rendered: false,
      },
      badge: {
        en: 'Clubs & Communities',
        bn: '',
      },
      actions: [
        { en: 'Join existing donation clubs', bn: '' },
        { en: 'Register and manage a local club', bn: '' },
        { en: 'Organize blood campaigns', bn: '' },
      ],
      cta: {
        label: {
          en: 'Explore Communities',
          bn: '',
        },
        href: null,
        status: 'TODO_CONFIRM',
        rendered: false,
      },
    },
  ],
};
