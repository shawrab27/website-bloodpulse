export function createPageHero({ title, lead = '', actions = [] } = {}) {
  const section = document.createElement('section');
  section.className = 'bp-hero';

  const h1 = document.createElement('h1');
  h1.className = 'bp-hero__title';
  h1.textContent = title || '';
  section.appendChild(h1);

  if (lead) {
    const p = document.createElement('p');
    p.className = 'bp-hero__lead';
    p.textContent = lead;
    section.appendChild(p);
  }

  if (actions.length > 0) {
    const row = document.createElement('div');
    row.className = 'bp-hero__actions';
    actions.forEach((btn) => row.appendChild(btn));
    section.appendChild(row);
  }

  return { el: section, titleEl: h1 };
}
