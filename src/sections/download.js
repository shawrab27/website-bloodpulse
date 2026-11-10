import { DOWNLOAD_CONTENT } from '../content/download.js';
import { t } from '../content/locale.js';

/**
 * Creates the Download / CTA Band section.
 *
 * Requirements:
 * - Two-tone CTA band (deep maroon #3A0A14 to #C30121).
 * - All app and download links come from config as null with TODO_CONFIRM.
 * - A null link is not rendered (show a disabled plain text "Coming soon" chip instead).
 * - No emojis on disabled buttons / chips.
 * - Phone mock beside it.
 * - h2 for section title.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createDownloadSection(options = {}) {
  const locale = options.locale || 'en';
  const isDebug = options.debug ?? (typeof window !== 'undefined' && new URLSearchParams(window.location?.search).get('debug') === '1');
  const section = document.createElement('section');
  section.id = 'download';
  section.className = 'info-section info-bg-band';
  section.setAttribute('aria-labelledby', 'download-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  const content = document.createElement('div');
  content.className = 'info-download-content';

  // Left column: Text & CTAs
  const textCol = document.createElement('div');
  textCol.className = 'info-download-text info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(DOWNLOAD_CONTENT.sectionTag, locale);
  textCol.appendChild(tag);

  if (DOWNLOAD_CONTENT.headline && DOWNLOAD_CONTENT.headline.rendered !== false) {
    const title = document.createElement('h2');
    title.id = 'download-heading';
    title.textContent = t(DOWNLOAD_CONTENT.headline, locale);
    textCol.appendChild(title);
  }

  if (DOWNLOAD_CONTENT.subheadline && DOWNLOAD_CONTENT.subheadline.rendered !== false) {
    const desc = document.createElement('p');
    desc.textContent = t(DOWNLOAD_CONTENT.subheadline, locale);
    textCol.appendChild(desc);
  }

  const actions = document.createElement('div');
  actions.className = 'info-download-actions';

  // Primary Web App Button or Disabled Coming Soon Chip
  if (DOWNLOAD_CONTENT.webApp.href && DOWNLOAD_CONTENT.webApp.rendered !== false) {
    const webBtn = document.createElement('a');
    webBtn.className = 'info-btn-primary';
    webBtn.href = DOWNLOAD_CONTENT.webApp.href;
    webBtn.textContent = t(DOWNLOAD_CONTENT.webApp.label, locale);
    webBtn.setAttribute('rel', 'noopener noreferrer');
    actions.appendChild(webBtn);
  } else {
    const webChip = document.createElement('span');
    webChip.className = 'info-chip-disabled';
    webChip.textContent = t(DOWNLOAD_CONTENT.webApp.comingSoonChip, locale);
    webChip.setAttribute('title', 'Web application release pending deployment');
    actions.appendChild(webChip);
  }

  // Google Play disabled chip (TODO_CONFIRM)
  const gPlayChip = document.createElement('span');
  gPlayChip.className = 'info-chip-disabled';
  gPlayChip.textContent = t(DOWNLOAD_CONTENT.googlePlay.comingSoonChip, locale);
  gPlayChip.setAttribute('title', 'Native mobile store release currently in development');
  actions.appendChild(gPlayChip);

  // App Store disabled chip (TODO_CONFIRM)
  const appStoreChip = document.createElement('span');
  appStoreChip.className = 'info-chip-disabled';
  appStoreChip.textContent = t(DOWNLOAD_CONTENT.appStore.comingSoonChip, locale);
  appStoreChip.setAttribute('title', 'Native mobile store release currently in development');
  actions.appendChild(appStoreChip);

  textCol.appendChild(actions);

  // Right column: Phone Mockup
  const phoneCol = document.createElement('div');
  phoneCol.className = 'info-download-phone info-reveal';

  const phoneMock = document.createElement('div');
  phoneMock.className = 'info-phone-mock';
  phoneMock.style.maxWidth = '280px';
  phoneMock.setAttribute('role', 'img');
  phoneMock.setAttribute('aria-label', t(DOWNLOAD_CONTENT.phoneMock.label, locale));

  const chassis = document.createElement('div');
  chassis.className = 'info-phone-chassis';

  const notch = document.createElement('div');
  notch.className = 'info-phone-notch';

  const screenContent = document.createElement('div');
  screenContent.className = 'info-phone-screen-content';

  if (isDebug) {
    const badge = document.createElement('span');
    badge.className = 'info-phone-placeholder-badge';
    badge.textContent = `[${DOWNLOAD_CONTENT.phoneMock.placeholder}]`;
    screenContent.appendChild(badge);
  }
  chassis.appendChild(notch);
  chassis.appendChild(screenContent);
  phoneMock.appendChild(chassis);
  phoneCol.appendChild(phoneMock);

  content.appendChild(textCol);
  content.appendChild(phoneCol);
  container.appendChild(content);
  section.appendChild(container);

  return section;
}
