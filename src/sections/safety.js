import { SAFETY_CONTENT } from '../content/safety.js';
import { t } from '../content/locale.js';

/**
 * Creates the Safety section ("How it is designed to work").
 *
 * Requirements:
 * - Render as "How it is designed to work".
 * - 4 claims flagged TODO_CONFIRM (not yet verified end-to-end).
 * - Anti-fraud tips list.
 * - h2 for section title, h3 inside cards, h4 inside anti-fraud items.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createSafetySection(options = {}) {
  const locale = options.locale || 'en';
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

  // Architecture Stage Banner
  const badgeWrap = document.createElement('div');
  badgeWrap.style.textAlign = 'center';
  badgeWrap.style.marginBottom = '28px';

  const designBadge = document.createElement('span');
  designBadge.className = 'info-safety-badge info-reveal';
  designBadge.textContent = t(SAFETY_CONTENT.designStageBadge, locale);
  badgeWrap.appendChild(designBadge);
  container.appendChild(badgeWrap);

  // Safety Claims Grid (4 Cards)
  const grid = document.createElement('div');
  grid.className = 'info-safety-grid';

  for (const claim of SAFETY_CONTENT.claims) {
    const card = document.createElement('div');
    card.className = 'info-safety-card info-reveal';
    card.setAttribute('data-claim-id', claim.id);

    const cardHeader = document.createElement('div');
    cardHeader.className = 'info-safety-card-header';

    const cardTitle = document.createElement('h3');
    cardTitle.textContent = t(claim.title, locale);

    const todoBadge = document.createElement('span');
    todoBadge.className = 'info-stat-badge-todo';
    todoBadge.textContent = 'TODO_CONFIRM';

    cardHeader.appendChild(cardTitle);
    cardHeader.appendChild(todoBadge);

    const claimText = document.createElement('div');
    claimText.className = 'info-safety-claim';
    claimText.textContent = `“${t(claim.claim, locale)}”`;

    const desc = document.createElement('p');
    desc.textContent = t(claim.description, locale);

    const verNote = document.createElement('div');
    verNote.className = 'info-safety-verification-note';
    verNote.textContent = t(claim.verificationNote, locale);

    card.appendChild(cardHeader);
    card.appendChild(claimText);
    card.appendChild(desc);
    card.appendChild(verNote);
    grid.appendChild(card);
  }

  container.appendChild(grid);

  // Anti-Fraud Guidelines Card
  const antiFraud = document.createElement('div');
  antiFraud.className = 'info-anti-fraud-card info-reveal';

  const antiFraudTitle = document.createElement('h3');
  antiFraudTitle.className = 'info-anti-fraud-title';
  antiFraudTitle.textContent = t(SAFETY_CONTENT.antiFraudTitle, locale);
  antiFraud.appendChild(antiFraudTitle);

  const tipsGrid = document.createElement('div');
  tipsGrid.className = 'info-anti-fraud-grid';

  for (const tip of SAFETY_CONTENT.antiFraudTips) {
    const tipItem = document.createElement('div');
    tipItem.className = 'info-anti-fraud-item';

    const h4 = document.createElement('h4');
    h4.textContent = `🛡 ${t(tip.headline, locale)}`;

    const p = document.createElement('p');
    p.textContent = t(tip.detail, locale);

    tipItem.appendChild(h4);
    tipItem.appendChild(p);
    tipsGrid.appendChild(tipItem);
  }

  antiFraud.appendChild(tipsGrid);
  container.appendChild(antiFraud);

  section.appendChild(container);

  return section;
}
