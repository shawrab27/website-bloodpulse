import { createTopBar } from './TopBar.js';
import { createFooter } from './Footer.js';
import { applyTheme, getTheme, applyTextSize, getTextSize } from './theme.js';
import { applyLang, getLang, onLangChange } from './i18n.js';
import { mountJoinBar } from './joinBar.js';
import { prefersReducedMotion, setupScrollReveal } from './motion.js';

const NO_SMOKE_PAGES = /district-map\.html|near-you\.html|give\.html|hospital\.html|profile\.html/i;

export function createPageShell({ activeTab = 'blood', onRender = null, skipJoinBar = false } = {}) {
  applyTheme(getTheme());
  applyTextSize(getTextSize());
  applyLang(getLang());

  const shell = document.createElement('div');
  const smokeOff = NO_SMOKE_PAGES.test(location.pathname);
  shell.className = `bp-shell${smokeOff ? '' : ' has-red-smoke'}`;

  const topBar = createTopBar({ activeTab });
  const main = document.createElement('main');
  main.className = 'bp-main';
  const footer = createFooter();

  shell.append(topBar.el, main, footer.el);

  function syncRevealFooter() {
    const canReveal = !prefersReducedMotion() && footer.el.offsetHeight > 0 && footer.el.offsetHeight < window.innerHeight - 24;
    footer.el.classList.toggle('bp-footer--reveal', canReveal);
    footer.el.classList.toggle('bp-footer--static', !canReveal);
  }
  requestAnimationFrame(syncRevealFooter);
  window.addEventListener('resize', syncRevealFooter, { passive: true });

  const joinBar = mountJoinBar({ skip: skipJoinBar });

  onLangChange(() => {
    topBar.syncLabels();
    footer.syncLabels();
    if (joinBar && joinBar.syncLabels) joinBar.syncLabels();
    if (onRender) {
      onRender(main);
      setupScrollReveal(main);
    }
  });

  if (onRender) {
    onRender(main);
    setupScrollReveal(main);
  }

  return { el: shell, main };
}
