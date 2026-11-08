import { ROLES_CONTENT } from '../content/roles.js';
import { t } from '../content/locale.js';

/**
 * Creates the Roles section.
 *
 * Requirements:
 * - Exactly three cards:
 *   1. "Donate & Request"
 *   2. "Only Request Blood"
 *   3. "Community or Club"
 * - CTA URLs from config (null with TODO_CONFIRM renders as disabled "Coming soon" chip).
 * - Honors rendered: false for unapproved authored strings.
 * - h2 for section title, h3 inside cards.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createRolesSection(options = {}) {
  const locale = options.locale || 'en';
  const section = document.createElement('section');
  section.id = 'roles';
  section.className = 'info-section info-bg-blush';
  section.setAttribute('aria-labelledby', 'roles-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  // Section Header
  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(ROLES_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'roles-heading';
  title.className = 'info-title';
  title.textContent = t(ROLES_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(ROLES_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  // 3-Card Grid
  const grid = document.createElement('div');
  grid.className = 'info-roles-grid';

  for (const role of ROLES_CONTENT.roles) {
    const card = document.createElement('div');
    card.className = 'info-role-card info-reveal';
    card.setAttribute('data-role-id', role.id);

    const badge = document.createElement('span');
    badge.className = 'info-role-badge';
    badge.textContent = t(role.badge, locale);

    const titleH3 = document.createElement('h3');
    titleH3.textContent = t(role.title, locale);

    card.appendChild(badge);
    card.appendChild(titleH3);

    if (role.subtitle && role.subtitle.rendered !== false) {
      const roleSubtitle = document.createElement('div');
      roleSubtitle.className = 'info-role-subtitle';
      roleSubtitle.textContent = t(role.subtitle, locale);
      card.appendChild(roleSubtitle);
    }

    if (role.description && role.description.rendered !== false) {
      const desc = document.createElement('p');
      desc.textContent = t(role.description, locale);
      card.appendChild(desc);
    }

    if (role.actions && role.actions.rendered !== false) {
      const actionsList = document.createElement('ul');
      actionsList.className = 'info-role-actions';
      for (const action of role.actions) {
        const li = document.createElement('li');
        li.textContent = t(action, locale);
        actionsList.appendChild(li);
      }
      card.appendChild(actionsList);
    }

    // CTA Button or Disabled Chip
    if (role.cta && role.cta.href && role.cta.rendered !== false) {
      const cta = document.createElement('a');
      cta.className = 'info-role-cta';
      cta.href = role.cta.href;
      cta.textContent = t(role.cta.label, locale);
      cta.setAttribute('rel', 'noopener noreferrer');
      card.appendChild(cta);
    } else {
      const ctaDisabled = document.createElement('span');
      ctaDisabled.className = 'info-role-cta info-role-cta-disabled';
      ctaDisabled.setAttribute('aria-disabled', 'true');
      ctaDisabled.textContent = 'Coming soon';
      card.appendChild(ctaDisabled);
    }

    grid.appendChild(card);
  }

  container.appendChild(grid);
  section.appendChild(container);

  return section;
}
