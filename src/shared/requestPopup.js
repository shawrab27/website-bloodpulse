import { EXTERNAL_LINKS } from '../config/links.js';
import { createButton } from './Button.js';
import { t } from './i18n.js';

/**
 * Accessible Release 1 request popup: offers Open Web App / Get the App.
 * Returns focus to the trigger element when dismissed.
 */
export function openRequestPopup(triggerEl = null) {
  const existing = document.querySelector('.bp-req-backdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop bp-req-backdrop';

  const dialog = document.createElement('div');
  dialog.className = 'bp-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'bp-req-popup-title');

  const head = document.createElement('div');
  head.className = 'bp-modal__head';
  const title = document.createElement('h2');
  title.id = 'bp-req-popup-title';
  title.className = 'bp-card__title';
  title.style.margin = '0';
  title.textContent = t('reqPopupTitle');

  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', t('reqPopupClose'));
  closeX.textContent = '×';
  head.append(title, closeX);

  const body = document.createElement('div');
  body.className = 'bp-modal__body';
  const p = document.createElement('p');
  p.className = 'bp-card__body';
  p.style.margin = '0';
  p.textContent = t('reqPopupBody');

  const actionsCol = document.createElement('div');
  actionsCol.className = 'bp-req-actions';

  const webBtn = createButton({
    label: t('reqPopupWebApp'),
    variant: 'primary',
    href: EXTERNAL_LINKS.webApp,
    external: true,
  });
  webBtn.style.width = '100%';

  const appBtn = createButton({
    label: t(EXTERNAL_LINKS.playStoreLive ? 'reqPopupGetApp' : 'getAppSoon'),
    variant: 'secondary',
    href: EXTERNAL_LINKS.playStoreLive ? EXTERNAL_LINKS.playStore : null,
    external: EXTERNAL_LINKS.playStoreLive,
    disabled: !EXTERNAL_LINKS.playStoreLive,
  });
  appBtn.style.width = '100%';

  actionsCol.append(webBtn, appBtn);
  if (!EXTERNAL_LINKS.playStoreLive) {
    const playNote = document.createElement('small');
    playNote.style.color = 'var(--neutral-text)';
    playNote.style.textAlign = 'center';
    playNote.textContent = t('reqPopupPlayNote');
    actionsCol.appendChild(playNote);
  }
  body.append(p, actionsCol);

  function close() {
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (triggerEl && typeof triggerEl.focus === 'function') {
      triggerEl.focus();
    }
  }
  function onKey(ev) {
    if (ev.key === 'Escape') close();
  }

  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) close();
  });
  document.addEventListener('keydown', onKey);

  dialog.append(head, body);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  webBtn.focus();
}
