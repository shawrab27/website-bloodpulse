import { IMPACT_CONTENT } from '../content/impact.js';
import { t } from '../content/locale.js';

/**
 * Creates the "Why it matters" / Impact section.
 *
 * Requirements:
 * - Four stat cards with source notes (values from config, null allowed).
 * - Null values render as an em dash ('—').
 * - TODO_SOURCE badge renders only with ?debug=1.
 * - h2 for section title, h3 inside cards.
 *
 * @param {{ locale?: 'en' | 'bn', debug?: boolean }} [options={}]
 * @returns {HTMLElement}
 */
export function createImpactSection(options = {}) {
  const locale = options.locale || 'en';
  const isDebug = options.debug ?? (typeof window !== 'undefined' && new URLSearchParams(window.location?.search).get('debug') === '1');

  const section = document.createElement('section');
  section.id = 'impact';
  section.className = 'info-section info-bg-blush';
  section.setAttribute('aria-labelledby', 'impact-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  // Section Header
  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(IMPACT_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'impact-heading';
  title.className = 'info-title';
  title.textContent = t(IMPACT_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(IMPACT_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  // Stats Grid
  const grid = document.createElement('div');
  grid.className = 'info-stats-grid';

  for (const stat of IMPACT_CONTENT.stats) {
    const card = document.createElement('div');
    card.className = 'info-stat-card info-reveal';
    card.setAttribute('data-stat-id', stat.id);

    const valBox = document.createElement('div');
    valBox.className = 'info-stat-value';
    const displayVal = stat.value !== null && stat.value !== undefined ? String(stat.value) : '—';
    valBox.textContent = displayVal;

    const suffixText = t(stat.suffix, locale);
    if (suffixText) {
      const suffixSpan = document.createElement('span');
      suffixSpan.className = 'info-stat-suffix';
      suffixSpan.textContent = suffixText;
      valBox.appendChild(suffixSpan);
    }

    const label = document.createElement('h3');
    label.className = 'info-stat-label';
    label.textContent = t(stat.label, locale);

    const source = document.createElement('div');
    source.className = 'info-stat-source';

    // TODO_SOURCE badge renders ONLY with ?debug=1
    if (isDebug && stat.status === 'TODO_SOURCE') {
      const badge = document.createElement('span');
      badge.className = 'info-stat-badge-todo';
      badge.textContent = 'TODO_SOURCE';
      source.appendChild(badge);
    }

    const note = document.createElement('span');
    note.textContent = t(stat.sourceNote, locale);
    source.appendChild(note);

    card.appendChild(valBox);
    card.appendChild(label);
    card.appendChild(source);
    grid.appendChild(card);
  }

  container.appendChild(grid);
  section.appendChild(container);

  return section;
}
