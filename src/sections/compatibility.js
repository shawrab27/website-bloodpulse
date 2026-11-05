import {
  BLOOD_GROUPS,
  RED_CELL_DONATE_MAP,
  RED_CELL_RECEIVE_MAP,
  COMPATIBILITY_CONTENT,
} from '../content/compatibility.js';
import { t } from '../content/locale.js';

/**
 * Creates the interactive Blood Group Compatibility section.
 *
 * Requirements:
 * - Interactive keyboard-operable radio group for blood groups.
 * - Shows "can donate to" and "can receive from" for red cells.
 * - Uses programmatically derived receive map.
 * - Sourced note: "general guidance; hospitals confirm by cross-matching".
 * - h2 for section title, h3 inside result cards.
 *
 * @param {{ locale?: 'en' | 'bn' }} [options={}]
 * @returns {HTMLElement}
 */
export function createCompatibilitySection(options = {}) {
  const locale = options.locale || 'en';
  const section = document.createElement('section');
  section.id = 'compatibility';
  section.className = 'info-section info-bg-blush';
  section.setAttribute('aria-labelledby', 'compatibility-heading');

  const container = document.createElement('div');
  container.className = 'info-container';

  // Section Header
  const header = document.createElement('header');
  header.className = 'info-section-header info-reveal';

  const tag = document.createElement('span');
  tag.className = 'info-tag';
  tag.textContent = t(COMPATIBILITY_CONTENT.sectionTag, locale);

  const title = document.createElement('h2');
  title.id = 'compatibility-heading';
  title.className = 'info-title';
  title.textContent = t(COMPATIBILITY_CONTENT.sectionTitle, locale);

  const subtitle = document.createElement('p');
  subtitle.className = 'info-subtitle';
  subtitle.textContent = t(COMPATIBILITY_CONTENT.sectionSubtitle, locale);

  header.appendChild(tag);
  header.appendChild(title);
  header.appendChild(subtitle);
  container.appendChild(header);

  // Card Container
  const card = document.createElement('div');
  card.className = 'info-compatibility-card info-reveal';

  // Fieldset & Legend for accessibility
  const fieldset = document.createElement('fieldset');
  fieldset.style.border = 'none';
  fieldset.style.margin = '0';
  fieldset.style.padding = '0';

  const legend = document.createElement('legend');
  legend.className = 'info-selector-label';
  legend.textContent = t(COMPATIBILITY_CONTENT.selectorLabel, locale);
  fieldset.appendChild(legend);

  // Radio group container
  const radioGroup = document.createElement('div');
  radioGroup.className = 'info-blood-group-radios';
  radioGroup.setAttribute('role', 'radiogroup');
  radioGroup.setAttribute('aria-label', t(COMPATIBILITY_CONTENT.selectorLabel, locale));

  let selectedGroup = 'O+';

  // Results containers
  const resultsContainer = document.createElement('div');
  resultsContainer.className = 'info-compat-results';
  resultsContainer.setAttribute('aria-live', 'polite');

  const donateBox = document.createElement('div');
  donateBox.className = 'info-compat-box';
  const donateH3 = document.createElement('h3');
  donateH3.textContent = t(COMPATIBILITY_CONTENT.canDonateToLabel, locale);
  const donateTags = document.createElement('div');
  donateTags.className = 'info-compat-tags';
  donateBox.appendChild(donateH3);
  donateBox.appendChild(donateTags);

  const receiveBox = document.createElement('div');
  receiveBox.className = 'info-compat-box';
  const receiveH3 = document.createElement('h3');
  receiveH3.textContent = t(COMPATIBILITY_CONTENT.canReceiveFromLabel, locale);
  const receiveTags = document.createElement('div');
  receiveTags.className = 'info-compat-tags';
  receiveBox.appendChild(receiveH3);
  receiveBox.appendChild(receiveTags);

  resultsContainer.appendChild(donateBox);
  resultsContainer.appendChild(receiveBox);

  // Special badge element (universal donor/recipient)
  const specialBadge = document.createElement('div');
  specialBadge.style.textAlign = 'center';
  specialBadge.style.marginBottom = '16px';
  specialBadge.style.minHeight = '28px';

  // Function to refresh results
  function updateResults(group) {
    donateTags.innerHTML = '';
    receiveTags.innerHTML = '';
    specialBadge.innerHTML = '';

    const canDonate = RED_CELL_DONATE_MAP[group] || [];
    for (const target of canDonate) {
      const tagEl = document.createElement('span');
      tagEl.className = 'info-compat-tag';
      tagEl.textContent = target;
      donateTags.appendChild(tagEl);
    }

    const canReceive = RED_CELL_RECEIVE_MAP[group] || [];
    for (const source of canReceive) {
      const tagEl = document.createElement('span');
      tagEl.className = 'info-compat-tag';
      tagEl.textContent = source;
      receiveTags.appendChild(tagEl);
    }

    if (group === 'O-') {
      const b = document.createElement('span');
      b.className = 'info-tag';
      b.textContent = `★ ${t(COMPATIBILITY_CONTENT.universalDonorNote, locale)}`;
      specialBadge.appendChild(b);
    } else if (group === 'AB+') {
      const b = document.createElement('span');
      b.className = 'info-tag';
      b.textContent = `★ ${t(COMPATIBILITY_CONTENT.universalRecipientNote, locale)}`;
      specialBadge.appendChild(b);
    }
  }

  // Create blood group radio buttons
  for (const group of BLOOD_GROUPS) {
    const label = document.createElement('label');
    label.className = 'info-blood-radio-label';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'info-blood-group-choice';
    input.value = group;
    input.className = 'info-blood-radio-input';
    if (group === selectedGroup) {
      input.checked = true;
    }

    input.addEventListener('change', () => {
      selectedGroup = group;
      updateResults(group);
    });

    const chip = document.createElement('span');
    chip.className = 'info-blood-radio-chip';
    chip.textContent = group;

    label.appendChild(input);
    label.appendChild(chip);
    radioGroup.appendChild(label);
  }

  fieldset.appendChild(radioGroup);
  card.appendChild(fieldset);
  card.appendChild(specialBadge);
  card.appendChild(resultsContainer);

  // Disclaimer
  const disclaimer = document.createElement('p');
  disclaimer.className = 'info-compat-disclaimer';
  disclaimer.textContent = t(COMPATIBILITY_CONTENT.disclaimer, locale);
  card.appendChild(disclaimer);

  container.appendChild(card);
  section.appendChild(container);

  // Initial render of results
  updateResults(selectedGroup);

  return section;
}
