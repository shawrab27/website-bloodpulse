import { attachLiquidCardClick } from './motion.js';

export function createButton({ label, variant = 'primary', href = null, external = false, disabled = false, onClick = null, rtlFill = false, arrow = false, noDelay = false } = {}) {
  const useLink = Boolean(href) && !disabled;
  const el = document.createElement(useLink ? 'a' : 'button');
  const txt = label || '';
  const autoRtl = rtlFill || /\b(done|confirm|details|submit)\b/i.test(txt);
  const hasArrow = arrow || /→|←/.test(txt);
  el.className = `bp-btn bp-btn--${variant}${disabled ? ' bp-btn--disabled' : ''}${autoRtl ? ' bp-btn--fill-rtl' : ''}${hasArrow ? ' bp-btn--arrow' : ''}`;
  if (noDelay) el.dataset.noDelay = '1';
  if (hasArrow && txt.includes('→')) {
    const clean = txt.replace('→', '').trim();
    const labelSpan = document.createElement('span');
    labelSpan.textContent = clean;
    const arrowSpan = document.createElement('span');
    arrowSpan.className = 'bp-btn__arrow';
    arrowSpan.setAttribute('aria-hidden', 'true');
    arrowSpan.textContent = '→';
    el.append(labelSpan, arrowSpan);
  } else {
    el.textContent = txt;
  }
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
  if (!disabled && !noDelay && variant === 'secondary') {
    attachLiquidCardClick(el);
  }
  return el;
}
