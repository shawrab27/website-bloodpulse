import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { createBreadcrumb, createSection, createBadge } from '../shared/ui.js';

function render404(main) {
  main.appendChild(createBreadcrumb('404'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Page not found',
      lead: 'We could not find that page. Return home, or play a quick blood-drop catcher game while you are here.',
      actions: [
        createButton({ label: 'Back to home', variant: 'primary', href: './index.html' }),
        createButton({ label: 'Find donors near you', variant: 'secondary', href: './near-you.html' }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  const gameSec = createSection('Blood Drop Catcher', 'Move the shield left or right using arrow keys or the buttons below.');
  const card = document.createElement('div');
  card.className = 'bp-card';
  card.style.display = 'grid';
  card.style.gap = '1rem';
  card.style.justifyItems = 'center';

  const statusRow = document.createElement('div');
  statusRow.className = 'bp-card__meta';
  const scoreBadge = createBadge('Score: 0', 'primary');
  statusRow.appendChild(scoreBadge);

  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 240;
  canvas.style.width = '100%';
  canvas.style.maxWidth = '30rem';
  canvas.style.height = 'auto';
  canvas.style.borderRadius = 'var(--radius-md)';
  canvas.style.border = '1px solid var(--outline-variant)';
  canvas.style.background = 'var(--surface-container-low)';

  let score = 0;
  let paddleX = 200;
  let dropX = 240;
  let dropY = 24;
  let running = false;
  let rafId = 0;

  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw() {
    if (!ctx) return;
    const styles = getComputedStyle(document.documentElement);
    const primary = styles.getPropertyValue('--primary').trim();
    const maroon = styles.getPropertyValue('--maroon').trim();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Drop
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(dropX, dropY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Paddle
    ctx.fillStyle = maroon;
    ctx.fillRect(paddleX, 208, 80, 14);
  }

  function step() {
    if (!running) return;
    dropY += reducedMotion ? 1.5 : 3;
    if (dropY >= 200 && dropX >= paddleX && dropX <= paddleX + 80) {
      score += 1;
      scoreBadge.textContent = `Score: ${score}`;
      dropY = 20;
      dropX = 32 + Math.floor(Math.random() * 416);
    } else if (dropY > 240) {
      dropY = 20;
      dropX = 32 + Math.floor(Math.random() * 416);
    }
    draw();
    rafId = requestAnimationFrame(step);
  }

  function move(dx) {
    paddleX = Math.max(0, Math.min(400, paddleX + dx));
    draw();
  }

  const controls = document.createElement('div');
  controls.className = 'bp-hero__actions';
  const leftBtn = createButton({ label: '← Left', variant: 'secondary', onClick: () => move(-40) });
  const startBtn = createButton({
    label: 'Start',
    variant: 'primary',
    onClick: () => {
      running = !running;
      startBtn.textContent = running ? 'Pause' : 'Start';
      if (running) rafId = requestAnimationFrame(step);
      else cancelAnimationFrame(rafId);
    },
  });
  const rightBtn = createButton({ label: 'Right →', variant: 'secondary', onClick: () => move(40) });
  controls.append(leftBtn, startBtn, rightBtn);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') move(-32);
    else if (e.key === 'ArrowRight') move(32);
  });

  draw();
  card.append(statusRow, canvas, controls);
  gameSec.appendChild(card);
  main.appendChild(gameSec);
}

bootPage({ activeTab: 'blood', render: render404 });
