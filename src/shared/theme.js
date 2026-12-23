const THEME_KEY = 'bp_theme';
const TEXT_SIZE_KEY = 'bp_text_size';
const MIN_TEXT_SIZE = 90;
const MAX_TEXT_SIZE = 130;

const themeListeners = new Set();

export function getTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  return next;
}

export function setTheme(theme) {
  const next = applyTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Ignore storage errors
  }
  themeListeners.forEach((fn) => fn(next));
  return next;
}

export function toggleTheme() {
  return setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function onThemeChange(fn) {
  themeListeners.add(fn);
  return () => themeListeners.delete(fn);
}

export function clampTextSize(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 100;
  return Math.min(MAX_TEXT_SIZE, Math.max(MIN_TEXT_SIZE, Math.round(num)));
}

export function getTextSize() {
  try {
    const saved = localStorage.getItem(TEXT_SIZE_KEY);
    if (saved !== null) return clampTextSize(saved);
  } catch {
    // Ignore storage errors
  }
  return 100;
}

export function applyTextSize(val) {
  const size = clampTextSize(val);
  document.documentElement.style.fontSize = `${size}%`;
  return size;
}

export function setTextSize(val) {
  const size = applyTextSize(val);
  try {
    localStorage.setItem(TEXT_SIZE_KEY, String(size));
  } catch {
    // Ignore storage errors
  }
  return size;
}
