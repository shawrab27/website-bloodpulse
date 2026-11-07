/**
 * Screen Asset Resolver
 * 
 * Strict Single-Source-of-Truth for application screenshots used in 3D phone stages.
 * Resolves to the real device screenshot if present in src/assets/screens/,
 * otherwise falls back to the WebP placeholder in src/assets/screens/placeholder/
 * with isPlaceholder: true.
 *
 * pulseai has NO placeholder (Stitch has none): resolves to labeled empty phone screen marked TODO-ASSET.
 * bloodhub is already real.
 */

import gsap from 'gsap';

// Eager glob imports for Vite
const realScreens = import.meta.glob('../assets/screens/screen-*.webp', { eager: true, import: 'default' });
const placeholderScreens = import.meta.glob('../assets/screens/placeholder/stitch-*.webp', { eager: true, import: 'default' });

/**
 * Inline SVG for PulseAI chat when real asset is pending.
 * Marked clearly as TODO-ASSET.
 */
export const PULSEAI_TODO_ASSET_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 396 890" width="396" height="890">
  <rect width="396" height="890" fill="#140508"/>
  <!-- Status bar area -->
  <rect x="0" y="0" width="396" height="44" fill="#1A070B"/>
  
  <!-- Header bar -->
  <rect x="16" y="58" width="364" height="60" rx="14" fill="#240A10" stroke="#3D141B" stroke-width="1"/>
  <circle cx="50" cy="88" r="16" fill="#C30121"/>
  <path d="M50 78 C50 78 57 88 57 93 C57 97 53.8 100 50 100 C46.2 100 43 97 43 93 C43 88 50 78 50 78 Z" fill="#FFFFFF"/>
  <text x="78" y="94" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="16" font-weight="700">PulseAI</text>
  <text x="144" y="94" fill="#E84358" font-family="system-ui, sans-serif" font-size="12" font-weight="600">Assistant</text>

  <!-- Centered TODO-ASSET Card -->
  <g transform="translate(38, 360)">
    <rect width="320" height="150" rx="16" fill="#22080D" stroke="#E65100" stroke-width="1.5" stroke-dasharray="6 4"/>
    <rect x="100" y="24" width="120" height="26" rx="6" fill="#E65100"/>
    <text x="160" y="42" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="12" font-weight="bold" text-anchor="middle" letter-spacing="1">TODO-ASSET</text>
    <text x="160" y="86" fill="#FFF8F7" font-family="system-ui, sans-serif" font-size="15" font-weight="600" text-anchor="middle">Real Screen Required</text>
    <text x="160" y="112" fill="#B08D93" font-family="system-ui, sans-serif" font-size="12" text-anchor="middle">No Stitch reference exists for PulseAI</text>
  </g>

  <!-- Bottom navigation mock bar -->
  <rect x="20" y="820" width="356" height="48" rx="24" fill="#1F080D"/>
</svg>
`)}`;

function resolveScreen(key, title) {
  const realKey = `../assets/screens/screen-${key}.webp`;
  const placeholderKey = `../assets/screens/placeholder/stitch-${key}.webp`;

  if (realScreens[realKey]) {
    return {
      key,
      title,
      src: realScreens[realKey],
      isPlaceholder: false,
      isTodoAsset: false,
    };
  }

  if (placeholderScreens[placeholderKey]) {
    return {
      key,
      title,
      src: placeholderScreens[placeholderKey],
      isPlaceholder: true,
      isTodoAsset: false,
    };
  }

  return {
    key,
    title,
    src: PULSEAI_TODO_ASSET_SVG,
    isPlaceholder: true,
    isTodoAsset: true,
  };
}

function resolvePulseAi() {
  const realKey = '../assets/screens/screen-pulseai.webp';
  if (realScreens[realKey]) {
    return {
      key: 'pulseai',
      title: 'PulseAI Chat',
      src: realScreens[realKey],
      isPlaceholder: false,
      isTodoAsset: false,
    };
  }
  return {
    key: 'pulseai',
    title: 'PulseAI Chat',
    src: PULSEAI_TODO_ASSET_SVG,
    isPlaceholder: true,
    isTodoAsset: true,
  };
}

export const SCREENS = {
  donors: resolveScreen('donors', 'Search for Donor'),
  tracking: resolveScreen('tracking', 'Live Donor Tracking'),
  standby: resolveScreen('standby', 'Standby Donor'),
  feed: resolveScreen('feed', 'BloodPulse Feed'),
  healthhub: resolveScreen('healthhub', 'Health Hub'),
  community: resolveScreen('community', 'Community'),
  pulseai: resolvePulseAi(),
  profile: resolveScreen('profile', 'Donor Profile'),
  poster: resolveScreen('poster', 'Poster Editor'),
  bloodhub: resolveScreen('bloodhub', 'Blood Hub'),
};

/**
 * Returns screen metadata by key
 * @param {string} key
 */
export function getScreen(key) {
  return SCREENS[key];
}

/**
 * Updates or attaches the PLACEHOLDER badge on the phone stage if debug=1 and isPlaceholder is true.
 * @param {object} screen - Screen entry from SCREENS
 */
export function updatePlaceholderBadge(screen) {
  if (typeof window === 'undefined') return;
  const isDebug = new URLSearchParams(window.location.search).get('debug') === '1';
  let badge = document.getElementById('phone-placeholder-badge');

  if (isDebug && screen?.isPlaceholder) {
    if (!badge) {
      const container = document.getElementById('phone-container');
      if (container) {
        badge = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        badge.id = 'phone-placeholder-badge';
        badge.setAttribute('pointer-events', 'none');
        badge.innerHTML = `
          <rect x="252" y="24" width="144" height="24" rx="6" fill="#C30121" stroke="#FFFFFF" stroke-width="1" />
          <text x="324" y="40" fill="#FFFFFF" font-size="11" font-family="system-ui, sans-serif" font-weight="bold" text-anchor="middle" letter-spacing="1">PLACEHOLDER</text>
        `;
        container.appendChild(badge);
      }
    } else {
      badge.style.display = '';
    }
  } else if (badge) {
    badge.style.display = 'none';
  }
}

/**
 * Sets the active screen on the phone stage and updates debug placeholder badge.
 * @param {string} key - Screen key from SCREENS
 */
export function setPhoneScreen(key) {
  const screen = SCREENS[key];
  if (!screen) return;
  const imageElement = document.getElementById('phone-screen-image');
  if (imageElement) {
    imageElement.setAttribute('href', screen.src);
    gsap.set(imageElement, { opacity: 1 });
  }
  updatePlaceholderBadge(screen);
}

/**
 * Smoothly crossfades between current phone screen and new target screen.
 * @param {string} key - Target screen key from SCREENS
 * @param {number} duration - Transition duration in seconds
 */
export function crossfadePhoneScreen(key, duration = 0.4) {
  const screen = SCREENS[key];
  if (!screen) return;

  const currentImg = document.getElementById('phone-screen-image');
  const prevImg = document.getElementById('phone-screen-image-prev');

  if (currentImg && prevImg) {
    const currentSrc = currentImg.getAttribute('href');
    if (currentSrc && currentSrc !== screen.src) {
      prevImg.setAttribute('href', currentSrc);
      gsap.set(prevImg, { opacity: 1 });
      currentImg.setAttribute('href', screen.src);
      gsap.fromTo(currentImg, { opacity: 0 }, { opacity: 1, duration, ease: 'power1.out' });
      gsap.to(prevImg, { opacity: 0, duration, ease: 'power1.out' });
    } else {
      currentImg.setAttribute('href', screen.src);
      gsap.set(currentImg, { opacity: 1 });
    }
  } else if (currentImg) {
    currentImg.setAttribute('href', screen.src);
  }

  updatePlaceholderBadge(screen);
}
