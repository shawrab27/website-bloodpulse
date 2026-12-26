import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { t } from '../shared/i18n.js';
import { createBreadcrumb, createSection, createBadge } from '../shared/ui.js';

const MAX_MISSES = 3;
const CANVAS_W = 480;
const CANVAS_H = 240;
const PADDLE_W = 80;

let cleanupGame = null;

function render404(main) {
  if (cleanupGame) {
    cleanupGame();
    cleanupGame = null;
  }

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('g404Crumb'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('g404Title'),
      lead: t('g404Lead'),
      actions: [
        createButton({ label: t('g404BackHome'), variant: 'primary', href: ROUTES.home }),
        createButton({ label: t('g404FindNear'), variant: 'secondary', href: './near-you.html' }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  const gameSec = createSection(t('g404SecTitle'), t('g404SecSub'));
  const card = document.createElement('div');
  card.className = 'bp-card';
  card.style.display = 'grid';
  card.style.gap = '1rem';
  card.style.justifyItems = 'center';

  const statusRow = document.createElement('div');
  statusRow.className = 'bp-card__meta';
  const scoreBadge = createBadge(`${t('g404Score')} 0`, 'primary');
  const missBadge = createBadge(`${t('g404Misses')} 0/${MAX_MISSES}`, 'default');
  statusRow.append(scoreBadge, missBadge);

  const statusText = document.createElement('p');
  statusText.className = 'bp-card__body';
  statusText.setAttribute('role', 'status');
  statusText.setAttribute('aria-live', 'polite');
  statusText.hidden = true;

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  canvas.setAttribute('aria-label', t('g404CanvasLabel'));
  canvas.style.width = '100%';
  canvas.style.maxWidth = '30rem';
  canvas.style.height = 'auto';
  canvas.style.touchAction = 'none';
  canvas.style.borderRadius = 'var(--radius-md)';
  canvas.style.border = '1px solid var(--outline-variant)';
  canvas.style.background = 'var(--surface-container-low)';

  let score = 0;
  let misses = 0;
  let paddleX = 200;
  let dropX = 240;
  let dropY = 24;
  let running = false;
  let gameOver = false;
  let rafId = 0;
  let dragging = false;

  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncBadges() {
    scoreBadge.textContent = `${t('g404Score')} ${score}`;
    missBadge.textContent = `${t('g404Misses')} ${misses}/${MAX_MISSES}`;
  }

  function resetDrop() {
    dropY = 20;
    dropX = 32 + Math.floor(Math.random() * (CANVAS_W - 64));
  }

  function draw() {
    if (!ctx) return;
    const styles = getComputedStyle(document.documentElement);
    const primary = styles.getPropertyValue('--primary').trim() || '#C30121';
    const maroon = styles.getPropertyValue('--heading').trim() || '#4A1A22';
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Drop
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(dropX, dropY, 12, 0, Math.PI * 2);
    ctx.fill();

    // Paddle
    ctx.fillStyle = maroon;
    ctx.fillRect(paddleX, 208, PADDLE_W, 14);
  }

  function stopLoop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function step() {
    if (!running) return;
    dropY += reducedMotion ? 1.5 : 3;
    if (dropY >= 200 && dropX >= paddleX - 6 && dropX <= paddleX + PADDLE_W + 6) {
      score += 1;
      syncBadges();
      resetDrop();
    } else if (dropY > CANVAS_H) {
      misses += 1;
      syncBadges();
      if (misses >= MAX_MISSES) {
        stopLoop();
        gameOver = true;
        statusText.textContent = `${t('g404Over')} ${score}`;
        statusText.hidden = false;
        startBtn.textContent = t('g404PlayAgain');
        draw();
        return;
      }
      resetDrop();
    }
    draw();
    rafId = requestAnimationFrame(step);
  }

  function move(dx) {
    paddleX = Math.max(0, Math.min(CANVAS_W - PADDLE_W, paddleX + dx));
    draw();
  }

  function moveToClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    paddleX = Math.max(0, Math.min(CANVAS_W - PADDLE_W, x - PADDLE_W / 2));
    draw();
  }

  const controls = document.createElement('div');
  controls.className = 'bp-404-controls';
  const leftBtn = createButton({ label: t('g404Left'), variant: 'secondary', onClick: () => move(-40) });
  const startBtn = createButton({
    label: t('g404Start'),
    variant: 'primary',
    onClick: () => {
      if (gameOver) {
        score = 0;
        misses = 0;
        gameOver = false;
        statusText.hidden = true;
        resetDrop();
        syncBadges();
      }
      if (running) {
        stopLoop();
        startBtn.textContent = t('g404Resume');
      } else {
        running = true;
        startBtn.textContent = t('g404Pause');
        rafId = requestAnimationFrame(step);
      }
    },
  });
  const rightBtn = createButton({ label: t('g404Right'), variant: 'secondary', onClick: () => move(40) });
  controls.append(leftBtn, startBtn, rightBtn);

  function onKeyDown(e) {
    if (e.key === 'ArrowLeft') move(-32);
    else if (e.key === 'ArrowRight') move(32);
  }

  function onVisChange() {
    if (document.hidden && running) {
      stopLoop();
      startBtn.textContent = t('g404Resume');
    }
  }

  function onPointerDown(e) {
    dragging = true;
    moveToClientX(e.clientX);
  }
  function onPointerMove(e) {
    if (!dragging) return;
    moveToClientX(e.clientX);
  }
  function onPointerUp() {
    dragging = false;
  }

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('visibilitychange', onVisChange);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  cleanupGame = () => {
    stopLoop();
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('visibilitychange', onVisChange);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  };

  draw();
  card.append(statusRow, statusText, canvas, controls);
  gameSec.appendChild(card);
  main.appendChild(gameSec);
}

bootPage({ activeTab: 'blood', render: render404 });
