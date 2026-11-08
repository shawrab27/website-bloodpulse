import { HOW_IT_WORKS_CONTENT } from '../content/howItWorks.js';
import { t } from '../content/locale.js';

/**
 * Creates the "How It Works" section.
 *
 * Requirements:
 * - Four steps mirroring the narrative story: Search, Request, Match, Track.
 * - h2 for section title, h3 inside cards.
 * - Honors rendered: false for unapproved authored strings.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createHowItWorksSection(options = {}) {
  const locale = options.locale || 'en';
  const section = document.createElement('section');
  section.id = 'how-it-works';
  section.className = 'info-section info-bg-white';
  section.setAttribute('aria-labelledby', 'how-it-works-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  // Section Header
  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(HOW_IT_WORKS_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'how-it-works-heading';
  title.className = 'info-title';
  title.textContent = t(HOW_IT_WORKS_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(HOW_IT_WORKS_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  // Steps Grid
  const grid = document.createElement('div');
  grid.className = 'info-steps-grid';

  for (const step of HOW_IT_WORKS_CONTENT.steps) {
    const card = document.createElement('div');
    card.className = 'info-step-card info-reveal';
    card.setAttribute('data-step-id', step.id);

    const stepNum = document.createElement('div');
    stepNum.className = 'info-step-number';
    stepNum.textContent = step.number;

    const stepTitle = document.createElement('h3');
    stepTitle.textContent = t(step.title, locale);

    card.appendChild(stepNum);
    card.appendChild(stepTitle);

    if (step.headline && step.headline.rendered !== false) {
      const headline = document.createElement('div');
      headline.className = 'info-step-headline';
      headline.textContent = t(step.headline, locale);
      card.appendChild(headline);
    }

    if (step.description && step.description.rendered !== false) {
      const desc = document.createElement('p');
      desc.textContent = t(step.description, locale);
      card.appendChild(desc);
    }

    grid.appendChild(card);
  }

  container.appendChild(grid);
  section.appendChild(container);

  return section;
}
