/**
 * Centralized demo data for design/dev mode only.
 * Every export evaluates to empty/null in production builds so Rollup
 * strips all demo strings from `dist/`.
 * A release build (`vite build`) fails if DEMO_MODE is forced on.
 */
export const DEMO_MODE = import.meta.env.DEV;

export const DEMO_STATS = DEMO_MODE
  ? {
      activeDonors: 128,
      totalMembers: 420,
      peopleHelped: 94,
      districtsReached: 42,
    }
  : null;

export const DEMO_DONORS = DEMO_MODE
  ? [
      { id: 3, name: 'nasimus', blood_group: 'AB+', district: 'Bhola', badge: 'New Donor', available: true },
      { id: 101, name: 'Sample Donor · Tariq', blood_group: 'O+', district: 'Dhaka', badge: 'Sample', available: true },
      { id: 102, name: 'Sample Donor · Nusrat', blood_group: 'A+', district: 'Chattogram', badge: 'Sample', available: true },
      { id: 103, name: 'Sample Donor · Rafiq', blood_group: 'B+', district: 'Rajshahi', badge: 'Sample', available: true },
      { id: 104, name: 'Sample Donor · Samira', blood_group: 'O-', district: 'Sylhet', badge: 'Sample', available: true },
      { id: 105, name: 'Sample Donor · Hasan', blood_group: 'AB-', district: 'Khulna', badge: 'Sample', available: true },
    ]
  : [];

export const DEMO_CLUBS = DEMO_MODE
  ? [
      { id: 'c1', name: 'Sample · Dhaka Voluntary Blood Circle', division: 'Dhaka', district: 'Dhaka', upazila: 'Dhanmondi', members_count: 86, isSample: true },
      { id: 'c2', name: 'Sample · Chattogram Youth Donors', division: 'Chattogram', district: 'Chattogram', upazila: 'Kotwali', members_count: 64, isSample: true },
      { id: 'c3', name: 'Sample · Sylhet Red Drop Society', division: 'Sylhet', district: 'Sylhet', upazila: 'Sylhet Sadar', members_count: 42, isSample: true },
    ]
  : [];

export const DEMO_CAMPAIGNS = DEMO_MODE
  ? [
      {
        id: 'camp1',
        title: 'Sample · Dhaka University Campus Drive',
        district: 'Dhaka',
        date: 'Friday, 10:00 AM',
        venue: 'TSC Courtyard (Sample)',
        isSample: true,
      },
      {
        id: 'camp2',
        title: 'Sample · Chattogram Medical Awareness Camp',
        district: 'Chattogram',
        date: 'Saturday, 9:30 AM',
        venue: 'Andarkilla Square (Sample)',
        isSample: true,
      },
    ]
  : [];

export const DEMO_STORIES = DEMO_MODE
  ? [
      {
        id: 'st1',
        badge: 'Sample',
        category: 'Starter',
        title: 'First-time donor in Dhaka',
        author: 'Sample Donor (Dhaka)',
        excerpt: 'Donated O+ blood for an emergency surgery after getting a nearby alert.',
        district: 'Dhaka',
        isSample: true,
      },
      {
        id: 'st2',
        badge: 'Sample',
        category: 'Care',
        title: 'Monthly circle support for Thalassemia',
        author: 'Sample Circle (Rajshahi)',
        excerpt: 'Four regular donors coordinate rotation so one child never misses a transfusion.',
        district: 'Rajshahi',
        isSample: true,
      },
      {
        id: 'st3',
        badge: 'Sample',
        category: 'Platelets',
        title: 'Rapid platelet match during Dengue season',
        author: 'Sample Donor (Chattogram)',
        excerpt: 'Matched within an hour for a critical dengue recovery at Chattogram Medical.',
        district: 'Chattogram',
        isSample: true,
      },
    ]
  : [];

export const DEMO_THALASSEMIA_PATIENTS = DEMO_MODE
  ? [
      { nickname: 'Ayaan', blood_group: 'B+', district: 'Dhaka', next_transfusion: '22 Dec 2026' },
      { nickname: 'Mim', blood_group: 'O+', district: 'Chattogram', next_transfusion: '27 Dec 2026' },
      { nickname: 'Rafi', blood_group: 'A+', district: 'Sylhet', next_transfusion: '30 Dec 2026' },
      { nickname: 'Nusrat', blood_group: 'AB+', district: 'Rajshahi', next_transfusion: '03 Jan 2027' },
      { nickname: 'Tariq', blood_group: 'O-', district: 'Khulna', next_transfusion: '08 Jan 2027' },
      { nickname: 'Zara', blood_group: 'B-', district: 'Rangpur', next_transfusion: '14 Jan 2027' },
    ]
  : [];

export const DEMO_THALASSEMIA_CIRCLE = DEMO_MODE
  ? [
      { label: 'D1', blood: 'B+', ring: 1 },
      { label: 'D2', blood: 'B+', ring: 1 },
      { label: 'D3', blood: 'O+', ring: 1 },
      { label: 'D4', blood: 'B+', ring: 2 },
      { label: 'D5', blood: 'O-', ring: 2 },
      { label: 'D6', blood: 'B+', ring: 2 },
      { label: 'D7', blood: 'O+', ring: 2 },
      { label: 'D8', blood: 'B+', ring: 2 },
    ]
  : [];
