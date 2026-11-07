import { FOOTER_CONTENT } from '../content/footer.js';
import { t } from '../content/locale.js';

/**
 * Creates the Footer section.
 *
 * Requirements:
 * - Product, resources, contact, legal placeholders.
 * - Semantic <footer> landmark.
 * - Scope: All Bangladesh (national, all 64 districts).
 * - Honors rendered: false, status !== 'TODO_CONFIRM', status !== 'TODO_CONTENT', and null hrefs.
 * - Only renders columns that have active renderable links.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createFooterSection(options = {}) {
  const locale = options.locale || 'en';
  const footer = document.createElement('footer');
  footer.id = 'footer';
  footer.className = 'info-footer';
  footer.setAttribute('role', 'contentinfo');

  const container = document.createElement('div');
  container.className = 'info-container';

  const grid = document.createElement('div');
  grid.className = 'info-footer-grid';

  // Brand Column
  const brandCol = document.createElement('div');
  brandCol.className = 'info-footer-brand';

  const brandTitle = document.createElement('h3');
  brandTitle.textContent = FOOTER_CONTENT.brand.name;

  const brandTagline = document.createElement('p');
  brandTagline.textContent = t(FOOTER_CONTENT.brand.tagline, locale);

  brandCol.appendChild(brandTitle);
  brandCol.appendChild(brandTagline);
  grid.appendChild(brandCol);

  // Link Columns
  for (const col of FOOTER_CONTENT.columns) {
    // Only render confirmed links with valid non-null hrefs where rendered !== false
    const renderableLinks = col.links.filter(
      (link) => link.rendered !== false &&
                link.status !== 'TODO_CONFIRM' &&
                link.status !== 'TODO_CONTENT' &&
                link.href !== null
    );

    // Omit column completely if there are no renderable links
    if (renderableLinks.length === 0) {
      continue;
    }

    const colDiv = document.createElement('div');
    colDiv.className = 'info-footer-col';

    const h4 = document.createElement('h4');
    h4.textContent = t(col.title, locale);
    colDiv.appendChild(h4);

    const ul = document.createElement('ul');
    ul.className = 'info-footer-links';

    for (const link of renderableLinks) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = link.href;
      a.textContent = t(link.label, locale);
      if (link.href && link.href.startsWith('http')) {
        a.setAttribute('rel', 'noopener noreferrer');
      }
      li.appendChild(a);
      ul.appendChild(li);
    }

    colDiv.appendChild(ul);
    grid.appendChild(colDiv);
  }

  container.appendChild(grid);

  // Bottom Notice & Copyright
  const bottom = document.createElement('div');
  bottom.className = 'info-footer-bottom';

  const copy = document.createElement('p');
  copy.textContent = t(FOOTER_CONTENT.copyright, locale);
  bottom.appendChild(copy);

  // Render disclaimer ONLY if confirmed
  if (FOOTER_CONTENT.disclaimer && FOOTER_CONTENT.disclaimer.rendered === true && FOOTER_CONTENT.disclaimer.status !== 'TODO_CONFIRM') {
    const disclaimer = document.createElement('p');
    disclaimer.style.maxWidth = '780px';
    disclaimer.style.margin = '0 auto';
    disclaimer.textContent = t(FOOTER_CONTENT.disclaimer, locale);
    bottom.appendChild(disclaimer);
  }

  container.appendChild(bottom);
  footer.appendChild(container);
  return footer;
}
