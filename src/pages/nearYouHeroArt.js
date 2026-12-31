/**
 * Stitch-accurate "BLOOD CAMPAIGN" hero illustration for R11 Near You Search & Campus pages.
 * Transparent-background WebP (1044x556, ~56 KB) — seamless on both Light and Dark themes.
 */
import campaignHeroUrl from '../assets/img/r11-blood-campaign-hero.webp';

export function buildCampaignHeroSvg() {
  const wrap = document.createElement('div');
  wrap.className = 'bp-nyv-hero-art';
  wrap.setAttribute('aria-hidden', 'true');

  const img = document.createElement('img');
  img.className = 'bp-nyv-hero-art__img';
  img.src = campaignHeroUrl;
  img.alt = '';
  img.width = 1044;
  img.height = 556;
  img.decoding = 'async';

  wrap.appendChild(img);
  return wrap;
}
