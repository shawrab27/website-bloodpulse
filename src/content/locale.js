/**
 * Localization helper for BloodPulse content strings.
 *
 * @param {{ en: string, bn: string } | string} str
 * @param {'en' | 'bn'} [locale='en']
 * @returns {string}
 */
export function t(str, locale = 'en') {
  if (!str) return '';
  if (typeof str === 'string') return str;
  return str[locale] || str.en || '';
}
