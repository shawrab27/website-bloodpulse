import { SHOW_STORIES, STORIES_CONTENT } from '../content/stories.js';
import { t } from '../content/locale.js';

/**
 * Creates the Stories / Testimonials section.
 *
 * Rules:
 * - Controlled by SHOW_STORIES flag (default: false).
 * - No fake testimonials allowed.
 * - When SHOW_STORIES is false, returns null and renders nothing.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement | null}
 */
export function createStoriesSection(options = {}) {
  if (!SHOW_STORIES) {
    return null;
  }

  const locale = options.locale || 'en';
  const section = document.createElement('section');
  section.id = 'stories';
  section.className = 'info-section info-bg-blush';
  section.setAttribute('aria-labelledby', 'stories-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(STORIES_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'stories-heading';
  title.className = 'info-title';
  title.textContent = t(STORIES_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(STORIES_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  section.appendChild(container);
  return section;
}
