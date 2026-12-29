/**
 * BloodPulse 404 Page — ONE endless ECG heartbeat runner game.
 * Blood Drop Catcher removed completely. Web Audio synthesized drop sounds (no audio files),
 * silent before first input, mute toggle remembered in localStorage.
 */
import { ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import { prefersReducedMotion } from '../shared/motion.js';
import { createBreadcrumb } from '../shared/ui.js';

const MUTE_KEY = 'bp_404_muted';
const CANVAS_W = 860;
const CANVAS_H = 260;
const BASE_Y = 196;
const RUNNER_X = 152;
const GRAVITY = 1550;
const JUMP_VY = -590;

let cleanupGame = null;

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveMuted(val) {
  try {
    localStorage.setItem(MUTE_KEY, val ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

function makeDropAudio() {
  let ctx = null;
  let muted = readMuted();

  function ensureCtx() {
    if (muted) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    } catch {
      return null;
    }
  }

  function playPlip() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.085);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  function playCoin() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  return {
    playPlip,
    playCoin,
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      saveMuted(muted);
      return muted;
    },
  };
}

function render404(main) {
  if (cleanupGame) {
    cleanupGame();
    cleanupGame = null;
  }
  const bn = getLang() === 'bn';
  const audio = makeDropAudio();
  const reduced = prefersReducedMotion();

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

  // Single endless ECG runner stage
  const stageCard = document.createElement('section');
  stageCard.className = 'bp-card';
  stageCard.setAttribute('aria-label', bn ? 'রক্তফোঁটা রানার গেম' : 'Blood drop runner game');
  stageCard.style.position = 'relative';
  stageCard.style.padding = '0.75rem';
  stageCard.style.overflow = 'hidden';

  // Small corner HUD (score only — nothing saved or spent) + mute toggle
  const hud = document.createElement('div');
  hud.style.position = 'absolute';
  hud.style.top = '1rem';
  hud.style.right = '1rem';
  hud.style.display = 'flex';
  hud.style.alignItems = 'center';
  hud.style.gap = '0.5rem';
  hud.style.zIndex = '2';

  const scoreEl = document.createElement('span');
  scoreEl.style.fontFamily = 'var(--font-heading)';
  scoreEl.style.fontSize = '0.875rem';
  scoreEl.style.fontWeight = '700';
  scoreEl.style.padding = '0.25rem 0.625rem';
  scoreEl.style.borderRadius = '9999px';
  scoreEl.style.background = 'var(--glass-bg)';
  scoreEl.style.border = '1px solid var(--outline-variant)';
  scoreEl.style.color = 'var(--heading)';
  scoreEl.textContent = '0';

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.style.minWidth = '2rem';
  muteBtn.style.height = '2rem';
  muteBtn.style.padding = '0 0.5rem';
  muteBtn.style.borderRadius = '9999px';
  muteBtn.style.border = '1px solid var(--outline-variant)';
  muteBtn.style.background = 'var(--glass-bg)';
  muteBtn.style.color = 'var(--heading)';
  muteBtn.style.fontSize = '0.75rem';
  muteBtn.style.fontWeight = '700';
  muteBtn.style.cursor = 'pointer';

  function syncMute() {
    const m = audio.isMuted();
    muteBtn.textContent = m ? (bn ? 'শব্দ বন্ধ' : 'Muted') : (bn ? 'শব্দ চালু' : 'Sound');
    muteBtn.setAttribute('aria-pressed', String(m));
    muteBtn.setAttribute('aria-label', m ? 'Unmute game sound' : 'Mute game sound');
  }
  syncMute();
  muteBtn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    audio.toggleMute();
    syncMute();
  });

  hud.append(scoreEl, muteBtn);

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  canvas.style.width = '100%';
  canvas.style.height = 'auto';
  canvas.style.display = 'block';
  canvas.style.borderRadius = 'var(--radius-md)';
  canvas.style.touchAction = 'manipulation';
  canvas.style.cursor = 'pointer';
  canvas.tabIndex = 0;
  canvas.style.outline = 'none';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', bn ? 'ট্যাপ বা Space চাপুন লাফাতে' : 'Tap, click, Space, or Arrow Up to jump');

  const hint = document.createElement('p');
  hint.style.margin = '0.5rem 0 0';
  hint.style.textAlign = 'center';
  hint.style.fontSize = '0.875rem';
  hint.style.color = 'var(--neutral-text)';
  hint.textContent = bn ? 'শুরু ও লাফাতে ট্যাপ করুন, ক্লিক করুন, Space বা ↑ চাপুন।' : 'Tap, click, Space, or ↑ to start and jump.';

  stageCard.append(hud, canvas, hint);
  main.appendChild(stageCard);

  const ctx = canvas.getContext('2d');

  // Game state: idle | running | missed
  let state = 'idle';
  let score = 0;
  let speed = 250;
  let dropY = BASE_Y;
  let dropVy = 0;
  let legPhase = 0;
  let scrollX = 0;
  let spikes = [];
  let coins = [];
  let nextSpikeIn = 1.6;
  let nextCoinIn = 1.1;
  let lastTs = 0;
  let rafId = 0;
  let paused = false;

  function themeColors() {
    const s = getComputedStyle(document.documentElement);
    return {
      bg: s.getPropertyValue('--surface-container-low').trim() || '#FFFBFF',
      line: s.getPropertyValue('--primary').trim() || '#C30121',
      dark: '#8E0016',
      ink: s.getPropertyValue('--heading').trim() || '#1F1A1A',
      muted: s.getPropertyValue('--neutral-text').trim() || '#514345',
      coin: '#FFB703',
    };
  }

  function resetRun() {
    state = 'running';
    score = 0;
    speed = reduced ? 190 : 255;
    dropY = BASE_Y;
    dropVy = 0;
    spikes = [{ x: CANVAS_W + 60, h: 48, w: 34, hit: false }];
    coins = [{ x: CANVAS_W + 210, y: BASE_Y - 72, taken: false }];
    nextSpikeIn = 1.5;
    nextCoinIn = 1.25;
    scoreEl.textContent = '0';
  }

  function jump() {
    if (state === 'idle' || state === 'missed') {
      resetRun();
      dropVy = JUMP_VY;
      audio.playPlip();
      return;
    }
    if (state === 'running' && dropY >= BASE_Y - 4) {
      dropVy = JUMP_VY;
      audio.playPlip();
    }
  }

  function drawDropCharacter(c, x, y, legAngle, isMissed, colors) {
    c.save();
    c.translate(x, y);
    if (isMissed) c.rotate(0.55);

    // Legs (animated while running on the line)
    const swing = state === 'running' && dropY >= BASE_Y - 2 && !reduced ? Math.sin(legAngle) * 8 : 0;
    c.strokeStyle = colors.dark;
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-6, -12);
    c.lineTo(-9 + swing, 0);
    c.moveTo(6, -12);
    c.lineTo(9 - swing, 0);
    c.stroke();

    // Hands
    const arm = state === 'running' && !reduced ? Math.sin(legAngle + Math.PI) * 5 : 0;
    c.strokeStyle = colors.line;
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-14, -26);
    c.lineTo(-22, -32 + arm);
    c.moveTo(14, -26);
    c.lineTo(22, -32 - arm);
    c.stroke();

    // Round red blood drop body
    c.fillStyle = colors.line;
    c.beginPath();
    c.moveTo(0, -56);
    c.bezierCurveTo(0, -56, 18, -36, 18, -24);
    c.arc(0, -24, 18, 0, Math.PI, false);
    c.bezierCurveTo(-18, -36, 0, -56, 0, -56);
    c.closePath();
    c.fill();

    // Eyes
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(-6, -26, 2.8, 0, Math.PI * 2);
    c.arc(6, -26, 2.8, 0, Math.PI * 2);
    c.fill();

    // Smile (or surprised O on miss)
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 2;
    c.beginPath();
    if (isMissed) {
      c.arc(0, -17, 3.2, 0, Math.PI * 2);
    } else {
      c.arc(0, -21, 5, 0.2, Math.PI - 0.2);
    }
    c.stroke();

    c.restore();
  }

  function drawDropCoin(c, x, y, colors) {
    c.save();
    c.translate(x, y);
    c.fillStyle = colors.coin;
    c.beginPath();
    c.moveTo(0, -13);
    c.bezierCurveTo(0, -13, 10, -2, 10, 5);
    c.arc(0, 5, 10, 0, Math.PI, false);
    c.bezierCurveTo(-10, -2, 0, -13, 0, -13);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.65)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(-3, 2, 3, Math.PI * 0.9, Math.PI * 1.6);
    c.stroke();
    c.restore();
  }

  function renderFrame() {
    if (!ctx) return;
    const colors = themeColors();
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle horizontal guide grid
    ctx.strokeStyle = 'rgba(142, 125, 127, 0.14)';
    ctx.lineWidth = 1;
    for (let gy = 56; gy < CANVAS_H; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(CANVAS_W, gy);
      ctx.stroke();
    }

    // Continuous red ECG heartbeat line with raised spikes
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const sorted = [...spikes].sort((a, b) => a.x - b.x);
    let cx = 0;
    ctx.moveTo(0, BASE_Y);
    for (const sp of sorted) {
      const left = sp.x - sp.w / 2;
      const right = sp.x + sp.w / 2;
      if (right < 0 || left > CANVAS_W) continue;
      if (left > cx) ctx.lineTo(left, BASE_Y);
      ctx.lineTo(sp.x - sp.w * 0.18, BASE_Y + 12);
      ctx.lineTo(sp.x, BASE_Y - sp.h);
      ctx.lineTo(sp.x + sp.w * 0.22, BASE_Y + 10);
      ctx.lineTo(right, BASE_Y);
      cx = right;
    }
    ctx.lineTo(CANVAS_W, BASE_Y);
    ctx.stroke();

    // Drop-shaped coins
    for (const coin of coins) {
      if (!coin.taken) drawDropCoin(ctx, coin.x, coin.y, colors);
    }

    // Runner blood drop character
    drawDropCharacter(ctx, RUNNER_X, dropY, legPhase, state === 'missed', colors);

    // Quiet prompt overlay when idle or missed
    if (state === 'idle' || state === 'missed') {
      ctx.fillStyle = colors.muted;
      ctx.font = '600 15px "Anek Latin", system-ui, sans-serif';
      ctx.textAlign = 'center';
      const msg =
        state === 'idle'
          ? (bn ? 'শুরু করতে ট্যাপ / Space চাপুন' : 'Tap, click, or press Space to run')
          : (bn ? 'পড়ে গেছে! আবার শুরু করতে ট্যাপ করুন' : 'Missed! Tap or press Space to restart');
      ctx.fillText(msg, CANVAS_W / 2, 54);
    }
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (!paused) {
      if (state === 'running') {
        scrollX += speed * dt;
        legPhase += dt * (speed / 20);
        if (!reduced) speed = Math.min(540, speed + dt * 9.5);

        // Physics
        dropVy += GRAVITY * dt;
        dropY += dropVy * dt;
        if (dropY > BASE_Y) {
          dropY = BASE_Y;
          dropVy = 0;
        }

        // Spawn spikes
        nextSpikeIn -= dt;
        if (nextSpikeIn <= 0) {
          const h = 40 + Math.floor(Math.random() * 24);
          spikes.push({ x: CANVAS_W + 40, h, w: 34, hit: false });
          nextSpikeIn = Math.max(0.82, 1.85 - (speed - 250) / 380) + Math.random() * 0.45;
        }

        // Spawn drop coins
        nextCoinIn -= dt;
        if (nextCoinIn <= 0) {
          coins.push({ x: CANVAS_W + 80, y: BASE_Y - (Math.random() > 0.45 ? 78 : 42), taken: false });
          nextCoinIn = 1.15 + Math.random() * 0.9;
        }

        // Move spikes & check miss
        for (const sp of spikes) {
          sp.x -= speed * dt;
          if (!sp.hit && Math.abs(sp.x - RUNNER_X) < 13 && dropY > BASE_Y - sp.h * 0.62) {
            sp.hit = true;
            state = 'missed';
            dropVy = 120;
          }
        }
        spikes = spikes.filter((s) => s.x > -80);

        // Move coins & collect
        for (const coin of coins) {
          coin.x -= speed * dt;
          if (!coin.taken) {
            const dx = coin.x - RUNNER_X;
            const dy = coin.y - (dropY - 26);
            if (dx * dx + dy * dy < 32 * 32) {
              coin.taken = true;
              score += 1;
              scoreEl.textContent = String(score);
              audio.playCoin();
            }
          }
        }
        coins = coins.filter((c) => !c.taken && c.x > -60);
      } else if (state === 'missed') {
        if (dropY < CANVAS_H + 64) {
          dropVy += GRAVITY * 0.9 * dt;
          dropY += dropVy * dt;
        }
      }
    }

    renderFrame();
    rafId = requestAnimationFrame(tick);
  }

  function isGameKey(ev) {
    return ev.code === 'Space' || ev.key === ' ' || ev.key === 'Spacebar' || ev.keyCode === 32 || ev.code === 'ArrowUp' || ev.key === 'ArrowUp';
  }
  function onKey(ev) {
    const tag = ev.target && ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (isGameKey(ev)) {
      ev.preventDefault();
      ev.stopPropagation();
      jump();
    }
  }
  function onKeyPrevent(ev) {
    const tag = ev.target && ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (isGameKey(ev)) {
      ev.preventDefault();
      ev.stopPropagation();
    }
  }
  function onVis() {
    paused = document.hidden;
    if (!paused) lastTs = 0;
  }

  canvas.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    canvas.focus({ preventScroll: true });
    jump();
  });
  window.addEventListener('keydown', onKey, { capture: true });
  window.addEventListener('keypress', onKeyPrevent, { capture: true });
  window.addEventListener('keyup', onKeyPrevent, { capture: true });
  document.addEventListener('visibilitychange', onVis);

  // Expose tiny QA hook on window for automated verification (read-only/trigger only)
  window.__bp404Runner = {
    getState: () => ({ state, score, speed: Math.round(speed), dropY: Math.round(dropY), coins: coins.length, spikes: spikes.length, muted: audio.isMuted() }),
    jump,
    forceMiss: () => { state = 'missed'; dropVy = 160; },
  };

  renderFrame();
  rafId = requestAnimationFrame(tick);

  cleanupGame = () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKey, { capture: true });
    window.removeEventListener('keypress', onKeyPrevent, { capture: true });
    window.removeEventListener('keyup', onKeyPrevent, { capture: true });
    document.removeEventListener('visibilitychange', onVis);
    delete window.__bp404Runner;
  };
}

bootPage({ activeTab: 'blood', render: render404 });
