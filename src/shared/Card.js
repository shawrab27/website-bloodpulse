export function createCard({ title, body } = {}) {
  const card = document.createElement('article');
  card.className = 'bp-card';

  const h = document.createElement('h2');
  h.className = 'bp-card__title';
  h.textContent = title || '';

  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.textContent = body || '';

  card.append(h, p);
  return { el: card, titleEl: h, bodyEl: p };
}
