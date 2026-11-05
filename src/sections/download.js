import { DOWNLOAD_CONTENT } from '../content/download.js';
import { t } from '../content/locale.js';

/**
 * Creates the Download / CTA Band section.
 *
 * Requirements:
 * - Two-tone CTA band (deep maroon #3A0A14 to #C30121).
 * - Render ONLY "Open Web App".
 * - Google Play and App Store are TODO_CONFIRM and not rendered
 *   (show a disabled "Coming soon" chip instead).
 * - Phone mock beside it.
 * - h2 for section title.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createDownloadSection(options = {}) {
  const locale = options.locale || 'en';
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

  const title = document.createElement('h2');
  title.id = 'download-heading';
  title.textContent = t(DOWNLOAD_CONTENT.headline, locale);

  const desc = document.createElement('p');
  desc.textContent = t(DOWNLOAD_CONTENT.subheadline, locale);

  const actions = document.createElement('div');
  actions.className = 'info-download-actions';

  // Primary Web App Button (Rendered)
  if (DOWNLOAD_CONTENT.webApp.rendered) {
    const webBtn = document.createElement('a');
    webBtn.className = 'info-btn-primary';
    webBtn.href = DOWNLOAD_CONTENT.webApp.href;
    webBtn.textContent = `🚀 ${t(DOWNLOAD_CONTENT.webApp.label, locale)}`;
    webBtn.setAttribute('rel', 'noopener noreferrer');
    actions.appendChild(webBtn);
  }

  // Google Play disabled chip (TODO_CONFIRM)
  const gPlayChip = document.createElement('span');
  gPlayChip.className = 'info-chip-disabled';
  gPlayChip.textContent = `⏳ ${t(DOWNLOAD_CONTENT.googlePlay.comingSoonChip, locale)}`;
  gPlayChip.setAttribute('title', 'Native mobile store release currently in development');
  actions.appendChild(gPlayChip);

  // App Store disabled chip (TODO_CONFIRM)
  const appStoreChip = document.createElement('span');
  appStoreChip.className = 'info-chip-disabled';
  appStoreChip.textContent = `⏳ ${t(DOWNLOAD_CONTENT.appStore.comingSoonChip, locale)}`;
  appStoreChip.setAttribute('title', 'Native mobile store release currently in development');
  actions.appendChild(appStoreChip);

  textCol.appendChild(tag);
  textCol.appendChild(title);
  textCol.appendChild(desc);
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

  const badge = document.createElement('span');
  badge.className = 'info-phone-placeholder-badge';
  badge.textContent = `[${DOWNLOAD_CONTENT.phoneMock.placeholder}]`;

  const screenTitle = document.createElement('div');
  screenTitle.className = 'info-phone-screen-title';
  screenTitle.textContent = 'BloodPulse Web App';

  const screenSubtitle = document.createElement('div');
  screenSubtitle.style.fontSize = '0.8125rem';
  screenSubtitle.style.color = '#5E313A';
  screenSubtitle.style.marginTop = '4px';
  screenSubtitle.textContent = 'Ready on all devices';

  screenContent.appendChild(badge);
  screenContent.appendChild(screenTitle);
  screenContent.appendChild(screenSubtitle);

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
