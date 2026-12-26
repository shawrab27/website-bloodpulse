import { STEP2_STRINGS } from './i18nStep2.js';
import { STEP2_EXTRA_STRINGS } from './i18nStep2Extra.js';
import { STEP3_STRINGS } from './i18nStep3.js';
import { STEP4_STRINGS } from './i18nStep4.js';
import { PHASE6_STRINGS } from './i18nPhase6.js';

const LANG_KEY = 'bp_lang';

const STRINGS = {
  en: {
    ...STEP2_STRINGS.en,
    ...STEP2_EXTRA_STRINGS.en,
    ...STEP3_STRINGS.en,
    ...STEP4_STRINGS.en,
    ...PHASE6_STRINGS.en,
    brandName: 'BloodPulse',
    navBlood: 'Blood',
    navNearYou: 'Near You',
    navHealth: 'Health',
    navStories: 'Stories',
    langLabel: 'EN',
    langToggleAria: 'Switch language to Bangla',
    themeToggleAria: 'Toggle light and dark theme',
    personMenuAria: 'Display settings',
    textSizeLabel: 'Text size',
    slogan: 'You give today, They live today',
    noAdvanceMoney: 'No advance money. Ever.',
    footerExplore: 'Explore',
    footerJoinUs: 'Join us',
    footerTrustHelp: 'Trust & Help',
    footerLegal: 'Legal',
    soon: 'Soon',
    playAndLearn: 'Play and learn',
    beADonor: 'Be a donor',
    registerClub: 'Register your club',
    volunteer: 'Volunteer',
    becomePartner: 'Become a partner',
    howItWorks: 'How BloodPulse works',
    safetyRules: 'Safety rules',
    reportScammer: 'Report a scammer',
    checkDonorCard: 'Check a donor card',
    faq: 'FAQ',
    contact: 'Contact',
    privacy: 'Privacy',
    terms: 'Terms',
    deleteMyData: 'Delete my data',
    medicalDisclaimer: 'Medical disclaimer',
    footerCopyright: '© 2026 BloodPulse',
    footerMadeIn: 'Made in Bangladesh',
    trustPhonePrivate: 'Your phone is never public',
    trustGuidanceOnly: 'Health info is guidance only',
    getApp: 'Get the app',
    getAppSoon: 'Get the app — Coming soon',
    openWebApp: 'Open web app',
    previewTitleLine1: 'You give today,',
    previewTitleLine2: 'They live today',
    previewTitle: 'You give today, They live today',
    previewLead: 'Shared layout preview for BloodPulse Release 1.',
    previewPrimaryBtn: 'I Need Blood',
    previewSecondaryBtn: 'I Want to Give',
    previewCard1Title: 'Light & Dark Themes',
    previewCard1Body: 'Uses CSS variables in tokens.css with verified WCAG contrast ratios.',
    previewCard2Title: 'EN / BN & Text Size',
    previewCard2Body: 'Switch language or adjust text size from 90% to 130% in the person menu.',
  },
  bn: {
    ...STEP2_STRINGS.bn,
    ...STEP2_EXTRA_STRINGS.bn,
    ...STEP3_STRINGS.bn,
    ...STEP4_STRINGS.bn,
    ...PHASE6_STRINGS.bn,
    brandName: 'BloodPulse',
    navBlood: 'রক্ত',
    navNearYou: 'কাছাকাছি',
    navHealth: 'স্বাস্থ্য',
    navStories: 'গল্প',
    langLabel: 'বাং',
    langToggleAria: 'ভাষা ইংরেজিতে পরিবর্তন করুন',
    themeToggleAria: 'লাইট ও ডার্ক থিম পরিবর্তন করুন',
    personMenuAria: 'ডিসপ্লে সেটিংস',
    textSizeLabel: 'লেখার আকার',
    slogan: 'আজ আপনার দান, আজ ওদের প্রাণ।',
    noAdvanceMoney: 'কোনো অগ্রিম টাকা নয়। কখনোই না।',
    footerExplore: 'ঘুরে দেখুন',
    footerJoinUs: 'যুক্ত হোন',
    footerTrustHelp: 'আস্থা ও সহায়তা',
    footerLegal: 'আইনি তথ্য',
    soon: 'শীঘ্রই',
    playAndLearn: 'খেলুন ও জানুন',
    beADonor: 'রক্তদাতা হোন',
    registerClub: 'ক্লাব নিবন্ধন করুন',
    volunteer: 'স্বেচ্ছাসেবক হোন',
    becomePartner: 'পার্টনার হোন',
    howItWorks: 'BloodPulse কীভাবে কাজ করে',
    safetyRules: 'নিরাপত্তা নিয়মাবলি',
    reportScammer: 'প্রতারক রিপোর্ট করুন',
    checkDonorCard: 'ডোনার কার্ড যাচাই',
    faq: 'সাধারণ প্রশ্ন',
    contact: 'যোগাযোগ',
    privacy: 'গোপনীয়তা',
    terms: 'শর্তাবলি',
    deleteMyData: 'আমার তথ্য মুছুন',
    medicalDisclaimer: 'চিকিৎসা সতর্কতা',
    footerCopyright: '© ২০২৬ BloodPulse',
    footerMadeIn: 'বাংলাদেশে নির্মিত',
    trustPhonePrivate: 'আপনার ফোন নম্বর কখনো প্রকাশ করা হয় না',
    trustGuidanceOnly: 'স্বাস্থ্যতথ্য শুধু দিকনির্দেশনার জন্য',
    getApp: 'অ্যাপ ডাউনলোড',
    getAppSoon: 'অ্যাপ ডাউনলোড — শীঘ্রই আসছে',
    openWebApp: 'ওয়েব অ্যাপ খুলুন',
    previewTitleLine1: 'আজ আপনার দান,',
    previewTitleLine2: 'আজ ওদের প্রাণ।',
    previewTitle: 'আজ আপনার দান, আজ ওদের প্রাণ।',
    previewLead: 'BloodPulse রিলিজ ১-এর শেয়ার্ড লেআউট প্রিভিউ।',
    previewPrimaryBtn: 'রক্ত প্রয়োজন',
    previewSecondaryBtn: 'রক্ত দিতে চাই',
    previewCard1Title: 'লাইট ও ডার্ক থিম',
    previewCard1Body: 'যাচাইকৃত WCAG কনট্রাস্টসহ tokens.css ভেরিয়েবল ব্যবহার করে।',
    previewCard2Title: 'বাংলা / ইংরেজি ও লেখার আকার',
    previewCard2Body: 'পার্সন মেনু থেকে ভাষা পরিবর্তন করুন বা লেখার আকার ৯০% থেকে ১৩০% করুন।',
  },
};

const listeners = new Set();

export function getLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'bn') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'en';
}

export function applyLang(lang) {
  const next = lang === 'bn' ? 'bn' : 'en';
  document.documentElement.lang = next;
  return next;
}

export function setLang(lang) {
  const next = applyLang(lang);
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((fn) => fn(next));
  return next;
}

export function toggleLang() {
  return setLang(getLang() === 'en' ? 'bn' : 'en');
}

export function t(key, lang = getLang()) {
  const dict = STRINGS[lang] || STRINGS.en;
  return dict[key] ?? STRINGS.en[key] ?? key;
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
