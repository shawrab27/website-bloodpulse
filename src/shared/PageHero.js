function appendTextWithDropOnFirstI(el, text) {
  const isBangla = /[\u0980-\u09FF]/.test(text);
  const idx = isBangla ? -1 : text.indexOf('i');
  if (idx === -1) {
    el.textContent = text;
    return;
  }
  el.appendChild(document.createTextNode(text.slice(0, idx)));
  const iSpan = document.createElement('span');
  iSpan.className = 'bp-hero__drop-i';
  iSpan.textContent = 'ı';
  const dot = document.createElement('span');
  dot.className = 'bp-hero__drop-dot';
  dot.setAttribute('aria-hidden', 'true');
  iSpan.appendChild(dot);
  el.appendChild(iSpan);
  el.appendChild(document.createTextNode(text.slice(idx + 1)));
}

export function createPageHero({ title, lines = null, isHome = false, lead = '', actions = [] } = {}) {
  const section = document.createElement('section');
  section.className = 'bp-hero';

  const h1 = document.createElement('h1');
  h1.className = `bp-hero__title${isHome ? ' bp-hero__title--home' : ''}`;
  const fullTitle = Array.isArray(lines) && lines.length > 0 ? lines.join(' ') : (title || '');
  if (fullTitle) h1.setAttribute('aria-label', fullTitle);
  if (Array.isArray(lines) && lines.length > 0) {
    let dropped = false;
    lines.forEach((lineText) => {
      const span = document.createElement('span');
      span.className = 'bp-hero__line';
      span.setAttribute('aria-hidden', 'true');
      if (!dropped && /[i]/.test(lineText) && !/[\u0980-\u09FF]/.test(lineText)) {
        appendTextWithDropOnFirstI(span, lineText);
        dropped = true;
      } else {
        span.textContent = lineText;
      }
      h1.appendChild(span);
    });
  } else {
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    appendTextWithDropOnFirstI(visual, title || '');
    h1.appendChild(visual);
  }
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
