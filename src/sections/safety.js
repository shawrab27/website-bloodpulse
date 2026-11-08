import { SAFETY_CONTENT } from '../content/safety.js';
import { t } from '../content/locale.js';

/**
 * Creates the Safety section ("How it is designed to work").
 *
 * Requirements:
 * - Render as "How it is designed to work".
 * - Exactly 4 claims, one sentence each.
 * - TODO_CONFIRM and the "Architecture Stage Verification Pending" badge render only with ?debug=1.
 * - Public safety subtitle makes no claim.
 * - Anti-fraud guidelines list (omits unsourced/unapproved/TODO_CONFIRM tips).
 * - h2 for section title, h3 inside cards.
 *
 * @param {{ locale?: 'en' | 'bn', debug?: boolean }} [options={}]
 * @returns {HTMLElement}
 */
export function createSafetySection(options = {}) {
  const locale = options.locale || 'en';
  const isDebug = options.debug ?? (typeof window !== 'undefined' && new URLSearchParams(window.location?.search).get('debug') === '1');

  const section = document.createElement('section');
  section.id = 'safety';
  section.className = 'info-section info-bg-white';
  section.setAttribute('aria-labelledby', 'safety-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  // Section Header
  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(SAFETY_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'safety-heading';
  title.className = 'info-title';
  title.textContent = t(SAFETY_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(SAFETY_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  // Architecture Stage Banner (renders ONLY with ?debug=1)
  if (isDebug) {
    const badgeWrap = document.createElement('div');
    badgeWrap.style.textAlign = 'center';
    badgeWrap.style.marginBottom = '28px';

    const designBadge = document.createElement('span');
    designBadge.className = 'info-safety-badge info-reveal';
    designBadge.textContent = t(SAFETY_CONTENT.designStageBadge, locale);
    badgeWrap.appendChild(designBadge);
    container.appendChild(badgeWrap);
  }

  // Safety Claims Grid (4 Cards - One sentence each)
  const grid = document.createElement('div');
  grid.className = 'info-safety-grid';

  for (const claim of SAFETY_CONTENT.claims) {
    const card = document.createElement('div');
    card.className = 'info-safety-card info-reveal';
    card.setAttribute('data-claim-id', claim.id);

    const cardHeader = document.createElement('div');
    cardHeader.className = 'info-safety-card-header';

    const cardTitle = document.createElement('h3');
    if (claim.title && claim.title.rendered !== false) {
      cardTitle.textContent = t(claim.title, locale);
    } else {
      cardTitle.textContent = t(claim.claim, locale);
    }
    cardHeader.appendChild(cardTitle);

    // TODO_CONFIRM badge renders ONLY with ?debug=1
    if (isDebug && claim.status === 'TODO_CONFIRM') {
      const todoBadge = document.createElement('span');
      todoBadge.className = 'info-stat-badge-todo';
      todoBadge.textContent = 'TODO_CONFIRM';
      cardHeader.appendChild(todoBadge);
    }

    card.appendChild(cardHeader);

    // If title was rendered separately, append claim text as paragraph;
    // otherwise the claim is already the h3 header.
    if (claim.title && claim.title.rendered !== false) {
      const claimText = document.createElement('p');
      claimText.className = 'info-safety-claim';
      claimText.textContent = t(claim.claim, locale);
      card.appendChild(claimText);
    }

    grid.appendChild(card);
  }

  container.appendChild(grid);

  // Anti-Fraud Guidelines Container (renders only if there are active approved tips)
  const renderableTips = SAFETY_CONTENT.antiFraudTips.filter(
    (tip) => tip.rendered === true && tip.status !== 'TODO_SOURCE' && tip.status !== 'TODO_CONFIRM'
  );

  if (renderableTips.length > 0) {
    const antiFraudWrap = document.createElement('div');
    antiFraudWrap.className = 'info-anti-fraud-wrap info-reveal';

    const antiFraudTitle = document.createElement('h3');
    antiFraudTitle.textContent = t(SAFETY_CONTENT.antiFraudTitle, locale);
    antiFraudWrap.appendChild(antiFraudTitle);

    const tipsGrid = document.createElement('div');
    tipsGrid.className = 'info-anti-fraud-grid';

    for (const tip of renderableTips) {
      const tipDiv = document.createElement('div');
      tipDiv.className = 'info-anti-fraud-item';

      const tipH4 = document.createElement('h4');
      tipH4.textContent = t(tip.headline, locale);

      const tipP = document.createElement('p');
      tipP.textContent = t(tip.detail, locale);

      tipDiv.appendChild(tipH4);
      tipDiv.appendChild(tipP);
      tipsGrid.appendChild(tipDiv);
    }

    antiFraudWrap.appendChild(tipsGrid);
    container.appendChild(antiFraudWrap);
  }

  section.appendChild(container);
  return section;
}
