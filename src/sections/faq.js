import { FAQ_CONTENT } from '../content/faq.js';
import { t } from '../content/locale.js';

/**
 * Creates the FAQ section.
 *
 * Requirements:
 * - Exactly eight questions using <details>/<summary>.
 * - Sourced answers only.
 * - Medical statements need a source or TODO_SOURCE and then are not rendered.
 *   Do NOT state donation interval in days.
 * - h2 for section title, h3 inside summary headers.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createFaqSection(options = {}) {
  const locale = options.locale || 'en';
  const section = document.createElement('section');
  section.id = 'faq';
  section.className = 'info-section info-bg-blush';
  section.setAttribute('aria-labelledby', 'faq-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  // Section Header
  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(FAQ_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'faq-heading';
  title.className = 'info-title';
  title.textContent = t(FAQ_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(FAQ_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  // FAQ List (<details>/<summary>)
  const list = document.createElement('div');
  list.className = 'info-faq-list';

  for (const item of FAQ_CONTENT.items) {
    // If an item has medical statements marked TODO_SOURCE or rendered: false, skip rendering
    if (item.status === 'TODO_SOURCE' || item.rendered === false) {
      continue;
    }

    const details = document.createElement('details');
    details.className = 'info-faq-item info-reveal';
    details.setAttribute('data-faq-id', item.id);

    const summary = document.createElement('summary');
    summary.className = 'info-faq-summary';

    const questionH3 = document.createElement('h3');
    questionH3.style.fontSize = '1.0625rem';
    questionH3.style.fontWeight = '600';
    questionH3.style.margin = '0';
    questionH3.style.color = 'inherit';
    questionH3.textContent = t(item.question, locale);

    const icon = document.createElement('span');
    icon.className = 'info-faq-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '+';

    summary.appendChild(questionH3);
    summary.appendChild(icon);

    const answerDiv = document.createElement('div');
    answerDiv.className = 'info-faq-answer';

    const p = document.createElement('p');
    p.textContent = t(item.answer, locale);
    answerDiv.appendChild(p);

    if (item.sourceNote) {
      const sourceSpan = document.createElement('span');
      sourceSpan.className = 'info-faq-source';
      sourceSpan.textContent = `Source: ${t(item.sourceNote, locale)}`;
      answerDiv.appendChild(sourceSpan);
    }

    details.appendChild(summary);
    details.appendChild(answerDiv);
    list.appendChild(details);
  }

  container.appendChild(list);
  section.appendChild(container);

  return section;
}
