export function createButton({ label, variant = 'primary', href = null, external = false, onClick = null } = {}) {
  const el = document.createElement(href ? 'a' : 'button');
  el.className = `bp-btn bp-btn--${variant}`;
  el.textContent = label || '';
  if (href) {
    el.href = href;
    if (external) {
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
  } else {
    el.type = 'button';
    if (onClick) el.addEventListener('click', onClick);
  }
  return el;
}
