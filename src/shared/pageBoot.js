import './fonts.css';
import '../styles/tokens.css';
import './layout.css';
import './pages.css';
import { createPageShell } from './PageShell.js';

export function bootPage({ activeTab = 'blood', render } = {}) {
  const root = document.getElementById('app');
  if (!root) return;
  const shell = createPageShell({
    activeTab,
    onRender: (main) => {
      main.innerHTML = '';
      if (render) render(main);
    },
  });
  root.appendChild(shell.el);
}
