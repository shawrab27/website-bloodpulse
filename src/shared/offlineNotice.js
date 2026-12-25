import { ICONS } from './icons.js';
import { t } from './i18n.js';

let cleanupHandlers = null;

/**
 * In-page offline notice banner. Updates live on browser online/offline events.
 */
export function createOfflineNotice() {
  if (cleanupHandlers) cleanupHandlers();

  const box = document.createElement('div');
  box.className = 'bp-callout bp-callout--warn bp-offline-banner';
  box.setAttribute('role', 'status');
  box.setAttribute('aria-live', 'polite');

  const ic = document.createElement('span');
  ic.className = 'bp-callout__icon';
  ic.innerHTML = ICONS.info;

  const body = document.createElement('div');
  body.className = 'bp-callout__body';
  const title = document.createElement('p');
  title.className = 'bp-callout__title';
  title.textContent = t('offlineTitle');
  const text = document.createElement('p');
  text.className = 'bp-callout__text';
  text.textContent = t('offlineBody');
  body.append(title, text);
  box.append(ic, body);

  function sync() {
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    box.hidden = !isOffline;
    title.textContent = t('offlineTitle');
    text.textContent = t('offlineBody');
  }

  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
  cleanupHandlers = () => {
    window.removeEventListener('online', sync);
    window.removeEventListener('offline', sync);
  };

  sync();
  return box;
}
