export function createButton({ label, variant = 'primary', href = null, external = false, disabled = false, onClick = null } = {}) {
  const useLink = Boolean(href) && !disabled;
  const el = document.createElement(useLink ? 'a' : 'button');
  el.className = `bp-btn bp-btn--${variant}${disabled ? ' bp-btn--disabled' : ''}`;
  el.textContent = label || '';
  if (useLink) {
    el.href = href;
    if (external) {
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
  } else {
    el.type = 'button';
    if (disabled) {
      el.disabled = true;
      el.setAttribute('aria-disabled', 'true');
    } else if (onClick) {
      el.addEventListener('click', onClick);
    }
  }
  return el;
}
