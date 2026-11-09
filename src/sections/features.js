import { FEATURES_CONTENT } from '../content/features.js';
import { t } from '../content/locale.js';

/**
 * Creates the Features section (6 detailed rows).
 *
 * Requirements:
 * - Six rows: Feed, Blood Hub, Health Hub, Community, PulseAI, Profile.
 * - Only render confirmed bullets (skips TODO_CONFIRM unconfirmed items).
 * - Each row shows a large phone mock with subtle CSS 3D tilt (rotateY/rotateX, eases flat on hover)
 *   and layered soft shadow.
 * - Labeled placeholders (TODO-ASSET) for subsequent real asset swap.
 * - h2 for section title, h3 inside feature rows.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createFeaturesSection(options = {}) {
  const locale = options.locale || 'en';
  const isDebug = options.debug ?? (typeof window !== 'undefined' && new URLSearchParams(window.location?.search).get('debug') === '1');
  const section = document.createElement('section');
  section.id = 'features';
  section.className = 'info-section info-bg-white';
  section.setAttribute('aria-labelledby', 'features-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  // Section Header
  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(FEATURES_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'features-heading';
  title.className = 'info-title';
  title.textContent = t(FEATURES_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(FEATURES_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  // Features List
  const list = document.createElement('div');
  list.className = 'info-features-list';

  FEATURES_CONTENT.features.forEach((feature, index) => {
    const row = document.createElement('article');
    const isAlternate = index % 2 === 1;
    row.className = `info-feature-row info-reveal ${isAlternate ? 'is-alternate' : ''}`;
    row.setAttribute('data-feature-id', feature.id);

    // Text column
    const textCol = document.createElement('div');
    textCol.className = 'info-feature-text';

    const nameH3 = document.createElement('h3');
    nameH3.textContent = t(feature.name, locale);
    textCol.appendChild(nameH3);

    if (feature.headline && feature.headline.rendered !== false) {
      const headline = document.createElement('div');
      headline.className = 'info-feature-headline';
      headline.textContent = t(feature.headline, locale);
      textCol.appendChild(headline);
    }

    const bulletsList = document.createElement('ul');
    bulletsList.className = 'info-feature-bullets';

    // Filter strictly: only render confirmed bullets
    const confirmedBullets = feature.bullets.filter(
      (b) => b.rendered && b.status === 'CONFIRMED'
    );

    for (const bullet of confirmedBullets) {
      const li = document.createElement('li');

      const icon = document.createElement('span');
      icon.className = 'info-feature-bullet-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '•';

      const span = document.createElement('span');
      span.textContent = t(bullet.text, locale);

      li.appendChild(icon);
      li.appendChild(span);
      bulletsList.appendChild(li);
    }
    textCol.appendChild(bulletsList);

    if (feature.bestFor && feature.bestFor.rendered !== false) {
      const bestFor = document.createElement('div');
      bestFor.className = 'info-feature-bestfor';

      const strong = document.createElement('strong');
      strong.textContent = 'Best For:';
      bestFor.appendChild(strong);

      const bestForText = document.createTextNode(` ${t(feature.bestFor, locale)}`);
      bestFor.appendChild(bestForText);
      textCol.appendChild(bestFor);
    }

    // 3D Phone Mockup Stage
    const phoneStage = document.createElement('div');
    phoneStage.className = 'info-phone-stage';

    const screenKey = typeof feature.screen === 'string' ? feature.screen : feature.screen?.id || feature.id;

    const phoneMock = document.createElement('div');
    phoneMock.className = 'info-phone-mock';
    phoneMock.setAttribute('role', 'img');
    phoneMock.setAttribute(
      'aria-label',
      `${t(feature.name, locale)} interface mockup (${screenKey})`
    );

    const chassis = document.createElement('div');
    chassis.className = 'info-phone-chassis';

    const notch = document.createElement('div');
    notch.className = 'info-phone-notch';

    const screenContent = document.createElement('div');
    screenContent.className = 'info-phone-screen-content';

    if (isDebug) {
      const badge = document.createElement('span');
      badge.className = 'info-phone-placeholder-badge';
      badge.textContent = `[TODO-ASSET: ${screenKey}]`;
      screenContent.appendChild(badge);
    }

    const screenTitle = document.createElement('div');
    screenTitle.className = 'info-phone-screen-title';
    screenTitle.textContent = t(feature.name, locale);

    const screenSubtitle = document.createElement('div');
    screenSubtitle.style.fontSize = '0.8125rem';
    screenSubtitle.style.color = '#5E313A';
    screenSubtitle.style.marginTop = '4px';
    screenSubtitle.textContent = `Screen Key: "${screenKey}"`;

    screenContent.appendChild(screenTitle);
    screenContent.appendChild(screenSubtitle);

    chassis.appendChild(notch);
    chassis.appendChild(screenContent);
    phoneMock.appendChild(chassis);
    phoneStage.appendChild(phoneMock);

    row.appendChild(textCol);
    row.appendChild(phoneStage);
    list.appendChild(row);
  });

  container.appendChild(list);
  section.appendChild(container);

  return section;
}
