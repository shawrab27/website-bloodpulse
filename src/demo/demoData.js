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
        collection: 'starter',
        blood: 'O+',
        title: 'My first donation took ten minutes and helped a child in Dhaka',
        author: 'Tariq',
        district: 'Dhaka',
        readMin: 3,
        courage: 128,
        date: '12 Dec 2026',
        excerpt: 'A neighbor shared a verified request for a young thalassemia patient twenty minutes from home.',
        summary: 'Tariq donated whole blood for the first time in Dhaka after seeing a verified request. The visit took under 30 minutes and supported a child\'s transfusion.',
        quote: 'Knowing one short afternoon made a real difference for a family gave me the courage to join a Donor Circle.',
        paragraphs: [
          'For years I told myself I would donate blood someday, whenever I felt less busy or less nervous. Last month, a neighbor shared a verified request for a young thalassemia patient at a hospital twenty minutes from my home.',
          'I checked my readiness on BloodPulse first, drank two glasses of water, and ate lunch before heading over. The nurse checked my hemoglobin and blood pressure in under five minutes and explained every step clearly.',
          'The donation itself took ten quiet minutes in a comfortable chair while I listened to a podcast. After resting for fifteen minutes with oral saline and biscuits, I walked out feeling completely normal.',
          'Two days later, I got a thank-you note in the app saying the transfusion went smoothly. If you have been waiting for the right moment, this is simpler and gentler than you think.',
        ],
        isSample: true,
      },
      {
        id: 'st2',
        badge: 'Sample',
        category: 'Care',
        collection: 'care',
        blood: 'AB+',
        title: 'How our campus circle keeps one patient covered',
        author: 'Samira',
        district: 'Chattogram',
        readMin: 3,
        courage: 42,
        date: '09 Dec 2026',
        excerpt: 'Eight classmates take turns every ninety days so Mim\'s family never has to scramble.',
        summary: 'A small student Donor Circle rotates every 90 days so one thalassemia patient receives planned, stress-free transfusions.',
        quote: 'When eight friends share the schedule, each person only donates twice or three times a year — yet a family sleeps calmly every month.',
        paragraphs: [
          'We started our circle with just six classmates who shared the same blood group and wanted to do something steady rather than waiting for late-night emergencies.',
          'BloodPulse helped us see whose 90-day recovery window was open next, so nobody felt pressured and every donation stayed safe.',
          'Hearing from Mim\'s mother after every transfusion reminds us why showing up on time matters more than anything else.',
        ],
        isSample: true,
      },
      {
        id: 'st3',
        badge: 'Sample',
        category: 'Starter',
        collection: 'starter',
        blood: 'A+',
        title: 'I was afraid of needles until my friend came with me',
        author: 'Rafi',
        district: 'Sylhet',
        readMin: 2,
        courage: 94,
        date: '05 Dec 2026',
        excerpt: 'Walking in together made the first ten minutes calm, safe, and easier than expected.',
        summary: 'Going with a trusted friend turned first-time donation nerves into a quick, reassuring afternoon.',
        quote: 'The anticipation was ten times scarier than the actual pinch, which lasted two seconds.',
        paragraphs: [
          'I avoided blood drives for two years because needles made my palms sweat. When my friend signed up on a Saturday morning, I offered to drive him — and decided to check my readiness too.',
          'The nurse walked me through the screening calmly, gave me a stress ball to squeeze, and talked about cricket the whole time.',
          'Before I knew it, I was drinking oral saline and already telling my brother to join me next quarter.',
        ],
        isSample: true,
      },
      {
        id: 'st4',
        badge: 'Sample',
        category: 'Platelets',
        collection: 'platelets',
        blood: 'B+',
        title: 'Platelets for dengue recovery when hours mattered',
        author: 'Nadia',
        district: 'Rajshahi',
        readMin: 3,
        courage: 76,
        date: '02 Dec 2026',
        excerpt: 'Responding to a verified dengue platelet request taught me how apheresis works safely.',
        summary: 'A single platelet donation via apheresis helped stabilize a hospitalized dengue patient within hours.',
        quote: 'I was surprised how normal I felt afterward — your body replaces platelets much faster than red blood cells.',
        paragraphs: [
          'During peak monsoon season, a family friend needed platelets urgently. I read the Dengue platelet guide on BloodPulse and confirmed I felt healthy and well hydrated.',
          'The apheresis team checked every detail carefully and kept me comfortable throughout the session.',
          'By the next morning, the family messaged that the platelet count had climbed back up.',
        ],
        isSample: true,
      },
      {
        id: 'st5',
        badge: 'Sample',
        category: 'Youth',
        collection: 'youth',
        blood: 'O-',
        title: 'Why knowing my O-negative group changed my weekend plans',
        author: 'Farzana',
        district: 'Barishal',
        readMin: 4,
        courage: 53,
        date: '28 Nov 2026',
        excerpt: 'Our campus drive helped 18 students discover their blood group for the first time.',
        summary: 'A university awareness camp paired blood typing with gentle Q&A for first-time student donors.',
        quote: 'Once I learned O-negative can help almost anyone in an emergency, I made sure to stay hydrated and ready.',
        paragraphs: [
          'Half our study group did not know their own blood group before our campus club hosted a quiet afternoon camp.',
          'With clear eligibility checks and snacks ready, first-timers felt welcomed rather than rushed.',
        ],
        isSample: true,
      },
    ]
  : [];

export const DEMO_STORY_COLLECTIONS = DEMO_MODE
  ? [
      { id: 'starter', badge: 'Starter', title: 'First-time donors', count: 12, desc: 'Honest reflections from donors who gave blood for the first time and discovered how gentle and quick the visit feels.' },
      { id: 'care', badge: 'Care', title: 'Thalassemia families', count: 12, desc: 'How Donor Circles rotate calmly every 90 days so regular transfusions never turn into last-minute emergencies.' },
      { id: 'platelets', badge: 'Platelets', title: 'Dengue recoveries', count: 12, desc: 'Stories of rapid platelet matches and apheresis donations during monsoon recovery.' },
      { id: 'youth', badge: 'Youth', title: 'Campus drives', count: 12, desc: 'Student clubs bringing voluntary blood typing and safe donations to universities and colleges.' },
    ]
  : [];

export const DEMO_THANK_YOUS = DEMO_MODE
  ? [
      { quote: 'Thank you to the donor who reached the hospital before dawn.', from: 'Ayaan\'s family', district: 'Dhaka' },
      { quote: 'Our circle gave us peace of mind for every monthly transfusion.', from: 'Mim\'s mother', district: 'Chattogram' },
      { quote: 'Grateful for the platelet donor who helped during dengue fever.', from: 'Farhan\'s brother', district: 'Sylhet' },
      { quote: 'A stranger became family to us in one afternoon.', from: 'Zara\'s father', district: 'Rajshahi' },
      { quote: 'Your AB+ donation in Saidpur arrived within forty minutes of our call.', from: 'Nusrat\'s sister', district: 'Nilphamari' },
      { quote: 'Thank you for checking in after the transfusion and staying calm with us.', from: 'Rafiq\'s family', district: 'Khulna' },
    ]
  : [];

export const DEMO_STORY_STATS = DEMO_MODE
  ? { shared: 148, thankYous: 92, districts: 38 }
  : null;

export const DEMO_CAMPUS_SCHOOLS = DEMO_MODE
  ? {
      university: [
        { name: 'BAUST, Saidpur', district: 'Nilphamari', depts: [
          { code: 'CSE', name: 'Computer Science & Engineering', count: 18 },
          { code: 'EEE', name: 'Electrical & Electronic Eng.', count: 12 },
          { code: 'BBA', name: 'Business Administration', count: 15 },
          { code: 'English', name: 'English Language & Literature', count: 9 },
          { code: 'Law', name: 'Department of Law', count: 7 },
          { code: 'IPE', name: 'Industrial & Production Eng.', count: 11 },
          { code: 'Civil', name: 'Civil Engineering', count: 14 },
          { code: 'Arch', name: 'Architecture & Design', count: 6 },
        ] },
        { name: 'Dhaka University', district: 'Dhaka', depts: [
          { code: 'CSE', name: 'Computer Science & Engineering', count: 24 },
          { code: 'Physics', name: 'Department of Physics', count: 16 },
          { code: 'Economics', name: 'Department of Economics', count: 19 },
          { code: 'Law', name: 'Department of Law', count: 13 },
        ] },
      ],
      college: [
        {
          name: 'Saidpur Govt. College',
          district: 'Nilphamari',
          hscSections: [
            { code: 'Science', name: 'HSC Science · Class 11 & 12', total: 34, c11: 16, c12: 18 },
            { code: 'Commerce', name: 'Business Studies · Class 11 & 12', total: 24, c11: 11, c12: 13 },
            { code: 'Arts', name: 'Humanities · Class 11 & 12', total: 19, c11: 9, c12: 10 },
          ],
          depts: [
            { code: 'Bangla', name: 'B.A. (Hons) · 1st–4th Year', count: 14 },
            { code: 'English', name: 'B.A. (Hons) · 1st–4th Year', count: 16 },
            { code: 'Accounting', name: 'B.B.A. (Hons) · 1st–4th Year', count: 18 },
            { code: 'Economics', name: 'B.S.S. (Hons) · 1st–4th Year', count: 12 },
            { code: 'Physics', name: 'B.Sc. (Hons) · 1st–4th Year', count: 11 },
            { code: 'Chemistry', name: 'B.Sc. (Hons) · 1st–4th Year', count: 10 },
            { code: 'Management', name: 'B.B.A. (Hons) · 1st–4th Year', count: 15 },
            { code: 'Pol. Sci.', name: 'B.S.S. (Hons) · 1st–4th Year', count: 13 },
          ],
        },
        {
          name: 'Notre Dame College',
          district: 'Dhaka',
          hscSections: [
            { code: 'Science', name: 'HSC Science · Class 11 & 12', total: 28, c11: 13, c12: 15 },
            { code: 'Commerce', name: 'Business Studies · Class 11 & 12', total: 14, c11: 6, c12: 8 },
            { code: 'Arts', name: 'Humanities · Class 11 & 12', total: 11, c11: 5, c12: 6 },
          ],
          depts: [],
        },
      ],
      school: [
        {
          name: 'Cantonment Public School, Saidpur',
          district: 'Nilphamari',
          depts: [
            { code: 'Class 10', name: 'SSC Candidate · Morning & Day', count: 14 },
            { code: 'Class 9', name: 'Secondary · Section A & B', count: 11 },
            { code: 'Class 8', name: 'Junior Secondary · Section A & B', count: 8 },
            { code: 'Class 7', name: 'Junior Secondary · Section A & B', count: 6 },
            { code: 'Class 6', name: 'Middle School · Section A & B', count: 5 },
            { code: "SSC '26", name: 'Alumni & Senior Volunteers', count: 19 },
            { code: "SSC '25", name: 'Alumni & Senior Volunteers', count: 22 },
            { code: 'Faculty', name: 'Teachers & Campus Staff', count: 9 },
          ],
        },
        {
          name: 'Sylhet Govt Pilot High School',
          district: 'Sylhet',
          depts: [
            { code: 'Alumni', name: 'Alumni Donor Circle (18+)', count: 15 },
            { code: 'Faculty', name: 'Teachers & Campus Staff', count: 8 },
          ],
        },
      ],
    }
  : { university: [], college: [], school: [] };

export const DEMO_NATIONAL_ORGS = DEMO_MODE
  ? [
      { id: 'badhan', name: 'Badhan', badge: '50k+ Members', desc: 'A voluntary blood donors organization primarily based in university campuses, dedicated to ensuring safe blood supply across Bangladesh.', isSample: true },
      { id: 'quantum', name: 'Quantum Foundation', badge: '100k+ Donors', desc: 'A nationwide non-profit voluntary blood donation movement operating modern lab testing and 24/7 emergency dispatch centers.', isSample: true },
      { id: 'red-crescent', name: 'Bangladesh Red Crescent Society', badge: '35k+ Donors', desc: 'Nationwide humanitarian blood service supporting emergency response and voluntary blood collection across districts.', isSample: true },
    ]
  : [];

export const DEMO_CLUB_DETAILS = DEMO_MODE
  ? {
      c1: {
        id: 'c1',
        name: 'Dhanmondi Blood Circle',
        district: 'Dhaka',
        upazila: 'Dhanmondi',
        about: 'Dhanmondi Blood Circle is a community-led voluntary blood donor network connecting verified local donors with hospitals and families across Dhaka.',
        members: 240,
        activeDonors: 118,
        drives: 14,
        units: '520+',
        committee: [
          { name: 'Nafis Rahman', role: 'President' },
          { name: 'Tasnim Akter', role: 'General Secretary' },
          { name: 'Mahmudul Hasan', role: 'Donor Coordinator' },
        ],
      },
      c2: {
        id: 'c2',
        name: 'Mirpur Youth Donors',
        district: 'Dhaka',
        upazila: 'Mirpur',
        about: 'Active student and neighborhood donors responding rapidly to hospital blood requests across Mirpur and surrounding areas.',
        members: 185,
        activeDonors: 92,
        drives: 9,
        units: '340+',
        committee: [
          { name: 'Imran Hossain', role: 'Convener' },
          { name: 'Sadia Islam', role: 'Coordinator' },
          { name: 'Rashed Karim', role: 'Volunteer Lead' },
        ],
      },
      badhan: {
        id: 'badhan',
        name: 'Badhan',
        district: 'Dhaka',
        upazila: 'DU Campus',
        about: 'A voluntary blood donors organization based in university campuses across Bangladesh, promoting free and safe blood donation since 1997.',
        members: '50k+',
        activeDonors: '12k+',
        drives: '400+',
        units: '100k+',
        committee: [
          { name: 'Sample Representative', role: 'Central Committee' },
          { name: 'Sample Coordinator', role: 'Campus Zone Lead' },
        ],
      },
    }
  : {};

export const DEMO_PROFILE_DATA = DEMO_MODE
  ? {
      name: 'Arif Hossain',
      blood: 'AB+',
      location: 'Saidpur, Nilphamari',
      idCode: 'BP-NL-4821',
      tier: 'Gold Tier',
      lastVerified: '20 Oct 2026',
      units: 5,
      rank: '#42',
      xp: '1,250',
      daysElapsed: 54,
      daysTotal: 90,
      nextEligible: '18 Jan 2027',
      badges: [
        { name: 'First Drop', earned: true, icon: 'drop' },
        { name: '5x Donor', earned: true, icon: 'medal' },
        { name: 'Verified ID', earned: true, icon: 'check' },
        { name: 'Platelet Hero', earned: true, icon: 'bolt' },
        { name: '10x Legend', earned: false, icon: 'lock' },
        { name: 'Circle Lead', earned: false, icon: 'lock' },
      ],
      timeline: [
        { hospital: 'Rangpur Medical College Hospital', date: '20 Oct 2026', detail: 'Whole blood (AB+) · Saidpur, Nilphamari' },
        { hospital: 'Nilphamari Sadar Hospital', date: '14 Jul 2026', detail: 'Platelets (AB+)' },
        { hospital: 'Saidpur Upazila Health Complex', date: '02 Apr 2026', detail: 'Whole blood (AB+)' },
      ],
    }
  : null;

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

export const DEMO_LABS = DEMO_MODE
  ? [
      {
        id: 'lab-dhaka',
        name: 'Sample Diagnostic Centre',
        district: 'Dhaka',
        area: 'Dhanmondi, Dhaka',
        services: 'CBC & Cross-match',
        isSample: true,
      },
      {
        id: 'lab-ctg',
        name: 'Sample Clinical Laboratory',
        district: 'Chattogram',
        area: 'Panchlaish, Chattogram',
        services: '24/7 Screening',
        isSample: true,
      },
      {
        id: 'lab-rangpur',
        name: 'Sample Diagnostic Lab',
        district: 'Rangpur',
        area: 'Jail Road, Rangpur',
        services: 'CBC & Grouping',
        isSample: true,
      },
    ]
  : [];

export const DEMO_APHERESIS_CENTERS = DEMO_MODE
  ? [
      {
        id: 'aph-shahbagh',
        name: 'Sample Transfusion Medicine Unit',
        district: 'Dhaka',
        area: 'Shahbagh, Dhaka',
        hours: 'Mon–Sat · 8 AM–4 PM',
        isSample: true,
      },
      {
        id: 'aph-bashundhara',
        name: 'Sample Blood Bank',
        district: 'Dhaka',
        area: 'Bashundhara R/A, Dhaka',
        hours: '24/7 Apheresis Unit',
        isSample: true,
      },
      {
        id: 'aph-chawkbazar',
        name: 'Sample Transfusion Department',
        district: 'Chattogram',
        area: 'Chawkbazar, Chattogram',
        hours: 'Sun–Thu · 9 AM–2 PM',
        isSample: true,
      },
    ]
  : [];
