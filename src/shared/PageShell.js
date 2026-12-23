import { createTopBar } from './TopBar.js';
import { createFooter } from './Footer.js';
import { applyTheme, getTheme, applyTextSize, getTextSize } from './theme.js';
import { applyLang, getLang, onLangChange } from './i18n.js';

export function createPageShell({ activeTab = 'blood', onRender = null } = {}) {
  applyTheme(getTheme());
  applyTextSize(getTextSize());
  applyLang(getLang());

  const shell = document.createElement('div');
  shell.className = 'bp-shell';

  const topBar = createTopBar({ activeTab });
  const main = document.createElement('main');
  main.className = 'bp-main';
  const footer = createFooter();

  shell.append(topBar.el, main, footer.el);

  onLangChange(() => {
    topBar.syncLabels();
    footer.syncLabels();
    if (onRender) onRender(main);
  });

  if (onRender) onRender(main);

  return { el: shell, main };
}
