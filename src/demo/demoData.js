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

export const DEMO_HOSPITALS = DEMO_MODE
  ? [
      {
        id: 'hosp-dmc',
        name: 'Sample Government Medical College Hospital',
        nameBn: 'নমুনা সরকারি মেডিকেল কলেজ হাসপাতাল',
        category: 'hospital',
        type: 'government',
        district: 'Dhaka',
        upazila: 'Shahbagh',
        address: 'Dhaka Medical Gate · Near Central Shaheed Minar',
        phone: '01700-000001',
        lastChecked: '12 Dec 2026',
        isVerified: true,
        isSample: true,
      },
      {
        id: 'hosp-bb-dhanmondi',
        name: 'Sample Blood Bank Center',
        nameBn: 'নমুনা ব্লাড ব্যাংক সেন্টার',
        category: 'hospital',
        type: 'blood_bank',
        district: 'Dhaka',
        upazila: 'Dhanmondi',
        address: 'Dhanmondi 27 · Near Satmasjid Road',
        phone: '01700-000002',
        lastChecked: '10 Dec 2026',
        isVerified: true,
        isSample: true,
      },
      {
        id: 'hosp-gen-mirpur',
        name: 'Sample General Hospital',
        nameBn: 'নমুনা জেনারেল হাসপাতাল',
        category: 'hospital',
        type: 'private',
        district: 'Dhaka',
        upazila: 'Mirpur',
        address: 'Mirpur 10 · Near Golchattar',
        phone: '01700-000003',
        lastChecked: '08 Dec 2026',
        isVerified: true,
        isSample: true,
      },
    ]
  : [];

export const DEMO_AMBULANCES = DEMO_MODE
  ? [
      {
        id: 'amb-green-crescent',
        name: 'Green Crescent ICU Ambulance',
        nameBn: 'গ্রিন ক্রিসেন্ট আইসিইউ অ্যাম্বুলেন্স',
        category: 'ambulance',
        primaryType: 'ICU',
        ambulanceTypes: ['ICU', '24/7'],
        district: 'Dhaka',
        upazila: 'Dhanmondi',
        serviceAreas: ['Dhanmondi', 'Mohammadpur', 'Lalmatia', 'Mirpur', 'Kalabagan'],
        distanceKm: 3,
        fareEstimate: 'Tk 1,500 - 2,500',
        phone: '01711-000000',
        availability: 'Usually answers: all day',
        availabilityBn: 'সাধারণত সারাদিন কল রিসিভ করে',
        lastChecked: '12 Dec 2026',
        equipment: [
          'Oxygen cylinder & regulator',
          'Folding patient stretcher',
          'AC cabin',
          'ICU support (ventilator & monitor)',
        ],
        equipmentBn: [
          'অক্সিজেন সিলিন্ডার ও রেগুলেটর',
          'ফোল্ডিং রোগীর স্ট্রেচার',
          'এসি কেবিন',
          'আইসিইউ সাপোর্ট (ভেন্টিলেটর ও মনিটর)',
        ],
        isVerified: true,
        isSample: true,
      },
      {
        id: 'amb-dhanmondi-care',
        name: 'Dhanmondi Care AC Ambulance',
        nameBn: 'ধানমন্ডি কেয়ার এসি অ্যাম্বুলেন্স',
        category: 'ambulance',
        primaryType: 'AC',
        ambulanceTypes: ['AC', '24/7'],
        district: 'Dhaka',
        upazila: 'Dhanmondi',
        serviceAreas: ['Dhanmondi', 'Kalabagan', 'Lalmatia'],
        distanceKm: 2,
        fareEstimate: 'Tk 1,000 - 1,800',
        phone: '01811-000000',
        availability: 'Usually answers: all day',
        availabilityBn: 'সাধারণত সারাদিন কল রিসিভ করে',
        lastChecked: '12 Dec 2026',
        equipment: [
          'Oxygen cylinder & regulator',
          'Folding patient stretcher',
          'AC cabin',
        ],
        equipmentBn: [
          'অক্সিজেন সিলিন্ডার ও রেগুলেটর',
          'ফোল্ডিং রোগীর স্ট্রেচার',
          'এসি কেবিন',
        ],
        isVerified: true,
        isSample: true,
      },
      {
        id: 'amb-alnoor-freezer',
        name: 'Al-Noor Freezer Van',
        nameBn: 'আল-নূর ফ্রিজার ভ্যান',
        category: 'ambulance',
        primaryType: 'Freezer',
        ambulanceTypes: ['Freezer'],
        district: 'Dhaka',
        upazila: 'Dhanmondi',
        serviceAreas: ['Dhanmondi', 'Shahbagh', 'Farmgate'],
        distanceKm: 4,
        fareEstimate: 'Tk 2,000 - 3,200',
        phone: '01911-000000',
        availability: 'Usually answers: 6 AM – 12 AM',
        availabilityBn: 'সাধারণত সকাল ৬টা – রাত ১২টা',
        lastChecked: '12 Dec 2026',
        equipment: [
          'Temperature-controlled freezer cabin',
          'Folding stretcher',
          'Backup cooling unit',
        ],
        equipmentBn: [
          'তাপমাত্রা নিয়ন্ত্রিত ফ্রিজার কেবিন',
          'ফোল্ডিং স্ট্রেচার',
          'ব্যাকআপ কুলিং ইউনিট',
        ],
        isVerified: true,
        isSample: true,
      },
      {
        id: 'amb-mohammadpur-rapid',
        name: 'Mohammadpur Rapid Ambulance',
        nameBn: 'মোহাম্মদপুর র‍্যাপিড অ্যাম্বুলেন্স',
        category: 'ambulance',
        primaryType: 'Non-AC',
        ambulanceTypes: ['Non-AC', '24/7'],
        district: 'Dhaka',
        upazila: 'Mohammadpur',
        serviceAreas: ['Mohammadpur', 'Lalmatia', 'Mirpur'],
        distanceKm: 5,
        fareEstimate: 'Tk 800 - 1,400',
        phone: '01611-000000',
        availability: 'Usually answers: all day',
        availabilityBn: 'সাধারণত সারাদিন কল রিসিভ করে',
        lastChecked: '12 Dec 2026',
        equipment: [
          'Oxygen cylinder',
          'Folding patient stretcher',
          'First-aid kit',
        ],
        equipmentBn: [
          'অক্সিজেন সিলিন্ডার',
          'ফোল্ডিং রোগীর স্ট্রেচার',
          'ফার্স্ট-এইড কিট',
        ],
        isVerified: true,
        isSample: true,
      },
    ]
  : [];
